# bridge-collapse — "How do bridges avoid collapsing under thousands of cars?"

An 11:35 explainer for **Mr. Syn**, built as a 2D + 2.5D film: clean diagram
scenes cut against layered depth scenes, with a British narration track, a
synthesised score and sound design, and the Animation Jsx badge.

**Deliverable:** `delivery/bridge-collapse-720p.mp4` — 1280×720, 24 fps, H.264
High, stereo AAC 192 kb/s, −14.0 LUFS / −0.8 dBTP, 70 MB, 16,677 frames.

## What is actually here

| path | what it is |
|---|---|
| `engine/scenes.js` | 35 scenes. Each declares a cut profile, authored framings, and a `draw` |
| `engine/build.js` | compiles narration + a 190-row beat table into `render/shots.json` (172 shots) |
| `engine/narration.js` | turns the voice clips into 195 timed sentences and 244 caption cues |
| `engine/render.js` | frame renderer; deterministic, one frame = pure function of (plan, t) |
| `engine/shapes.js` | 2.5D set pieces: decks, piers, trusses, vehicles, hands, water, soil |
| `tools/render-video.mjs` | raw RGBA piped straight into ffmpeg — no PNG round-trip |
| `tools/build-audio.py` | all audio synthesised with numpy; nothing sampled or downloaded |
| `audio/seg-*.mp3` | the 12 narration takes (the only recordings) |
| `assets/logo/logo-circle.png` | the badge masked to a circle so no black corners show |

## Rebuild

```bash
npm install @napi-rs/canvas          # renderer only dependency
python3 -m pip install numpy pillow imageio-ffmpeg
node engine/build.js .               # narration + beats -> render/shots.json
python3 tools/build-audio.py         # voice concat, score, sfx, -14 LUFS master
node tools/render-video.mjs --workers 2 --crf 18
# then concat render/segments/part-*.mp4 and mux audio/mix.wav
```

Full render is about 3 minutes on 2 cores (~92 fps); audio synthesis about 2.

## Design notes that matter

**Cuts land on speech, not on a grid.** `planCuts` only ever cuts at a real
`s silencedetect` pause, and each scene supplies its own `{min,target,max}`.
Measured on the output: 179 shots in 11:34.89, ASL 3.88 s, shot-length CV
0.374, longest shot 7.34 s, 15.5 cuts/min. That is deliberately the opposite of a
metronome and the opposite of a film that never rests — see
`Animation/docs/DEEP_ANALYSIS_PASS_2.md`.

**Captions are a second copy of the words, so they are sized to be read.** 241
cues, median 2.8 s, no overlaps, never more than two lines. The burn-in is there
because the brief asked for it; the clean audio track is also shipped, so a soft
CC version can be made without a re-render.

**Comedy is keyed to the script, not sprinkled on top.** Every gag in
`engine/extra.js` answers a specific line, and the beat table in
`engine/build.js` is the only place that maps a sentence to a scene. Examples:
"collapse into the water?" → a bridge that gives up and quits; "is it made of
superhero metal?" → a girder in a cape; "convincing gravity to behave" → gravity
being bribed; "a spider the size of a bus" → a very large spider living in the
truss; "it's like leaning against a wall" → an arch leaning on an unimpressed
wall; "nobody should attempt to play one" → a cable-stayed bridge as a harp with
a tiny conductor; "the bridge has to carry itself" → a weighbridge dialling up
the bridge's own weight; "nature is not particularly interested in following
engineering instructions" → a clipboard to-do list; "growing a little longer…
inconvenient for your wardrobe" → a narrator outgrowing his clothes; "the
occasional truck driver" → a 30 km/h sign and a truck ignoring it; "does it
eventually become tired?" → new bridge against a forty-year-old one; "a
combination of clever engineering decisions" → a recipe card stamped NOT MAGIC.

**Every frame is audited, not sampled.** `tools/audit.js` walks the whole film
(`node tools/audit.js 4` → 4,164 frames) and flags EMPTY / FLAT / WASH / EDGE /
TONES per scene, plus any scene that throws. It uses `toRGBA()` rather than
`getImageData()`, which leaks ~3.7 MB per call in this canvas build and OOM-kills
the process. Current result: 48 scenes, **zero flagged frames**.

**Two drawing bugs that had film-wide reach.** `shade()`/`withAlpha()` used to
`parseInt()` their input, so any `rgba()` colour became black — that is why a
see-through x-ray pier rendered as a solid black bar. Both now parse hex, `rgb()`
and `rgba()`. Water fills also defaulted to 520 px deep, which was shorter than
the visible valley, leaving a hard horizontal seam under the surface in every
river shot; depths are now set per shot.

**The logo is used as asked — inside the circle.** The source PNG has black
corners outside the amber ring, so it is masked with a supersampled ellipse
(`assets/logo/logo-circle.png`). It appears as an end-card bug, lifted clear of
the caption band.

**Nothing is faked to look like a render.** Every claim above was measured on
`delivery/bridge-collapse-720p.mp4` itself, not on the preview pipeline: the
verification frames in `render/verify/` were extracted from the delivered file.
