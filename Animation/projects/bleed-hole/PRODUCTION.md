# The Tiny Hole — airplane window bleed hole (R11)

Portrait (9:16) explainer about the small hole near the bottom of an airplane
window: why it's there (it balances pressure between the inner layers so the
outer pane takes the cabin pressure load) and its side job (venting moisture
so the panes don't fog). Same architecture as blood-falls / jet-thrust: one
persistent connected 3D world, one continuous welded camera journey, word-
triggered beats, captions burned in by the picture layer.

Status: **rendered** — revision 4 delivered as `Animation/output/bleed-hole/bleed-hole-2k.mp4`
(1440×2560, 24 fps; gitignored). `render-policy.json` was re-locked to preview-only after delivery.

## Render — 2K delivery of revision 4 (2026-11-22)

User: "render the video at 2K and continuously monitor until it finishes. open rendered preview".
For the render, `render-policy.json` was set to approvedRevision 4 and mode `authorized-full-2k`. After delivery the gate was
**re-locked** to `preview-only`, and the render is recorded under `delivered` (with its authorization), so `tests/film.mjs` still
checks that encoding stays blocked without a new request.

- `node tools/render.mjs --approved` rendered 1737 native 1440×2560 frames in 120-frame checkpoints. It took
  4 h 20 min under headless SwiftShader. The exterior whips and the depth-of-field close-ups were the slowest
  frames, at about 14 s each.
- `bleed-hole-2k.mp4` facts:
  - 72.38 s; H.264 High, yuv420p, crf 18, ~4.97 Mb/s;
  - AAC 48 kHz from the lossless SFX03 master, I −16.1 LUFS;
  - 46.8 MB, sha256 `4840abec…c60f`;
  - source sha `c16efff2…14d4`.
- QA:
  - pixel probes on all 1737 native frames (0 blank) and a full-file decode;
  - visual QA on 12 frames decoded from the MP4 across every location: correct scene, framing, captions and cues.
- The status is recorded in `Animation/output/bleed-hole/render-status.json` (state `complete`) and `bleed-hole-2k.json`.

## R11 — relevant SFX only, at measured levels (2026-11-22)

User: "use only relevent sfx with required volume". The picture and camera are unchanged.
`tools/add-sfx.py` now writes **SFX03** (`SFX03.json`). `SFX02.json` was removed. Cache bust `bleed-r17`.
The voice track `assets/narration-vo.flac` is byte-identical.

**Rule:** a sound stays only if it belongs to something on screen or to something the narration
describes. 30 events → **12**.

| t (s) | sound | level re speech RMS | margin under voice |
|---|---|---|---|
| 0.05 | airline cabin chime (opening) | −11 dB | 13.6 dB |
| 13.32 | vent airflow, cut off — "fresh air" | −20 | 19.9 |
| 20.08 | pane clicks — "multiple layers" | −15 | 16.4 |
| 23.76 | pressure swell — "huge pressure" | −12 | 12.8 |
| 31.59 | bleed-hole hiss — "bleed hole" | −18 | 20.8 |
| 35.98 | engine spool — "climbs higher" | −13 | 15.7 |
| 44.58 | release hiss — "equalize" (tones removed) | −20 | 21.9 |
| 53.15 | droplets — "moisture" | −15 | 16.5 |
| 58.40 / 59.41 / 60.70 | thud as each red X stamps on a myth card | −10 | 8.8–11.2 |
| 71.29 | cabin chime (closing, on "job") | −13 | 11.3 |

- **Removed** as decorative or redundant:
  - the 10 camera-flight whooshes (camera moves are not sound sources; the wind↔cabin beds already crossfade
    through each flight);
  - both reveal chimes, glass taps, the sparkle, the thin whistle, the thinning wind and the breath fog;
  - the shimmer, the equalizing tones and the abstract "studio" bed.
- **Ambience:** outside wind (exterior −25, sky −24) and cabin hum (cabin −27, close-up −29). The window
  cutaways are inside the cabin, so they get the same hum much lower (−34/−35). The bed sits −32.6 dB under
  speech (was −30.6) and is still ducked under speech.
- **Volume:** `place()` auto-levels every event so its loudest 300 ms window hits a target re the measured
  speech RMS. Peaks are capped at −6 dB re the speech peak. Impacts and chimes sit −10 to −13 dB; air and
  hiss sounds −18 to −20 dB, because bright noise reads louder. Every effect stays at least 8.8 dB under the
  voice it overlaps (`marginUnderVoiceDb` in `SFX03.json`).
- **Master:** loudnorm I −16.1 LUFS, LRA 2.0, bus scale 0.8765, sha `92bef1d6…` (in `narration.json`).
  `tests/film.mjs` passed.

## R10 — glitch & flicker pass (2026-11-22)

User: "fix gliches and flickering across video". The camera direction (approved in R08b) and the
R09 SFX are unchanged. `render-policy.json` → picture revision 4, still **preview-only**.
Cache bust `bleed-r16`.

### How it was found
A temporal detector (Playwright, every 24 fps frame at 360 px, 90×160 thumbnails, caption band masked)
looks for two things. **Flicker** is A-B-A: a frame differs from both neighbours while the neighbours
match. A **pop** is a large frame diff while the camera eye and aim are still. The geometry pass over
all 1737 frames found 0 A-B-A flicker and 4 pops while the camera was still (5.625, 6.25, 10.667,
45.875 s). A code audit then found the remaining abrupt switches.

### Causes → fixes
- **Science cues cut off mid-display.** A cue was only drawn while *its own shot* was current. Shots
  005 (0.6 s), 012 (0.57 s) and 043 (1.29 s) end before the 1.7 s cue window, so the text vanished in
  one frame. Cues are now timed from the shot list (`createPicture(ctx,n,shots)`) and fade in 0.2 s and
  out 0.3 s.
- **Caption blinking.** 18 caption-to-caption gaps are under 0.35 s, so the caption blanked for 3–8
  frames and then the next one popped in. Gaps under 0.45 s are now bridged (the previous caption is held
  until the next starts). Real gaps get a 0.08 s in / 0.12 s out fade. The word highlight is held until
  the next word starts, so it never blinks off between words.
- **Hard `visible` toggles → fades.** The cabin airflow dots, red Xs and labels (phrase 3, 10.63 s)
  fade in over 0.5 s. The closing gold halo (phrase 18) fades over 0.6 s. Drop streaks and fog density
  follow a smoothed scene weight: `sceneW()` in `world/scenes.js` is a 0.5 s smoothstep centred on each
  scene boundary. The altitude labels cross-fade at 37.3 s and 39.2 s instead of swapping. Overlay
  materials are cloned so the fades don't touch shared materials.
- **Loop wrap teleports.** Airflow dots (`particleFlow`), drop streaks and thin-air molecules used to
  jump from the end of their path back to the start. They now shrink to zero at the wrap point (5–6 % edge
  envelope).
- **Motion-blur popping.** `samples()` used to go from 1 sample straight to a full 180° shutter at
  px ≥ 6, i.e. a two-image ghost appearing in one frame (30 on/off switches over the film). The shutter
  now ramps in with speed (0 at 1.5 px, full by 9.5 px), with ≤6 px steps and the same 42 px cap at whip
  speed. The smear length now tracks camera speed continuously. DOF already ramped (aperture ∝ (4.5−d)/2).
  `bleedHole.samples(t)` is exposed for QA and returns `[k, shutter, aperture, px]`.
- **Z-fighting on the land.** Neighbouring fields overlapped with identical top faces at y −0.2 in
  different colours. Runway paint sat 0.045 above the asphalt, and the camera's depth range (near 0.3,
  far 1600) gives about 5 cm of depth precision at 500 m. The fields now sit on 4 distinct levels
  (0.04 steps, checkerboard by grid parity), runway and apron paint are raised to ~0.09 clearance, and
  the renderer uses `logarithmicDepthBuffer` (no custom shaders, so it is safe).
- Removed the dead blood-falls "vo08 chapter chrome" block from `ui/picture.js`. `narration.json`
  `title` was corrected (it still said Blood Falls).

### Verification
- Rendered re-scan, full effects (blur + DOF + finish), of all 10 location flights (±1.2 s each, 621
  frames): **0 A-B-A flicker, 0 pops**. Geometry re-scan of the four old pop spots plus the cue-012 end and
  the halo onset (152 frames): **0 / 0**.
- Analytic pass over all 1737 frames with `bleedHole.samples()`: the old rule had 30 blur on/off switches.
  Now the smear length is continuous and follows camera speed. Total sample cost is +5 % (6323 vs 6001).
- Camera unchanged: within-shot .02904 rad, transfer .24285 rad (same as R08b/R09).
- `tests/frames.mjs` passed (1737 frames, 0 NaN, 0 errors). `tests/film.mjs` passed (pins revision 4).
  Its live-playback sync assertion is a known timing flake under headless SwiftShader: the R09 code also
  presents only one frame every ~3 s there, so it passed on retry.

## R09 — sound design: relevant SFX under the narration (2026-11-22)

The user approved the R08b camera ("this camera direction is very good") and asked for one last
enhancement. The picture is unchanged; this round adds a procedural **sound design layer**.
After a brief 2K render request, the user cancelled it ("add relevant sfx … dont render").
Only a 1 s timing test had finished; it was deleted, and `render-policy.json` is **back to
preview-only** (picture revision 3, approved revision 1). `tests/film.mjs` now pins revision 3.

### Pipeline
- `tools/sfx-cues.mjs` → `sfx-cues.json`: cues taken from the real picture. These are the camera's 10 flights
  (start, duration, path length) from `direction.js`, the 11 location runs, the myth X stamp landings
  (`MYTH_AT` + 0.12 s) and the hole reveal words.
- `tools/add-sfx.py` (numpy, seed 11, 48 kHz mono) is **idempotent**. It always rebuilds from the
  untouched voice master `assets/narration-vo.flac` (byte-identical to the previous master).
  It writes `assets/narration-master.flac` (hash in `narration.json`), the preview `assets/narration.mp3`
  and `SFX02.json` (per-event levels). It also scales the bus so the mix never exceeds .95, and normalizes
  the master with loudnorm I=-16, TP=-1.5, LRA=9 (measured −16.1 LUFS).

### What you hear (30 events)
- **Ambience bed per location**, crossfaded through each flight's middle, ducked up to about 5 dB under speech,
  sitting about 31 dB under the speech level:
  - airflow outside (exterior, sky);
  - muffled cabin hum with a faint engine drone (cabin, close-ups);
  - soft studio air (cutaway, hole, mist, myths).
- **Flight whooshes**: one per camera flight, following the flight's min-jerk speed curve,
  louder for faster flights.
- **Myth stamps**: a low thud as each red X lands. **Hole reveal chimes** on "tiny" and "smallest".
- **Narration-matched cues**:

  | Cue | Effect |
  |---|---|
  | Opening, and "job" at the end | airline cabin chime bookends |
  | "mistake" | glass taps |
  | "smartest" | sparkle |
  | "fresh air" | vent puff that cuts off ("not there to let fresh air inside") |
  | "multiple layers" | three pane clicks |
  | "huge pressure" | deep pressure swell |
  | "thin air" | thin whistle |
  | "bleed hole" | fine hiss |
  | "climbs higher" | engine spool-up |
  | "much thinner" | thinning wind |
  | "equalize" | release hiss as two tones slide together |
  | "moisture" | droplets |
  | "fogging" | breath on glass |
  | "plain sight" | shimmer |

- Effect peaks sit 12–26 dB below the speech peak. The effect bus fades over the last 0.45 s, so the
  closing chime is not cut by the last frame.

### QA
- Spectrograms of VO vs mix were checked: speech stays dominant, cues sit where expected, the gaps now
  carry ambience.
- Film suite PASS (`failed: []`, after one retry of the known playback flake).
  Picture metrics are unchanged (within .0290, transfer .2428).
- Cache bust `bleed-r14` → `bleed-r15` (the preview loads `narration.mp3?build=bleed-r15`).
- These are synthesized, illustrative effects, not recordings of a real aircraft. A human listening
  pass is still recommended.

## R08b — fewer, slower reframes: one held framing per group of shots (2026-11-22)

The user repeated the calm request. Asked to choose, they picked **"fewer, slower reframes"**,
**keep slow flights**, and **keep the scene animations as they are**.

- **Shot groups** (`CALM` block in `buildDrift`): consecutive shots are grouped greedily under
  ONE held framing that shows all their subjects. The camera only reframes between groups.
  - Aim: the subjects' centre, placed on the *safe zone's* centre (above frame centre, because
    captions own the bottom).
  - View direction: the average of the shots' framing directions.
  - Distance: searched outward from the shots' own size.
  - Every subject must stay within 75 % of the half-width, below 65 % of the half-height, above the caption band
    (−20 %), and within ×1.6 of its designed size. Close-up `minD` is respected.
- **One zoom direction per location**: earlier groups give way (re-solved nearest on the
  allowed side, if they still frame their subjects), with a forward clamp as the fallback.
- **Slow glides**: half 1.1 s minimum and up to 1.6 s, so each glide takes 2.2–3.2 s (turn .3 rad/s, zoom .4 log/s,
  stagger .45). Each glide is **placed by measurement**: the blend is sampled for the last moment
  the old subject is readable and the first moment the new one is, and the cut sits midway.
  Glides never overlap (they meet end to end).
- Fixes found on the way:
  - held shots no longer carry blend windows;
  - the chained evaluator no longer assumes sorted windows. Before this, a glide could be skipped and then jump.
    This also touches `?cam=r07`, which now matches R07 within 1.2 cm.
- Flights between locations are unchanged from R08 (slow and gentle), as are the scene animations.

### Metrics
| | R08 | R08b |
|---|---|---|
| reframes inside locations (whole film) | 31 | **6** (002, 021, 025, 032, 047, 065), all 2.2–3.2 s |
| held shots | 28 / 59 | **42 / 59** |
| still frames | 42 % | **56 %** |
| dwell sweep p50 / p90 / max (widths/s) | .00 / .37 / 1.11 | .00 / **.15** / 1.53 |
| max within-location step | .0210 | .0290 (limit .05) |
| max transfer step | .2420 | .2428 |
| vis audit | clean | no off-frame/low; 023 pane-ring occlusion 18 % (expected kind; R06 had 56 %) |

- Close-up 004–008, sky, mist and myths each hold a single framing.
- Film suite PASS (`failed: []`); frames suite PASS (1737 frames, 0 NaN geometry).
- Cache bust `bleed-r13` → `bleed-r14`.

## R08 — calm, slow-paced camera: still inside a location (2026-11-22)

User request: "make it slow pace visuals video with smooth and less/none camera motion
at the same scene". The narration timing is fixed, so the pace comes from the camera.
The new default is `?cam=calm` (`CALM`, `CALMP` in `direction.js`). `?cam=r07` gives the R07
drifts and `?cam=r06` the R06 bursts; both were verified pose-identical to their commits.

- **Holds instead of moves.** Inside a location, a shot re-uses the previous pose
  *exactly* when its subject already sits inside a generous safe area. The checks are:
  - |x| < .55 of the half-width;
  - from just above the caption band up to .45 of the half-height;
  - subject distance within ×1.35 of its framing.
  - Result: 28 of 59 dwell shots are held, and 42 % of all frames have a perfectly still camera.
- **No drift**: zoom creep, orbit and arc bow are all off. A held framing is truly static.
- **Slow reframes** when one is needed: a single eased crossfade, longer than R07's. The half is
  .7 s minimum and up to 1.6 s for big re-aims or zooms (turn .45 rad/s, zoom .6 log/s).
  It stays chained, staggered (widen-then-pan / pan-then-push) and centred on the cut.
- **Gentler flights** between locations: cruise 18 (was 30), 1.0–2.4 s (was .55–1.8),
  turn limit .2 (was .26), stretch to 3.0 s, turnPeak 5.2. They are still continuous and collision-aware,
  and the camera now arrives at rest because the dwell is still.

### Metrics
| | R07 | R08 calm |
|---|---|---|
| max within-location step (rad/frame) | .0375 | **.0210** |
| max transfer step | .2891 | **.2420** |
| speed jump at hand-offs | .776 | **.337** |
| dwell sweep p50 / p90 / max (widths/s) | .14 / .40 / 2.06 | **.00** / .37 / 1.11 |
| still frames | ~0 % | **42 %** |
| subjects off-frame / occluded (vis audit) | 020 one sample | **none** (019/046 ring flags gone too) |

- Each location keeps one zoom direction (held shots are equal, never reversing).
- Film suite PASS (`failed: []`); frames suite PASS (1737 frames, 0 NaN geometry).
- Cache bust `bleed-r12` → `bleed-r13`.

## R07 — ATM-style shot drifts + 0.68 s crossfades (2026-11-22)

User request: implement the smooth, fluent camera of the ATM film's `camera-direction.js`.
That film works on one rule: **every shot is one slow eased move** (p0→p1, a0→a1 under
a smoothstep, plus a `sin(πu)` arc bow; the target counter-moves 7 %), and **neighbouring
shots are crossfaded over 0.68 s** (smoothstep, ±0.34 s about the cut). The camera
never holds and never bursts. R06 did the opposite (quick move → hold), so inside
locations R06's `live/deadZone/settle` keys are replaced by this grammar
(`MODE='drift'`, `buildDrift`, `driftPose`, `driftAt` in `direction.js`).

### Adaptation to this film
- **Per-shot drift** (`DRIFT`): p0/p1 are derived from the shot's framing rather than
  hand-placed.
  - Log-distance creeps through it in the location's one zoom direction (LIVE `creep`).
    It is monotone across shots and never more than LIVE `stray` from the framing, with `minD` respected.
  - The view orbits ±θ/2 about it (one way per location, the way the arrival flight travelled).
  - The ATM arc bow is 5 % of the distance sideways and 2 % vertical, alternating per shot,
    and scaled down for shots shorter than 2.5 s.
  - Aims are dead-zone relaxed, as in R04.
- **Crossfades**: the ATM 0.34 s half is the default, stretched only when a cut re-aims or
  re-zooms a lot (`turnRate` .84 rad/s, `zoomRate` 1.25 log/s, max half 1.1 s).
  - Crossfades are **chained**: our shots are often 0.4–1 s (the ATM film's are ≥1.8 s),
    so a blend may span a short shot, or already be under way when a flight lands.
  - Blends interpolate aim, view direction and log distance separately, so zoom stays monotone.
  - They are **staggered** (`stagger` .3) like an operator: on a pull-out the frame
    widens first and then re-aims, and on a push-in it re-aims first and then closes in.
    The window is placed so that the re-aim is centred on the cut, 0.1 × half early (`lead`).
    Without this, 031 sat in the caption zone half the time and 020/022 lost their subjects for 9–27 %.
- **Location changes keep the collision-aware flights.** A straight 0.68 s blend
  between locations would cut through the fuselage. The last drift of a location keeps its
  momentum into the flight (ease slope 1), and the first drift after a landing starts with
  the flight's momentum, so there is no stop-go.
- `?cam=r06` restores the R06 burst/settle camera for A/B (verified pose-identical).

### Metrics
| | R06 | R07 |
|---|---|---|
| max within-location step (rad/frame) | .0260 | .0375 (limit .05) |
| max transfer step | .2532 | .2891 (limit .4; steep sky departure) |
| dwell sweep p50 / p90 / max (widths/s) | .04 / .56 / 1.38 | .14 / .40 / 2.06 |
| zoom reversals inside a location | 7 | 6 |
| subjects off-frame | 0 | 020: one 12 fps sample at the 020→021 pan (x 1.10) |

- The p50 rise is the point of the change: the camera is always gently moving.
- The p90 drop shows there are no more quick bursts.
- The one 020 sample: the subjects are 3.4 m apart at 7.7 m, wider than half the frame,
  so mid-pan each sits at the edge (R06 had x .86 there).
- Film suite PASS (`failed: []`); frames suite PASS (1737 frames, 0 NaN geometry).
- Cache bust `bleed-r11` → `bleed-r12`.

## R06 — transfer→settle camera bursts, depth of field, glow + vignette (2026-11-22)

User request: "more improvement in visuals and camera". Both halves follow the house
camera reference (`Animation/references/dario-character-camera/ANALYSIS.md`):
"brief bursts followed by comparatively quiet reading periods; speed contrast is
central" for the camera, and "glow, darker image edges, softened backgrounds and
fast-motion blur" for the look.

### Camera
- **`settle(K,last)`** (`direction.js`, after `live()` and `deadZone()` per run).
  Each reframe inside a location is now a short eased **burst** that lands on its
  key, then the camera reads. Before the burst it only drifts `PACE.anticip` (20 %)
  toward the next framing.
  - The burst length is the largest of `burstMin`, re-aim angle / (HFOV × `burstSweep`),
    `.3+.45×zoom ratio` and `.3+.25×eye move`, clamped to [`burstMin`,`burstMax`] = [.5,1.0] s.
  - The final key of a run keeps its momentum: no settle right before a flight,
    so flights still leave at speed.
  - **Burst lead**: a shot's landing burst always begins `PACE.burstLead` = .6 s
    before the shot's words start. It is stretched backwards and never lands later.
    Without the lead, the eased burst still held the old aim for its first third, so new
    subjects were off-frame at the start of their shots: 021 at 6 %, 023 at 12 %, 025 at 10 % and 032 at 7 %.
    With the lead these are all 0 %, and the 065 low-in-caption-zone transient (22 %) is gone.
  - Dead end: syncing bursts to word starts with a minimum gap after the previous key
    *delayed* bursts (025 went to 30 % off-frame), so it was reverted.
- **Myth framing**: 055/056/057 now pull back to d 12.5 (was 10/10/9.5), aimed at
  y 5.6/4.4/3.5, so the crossed-out cards are read whole. LIVE myths `creep .03, stray .08`.

### Visuals (`film.js`)
- `samples(t,shot)` → `[k, shutter, aperture]` replaces `blurSamples`.
  - Motion blur is as in R05.
  - New **accumulation depth of field** for close views (subject < 4.5 m): Vogel-spiral
    camera jitter about the aim (`poseScene` 4th argument), sized for ~5 px of
    background blur at 1080 width. The subject plane stays sharp.
- `finish()`: a **glow** pass (1/6-scale bright pass, `contrast(3.2)`, screened at
  α .11) plus a **vignette** (radial `rgba(12,18,30,.30)` edge darkening).
  Captions are painted afterwards and are never blurred or filtered.
- Switches: `?mb=1` (no motion blur), `?dof=1` (no DOF), `?finish=0` (no glow/vignette).
  The live preview renders up to 8 passes per frame (about 3.5 on average, 57 % of frames multi-pass).
  Use the switches for a light preview.
- Cache bust `bleed-r10` → `bleed-r11` (film.js, bootstrap.js, index.html, tools/preview.mjs).

### Metrics
| | R05 | R06 |
|---|---|---|
| max within-location step (rad/frame) | .0263 | **.0260** |
| max transfer step | .2532 | .2532 |
| dwell sweep p50 / p90 / max (widths/s) | .07 / .56 / 1.39 (R04) | .04 / .56 / 1.38 |
| subjects off-frame (cutaway/hole) | 0 | 0 |

- Film suite: PASS, `failed: []`. Frames suite: PASS (1737 frames, 0 NaN geometry, 201 detail stills).
- Zoom direction per location is unchanged (one direction per run).
- Contact sheets regenerated in `Animation/output/bleed-hole/review02/` (not committed).

## R05 — subject-visibility audit + shutter motion blur on swish flights (2026-11-22)

User request (repeat): "deeply analyze and research then make camera direction more better".

### New analysis: subject visibility audit
Every frame at 12 fps (869 frames) is rendered in the browser. The shot's framed
subject is projected to the screen and ray-cast for opaque occluders (glass,
labels and depthWrite-off materials are ignored). Findings:
- **043-cutaway "equalize between"**: the subject was **off-frame for 37 % of
  the shot** (|x| up to 2.3). The pull-out from the hole close-up aimed at a
  point 1.5 m away, so the shot's subject only arrived late. → FOCUS aim moved to
  `[30,1.7,-40]`: the pull-out stays anchored on the hole (eye trace) and opens
  up onto the stack. Now 0 % off-frame.
- No other dwell shot loses its subject off-frame, and no subject drops into
  the caption band.
- Expected, not defects: exterior and sky aim *inside* the fuselage (the skin
  "occludes" its own centre), and 019/046 look at the exploded stack obliquely,
  so a frame ring crosses the exact centre point while the layers stay readable.

### Research → shutter
At 24 fps, motion that is faster than 1/48 s of exposure can blur turns into
judder and strobing. Fast whip moves are acceptable when they are committed to
and carry motion blur ([RED panning speed], [ScreenWeaver pan], [DFI 24 fps
history]: a 180° shutter = 1/48 s is the reference audiences expect).
- `film.js`: **sub-frame accumulation motion blur** with a 180° shutter (1/48 s).
  The image-space motion of each frame is estimated from the camera (turn plus
  parallax over the shutter). Below 6 px, one render (dwells cost nothing).
  Above that, up to `?mb=` samples (default 8, max 24 for offline use). For
  extreme moves the shutter shortens so the steps stay ≤ 6 px, which gives a
  continuous smear instead of stacked ghosts.
- Deterministic (time-sampled), so seeks and tests stay bit-stable. Captions are
  painted once at the frame time and are never blurred.
- `?mb=1` turns it off.

QA: within .0263, transfer .2532, welded gap .010, boundary jump 1.94. Film
suite passed, frames suite passed (1737 frames, 0 NaN). Cache bust
`bleed-r09` → `bleed-r10`. Preview-only.

## R04 — researched direction pass: living camera, dead-zone composer, sweep limits (2026-11-22)

User request: "deeply analyze and research then make camera direction more better".

### Research → rules applied
- **Pan speed / judder.** Cinema rule of thumb at 24 fps: a continuous pan should
  take about 5–7 s to cross one frame width. Faster pans judder unless they are
  deliberate whip/swish pans that start and stop on subjects (RED "Panning Speed
  Best Practices"; ScreenWeaver "Pan"). → New metric: background sweep in
  *screen widths per second*. Inside a location the average re-aim speed is
  capped at 0.8 widths/s (`PACE.sweep`; peaks ≈1.4 on narration beats). Fast
  moves are kept only for location flights (swish moves between subjects).
- **Dead zone / soft zone composer** (Unity Cinemachine). The subject may move
  inside a central dead zone without the camera re-aiming; outside it, the camera
  turns only far enough to bring it back. → `deadZone()`: ±30 % of half-width,
  +22 %/−5.5 % of half-height. The subject may float up, but hardly ever down,
  because the captions own the lower frame. This removes small nervous pans and
  sometimes leaves the subject off-centre, closer to a rule-of-thirds composition.
- **Motivated movement and restraint** (HowToFilmSchool "Motivated Camera
  Movement"). Every move needs a reason (character, information or emotion), and
  stillness is a valid choice. → Hierarchy: big fast moves only for location
  changes, medium moves on narration beats (shot keys), a gentle baseline drift
  otherwise. The hero hole close-ups (028–029) and the final hole shot stay
  nearly still on purpose.
- **Eye trace** (Murch, via AnimSchool / Zemni). Keep the point of interest
  where the eye already is across transitions. → Flights hand the subject from
  screen centre to screen centre, and dead-zone offsets are small.
- **Jerk minimisation and continuity** (Airways drone cinematography via the
  Lacuna review). → Flights and dwells now hand over with matched velocity (C1).

### Changes in `direction.js`
- **Living camera** `live()`: inside a location the subject distance keeps
  creeping in the location's single zoom direction (`LIVE[scene].creep`,
  capped at `stray`, 12–40 % from the framing it serves). The eye also orbits the
  subject one way only, continuing the arrival flight's sideways motion
  (`orbit`/`maxOrbit`). Hole and mist don't orbit (pane edges close in).
- **Subject-relative interpolation**: aim, viewing direction and log distance are
  splined separately. The distance uses Fritsch–Carlson monotone slopes, so the
  zoom can't wobble between keys (it used to dip at 26 s).
- **C1 hand-over**: dwell ends keep their momentum, and flights add Hermite
  momentum terms (`ve0/ve1`, `va0/va1`), so the camera no longer stops at every
  departure and arrival.
- **Measured flight stretch**: the whole timeline is re-planned (up to 4 passes)
  until every real flight is within `PACE.flightTurn`.
- `LEAD['sky>cutaway']=.15`, so "much thinner" (040) stays on the climbing plane
  instead of mid-swing.
- FOCUS: 023/024 get a 3/4 view of the stack (it was edge-on for "pressure
  difference between the inside…"); 067 ends on the hole.
- Cache bust `bleed-r08` → `bleed-r09`.

| Metric | R03b | R04 |
|---|---|---|
| within-shot max turn (rad/frame) | .0440 | **.0263** |
| transfer max turn | .3217 | **.2532** |
| eye speed jump (m/frame) | .857 | .611 |
| dwell sweep p90 / max (widths/s) | .78 / 2.32 | **.56 / 1.39** |
| dwell time above 1 width/s | 5.0 s | **1.5 s** |
| near-static shots | 10 | 3 (028/029 hole, 066/067 end; deliberate) |
| zoom reversals inside a location | 0 | 0 |
| boundary jump | 2.45 | 1.94 |

Per-flight peaks (rad/frame): ext>closeup .121 · closeup>cabin .206 ·
cabin>cutaway .162 · cutaway>hole .264 · hole>sky .090 · sky>cutaway .237 ·
cutaway>mist .016 · mist>myths .144 · myths>cutaway .156 · cutaway>closeup .158.
Both hero-window crossings stay inside the aperture.

Not done: true motion blur on the swish flights (the renderer has none). This
would be the next quality step for an encode.

QA: film suite passed, frames suite passed (1737 frames, 0 NaN). Preview-only.

## R03b — no repetitive zoom in/out (2026-11-22)

User note: "no repeatitive zoom in/out".

Each location now has **one zoom direction**. After framing, the shot-to-shot
subject distance inside a location is replaced by its best monotone fit
(duration-weighted isotonic regression on log distance, `monotoneZoom()` in
`direction.js`). Each location keeps pushing in or keeps easing out. Aim and
viewing direction are kept. The arrival framing gets ¼ weight, so the flight
lands at the scale the location continues with. The end-of-location drift
follows the location's direction (in or out).

| Location | Zoom | Subject distance (m) |
|---|---|---|
| exterior | in | 47 → 3.8 |
| closeup | out | 2.0 → 4.6 |
| cabin | in | 10.6 → 5.1 |
| cutaway | in | 15.2 → 7.5 |
| hole | out | 0.6 → 2.5 |
| sky | out | 11.9 → 25 |
| cutaway | out | 2.3 → 19.8 |
| mist | out | 7.2 → 11.6 |
| myths | in | 15 → 9.5 |
| closeup (end) | in | 4.5 → 1.5 |

- Zoom reversals over the whole film (8 % hysteresis): R03 38 → R03b 22.
  The remaining reversals are only at location changes (each flight plus the
  start of each location's single direction). There are no in-out-in moves
  inside a location any more. R03 had 14 such pairs.
- `041-cutaway` FOCUS now sits on the hole on the same line as `042`, so the
  sky>cutaway flight slides in between the panes and lands right on the tiny
  hole and its leader rod ("The tiny hole"), then eases out.
- Cache bust `bleed-r07` → `bleed-r08`.
- QA: within .0440 (<.05), transfer .3217 (<.4), welded gap .012, boundary
  jump 2.45 (<2.5). Film suite passed, frames suite passed (1737 frames,
  0 NaN). Preview-only.

## R03 — camera direction rewritten: continuous, fast flights, smooth dwells (2026-11-22)

User request: rewrite the whole camera direction. It should be continuous and
fast-paced, move faster when going to another scene/location, and stay smooth
inside the same location.

`direction.js` was rewritten from scratch. The old R02 system (per-shot
segments, smoothing table, sharp-transfer narrowing) is gone.

- **Dwell (same location).** Each location run is one cubic Hermite spline
  through the shots' framings. A shot's key lands at
  `start + clamp(.45·dur, .2, .55)` s. Big re-framings push the key later
  (zoom ratio, re-aim angle, eye travel), so a move inside a location never
  hurries. Keys much closer to their subject than their neighbours slow the
  dolly there. The last pose keeps drifting in, so the camera never parks.
- **Flight (location change).** A centripetal Catmull-Rom corridor through
  `STATIONS[pair]`, timed with min-jerk easing at ~30 m/s cruise (0.55–1.8 s,
  stretched up to 2.6 s if the frame-to-frame turn would go over .26 rad).
  Flights start `.35·D` before the narration boundary. The look starts on the
  departure view and slerps onto a live look at the new subject (`ROT[pair]`,
  default 5–75 % of the flight). `cutaway>closeup` keeps looking at the stack
  until it is back through the hero window. `sky>cutaway` locks onto the panes
  early, then orbits round them, so the camera never points straight down.
- A dwell solver keeps at least .35 s of each location on screen.
- `sky>cutaway` stations widened (`[21,15,-53]`, `[37,10.5,-53]`,
  `[46.5,7.2,-40]`) so the flight doesn't pass right over the panes.
- FOCUS: `039-sky` and `057-myths` re-aimed; `048-mist` anchored.
- Cache bust `bleed-r06` → `bleed-r07`.

| Metric | R02f | R03 | Limit |
|---|---|---|---|
| within-shot max turn (rad/frame) | .0412 | .0429 | <.05 |
| transfer max turn | .3453 | .3042 | <.4 |
| welded gap / boundary jump | — | .011 / 2.29 | <.05 / <2.5 |

Per-flight peak turn (rad/frame): ext>closeup .113 · closeup>cabin .176 ·
cabin>cutaway .159 · cutaway>hole .269 · hole>sky .092 · sky>cutaway .303 ·
cutaway>mist .038 · mist>myths .152 · myths>cutaway .161 · cutaway>closeup .162.

Arrivals (s): 4.54, 9.99, 15.81, 28.74, 36.50, 43.78, 50.68, 57.41, 61.82, 63.85.
Both hero-window crossings (14.5 s, 63.5 s) stay inside the aperture.

Known residuals: 040-sky "much thinner" still looks mostly at the ground;
059 opens wide on the city as the flight back to the closeup begins.

QA: film suite passed (playback-timing flake passed on retry), frames suite
passed (1737 frames, 0 NaN). Contact sheets are in `output/bleed-hole/review02/`.
Preview-only. No encode or upload.

## R02f — sharp moves only on some location changes (2026-11-22)

Note: "make sharp turn/motion sometimes when going to another scene location, not in the same location".

- **Within a location: unchanged.** The R02e smooth settings still apply. The within-shot peak stays .0412.
- **Sharp location changes** (4 of 10, via `PAIR[...].sharp` and `SHARP`):

  | Change | Moment |
  |---|---|
  | cabin>cutaway | 14.67 "Here's what's…" |
  | hole>sky | 35.62 "As the plane…" |
  | mist>myths | 56.96 |
  | cutaway>closeup | 62.44 |

  - The hold before departure is ~.1–.3 s, then the whip turns at 4.5 rad/s.
  - The flight is a snap: 30–34 u/s, short acceleration (ease .12), a .35 s landing leg.
  - The smoothing kernel narrows to .035 s right at these departures and arrivals. This is applied after the width averaging, so the crispness is kept.
- **Smooth location changes:** the other 6 transfers stay gentle. Turn peaks per change (from a per-transfer probe):

  | Change | Peak |
  |---|---|
  | exterior>closeup | .063 |
  | closeup>cabin | .090 |
  | cutaway>hole | .034 |
  | sky>cutaway | .108 |
  | cutaway>mist | .044 |
  | myths>cutaway | .111 |

- **Sharp change peaks:**

  | Change | Peak |
  |---|---|
  | cabin>cutaway | .284 |
  | hole>sky | .340 |
  | mist>myths | .124 |
  | cutaway>closeup | .143 |

- **QA**
  - Window crossings all ok. Film suite green: within .0412, transfer .3453. The limit is now <.4 for the sharp changes; within stays <.05.
  - Frames suite green: 1737 frames, 0 NaN.
- Cache bust is `bleed-r06`. Preview only.

## R02e — smoother direction, still narration-fast (2026-11-22)

Note: "make direction smoother". The R02d per-shot narration focus and fast landings stay. Only the motion is softened.

- **Smoothing**: `SMOOTH` eye .16→.36, aim .2→.45, event minimum .06→.18, reach 1.2→2.2. The near-hull minimum is .05.
- **Zooms**:
  - `QUICK` .82→.62, and the zoom lands at up to .7 s (half the shot) instead of .42 s.
  - Shots under .8 s glide linearly, with no quick key.
- **Flights**:
  - `CRUISE` 26→18 u/s, `MINFLY` .75→1.2 s. Each flight accelerates over the first half of its ease (r .35→.5).
  - `PAIR` speeds: exterior>closeup 10 u/s with at least 1.5 s, because it threads the window. sky>cutaway 13 u/s, because it swings round the stack.
- **Turns**:
  - `TURN_RATE` 1.2→.7 rad/s. The departure hold-to-turn window is angle/1.4.
  - The sky dive starts turning toward the stack one shot early (039), so 040 now shows the stack.
  - Shot 007 frames the hole from 1.5 units (was .95), so the closeup>cabin walk does not swing from point-blank range.
- **QA**
  - Within-shot peak .0412 (R02d .0726). Transfer peak .1161 (R02d .223). Angular acceleration .044 (was .084). Speed jump .40 (was .84).
  - Window crossings all ok. Test limits tightened to <.05 / <.14.
  - Film suite and frames suite green: 1737 frames, 0 NaN.
- Cache bust is `bleed-r05`. Preview only.

## R02d — true-scale tiny hole, fast narration-driven direction (2026-11-22)

Notes: "make hole in required dimension as tiny", "make the direction fast to capture all things as narration and zoom in/out quickly as required".

- **Tiny hole**
  - Cutaway bore radius .3 → .045, about 2% of the pane width. Hero cabin hole .17 → .03.
  - The chamfer lips are thinner, and the plain-window dots are tiny.
  - The gold halo is now a hairline ring on the middle pane.
  - The airflow dots are scaled to the bore (.014).
  - A thin leader line runs from the BLEED HOLE label toward the hole, so it can still be found in wide shots.
- **Hole macro**
  - Hole framings sit .55–1 units from the bore.
  - `fit()` takes a per-scene margin (`MARGIN.hole=.12`), so the camera can get that close.
- **Fast corridors**
  - `CRUISE` 9 → 26 u/s, with `MINFLY` .75 s. Each flight accelerates out of the hold, then cruises.
  - Flights now land on the run's first framing, so every later shot of a run gets its own keys. Before, a run was just a long flight plus one landing.
  - Example landings: cabin>cutaway 16.6 s (was 20.5), sky>cutaway 44.6 s (was 47.8), cutaway>closeup 64.4 s (was 68.1).
- **Quick zooms**
  - Each shot's move lands 82% of the way in its first ~0.4 s, then settles.
  - Push is .2, pull .32, and punch .42 (punch is not re-fitted).
  - Accents: hole, tiny, bleed, mistake, crack and smallest punch in. Aircraft, outside, pressure and important pull out.
- **Narration focus (`FOCUS`)**: each shot's end frames what its words name.
  - Closeup and end: the hero hole on "mistake", "little features" and "smallest".
  - Cutaway: the stack and its layers from the side; the outer pane on "outer pane"; the inner pane on "inside".
  - The cutaway hole on "tiny hole", and the gap between panes on "equalize".
  - Mist: the fog seen through the panes.
  - Myths: all three cards, then each card on its word.
- **Other direction changes**
  - `ANCHOR['059-closeup']` lands just inside the hero window, already facing it.
  - Departure turns hold the subject, then turn once over a time sized to the angle.
  - Smoothing is lighter: eye .16, aim .2, near-hull .025.
  - Subject-lock holds are off (`HOLDS_ON=false`), because per-shot focus replaces them.
- **QA**
  - Within-shot peak .0726, transfer peak .223, window crossings all ok.
  - Test limits are raised to <.09 / <.26 for the requested fast direction.
  - Film suite and frames suite green: 1737 frames, 0 NaN.
- Cache bust is `bleed-r04`. Preview only.

## R02c — clean bleed hole, subject-locked framing, crisp only on cue (2026-11-22)

Notes: "fix visual as in ss" (the hole macro showed a fat dark torus and a black open tube sticking out of the pane), "sharp turn/movement only at relevant times", "capture all relevant scenes".

- **Bleed hole (`world/scenes.js`, `world/cabin.js`, `world/props.js`)**
  - The bore is now exactly the pane thickness (.14 cutaway / .12 hero) and uses a frosted acrylic material (`M.holeBore`).
  - A hairline bright chamfer (`M.holeLip`) sits flush on both faces.
  - The torus and the protruding dark cylinder are gone.
  - The middle-pane rubber seal is slimmer (.2), so the seal no longer touches the hole.
- **Smoothing (`direction.js`)**
  - One 60 Hz zero-phase pass over eye and aim. The kernel narrows only near events: transfers, arrivals and punch-accent shots (`SMOOTH`, `GLOBAL.events`).
  - Crisp moves land on cue, for example the "window" punch at 67.3 s. Everything else stays soft.
- **Subject lock (`direction.js`)**
  - Each run holds its subject from arrival until shortly before departure, with an in-ramp of .8 s and an out-ramp of .7 s.
  - The lock lets go early if the planned path has already turned away, so the camera never snaps back.
  - `HOLD_SUBJECT.cabin` keeps the hero window in frame through the cabin shots (shots 011–013 used to end on a bare wall).
  - `LEADS['sky>cutaway']` turns the dive toward the window stack 2.3 s before the cut, so shots 039–040 no longer show only ground.
  - Locks blend by weight, so overlapping holds crossfade without jumps.
  - Shot 038 keeps a short beat of clouds and ground on "outside becomes", between the plane and the stack.
- **QA**
  - Probe: within-shot peak .0177, transfer peak .1189 (on the "window" punch), angular acceleration .0135, speed jump .12.
  - Film suite green. On the first run, the real-time playback check lagged in the sandbox; the committed R02b build lagged the same way. The second run passed.
  - Frames suite green: 1737 frames, 0 NaN.
- Cache bust is `bleed-r03`. Preview only; nothing encoded or uploaded.

## R02b — smooth camera + real window shape (2026-11-22)

Request: "make camera direction smooth" + "make window shape as real - not rectangle".

**Smooth camera** (`direction.js`): the authored chain eased in and out on
every dense key (`smooth(clock)` per segment), so the camera moved in pulses
and corridor turns snapped. A new pass samples the chain at 60 Hz and runs a
zero-phase Gaussian filter: eye σ .42 s, view direction σ .9 s, view distance
σ .8 s. Near the fuselage skin the eye keeps an almost-authored line (σ .2 s,
smoothly blended), so window fly-throughs never cut a corner.
`cameraPose` reads the table, so it stays deterministic. The sky>cutaway
corridor now swings round the east side with stations aimed at the cutaway,
which removes the near-reversal over the panes and the ground-only frames.
Labels are front-side only, so text never reads mirrored.

| metric (per 24 fps frame) | R02 | R02b |
|---|---|---|
| transfer turn peak | 0.443 rad | **0.049** |
| within-shot turn peak | 0.0041 | 0.0192 (< .025) |
| angular acceleration peak | 0.238 | **0.0012** |
| eye speed jump peak | 1.44 u | **0.09** |

The film test now asserts transfer turns < .12, so smoothness can't regress.

**Real window shape:** the airliner windows are tall rounded shapes
(`HERO.WIN_W/H/R` = 1.7 × 2.1, r .66), one per seat row (12 a side). New
geometry helpers `rr/plate/ring/circlePath`. The skin band, cabin sidewall,
reveal tunnels, cabin bezels, glass, rubber surrounds and model-plane decals
are all rounded. A few shades are half drawn. The hero stack has a rounded
rubber seal, rounded outer and scratch panes, and the middle pane is one rounded sheet
with the bleed hole drilled through. In the exploded cutaway, the panes, gaskets
and window frame are rounded, and so are the myth-card mini windows. Every hull
crossing still passes through an opening (probe).

QA: film suite GREEN, frames suite GREEN (1737 frames, 0 NaN, 201 stills).

## R02 — vast world, scenes follow the narration (2026-11-22)

Request: "make the world vast and expanded as per story" + "add more scenes as narration".
Narration audio unchanged (voice-24, 72.363 s). Busts `bleed-r02`; render-policy pictureRevision 2; still preview-only.

**World (8 families, was 5)**
- `world/land.js` (new): sky dome, ground 140 u below the flight level with
  patchwork fields, a river, coast and sea, a town and villages, an airport (runway,
  terminal, tower, four parked airliners), forests, a ring of snow-capped mountains
  and low clouds. The ground drifts aft so the hero aircraft reads as flying.
  Camera far plane 260 → 1600; fog 190–1450.
- `world/plane.js` (new): `airliner()` builder (fuselage, teal/gold livery, nose with
  front half only, cockpit, tail fin, stabilisers, swept wings, engines, gear).
  The hero airliner wraps the cabin and has real window openings on both sides.
- `world/cabin.js` (new): full cabin with 12 rows, passengers (characters.js heads +
  torsos), bins, PSUs, ceiling air outlets, floor grilles and windows on both sides. The hero
  window/bleed hole is unchanged. In the `cabin` chapter, airflow from the ceiling
  vents, red crosses on the windows and "NOT AN AIR VENT" appear. A gold halo
  pulses on the hero hole in the closing phrases.
- Climb set (`sky`): moved to (10,20,-68). A scaled model airliner climbs nose-up with
  lit windows, pressure arrows, sparse "thin air" molecules, altitude readouts
  (10k/24k/36k ft) and a sinking cloud deck.
- `myths` set (46,0,-41): three cards (MISTAKE? / A CRACK? / COOLING VENT?). A red X
  stamps on each spoken word (58.28 / 59.29 / 60.59 s).

**Scene plan** (`tools/storyboard.py`): 0 exterior (fly-in through a starboard window) ·
1–2 closeup · 2–3 cabin (fresh-air myth) · 4–7 cutaway · 8–9 hole · 10–11 sky climb ·
12–13 cutaway · 14–15 mist · 16 myths · 17 cutaway → back out through the hero window ·
17–19 closeup (over-shoulder, halo). 67 shots, 46 anchors, 1 chapter dissolve.

**Camera:** new framings, boxes and corridors for exterior/cabin/myths. Every
hull crossing goes through a window opening (probe-checked). New colliders: seat
blocks, bins, fuselage skin, climb model, myth cards. Drift clamp z ≤ 60.
`ACCENTS` normalised and limited to push/pull/punch/rise words.

**QA:** film suite GREEN (within-shot whip 0.0041 < .025, transfer 0.4426 < .50,
weldedGap 0.005, 67 picture probes). Frames suite GREEN (1737 frames, 0 NaN, 201
detail stills, labels 16). Contact sheets are in `output/bleed-hole/review02/`.
Soft spots: the exterior opener frames a fuselage section, not the whole airliner
(cruise-speed limit on the fly-in). The sky>cutaway arrival briefly views the panes
from behind. The over-shoulder closeup sees the window obliquely.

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
