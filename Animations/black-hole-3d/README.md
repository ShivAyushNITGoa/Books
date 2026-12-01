# What would happen if you fell into a black hole? — landscape draft

A **9:41** 16:9 procedural Three.js interactive draft using the supplied narration. The whole script has now been voiced in two batches: clips **01–10** cover the introduction through chapter 5; clips **11–15** cover chapters 6–7 and the ending. No finished MP4 has been rendered. The narrator and timings have not been human-listened or approved.

## Project

- `voice-source/01.mp3`–`15.mp3`: generated speech in script order and the same selected voice. `exports/narration-batch-01.mp3` is the earlier 10-clip preview; `exports/narration-full.mp3` is the current narration-only track. `build_audio.py <ffmpeg>` decodes and joins all contiguous clips without speed changes and writes `timeline.json`, including source hashes and sample-derived boundaries.
- `index.html`, `film.js`, `story-world.js`, `server.cjs`: 1280×720 interactive preview, audio master clock, scene selection and scrubbing. The world contains a procedural starfield, art-directed accretion disk and dark silhouette, spacecraft, distant observer relay, and stylized explanatory signals. The ship follows its own world trajectory. One continuous camera moves around the world and alternates wide and closer compositions. This is still a blocking draft, not final high-detail direction or a finished fast-paced edit.
- `anchors-source.json`, `cues.json`, `build_cues.py`: 14 approximate phrase anchors from PocketSphinx recognition, projected onto the decoded clip clock. They drive selected lensing, observer, tidal and conceptual-signal actions and are **not** manually checked; recognition, the MP3 clock and actual narration can drift. `recognize_voice.py` can regenerate unverified recognition into scratch when `pocketsphinx==5.0.4` and FFmpeg are installed.
- `remaining-script.md` records the original text of the chapters voiced in the second batch. It is not a record of unvoiced script.
- `check-preview.mjs` checks sample composition states, five approximate cue states, audio progress, deterministic seeking, all 14 clip boundaries and a 30-fps analytic camera-point path. It is not full visual, audio, physical collision, timing or creative QA.

## Preview

Use an installed `three` build through `THREE_DIR`, or the extracted toolkit path expected by `server.cjs`. Run `node Animations/black-hole-3d/server.cjs` from the repository root; it binds to `0.0.0.0:42372`. The browser loads audio and modules from the same origin. Playback can skip frames on slower devices. After starting the server, run the test using the toolkit: `node tools/restricted-runtime.mjs /path/to/Animations/black-hole-3d/check-preview.mjs`.

## Scientific and production limits

Lensing is a **screen-space artistic effect**, not a general-relativistic ray tracer; rings and conceptual signal particles are illustrative, not literal observed objects or Hawking photons. The current camera and ship remain outside a symbolic horizon sphere: the draft does **not** physically model the crossing or the unknown interior, and it must not claim a definitive interior appearance. Signal colors are illustrative, not a quantitative redshift simulation. The 14 cues are machine-estimated, not word-accurate; the mix has narration only and has not had human listening, editing, captions or sound design. More visual variety, fine-grained story/action timing, camera direction, near-plane and collision tests, and review are needed to meet the requested final production quality.

Latest automated check: 15 clip midpoints, five selected cue states, deterministic pixel seek, audio progress, 14 continuous clip boundaries, and 17,442 camera poses at 30 fps. The camera point stayed at least 16.54 world units from the origin (symbolic sphere radius 5); max step 0.086 units and max rotation 1.018 degrees per frame. These checks do not cover the near plane or all meshes, and the unit scale is arbitrary.
