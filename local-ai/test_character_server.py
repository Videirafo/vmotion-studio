import json, threading, unittest
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from unittest.mock import patch
from pathlib import Path
from character_server import Gateway
from test_comfy_character import PNG
class GatewayTests(unittest.TestCase):
 def test_loopback_guard_and_fixed_job(self):
  def fake_run(src,checkpoint,out,timeout):
   from comfy_character import parse_job
   job,raw,_=parse_job(src);self.assertEqual(job["kind"],"character-txt2img");self.assertIsNone(raw)
   out.write_bytes(PNG)
  with Gateway(0,"test.safetensors",{"ia.html"}) as s,patch("comfy_character.run",side_effect=fake_run):
   t=threading.Thread(target=s.serve_forever,daemon=True);t.start()
   try:
    data=json.dumps(dict(schema=2,kind="character-txt2img",name="QA",style="cartoon",prompt="blue jacket",traits="",composition="full",reference=None,seed=3)).encode()
    url=s.origin+"/api/generate"
    headers={"Origin":s.origin,"X-VMotion-Token":s.token,"Content-Type":"application/json"}
    with urlopen(Request(url,data=data,headers=headers),timeout=5) as r:self.assertEqual(r.read(),PNG)
    for h in [dict(headers,Origin="https://example.com"),dict(headers,**{"X-VMotion-Token":"bad"}),dict(headers,Host="example.com")]:
     with self.assertRaises(HTTPError) as e:urlopen(Request(url,data=data,headers=h),timeout=5)
     self.assertEqual(e.exception.code,403)
    with self.assertRaises(HTTPError) as e:urlopen(s.origin+"/local-ai/character_server.py",timeout=5)
    self.assertEqual(e.exception.code,404)
   finally:s.shutdown();t.join()
if __name__=="__main__":unittest.main()
