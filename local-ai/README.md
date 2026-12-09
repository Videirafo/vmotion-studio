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

## Kokoro PT-BR — vozes por personagem
O banco local suporta Alex (`pm_alex`), Dora (`pf_dora`) e Santa (`pm_santa`). A demonstração inclui também Faber, do Piper original; o adaptador Kokoro aceita apenas os três IDs Kokoro. Para falas novas, use ambiente Python isolado com `kokoro-onnx==0.4.9`, CPU e os arquivos `kokoro-v1.0.int8.onnx` e `voices-v1.0.bin` da release `model-files-v1.1` de https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1. O adaptador valida os SHA-256 fixados, usa no máximo duas threads de inferência intra-op e não baixa modelos. O modelo Kokoro tem licença Apache-2.0, fonte https://huggingface.co/hexgrad/Kokoro-82M; revisar as licenças do runtime e das vozes antes de distribuir o motor. Execute `python local-ai/kokoro_voice.py roteiro.json DIRETORIO_MODELOS pacote-voz.json`. Importe o pacote em Projeto e exportação. O roteiro guarda a voz por personagem; mudar a voz descarta a locução anterior desse personagem. As falas originais podem tocar sem pacote; textos novos precisam de geração local ou importação de áudio. A direção de fala usa velocidade por ação e pausas curtas; não constitui interpretação emocional generativa nem alinhamento por fonemas. Respiração, passos e reação cômica são efeitos sintéticos, não gravações humanas. As amostras são sintéticas e exigem revisão auditiva.

### V8 Full HD delivery
The story editor can record HD 720x1280 or native-canvas Full HD 1080x1920. `python local-ai/story_export.py input.webm output.mp4` accepts either, verifies video/audio streams and emits a SHA-256 receipt, using H.264 CRF 20 and AAC 128k. The conversion is a local CLI, not a public API. Do not publish private footage automatically. Review duration, pronunciation, continuity and artistic quality.

## V10 — Prompt & Reference Studio
The public page ia.html offers an immediately usable deterministic Portuguese prompt-to-profile compiler and native 2D animated preview, plus separate neural text-to-image and image-to-image modes. The parser only maps supported attributes; it is not an LLM, identity extractor or neural image generator. Saved native characters open in a new named story without overwriting earlier projects. A photo and an existing approved artwork can be retrieved from the local library, then reviewed side by side.

For actual neural image inference, install and review ComfyUI and a compatible local SD1.x/SDXL checkpoint on a suitably equipped computer. Start ComfyUI privately on 127.0.0.1:8188. In a local clone of this repository run:

    python local-ai/character_server.py REVIEWED_CHECKPOINT.safetensors --reviewed-local-checkpoint

Open http://127.0.0.1:8766/ia.html on the same machine. The server binds to loopback only, checks Host, Origin and a per-session random token, allows one generation at a time, accepts only bounded validated job JSON, and forwards a fixed graph to local ComfyUI. It serves tracked public assets only, not arbitrary filesystem paths. No public backend, cloud credentials, API fee or automatic model installation. ComfyUI can retain input/output files in its own directories; remove those privately if necessary. The gateway is not a sandbox or a multi-user server. Do not expose or tunnel it publicly.

Schema 2 supports character-txt2img (prompt, no reference, 512x768 latent) and character-img2img (reference, prompt and preservation traits). Schema 1 remains supported. Alternatively export job JSON and invoke comfy_character.py as documented above. The reference workflow is basic img2img, not a dedicated identity adapter/outpainting model; fidelity must be reviewed. The public Pages cannot perform this inference by itself. On the reviewed VPS, no GPU or running ComfyUI was found; real model inference is not validated. Protocol tests use synthetic fixtures. The browser 2D flow was tested at 320px with prompt, movement, exported text and reference jobs, and saved story recovery.
