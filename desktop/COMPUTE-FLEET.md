# Compute Lab — fleet planning
This component is advisory. No network, command execution, credentials, pairing, model installation, or automatic dispatch is performed. Existing agents and permission checks remain authoritative.

## Local usage
From the repository root:
```sh
python desktop/fleet_plan.py request.json observations.json
python desktop/fleet_report.py request.json observations.json report.html
python -m unittest discover -s desktop -p 'test_fleet*.py'
```
The HTML is a static responsive report; open it locally. It does not refresh or start a job. The output file must not already exist.

Request fields: task (llm-small, llm-ptbr, rag, voice, render, neural3d), data_class (synthetic, private, public), purpose (research, production).
Observation list fields: id, kind (phone, desktop, vps, research_gpu), observed_at (Unix seconds), online, execution_proven, busy, additional_cost ("zero"), capabilities (llm, embeddings, voice, render, neural3d), ram_available_mib, disk_available_mib, gpu_free_mib (per device, never summed), battery_temp_c, battery_percent, quota_confirmed. Missing resource evidence excludes the node. Supply only observations measured by an authorized local agent; the planner cannot authenticate them.

RAM requirements and reserves are conservative initial estimates, not measured performance guarantees. Phone battery temperature is not CPU temperature. Kaggle is restricted here to synthetic research and needs a fresh quota check; a prior CUDA receipt does not establish current free VRAM or active capacity. The separate receipt validator does not constitute attestation.

## Remaining acceptance
Integrate a live, authenticated fleet collector; verify S22 thermal API and voice/embedding models; compare pre/post RAM on the phone; test Magnitude in isolation on a supported host; run the Kaggle notebook in an authenticated private session; verify neural 3D outputs and validate the complete queue. This component intentionally does not mark these as done.

## Evidence importer
Use `python desktop/fleet_evidence.py evidence.json observations.json` before the planner. The input is a private local JSON object with schema "videira.compute.evidence/1", agents (a list of completed system.info command receipts), and s22 (null or an object containing status from the existing S22 worker and observed_at in ISO 8601 with timezone). The importer removes unrelated receipt fields, converts S22 KiB/bytes to MiB, and preserves unknown thermal, quota, capability and execution information. A collected resource sample alone is not proof of current workload readiness. Never commit real device receipts or identifiers into a public repository.
