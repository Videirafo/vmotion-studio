# Diorama Production — V12–V20
## Constitution
Preserve existing project formats, local-first privacy, zero paid dependencies, deterministic sampling, no public inference endpoint, explicit source/rights review, evidence before declaring completion. Distinguish procedural output from neural inference, 2D art from 3D geometry, and technical QA from artistic approval.
## Specification and acceptance
| Cycle | Acceptance target |
|---|---|
| V12 | Select original objects and import bounded self-contained static GLB geometry; inspect and explicitly attest rights before reuse. |
| V13 | Distinct procedural cast profiles, hair, clothing and color; preserve legacy defaults. |
| V14 | Recognize more supported places and composition cues in PT-BR prompt; report unsupported topics rather than invent output. |
| V15 | Deterministic prop motion with floor contact and actor spacing audit, not a general physics engine. |
| V16 | Reuse the existing browser Kokoro worker for two dialogue turns, preview and include them in recording; prevent export of missing dialogue. |
| V17 | Reuse approved personal art as a clearly labeled 2D plane inside the 3D stage, without reconstructing identity. |
| V18 | Export an interoperable scene snapshot for Blender and support square MP4 locally; Blender execution must be independently verified. |
| V19 | Ordered camera cuts and captions on the same timeline; record review evidence. |
| V20 | Improve the existing editor in place: grouped tabs, stage-first hierarchy, consistent controls, no fake buttons, responsive and keyboard accessible. |
## Plan
Extend the existing schema additively. Keep optional imported GLB and personal art referenced locally; never send media to the repository. Reuse vendored Three.js and local voice engine. Bound file formats, complexity and requests. Test pure contracts, browser integration and existing regressions. Merge only after tests. Record hardware gaps explicitly.
## Sources
- sloemo01/diorama, MIT: https://github.com/sloemo01/diorama — sourcing, look contract, deterministic frames and review.
- github/spec-kit, MIT: https://github.com/github/spec-kit — constitution/spec/plan/tasks/implementation/convergence. This document applies the workflow manually, not a CLI installation.
- Damir Sokolovsky (heydamir), Unslop, CC BY 4.0: https://github.com/heydamir/unslop — review visual hierarchy, spacing, copy, type, layout and unnecessary decoration. Original VMotion implementation, no copied skill assets.

## Convergence and evidence
- V12: local object library and 12-model IndexedDB catalog; strict static GLB subset (one mesh/node/triangle primitive, embedded binary, 2 MB, 12k vertices, no textures/animation/transforms; neutral material). Source/license attestation required, not independently verified. Generic glTF/GLB remains outside supported subset.
- V13: four original cast profiles, selectable independently; not generated or reconstructed realistic actors.
- V14: ten worlds and bounded PT-BR prompt mapping for place, look, action, prop, camera; no LLM or open-world generation.
- V15: deterministic bouncing prop with nominal floor contact, exercise gesture and sampled root-envelope separation. No mesh collision solver, object hand contact or full physics.
- V16: two independent Kokoro dialogue turns (Alex/Dora/Santa), generation in existing worker, bounded cache, amplitude-driven procedural mouth, captions and audio mixed into WebM. Each line must fit half of 4/8/12 s duration. If changed or cache evicted, regenerate; JSON excludes audio. Long-form story editor linked but not yet a shared timeline.
- V17: local approved-art library as a facing 2D plane replacing actor 1; no 3D reconstruction, pose inference, rig or lip sync of image. Personal image remains in local storage. Missing resources block recording. Project JSON stores IDs, not the media bytes.
- V18: static mesh/camera snapshot with Blender import/render script; Python validation passed on 59 actual meshes. Blender executable absent on VPS, actual Blender rendering not tested. No outline, transparent surfaces, image planes, textures, rig or animation in snapshot. Square 720x720 local MP4 conversion verified H.264/AAC.
- V19: static/orbit/three-cut camera and two timed captions on shared evaluation time, not a multiscene cinematic editor. Camera cut zoom constrained following visual review.
- V20: four editing sections, compact hierarchy and focus styles in existing Diorama editor; not a wholesale redesign of other VMotion modules. No upstream packages installed, only adapted methodology.

QA: Chrome headless 320px software WebGL passed 10 distinct worlds, camera/animation, section navigation, synthetic GLB import and restore, snapshot export, actual two new neural lines and WebM, and synthetic private image plane. Final WebM converted to 720x720 H.264/AAC MP4 duration 8.329s (8s configured); capture remains real-time, not exact frame export. 6 JS test entrypoints and 7 Python tests passed; static audit 21 pages, 64 checks, zero issues. First recorder implementation stalled awaiting start event; corrected by starting periodic capture and immediately evaluating timeline. Physical Android, listening and full artistic/mesh review remain pending. No personal media used or committed.

## Local production commands
Open repository in VS Code; use Node 22 and Python 3.12. Serve with `python -m http.server 8080 --bind 127.0.0.1`; open `http://127.0.0.1:8080/diorama.html`. Existing Kokoro requires its first model download. Run `node test-diorama-production.mjs`, `python tools/audit.py`. With FFmpeg installed: `python local-ai/story_export.py input.webm output.mp4`. With Blender installed locally: `python local-ai/diorama_blender.py scene.json --validate`, then `blender -b -t 2 --python local-ai/diorama_blender.py -- scene.json image.png`. This Blender command is a documented, unhomologated local path; start with a new output file and reviewed snapshot.
