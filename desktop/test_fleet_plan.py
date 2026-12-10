import unittest
from fleet_plan import plan

NOW=2000
def node(ident="s22",kind="phone",**kwargs):
    return dict(id=ident,kind=kind,observed_at=NOW-1,online=True,execution_proven=True,busy=False,
        additional_cost="zero",capabilities=["llm","embeddings","voice","render","neural3d"],
        ram_available_mib=5000,disk_available_mib=100000,gpu_free_mib=[15000,15000],
        battery_temp_c=34,battery_percent=80,quota_confirmed=True)|kwargs
def req(task="llm-small",data_class="private",purpose="production"):
    return dict(task=task,data_class=data_class,purpose=purpose)
class TestFleetPlan(unittest.TestCase):
    def test_phone_first(self):
        r=plan(req(),[node("vps","vps"),node()],NOW)
        self.assertEqual(r["candidate"],"s22")
        self.assertFalse(r["dispatch_authorized"])
    def test_stale_and_offline(self):
        r=plan(req(),[node(observed_at=NOW-121),node("pc","desktop",online=False)],NOW)
        self.assertIsNone(r["candidate"])
    def test_reserve(self):
        self.assertIsNone(plan(req(),[node(ram_available_mib=2400)],NOW)["candidate"])
    def test_temperature_unknown(self):
        self.assertIsNone(plan(req(),[node(battery_temp_c=None)],NOW)["candidate"])
    def test_temperature_high(self):
        self.assertIsNone(plan(req(),[node(battery_temp_c=42)],NOW)["candidate"])
    def test_busy(self):
        self.assertIsNone(plan(req(),[node(busy=None)],NOW)["candidate"])
    def test_unknown_cost(self):
        self.assertIsNone(plan(req(),[node(additional_cost=None)],NOW)["candidate"])
    def test_quota(self):
        self.assertIsNone(plan(req("neural3d","synthetic","research"),[node("k","research_gpu",quota_confirmed=False)],NOW)["candidate"])
    def test_private_not_sent(self):
        self.assertIsNone(plan(req("neural3d"),[node("k","research_gpu")],NOW)["candidate"])
    def test_separate_vram(self):
        self.assertIsNone(plan(req("neural3d","synthetic","research"),[node("k","research_gpu",gpu_free_mib=[8000,8000])],NOW)["candidate"])
    def test_cuda_candidate(self):
        self.assertEqual(plan(req("neural3d","synthetic","research"),[node("k","research_gpu")],NOW)["candidate"],"k")
    def test_missing_capability(self):
        self.assertIsNone(plan(req("voice"),[node(capabilities=["llm"])],NOW)["candidate"])
    def test_duplicate(self):
        with self.assertRaises(ValueError):plan(req(),[node(),node()],NOW)
    def test_no_implicit_commands(self):
        with self.assertRaises(ValueError):plan(req()|{"command":"anything"},[node()],NOW)
    def test_future_sample(self):
        self.assertIsNone(plan(req(),[node(observed_at=NOW+1)],NOW)["candidate"])

if __name__=="__main__": unittest.main()
