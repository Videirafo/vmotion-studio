import base64
import json
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import comfy_character as engine

PNG=base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==")
def job():
    return dict(schema=1,kind="character-img2img",name="Original",style="cartoon",traits="black jacket",composition="same",seed=123,reference="data:image/png;base64,"+base64.b64encode(PNG).decode())
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def respond(self,obj):
        body=json.dumps(obj).encode() if isinstance(obj,dict) else obj
        self.send_response(200);self.end_headers();self.wfile.write(body)
    def do_GET(self):
        if self.path.startswith("/object_info/"):
            self.respond({"CheckpointLoaderSimple":{"input":{"required":{"ckpt_name":[["test.safetensors"]]}}}})
        elif self.path=="/history/test-job":
            self.respond({"test-job":{"status":{"completed":True,"status_str":"success"},"outputs":{"8":{"images":[{"type":"output","filename":"out.png","subfolder":""}]}}}})
        elif self.path.startswith("/view?"):self.respond(PNG)
        else:self.send_error(404)
    def do_POST(self):
        raw=self.rfile.read(int(self.headers["Content-Length"]))
        if self.path=="/upload/image":
            import re
            name=re.search(rb'filename="([^"]+)"',raw)[1].decode()
            assert PNG in raw
            self.respond({"name":name,"subfolder":"","type":"input"})
        elif self.path=="/prompt":
            graph=json.loads(raw)["prompt"]
            if graph["3"]["class_type"]=="EmptyLatentImage":
                assert graph["6"]["inputs"]["denoise"]==1.0 and "2" not in graph
                assert "blue jacket" in graph["4"]["inputs"]["text"]
            else:
                assert graph["6"]["inputs"]["denoise"]==.45
                assert "black jacket" in graph["4"]["inputs"]["text"]
                assert graph["2"]["inputs"]["image"].startswith("vmotion-")
            self.respond({"prompt_id":"test-job","node_errors":{}})
        else:self.send_error(404)
class Tests(unittest.TestCase):
    def test_contract(self):
        g=engine.graph(job(),"test.safetensors","source.png")
        self.assertEqual(len(g),8)
        self.assertEqual(g["3"]["class_type"],"VAEEncode")
        with self.assertRaises(ValueError):engine.graph(job(),"../model.safetensors","source.png")
    def test_local_protocol(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d);src=p/"job.json";src.write_text(json.dumps(job()))
            server=HTTPServer(("127.0.0.1",0),Handler)
            thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
            old=engine.BASE;engine.BASE="http://127.0.0.1:"+str(server.server_port)
            try:
                report=engine.run(src,"test.safetensors",p/"out.png",timeout=4)
                self.assertEqual((p/"out.png").read_bytes(),PNG)
                self.assertTrue(report["review_required"])
                self.assertFalse(report["publication_authorized"])
                with self.assertRaises(ValueError):engine.run(src,"test.safetensors",p/"out.png")
            finally:
                engine.BASE=old;server.shutdown();server.server_close();thread.join()
    def test_text_mode_protocol(self):
        j=dict(job(),schema=2,kind="character-txt2img",prompt="Woman in blue jacket",composition="full",reference=None)
        with tempfile.TemporaryDirectory() as d:
            p=Path(d);src=p/"job.json";src.write_text(json.dumps(j))
            self.assertIsNone(engine.parse_job(src)[1])
            self.assertEqual(engine.graph(j,"test.safetensors",None)["3"]["class_type"],"EmptyLatentImage")
            server=HTTPServer(("127.0.0.1",0),Handler);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
            old=engine.BASE;engine.BASE="http://127.0.0.1:"+str(server.server_port)
            try:
                r=engine.run(src,"test.safetensors",p/"out.png",timeout=4)
                self.assertIsNone(r["reference_sha256"]);self.assertEqual((p/"out.png").read_bytes(),PNG)
            finally:engine.BASE=old;server.shutdown();server.server_close();thread.join()
            j["prompt"]="";src.write_text(json.dumps(j))
            with self.assertRaises(ValueError):engine.parse_job(src)
    def test_invalid_image(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"job.json";j=job();j["reference"]="data:image/png;base64,YWJj";p.write_text(json.dumps(j))
            with self.assertRaises(ValueError):engine.parse_job(p)
if __name__=="__main__":unittest.main()
