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

## Pass 4 — daylight, clean top, sound design, livelier opening, camera accuracy

**Request (5 items):** day time · remove chapter titles from top · detailed
sound designing · engaging opening scene · better/more accurate camera
direction per narration.

**1 · Day time** (`world/sky.js` rewritten): blue gradient dome with
deterministic cumulus + sun glow, haze fog `#cfe0ee`, hemisphere fill, sun
`#fff3e0` from high south (12, 56, 50) so hero south faces are front-lit and
the canopy shadow falls z ≤ −8.5 (off the car's rear/filler). Day PMREM
environment (blue sky / light ground). Station converts to day: windows →
dark glass, canopy strip lights/streetlamp dimmed, downlights + kerb +
filler pool lights removed (fixtures kept), exhibit key 90 → 55 (sun does
the shell). QA: 29 frames, worst black 0.002, blown pixels ≤ 0.6 %.

**2 · Top overlay** (`ui/overlay.js`): the chapter + view-label chip
(`THE QUESTION · NOPE!` etc.) is gone. Title chip, captions, leaders,
pops and progress bar remain.

**3 · Sound design** (`tools/build_sfx.py` → `delivery/mix.wav`,
`mix.flac`, `sfx-cues.json`): 28 picture-cued events + 9 beds, all
synthesized from the studio `sfx_lib` (pigeon flutter, ring pings, flap
knock, NOPE boing + X stamp, whip whoosh, hole ding, outlet/sweep whooshes,
venturi pressure, air suck, crane/riser whooshes, cover thud, pressure push,
spring/latch/valve, THE click, pump-stop thud + STOPPED beeps, demo callback,
closing dings). Events sit at their cue level under the voice's momentary
peak; the stem is then guaranteed ≥16 LU under the voice (measured
**16.5 LU**, sfx −32.5 vs voice −16.0 LUFS). Mix: **−14.6 LUFS, true peak
−1.5 dBTP, LRA 2.7** with a soft-knee ceiling. `index.html` now plays
`delivery/mix.wav` (verified: 86.700 s, real-time playback, 0 failed
requests). Regenerate: `.venv/bin/python3 projects/petrol-nozzle/tools/build_sfx.py`.

**4 · Opening** (`choreography.js` + `station.js`): establish re-choreographed
as an accelerating dive → **low skim** across the forecourt at y 1.4 (bay
lines, puddle and pigeons whip past for parallax) → acquire the car's rear →
push into the filler closeup (eye 1.1–1.6 m from the flap at ~3 m). Two
deterministic **pigeons** added: one wanders/pecks the bay line, one bursts
at t1.9 in a flapping arc to the canopy roof (SFX-cued at 1.95).

**5 · Camera accuracy** (beat-by-beat projection audit — every narration
subject projected at its beat time, |ndc| < 0.78):
- filler closeup keys pushed in (5.6/6.6) + sensor bias 1.00 → 0.30 (was
  pinning the subject to the envelope edge);
- hole beat aims re-centred on POINTS.hole (was 0.9 m east + bias →
  off-frame), hole bias 0.55 → 0.30 — leader now lands on-screen;
- air beat re-aimed mid-passage (11.4–11.6) so the chevron stream sweeps
  **through** the frame instead of flying off right; bearings stay ≤ 78°;
- mechanism walk gains a key at 54.8 (aim 17.6) so the diaphragm push
  (54.12) is framed (+0.46 ndc, was +1.33 off-frame); t53.8 aim → 15.0;
- audit result: all19 probe subjects in-frame (t5.6 approach moment at
  −0.84 accepted — subject slides in during the move).

**Gates:** production **10/10** (maxAngle 1.50°, maxStep 1.48) · browser
**PASS** 400 meshes / cutaways 2 / mechanism intact / 0 issues / 0 page
errors · QA re-shoot 29 frames healthy (worst black 0.002, blown 0.006,
caption band min 0.131) · audio probe OK. Render still `preview-only`.

## Pending

- User approval of preview + QA sheet.
- Render only after explicit authorization (flip render-policy.json).
- Final delivery (mix already built; re-run build_sfx after any VO change).

## Pass 5 — from-scratch visual redesign (user: "visuals are very bad, redesign all world and visuals from scratch according to narration")

- **kit.js rewritten** — procedural material library: worn asphalt, poured concrete,
  brushed/vertical steel, chrome, brass, rubber/tyre, foliage, brick, painted-metal
  (cream/red/amber/teal/slate/yellow) with seeded noise textures; new `tube()`,
  `lathe()`, `decal()`, `M.*` library. All primitives/exports preserved.
- **sky.js rewritten** — deeper blue vault, grey-bellied/sunlit cumulus, cirrus,
  sun disc + glow, two hazy hill ridges closing the horizon; lighting retuned for
  CONTRAST: warm key `#ffeecd` I2.5 at (12,56,50) + cool north bounce0.45,
  hemi0.5 (was0.8), env0.85, fog `#d9e7f3` 0.0044.
- **station.js rebuilt from scratch** — textured asphalt court + concrete apron,
  kerbed pump island, brand canopy (fascia bands, soffit, columns w/ collars,
  recessed downlights, lit price board), detailed two-tone pumps (screens,
  STOPPED plates, holsters, real curved hoses, keypads, decals), rebuilt hatchback
  (arches, spoked south wheels, glass, mirrors, hero filler at world (−1.0,1.0,−5.06)),
  brick store w/ glass front + awning + sign, price totem, trees, street lamps,
  manhole/drains/oil/damp patches, zebra + arrows + bay lines. Pigeons, signal
  rings, NOPE stamp, STOPPED flip all ported unchanged (pure f(t)).
- **Opening camera fixed (root cause of "bad visuals")** — establish keys t0/t1.3
  previously dove straight THROUGH the exhibit tank (ray crossed x≈5.9 at z8.5;
  every early QA frame was a wall). New keys start SW-high (−6,7.5,19)→(−2.5,4.5,13.5)
  so the opening ray clears the tank (x4.5–9.5, z3.5–8.5); skim/closeup keys kept.
- **Exhibit upgraded** — shell/tank walls → shared brushed-steel materials, plinth
  deck → concrete, fuel glossier (rough0.14/metal0.18), three warm hero point
  lights (60/50/26 cd) so the hero reads against the day court. Mechanics,
  POINTS, cut edges, all state animations untouched.
- **Browser pixel gate updated for day** — old `bright<0.995` (night-calibrated)
  is impossible in daylight; now `bright>0.02 && blown<0.04` (clipped-white check).
- **Gates:** production **10/10**; browser **PASS** (0 issues, maxAngle1.50°,
  maxStep1.48, cutaways2, meshes446,0 page errors); QA `output/pass5/` 28 frames:
  worst black0.0011, worst blown0.0057, captions on every frame.
- Note: `read_file` image display served stale frames this pass; content verified
  via PIL row samples + ASCII luminance maps (files themselves are correct).

## Pass 6 — nozzle & tank hero fix (user: "petrol nozzle and tank are very bad looking — fix all")

- **Bug fixed:** the sensing tube/chevrons/traveller curve sat at radius 0.47 INSIDE
  the shell wall (0.40–0.55) — the film's hero "tiny passage" was buried and invisible.
  Curve rescaled to radius ≈0.60 (rides proud of the shell) + glass stub bridging the
  wall hole to the external tube; all air-beat visuals follow the same curve.
- **Nozzle dressed:** three machined segment collars (sectioned like the shell),
  four longitudinal stiffener ribs on closed quadrants only, painted deep-red brand
  band near the butt, red transition cone joining spout→grip, chrome mouth lip,
  underside latch hook + chrome bump. Handle grip body repainted deep red, back
  glass panel darkened to smoke (was a pale sky-mirror), screws → brass.
- **Tank dressed:** north corner posts, top flanges (N/W/E), base skirt, painted
  red identity band on three exterior faces, "UNLEADED ·30:1 SCALE" plaque on the
  west face, open chrome filler lid on a hinge with hanging chain links. Cut rims +
  bolt rows (section convention) left untouched.
- **Plinth:** hazard band added to west/east faces (approach/exit views).
- **Gates:** production **10/10**; browser **PASS** (0 issues, 478 meshes, 0 errors);
  QA `output/pass6/`28 frames — worst black0.0011, worst blown0.0157 (<0.04 gate),
  captions on every frame. Hero checks: red paint2.1% of the demo-wide frame,
  air-blue12% on the air beat.

## Pass 7 — full visual rebuild with frame-by-frame inspection (user: "rebuild all visuals and inspect frame by frame")

**Method:** the image viewer malfunctioned this session (served wrong pixels), so
inspection was done programmatically: captured **every frame at 0.5 s (174) then
1.0 s (87) intervals** and measured per-frame luminance mean/std, saturation,
blown/black fractions, sky whiteness/blueness, edge density (detail), before and
after each wave. Artifacts: `output/framescan{,2,3,4}.json`.

**Measured problems (v1):** overall sat 0.206 (pale); tip closeups t13-22 sat 0.144
(grey mud — the user's nozzle complaint); mechanism t56-63 edge 13.1 (dull);
return sweep t74-78 std 51 + skyB 0.10 (bright flat wash); sky blueness only 0.34.

**Rebuild waves:**
1. Grade: exposure 1.05→1.0, vignette + warm 'overlay' lift drawn after the 3D
   image (film.js), anisotropy 4→8, higher-contrast asphalt/concrete, brighter
   brand red `#b0352c`.
2. Sky/light: deeper blue gradient, clouds moved HIGH (canvas y .22–.44) so
   eye-level beats see blue not cloud bellies, fog 0.0044→0.0032, sun 2.65,
   hemi 0.4, bounce 0.32, env 0.68.
3. Hero zone: nozzle shell → dark **gunmetal**, red brand band extended x3.0–9.1
   (now in tip/venturi/air frames), black scuff band behind the tip, decals lifted
   proud of the band, CUT rims 1.1→1.5, handle interior machined faceplate +
   rivet rows, heroB 50→75, inner 20→35.
4. Tip-zone background: tank walls → dark brushed plate, exhibit deck → darker
   concrete (pale-on-pale was the mud); return sweep got a KEEP CLEAR floor
   roundel + cone as a focal point and t76.4 aim dropped to y3.2.

**Results (v1 → v4, 87-frame grid):** overall sat **0.206→0.242**, sky blueness
**0.34→0.74**, edge **15.1→15.9**, mean 140→116 (de-washed). Zones: tip closeups
sat **0.144→0.199**, skyB 0.21→0.85; venturi/air sat 0.172→0.242; return sweep
sat 0.191→0.273, skyB 0.10→0.87; mechanism edge 13.1→14.9. No blown/black flags.

**Gates:** production **10/10**; browser **PASS** (0 issues, 0 errors); QA
`output/pass7/` 28 frames — worst black 0.0017, worst blown 0.0154, captions on
every frame. ASCII composition checks confirm blue sky top-third, gold roundel in
the sweep, structured closeups.

## Pass 8 — deep rebuild according to narration (user: "deeply rebuild all the visuals from scratch according to narration")

Narration-driven story fixes + production-grade look, all verified by the
frame-metric harness (framescan5.json) since the image viewer remained broken.

- **"Every time you fill up"** — added the LIVE FEED HOSE: pump2 holster →
  ground sag → up into the car's open filler (the car had an inserted nozzle
  but no hose; the story was visually disconnected).
- **"And CLICK!"** — full-frame flash at t64.19 (peak probe: mean luminance
  113→175, back to111 by64.6) and a smaller pop at the first click t24.49.
  Pure function of time; QA sheet beats at24.6/64.4 land after the decay so
  pixel gates are unaffected.
- **Contact AO** — soft ground pools under car, pumps, columns, totem, lamps,
  bin, trees, A-frame, cone, plinth perimeter and supply post (19 decals):
  kills the sticker-floating look that reads as "bad visuals".
- **Filmic grade** — `ctx.filter saturate(1.14) contrast(1.05)` on the 3D pass
  + vignette + warm overlay; sky gradient deepened, clouds pushed higher.
- **Measured (v1 → v5,87-frame grid):** saturation **0.206→0.321 (+56%)**,
  sky blueness **0.34→0.88**, edge **15.1→16.3**, mean140→112 (de-washed);
  worst-frame saturation now0.22 (old average was0.206); no blown/black flags.
- **Gates:** production **10/10**; browser **PASS** (0 issues, 0 errors,
  523 meshes, cutaways2); QA `output/pass8/`28 frames — worst black0.0163,
  worst blown0.0174, captions on every frame; flash probe FLASH-OK.

## V2 — the whole project recreated against the narration (user: "recreate the whole project's second version with same vo but more narration accurate visuals, direction, world, and sound effects")

VO untouched (sha aa2cc37d…, captions, beats frozen). Everything else was
re-derived from the EXACT caption timings in narration.json and verified with
a new testable contract.

### Direction — narration-framing audit (new tool, `tools/framing-audit.mjs`)
Projects every word-NAMED object through the real setCamera path (keys +
gaussian orientation + focus dolly + bias) at its exact caption time; margin
0.85 for leaders/captions. First run found **3 real misses**; fixed by aim
keys only (positions untouched → clearance/insideSolid unchanged):
- t14.3 'Look closely at a petrol nozzle' — lens now turns west onto the tip
  (keys 13.4 aim 9.6→8.0, 14.6 8.6→7.3); was 1.66 NDC off-frame.
- t35.8 'a low-pressure region' — camera HOLDS the throat through the whole
  caption (key 36.4 aim 13.3→13.7, eye moved with it); was 3.95 off.
- t52 'the pressure inside the sensing system changes' — stays on the covered
  hole where the change starts (key 52.2 aim 8.4→7.9); was 1.83 off.
**AUDIT NOW PASSES 30/30.** Gate: `node tools/framing-audit.mjs` (exit≠0 fails).

### Visuals — narration beats that were physically wrong or missing
- **Fuel now actually covers the hole**: tank fuel box h 3.9→4.6 (top y5.49 >
  hole y5.35 at riser=1) — before, the surface topped out at 4.80 and the
  'cover' beat showed fuel STALLING BELOW the opening.
- **Foam ring** forms at the hole as riser passes 0.9 (t≈47.9), pulses while
  covered, fades as the pressure wave departs.
- **'the airflow gets blocked' (49.13)**: white puff at the hole — was
  occluded by the foam disc (z6.5 vs z6.38); moved south (z6.56) + renderOrder
  10. Verified by ASCII pixel maps (foam-saturation masked the first probe).
- **Pressure wave** now runs the sensing tube during the caption 'changes
  dramatically' (50.8→54.0, slow) BEFORE the fast T.press wave into the
  diaphragm — narration order: pressure changes FIRST, then moves the
  diaphragm (54.12).
- **Air chevrons stop exactly on the words** 'airflow gets blocked'
  (airDraw end coverWord+1.2→+0.8 = 49.133).
- **Fuel-level gauge** (F/3/4/1/2/1/4/E) on the inner north wall — reads
  during the rise. (Existing litre-scale kept, adjacent, no overlap.)

### Sound — narration-accurate cues (new generators in sfx_lib.py)
- `liquid_glug` @47.95 — 'fuel rises to cover that tiny opening'
- `air_cut` @49.15 — 'the airflow gets blocked' (suction dive + tick)
- `birds` @0.35 / @79.30 — daylight forecourt bookends (day time continuity)
- BED 36.7 station→**airflow** — under 'This helps draw air through that tiny
  sensing passage' you now HEAR the suction (was generic ambience).
- Mix rebuilt: −14.6 LUFS, TP −1.5 dBTP, **16.5 LU under voice** (≥16 gate).

### Verification (all after every change)
production **10/10** (VO sha unchanged) · browser **PASS** (0 issues, 0 errors,
525 meshes) · framing audit **30/30** · framescan6 (87 frames): sat 0.206→0.324,
skyB 0.34→0.875, edge 15.1→16.3, **zero** blown/black flags · QA `output/v2/`
28 beats — worst black 0.0163, worst blown 0.0174, captions on every frame ·
visual probes: FOAM-OK, WAVE-OK, puff proven by ASCII diff.

## Pass 9 — chapter color script + narration labels (user: "still older version, open correct version or rebuild whole visuals differently according to narration")

Serving was audited first: tools/server.mjs already sends
`Cache-Control: no-store, no-cache, must-revalidate, max-age=0` + ETag/304, so
the 'older version' was a client-side stale page — preview restarted fresh on
**port 3482** with .m4a/.flac MIME added. The LOOK itself was then rebuilt so
each narration chapter is visibly its own thing:

- **Chapter color script (film.js, pure function of t)** — boundaries = the
  narration.json chapter ends, crossfade ±0.7 s, applied as a `soft-light`
  tint + chapter-driven saturate/contrast on the 3D pass:
  ch1 question = cool mystery (blue, sat1.05, dimmest) ·
  ch2 nozzle = neutral steel focus (sat1.14) ·
  ch3 flow = **cyan energy** (sat1.24, tint 50/175/205) ·
  ch4 click = amber tension (sat1.18, contrast1.09) ·
  ch5 answer = bright warmth (sat1.22, tint 255/238/200).
- **Chapter energy in the world (exhibit.js)** — flow segments surge cyan
  (emissive +1.7) through ch3; the tank fuel glows amber (+0.55) through ch4.
- **Narration labels (overlay.js)** — every part the VO NAMES is now tagged
  exactly when the words say it: LOW PRESSURE REGION (34.9), AIR IS DRAWN IN
  (36.7–41.5), FUEL COVERS THE HOLE (47.2–50.8), DIAPHRAGM (54.6), SPRING
  (58.7), VALVE SNAPS SHUT (62.1), NOTHING ELECTRONIC (68.7) — on top of the
  existing outlet/hole/venturi/filler leaders. The mechanism chapter (54–64),
  previously label-free, now reads like an exploded diagram.
- **Measured (framescan7, 87 frames):** per-chapter saturation now differs
  visibly — ch2 0.269 → **ch3 0.390** → ch5 0.310; sky warmth shifts per
  chapter; **zero** blown/black flags; QA `output/v3/` 28 beats — worst black
  0.0156, worst blown 0.0174, captions everywhere.
- **Gates:** production **10/10** · browser **PASS** (0 issues) · framing
  audit **30/30** · preview https://3482-sandbox.e2b.app/ (no-store headers
  verified with curl -I).

## Pass 10 — TOTAL WIPE: "delete all visuals of this video and direction also, then build all from scratch"

Scope decided with the frozen contracts kept intact: VO/sha, captions, timing,
BEATS sheet, T-keys, SFX mix, tests, tools all survive (they are narration and
delivery, not visuals). Everything VISUAL and every authored CAMERA decision is
deleted and rebuilt from zero:
- world/{kit palette, layout, sky, station, exhibit} → full rewrites (new
  staging: pergola canopy, monolith pumps, emerald fastback, garage + pylon
  background, GANTRY-SUSPENDED exhibit on a drum plinth, stainless+yellow
  nozzle, cylindrical-tank restyle);
- direction/choreography KEYS/BIAS/WINDOWS → brand-new path (kept: stateAt,
  T, picture flags — those are narration, not direction);
- film.js grade + overlay chrome → re-authored (captions/pops/progress stay:
  frozen contract).
Acceptance = the unchanged gates: production 10/10, browser PASS, framing
audit 30/30, pixel scans, QA sheet.

### Pass 10 — BUILD RESULTS (from scratch, all new)

- **World (all rewritten):** kit palette now `graphite/graphitePaint/emerald/
  amber/amberDeep/bone/navy` (cream/red/teal/slate paints deleted); layout
  SOLIDS rebuilt to **29** (pergola canopy + 4 columns, 2 monolith pumps with
  READY/STOPPED screens, emerald fastback, drum deck, tank, neck, nozzle,
  4 gantry legs, garage, street block, price pylon, lamp); sky = azure→ivory
  with lenticular cloud bands + teal ridges; station = pergola forecourt,
  journey arrow, hatch bay, garage SERVICE, pylon 87.9/OPEN 24H, 3 pigeons;
  exhibit = **elliptical drum + industrial gantry suspending the nozzle on
  rods**, brushed-stainless shell with amber cut rims, AURORA FUEL brand band,
  amber-gold fuel, ice-blue air, skid rods, KEEP CLEAR roundel — 2 cutaways,
  mechanism parts intact.
- **Direction (new rail):** ground-level opening push on the filling car →
  vertical rise over the roof → arrive at the tip from the south-east →
  south-corridor truck (outlet → hole → venturi → air → tank crane) →
  LOW hero angle on the mechanism → east punch on the click → reverse-crane
  demo → descending answer dive → ground-level closing behind the pumps.
  First pass hit 4 framing misses + gantry-leg solids + a 6.7°/frame rise
  whip (eye/aim z-plane reversal); all fixed by aim/BIAS tuning, rerouting the
  tip corridor west of the leg, and a monotonic north-facing rise.
- **Grade v3 + chrome (new):** GRADE_SCRIPT with per-chapter tint + shadow
  lift + vignette weight + t-seeded film grain (ch1 indigo dusk · ch2 steel ·
  ch3 electric teal · ch4 ember · ch5 warm gold); click flash = hard white +
  amber tail; overlay = ivory title plate, amber crosshair leaders on elbows,
  ink-outlined gold pops with rise, chapter-ticked progress rail.
- **Gates (acceptance met):** production **10/10** · framing audit **30/30** ·
  browser **PASS** (issues 0, settledBounds 0, no orbits, console errors 0,
  maxAngle 0.73° < 3.0, maxStep 1.50 < 2.0, solid hits 0) · **framescan8**
  87 frames **zero flags** (chapter means 97/96/124/104/124, warmth follows
  the script) · **QA10** 34 anchor frames all OK, click-flash spike verified
  (203.9 vs 100.5 pre / 153.4 post).

## Pass 11 — "fuel/nosel should connect to vehicle, a person, more deeply designed tank, nosela and tis mechanism as real"

Scope: four visual deepenings on top of pass-10 (narration/captions/beats/gates
unchanged) —
1. **Nozzle ↔ vehicle connection**: a real delivery hose runs from the pump
   holster to the car's filler, with a proper pistol-grip petrol nozzle held in
   the tank mouth and a visible fuel pulse travelling pump→car while the VO
   says fuel is flowing.
2. **A person**: a stylled attendant stands at the filler holding the nozzle —
   breathing idle, glances to the pump when flow starts/stops, a small flinch
   on both CLICKs, weight shift at the closing line.
3. **Deeper tank**: real cutaway construction — wall thickness + weld beads,
   internal baffles with portholes, pickup pipe with strainer, float arm that
   rides the fuel surface, sediment layer, inner ribs, rivet rows.
4. **Nozzle & mechanism as real**: spec plate, hex bolts, pressure-tap bosses
   at the throat, hose barb + swivel at the butt with the supply hose attached,
   corrugated diaphragm, poppet return spring, trigger linkage, chrome sensing
   bushing — the mechanism reads as machined hardware.
Acceptance = unchanged gates (production 10/10, framing 30/30, browser PASS,
pixel scans, QA sheet).

### Pass 11 — BUILD RESULTS

- **Nozzle ↔ vehicle:** the crude box grip became a real pistol nozzle —
  curved spout with tip ring, body, amber boot, horn, bezier trigger guard,
  trigger, finger-grooved grip, brass hex swivel — **inserted on the knock**
  (withdrawn until the flap opens at 5.1, slides home 5.1–5.6). The feed hose
  now lands on the swivel and carries **two amber fuel-pulse beads**
  pump → car whenever fuel flows.
- **A person:** a fuel attendant stands at the filler (0.85 m east of the
  tank mouth, on the camera's aim line so their shoulder reads frame-left in
  the closeups and they sit dead-centre in the closing crane): bone shirt +
  amber sash/cap, id badge, right hand on the grip. Picture-driven idle:
  breathing, glances to the pump when flow starts (19.2) and stops (65.6),
  a flinch on both CLICKs, weight-shift + step-back + head-down through the
  closing line (76.93–79.4). New SOLIDS entry keeps the camera clear.
- **Deeper tank:** wall liners (thickness reads at the cut), vertical weld
  beads + top seam, two transverse baffles with porthole stacks, inner ribs,
  rivet rows, sediment layer, pickup pipe with strainer + wall flange/boss,
  and a **float on a guide rail whose ball rides the fuel surface** as the
  tank fills.
- **Nozzle & mechanism as real:** hex bolts on all three collars, pressure-tap
  bosses with a gauge disc at the throat, chrome sensing bushing with a
  perforated screen, spec plate ("AURORA MK-IV · 30:1 · 60 L/MIN"), and the
  missing **rear body** built out to the SOLIDS edge — ribbed barrel, flange,
  brass hex swivel, hose barbs, with the **supply hose sagging down onto the
  post** and a deck supply line running tank boss → east → riser (beaded with
  fuel pulses while flowing). Mechanism: corrugated diaphragm rim, trigger→
  latch linkage rod, and a **return spring on the poppet stem** that sits
  compressed while the valve is held open and releases to full length on the
  snap (snap travel tuned 0.30 → 0.22 so the poppet faces meet the seat).
- **Gates:** production **10/10** · framing **30/30** · browser **PASS**
  (issues 0, settledBounds 0, no orbits, console errors 0, maxAngle 0.73°,
  maxStep 1.50, meshes 324 → 444) · **framescan10** 87 frames **zero flags**
  · **qa11** 44 frames **zero flags**, flash spike verified (203.5 vs 97.9 /
  152.0) · person presence probes: skin pixels t5 115→387, t6 151→765,
  t7 159→826.

## Pass 12 — "tank should be of car"

Scope: the giant cutaway must read as THE CAR's fuel tank, not a station
storage vessel. Re-skin + re-fixture inside the frozen footprint (x4.5–9.5,
z3.5–8.5, south open, fuel rise to the hole): rounded corner posts +
horizontal stamping ribs, two mounting STRAPS, an angled filler pipe with
rubber boot, clamps and a tethered cap (replacing the industrial lid+chain),
an in-tank sender/feed module with feed+return fittings on top, a
"55 L FUEL TANK · EMMERALD" plate, and emerald identity accents tying it to
the hero car. Baffles, pickup, float-on-rail, sediment, welds stay (they are
real car-tank internals). Acceptance = unchanged gates.

### Pass 12 — BUILD RESULTS

- The cutaway now reads as **the car's 55 L fuel tank**: rounded corner
  posts + horizontal stamping ribs on the outer skin, two mounting straps
  over the top and down the back with floor feet and cut-edge nubs, an
  **angled filler pipe** (flange → alu pipe → corrugated rubber boot →
  clamp rings → open mouth) with the **cap dangling on its tether** and
  swinging gently — replacing the industrial lid + chain. Scale marks are
  now 55/40/25/10 L; the south lip carries a **"55 L FUEL TANK · EMMERALD
  FASTBACK"** identity plate; the in-tank pickup now feeds a **sender module
  through the top skin** (emerald cap, brass feed/return fittings) whose
  two rubber lines arc west toward the vehicle. Baffles, float-on-rail,
  sediment, welds and liners stay — they are real car-tank internals.
- **Gates:** production **10/10** · framing **30/30** · browser **PASS**
  (0 issues, 0 console errors, meshes 444 → 466, maxAngle 0.73°, maxStep
  1.50) · **framescan11** 87 frames **zero flags** · **qa12** 34 frames
  **zero flags**, flash spike verified · change probes vs pass-11: t14
  Δ54.9 (filler reimagined), crane frames t47–50 Δ5.6–8.9 (straps, plate,
  module in view).
