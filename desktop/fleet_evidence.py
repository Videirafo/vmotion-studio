"""Import bounded, locally collected evidence. Observations are not attestations."""
import argparse
from datetime import datetime
import json
import math
from pathlib import Path
from fleet_plan import load, plan

def timestamp(value):
    if not isinstance(value,str) or len(value)>40: raise ValueError("invalid timestamp")
    dt=datetime.fromisoformat(value.replace("Z","+00:00"))
    if dt.tzinfo is None: raise ValueError("timezone required")
    return dt.timestamp()

def memory(x,total):
    if type(x) is not int or type(total) is not int or not 0<=x<=total<=1048576 or total==0:
        raise ValueError("invalid memory")
    return x

def agent(receipt):
    if not isinstance(receipt,dict) or receipt.get("status")!="completed" or receipt.get("capability")!="system.info":
        raise ValueError("completed system.info required")
    r=receipt.get("result")
    if not isinstance(r,dict) or r.get("platform") not in ("darwin","win32","linux","android"):
        raise ValueError("invalid platform")
    ident=receipt.get("deviceId")
    if not isinstance(ident,str) or not 1<=len(ident)<=80: raise ValueError("invalid device id")
    return {"id":ident,"kind":"phone" if r["platform"]=="android" else "desktop",
        "observed_at":timestamp(receipt.get("completedAt")),"online":None,"execution_proven":False,
        "busy":None,"additional_cost":None,"capabilities":[],
        "ram_available_mib":memory(r.get("freeMemoryMb"),r.get("totalMemoryMb")),
        "disk_available_mib":None,"gpu_free_mib":None,"battery_temp_c":None,"battery_percent":None,
        "quota_confirmed":None,"evidence":"completed system.info; live readiness and workload proof still required"}

def s22(status,observed_at):
    if not isinstance(status,dict) or status.get("node")!="S22-Ultra" or status.get("arch")!="aarch64":
        raise ValueError("invalid S22 status")
    m=status.get("memory")
    if not isinstance(m,dict): raise ValueError("memory missing")
    a,t=m.get("MemAvailable_KiB"),m.get("MemTotal_KiB")
    if type(a) is not int or type(t) is not int or not 0<=a<=t<=1048576*1024 or t==0: raise ValueError("invalid memory")
    disk=status.get("disk_free_bytes")
    if type(disk) is not int or not 0<=disk<=1073741824*1024**2: raise ValueError("invalid disk")
    return {"id":"s22-ultra-lan","kind":"phone","observed_at":timestamp(observed_at),
        "online":None,"execution_proven":False,"busy":None,"additional_cost":None,
        "capabilities":[],"ram_available_mib":a//1024,"disk_available_mib":disk//1024**2,
        "gpu_free_mib":None,"battery_temp_c":None,"battery_percent":None,"quota_confirmed":None,
        "evidence":"SSH worker status; thermal and workload evidence still required"}

def import_bundle(bundle):
    if not isinstance(bundle,dict) or set(bundle)!={"schema","agents","s22"} or bundle["schema"]!="videira.compute.evidence/1":
        raise ValueError("invalid bundle")
    if not isinstance(bundle["agents"],list) or len(bundle["agents"])>15: raise ValueError("invalid agents")
    nodes=[agent(r) for r in bundle["agents"]]
    if bundle["s22"] is not None:
        row=bundle["s22"]
        if not isinstance(row,dict) or set(row)!={"status","observed_at"}: raise ValueError("invalid S22 evidence")
        nodes.append(s22(row["status"],row["observed_at"]))
    if len({n["id"] for n in nodes})!=len(nodes):raise ValueError("duplicate node")
    return nodes

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("bundle",type=Path);p.add_argument("output",type=Path)
    a=p.parse_args()
    data=import_bundle(load(a.bundle))
    with a.output.open("x",encoding="utf-8") as f:json.dump(data,f,indent=2)
