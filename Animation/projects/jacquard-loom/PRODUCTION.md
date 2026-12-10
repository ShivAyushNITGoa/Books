# The Jacquard Loom: the loom that learned to read (R01)

This is a portrait (9:16) explainer about how the Jacquard loom's punched cards led to Babbage's
Analytical Engine, Ada Lovelace's notes and modern programming. It uses the same architecture as
bleed-hole, blood-falls and jet-thrust:

- one persistent, connected 3D world;
- one continuous welded camera journey;
- beats triggered by spoken words;
- captions burned in by the picture layer.

**Status: preview only.** `render-policy.json` is set to picture revision 1, `preview-only`. A 2K
encode needs an explicit user request for this film.

- Preview: `PORT=5023 node tools/preview.mjs`. Open `/projects/jacquard-loom/index.html`.
- The film object is `window.jacquardLoom`.
- Cache bust: `loom-r02`.

## Brief

User: "new video, use same voice for VO and use sfx when required with required volume". The script is
used verbatim (`script.txt`) and follows the user's 7-part 3D storyboard: the unexpected invention, meet
the inventor, the punch-card mystery, how the machine reads instructions, the magic of automation, the
computer connection, and the bigger idea.

## Voice and timing

- **Voice:** the same voice as bleed-hole, `voice-24`, at speed 1. There are six takes in
  `assets/voice/01…06.wav`, and their hashes are recorded in `narration.json`.
- **Length:** 114.74 s, 28 phrases, 286 words.
- **Captions:** 117 captions of 2–3 words, built from a forced alignment with pocketsphinx (see
  `align-narration.py` and `ALIGNMENT01.json`).
- **Storyboard:** `storyboard.py` → `storyboard.json`, with 96 shots in 19 runs across 15 scene
  families:

| Scene family | What the viewer sees |
|---|---|
| fabric | A close-up of the woven fabric |
| loom | The loom wide shot, title "A machine that helped inspire computers?" |
| inventor | Jacquard in his Lyon workshop |
| head | The loom's head |
| threads | The warp threads |
| cards | The punched cards |
| reader | The cutaway board (HOLE / NO HOLE) |
| weave | The weave, card swap → new pattern |
| journey | A flock of cards flies from Lyon to London |
| babbage | Babbage |
| engine | The Analytical Engine |
| ada | Ada Lovelace |
| notes | Note A |
| portrait | The silk portrait |
| digital | Cards → code → chip, "Follow AnimationJsx" |

## World (`world/`)

- **`lyon.js`:** the workshop and a loom that really weaves. Every part (needles, griffe, shed,
  shuttle, beater, card chain, cloth) is a pure function of the pick count `pick(t)` in `timing.js`.
  - The loom runs at 1 pick per second.
  - It speeds up to 5 picks per second while the narration says the weavers feed it a different set of
    cards (`SWAP_T` 52.95 s). The cloth then visibly changes pattern.
- **`reader.js`:** a magnified cutaway on a board outside the workshop. It repeats one reading step
  every 3 s. With a HOLE, the pin passes through and the thread lifts. With NO HOLE, the pin is stopped
  and the thread stays down.
- **`digital.js`:** the 220-card flock (instanced, alpha-cut holes) and the finale exhibit (threads →
  punched cards → code → chip).
- **`london.js`:** Babbage's study, the Analytical Engine (gears, card chains, stepping figure wheels),
  Ada, Note A on the desk, and the silk portrait.
- **`palette.js`:** all textures are procedural. Card holes are cut with `destination-out` and an
  **opaque** fill. A semi-transparent fill leaves the alpha at about 214, and alphaTest then hides the
  holes.

## Camera (`direction.js`)

The film uses the house calm camera: dwell keys inside each location and welded flights between them.
`FOCUS` gives every one of the 96 shots its own subject:

- `a` is the aim point, `d` the distance and `dir` the view direction.
- `STATIONS` thread the flights through the workshop bay, the street, the sky between Lyon and London,
  and the study.

QA-driven framings:

| Shots | Framing | Why |
|---|---|---|
| 032–035 | Side view of the head | Shows the needles touching the cards |
| 072–076 | Above the desk | Note A reads in full; the desk gallery was moved back so it no longer hides the page top |
| 054–055 | Low view up at the flock, held midway between Lyon and London | Halves the length of the inter-city flights (the shot-boundary jump went from 3.13 to 2.38) |
| 062–067 | Full engine, then the gears | |
| 086–096 | The exhibit board, ending on the full board | The follow badge is at the top of the board, clear of the captions |

## Sound (SFX01, `tools/add-sfx.py`)

**Rule:** a sound is kept only if it belongs to something on screen or something the narration
describes. This is house rule SFX03, applied to the user's "use sfx when required with required volume".

- **Timing source:** `tools/sfx-cues.mjs` exports `sfx-cues.json` from the picture's own clocks: camera
  flights, location runs, loom pick phases, the reader cycle, the engine's chain steps and the finale
  timings. Every sound therefore lands on its frame.
- **Voice track:** `assets/narration-vo.flac` is byte-identical to the original voice mix
  (sha `ab6ec7a2…`).

**Ambience** (dB re speech RMS) is crossfaded through each flight and ducked up to about 5 dB under
speech:

| Bed | Where | Level |
|---|---|---|
| Workshop room tone | Lyon scenes | −32 |
| Outdoor air | Reader cutaway | −33 |
| Outdoor air | Journey | −28 |
| Card flutter | Journey (flock of cards) | −27 |
| Study room tone | London scenes | −33 |
| Electronic hum | Digital finale | −34, rising to −28 as the chip powers up |

The beds sit −34.5 dB under speech overall.

**The loom** is gated to the runs where it is on screen, and is louder in the close-ups. Each strike
follows the pick clock, so the clatter speeds up with the picture during the card swap. Each strike is
4 dB softer while it runs at 5 picks per second.

| Layer | Level | Strikes |
|---|---|---|
| Beater knock | −23 | 79 |
| Shuttle swish | −29 | 79 |
| Needle (pin) ticks | −25 | 75 |
| Card-chain step | −27 | 75 |

**Events:**

| t (s) | Sound | Level | Margin under voice |
|---|---|---|---|
| 26.66 | Card punch, "Punch cards!" | −14 | 14.3 dB |
| 40.35 / 43.35 | Reader: pins meet the card | −20 | 16.3 dB / no voice |
| 40.65 / 43.65 | Reader: the hooked thread lifts (creak + string) | −21 | 23.4 dB |
| 52.95 | Card riffle, "a different set of cards" | −18 | 19.8 dB |
| 63.5–93.9 | Engine: pawl clicks + gear thunk on each card-chain step (24 steps, babbage −5 dB) | −24 | |
| 100.35… | Each of the 10 flying cards lands as code (blips) | −27 | 28.6 dB |
| 100.60 | Chip power-up | −17 | 20.8 dB |
| 108.40 | Follow badge tick | −22 | 13.9 dB |

- **Left out on purpose:** flight whooshes, title stingers, reveal chimes and music. Ada's notes and the
  portrait get only room tone.
- **Levels:** `place()` levels each event so its loudest 300 ms window hits the target. Peaks are capped
  at −6 dB re the speech peak. The bus scale is 1.0 (no clipping).
- **Loudness by section:** the loudest section is the weave swap. Its loudest 300 ms window is about
  −18 dB re speech and its RMS about −22 dB. Everywhere else the bus RMS is −25 to −34 dB re speech.
- **Master:** loudnorm I −16.1 LUFS, LRA 2.1. The sha is in `narration.json` and `SFX01.json`.
- **Limits:** the sounds are synthesized (filtered noise and sines), not recordings of a real loom or
  engine. The levels are measured, but this is not a substitute for a human listening pass.

## QA

**Visual QA:** `tools/qa-snap.mjs` renders `T=…` times to `OUT/` PNGs and prints the shot, eye and aim.
Contact sheets of 77 frames (one every 1.5 s) were reviewed, plus targeted re-checks. Issues found and
fixed:

- the punch cards showed no holes;
- the journey cards rendered edge-on as streaks;
- Ada's hair buns were misplaced;
- the desk gallery hid the top of the notes page;
- the needles were hidden by a top-down view;
- the exhibit was cropped and the follow badge overlapped the captions;
- the chip's glow was too strong;
- Babbage's hair was dark (he is now grey);
- the engine framing.

**Tests:**

- **`tests/film.mjs`: passed.** It checks:
  - the policy gate blocks encoding;
  - `voice-24`, 28 phrases, 15 scene families;
  - the takes and master hashes;
  - captions exactly equal the script;
  - word anchors and cue timing;
  - 1 chapter dissolve;
  - the reader, engine, portrait and digital labels;
  - no cuts (welded gap 0.012) and boundary jump 2.38 (under 2.5);
  - camera angle rates;
  - loom determinism and motion;
  - live audio/picture sync;
  - a 390 px mobile layout and a native 1440×2560 still.

  The playback check allows one measured frame time of picture lag under SwiftShader.
- **`tests/frames.mjs`: passed.** No NaN geometry, 32 needles, 15 labels, 288 shot-detail stills. The
  card swap really changes the pattern: green-yellow pixels go from 221 to 1234.
- **`tests/flicker.mjs`:** the house R10 temporal detector (A-B-A flicker, pops while the camera is
  still). It scans every flight (±0.4 s) and every shot boundary (±2 frames); `T0`/`T1` limit it to one
  window. The result is written to `output/jacquard-loom/review01/flicker.json`.
  - **R01 result** (1284 frames, 113 windows): **0 A-B-A flicker**.
  - It flagged 17 "pops" while the camera was still. Each one falls on a loom mechanism phase in a
    close-up, so it is real motion, not a glitch:
    - the card chain stepping at the end of each pick (27.9, 28.0, 31.0, 32.0 s);
    - the needles retracting (38.29 s);
    - the shed opening and the beater (23.75 and 47.9–51.8 s).
  - The card step is a deliberate 0.14 s mechanical snap, and a clack is timed to it in the mix.

## R02 — world detail and glitch/flicker pass (picture only, no render)

Request: "deeply design the objects and other things in world. remove/fix gliches and flickerings across
video." Voice, captions, timing of the narration and the SFX01 mix are unchanged. `render-policy.json`
is now pictureRevision 2, still preview-only. Cache bust `loom-r03`.

**New shared modules**

- `world/props.js`: canvas textures (oak planks, plaster, damask wallpaper, rug, oil paintings,
  mise-en-carte design paper, engraved brass plate, clock face, perforated comber board) and props
  (spools, silk creel, skeins, lantern, bobbin winder, baskets, stool, crates, chair, book stacks,
  curtains, gas chandelier, frames, light shafts, `gearGeo` with spokes, lathe-`turned` parts).
  Costume pieces: `gown()` (lathe bell skirt with gathered folds, two flounces, sash and bow, lace
  bertha, cameo) and `tailcoat()` (lapels, waistcoat with brass buttons, pocket flaps, tails, watch
  chain). Textured meshes live in un-batched `tx` groups because `batch()` drops UVs.
- `world/ribbons.js`: every thread (warp, harness cords, lingoes, eyes, weft, reader cord) is a
  camera-facing ribbon kept at least ~1.15 px wide; below 1 px it widens and fades instead of
  breaking into crawling dashes. This replaces the 1-px `LineSegments`, the main source of shimmer.

**World**

- Lyon workshop: plank floor and plaster walls; design paper with brass pins, silk creel, skeins,
  bobbin winder (spins), baskets, crates and card stack, stool, cushioned bench, spools and scissors,
  a breathing lantern and two window light shafts. Loom: plinths, capped posts with finials, knee
  braces, iron corner plates and bolts, tenons, ratchet wheels and pawls, tension cords with stone
  weights, twin treadles; the head has panel mouldings, a cornice, louvres, an engraved plate
  ("J.-M. JACQUARD / LYON · AN XII") and a perforated comber board.
- London study: damask wallpaper, oak boards, one rug plane (the three stacked rugs 2 mm apart could
  z-fight), window glass, sill, curtains and light shaft, cornice and picture rails, gas chandelier,
  two paintings, marble fireplace with grate, glowing coals and a fire light, clock and candlesticks,
  leather-topped desk with turned legs, books, pen tray and chair.
- Analytical Engine: moulded plinth with panels and a brass strip, turned column bases and capitals,
  a cornice with finials, collars and bearing plates on every figure-wheel axis, toothed racks,
  toothed/spoked gears and a spoked flywheel on the crank.
- Characters: Jacquard and Babbage wear tailcoats with waistcoats (Babbage with a watch chain); Ada's
  cone dress is replaced by the folded gown.

**Glitches and flicker fixed**

- Thread shimmer: lines → ribbons (above).
- Pin/thread highlights, the reader's go/no-go pin colours and thread glow now fade (`smooth`) instead
  of switching on a frame; scene highlights use a smoothed per-scene weight with 0.5 s ramps across run
  boundaries (`scenes.js`), so nothing pops at a cut point.
- Loom mechanism: press, beater and card-chain moves lengthened (`timing.js`: press 0.14, beater
  0.24, chain step 0.44 of a pick), and press/shed/beater are box-averaged over one frame of picks
  (exact per-part motion blur). At 5 picks/s the beater now blurs instead of strobing.
- Shadow discs and the rug: raised and given polygon offset + render order (no z-fight).
- Cards: alpha-to-coverage was tried on the card materials and removed again: under SwiftShader its
  coverage dither is not repeatable, so the same frame rendered twice differed by a few edge pixels
  (frame-to-frame sparkle on the hole edges, caught by the film.mjs seek-determinism check). Cards
  keep a mipmapped alpha test. Journey cards scale in/out at the path ends instead of popping.
- Thread ribbons rebuild from fresh world matrices (`scene.updateMatrixWorld()` before `view`), so a
  ribbon never uses the previous frame's parent transform.
- Caption plate on the glowing digital board so the caption never fights the code text.
- Fixed a NaN lathe vertex (pow of a tiny negative) and inward-facing skirt faces.

**QA (R02)**

- New `tests/shimmer.mjs` (18-px tiles, caption band masked, middle second of every run):
  A-B-A tiles **446 → 389**. Per window: head 25.4 s 30 → 0, cards 165 → 150 (spot check 59 → 17 at
  32.875 s), threads 49.3 s 69 → 60, weave 87 → 84, all London/digital windows 0. What remains is reciprocating mechanism motion
  (the beater/prism reversing in close-up, the 5-picks/s burst), not texture shimmer.
- qa-snap contact sheets of every scene: no page errors.
- `tests/film.mjs` **passed** (welded gap and boundary jump 2.38 unchanged, deterministic seeks, live
  sync, mobile 390 px, native 2K still). `tests/frames.mjs` **passed** (labels 15, pins 32, chain
  cards 19, swap 221 → 1235 green pixels, no NaN geometry).
- `tests/flicker.mjs` (1284 frames, 113 windows): **0 A-B-A flicker**. The "pop" list grows from 17
  to 29 entries because the card-chain step is now a 0.44 s eased move instead of a 0.22 s snap: one
  step shows up as up to 7 consecutive moving frames (e.g. 27.67–27.92 s) rather than 1–2 jump frames.
  Every entry is still a loom mechanism move in a still close-up.

## Run

```
cd Animation/projects/jacquard-loom
node tools/sfx-cues.mjs && ../../.venv/bin/python tools/add-sfx.py   # rebuild the SFX mix
PREVIEW_URL=http://127.0.0.1:5023 node tests/film.mjs
PREVIEW_URL=http://127.0.0.1:5023 node tests/frames.mjs
PREVIEW_URL=http://127.0.0.1:5023 node tests/flicker.mjs
LD_LIBRARY_PATH=/tmp/lib T=36,83 OUT=/tmp/qa node tools/qa-snap.mjs
```
