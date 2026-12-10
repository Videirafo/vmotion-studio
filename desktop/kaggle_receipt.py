"""Validate a synthetic CUDA receipt without claiming cryptographic attestation."""
import argparse
import json
import math
from pathlib import Path

def validate(report):
    if not isinstance(report, dict) or report.get("schema") != "videira.compute.cuda-fleet-probe/2":
        raise ValueError("unsupported receipt")
    count = report.get("gpu_count")
    devices = report.get("devices")
    if type(count) is not int or not 1 <= count <= 16 or not isinstance(devices, list) or len(devices) != count:
        raise ValueError("invalid device count")
    if report.get("data_class") != "synthetic" or report.get("neural_3d_executed") is not False:
        raise ValueError("unexpected scope")
    for i, d in enumerate(devices):
        if not isinstance(d, dict) or type(d.get("index")) is not int or d["index"] != i:
            raise ValueError("missing or duplicate device")
        if not isinstance(d.get("name"), str) or not d["name"].strip() or len(d["name"]) > 200:
            raise ValueError("invalid device name")
        if type(d.get("vram_bytes")) is not int or d["vram_bytes"] <= 0:
            raise ValueError("invalid VRAM")
        elapsed = d.get("seconds")
        if type(elapsed) not in (int, float) or not math.isfinite(elapsed) or elapsed <= 0:
            raise ValueError("invalid duration")
        if d.get("correct") is not True or d.get("matrix_size") != 1024:
            raise ValueError("matrix correctness not established")
    if report.get("cuda_operation_pass") is not True:
        raise ValueError("probe did not pass")
    return {"status":"RECEIPT_VALIDATED","gpu_count":count,"gpu_names":[d["name"] for d in devices],
            "vram_bytes_per_device":[d["vram_bytes"] for d in devices],
            "scope":"synthetic research; self-reported, not attested","neural_3d_executed":False}

if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("receipt",type=Path)
    a=p.parse_args()
    if a.receipt.stat().st_size > 64*1024: raise ValueError("oversized receipt")
    print(json.dumps(validate(json.loads(a.receipt.read_text(encoding="utf-8"))),indent=2))
