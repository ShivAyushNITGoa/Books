# The Tiny Hole — airplane window bleed hole (R01)

Portrait (9:16) explainer about the small hole near the bottom of an airplane
window: why it's there (it balances pressure between the inner layers so the
outer pane takes the cabin pressure load) and its side job (venting moisture
so the panes don't fog). Same architecture as blood-falls / jet-thrust: one
persistent connected 3D world, one continuous welded camera journey, word-
triggered beats, captions burned in by the picture layer.

Status: **preview-only** (`render-policy.json` pictureRevision 1). No encode
or upload has been authorized.

## Record

- Narration: voice-24, 5 takes (`assets/voice/01-mystery … 05-payoff.wav`),
  mixed to `assets/narration.mp3` / `narration-master.flac`; 72.363 s ·
  20 phrases · 212 words · 82 captions (`narration.json`, `captions.srt`).
- Storyboard: 66 shots · 45 anchors · 5 scene families (closeup, cutaway,
  hole, sky, mist) · avg 1.10 s · 2 chapter dissolves (047-mist, 061-closeup).
- Bust token `bleed-r01` (`bootstrap.js`). Player API `window.bleedHole`.

## World (`world/scenes.js`)

- **Cabin** (hero window x=3.6, wall z≈−6.6). The wall has REAL openings
  (y 1.85…3.35) so the glass shows sky; plain windows are open alum frames +
  glass. Hero assembly: outer pane, middle pane with the bleed hole
  (holeY = −PH/2+.34), scratch pane, open rubber seal ring, small labels.
- **Exploded cutaway** (group at 30,3,−41): outer (z −3.4), middle with hole
  (z +.6, hole y −1.9), inner (z +3.6). Gaskets and the fuselage frame are
  perimeter RINGS, never solid slabs. Cabin arrows (red) sit off the hole
  sight-line; outside arrows (cyan); airflow particle stream through the
  hole; fog cluster in the outer gap (swells in `mist`).
- **Sky**: fuselage at (0,24,−80), cloud deck y≈8–10 confined to z −128…−58,
  puffs behind the plane (z ≤ −104), ground haze at y −30.
- Pane materials are plain tinted transparency (no `transmission` — its pass
  renders the sky as flat grey).

## Camera (`direction.js`)

- Framings: closeup aims ON the wall plane; cutaway uses 3/4 views from the
  +x/−x cabin side; hole views sit ~2 m from the hole between inner and
  middle panes; mist views are 3/4 into the outer gap.
- Fit boxes are tight to the subject (they set how far the push/fit lets the
  camera drift).
- Corridors: `WAYPOINTS['a>b#N']` overrides the N-th occurrence of a pair
  (falls back to `'a>b'`). 6-component stations `[ex,ey,ez,ax,ay,az]` author
  that waypoint's aim. Key routes: closeup>cutaway dives THROUGH the hero
  window (wall colliders split around the opening); hole>sky and the second
  hole>cutaway slide out sideways with eyes locked on the hole;
  hole>cutaway#1 orbits round the side (not over the nadir); cutaway>closeup
  swings round the wall end looking at the cabin.
- Engine changes this revision: pre-exit walk keeps a frozen look; arrival
  lands on the END pose when < .6 s of shot remains; held→walk segments are
  subdivided and eased in (no velocity step leaving a hold).

## QA (2026-11-22)

- `tests/film.mjs` GREEN — whip within-shot 0.0196 / transfer 0.398 (gates
  .025 / .50), deterministic, playback synced, mobile-390, native-2K still.
- `tests/frames.mjs` GREEN — 1737 frames, 0 NaN geometry, 198 detail stills.
- Contact sheets + key stills: `Animation/output/bleed-hole/review01/`
  (local, git-ignored). Regenerate: `sh Animation/projects/bleed-hole/tools/contact-sheet.sh`.

Known soft spots for R02: sky>hole descent (038–041) is mostly cloud-deck
white; 044 (side-orbit) and 059 (cutaway exit) are briefly empty/edge-on;
pre-exit walks in the cabin-side cutaway can show heavy gasket bars.

## Commands (from repo root)

    PORT=5021 LD_LIBRARY_PATH=/tmp/lib node Animation/projects/bleed-hole/tools/preview.mjs
    LD_LIBRARY_PATH=/tmp/lib PREVIEW_URL=http://127.0.0.1:5021 node Animation/projects/bleed-hole/tests/film.mjs
    LD_LIBRARY_PATH=/tmp/lib PREVIEW_URL=http://127.0.0.1:5021 node Animation/projects/bleed-hole/tests/frames.mjs
