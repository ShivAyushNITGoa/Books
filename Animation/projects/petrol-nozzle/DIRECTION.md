# DIRECTION — How Petrol Pumps Know Your Tank Is Full

One continuous night-forecourt take, 9:16 1080×1920, 30 fps, 2601 frames (86.7 s),
reusing the supplied voiceover take (`delivery/voiceover.wav`, sha256 recorded in
`narration.json`). Built from scratch in the Project Pigeon shape.

## The journey (one take, no cuts)

Establish at the forecourt (station, car, pumps) → swing west to the car's open
filler → lens-led arc east, over the forecourt, to the walk-through nozzle exhibit
→ settle on the tip: outlet, sensing hole, halo → follow the flow down the spout
into the venturi throat → the draw: air pulses in the hole, fuel climbs the tank
riser (covered, holds) → handle cutaway: diaphragm presses, spring compresses,
latch releases, trigger releases, valve snaps (CLICK) → light dies, flow stops →
sweep back: recap at the venturi, the tip, the hole → home over the forecourt →
the car's filler again ("It's detecting when fuel reaches a tiny sensing opening").

Camera: 7 authored keys, C1 position/aim tracks, gaussian-window orientation
slerp, focus-weighted backward dolly inside 13 settled windows. `auditCamera()`
runs over all 2601 frames and blocks any render on issues.

## Decisions (held)

- **Focus = the beat's aim point.** Protected extents are EXPLANATORY FEATURES
  (hole slice, venturi slice, handle slice) — never the whole 17 m exhibit —
  so the fit-dolly stays a few metres (ship-film lesson).
- **Settled windows sit strictly inside one focusKind span** (guard test in
  `tests/production.test.mjs`): the protected extent never changes while the
  dolly is engaged — a window straddling a kind change once caused a 9.5 m
  single-frame jump (t=71.70).
- **Bearing/orbit audit measures settled frames only.** Transfers are meant to
  sweep around the subject; settled shots must hold one bearing (<90°).
- **No pressure gauge** — not narrated, not built.
- **No static batching** — BufferGeometryUtils is not vendored; 249 meshes.
- **Overlay:** no background band; captions carry a drop shadow only; active
  word gold `#ffd97a`, rest `#fff8e7`; 2D leader labels for hole / venturi /
  filler (portrait cannot fit 3D chips).
- **Captions:** sentence-aware DP splitter, 1–3 words, every cue ≥0.35 s,
  contiguous (end = next start), 78 cues — a greedy splitter produced one
  0.33 s cue ("is in your") that overlapped the next; the DP replaced it with
  `much fuel is` / `in your tank.`.
- **Fuel flows from t=0 until the click** (not gated on the explainer beat) —
  the nozzle is alive whenever it is on screen; the stop is the event.
- **Render locked:** `render-policy.json` = `preview-only`. `tools/render.mjs`
  refuses the MP4 until the mode is `authorized-full-2k` (user must say render).
  `--still` / `--review` remain available for QA.

## QA log (this build)

- Production suite `tests/production.test.mjs`: **10/10** (script fidelity,
  30 fps clock, caption rules, beat sheet, rail monotonicity, per-frame pose
  audit: finite / clearance / solids / settled envelope / maxAngle <3° /
  maxStep <2 m / bearing <90°, render gate locked).
- Browser gate `tests/browser.mjs`: **PASS** — 0 issues, 0 settledBounds,
  maxAngle 1.19°, maxStep 1.8, no console errors, 249 meshes, cutaways=2,
  mechanism parts=5, 12 pixel probes in range.
- PIL QA sheet (`tools/render.mjs --review`, 19 frames incl. transfer
  midpoints): first pass exposed black fractions 0.84–0.88 at station/filler
  views — physical-decay lights too weak, asphalt albedo too dark, metals black
  with no environment. Fixed: night IBL via PMREM (environmentIntensity 1.0),
  real canopy downlight pools (85 cd), pump filler glow (45 cd), lamp 55 cd,
  hemi 0.55→0.9, moon 0.85→1.15, asphalt lifted, exhibit key/rim/inner/neck
  raised, venturi fill added, click punch light (90 cd for 0.3 s).
  Second pass: worst black fraction 0.59 (a 0.6 s transfer frame — accepted);
  reveal center lit 0.09→0.17 after tip-centric keys; demo 0.07→0.13 after
  shrinking the demo protected extent (the fit-dolly had overridden the closer
  authored key).

## Pending

- User approval of preview + QA sheet.
- Render only after explicit authorization (flip render-policy.json).
- SFX pass against picture cues (≥16 dB under voice) → `delivery/mix.flac`,
  then final delivery.
