"""Prepare a non-dispatching private render request for the existing Compute Lab router."""
import argparse,hashlib,json
from pathlib import Path

def request(job,workers):
    if not job.is_file() or job.stat().st_size>1500000:raise ValueError("Invalid job")
    raw=job.read_bytes();j=json.loads(raw)
    if j.get("schema") not in ("vmotion.production/1","vmotion.production/2") or j.get("engine") not in ("story","diorama"):raise ValueError("Invalid job")
    w,h,n,fps=(j.get(k) for k in ("width","height","frames","fps"))
    if (w,h) not in ((720,720),(720,1280),(1080,1080),(1080,1920)) or type(fps) is not int or fps not in (12,24,30) or type(n) is not int or not 0<n<=fps*12:raise ValueError("Invalid job dimensions")
    if not isinstance(workers,list) or len(workers)>32:raise ValueError("Invalid worker list")
    # This Chrome-based pipeline requires a verified matching runtime, not just generic H264 capability.
    keys=("id","kind","approved","online","terminal_ready","h264","cost_cents","free_bytes","ram_bytes","benchmark_fps","vmotion_runtime_verified","isolated_budget_ok")
    allowed=[{k:w[k] for k in keys if k in w} for w in workers if isinstance(w,dict) and w.get("kind") in ("pc","s24","vps") and w.get("vmotion_runtime_verified") is True]
    return {"job":{"purpose":"local_production","data_class":"private","width":w,"height":h,"segment_frames":n,"source_sha256":hashlib.sha256(raw).hexdigest()},"workers":allowed}
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("job",type=Path);p.add_argument("workers",type=Path);p.add_argument("request",type=Path);a=p.parse_args()
    if a.workers.stat().st_size>65536:raise ValueError("Worker list too large")
    result=request(a.job,json.loads(a.workers.read_text(encoding="utf-8")))
    with a.request.open("x",encoding="utf-8") as f:json.dump(result,f,indent=2)
    print("PRIVATE_ROUTE_REQUEST_READY; no dispatch")
