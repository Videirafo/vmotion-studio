# Production V24–V30 — convergence and limits
Base: VMotion V21. V22 neural inference and V23 general skinned glTF import are still prerequisites for a personal neural 3D character; no claim of completion by renumbering.
 
| Cycle | Delivered | Remaining |
|---|---|---|
| V24 | Original continuous limb geometry, normalized two-bone skin weights, existing joint controls, deformation measured at evaluated vertices. | Whole-body deformable topology, fingers, IK and full glTF skin import. |
| V25 | Three mouth morph targets (open, round, smile) plus existing head, eye and brow controls. | Complete facial rig, face capture and expression library. |
| V26 | Story editor imports existing Compute Lab timed visemes bound to the exact reimported WAV SHA-256. Supports prior Rhubarb format. Offline V2 preserves timed cues; Diorama V2 maps amplitude-derived cues to mouth morphs. | Actual forced alignment model/runtime and phonetic accuracy review. No automated phoneme extraction was run. |
| V27 | Preserves the existing approved local personal artwork workflow without treating a flat image as a 3D rig. Reuses the existing VMotion character intake/deformation evidence methodology. | Neural reference reconstruction, clothing/tattoos, complete body/face rig and approval of actual identity. No personal photo uploaded or new personal model generated. |
| V28 | V2 private job includes Full HD native canvas, 24fps timeline, WAV mix and mouth cues. Story 1080x1920; Diorama 1080x1080 (square, not vertical Full HD). Local renderer verifies embedded audio SHA-256 and output frame count, size, duration, AAC. | Up to 12s/job; personal art and external meshes still rejected offline, long sequences and cross-device performance QA. |
| V29 | Private render route request adapter to existing HyperVideiraSkill Compute Lab route command. Hash-bound request metadata only, no media in router; excludes Kaggle and non-verified VMotion runtimes. | Actual device benchmarking, transport/dispatch, mobile runtime, job recovery. |
| V30 | Shared frame monitor now includes scene navigation with exact frame bounds for both editors, Full HD job buttons and consistent delivery labels. | Unified editable multitrack timeline, undo/redo, all editors in one workspace. |
 
## Usage
In Histórias, generate/apply all voices (or import WAV). Import matching Rhubarb cues or Compute Lab aligned JSON in the existing viseme field. For a Compute Lab file first reimport the exact source WAV: its hash must match the alignment. Imported timing is not independently certified; fallback uses amplitude, not phonemes. In Diorama generate/apply both voices when needed.
Select **Full HD com áudio** (Histórias) or **1080 quadrado com áudio** (Diorama). The browser mixes the existing audio buffers, selected effects, ambience and music through OfflineAudioContext, serializes PCM16 mono 24kHz and hashes it. Keep JSON private. A new mix may differ for randomized sound design; the exported WAV is frozen for repeat renders. The renderer uses the supplied mouth cues at exact frame times. Silent jobs do not require a WAV.
 
From a local clone with Node 22+, Python, Chrome and FFmpeg:
    python local-ai/render_job.py vmotion-production-fullhd.json video.mp4
Do not add --audio to a V2 job with embedded WAV. V1 compatibility remains. Existing real-time exports remain available. No local server needs to remain running after rendering. Use --chrome with exact executable path on Windows. Do not disable the sandbox. Individual PNG and frame timeline review is available via offline-render.html.
 
For routing, create a private list of workers with measured free_bytes, ram_bytes, benchmark_fps and verified flags (approved, online, terminal_ready, h264, vmotion_runtime_verified, cost_cents=0, isolated_budget_ok for VPS). The existing Compute Lab router consumes:
    python local-ai/route_job.py vmotion-production-fullhd.json workers.json route.json
From the existing HyperVideiraSkill checkout:
    python -m scripts.intelligence_lab_v16 route --input route.json
The result is advisory and requires manual approval. Transfer the private JSON only to the approved local device via an authorized channel; never upload it to Kaggle. Do not use fixture capacities as telemetry.
 
## Evidence
- Node test: 166 of 252 limb vertices moved after a bend; 84 had blended weights; morph vertex displacement verified; alignment hash rejection and V2 constraints tested.
- Chrome headless software WebGL at 320px: Diorama pose replay, 1080 square job export, static evaluated geometry snapshot (214 meshes). Blender execution not tested.
- Story browser Full HD job with existing demo voice: 96 frames at 24fps, 37 amplitude-derived mouth cues, actual H.264/AAC 1080x1920 MP4 at 4.000s. SHA-256 3d5ad95153f7b4631554534b328c908753a13c7f48c08352aa606d0cfe9c32b5. No new inference or listening approval. First-frame replay passed.
- Compute Lab route integration test with fictitious worker profiles: selected pc-fixture; Kaggle excluded; dispatch false. Actual PC online, Intel HD Graphics 620 reported, Python/Node detected; FFmpeg/Blender/CUDA readiness not demonstrated. VPS no nvidia-smi, Blender, Kaggle CLI, torch or MFA detected; Chrome/FFmpeg/Node present. No GPU inference, no model download, no paid service.
 
## Neural identity gate
Use Compute Lab's research protocol and existing character intake/deformation scripts. First perform finite synthetic/licensed inference on approved compatible accelerator; record model license/version/hash, accelerator, runtime, output mesh, textures, rig weights, measured deformation and facial target tests. No private reference on Kaggle. For personal identity use separately authorized local environment and reviewed result. Until a true deformable personal model is available, keep V27 blocked rather than claiming a photo plane is a personal 3D character.
