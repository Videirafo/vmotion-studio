"""Read-only resource planner. Never launches, authenticates or dispatches work."""
import argparse
import json
import math
import time
from pathlib import Path

MIB = 1024**2
# Minimum working memory is a conservative planning estimate, not a benchmark.
PROFILES = {
    "llm-small": ("llm", 900, 0, 1024),
    "llm-ptbr": ("llm", 1800, 0, 2048),
    "rag": ("embeddings", 600, 0, 1024),
    "voice": ("voice", 1200, 0, 1024),
    "render": ("render", 1000, 0, 2048),
    "neural3d": ("neural3d", 2500, 12000, 8192),
}
NODE_KINDS = {"phone", "desktop", "vps", "research_gpu"}
CAPS = {p[0] for p in PROFILES.values()}
def integer(x, lo, hi):
    return type(x) is int and lo <= x <= hi

def plan(request, nodes, now=None):
    now = time.time() if now is None else now
    if not isinstance(request,dict) or set(request)!={"task","data_class","purpose"}:
        raise ValueError("invalid request fields")
    task=request["task"]
    if task not in PROFILES or request["data_class"] not in ("synthetic","private","public") or request["purpose"] not in ("research","production"):
        raise ValueError("invalid workload")
    if not isinstance(nodes,list) or len(nodes)>16:
        raise ValueError("invalid fleet")
    cap,working,vram,disk=PROFILES[task]
    seen=set()
    candidates=[]
    excluded=[]
    for n in nodes:
        if not isinstance(n,dict): raise ValueError("invalid observation")
        ident=n.get("id")
        if not isinstance(ident,str) or not 1<=len(ident)<=80 or ident in seen:
            raise ValueError("invalid or duplicate node id")
        seen.add(ident)
        why=[]
        kind=n.get("kind")
        observed=n.get("observed_at")
        if kind not in NODE_KINDS: why.append("unknown_node_kind")
        if type(observed) not in (int,float) or not math.isfinite(observed) or not 0<=now-observed<=120:
            why.append("stale_or_missing_observation")
        if n.get("online") is not True or n.get("execution_proven") is not True: why.append("execution_not_proven")
        if n.get("busy") is not False: why.append("busy_or_unknown")
        if n.get("additional_cost") != "zero": why.append("cost_unknown")
        caps=n.get("capabilities")
        if not isinstance(caps,list) or any(not isinstance(c,str) or c not in CAPS for c in caps) or cap not in caps:
            why.append("capability_unproven")
        if kind=="research_gpu" and (request["data_class"]!="synthetic" or request["purpose"]!="research"):
            why.append("research_synthetic_only")
        if kind=="research_gpu" and n.get("quota_confirmed") is not True: why.append("quota_unknown")
        free=n.get("ram_available_mib")
        reserve=1536 if kind=="phone" else 2048
        if not integer(free,0,1048576) or free<working+reserve: why.append("ram_reserve")
        storage=n.get("disk_available_mib")
        if not integer(storage,0,1073741824) or storage<disk: why.append("disk_reserve")
        if vram:
            gpu=n.get("gpu_free_mib")
            # Do not add VRAM from independent cards.
            if not isinstance(gpu,list) or not gpu or not all(integer(x,0,1048576) for x in gpu) or max(gpu)<vram:
                why.append("per_gpu_vram")
        if kind=="phone":
            temp=n.get("battery_temp_c")
            if type(temp) not in (float,int) or not math.isfinite(temp) or not 0<=temp<42:
                why.append("thermal_unknown_or_high")
            battery=n.get("battery_percent")
            if not integer(battery,0,100) or battery<30: why.append("battery_reserve")
        if why:
            excluded.append({"id":ident,"reasons":why})
        else:
            # Prefer phone for light tasks and keep VPS as last resort.
            preference={"phone":3,"desktop":2,"research_gpu":1,"vps":0}[kind]
            candidates.append((preference,free-working-reserve,ident))
    candidates.sort(key=lambda x:(-x[0],-x[1],x[2]))
    return {"schema":"videira.compute.plan/1","task":task,
            "candidate":candidates[0][2] if candidates else None,
            "eligible":[x[2] for x in candidates],"excluded":excluded,
            "dispatch_authorized":False,"automatic_execution":False,
            "scope":"advisory; operator authorization and live acceptance required"}

def load(path):
    if path.stat().st_size>128*1024: raise ValueError("input too large")
    return json.loads(path.read_text(encoding="utf-8"))

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("request",type=Path);p.add_argument("observations",type=Path)
    a=p.parse_args()
    print(json.dumps(plan(load(a.request),load(a.observations)),indent=2,ensure_ascii=False))
