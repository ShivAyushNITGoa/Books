# Installation and runtime choices

## Normal development environment

1. Node 22.17 or later; Python 3.11 or later.
2. `npm ci` (root lock pins Three 0.187.0, Playwright, font package and optional development runtime dependencies).
3. `npx playwright install --with-deps chromium` using an environment allowed to install browser libraries/binaries.
4. Install system FFmpeg and ffprobe using your operating system's package manager; confirm both are on PATH.
5. `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt` for procedural audio/reference analysis; activate it for final renders.
6. `npm run check`, `npm run animations -- doctor`, `npm run demo`.

Do not run inherited setup scripts blindly. They describe earlier environments, can download large model assets and are not a replacement for root installation. The root project does not require an ASR model for preview or rendering when corrected measured word JSON is already supplied.

## Explicit environment overrides

- `CHROMIUM_PATH`: compatible installed browser executable.
- `FFMPEG_PATH`, `FFPROBE_PATH`: codec tool executables for the root pipeline.
- `PYTHON`: Python executable with requirements installed.
- Optional ASR `studio/kit/words.py` invokes `ffmpeg` from PATH, so put your chosen executable on PATH too.

Root commands report tool failures instead of silently replacing software or downloading arbitrary models. `doctor` checks versions and reports the expected browser path; browser tests confirm actual launch/render ability.

## Restricted Linux x64 environment

Some build sandboxes can reach npm/PyPI but cannot reach browser distribution or operating-system package hosts. The repository contains a small helper, not binary assets:

```sh
npm ci
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt imageio-ffmpeg==0.6.0
node tools/restricted-runtime.mjs tools/animations.mjs doctor
node tools/restricted-runtime.mjs tools/animations.mjs inspect examples/dimensional-demo
node tools/restricted-runtime.mjs tools/browser-smoke.mjs
node tools/restricted-runtime.mjs tools/animations.mjs render examples/dimensional-demo
node tools/restricted-runtime.mjs tools/animations.mjs qa examples/dimensional-demo --preview
```

The helper explicitly locates the locked `@sparticuz/chromium` runtime and its bundled libraries, the `@ffprobe-installer/ffprobe` platform binary, and the separately installed PyPI `imageio-ffmpeg` executable. Their licenses remain their respective packages’ licenses. Runtime libraries unpack to temporary storage; dependencies live under ignored directories. No browser/FFmpeg/font binary enters Git. This helper is Linux x64-only and is not needed on a fully provisioned workstation.

A software GPU is much slower than a hardware renderer. Use the 360×640 demo for integration validation; default new dimensional projects remain 1080×1920. The headless browser is capture infrastructure, not proof of visual acceptance. Keep dependencies/versions recorded with your production evidence.

## Optional ASR

The studio helper can use NVIDIA Parakeet through sherpa-onnx. This release deliberately does not select, download, license or checksum an ASR model on your behalf. Review the model's license and provider, pin the chosen version, verify its checksum and configure the expected local model directory. Then listen to/correct the output. The root voice gate accepts corrected measured words regardless of which legitimate local transcription method produced them.
