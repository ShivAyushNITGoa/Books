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

## Revision02 — narration-matched world enhancement

Deep pass over every scene, driven by the narration's own claims:

- **Turbofan anatomy:** inlet liner, fan outlet guide vanes, splitter lip,
  real bypass duct wall, gold fuel feed pipe with valve. Bypass scene now
  shows three bypass streams plus a white-hot-to-orange core stream with
  comparative thrust arrows (large teal bypass vs small gold core) — the
  requested "most thrust comes from the fan, not just burning fuel" made
  visual. Combustor adds fuel manifold/nozzles and a periodic ignition flash;
  hot gases visibly expand downstream.
- **Compressor/intake:** puffs shrink through the compressor stages (the
  "squeeze") and condense while accelerating into the intake.
- **Airport world:** fuel truck with sagging hose, baggage tug with two
  loaded carts, boarding stairs, windsock, rotating tower radar, more cones,
  service door outlines, dense window rows, accent cheatline, winglets,
  pylons, antennas and landing lights.
- **Hangar world:** tool wall with hanging wrenches, workbench with vise and
  oil cans, cable reel, oil drums, safety stripes boxing the engine,
  blast deflector behind the exhaust, operator console.
- **People:** passenger shoulders/coats at windows; subtle idle weight shift
  for standing characters (skipped while walking).
- **Sky:** four additional cloud layers for depth; sun with halo.

`tests/film.mjs` (policy gate, all 2089 poses, deterministic runs, physics
continuity) and `tests/frames.mjs` (zero NaN, character mechanics, grounding,
192 boundary stills) pass; all 2089 frames recaptured and re-reviewed in the
contact sheets. Render policy remains preview-only at revision 2: encoding
still needs the explicit per-film user request.

## Revision03 — faster pace and synthesized SFX under the narration

**Pace.** The shot plan grew from 64 to 83 beats (average 1.048s, shortest
scene run 0.70s) by adding word-triggered inserts (tons, engines, machine,
stream, pulls, smaller, expand, force, Motion, sprayed, hear, front) and
tightening the long-statement insert threshold to 1.30/1.55s. Authored beats
are now sorted by spoken onset before compaction, and a guard folds any
would-be sub-.55s run into a neighbouring subject, so the direction compiler
still rejects flash runs. 22 continuous scene runs, three .18s chapter
dissolves; every spoken-word anchor still matches the shot containing its
word. The film test asserts >=70 shots and all prior invariants.

**SFX.** `tools/add-sfx.py` synthesizes 17 effects deterministically (seed 7,
filtered noise, sine sweeps, brownian spool) and mixes them under the
untouched voice takes: runway spool, launch whoosh+roar, intake air, fan
pulls, compressor whine (squeeze), combustion burst on "ignited", hot-gas
rush, turbine spool-down whine, extinguisher hiss and cart whoosh (backward /
forward), bypass air, thrust spool, take-off roar and finale roar. Events sit
on the exact aligned word onsets. The pure voice mix is preserved as
`assets/narration-vo.flac`; the effect bus is auto-scaled (0.6341) so the
combined pre-normalization peak is 0.95, then the master is loudness-
normalized exactly like the plain film (I=-16, TP=-1.5). Measured windows:
mix RMS stays within 0.3dB of the VO RMS while effects play, i.e. speech
remains dominant. `SFX01.json` records every event, gain and limit. Effects
are stylized synthesis, not recordings; no manual mixing review claimed.

Preview stays preview-only at pictureRevision 3; encoding waits for the
explicit per-film request. All 2089 frames recaptured and reviewed at the
new pace: no blanks, teleports or flicker.

## Revision04 — researched turbofan anatomy

Research before pixels (cited sources summarized here; film remains a
stylized teaching model, not an engineering drawing):

- **Bypass/thrust split.** Modern airliner engines run bypass ratios of
  9-12.5:1 (GE9X 10:1 with a 134.5in fan, GEnx-1B 9.3, Trent XWB 9.3,
  LEAP-1A ~11, PW1100G 12.5); overall pressure ratios ~40-60:1 (Trent
  XWB-97 ~52). GE9X program manager Ted Ingling: "the vast majority of the
  thrust comes from the fan at the front of the engine." Implemented: big
  teal bypass arrow vs small gold core arrow (~4:1 visual ratio), denser
  bypass streams vs a thinner core stream (4 lines vs 1), nacelle/core
  radius set to 2.55/0.92 (~2.8:1 area, schematic of ~9:1 mass split at
  lower fan pressure ratio).
- **Architecture (CFM56/LEAP family).** 1 fan + 3-stage LP booster +
  9-stage HP compressor + annular combustor (16-20 fuel nozzles, 2
  igniters) + 1 HP turbine stage + 4-7 LP turbine stages; fan/booster/LPT
  share the LP shaft, HPC/HPT the faster HP shaft (CFM56: N2>N1; LEAP: 10
  HPC stages, 2 HPT, 7 LPT). Implemented: 18 wide-chord fan blades (LEAP
  has 18; older CFM56 22-24 narrow-chord; wide-chord replaced tip shrouds)
  with dark composite faces + silver metal leading edges, 3 booster + 9 HP
  stages, single HPT behind a nozzle-guide-vane ring, 5 expanding LPT
  stages, both spools on one visible shaft, LP speed = 2.6 rad/s vs HP
  5.4 rad/s, HP turbine now spins with the HP compressor.
- **Details.** Acoustic liner rings in the inlet (perforated honeycomb
  duct liner), 30 outlet guide vanes behind the fan, fuel manifold ring +
  14 swirl nozzles feeding the annular combustor, intake streams extended
  to the lip, fuel sprays extended into the nozzle ring, compressor air
  heats as it squeezes (stage steel->orange gradient; core flow tint
  blue->warm), six stand legs carrying the longer engine.
- **Chevrons.** NASA Glenn (1990s; Huff et al.): sawtooth nozzle trailing
  edge sheds counter-rotating vortices that mix hot core + cool bypass
  gradually, cutting low-frequency jet noise; flown on 787, 747-8, 737
  MAX. Implemented: 12 sawtooth cones on the bypass nozzle trailing edge.
- **Compression physics on screen:** the squeeze scene's air now visibly
  warms; pressure-ratio callout unchanged (script stays authoritative).

All 2089 frames recaptured and re-reviewed (wide sheets + 8 boundary
close-ups). film.mjs/frames.mjs pass at pictureRevision 4. Preview remains
preview-only; encoding waits for the explicit per-film request.

## Revision05 — museum-cutaway engine redesign (user reference models)

The user supplied two photographs of museum-style cutaway display models
(orange cased turbofan on a black cradle; gray/silver turbojet on a stand)
and asked for the engine to be designed like them. The researched R04
architecture is unchanged; the materials and case styling now follow the
references:

- Bright orange outer case (0xe8862a) with darker orange flange rings at
  section joints and bolt bumps on the combustor/turbine flanges; warm
  orange nacelle interior (0xefa35c).
- Near-black wide-chord fan blades with silver leading edges; black
  spinner with a single painted white rotation swirl.
- Silver compressor rows alternating graphite on a gray tapered drum
  (the serpentine look of the reference compressor).
- Annular combustor: dark case, green liner rings, gold manifold with 14
  swirl nozzles, two igniter plugs.
- Turbines: dark NGV ring, single HP stage, five expanding steel-blue
  stages with dark inter-stage vane rings (reads as the coil stack in the
  reference photos).
- Black core nozzle with small chevrons, black tail plug, orange rear
  ring, eight orange mounting struts at the exhaust case.
- Display cradle: two shallow black arc plates under the engine, base
  slab, angled rear support struts (replaces the R04 ring plates that
  occluded the engine midline).

## Revision06 — deeper component structure, camera direction, caption height

**Component structure** (following the reference cutaway models):
- Static stator vane rings between every rotor row — compressor stators
  after each row and nozzle rings ahead of every turbine stage (rotors
  spin, stators stand).
- Thick cut-edge rails along the nacelle and core half-shell rims (the
  machined cut faces of the reference), mount bosses on top of the fan
  and turbine cases, orange rear ring with eight struts at the exhaust.
- Accessory gearbox under the core with pad details and feed pipes;
  diffuser cone between HP compressor exit and combustor; swirl cups on
  the 14 fuel nozzles; fan blade-root platform ring and rear seal plate.

**Camera direction** (all scene presets and fit boxes reworked):
- Airport: variant 2 low and near the nose with crew silhouettes;
  variant 3 tracks the taxiing plane at eye height.
- Intake: new axial front-quarter views looking down the throat; fan
  shots settle lower for a heroic fan against hangar depth.
- Compressor/combustor/turbine: closer, lower, flatter angles centered
  on the exact subject (squeeze rows, liner, coil turbines); aim heights
  tuned to subject centers; fit boxes tightened accordingly.
- Bypass box extended to keep the long teal thrust arrow fully in frame.
- Newton box tightened to the cart travel; the cart now performs ONE
  continuous glide per scene run as a pure function of run progress
  (position = integral of a zero-endpoint velocity pulse). This replaces
  the absolute-time thrust cycles that had marched the cart off-set by
  mid-film; deterministic under seeks, no teleports (verified: start
  -4.6, end +0.2, rerender delta 0, monotonic).
- Camera truck cap raised (1.55u over run length) for more expressive
  drift on long runs; end-aim blend slightly stronger.

**Captions** raised from y=810 to y=758 (in 540x960 design space) so they
clear the engine cradle and characters' feet.

All 2089 frames recaptured; suites pass at pictureRevision 6.

## Revision08 — Carrington-grade camera flow and atmosphere

Analyzed the delivered Carrington Event film (delivery MP4 frame grabs +
`direction/camera.js` + `DIRECTION.md`) and ported its directing model:

**Camera flow (the core change).** Within a scene run, the camera no longer
settles at every cut: the authored framings chain into ONE C1 Hermite route
(tangent magnitudes clamped to BOTH neighboring segment speeds, as in
Carrington `camera.js`) so motion flows continuously through cuts and the
attention/aim leads the edit on its own clamped chain. Cuts between runs
still land on fresh setups. Per-frame orientation stays under the 0.025 rad
guardrail (measured 0.0197 max).

**Guardrails kept:** subject-fit scale, run-progress semantics for world
updates (cart glide, taxi, gear retract — a shot-local-u regression was
caught by the continuity test and fixed in poseScene), deterministic
seeking, hand-held sway and accent roll retained from R07.

**Atmosphere range (Carrington's day/night/warm variety):**
- Golden-hour finale: warm terracotta sky, low orange sun + horizon haze
  plane, warm-tinted clouds, low-angle warm lights (`stage(...,warm)`).
- Hangar richness: wall clock, shelving bay with colored parts boxes, low
  foreground crates for near-frame parallax on wide shots.

All 2,089 frames recaptured and scene stills reviewed (fan, bypass,
combustor, golden-hour sky verified on pixels). Suites pass at
pictureRevision 8.

## Revision09 — expanded living world, strictly level horizon

**World expansion** (every scene family gained environmental depth):
- Hangar: side walls with support columns (framed depth on both frame
  edges), overhead gantry crane rail with trolley and hook, roll-up door
  with slat grooves, concrete expansion joints + oil stains, safety
  station (extinguisher, first-aid box, ladder, notice board).
- Airport apron + thrust runway: perimeter fence on both flanks, distant
  hangars, approach masts with lights, hold-short line.
- Newton street: rooftop AC units, street lamps, crosswalk + stop line,
  fire hydrant, parked car, bus bench + bin, distant skyline towers.
- Golden-hour sky: three far background cloud layers, animated bird
  flock (drifting, bobbing), condensation trail whose opacity follows
  takeoff progress.

**Level horizon.** Roll removed from the camera system entirely: up stays
(0,1,0) in poseScene and accent roll is zeroed. All the dynamism the roll
carried moved into position moves (push/pull/reveal/rise/punch/truck/arc
amplitudes boosted; peak per-frame orientation 0.0217 rad, inside the
0.025 guardrail, measured). Hand-held sway remains positional only.

All 2,089 frames recaptured; suites green at pictureRevision 9; scene
stills reviewed (combustor, street, airport, sky verified on pixels).

## Revision10 — one continuous world, zero cuts (Carrington-style flow)

**Requirement**: the world must read as one connected space — hangar, apron
through the real back-wall doorway, street district east, sky above — with a
single never-cutting camera move across all 83 shots (Carrington-event flow),
golden hour kept.

**Camera architecture** (direction.js):
- Transfer plan → framing pass → **phase C** exact waypoint timing from the
  ACTUAL fitted camera eyes (plan predictions were up to 10× optimistic) →
  key chain → pre-turn → subdivision → relaxation → chainTangents.
- **Arc-length waypoint timing**: every transfer leg gets time proportional
  to its true length; no leg sprints while another crawls.
- **Leg clearance bend**: any journey leg whose interpolated path passes
  within ~7u of the attention point is bent around it with an extra tagged
  waypoint (a close pass flips the view bearing mid-flight).
- **Chase handoff**: thrust/sky pursuit journeys time out at the first
  non-suppressed track shot; the track camera's lead grows with the plane's
  progress (off the door at liftoff, wide down the runway), and chase aims
  keep ≥8u down-range of the pursuit eye so the bearing can never flip.
- **Pre-exit drift** on the last same-run shot before each boundary plus
  led egress keys (aim = first waypoint eye, through the doorway, never
  through the wall).
- **Airport framings re-authored**: the apron strip is only 16u deep while a
  9u-wide airliner needs ~16.6u depth for portrait coverage from north/south
  — side views (x ±13…17) and an over view are geometrically honest, and
  arrivals always take the east-side framing that faces their exit door.
- **Sway is a pure function of global time** — per-shot seeds jumped at every
  seam (that was the entire "weldedGap" family).
- Occlusion instrumentation (`COLLIDERS`/`segAABB`/`occluded`) remains for
  arrival/pre-exit fits behind an opt-in flag; global always-on occlusion
  destabilized the portrait depth contract and was reverted.

**Numbers** (tiered covenant, tests/film.mjs):
- weldedGap 0.0058 (no cuts; every seam shares the key chain)
- maxWithinShotAngle **0.0175** < .025 — authored shots keep the R09 covenant
- maxTransferAngle **0.4484** < .50 — transfer flyby tier; the worst leg is
  the single runway→hangar return ferry (108u in a storyboard-timed 3s)
- maxBoundaryJump 1.92 < 2.5; cart continuity (edgeJump .0178, rerender 0,
  onSet, monotonic); deterministic run seeks ×22
- frames.mjs: nan 0, grounded 5.6e-17, 2089/2089 frames, 249 detail stills
- film facts unchanged: 87.0158s, 252 words / 99 captions / 22 phrases,
  voice21 native 1×, pictureRevision 10, portrait 1440×2560

**Honest limits**: the return-ferry leg and the door-slat flyby at ~82.5s are
continuous but fast; they are documented in the flyby tier rather than hidden.
2K render still preview-only (policy rev 10) awaiting explicit authorization.

## Revision 11 — flicker/motion campaign II: continuous journeys end-to-end

User report after R10: "many flickerings" + "camera direction/motion is very
very bad now". Root causes found and fixed in `direction.js` (+ one world
tweak), measured frame-pair angle at 24 fps throughout:

**Master bug — the discarded pre-exit walk**: an unconditional legacy accent
block ran AFTER the pre-exit branch and clobbered its authored `end`, so
every pre-exit walk was silently discarded (end == start). Guarded with
`if(!end)`. This had masked a whole class of junction discontinuities.

**Structural rewrite of starved journeys (the flyby family)**:
- Transfer 076 (thrust→fan) was starved BY AUTHORING: its 104u corridor was
  planned from a stale pre-flyby anchor and the old `totalL` ignored the
  final approach leg — the starvation check saw 30u of a 62.6u journey and
  the camera sprinted 58 u/s into the fan anchor. The final leg now counts
  in all path metrics; the corridor plans from the flyby landing when the
  previous journey ended as a flyby (`peF`).
- **Extended cruise-through flyby**: when the next transfer departs
  immediately, a starved journey cruises THROUGH the arrival shot and hands
  off at that transfer's egress key (`flybyExt`) — the camera never sits at
  a doorstep; the never-visited interior anchor is skipped as a key and the
  whole run re-bases on the flyby landing.
- Flyby aims target the arrival SUBJECT (routed through openings), never an
  egress door; unreachable waypoints beyond the cruise-reachable landing are
  trimmed (no out-and-back whips).

**Aim routing (`routeAim`) became a candidate ladder**: door-past bend
(verified against the back wall), door-axis points, terminal-clearing
raised points, doorway mouth last (the opening is never a collider). Every
look — corridor stations, turn passes, ride waypoints, egress keys — goes
through it. Before, turn-pass and ride aims could pierce walls, which the
dense look-clamp then parked ON the wall surface (the dark slab frames).

**Geography corrections**: `BOXES.airport` shrunk to the airliner (the 16u
box forced every airport anchor ~38u east); gate staging moved east of the
terminal (the old [9.8,−31] cut its corner); door pass-throughs re-center
on the door axis (±1.2u — off-axis crossings grazed the jamb); any leg
crossing the terminal band below its roof is lifted over it; leading
corridor stations farther than the camera from the destination are skipped
(no backtracking into the zone just left); the look never parks within the
roof slab during overflights (forward-south aims until clear).

**Chases rebuilt (approach + dense catch-up ride)**: the pursuit is the
real corridor (door/terminal clearances intact) for the first 45%, then a
dense plane-path ride sampled every ~.7s in WORLD coordinates (planeAt is
apron-local; a raw ride flew 18u north through the terminal), blending onto
the chase line, aiming AT the plane (trailing pursuit; final wp hands off
10u down-range). Chase rides use the full window (no final-gap sprint) and
skip pre-exit walks (the chase continues into the next transfer).

**Airborne semantics**: once the airliner lifts off, every shot rides the
track branch (`riding = track || planeAt(mid).y>2.5`) with a dedicated
air-chase offset (above-behind-west); interior framing offsets would blow
the fit 15–20u off the plane. The world climb-out is steeper (clears the
terminal band within ~1s of liftoff, backdrop = open sky).

**Whip guards**: hermite tangents cap tighter (.55); authored interior
drift ends clamp off the side walls (an eye pinned 0.01u from the wall
grazed it frame-to-frame); relaxation split-guard raised 900→4000 (it
exhausted before reaching the compressor boundary).

**Numbers** (tiered covenant, tests/film.mjs — all green):
- maxTransferAngle **0.3055** < .50 (was .4484 committed; campaign peaked
  1.4967 mid-diagnosis) — worst: 008-airport extended-cruise hold
- maxWithinShotAngle < .025 (was .0275 — wall-pinned drift end; fixed)
- weldedGap .0058; maxBoundaryJump < 2.5; cart edgeJump .0178 rerender 0;
  errors [], failed []; deterministic; mobile390; native2kStill
- frames recaptured post-fix (2089/2089) + atlases rebuilt
- film facts unchanged: 87.0158s, 252 words / 99 captions / 22 phrases,
  voice21 native 1×, portrait 1440×2560

**Honest limits**: the thrust->fan extended cruise passes the doorway
throat at cruise speed (a deliberate fly-through, ~0.6s of jamb shadow);
rooftop pull-outs show rooftop texture by design. 2K render still
preview-only (policy rev 10) awaiting explicit authorization.
