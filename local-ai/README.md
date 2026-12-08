# VMotion local generative image adapter

This is a real ComfyUI API client, not an image filter. It uses the standard built-in image-to-image graph (LoadImage, VAEEncode, CLIPTextEncode, KSampler, VAEDecode, SaveImage). No paid partner nodes, remote endpoint, custom workflow upload, secret or automatic installation. It connects only to the operator's trusted ComfyUI at loopback port 8188, with proxy and redirects disabled. ComfyUI itself must be installed and configured privately. Use only reviewed local models/runtime and disable network access as appropriate; the adapter does not sandbox ComfyUI.

1. On the Pages character AI screen select a reference and style, describe the exact clothing and features, then export a private job JSON. Never commit it: it contains the reference image.
2. On a suitably equipped machine with an already running local ComfyUI and reviewed compatible SD1.x/SDXL safetensors checkpoint, use Python 3:
   
       python local-ai/comfy_character.py vmotion-character-job.json REVIEWED_CHECKPOINT.safetensors character.png --reviewed-local-checkpoint

3. Compare the returned PNG to the original, approve only if clothing and identity are acceptable, then import it in the AI screen. It saves the artwork in the browser library. Manual rigging remains available.

The graph is image-to-image, not identity-certified generative reconstruction. It can alter details, and cannot guarantee outpainting/full-body anatomy from a close portrait. The full-body prompt does not implement a dedicated outpainting workflow. Qwen-Image-Edit is a candidate for stronger semantic reference editing; Wan-Animate, EchoMimic and LivePortrait are candidate separate video engines. None are installed or qualified by this adapter.

References: official ComfyUI image-to-image guide and API examples in Comfy-Org/ComfyUI. The local adapter is protocol-tested using a simulated HTTP endpoint; this does not prove real inference. Actual model execution requires a reviewed compatible checkpoint and sufficient hardware. Never expose ComfyUI publicly or embed its credentials in Pages. No personal reference or generated image belongs in this repository.

## Narrative production bridge
Export a visual story JSON from story.html. Generate its private per-scene voice package using a reviewed local HyperVideiraSkill checkout, two reviewed model-plan JSONs (one per speaker), and the existing Piper executable:

    python local-ai/story_voice.py story.json REVIEWED_SKILL MODEL_A.json MODEL_B.json LOCAL_PIPER voices.json

If only one model is available, both speakers have the same timbre. The adapter rejects speech longer than its scene; adjust scene duration instead of truncating. Import voices.json in the editor's export section. Browser voice animation uses RMS approximation unless manually supplied Rhubarb cues replace it. Personal full-character art with a prepared arm rig does not have automatic lip deformation. Keep voice bundles private and never commit them.

Export WebM in the browser, then on a local machine with FFmpeg and FFprobe:

    python local-ai/story_export.py story.webm story.mp4

The converter limits threads, dimensions, input size and duration, validates the resulting MP4 and refuses to overwrite. Output remains subject to listening and visual review.
