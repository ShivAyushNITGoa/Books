# How a Jet Engine Works — production notes (jet-thrust, R01)

## Method: same film pipeline as the established projects

A new project built exactly the way the earlier films were made — same voice,
same creation method, new subject and original character design.

1. **Same selected voice.** The narration is generated with the same Arena
   voice id the user selected for the VOC film (`voiceId: voice-21`), at
   native 1× speed, complete script, no shortening. Four takes:
   01-airplane (23.16s), 02-inside (25.21s), 03-force (23.80s), 04-sky
   (13.69s). `tools/prepare-audio.py` concatenates with the established
   .22s joins and .5s tail, loudness-normalizes to FLAC + MP3 exactly like
   the other films.
2. **Same timing method.** `tools/align-narration.py` runs
   transcript-constrained PocketSphinx acoustic word alignment at 100Hz on
   the original takes: 252 spoken display words, all matched in sequence.
   `tools/storyboard.py` places every visual cut on the exact onset of its
   spoken trigger word.
3. **Same captions.** 99 captions, two or three words each, transparent,
   no background boxes, word-highlighted, held briefly over short gaps
   without ever covering the next word.
4. **Same runtime architecture.** three.js WebGL picture, camera focus-box
   fitting, continuous same-scene runs (14 runs), three .18s chapter
   dissolves at phrase boundaries (7, 13, 19), audio-gated playback that
   refuses to play sound without a verified picture.

## Deep character design (new for this film)

`world/characters.js` replaces the earlier simple ball-and-hat person with a
fully designed cast: layered torso/collar/vest/tie clothing, hip-knee leg
chains with walking and body bob, shoulder-elbow arms with hands and thumbs,
and real faces — eyes with sclera/iris/pupil and a deterministic 3.4s blink
cycle, brows, nose, ears, jaw, chin and four mouth variants, plus hair
(crop/bun/curly/ponytail/bald), headgear (pilot cap, hard hat, ear defenders,
headphones, cap), cheeks, skin/hair/iris variation and accessories (marshals'
signal wands, tablets, clipboards, wrenches, fire extinguisher). Eleven
speaking/acting roles appear: marshal, crew, engineer Mara, presenter Kai,
walker, observer and window passengers riding inside the moving plane.

All motion is a pure function of absolute time, so any seek renders the
identical frame (`tests/frames.mjs` asserts character determinism, real blink
closure, pose deltas and knee bend; the film test asserts deterministic seeks
for all 14 runs).

## Science accuracy

High-bypass turbofan framing throughout, per the requested detail: most
thrust on modern passenger jets comes from the giant front fan accelerating
air around the core, not only hot exhaust — spoken, captioned and diagrammed
(BYPASS AIR vs HOT CORE labels). The cutaway shows fan → low- and
high-pressure compressors → annular combustor with fuel manifold/nozzles →
HP+LP turbines → shaft powering the front → exhaust. Newton's third law is
demonstrated with the classic fire-extinguisher scooter cart; its velocity
pulse is closed-form and continuous across cycles (asserted: no teleports,
exact per-cycle advance).

## Environments

Ten scene families, 64 word-anchored shots, 87.02s / 2089 frames at 24fps:
airport apron (terminal, tower, jet bridge, service truck, cones, rolling
plane with grounded wheels), test hangar with cutaway engine on stand, air
intake stream, compressor squeeze, combustion chamber, turbine run, physics
lab (cart, arrows, wall panels), bypass flow, thrust-versus-size tarmac, and
the climb into the sky with retracting gear, drifting clouds and passengers
at the windows.

## Verification

- `tests/film.mjs`: policy gate blocks encoding (new film — render
  authorization must be requested explicitly per film), hashes, 252 aligned
  words, 99 captions, 64 shots covering every spoken word boundary, 46 scene
  anchors, all 2089 poses, 64 native picture probes, 14 deterministic runs,
  3 dissolves, physics continuity, native-speed playback, 390px layout,
  native 1440×2560 still. `output/jet-thrust/review01/source-report.json`.
- `tests/frames.mjs`: zero NaN geometry in all worlds, blink/pose/knee
  character checks, wheels grounded, 192 shot-boundary stills, optional
  every-frame capture (`CAPTURE_FRAMES=1`).
- `tools/frame-atlases.py`: all-frame contact sheets (9 sheets) and shot
  overview sheets, all reviewed; no blank frames, teleports or flicker seen.
  Thumbnails and probes are not a manual full-resolution inspection or user
  artistic approval.

## Render policy

`render-policy.json` is `preview-only` with pictureRevision 1: the live
preview and frame QA are unrestricted, but encoding is intentionally blocked
until the user explicitly requests the 2K render for this film (the
per-film authorization rule established with the VOC project). The renderer
`tools/render.mjs` is the same checkpointed native 2K pipeline as the VOC
film and will refuse to run until then.

## Limits

Word timestamps are model-based acoustic forced alignment, not a guarantee of
error-free phonetic boundaries. Aircraft, engine cutaway, people and physics
demos are stylized teaching illustrations, not engineering drawings or
documentary footage. Historical/technical figures in narration are the
script's own claims; visuals add no invented data.

```sh
node Animation/projects/jet-thrust/tools/preview.mjs   # live film (port 5016)
PREVIEW_URL=http://127.0.0.1:5016 LD_LIBRARY_PATH=/tmp/lib node Animation/projects/jet-thrust/tests/film.mjs
CAPTURE_FRAMES=1 PREVIEW_URL=http://127.0.0.1:5016 LD_LIBRARY_PATH=/tmp/lib node Animation/projects/jet-thrust/tests/frames.mjs
Animation/.venv/bin/python Animation/projects/jet-thrust/tools/frame-atlases.py
```
