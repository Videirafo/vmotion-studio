"""Private VMotion character UI and fixed-graph local inference gateway."""
import argparse, hmac, json, secrets, subprocess, tempfile, threading, mimetypes
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote
import comfy_character as engine
ROOT=Path(__file__).resolve().parents[1]
def public_files():
    names=subprocess.check_output(["git","ls-files"],cwd=ROOT,text=True).splitlines()
    dirs={"rapido","demo-voice","3d","animacao","biblioteca","ferramentas","camera","design-motion","documentario"}
    return {n for n in names if not n.startswith(".") and ("/" not in n or n.split("/")[0] in dirs) and Path(n).suffix in {".html",".js",".mjs",".css",".mp3",".png",".svg",".webp",".json"} and not n.startswith("test-")}
class Gateway(ThreadingHTTPServer):
    daemon_threads=True
    def __init__(self,port,checkpoint,files):
        super().__init__(("127.0.0.1",port),Handler)
        self.checkpoint=checkpoint;self.files=files;self.token=secrets.token_urlsafe(32);self.lock=threading.Lock()
        self.origin="http://127.0.0.1:"+str(self.server_port)
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def send(self,status,data,kind="application/json"):
        if isinstance(data,dict):data=json.dumps(data).encode()
        self.send_response(status);self.send_header("Content-Type",kind);self.send_header("Content-Length",str(len(data)));self.send_header("Cache-Control","no-store");self.send_header("X-Content-Type-Options","nosniff");self.send_header("Referrer-Policy","no-referrer");self.send_header("X-Frame-Options","DENY");self.end_headers();self.wfile.write(data)
    def host_ok(self):return self.headers.get("Host")==urlsplit(self.server.origin).netloc
    def do_GET(self):
        if not self.host_ok():return self.send(403,{"error":"Host recusado."})
        path=unquote(urlsplit(self.path).path).lstrip("/")
        if path=="api/status":
            try:
                info=engine.json_call("/object_info/CheckpointLoaderSimple")
                names=info["CheckpointLoaderSimple"]["input"]["required"]["ckpt_name"][0]
                ready=self.server.checkpoint in names
            except Exception:ready=False
            return self.send(200,{"ready":ready,"checkpoint":self.server.checkpoint,"token":self.server.token if ready else None})
        if not path or path.endswith("/"):path+="index.html" if path else "ia.html"
        if path not in self.server.files:return self.send(404,{"error":"Arquivo indisponível."})
        f=ROOT/path
        if not f.is_file() or f.resolve()!=f or not f.resolve().is_relative_to(ROOT):return self.send(404,{"error":"Arquivo indisponível."})
        self.send(200,f.read_bytes(),"text/javascript" if f.suffix in (".js",".mjs") else mimetypes.guess_type(f)[0] or "application/octet-stream")
    def do_POST(self):
        if not self.host_ok() or self.headers.get("Origin")!=self.server.origin or not hmac.compare_digest(self.headers.get("X-VMotion-Token",""),self.server.token):
            return self.send(403,{"error":"Origem ou sessão recusada."})
        if urlsplit(self.path).path!="/api/generate":return self.send(404,{"error":"Rota inválida."})
        if self.headers.get("Content-Type")!="application/json":return self.send(415,{"error":"JSON necessário."})
        try:n=int(self.headers.get("Content-Length","0"))
        except ValueError:n=0
        if not 0<n<=900000:return self.send(413,{"error":"Trabalho acima do limite."})
        if not self.server.lock.acquire(blocking=False):return self.send(409,{"error":"Já existe uma geração em execução."})
        try:
            self.connection.settimeout(20)
            raw=self.rfile.read(n)
            with tempfile.TemporaryDirectory(prefix="vmotion-private-") as d:
                src=Path(d)/"job.json";src.write_bytes(raw);out=Path(d)/"result.png"
                engine.parse_job(src)
                engine.run(src,self.server.checkpoint,out,timeout=900)
                if out.stat().st_size>12*1024*1024:raise ValueError("Output too large")
                self.send(200,out.read_bytes(),"image/png")
        except Exception:self.send(502,{"error":"Geração local falhou. Confira o modelo e a fila do ComfyUI antes de repetir."})
        finally:self.server.lock.release()
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("checkpoint");p.add_argument("--port",type=int,default=8766);p.add_argument("--reviewed-local-checkpoint",action="store_true");a=p.parse_args()
    engine.require(a.reviewed_local_checkpoint,"Review model license and hardware before enabling")
    engine.graph({"kind":"character-txt2img","style":"cartoon","prompt":"test","traits":"","composition":"full","seed":0},a.checkpoint,None)
    with Gateway(a.port,a.checkpoint,public_files()) as server:
        print(server.origin+"/ia.html",flush=True);server.serve_forever()
if __name__=="__main__":main()
