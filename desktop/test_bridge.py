import json, tempfile, unittest, shutil
from pathlib import Path
from bridge import ingest, inventory, render_command, reference_catalog, reference_preview
from install import prepare
ROOT=Path(__file__).resolve().parents[1]
class BridgeTests(unittest.TestCase):
 def test_native_patch(self):
  source="from urllib.parse import urlsplit\nclass H:\n def do_GET(self):\n  try:\n   if path=='/api/state':self.js(state());return\n  except Exception:pass\n def do_POST(self):\n  try:\n   if not 0<n<=262144:raise ValueError('Requisição inválida')\n  except Exception:pass\n"
  s,h=prepare(source,'<button id="toggle-library"></button></body>','<dialog></dialog>')
  self.assertIn("unified_ingest",s);self.assertIn("open-unified",h)
  with self.assertRaises(ValueError):prepare(s,h,"")
 def test_reference_library(self):
  with tempfile.TemporaryDirectory() as temp:
   d=Path(temp);c=d/"catalog";c.mkdir();(c/"previews").mkdir();key="a"*24
   (d/"unified-library.json").write_text(json.dumps({"catalog_directory":str(c)}))
   (c/"catalog.json").write_text(json.dumps({"assets":[{"id":key,"path":"Test.mp4","kind":"video","preview":"previews/"+key+".jpg","rights":"approved"}]}))
   (c/"previews"/(key+".jpg")).write_bytes(b"fixture")
   self.assertEqual(reference_catalog(d)[0]["use"],"reference_only")
   self.assertEqual(reference_catalog(d)[0]["rights"],"unverified")
   self.assertEqual(reference_preview(d,key).name,key+".jpg")
   with self.assertRaises(ValueError):reference_preview(d,"../secret")
 def test_ingest(self):
  if not shutil.which("node"):self.skipTest("Node missing")
  import subprocess
  raw=subprocess.check_output(["node","--input-type=module","-e",'import {compileJob} from "./production-job.mjs";import {DEFAULT} from "./diorama-core.mjs";console.log(JSON.stringify(compileJob("diorama",{...DEFAULT,duration:4})))'],cwd=ROOT)
  with tempfile.TemporaryDirectory() as temp:
   d=Path(temp);r=ingest(raw,d,"node",ROOT);self.assertEqual(r,ingest(raw,d,"node",ROOT));self.assertEqual(len(inventory(d)),1)
   self.assertEqual(render_command(d,r["id"],ROOT,"python")[0],"python")
   with self.assertRaises(ValueError):ingest(b'{}',d,"node",ROOT)
   (d/(r["id"]+".json")).write_bytes(b'{}');self.assertEqual(inventory(d),[])
   with self.assertRaises(ValueError):render_command(d,r["id"],ROOT,"python")
if __name__=="__main__":unittest.main()
