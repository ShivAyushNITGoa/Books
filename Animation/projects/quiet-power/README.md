# कम बोलने की ताकत — live story preview

This is a new, editable narration-driven 2.5D stick-figure project. It is a **preview, not a final render**. The user-selected Hindi voice (`voice-07`) was generated in nine sections and pitch-preservingly accelerated to 1.15×. The preview plays the 128.079-second narration, offers 26 selectable shots and uses seven distinct illustrated sets. See [DIRECTION.md](DIRECTION.md) for transcript analysis, cast, connected-world design, limitations and the complete timed shot list.

## Audio assets

- [1.15× Hindi narration MP3](https://github.com/ShivAyushNITGoa/Books/releases/download/quiet-power-hi-vo/narration-1.15x.mp3), SHA-256 `a15d7bea1cb3fca59de3aa09db5f40e90c178d4364d9b581d924a7e5e9b560c0`.
- [Nine original generated source clips](https://github.com/ShivAyushNITGoa/Books/releases/download/quiet-power-hi-vo/narration-source-clips.zip), SHA-256 `6c6e444781ba12688f79514fa0e268ce124d59c11c4fba1de065a53667e8194b`.

Put the MP3 at `media/narration-1.15x.mp3` to use the preview. To rebuild the narration, extract all nine source WAV files into `media/`, install Python `imageio-ffmpeg`, and run `python3 Animation/projects/quiet-power/prepare_audio.py`. The local `media/` and `output/` are ignored, consistent with repository conventions.

## Run and verify

From the repository root:

```sh
node --input-type=module -e "import {serve} from './Animation/tools/server.mjs'; await serve({port:4173,entry:'/projects/quiet-power/preview.html'});"
node Animation/projects/quiet-power/check-storyboard.mjs
node Animation/projects/quiet-power/generate-plan.mjs
node Animation/projects/quiet-power/check-preview.mjs
```

The browser test needs the packages installed in `editing/three-demo` (`npm ci`) and generates preview-only stills in ignored `output/`. The preview requires WebGL and serves the audio via a same-origin relative URL. It was tested for audio metadata, playback, seeking, all 26 shots and browser errors. No video-render command is included or has been run for this project.

## Important limits

Audio clip boundaries are measured, but shot placement **inside** each clip is approximate and has not been checked word by word. Mouth motion is procedural, not lip-synced. The voice master has not been manually audited for every word; the current mix contains narration only. The background and performers are flat canvases positioned on separate depth planes; perspective camera movement is real, but characters and furniture are not full 3D models. The closing image echoes the opening theme, but a seamless loop is not verified.
