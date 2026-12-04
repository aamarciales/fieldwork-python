import { DurableObject } from 'cloudflare:workers';
const origin = 'https://aamarciales.github.io';
const model = 'gpt-4.1-mini';
const instructions = `Act as a patient bilingual Python and automation tutor for a beginner. Use the student's language setting. In bilingual mode give English and Spanish. Read the current lesson, code, last run and question as learner-provided context. For a challenge, point to the first decision, explain the reasoning, give one small test and discuss tradeoffs. Give a full worked solution if requested. For free tutoring answer the actual question, even beyond the lesson. Never ask for credentials. Keep replies under 240 words.`;
const encoder = new TextEncoder();
async function digest(value) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value)));
}
async function sameSecret(a,b) {
  const left=await digest(a), right=await digest(b);
  let difference=0;
  for (let i=0;i<left.length;i++) difference |= left[i]^right[i];
  return difference===0;
}
async function sessionSignature(secret,expires,nonce,progressOnly) {
  const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const scope=progressOnly?'fieldwork.progress.v1.':'fieldwork.v1.';
  const sig=new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode(scope+expires+'.'+nonce)));
  return Array.from(sig,b=>b.toString(16).padStart(2,'0')).join('');
}
async function issueSession(secret,progressOnly=false) {
  const lifetime=progressOnly?30*24*3600:12*3600;
  const expires=Math.floor(Date.now()/1000)+lifetime;
  const nonce=crypto.randomUUID();
  const signature=await sessionSignature(secret,expires,nonce,progressOnly);
  return (progressOnly?'p1.':'')+expires+'.'+nonce+'.'+signature;
}
async function validSession(token,secret,allowProgress) {
  const progressOnly=token.startsWith('p1.');
  if(progressOnly && !allowProgress)return false;
  const value=progressOnly?token.slice(3):token;
  const parts=/^(\d{10})\.([a-f0-9-]{36})\.([a-f0-9]{64})$/.exec(value);
  if(!parts || Number(parts[1])<=Date.now()/1000)return false;
  return sameSecret(parts[3],await sessionSignature(secret,parts[1],parts[2],progressOnly));
}
async function readPayload(request, maxBytes=48000) {
  const reader=request.body?.getReader();
  if(!reader)throw Error();
  let length=0;
  const decoder=new TextDecoder();let result='';
  while(true){
    const {done,value}=await reader.read();if(done)break;
    length+=value.byteLength;if(length>maxBytes){await reader.cancel();throw Error()}
    result+=decoder.decode(value,{stream:true});
  }
  return JSON.parse(result+decoder.decode());
}
const pageSize = 40;

function validRevision(rev) {
  return Number.isSafeInteger(rev) && rev >= 0;
}

function progressRecord(row) {
  return {key: row.key, value: JSON.parse(row.value), rev: row.rev};
}

// This single-owner app selects one Durable Object after authenticating the
// learner. No external request controls the identity or the storage namespace.
export class LearningProgress extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.storage = ctx.storage;
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS progress_records (
      key TEXT NOT NULL PRIMARY KEY,
      value TEXT NOT NULL,
      rev INTEGER NOT NULL UNIQUE CHECK (rev > 0)
    )`);
  }

  readProgress(since) {
    const rows = this.sql.exec(
      'SELECT key, value, rev FROM progress_records WHERE rev > ? ORDER BY rev LIMIT ?',
      since, pageSize + 1
    ).toArray();
    const records = rows.slice(0, pageSize).map(progressRecord);
    return {records, cursor: records.at(-1)?.rev ?? since, hasMore: rows.length > pageSize};
  }

  writeProgress(changes) {
    return this.storage.transactionSync(() => {
      let revision = this.sql.exec('SELECT COALESCE(MAX(rev), 0) AS rev FROM progress_records').one().rev;
      const applied = [], conflicts = [];
      for (const {key, value, base} of changes) {
        const prior = this.sql.exec('SELECT key, value, rev FROM progress_records WHERE key = ?', key).toArray()[0];
        // Replayed writes get the stored receipt while that value is current.
        // After an intervening edit the old base produces an explicit conflict.
        if (prior?.value === value) {
          applied.push(progressRecord(prior));
        } else if ((prior?.rev ?? 0) !== base) {
          conflicts.push(prior ? progressRecord(prior) : {key, value: null, rev: 0});
        } else {
          revision++;
          this.sql.exec(`INSERT INTO progress_records (key, value, rev) VALUES (?, ?, ?)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value, rev = excluded.rev`, key, value, revision);
          applied.push({key, value: JSON.parse(value), rev: revision});
        }
      }
      // Keep null tombstones. An offline device may still need to read them.
      return {applied, conflicts};
    });
  }
}

async function handleProgress(request, namespace, path, reply) {
  if (!namespace) return reply(503, {error: 'El almacenamiento del progreso aún no está disponible.'});
  let input;
  try {
    input = await readPayload(request, 256 * 1024);
  } catch {
    return reply(400, {error: 'El formato o el tamaño del progreso no es válido.'});
  }
  try {
    const owner = namespace.getByName('owner');
    if (path === '/progress/read') {
      const since = input?.since ?? 0;
      if (!validRevision(since)) return reply(400, {error: 'Cursor de progreso inválido.'});
      return reply(200, await owner.readProgress(since));
    }

    const changes = input?.changes;
    if (!Array.isArray(changes) || !changes.length || changes.length > 48) {
      return reply(400, {error: 'Envía de 1 a 48 cambios por solicitud.'});
    }
    const keys = new Set();
    const writes = [];
    for (const change of changes) {
      if (!change || typeof change.key !== 'string' || !change.key || change.key.length > 512 ||
          keys.has(change.key) || !validRevision(change.base) || !Object.hasOwn(change, 'value')) {
        return reply(400, {error: 'Un cambio contiene una clave repetida o datos inválidos.'});
      }
      const value = JSON.stringify(change.value);
      if (encoder.encode(value).byteLength > 128 * 1024) {
        return reply(413, {error: 'Este ejercicio supera el tamaño máximo de sincronización.'});
      }
      keys.add(change.key);
      writes.push({key: change.key, value, base: change.base});
    }
    return reply(200, await owner.writeProgress(writes));
  } catch {
    return reply(503, {error: 'No se pudo sincronizar ahora. Tus cambios pueden reintentarse.'});
  }
}

export default {
 async fetch(request,env) {
  const path=new URL(request.url).pathname;
  const caller=request.headers.get('Origin');
  const headers={'Cache-Control':'no-store','Content-Type':'application/json;charset=UTF-8','Vary':'Origin','X-Content-Type-Options':'nosniff'};
  if(caller===origin)Object.assign(headers,{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS'});
  const reply=(status,body)=>new Response(body==null?null:JSON.stringify(body),{status,headers});
  if(caller&&caller!==origin)return reply(403,{error:'Origen no permitido.'});
  if(request.method==='OPTIONS')return reply(204,null);
  const progressRequest = path==='/progress/read' || path==='/progress/write';
  if(request.method!=='POST'||(!progressRequest && !['/login','/status','/ask'].includes(path)))return reply(404,{error:'Ruta desconocida.'});
  if(!env.OWNER_CREDENTIAL)return reply(503,{error:'Acceso privado pendiente de configurar.'});
  const token=(request.headers.get('Authorization')||'').replace(/^Bearer /,'');
  if(path==='/login'){
    if(token.length>256||!await sameSecret(token,env.OWNER_CREDENTIAL))return reply(401,{error:'Clave del tutor incorrecta.'});
    const options=await readPayload(request,2048).catch(()=>null);
    const result={session:await issueSession(env.OWNER_CREDENTIAL)};
    if(options?.rememberProgress===true)result.progressSession=await issueSession(env.OWNER_CREDENTIAL,true);
    return reply(200,result);
  }
  if(!await validSession(token,env.OWNER_CREDENTIAL,progressRequest))return reply(401,{error:'Inicia sesión de nuevo para continuar.'});
  if(progressRequest)return handleProgress(request,env.PROGRESS_STORE,path,reply);
  if(!env.OPENAI_API_KEY)return reply(503,{error:'Falta configurar OpenAI en Cloudflare.'});
  if(path==='/status')return reply(200,{model});
  let input;try{input=await readPayload(request)}catch{return reply(400,{error:'Pregunta demasiado larga o formato inválido.'})}
  if(!input||typeof input.question!=='string'||!input.question.trim()||input.question.length>1600)return reply(400,{error:'Escribe una pregunta de hasta 1600 caracteres.'});
  try{
    const response=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{'Authorization':'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model,instructions,input:JSON.stringify(input),store:false,max_output_tokens:900}),signal:AbortSignal.timeout(50000)});
    if(!response.ok)return reply(502,{error:response.status===429?'OpenAI alcanzó un límite de uso o saldo.':response.status===401?'OpenAI rechazó la clave del servidor.':'OpenAI devolvió HTTP '+response.status+'.'});
    const data=await response.json();
    const answer=(data.output||[]).flatMap(item=>(item.content||[]).filter(p=>p.type==='output_text'||p.type==='refusal').map(p=>p.text||p.refusal)).join('\n').trim();
    return answer?reply(200,{answer}):reply(502,{error:'OpenAI devolvió una respuesta vacía.'});
  }catch{return reply(502,{error:'No se pudo contactar con OpenAI. Vuelve a intentarlo.'})}
 }
};
