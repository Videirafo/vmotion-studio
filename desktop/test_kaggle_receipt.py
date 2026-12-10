import copy
import json
import tempfile
import unittest
from pathlib import Path
from kaggle_receipt import validate
from kaggle_probe import prepare

class TestReceipt(unittest.TestCase):
    def fixture(self):
        return {"schema":"videira.compute.cuda-fleet-probe/2","data_class":"synthetic","gpu_count":2,
                "devices":[{"index":i,"name":"synthetic fixture","vram_bytes":1024,"seconds":0.1,"correct":True,"matrix_size":1024} for i in range(2)],
                "cuda_operation_pass":True,"neural_3d_executed":False}
    def test_valid(self):
        r=validate(self.fixture())
        self.assertEqual(r["gpu_count"],2)
        self.assertIn("not attested",r["scope"])
    def test_reject_duplicate(self):
        r=self.fixture();r["devices"][1]["index"]=0
        with self.assertRaises(ValueError):validate(r)
    def test_reject_failure(self):
        r=self.fixture();r["devices"][0]["correct"]=False
        with self.assertRaises(ValueError):validate(r)
    def test_reject_nonfinite(self):
        r=self.fixture();r["devices"][0]["seconds"]=float("nan")
        with self.assertRaises(ValueError):validate(r)
    def test_reject_neural_claim(self):
        r=self.fixture();r["neural_3d_executed"]=True
        with self.assertRaises(ValueError):validate(r)
    def test_reject_missing_device(self):
        r=self.fixture();r["devices"].pop()
        with self.assertRaises(ValueError):validate(r)
    def test_prepare_is_private_and_finite(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest=Path(tmp)/"probe"
            m=prepare("synthetic-user",dest)
            self.assertEqual(m["is_private"],"true")
            self.assertEqual(m["enable_internet"],"false")
            notebook=json.loads((dest/"probe.ipynb").read_text())
            self.assertEqual(len(notebook["cells"]),2)
            source="".join(notebook["cells"][1]["source"])
            compile(source,"probe.py","exec")
            self.assertIn("range(torch.cuda.device_count())",source)
            self.assertIn("cuda-fleet-report.json",source)
            self.assertNotIn("TripoSR",source)

if __name__=="__main__":unittest.main()
