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
async function sessionSignature(secret,expires,nonce) {
  const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const sig=new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode('fieldwork.v1.'+expires+'.'+nonce)));
  return Array.from(sig,b=>b.toString(16).padStart(2,'0')).join('');
}
async function validSession(token,secret) {
  const parts=/^(\d{10})\.([a-f0-9-]{36})\.([a-f0-9]{64})$/.exec(token);
  if(!parts || Number(parts[1])<=Date.now()/1000)return false;
  return sameSecret(parts[3],await sessionSignature(secret,parts[1],parts[2]));
}
async function readPayload(request) {
  const reader=request.body?.getReader();
  if(!reader)throw Error();
  let length=0;
  const decoder=new TextDecoder();let result='';
  while(true){
    const {done,value}=await reader.read();if(done)break;
    length+=value.byteLength;if(length>48000){await reader.cancel();throw Error()}
    result+=decoder.decode(value,{stream:true});
  }
  return JSON.parse(result+decoder.decode());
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
  if(request.method!=='POST'||!['/login','/status','/ask'].includes(path))return reply(404,{error:'Ruta desconocida.'});
  if(!env.OWNER_CREDENTIAL)return reply(503,{error:'Acceso privado pendiente de configurar.'});
  const token=(request.headers.get('Authorization')||'').replace(/^Bearer /,'');
  if(path==='/login'){
    if(token.length>256||!await sameSecret(token,env.OWNER_CREDENTIAL))return reply(401,{error:'Clave del tutor incorrecta.'});
    const expires=Math.floor(Date.now()/1000)+12*3600;
    const nonce=crypto.randomUUID();
    return reply(200,{session:expires+'.'+nonce+'.'+await sessionSignature(env.OWNER_CREDENTIAL,expires,nonce)});
  }
  if(!await validSession(token,env.OWNER_CREDENTIAL))return reply(401,{error:'Inicia sesión de nuevo para usar el tutor.'});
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
