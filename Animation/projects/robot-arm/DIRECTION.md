# robot-arm — DIRECTION.md

**Pass 1 (build).** Short vertical film: a robotic arm assembled piece by piece,
3D, playful/funny/fast-paced, ending on the title **BUILT FROM SCRATCH.** and the
spoken sign-off "This is AnimationJsx!".

## User constraints (carried verbatim)

- **"dont render until i say"** → `render-policy.json` = `preview-only / forbidden`.
  No mp4 exists; production test enforces it.
- **Same voice** = **voice-16** (the war-bonds/petrol voice), generated fresh for
  this script, then sped **1.1×** (`atempo=1.1`) — the delivery IS the sped take.
- **Circular channel logo** = `assets/logo-circle.png` (copied from war-bonds
  assets, circle-masked in `world/art.js:logoTexture`, used on the outro plane
  and the end card).
- **Hard directing rule:** the camera must never show the whole finished arm
  before the final pull-back — close-ups/crops/silhouettes only. Proven by
  `auditCamera()` (5 arm probes: base, shoulder, elbow, wrist, tip): 0 failures
  across 0 ≤ t < 94.86 (sampled every 0.2 s), 5/5 inside the frame from the
  reveal (96.45 s) onward. Enforced in both production and browser tests.
- Sound stays **subordinate to narration** (bed ×0.40, events ×0.38, duck 0.30,
  VO ×1.0 — war-bonds pass-6 levels).

## VO pipeline

1. `script.txt` — the user's narration verbatim.
2. `generate_speech(voice_id='voice-16')` in two chunks → `delivery/vo-part{1,2}.wav`
   (63.02 s + 59.03 s = 122.05 s natural).
3. ffmpeg `concat` + `atempo=1.1` → `delivery/voiceover.wav`
   **110.961 s**, sha256 `78619b3d…`, 44.1 kHz mono.
4. `tools/align.py` — energy VAD (60 segments) → words mapped into concatenated
   speech time by char-midpoint (331/331 midpoints inside speech) → cues
   strictly 2–3 words (123 cues: 38×2 + 85×3), butt-joined (no on-screen holes),
   min duration 0.343 s → `narration.json`. Word sequence matches `script.txt`
   exactly (tested).
5. Film: VO 110.961 + TAIL 3.6 = **DURATION 114.56 s / 3437 frames @30 fps**.

## Structure — 31 scenes (avg 3.7 s, fast cuts)

| # | t0 | scene | beat |
|---|-----|-------|------|
| 1 | 0.00 | hook | floating bolt over empty table, "one tiny piece at a time?" |
| 2 | 3.08 | base | base drops in |
| 3 | 4.46 | paperweight | papers land on base — "fancy paperweight!" gag |
| 4 | 9.24 | joint | turntable demo (left/right) |
| 5 | 13.17 | shoulder | SHOULDER tag pops |
| 6 | 14.86 | frame | upper-arm beam slides on |
| 7 | 17.06 | motors | motor here, motor there |
| 8 | 19.69 | elbow | elbow bends — BOING! overbend |
| 9 | 24.28 | noodle | "confused metal noodle" wobble gag |
| 10 | 27.91 | forearm | forearm section attaches |
| 11 | 31.78 | gears | gear close-up (wipe in) |
| 12 | 37.60 | wrist | wrist joint (wipe in) |
| 13 | 38.95 | wristDemo | rotate + tilt demo |
| 14 | 43.83 | angles | approaches a drifting ball from all angles |
| 15 | 47.02 | grabFail | NO GRIP?! — ball floats away |
| 16 | 50.05 | gripper | fingers + micro-motor build (wipe in) |
| 17 | 54.97 | pinch | open/close, picks up the cube — SNAP! |
| 18 | 58.53 | controller | brain box lands on the table |
| 19 | 61.05 | wires | 4 wires snake in, signal pulses travel |
| 20 | 67.50 | brain | lid opens, cartoon brain pops — "BRAIN BOX" |
| 21 | 71.37 | power | battery + LED blink — POWER UP! |
| 22 | 74.01 | covers | 3 armor panels snap on (Iron-Man-era feel) |
| 23 | 79.64 | grown | wide-but-cropped "much more capable machine" |
| 24 | 84.12 | test | darkness + spotlight — FINAL TEST |
| 25 | 86.37 | cuts | 4 hard sub-cuts: fingers / wrist / elbow / shoulder |
| 26 | 91.16 | reach | reach down, grab the bolt (clang), lift |
| 27 | 94.86 | pull | **camera pull-back** (constraint lifts) |
| 28 | 96.45 | reveal | full arm framed 5/5 probes + "BUILT FROM SCRATCH." pop |
| 29 | 104.13 | recap | hero orbit (wipe in) |
| 30 | 109.70 | logo | circular channel logo plane (AnimationJsx!) |
| 31 | 110.96 | end | end card: title + logo + wordmark (3.6 s tail) |

Wipes (3-slab gold/red/navy swipe, 0.36 s) only at real silences:
`31.78, 37.6, 50.05, 104.13, 110.96`. Everything else is a hard cut (fast style).

## Camera (3D perspective, fov 40, portrait 1440×2560)

`direction/choreography.js` — one key per scene + smoothstep lerp; scene 25 =
4 static sub-cuts; scene 27 = ease-out pull-back; roll ±2° for playfulness.
Arm rest pose: base (0,0,0) → shoulder yaw → pitch → elbow at (0,2.7,0) →
forearm → wrist (1.48,2.10) → gripper tip ≈ (2.3,1.8). The audit probes are
deliberately wider than the meshes (tip x=2.9) so framing the probes guarantees
framing the meshes.

## Sound (`tools/build_sfx.py`, numpy)

- 65 cues: part clanks at every reveal, servo whirs (turntable/wrist/cuts/reach),
  boing + noodle wobble, gear ticks, pinch clicks, wire beeps, brain chime +
  heartbeat, power-up servo, 14.9 s riser under the final test, quick-cut
  whooshes ×4, grab clang, pull-back whoosh, reveal thump, title shimmer, logo
  chime, end-card shimmer.
- Bed: intro drone → playful pentatonic pluck arp @112 BPM (build/brainy) →
  crescendo strings + riser (tension) → heroic arp + kick (reveal) → outro chord.
- Ducking from the VAD segments (0.12 s smooth): bed ×0.40 ×(0.30 under speech),
  events ×0.38 ×(0.30), VO ×1.0 → `loudnorm I=-14:TP=-3` → `delivery/mix.m4a`
  (measured mean −15.2 dB / max −2.7 dB, 115.16 s).
- In-browser playback: `<audio>` = mix.m4a (VO wav fallback), transport
  play/pause/restart/CC; `setT` pauses + scrubs, `releaseT` returns to the
  audio clock (war-bonds pattern).

## Gates (pass-1 status)

- `node --test tests/production.test.mjs` → **6/6** (timing, stateAt sweep,
  camera audit both directions, narration contract incl. exact script match,
  pops, render-policy preview-only + no mp4s).
- `CHROMIUM_PATH=… LD_LIBRARY_PATH=… node tests/browser.mjs` → **ok:true,
  errors:[]** (full 1 s sweep, visibility contract ×8, audit 0 fails / 5-5
  reveals, luminance ×19, captions ×15, pop/wipe/end-card probes, 77 meshes,
  37 textures).
- `node tools/scan.mjs` → **68 frames**; `verify_scan.py` → **68/68 ok**
  (brightness, caption ink, wipe flatness, reveal arm colors, final-test
  dimming, end-card gold, boundary change).

## Pass 2 — visual/player polish (user feedback round)

1. **Better visuals:** ACES tone mapping (exposure 1.1), cinematic vignette on
   the overlay, floating dust motes (140 pts, additive), workshop backdrop
   (bokeh, pegboard + hanging tools, shelf), textured workbench top with gold
   front trim, rivets on base/frame, emissive gold accent strips, warm floor
   light pool, drop-shadowed label textures, hemi light 0.62→0.55 for contrast.
2. **Bug fixes:** pause now holds the transport position (was: loop snapped to
   frame 0 while paused); `setT` scrubs the audio clock with the visual;
   papers blast off when the turntable arrives (used to intersect the spinning
   joint); the grab-fail ball disappears after floating out of frame (used to
   linger all film); scan capture no longer starves on the render loop
   (`window.__pauseLoop` + clip screenshot); `currentT` naming clash fixed.
3. **Caption box tightened:** fit text first, box hugs it — height 147–209 px
   (was fixed 269), width 736–1314 px (was fixed 1354), font up to 128 px
   (was 115), minimal padding + thin gold rail, drop shadow for lift.
4. **Player redesign (simpler, all key controls):** play/pause (also click the
   film), restart, scrubbable progress with fill+knob, current/total time,
   CC toggle (state visible), volume slider + mute, fullscreen, keyboard:
   space / ←→ 5 s / C / F / M / R; one compact navy+gold pill.
5. **SFX volume down:** events gain ×0.38 → ×0.20 (VO untouched at ×1.0,
   bed ×0.40, duck 0.30); mix rebuilt + loudnorm (mean −15.2 dB, max −2.8 dB).

Gates re-run after pass 2: production **6/6**, browser **ok:true / errors:[]**
(93 meshes, 40 textures, audit 0 pre-reveal fails + 5/5 at reveal), scan
**68 frames / PIL 68/68 ok**.

## Pass 3 — no-crop cameras + normal player bar (user feedback)

1. **Camera rule replaced:** "keep camera enough far so that it captures all
   without cutting/cropping" supersedes the close-up/hide-the-arm rule.
   `direction/choreography.js` now auto-fits every shot: **36 content probes
   with lifetimes** (arm extremes, all 4 tags, ball, cube, controller, brain,
   battery, wires, bolt, reach/lift poses, logo) → per-scene bbox centre →
   camera placed at the exact distance that fits the box in the portrait
   fov (93% margin × 1.06 air), with per-scene azimuth/elevation/roll
   variation for energy. Distances: 4.7 (hook) → 6.5 → 10.6 → 12 → 14.4
   (full set) → 15.8 (reveal). `auditCamera()` proves **0 crops across the
   whole timeline** (0.2 s sampling, production + browser both enforce it).
   Outro frames logo + arm together; scene 25 keeps its 4 hard sub-cuts
   (fitted, snug); scene 27 is an ease-out dolly between two fitted keys.
   Prop nudges to tighten the set: battery 3.7→3.35, controller/brain/wires
   2.75→2.6 (+ their contact shadows).
2. **Player moved out of the picture:** shell layout = flex column with the
   video stage on top and a **full-width control bar underneath** (normal
   player look); fullscreen targets the shell so both stay visible.
   `fit()` scales the film to the stage box only. Layout bug fixed: `#film`
   was flex-shrinking below 1440 px viewport (aspect broke to 0.5) — now
   `flex: 0 0 auto`, verified 0.5625 aspect at 1280/900/1440 widths with
   zero player overlap.

Gates after pass 3: production **6/6** (incl. full-timeline no-crop audit),
browser **ok:true / errors:[] / auditFails:[]** (34/34 probes at reveal),
scan **68 frames / PIL 68/68** (reveal arm-color threshold recalibrated for
the wider framing: 400→250).

## Pass-4 (watched-notes + deep detail)

**User notes:** gripper fingers missing in shots · name cards must not block
the robot or overlap · more detail per step / more deeply designed visuals ·
paperweight gag: papers stay *below* the base.

- **Fingers bug:** `reveal()` re-parented objects to `root`, so `fingerL/R`
  were stranded inside the base — fixed by re-adding them to `gripG` after
  reveal. Regression guard: browser probe asserts finger world x > 1.2 at t 57.
- **Bolt/gripper attach bug:** `reachBolt.attach(gripG)` (since pass-1) put the
  whole hand under the bolt; fixed to `gripG.attach(reachBolt)`, plus a
  backwards-`setT` re-home so sweeps can never leak the grab across time.
- **Name cards:** left-column legend — SHOULDER (y .95) · GRIPPER (1.6) ·
  WRIST (2.25) · ELBOW (3.05) at x −1.5, z .35; ≥ 0.65 gaps vs 0.29 card
  height (no overlap), left of the arm silhouette (x ≥ −0.5) so nothing blocks
  the robot. Probes updated to the new anchors; audit 0 fails over 40 probes.
- **Paperweight gag:** paper stack sits on the table *under* the base edge
  (x 1.45, top < 0.1, pokes past plate r 1.18), slides in from x 2.9 at
  t 4.46 and is yanked out right at t 9.24 — the base lands on the papers.
- **Depth pass:** blueprint-gold wireframe ghosts preview each major part for
  0.55 s before it snaps in (10 parts); blinking green joint LEDs (shoulder,
  elbow, wrist, palm); weld-spark bursts at 15.1 / 19.95 / 50.35 / 74.3; bench
  props (wrench, screwdriver, bolt pile, spare gear); gold floor safety line;
  metal texture gains panel seams, rivets, AX-07/ISO-4 stencils.
- **Gates:** production 6/6 · browser ok (errors [], auditFails [], fingers on
  gripper, captionIssues []) · scan 68 + PIL 68/68 · meshes 148 / tex 48.

## Pass-5 (pitch joint + word-true captions)

- **Pitch joint housing (user pick):** new visible hinge between the shoulder
  disc and the frame — gold axle pin on the yaw disc + steel barrel with red
  cheek plates on the pitch pivot (world y 0.73), blinking LED, blueprint
  ghost preview; revealed with the shoulder beat (t 9.6). Probe added
  (41 total, audit 0 fails).
- **Caption word alignment (user note):** align.py had *estimated* word times
  by character-length proportions — mean error 749 ms, max 2.2 s (highlights
  landed in breaths). New `tools/refine_captions.py` runs pocketsphinx forced
  alignment (`set_align_text` on the exact script, 16 kHz copy of the VO) and
  snaps all 331 word boundaries to the actual speech; cue bounds re-derived,
  butt-join contract preserved, `AnimationJsx!` tail extended to the VAD
  speech end. Idempotent; validates 123 cues / 2-3 words / no overlap.
- **Test contract updated:** production narration test now checks acoustic
  timing (cue ≥ 0.15 s, word *intersects* a VAD segment — forced-align edges
  may straddle energy-VAD edges by tens of ms).
- **Gates:** production 6/6 · browser ok (errors [], auditFails [],
  captionIssues [], fingers on gripper) · scan 68 + PIL 68/68 ·
  meshes 158 / tex 52.

## Pass-6 (deep detail + scrub-safety)

- **Bug hunt — scrub-order independence:** `setT` jumps (arrow-key ±5 s
  scrub) used to leak animation state: wrist wobble, ball drift, finger/cube
  pose, yaw, pitch/noodle all persisted across backwards jumps, and the
  elbow/wrist "settle" decays were per-frame (`*0.9`/`*0.92`) so the pose
  depended on how many frames ran. All joint chains now have total
  if/else coverage with explicit defaults, and the two decays are closed
  forms of t (`pow(0.9, Δt·30)`, clamped against denormal dust). Cube fall
  re-anchors deterministically to the release point instead of integrating
  from the live position. New browser regression `out.scrub` jumps 8
  (big,small) pairs and requires `__poseDump()` to match a clean approach —
  **0 leaks**.
- **Deep details:** motor dress-up (gold end caps, cooling fins, 2 status
  LEDs — they read as dark-on-dark before), 12-mark index tick ring on the
  turntable (makes yaw readable), elbow drum bolt circles (both faces),
  wrist cable collar, gold fingertip grip rivets, blueprint sheet on the
  bench (new canvas texture, gear rests on its corner), coffee mug, floor
  walkway chevrons + drain grate, draped wall power cable, celebration
  confetti at the BUILT FROM SCRATCH. pop (97.9) and the outro line
  (110.45). Blueprint ghost previews extended to 19 parts (motors, gears,
  bearing, wrist plate, brain, cube, ball, tick ring…).
- **Gates:** production 6/6 · browser ok (errors [], auditFails [],
  captionIssues [], scrub 0, fingers on gripper) · scan 68 + PIL 68/68 ·
  meshes 254 / tex 68 · audit 0 fails over 43 probes.

## Pass-7 (frame-by-frame review + 2K render)

- **Deep frame-by-frame analysis of the whole film:** all 68 scan frames
  reviewed on contact sheets (build → elbow/wrist/gripper → snap test →
  power → covers → final test → grab/lift → reveal → recap → endcard),
  plus a 0.5 s-step canvas sweep (230 samples: no blank/dead frames, no
  console errors), a butt-join caption presence check (68/68 PIL), the
  43-probe camera audit, and the pass-6 scrub/back-jump regression.
  **Verdict: no defects found** — pass-6 state fixes hold; base drop,
  sparks, blueprint, gear ghosts, wipes, pops, cube fall, glow ball,
  confetti and endcard all render exactly as choreographed.
- **Render tool** `tools/render2k.mjs` (war-bonds recipe): policy-guarded
  headless capture of the `#film` canvases (glc + overlay composited per
  frame at 1440×2560), JPEG pipe → ffmpeg libx264 CRF 17 (env `CRF`,
  `LIMIT` for smoke), muxed with `delivery/mix.m4a` (aac 192k),
  `+faststart`, temp `.part.mp4` then rename into `Animation/output/`.
  Fixes along the way: `filmDuration` is a number (not a function),
  ffmpeg binary resolved from `node_modules/@ffmpeg-installer`, spawn
  error + exit-code handling, page-side canvas capture must not close
  over Node consts.
- **`render-policy.json` → mode=approved / render=allowed** (user:
  "render the video at 2K and continuously monitor until it finishes").
- **Delivery:** `Animation/output/robot-arm-2k.mp4` — 3437 frames,
  114.56 s, 1440×2560 @30, CRF 17, h264 6.7 Mbps + AAC 192k, 98.5 MB,
  rendered in ~118 min under continuous monitoring (smoke 30-frame run
  validated first). Watch page `projects/robot-arm/watch.html` served on
  the preview port (video element with range-seek + link back to the
  live film page).

## Next

Ship the mp4; the film page stays on the preview port via the watch
page's link. No open defects.
