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

## Pass 2 — detail + camera direction (this round)

**Camera direction rewritten** (59 keys, was 46):
- Establish is a drifting arc crane (1.4/2.8/4.2 keys), not a straight push;
  the arc is steered west of the tank (a t=4.2 key at x=4.9 clipped the tank
  west wall — caught by the per-frame solid audit, moved to x=3.9).
- Transfer to the exhibit is a **staged lens whip**: aim swings in three hops
  (7.4 → 7.65 → 7.9) while the eye passes low over the new A-frame sign and
  rises across the forecourt.
- Reveal floats an S-approach (west → east → settle) with two extra drift keys.
- "Here's what happens" now **pulls back** (z 8.6 → 10.6) to open the venturi
  chapter; venturi track dips to throat level (y 6.3, z 7.85) on "low-pressure".
- Riser sways and cranes down with the fuel level (3 keys + aim pre-turn).
- Mechanism walk: five micro-keys; **CLICK punches in** (64.1 → 64.35 →
  settle 64.9) plus a deterministic 4 cm camera pop in `stateAt`
  (exp decay, pure function of t).
- Return home cranes through t=77.5 with a staged aim swing.
- **Compositional bias** (`BIAS` track, applied as a two-pass lookAt in
  `orientationAt`): subjects sit on the thirds — station left third, hole
  upper-left (leader line has room right), air beat subject right, neck
  high-left, click gets the centre. The fit-dolly protects the biased
  projection, so settled envelope bounds still hold.
- Window `[8.3,13.3]` → `[9.6,13.3]` and `FOCUS_SIZE.station` 5.0 → 3.8:
  the fit-dolly was engaging while the transfer eye was still moving
  (2.04 m/frame peak, limit 2.0). Now maxStep ≤ 1.9, maxAngle 1.49°.

**Detail pass** (~90 new meshes/decals, all deterministic):
- Station: tiling asphalt with oil stains + tyre scuffs, fascia **price board**
  (187.9/184.5 ¢/L), NO-SMOKING roundel, pump "LIFT/SQUEEZE/FUEL" decal,
  yellow bay lines, zebra crossing, 3 wet reflective puddles, rooftop AC/antenna/
  water-tank silhouettes, slack **cables** from the lamp, A-frame wet-floor sign
  on the transfer path (foreground parallax at t≈6.6–7.7), car spokes/wipers/
  headrests/dash glow.
- Exhibit: brushed deck trim + hazard stripe + floor inlay
  ("◀ FUEL FLOW · SCALE 8:1"), NFPA hazard diamond, plaque rivets + mechanism
  flow line, **litre scale** on the tank's inner north wall (reads over the
  fuel during the riser), bolt heads along every red cut rim, spout weld seams,
  FLOWLINE 200 brand plate + caution triangle on the shell, trigger grip
  ridges, supply-post meter face (42.70 L) + red status LED,
  **air chevrons** racing down the sensing passage during the draw.

## Pending

- User approval of preview + QA sheet.
- Render only after explicit authorization (flip render-policy.json).
- SFX pass against picture cues (≥16 dB under voice) → `delivery/mix.flac`,
  then final delivery.
