"""Run the shared offline renderer on a private, isolated local Chrome profile."""
import argparse, base64, hashlib, functools, json, os, shutil, subprocess, tempfile, threading, time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote
from encode_frames import encode
ROOT=Path(__file__).resolve().parents[1]
# Exact renderer assets only; no project JSON, media, git data, or arbitrary user files.
PUBLIC={"offline-render.html","workspace.css","offline-render.mjs","production-job.mjs","compute-motion.mjs","deformable-rig.mjs","diorama-core.mjs","diorama-scene.mjs","story.mjs","story-worlds.mjs","story-performance.mjs","story-direction.mjs","full-character.mjs","character-library.mjs","3d/three.module.js","3d/three.core.js"}
class Handler(SimpleHTTPRequestHandler):
    # Module scripts need a JavaScript MIME type, independent of OS registry.
    extensions_map={**SimpleHTTPRequestHandler.extensions_map, ".js":"text/javascript", ".mjs":"text/javascript"}
    def log_message(self,*args):pass
    def do_GET(self):
        path=unquote(urlsplit(self.path).path).lstrip("/")
        if self.headers.get("Host")!="127.0.0.1:"+str(self.server.server_port) or path not in PUBLIC:
            self.send_error(404);return
        f=ROOT/path
        if not f.is_file() or f.resolve()!=f:self.send_error(404);return
        super().do_GET()
    def do_HEAD(self):self.send_error(405)
def run(job,out,chrome,audio=None,software=False):
    if hasattr(os,"geteuid") and os.geteuid()==0:raise ValueError("Run as an ordinary user, not root. Keep Chrome sandbox enabled.")
    if not job.is_file() or job.stat().st_size>1500000:raise ValueError("Invalid job")
    job=job.resolve();out=out.absolute()
    if out.exists() or out.is_symlink() or not out.parent.is_dir() or out.suffix.lower()!=".mp4":raise ValueError("New MP4 required")
    if audio:audio=audio.absolute()
    exe=shutil.which(chrome) or str(Path(chrome).resolve())
    if not Path(exe).is_file():raise ValueError("Chrome executable not found")
    node=shutil.which("node")
    if not node:raise ValueError("Node 22+ required")
    with tempfile.TemporaryDirectory(prefix="vmotion-offline-") as tmp:
        d=Path(tmp);profile=d/"chrome";profile.mkdir()
        data=json.loads(job.read_text(encoding="utf-8"))
        if data.get("schema")=="vmotion.production/2" and data.get("audio") is not None:
            if audio:raise ValueError("Embedded soundtrack already present")
            track=data["audio"];raw=base64.b64decode(track["wav"],validate=True)
            if len(raw)>600000 or hashlib.sha256(raw).hexdigest()!=track["sha256"]:raise ValueError("Soundtrack hash mismatch")
            audio=d/"soundtrack.wav";audio.write_bytes(raw)
        frozen=d/"job.json";frozen.write_text(json.dumps(data,ensure_ascii=False),encoding="utf-8")
        server=ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=str(ROOT)));thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
        args=[exe,"--headless","--disable-background-networking","--no-first-run","--remote-debugging-address=127.0.0.1","--remote-debugging-port=0","--user-data-dir="+str(profile)]
        if software:args+=["--enable-unsafe-swiftshader","--use-gl=angle","--use-angle=swiftshader"]
        args+=["about:blank"];browser=None
        try:
            with (d/"chrome.log").open("wb") as log:
                browser=subprocess.Popen(args,stdout=log,stderr=log)
                port=None
                for _ in range(150):
                    f=profile/"DevToolsActivePort"
                    if f.is_file():
                        lines=f.read_text().splitlines()
                        if lines and lines[0].isdigit():port=lines[0];break
                    if browser.poll() is not None:break
                    time.sleep(.1)
                if not port:raise RuntimeError("Isolated Chrome could not start")
                subprocess.run([node,str(ROOT/"tools/render-frames.mjs"),port,"http://127.0.0.1:"+str(server.server_port)+"/offline-render.html",str(frozen),str(d/"frames")],check=True,timeout=240)
                return encode(d/"frames",out,audio)
        finally:
            if browser:
                browser.terminate()
                try:browser.wait(timeout=5)
                except subprocess.TimeoutExpired:browser.kill();browser.wait()
            server.shutdown();server.server_close();thread.join()
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("job",type=Path);p.add_argument("mp4",type=Path);p.add_argument("--chrome",default="google-chrome");p.add_argument("--audio",type=Path);p.add_argument("--software",action="store_true",help="Use isolated software WebGL for reviewed local assets")
    a=p.parse_args();print(json.dumps(run(a.job,a.mp4,a.chrome,a.audio,a.software),indent=2))
