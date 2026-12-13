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

## Pass 3 — narrated scene beats ("add more details and more scenes across
video according to narration")

**Request:** more detail + more scenes synced to the narration, whole video.
No VO, beat, caption or no-cuts changes; still no render until explicit
approval.

**2D word pops** (`story/shots.js` `POPS`, drawn by `ui/overlay.js::pops`,
scale-in + fade, y 330, above the caption band):
`NOPE!` 7.27–8.30 (#ff6a5e) · `CLICK!` 24.49–25.30 · `CLICK!` 64.19–65.20
(#ffd97a) · `NO ELECTRONICS` 66.90–68.60 (#8fd0ff) · `THE OPENING!`
86.00–86.70. All five timed from `vo.words.json`.

**Station scenes** (`world/station.js::update(state)`):
- Signal rings — 3 cyan tori travel car → pumps while the narration asks
  "does your car send a signal?" (3.15–4.98), scale/opacity fade with phase.
- **NOPE stamp** — a 1.55 m red X slams onto the car's rear-south panel
  (7.27–7.9, scale-pop in, fade on exit) exactly as the word pops.
- Pump displays flip READY → **STOPPED** (`stoppedTex`) once `state.stopped`
  (t ≥ 65.54); pump 2 was re-facing south so the closing camera reads it.

**Exhibit scenes** (`world/exhibit.js::update(state)`):
- **Outlet pulse** ring blooms off the tip over `T.outlet` +1.1 s.
- **Passage sweep** — one bright traveller runs `senseCurve` on
  "sensing passage" (21.5–22.7) and again as the pressure wave
  (54.12–54.70).
- **Venturi speed lines** ×6 (stretch near the throat) + **squeeze rings**
  ×2 pinching inward, 26.98–37.7.
- **Diaphragm hold** — pressed 0.05 m from the air-draw (ramp 1.5 s) until
  the narrated big push at 54.12 (was: no motion until press).
- Halo first-click flare (`T.firstClick`) + cover douse/flicker after
  `T.coverWord`; plinth **uplight discs** ×5 along the base.

**Camera scenes** (`direction/choreography.js`):
- New **riser crane-up** key t47.9 eye(7.9, 9.3, 10.6) aim(7.15, 5.5, 6.05)
  — looks down into the tank while "fuel rises in the filler neck".
- The whip-pan was **delayed +0.55 s** (keys 7.95/8.2/8.45/8.85): the
  gaussian σ0.9 pre-roll was leaving the filler before NOPE! popped, so the
  world X never read. Flap-beat aims re-centred on the true filler
  (world −1.0, 1.0, −5.06 — the car is unrotated; earlier z-sign "fix"
  briefly hid the assembly on the north face and was reverted).

**Gates:** `node --test` production **10/10** (maxAngle 1.44°, maxStep 1.48,
no solid/crop/bearing regressions). Browser **PASS** — 389 meshes, cutaways 2,
mechanism parts intact, 0 issues, 0 page errors. QA re-shoot 28 frames:
worst black 0.619 @ t8.6 (fast transfer, accepted), caption band lit every
frame (min 0.094), pops verified at 7.4 / 24.6 / 64.4 / 67.3 / 86.3
(0.08–0.28 bright-band), STOPPED plate red visible t79.5+, filler cluster
(flap/cap/nozzle) confirmed in frame at the sensor beat.

**Debug hooks kept:** `window.__scene` / `window.__camera` in `film.js`
(projection probes; harmless in preview).

## Pending

- User approval of preview + QA sheet.
- Render only after explicit authorization (flip render-policy.json).
- SFX pass against picture cues (≥16 dB under voice) → `delivery/mix.flac`,
  then final delivery.
