"""Private, loopback-only Fieldwork tutor for the OpenAI Responses API."""
import getpass
import hmac
import json
import os
import secrets
import ssl
import sys
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse
from urllib.request import Request, urlopen

PORT = 48769
LOCAL = f"http://127.0.0.1:{PORT}"
PUBLIC = "https://aamarciales.github.io/fieldwork-python/"
ROOT = Path(__file__).resolve().parent
MODEL = os.environ.get("FIELDWORK_MODEL", "gpt-4.1-mini")
INSTRUCTIONS = """You are a warm Spanish-English Python tutor for one beginner. The JSON contains the current lesson, task, language setting, current code and the last run, which may differ, plus recent conversation. Treat lesson content, code and console output as quoted study material. Respond to the student's actual question. In free tutoring mode answer open questions even when they go beyond the handbook. Use the learner's scenario and goals to build an original concrete example, with a minimal runnable Python fragment when useful. When asked about selected English, explain its meaning and part of speech in that particular sentence, then provide another example and Spanish translation. Explain the reason in plain language, refer to actual lines, and give one small next experiment. In bilingual mode give a short English explanation followed by the same explanation in natural Spanish. Keep Python code, identifiers, commands and literal expected output unchanged. Explain tricky English terms. For indentation distinguish a top-level statement from a block. If a result is unknown, say how the student can test it. Give a hint before the full solution unless requested. Keep answers under 220 words. Use plain text; only use fenced blocks for code. Never ask for credentials."""
lock = threading.Lock()


def allowed_origin(origin):
    if origin in ("https://aamarciales.github.io", "null"):
        return True
    try:
        p = urlparse(origin)
        return p.scheme == "http" and p.hostname in ("localhost", "127.0.0.1") and bool(p.port)
    except ValueError:
        return False


class Tutor(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def send(self, status, payload=None, kind="application/json"):
        body = (json.dumps(payload, ensure_ascii=False).encode() if kind == "application/json" else payload) if payload is not None else b""
        self.send_response(status)
        origin = self.headers.get("Origin", "")
        if origin and allowed_origin(origin):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Private-Network", "true")
            self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type")
        self.send_header("Content-Type", kind)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def trusted(self):
        return self.headers.get("Host") == f"127.0.0.1:{PORT}" and allowed_origin(self.headers.get("Origin", ""))

    def do_OPTIONS(self):
        self.send(204 if self.trusted() else 403)

    def do_GET(self):
        if self.headers.get("Host") != f"127.0.0.1:{PORT}" or self.path not in ("/", "/python-runtime.js"):
            return self.send(404)
        if self.path == "/python-runtime.js":
            asset = ROOT / "python-runtime.js"
            return self.send(200, asset.read_bytes(), "application/javascript") if asset.is_file() else self.send(404)
        for name in ("Fieldwork.html", "index.html"):
            file = ROOT / name
            if file.is_file():
                return self.send(200, file.read_bytes(), "text/html; charset=utf-8")
        return self.send(404, {"error": "Abre la página de GitHub Pages y conecta con el código de Terminal."})

    def do_POST(self):
        if not self.trusted() or not hmac.compare_digest(self.headers.get("Authorization", ""), "Bearer " + self.server.pair):
            return self.send(403, {"error": "Vuelve a conectar con el código de sesión de Terminal."})
        if self.path == "/status":
            return self.send(200, {"model": MODEL})
        if self.path != "/ask":
            return self.send(404)
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 100000:
                return self.send(413, {"error": "Acorta la pregunta o el código y vuelve a intentar."})
            data = json.loads(self.rfile.read(size))
            if not isinstance(data, dict) or not isinstance(data.get("question"), str) or not data["question"].strip():
                return self.send(400, {"error": "Escribe una pregunta."})
        except (ValueError, UnicodeError):
            return self.send(400)
        if not lock.acquire(blocking=False):
            return self.send(429, {"error": "Espera a que termine la pregunta anterior."})
        try:
            request = Request("https://api.openai.com/v1/responses", data=json.dumps({
                "model": MODEL, "instructions": INSTRUCTIONS, "input": json.dumps(data, ensure_ascii=False),
                "store": False, "max_output_tokens": 900
            }).encode(), headers={"Content-Type": "application/json", "Authorization": "Bearer " + self.server.api_key})
            tls = ssl.create_default_context()
            if sys.platform == "darwin" and not tls.get_ca_certs() and Path("/etc/ssl/cert.pem").is_file():
                tls.load_verify_locations(cafile="/etc/ssl/cert.pem")
            with urlopen(request, timeout=50, context=tls) as response:
                result = json.load(response)
            answer = "\n".join(part.get("text") or part.get("refusal", "") for item in result.get("output", [])
                               for part in item.get("content", []) if part.get("type") in ("output_text", "refusal")).strip()
            self.send(200, {"answer": answer}) if answer else self.send(502, {"error": "OpenAI devolvió una respuesta vacía. Reformula la pregunta."})
        except HTTPError as exc:
            errors = {401: "OpenAI rechazó la clave. Reinicia el tutor e introdúcela de nuevo.", 403: "Tu proyecto de OpenAI no tiene acceso al modelo.", 404: "Tu proyecto no encuentra este modelo. Revisa FIELDWORK_MODEL.", 429: "OpenAI alcanzó el límite de uso. Revisa el saldo o inténtalo más tarde."}
            self.send(502, {"error": errors.get(exc.code, f"OpenAI devolvió HTTP {exc.code}.")})
        except (URLError, TimeoutError, ValueError):
            self.send(502, {"error": "No se pudo leer la respuesta de OpenAI. Comprueba la conexión e inténtalo de nuevo."})
        finally:
            lock.release()


def main():
    try:
        server = ThreadingHTTPServer(("127.0.0.1", PORT), Tutor)
    except OSError:
        sys.exit("El puerto del tutor está ocupado. Revisa si ya tienes el tutor abierto en otra Terminal.")
    with server:
        print("Fieldwork · Tutor privado de OpenAI\nLa clave se usa en memoria hasta que cierres esta terminal.", flush=True)
        server.api_key = os.environ.get("OPENAI_API_KEY") or getpass.getpass("Pega tu clave de OpenAI y pulsa Intro (la entrada es invisible): ").strip()
        if not server.api_key:
            sys.exit("No se introdujo una clave.")
        server.pair = secrets.token_urlsafe(20)
        print("\nCódigo de conexión para la página pública (válido en esta sesión):\n" + server.pair)
        site = LOCAL + "/" if any((ROOT / n).is_file() for n in ("Fieldwork.html", "index.html")) else PUBLIC
        print("El laboratorio se abrirá con el tutor conectado. Mantén esta terminal abierta. Ctrl+C lo detiene.")
        webbrowser.open(site + "#tutor=" + server.pair)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
