# Revision 4 — calmer, slower cameras; animated sea; grounded lab; more detail

Revision 4 answers four directed changes on top of revision 3 (206 shots / 23
setups / max 1.67 s / fast multi-angle cameras). Narration, spoken words, the
five fixed comparison anchors and the protected Carrington/originals/other
projects are unchanged.

## 1. Twice slower in visual change and camera speed

- `direction/timeline.js`: `MAX_SHOT_FRAMES` raised `40 → 56` (max shot
  `1.666667 s → 2.333333 s` at 24 fps), so shots are longer and change less
  often.
- A new `SPEED_SCALE=0.7` shrinks every authored corridor's one-way travel
  toward its midpoint. Combined with the longer shots, the measured constant
  velocity is **~2× slower** than revision 3:
  - revision 3: min 2.77 / median 6.83 / max 12.42 units/s
  - revision 4: min 1.43 / median 3.41 / max 6.36 units/s (non-comparison)
- Direction, multi-angle character, constant-velocity travel and clean cuts are
  preserved; shrinking toward the midpoint keeps cameras inside their authored
  safe bounds (the revision-3 wreck-corridor fix remains valid because the
  shortened segment is a subset of the widened corridor).
- Shot count naturally falls `206 → 151`; all 23 scene setups are retained
  (coverage ordering adjusted so `reed-bed` still appears).

## 2. Improved sea

- `world/common.js`: `water()` is now an animated `ShaderMaterial` surface on a
  subdivided plane (segment density scaled to size) instead of a flat
  translucent plane at y=.22.
- Vertex shader displaces the surface with layered sine waves; fragment shader
  applies a deep/shallow color mix, a fresnel edge brightening and a specular
  highlight driven by the camera vector.
- A shared registry + `updateAllWater(t,camera)` advances every water surface
  once per frame; `film.js` calls it in the render loop with the current time
  and camera.

## 3. Fixed floating laboratory objects

- `world/inserts/laboratory.js`: beakers now rest on the tabletop (y≈1.32,
  bottom on the 1.20 surface) and stay within the table span; the far bench is
  rebuilt with legs that reach the floor (y=0), and the terminal sits on the
  bench top instead of floating.

## 4. More detail and expansion at each location

Additional real geometry added across the builders:

- **harbour** — second moored fleet, bollards, storage shed with roof, extra
  crates.
- **delta** — half-sunk hull on legs, scattered islets, wider dead-reed stand.
- **fishing** — second skiff with its own net and a trail of buoys.
- **reed-bed** — a denser second reed band and standing rocks.
- **village** — background lane houses, a wooden fence, extra crates.
- **irrigation** — second water tank with legs, boundary fence.
- **river** — second bridge, bankside poplars, a moored barge.
- **cotton** — windmill, a second bale row, boundary fence.

## Verification

- `npm --prefix Animation test` — **95/95 PASS** (film pacing, scene
  alternation, camera finiteness/speed, anchors, audio, captions).
- `tools/smoke-v2.mjs` — all **23 scenes** build with 0 issues.
- `tools/browser-check.mjs` — **543 sampled states, 0 errors, 0 issues,
  success:true**, max shot 2.333333 s, word alignment exact (893 words /
  144 phrases).
- QA ceilings in `tools/validate-preview-report.mjs` and
  `tools/browser-check.mjs` updated to the revision-4 2.33 s limit, driven by
  `MAX_SHOT_FRAMES/FPS` so the exact frame ceiling is never mis-truncated.

No full video export has started; the live preview is the review gate.
