"""Prepare only the finite synthetic CUDA probe for Kaggle's official CLI.
No authentication, API call, upload, submission or model installation is executed here.
"""
import argparse, json, re
from pathlib import Path
def prepare(owner,dest):
    if not re.fullmatch(r"[a-zA-Z0-9_-]{2,50}",owner):raise ValueError("Use your Kaggle username slug.")
    notebook=json.loads((Path(__file__).resolve().parents[1]/"compute-lab-gpu.ipynb").read_text(encoding="utf-8"))
    notebook["cells"]=notebook["cells"][:2]
    dest.mkdir(parents=False,exist_ok=False)
    (dest/"probe.ipynb").write_text(json.dumps(notebook,ensure_ascii=False,indent=2),encoding="utf-8")
    meta={"id":owner+"/videira-compute-lab-cuda-probe","title":"Videira Compute Lab CUDA Probe","code_file":"probe.ipynb","language":"python","kernel_type":"notebook","is_private":"true","enable_gpu":"true","enable_internet":"false","dataset_sources":[],"competition_sources":[],"kernel_sources":[],"model_sources":[]}
    (dest/"kernel-metadata.json").write_text(json.dumps(meta,indent=2),encoding="utf-8")
    return meta
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("username");p.add_argument("folder",type=Path);a=p.parse_args();print(json.dumps(prepare(a.username,a.folder)))
