# VMotion desktop convergence
The existing Windows V Motion Studio 0.71 workspace remains the primary desktop application. This bridge is a migration step, not a replacement of all engines or a claim of a single editable project schema.
 
## Delivered
- Reversible installer for the inspected native ui-v2/server.py and index.html. No existing project or media modification. Refuses installation when port 8765 is active. Backup of original files retained. Does not stop processes.
- Native dialog opens public VMotion editors (Histórias, Diorama, articulated models, frame timeline, catalog) in an isolated cross-origin iframe. Internet and GitHub Pages framing support required. Private native API session is not forwarded to the public origin. This embeds existing editors, not a shared editable timeline.
- Explicit local JSON file import, using existing native same-origin cookie and X-Motion POST checks; validates the canonical JS production contract and embedded WAV hash/duration. Stores immutable jobs under projects/ui-v2/unified-jobs, keyed by SHA-256, with duplicate and tamper detection. Native project scenes and existing web projects are unchanged. No automatic cloud upload.
- Manual render_saved.py command uses installed native FFmpeg and Node, reviewed Chrome, local runtime, memory/disk guard, and refuses active native server. A separate output MP4 is kept alongside the saved job. Windows execution has not yet been homologated. Legacy V1 jobs needing external audio must be regenerated as V2 with embedded WAV for this command.
- Kaggle helper generates a private, GPU-enabled, internet-disabled notebook containing only the finite synthetic CUDA probe. No model, personal media, token, dataset, push or dispatch. Official CLI authentication and available quota must be verified. Badges are earned through genuine platform activities, not scripted engagement or fabricated achievements.
 
## Install on PC
Use a reviewed Git clone in D:\Videira\MotionStudio\unified-web. Save the current project, close the native server normally; closing the browser window alone may leave the server running. Run:
    python unified-web/desktop/install.py .
Reopen Abrir-MotionStudio.cmd. Choose Estúdio integrado, create a Full HD job in the embedded editor and select its exported JSON in the local import field. Imported jobs are listed in the same dialog. Reopen the native project separately as before. If installation fails, restore the two backup files and remove only the two new bridge files, with server stopped. Do not delete existing data.
 
Manual render (server closed, full SHA-256 ID from filename in local inbox):
    python unified-web/desktop/render_saved.py . JOB_SHA256
For Kaggle, official CLI installed separately in a local environment, authenticate via kaggle auth login, never share token in chat:
    python unified-web/desktop/kaggle_probe.py YOUR_USERNAME private-probe
Inspect kernel-metadata.json; check private visibility and GPU quota before kaggle kernels push -p private-probe --timeout 600. This is an explicit user action. Reuse the same notebook for legitimate iterative research; do not repeatedly create notebooks to game badges. See https://github.com/Kaggle/kaggle-cli/blob/main/docs/kernels_metadata.md and https://www.kaggle.com/docs/notebooks .
 
## Evidence and limits
Canonical ingestion test on actual existing four-second Full HD fixture with 96 frames at 24fps and embedded WAV; SHA-256 and duration verified. Two bridge unit tests passed (patch anchors and duplicate/tamper rejection). Synthetic private Kaggle package contract checked. Static audit 24 HTML pages, 89 syntax checks, zero issues at initial audit. Native PC installation identified and port 8765 active; current project intentionally not interrupted. No GPU job executed. End-to-end native dialog/browser framing, runtime Windows render, shared identity assets and actual common timeline still need validation. No release of private media or local credentials.

## Private reference library
The native bridge reads an explicitly configured local catalog directory via `unified-library.json` (key `catalog_directory`, never commit local paths). It exposes a searchable, filtered reference-only catalog and bounded JPEG previews via the existing authenticated loopback server. Original assets are not copied or served; names and previews remain local. Rights are unverified by default. No cloud upload. Three desktop contract tests include catalog filtering, traversal rejection and reference-only usage. The existing native queue and independent production contracts are unchanged.
