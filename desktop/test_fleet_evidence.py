import unittest
from fleet_evidence import agent,s22,import_bundle,timestamp
from fleet_plan import plan

TIME="2026-12-10T22:05:10Z"
def receipt():
    return {"status":"completed","capability":"system.info","deviceId":"mac","completedAt":TIME,
            "result":{"platform":"darwin","freeMemoryMb":289,"totalMemoryMb":8192,"privateValue":"not exported"}}
def phone():
    return {"node":"S22-Ultra","arch":"aarch64","memory":{"MemAvailable_KiB":4961784,"MemTotal_KiB":11473784},"disk_free_bytes":212654952448}
class TestEvidence(unittest.TestCase):
    def test_agent(self):
        n=agent(receipt())
        self.assertEqual(n["ram_available_mib"],289)
        self.assertNotIn("privateValue",n)
        self.assertFalse(n["execution_proven"])
        self.assertEqual(n["capabilities"],[])
    def test_reject_pending(self):
        with self.assertRaises(ValueError):agent(receipt()|{"status":"queued"})
    def test_wrong_capability(self):
        with self.assertRaises(ValueError):agent(receipt()|{"capability":"file.read"})
    def test_timezone(self):
        with self.assertRaises(ValueError):timestamp("2026-12-10T22:05:10")
    def test_phone(self):
        n=s22(phone(),TIME)
        self.assertEqual(n["ram_available_mib"],4845)
        self.assertIsNone(n["battery_temp_c"])
        self.assertEqual(n["disk_available_mib"],202803)
    def test_bad_memory(self):
        p=phone();p["memory"]["MemAvailable_KiB"]=999999999
        with self.assertRaises(ValueError):s22(p,TIME)
    def test_duplicates(self):
        with self.assertRaises(ValueError):import_bundle({"schema":"videira.compute.evidence/1","agents":[receipt(),receipt()],"s22":None})
    def test_no_automatic_eligibility(self):
        nodes=import_bundle({"schema":"videira.compute.evidence/1","agents":[receipt()],"s22":{"status":phone(),"observed_at":TIME}})
        r=plan({"task":"llm-small","data_class":"private","purpose":"production"},nodes,timestamp(TIME)+1)
        self.assertIsNone(r["candidate"])
        self.assertFalse(r["dispatch_authorized"])
        self.assertEqual(len(r["excluded"]),2)
if __name__=="__main__":unittest.main()
