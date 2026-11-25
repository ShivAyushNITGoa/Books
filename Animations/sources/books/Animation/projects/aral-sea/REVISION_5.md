# Revision 5 — calmer pacing (not too fast) and richer detail

Revision 5 answers the follow-up direction on top of revision 4: ease the camera
pacing so it is calm and **not too fast**, and add **more detail** to every
location. Narration, spoken words, the five fixed comparison anchors and the
protected Carrington/originals/other projects are unchanged.

## 1. Better, calmer camera pacing

- `direction/timeline.js`: `SPEED_SCALE` reduced `0.7 → 0.6`, shrinking each
  authored corridor's one-way travel further toward its midpoint. `MAX_SHOT_FRAMES`
  stays at 56 (max shot 2.333333 s at 24 fps).
- Measured constant velocity is now comfortably unhurried — **~2.3× slower than
  revision 3** and noticeably calmer than revision 4:
  - revision 3: min 2.77 / median 6.83 / max 12.42 units/s
  - revision 4: min 1.43 / median 3.41 / max 6.36 units/s
  - revision 5: min 1.23 / median 2.92 / max 5.45 units/s (non-comparison)
- Direction, multi-angle character, constant-velocity travel and clean cuts are
  preserved. Shrinking toward the midpoint keeps every camera inside its authored
  safe bounds, so the revision-3 wreck-corridor fix remains valid (the shortened
  segment is a subset of the widened corridor).
- Shot count and coverage are unchanged: **151 shots / 23 scene setups**, 0
  adjacent same-scene cuts, max 56 frames.

## 2. More detail at every location

Added real geometry across the builders that were not yet expanded in revision 4:

- **wreck** — swung lifeboat, broken mast, extra rusted plating and deck debris.
- **factory** — second conveyor line, extra gauges, a drum rack and a safety sign.
- **resident-home** — a stove with hanging pots and a shelved wall of jars.
- **lock** — a control house, mooring bollards, a second drive gear and gauges.
- **pan** — a second tier of smaller pans, wooden walkways and a corroded pump.
- **ground-station** — a perimeter fence, a service truck and a third low dish.
- **canal-tree** — a denser second tree row, bank undergrowth and footbridge benches.
- **fish-market** — a sixth stall, hanging scales and a stacked barrel rack.
- **spillway** — a control panel, extra valve wheels and a drainage sump.
- **dam** — a second house, a gauge house, instrument posts and a barrier row.

These join the revision-4 expansions (harbour second fleet, delta hull/islets,
fishing skiff, reed-bed second band, village lane/fence, irrigation tank/fence,
river second bridge, cotton windmill/fence).

## Verification

- `npm --prefix Animation test` — **95/95 PASS** (pacing, scene alternation,
  camera finiteness/speed, anchors, audio, captions).
- `tools/smoke-v2.mjs` — all **23 scenes** build with 0 issues.
- `tools/browser-check.mjs` — **543 sampled states, 0 errors, 0 issues,
  success:true**, max shot 2.333333 s, word alignment exact (893 words /
  144 phrases).

No full video export has started; the live preview is the review gate.
