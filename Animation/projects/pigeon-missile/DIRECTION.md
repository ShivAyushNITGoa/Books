# Project Pigeon — direction notes

Cue transcription (direction only, never spoken). Spoken text lives in script.txt/takes.json exactly.

| Time | Cue |
|---|---|
| Ch1 open | [SHOCKED, PLAYFUL] |
| after "…straight into its target." | [PAUSE] |
| Ch2 | [STORYTELLING] |
| after "…control a missile?" | [BEAT] |
| Ch3 | [FAST, FUNNY] |
| Ch4 | [BUILDING EXCITEMENT] |
| after "…on course." | [PAUSE] |
| Ch5 | [PAUSE] pacing beat before "three" |
| Ch6 | [PLAYFUL] |
| Ch7 | [DRAMATIC] |
| Ch9 | [ENDING, WITTY] |

## Visual direction (narration-driven redesign)

The picture follows the voice-over beat by beat. `story/shots.js` is the shot list: one
entry per narration beat (word times from `audio/words.json`) naming the place, the
subject, and the camera keys. `direction/choreography.js` turns it into one continuous
take; `tests/production.test.mjs` spot-checks that the right beat is on screen at 33
narration times.

**One continuous world** (`world/layout.js` map, metres, +x east, +z south), built from
dimensional geometry with rigged Dario-style cartoon characters (51 people) and pigeons:

- Airfield: runway, hangars, tower, barracks, parked aircraft, flag party, marching squad.
- Launch ramp with the hook missile (technician loads the pigeon), messenger loft.
- Viewing stand + demo table, tracking screen, hungry-pigeon cage; supply convoy road.
- HQ with open south front: electronics room (radar PPI, oscilloscope, tubes), director's
  desk (CANCELLED stamp at 98.05 s), 1944 calendar; radar tower behind.
- Workshop hangar: PROJECT PIGEON banner, Skinner's blueprint table, cutaway nose-cone
  mock-up (three screens, three harnessed pigeons, partitions, pulses to the tail servos),
  engineer's chalkboard briefing with officers and the walking "feathers" pigeon.
- Skinner's laboratory: pitch outside (laughing officers), slide screen, six training
  boxes with employee pigeons, payroll desk paid in seeds.
- Bombing range, bunker with observers, beach, lighthouse, sea with the target ship;
  three bombers and ten off-target craters.
- South of the highway: the modern city (364 buildings rise as the camera flies over at
  ~100–102 s), parking lot with the hero pigeon, museum poster, pay station, kid with seeds.

**Camera grammar (rev 3 direction):** establish → enter → reveal; fast transfer → settle.

- *No parked holds.* Every beat carries one motivated move authored in subject
  space (`orbit` keys: distance, bearing, elevation around the subject): push-ins
  on the line that matters (Skinner, the hero pigeon), slow arcs for parallax
  (laugh trio, loft, payroll), crane reveals ("The design included three" rises
  from one bird to all three, then top-down over the partitions), trucks along
  rows (training boxes, the convoy), and an orbit around the parking-lot pigeon.
- *Composition:* the aim sits slightly below the subject so it reads in the
  upper-middle of the portrait frame, clear of the 2–3 word captions.
- *Transfers look where they are going:* as soon as a beat ends the lens swings
  (rate-limited) onto the NEXT subject and travels toward it, so transfers show
  the destination arriving instead of empty ground or blank walls. `travel`
  shots (out of the lab to the workshop, out of the workshop to the banner, the
  climb from HQ to the city) slerp the view direction between their keys.
- *Doorways and props:* eye-only `via` waypoints thread the lab door, the
  workshop door, around the HQ partition, over the blast wall and the demo
  screen. Side walls, front wall pieces, door leaves and the HQ partition are
  camera no-go slabs in `SOLIDS`, so the tests catch any pass through a wall.
- *Signals:* the pulse is followed from the screens down the main line to the
  tail servo, looking aft along the hull so the line runs up the portrait frame.

Limits (tested): < 4.5°/frame, < 11 m/frame (< 16 m/frame only above 30 m), no
roll, terrain clearance > 0.7 m, never inside a solid, one-way bearing sweep per
settled beat (75°, or the shot's `sweep` for the lot orbit and poster arc).

Captions-only overlay: 2–3 words, no background, active word `#ffd97a`.



## Visual rebuild — Full HD revision

### Production design

- **Native 1080 × 1920, 24 fps**. This is a new geometric render, not an upscale
  of the earlier 720p file. Narration, caption timing, the 1.15× delivery rate,
  and the existing 111-event CC0 foley bed are unchanged.
- The terrain now has 40,000 cells, height/noise-based vertex colours and bounded
  foothills. The old quadratic perimeter rose over two kilometres at the corners,
  blocking the skyline; it now remains below 180 m.
- Focus-following 2048² PCF shadows, a layered-cloud sky with a sun halo, correct
  shader colour conversion, and daylight-to-golden-hour lighting.
- High-resolution deterministic asphalt, concrete and timber textures. The runway,
  target and lot are now **actually located at their authored world coordinates**:
  the previous conforming-plane helpers sampled the correct height but left their
  horizontal geometry at the origin. Regression tests cover both dimensions.
- Airfield: six parked aircraft including a transport; tower, windsock, water tower,
  fuel farm, three barracks, runway threshold/edge markings, 1,144 m of perimeter
  fence and a 64-tree shelter belt. Static dressing is batched into 32 material
  batches; the aircraft and acting rigs remain real 3D geometry.
- Range: raised concentric target layers (no coplanar flicker), craters and dust,
  sandbag revetments, ammunition crates, bomb trolleys and scattered metal.
- Laboratory: glazed window mullions, chimney, gutter/downpipe and rain barrel,
  timber porch, chalk diagram, storage crates, seed bowls and perches. The cages
  are now **open wire frameworks**, replacing the opaque panels which hid birds.
- Hangar: arch trusses, uprights, concrete apron, cutaway ribs, wiring, instrument
  connectors, crates and filing cabinet. The display frame is correctly behind
  the luminous target, not through it. A target reticle is mounted on the screen.
- Desks: papers, typewriter, rotary phone, chair and filing cabinets. Cancellation
  corner has an awning, a staff car, a radio and the stamped crate.
- Launch: braced service gantry, access ladder, blast deflector, hose, trolley and
  sandbag protection. Flight aims are evaluated from the missile path functions.
- Ending: seven lot cars, a sidewalk/curb, joints, hedge, more lamps, small litter
  and four secondary ground birds. The hero remains isolated at its seed patch.
- Eleven cast members. Pigeons rebuilt with smooth bodies, shaped wings, two dark
  wing bars, iridescent neck colours, cere, amber eyes and articulated heads/feet.
  The missile's glass nose and nose joint no longer cover the bird with an opaque
  glowing ball. Explanatory proportions are deliberately exaggerated for clarity.

### Shot design

All times below are narration-clock seconds; divide by 1.15 for the delivered video.

| Beat | Revised staging |
|---|---|
| 0–13.3 | Low three-quarter chase, six metres above the missile, tracking actual flight coordinates. |
| 15–21 | Lower, tighter range coverage, rather than a distant aerial view of grass. |
| 24.8–28.4 | Approach the lab façade and porch from the east. |
| 30.6–45 | One westward lateral move with the middle cage as the training close-up; no reversal along the porch. |
| 49–64.1 | Clear north-flank cutaway rail; screen at left of the device, all three birds and steering conduit readable. |
| 66.2–74.3 | A separate tighter compartment rail; the three birds are substantially larger in frame. |
| 76.1–80.1 | Engineer desk vignette with bird, radio and tools. |
| 82.4–93.6 | Lower companion flight, staying on one side of the missile's sight-line. |
| 95.6–100.4 | Closer cancellation vignette outside the hangar, then a spread re-aim through the transit. |
| 103.2–107 | Establish the populated lot; smaller protected framing volume avoids the old excessive pullback. |
| 108–113.9 | Push toward the seed patch and larger, more detailed hero pigeon. |

The Gaussian rig uses σ = 0.82 s and protected portrait envelopes; no roll keys or
turntable controller. All 2,762 authored poses clear buildings and terrain, and
settled frames keep the protected subject inside caption-safe framing. The office
bearing window starts at 96.4 s, after the inbound travel leg.

### Reproduction and checks

From `Animation/`:

```sh
node --test projects/pigeon-missile/tests/production.test.mjs
node projects/pigeon-missile/tests/browser.mjs
node projects/pigeon-missile/tools/render.mjs --width 1080 \
  --out output/pigeon-missile/pigeon-missile-clean-1080p.mp4
python3 projects/pigeon-missile/tools/finish.py
```

The local headless environment also needs `CHROMIUM_PATH`, `LD_LIBRARY_PATH` and
`FFMPEG_PATH` when those executables are not on the normal system paths. The
renderer's internal HTTP server is loopback-only; public playback is started only
after the export and delivery validation finish.

Validation includes 14 source/camera tests, 30 browser poses, shader/runtime error
checks, intended-subject pixel checks, and **depth-tested object-ID passes** for
the opening flight, the training bird, screen, three compartments and hero pigeon.
The finalizer decodes the entire encoded MP4, checks all 2,402 delivered frames,
1080×1920 / 24 fps / AAC audio, black intervals, regional RGB feature content,
loudness and bitstream-identical video muxing. Visual samples use canvas/raw RGB
pixels rather than an image viewer cache. This does not claim frame-by-frame
human aesthetic review or parity with an external reference film.


## Deeper live-preview revision

This source revision supersedes the interrupted Full HD export; no completed
1080p narrated delivery is claimed for it. The delivery/720p movie is the older
render. The new interactive preview always uses the current source world.

- Orientation is now filtered separately (1.02 s versus 0.82 s for translation),
  and reconstructed with fixed world-up. This removes unintended roll caused by
  averaging quaternions during long re-aims. A new every-frame regression test
  checks the horizontal camera axis. Peak authored orientation step is now
  approximately 2.75° at 24 Hz versus 3.08° in the preceding live revision.
- Direct neighbouring-sample interpolation replaces seven full track-array
  allocations per camera update. Removed the redundant blocking `gl.finish()`
  before the canvas copy. These reduce avoidable main-thread/driver stalls;
  actual playback frame rate still depends on the viewer's GPU and quality.
- The training and engineer rails move closer. Depth-tested training bird area
  rose from roughly 356 to 697 pixels in the 360×640 review space, while retaining
  the target, open cage and seed bowl context.
- 2,987 instanced grass tufts, 320 stones, neutral tiled turf detail, soft foundation
  contact patches, suspended enamel lamps, vent grilles, pressure gauges, copper
  tubing and a laboratory bench with jars, notebook and task lamp.
- Missile wakes are deterministic and follow the actual historical trajectory
  samples. Sunset light direction interpolates continuously instead of switching
  vectors at dusk = 0.5. Close-up shadow coverage narrows smoothly for finer detail.
- Outside the picture, the preview has scene-jump and 540/720/1080 quality controls.
  Resolution changes preserve the current narration time; captions remain the only
  information overlay inside the picture.
- Validation: 14 production tests and 30 browser poses at native 1080×1920, all
  2,762 camera poses, object-ID visibility checks, no shader/runtime errors.


## Electronic guidance sentence — directed replacement

The chapter-eight sentence runs from narration time 94.602354 to 100.462354
(about 82.26–87.36 s in the 1.15× video). The former camera was south/east of
the hangar and could look through its shell toward a desk on the far side.
Its globally filtered eyeline also anticipated the journey to the lot.

- Return flight now starts earlier, while still aloft, and arrives **north of
  the office** before the sentence begins. The electronics and pigeon carrier
  are both visible at 94.6 s. The demo's protected settled window ends at 89.6 s;
  the missile still follows its original trajectory during the return move.
- Eyeline is anchored to the smoothed office camera during the explanation,
  then released over 2.75 s. The outgoing crane rises above the hangar before
  travelling forward, instead of flying through its wall or looking backward.
  Lot establishing coverage now settles at 105.4 s; hero-pigeon timing is unchanged.
- A camera-facing analog cabinet replaces the featureless radio block: two
  animated needles, engraved dial scales, five rotary controls, handles, screws,
  side vents, three glass valves, antenna, tubes and routed leads. The local task
  light illuminates its face. These are explanatory period-style props, not a
  reconstruction of any particular historical guidance circuit.
- The carrier now sits on the desk instead of intersecting it. Open timber slats
  and wire reveal a living pigeon. Its cancellation cross faces the **north**
  camera and animates at 98.45–99.15 s, with "cancelled in 1944", rather than
  appearing early on the hidden back. A plotted technical sheet completes the desk.
- Regression protection: per-frame camera-side, projected electronics-centre and
  hangar ray-intersection tests for the entire spoken sentence; depth-tested ID
  masks at 94.6, 96, 98.2, 99.5 and 100.3 s; stamp timing assertions. At native
  Full HD (masks normalized to 360×640), the electronics unit has 4,600–8,222
  visible pixels, the carrier 2,336–6,721, and the completed cross 858–1,061.
- Latest validation: **15 production tests, 38 Full HD browser poses, all 2,762
  camera poses**, no shader/runtime errors, collision/crop/orbit checks green.
  Review images were sampled as decoded RGB, not through the cached image viewer.
  This changes the interactive source; the old delivery MP4 remains superseded.


## Completed Full HD delivery

- `delivery/pigeon-missile-narrated-1080p.mp4`: 1080×1920, 24 fps,
  2,402 frames, 100.07246 seconds, 91,180,404 bytes.
- SHA-256: `b1b8e2a04266e723c2843687baeda66a868267d4813d65a9b9d9bac63516a22f`.
- Frozen scene/camera source: `4ac0d445850913588f09598529ab0554d86e0e95`.
  Native software render completed in full; no upscaling, missing chapters,
  changed narration, or changed camera timing.
- Selected voice-04 and 111-event CC0 foley mix retained, 1.15× delivery pace;
  measured −16.72 LUFS and −1.3 dBTP. All 47 accelerated captions retained.
- Full 2,402-frame decode passed; no black intervals; mux preserves the
  distribution picture bitstream. Encoded regional checks passed for the
  hook missile (3,055 pixels), teal screen (310), corrected cancellation mark
  (1,397), and hero pigeon (1,320), measured in 360×640 RGB probe space.
- The initial 107,647,280-byte mux exceeded GitHub's 100 MiB Git limit.
  Release creation/upload did not complete, so no release link is claimed.
  The native render master is retained under the ignored local output directory.
  Distribution uses a second high-quality H.264 encode, `preset=slow, crf=18`,
  at the same native dimensions and frame rate. All-frame SSIM against the
  first encoded render master is **0.992949**, compared over 2,402 frames.
  This additional lossy generation is recorded in `delivery/production.json`.
- `delivery/index.html` now plays/downloads this Full HD file. The older 720p
  file is retained for history but is no longer the player source.


## Voice replacement — voice-28 (live preview)

The narration is re-voiced with **voice-28** (user-selected male voice, replacing
voice-04). Script text is unchanged, word for word, from `audio/takes.json`.

- Why fitting is needed: the picture is authored on the voice-04 narration clock.
  That covers the chapter boundaries in `direction/timing.js`, the camera key rows,
  world animations such as the 1944 stamp at 98.45–99.15 s, and the foley events.
- `tools/fit_voice.py` measures each new take's speech span with the same 20 ms
  RMS detector as `prepare_audio.py`. It then time-stretches the span with `atempo`
  so it covers the original take's speech span exactly, at the original lead-in,
  in a take of the original sample count. Factors used, by take:
  01 1.068 · 02 0.984 · 03 0.943 · 04 0.931 · 05 0.988 · 06 1.008 · 07 1.006 ·
  08 0.973 · 09 0.989. The tool refuses anything beyond ±12%.
- `prepare_audio.py` rebuilt `delivery/voiceover.flac` (−16.1 LUFS, −1.5 dBFS peak),
  `narration.json`, `audio/amplitude.json` and `delivery/captions.srt`.
  - Chapter starts and ends are identical, and speech start/end are within one 20 ms bin.
  - DURATION is still 115.0833 s (2,762 frames).
  - The 47 captions now follow the new voice's phrasing (shifts up to ±0.5 s).
  - Cue words stay on their picture beats: "cancelled in 1944" −0.04 s,
    "three" −0.08 s, "Project Pigeon" 0.00 s, "seeds" 0.00 s.
- The original voice-04 takes are kept in `audio/voice-04/` for A/B comparison and
  re-fitting. The raw voice-28 TTS takes are in the ignored
  `output/pigeon-missile/voice-28-raw/`.
- Validation: 15/15 production tests. In headless Chromium, the live preview loads
  and plays the new track at 1.15× with no errors.
- **Not re-rendered.** `delivery/pigeon-missile-narrated-1080p.mp4`, its 720p
  sibling and `delivery/production.json` still describe the voice-04 delivery.
  Its captions are burned in with voice-04 timing, so a voice-28 video needs a
  new render plus `finish.py`.


## Captions — 2–3 words, no background

Requested: "keep only 2-3 words in caption at a time without background."

- **Word timing:** `tools/align_words.py` force-aligns the exact script words of each
  voice-28 take. It uses PocketSphinx with the en-us model and CMU dictionary, adds
  "pecked"/"pecks" and "1944" → "nineteen forty four", and runs on `.venv`. The
  result is `audio/words.json`. All 309 words are aligned, and every gap over
  0.15 s falls on punctuation.
- **Grouping:** `prepare_audio.py` builds cues by dynamic programming. Every cue
  is 2 or 3 words (117 cues: 75 × 3, 42 × 2).
  - Breaks are preferred at sentence ends, commas and measured pauses.
  - A cue rarely ends on an article or possessive, and never after an initial
    ("B. F. Skinner").
  - Pairs that read as one unit stay together (World War Two, nose cone,
    Project Pigeon, parking lot…).
- **Timing:** a cue starts at most 0.04 s before its first word. A short cue then
  borrows display time from its neighbours: up to 0.3 s early, never before the
  previous cue's last word ends, and never late for its own first word. The
  shortest cue is 0.38 narration-s (≈ 8 frames at 1.15×). Each cue stores its
  aligned `words`, and the SRT sidecar is regenerated.
- **Drawing (`ui/overlay.js`):** the gradient band is gone. Each cue is one line
  of 56 px Caption-Heavy (it shrinks only if a cue is wider than 640 px), with a
  dark outline (0.2 × size) and a soft shadow. The active word is the last
  aligned word that has started, tinted `#ffd97a`.
- **Tests:** each cue is 2–3 words, at least 0.35 s long, with ordered words
  inside it; the overlay has no band. 15/15 pass. Live frames were checked over
  sky, grass, asphalt, hangar and dusk-lot backgrounds.
- As before, this changes the live source only. The delivered MP4 still has
  burned-in voice-04 captions.

## Rev 4 — detailed guidance opening, camera fixes, SFX, 2K-ready (not rendered)

**Opening guidance (0–13 s), "best of both" as the user asked.** The ramp staging stays, and the guidance is now
historically shaped and causal:
- **Three pigeons** sit in three compartments under the nose canopy (low partitions; the centre bird is
  `hook-missile-pigeon`, with `-l`/`-r` either side). Each bird has its **own screen** fed by its own nose lens.
  The screens show the sea, the target ship and a null crosshair.
- **The ship's image is real geometry.** `story/paths.js hookGuidance(t)` gives the target bearing off the nose,
  relative to the planned glide. The ship sprite on every screen is offset by that error (lens half-field
  0.21 rad) and grows as the range closes.
- **The pecks steer.** Pecks land on the ship image (a yellow strike ring shows each one). Peck rate rises with
  the error, using the integrated `hookPeckPhase`, so the strokes never jump. The elevators and rudders deflect
  from the pecked error. Pneumatic pickup tubes run from each screen to a combiner block and down the main line
  to the tail.
- **Gusts the birds correct** (`HOOK_GUSTS`):
  - At about 8 s a cross-wind pushes the bomb 22 m right. The ship drifts about 11° off the crosshair and is
    pecked back.
  - At about 10.5 s an updraft (+6 m) and a swing left. The birds pull it back down onto the ship (the
    close-up).
- **Booster:** it burns from 6.83 s and is **jettisoned at 8.83 s**. It tumbles away and the smoke stops, so the
  guided phase is an **unpowered glide**, like Skinner's Pelican glide bomb.
- **Close-up (10.1–10.9 s):** the camera moved aft and above the birds, so all three birds face their screens
  in the frame.

**Camera weak spots fixed:**
- **42 s:** the employees truck rises to 4.95 m as it passes Skinner, so he stays low in the foreground instead
  of crossing the lens.
- **42.6–43.5 s:** the turn to the payroll sweeps a newly dressed back wall instead of blank plaster. The wall
  now holds Skinner's cumulative recorders inking peck counts, binders, a PECKS-PER-MINUTE chart and the seed
  store. The payroll arc starts at bearing −52.
- **89 s and 92 s:** turns between the screen, the stand and the crate now cross the demonstration's support
  crew instead of empty grass: a Signal Corps newsreel camera and operator, the field radio table with its
  operator and cable to the screen, a TRACKING TEST easel, and the radio jeep.
- **97.5 s:** the HQ partition is now a waist-high counter wall with glazing above. Electronics → cancel is a
  dollhouse truck along the open front, 4 m outside, so only the front post wipes past.

**SFX.** Picture-locked procedural sound design at controlled volume:
- `tools/sfx-cues.mjs` reads the picture clocks (paths, peck waves, stamp, convoy) into `audio/sfx-cues.json`.
- `tools/add_sfx.py` (numpy, seed 28) builds 48 events and 15 beds. Each event is levelled re speech RMS,
  peak-capped at −6 dB re the speech peak, and beds are ducked under speech. Every event sits at least 16 dB
  under the voice; the effects bus averages −27 dB re speech while the narrator talks.
- Outputs: `audio/sfx.flac` (bus), `audio/sfx.json` (manifest) and `delivery/mix.flac` (VO + SFX). The live
  player and `finish.py` use `mix.flac`.
- The old foley (`audio/foley.*`, `tools/mix_foley.py`) was timed to the pre-redesign cut and has been removed.

**2K readiness — do NOT render until the user says so.** `render-policy.json` is `preview-only`, and
`tools/render.mjs` refuses a full video export in that mode. Stills and review frames still work; native
1440×2560 stills were verified. When authorized:
1. Set `render-policy.json` → `"mode": "authorized-full-2k"`.
2. `CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/lib node projects/pigeon-missile/tools/render.mjs --width 1440 --out output/pigeon-missile/pigeon-missile-clean-2k.mp4`
   (2402 frames at 24 fps, writes `.camera.json`, `.audit.json` and `.srt`).
3. `CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/lib node projects/pigeon-missile/tests/browser.mjs`.
4. `.venv/bin/python projects/pigeon-missile/tools/finish.py --width 1440` → `output/pigeon-missile/pigeon-missile-2k.mp4`
   plus `.json` (mix.flac, atempo 1.15, loudnorm −16 LUFS).
5. Set the policy back to `preview-only`.

## Rev 5 — voice at its original speed

User: "use VO at its original speed and adjust all other things accordingly."

**Voice.** All nine raw voice-28 takes play unstretched at 1.0×. The per-take
atempo fit (0.93–1.07, `tools/fit_voice.py`) and the whole-programme 1.15× speed-up
are gone. `tools/natural_voice.py` lays each raw take's speech span on a new
**video clock** and keeps the authored lead-in, the pauses between takes and the
tail. Output: `delivery/voiceover-natural.flac` (48 kHz, loudnorm I −16).
**Video length: 113.167 s = 2716 frames at 24 fps** (was 100.07 s / 2402 frames).

**Picture follows the voice through a time map, not a re-author.** The scenes,
camera keys, peck clocks and captions stay on the authored narration clock
(115.083 s, `narration.json`). `audio/timewarp.json` / `timewarp.js` hold a
piecewise-linear map from video time T to authored time A:
- inside a take, the map is the exact inverse of that take's old stretch, so
  every word lands on the beat it was directed to;
- between takes and in the tail it is 1:1.
`speed.js` exposes `toNarration(T)` / `toVideoTime(A)`. `SPEED` = 1.0 is the audio
playback rate only.

| Take | Video s | Authored s | Picture rate |
|---|---|---|---|
| 01 | 0.49–13.67 | 0.49–12.83 | 0.936 |
| 02 | 14.28–28.70 | 13.44–28.10 | 1.017 |
| 03 | 29.25–44.83 | 28.65–45.17 | 1.060 |
| 04 | 45.45–62.73 | 45.79–64.35 | 1.074 |
| 05 | 63.21–72.69 | 64.83–74.43 | 1.013 |
| 06 | 73.31–78.43 | 75.05–80.13 | 0.992 |
| 07 | 79.00–92.36 | 80.70–93.98 | 0.994 |
| 08 | 92.96–98.70 | 94.58–100.48 | 1.028 |
| 09 | 99.28–112.00 | 101.06–113.92 | 1.011 |

The picture never changes speed by more than 7.4 % (take 04), and only between
takes, where there is no speech.

**Wired through:**
- **Live player (`film.js`):** audio at `playbackRate` 1. Each frame renders
  `stateAt(toNarration(audio.currentTime))`. The seek bar and clock run in video
  time (max 113.17). The scene menu and the `?t=` URL parameter stay in authored time.
- **Renderer (`tools/render.mjs`):** frames = round((toVideoTime(end) − toVideoTime(start)) × fps).
  Frame f captures `toNarration(v0 + f/fps)`; burned-in caption cues are mapped
  through `toVideoTime`. `--still T` and `--review` are unchanged (authored time).
- **Finisher (`tools/finish.py`):** no atempo. Duration, frame count and the trace
  continuity check come from `timewarp.json`; the manifest records the per-take map.
- **SFX (`tools/add_sfx.py`):** cue times (authored, from `sfx-cues.mjs`) are mapped
  to video time. Bed windows and gust swells are evaluated on the authored time
  of each audio sample. Level reference and ducking use `voiceover-natural.flac`.
  The rebuilt `delivery/mix.flac` is 113.17 s: 48 events, 15 beds, effects −27.2 dB
  re speech.
- **`delivery/captions.srt`** is in video time; `prepare_audio.py` now writes it
  through the map too.
- **`render-policy.json`:** speed 1.0, frames 2716. Still `preview-only`.

**Sync check:** the speech onsets and offsets measured in `voiceover-natural.flac`
match the map's take boundaries to within ±0.07 s (detector threshold), and 113
of 117 caption cues start on detected speech within 250 ms.

**2K runbook (unchanged, only after the user approves):** set the policy to
`authorized-full-2k` → `render.mjs --width 1440 --out output/pigeon-missile/pigeon-missile-clean-2k.mp4`
→ `browser.mjs` → `finish.py --width 1440` → reset the policy to `preview-only`.

## Rev 6 — pecks hit the target on the display

User: "make sure pigeons point to target by hitting display as required."

Before this rev a peck was a fixed head-bob. It ignored where the target image
was, and in several setups the beak could not reach the screen at all (the
mock-up birds stood about 0.5 m away).

**Aimed peck (`world/pigeon.js`, `update(t, {peck, aim})`):**
- **Between strikes:** the beak points straight at the target.
- **At the strike (peck = 1):** the beak tip lands exactly on it.
- **Lean:** a small solver leans the body forward (or rears it up) so the neck
  stretch stays smallest.
- **Neck:** a neck segment keeps the head connected.
- **`aimPoint(obj, local, standoff)`** gives the world contact point on a display
  element, 2–3 mm off its surface.

**Where it is used:**

| Scene | Target | Layout change |
|---|---|---|
| Hook glide bomb (3–12.4 s, close-up 10.1–10.9) | each bird's ship image; yellow hit ring on contact | screens moved to one neck-length: sx 2.13→1.96, 1.92→1.76 |
| Lab training boxes (30–46) | the ship (hero: ship photo on the choice card); reward flash sits on the contact point | cards lowered to head height (benchY+0.32), birds 13 cm forward, reward lamp above the card |
| Guidance mock-up (51–76) | ship on each screen; the peck mark now sits on the ship (no lag) | birds moved from x 0.42 to 0.80 on taller perch blocks (head level with the screen) |
| Demo simulator (84.9–94) | ship on the sim screen; big-screen crosshair pulses with the same strikes | screen at head height, bird 11 cm forward, ship travel halved |
| City pay kiosk (110.8–112.6) | the ◎ PAY button | pigeon stands at the button, ledge deepened |

The hopper-eating, seed and ground pecks are not displays and stay unaimed.

**Check (`tests/peck-contact.mjs`):** every frame of every peck window is checked.
- **Strike error:** at most 0.05 mm (beak tip to image).
- **Rest aim:** the beak points at the target to within 0.0001°.
- **Neck stretch:** at most 2.4 cm.

Run from `Animation/`:
`CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/lib node projects/pigeon-missile/tests/peck-contact.mjs`

## 2K render — delivered (rev 6)

User: "now render this video at 2K and continuously monitor until it finished,
then open rendered video in preview."

**Render**
- `render-policy.json` was set to `authorized-full-2k` for this render and
  re-locked to `preview-only` afterwards. The delivery is recorded under
  `delivered`.
- `render.mjs --width 1440` rendered 2716 native 1440×2560 frames under
  headless SwiftShader. It took 2 h 25 min (about 3.2 s per frame) after the
  camera audit passed.
- ffmpeg isn't on PATH in the sandbox. `FFMPEG_PATH` is set to the
  imageio-ffmpeg binary.

**Finish** (`finish.py --width 1440`)
- Muxed with `delivery/mix.flac` (voice at original speed + SFX).
- Checks passed: frame count 2716, camera trace continuous through the time
  map, full-file decode, 0 black intervals, picture unchanged by the mux,
  voice levels within bounds.
- **Stale probes replaced.** Three encoded-feature probes were still
  positioned for an earlier composition. The picture was not changed; only
  the probes were moved to where the features now are:
  - hook missile: the old 6 s probe pointed at what is now the messenger
    loft beat; now 8 s (7285 px);
  - pecked screen at 58 s: 9475 px vs 0 px for the same box at 6 s;
  - CANCELLED stamp on the desk at 99.5 s: 335 px.

**Output**
- `output/pigeon-missile/pigeon-missile-2k.mp4` (git-ignored): 113.167 s,
  H.264 + AAC 48 kHz, 126,462,574 bytes, sha256 `428be659…62e1`.
- Contact sheet: `output/pigeon-missile/final-contact-sheet.jpg`, reviewed.
- Watch page: `output/pigeon-missile/watch.html`.
