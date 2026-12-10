"""Reviewable creative guidance alongside the existing Compute Lab request."""
import argparse
import json
import sys
from pathlib import Path
from prompt_bridge import compose
from route_job import request

def prepare(skill_repo, brief, job, workers):
    route = request(job, workers)
    return {"schema": "videira.guided-route/1", "guidance": compose(skill_repo, brief),
            "route_request": route, "dispatch": False, "review_required": True}

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--skill-repo", required=True, type=Path)
    p.add_argument("job", type=Path)
    p.add_argument("workers", type=Path)
    a = p.parse_args()
    if a.workers.stat().st_size > 65536:
        raise ValueError("Worker list too large")
    brief = sys.stdin.buffer.read(16001)
    if len(brief) > 16000:
        raise ValueError("Brief too large")
    print(json.dumps(prepare(a.skill_repo, brief.decode("utf-8"), a.job,
                             json.loads(a.workers.read_text(encoding="utf-8"))), indent=2))
if __name__ == "__main__":
    main()
