import json,tempfile,unittest
from pathlib import Path
from route_job import request
class RouteTest(unittest.TestCase):
 def test_private_contract(self):
  with tempfile.TemporaryDirectory() as d:
   p=Path(d)/"job.json";p.write_text(json.dumps(dict(schema="vmotion.production/2",engine="story",width=1080,height=1920,fps=24,frames=96)))
   workers=[dict(id="pc",kind="pc",vmotion_runtime_verified=True,extra="not copied"),dict(id="cloud",kind="kaggle",vmotion_runtime_verified=True),dict(id="mobile",kind="s24",vmotion_runtime_verified=False)]
   j=request(p,workers);self.assertEqual(j["job"]["data_class"],"private");self.assertEqual(j["workers"],[dict(id="pc",kind="pc",vmotion_runtime_verified=True)]);self.assertEqual(len(j["job"]["source_sha256"]),64)
   p.write_text("{}")
   with self.assertRaises(ValueError):request(p,workers)
if __name__=="__main__":unittest.main()
