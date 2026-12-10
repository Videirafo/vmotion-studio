"""Explicit offline bridge to reviewed HyperVideiraSkill creative guidance."""
import argparse
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

SKILL_REVISION = "944be8a2ee6c43e3230e4d4366b8932dc66fba04"
FILES = ("scripts/prompt_intelligence.py", "templates/prompt-patterns.json")
CHECKS = {"scope", "security", "privacy", "cost", "tests", "evidence"}
RUNNER = """import importlib.util,json,sys
from pathlib import Path
p=Path(sys.argv[1])/'scripts'/'prompt_intelligence.py'
s=importlib.util.spec_from_file_location('reviewed_prompt_intelligence',p)
m=importlib.util.module_from_spec(s)
s.loader.exec_module(m)
print(json.dumps(m.compose(sys.stdin.read(), 'creative'), ensure_ascii=True))
"""

def compose(repo, task):
    if not isinstance(task, str) or not task.strip() or len(task) > 4000:
        raise ValueError("Brief inválido.")
    repo = Path(repo).resolve(strict=True)
    if not repo.is_dir():
        raise ValueError("Repositório inválido.")
    def git(*args):
        return subprocess.run(["git", "-C", str(repo), *args], check=True,
                              capture_output=True, timeout=10).stdout
    if git("rev-parse", "--verify", SKILL_REVISION + "^{commit}").decode().strip() != SKILL_REVISION:
        raise ValueError("Revisão não disponível.")
    with tempfile.TemporaryDirectory(prefix="creative-prompt-") as tmp:
        root = Path(tmp)
        for name in FILES:
            raw = git("show", SKILL_REVISION + ":" + name)
            if not 0 < len(raw) <= 262144:
                raise ValueError("Arquivo de skill inválido.")
            path = root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(raw)
        result = subprocess.run([sys.executable, "-I", "-B", "-c", RUNNER, str(root)],
                                input=task.encode("utf-8"), capture_output=True, timeout=10, check=True)
    if len(result.stdout) > 32768:
        raise ValueError("Resposta acima do limite.")
    report = json.loads(result.stdout)
    if (not isinstance(report, dict) or report.get("schema") != 1
        or report.get("profile") != "creative" or report.get("decision") != "REVIEW_REQUIRED"
        or report.get("automatic_execution") is not False or report.get("network_access") is not False
        or not isinstance(report.get("acceptance"), list) or set(report["acceptance"]) != CHECKS
        or not isinstance(report.get("patterns"), list)
        or not 1 <= len(report["patterns"]) <= 8
        or not all(isinstance(x, str) and re.fullmatch(r"[a-z0-9-]+", x) for x in report["patterns"])
        or not isinstance(report.get("instruction"), str)
        or not isinstance(report.get("deliverables"), list)
        or not all(isinstance(x, str) for x in report["deliverables"])):
        raise ValueError("Contrato de orientação incompatível.")
    return {"schema": "videira.creative-guidance/1", "skill_revision": SKILL_REVISION,
            "decision": "REVIEW_REQUIRED", "patterns": report["patterns"],
            "instruction": report["instruction"], "deliverables": report["deliverables"],
            "acceptance": sorted(CHECKS), "dispatch": False, "rendered": False}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--skill-repo", required=True, type=Path)
    args = parser.parse_args()
    try:
        task = sys.stdin.buffer.read(16001)
        if len(task) > 16000:
            raise ValueError("Brief acima do limite.")
        print(json.dumps(compose(args.skill_repo, task.decode("utf-8")), ensure_ascii=True, indent=2))
        return 0
    except (OSError, ValueError, TypeError, subprocess.SubprocessError):
        print(json.dumps({"decision": "NO-GO", "dispatch": False, "rendered": False}))
        return 1

if __name__ == "__main__":
    raise SystemExit(main())
