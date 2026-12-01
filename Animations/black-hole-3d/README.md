# What would happen if you fell into a black hole? — work in progress

Landscape 16:9 procedural Three.js draft. The first narration batch contains **10 clips**, covering the introduction through the end of chapter 5; `remaining-script.md` preserves chapters 6–7 and the ending for the next batch. The full video is **not finished** and no MP4 has been rendered.

- `voice-source/01.mp3`–`10.mp3`: first batch of generated voiceover, in the user's script order. The same selected voice should be used for the remaining clips. The text was not human-listened or approved.
- `exports/narration-batch-01.mp3` and `timeline.json`: concatenated 404.747 seconds of narration at original generated speed; timings are measured from decoded audio samples and are approximate in an MP3 playback clock. `build_audio.py <ffmpeg>` rebuilds them from the available numbered clips. The generated soundtrack currently has narration only.
- `index.html`, `film.js`, `server.cjs`: a 1280×720 16:9 interactive preview with narration-driven seeking. The spacecraft has its own seekable world path and the camera follows a continuous interpolated route. It is an early blocking pass, not the final detailed, fast-paced direction or the complete story.
- `remaining-script.md`: exact remaining chapters. Later batches must be appended in order and the timeline, scene plan, labels and camera must be extended before rendering.

## Preview

The preview uses the installed `three` package from the extracted toolkit runtime, or a Three.js build directory supplied through `THREE_DIR`. Run `node Animations/black-hole-3d/server.cjs` from the repository root; it binds to `0.0.0.0:42372`. The browser loads audio and modules from the same origin. Playback may skip frames on slower devices.

The 10 sampled clip positions and audio-clock playback were exercised in a browser without reported JS errors. This is a limited draft check, not full sync, continuity, collision or creative QA. The visual beats currently follow clip boundaries, **not** verified spoken-word timings. Listen to the audio and plan finer action/camera cues before final production. The event horizon and lensing are artistic illustrations, not ray-traced or scientifically exact; the draft does not actually show a physically modeled horizon crossing or the unknown interior. The user-supplied script's quiet-black-hole thought experiment, size-dependent tidal forces, observer differences and quantum-gravity uncertainty should remain clearly distinguished from illustration. Do not imply a definitive depiction of the unknown black-hole interior.
