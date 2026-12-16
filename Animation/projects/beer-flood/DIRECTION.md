# beer-flood — direction

Pass-1 (2026-11-25). New short vertical video from the user's brief: 7-scene
London Beer Flood 1814 narration, **same voice as the previous videos**
(`voice-16`), sound design built to the narration + visuals, VO sped to
**1.1×**, fast-paced visuals, circular channel logo (`logo-circle.png`,
AnimationJsx ending), 3D, playful/funny/joking — but disaster/death scenes stay
respectful ("not like a comedy cartoon that trivializes the victims").
**Render gate: preview-only until the user says render** (`render-policy.json`).
Open preview instead.

## Delivery

- 1440×2560 @ 30 fps, DURATION **90.26 s** (VO 86.664 s + 3.6 s tail), 2708 frames.
- VO pipeline: 3× `generate_speech(voice-16)` (95.35 s) → concat → `atempo=1.1`
  → `delivery/voiceover.wav` (86.664 s). `tools/align.py` (pocketsphinx) →
  `narration.json`: **98 word-true cues**, 253 words, problems [].
- Audio mix: `tools/build_sfx.py` → `delivery/mix.m4a` (loudnorm I=-14):
  bed ×0.40, events ×0.30, duck ×0.30, VO ×1.0, **53 events**.
- End card at 86.66: navy, "BUILT FROM SCRATCH.", **circular AnimationJsx logo**
  (`assets/logo-circle.png`), "This is AnimationJsx!".

## Structure (`direction/timing.js`)

22 scenes, cut map: street 0 · wave 3.0 · dream 5.9 · nightmare 8.5 ·
brewery 12.75 · vats 16.76 · business 21.13 · struck 24.48 · hoop 26.98 ·
leak 29.68 · burst 31.64 · chain 36.05 · flood 39.5 · door 44.3 · hood 49.13 ·
party 56.05 · serious 59.62 · aftermath 65.37 · headline 70.62 · strange 74.29 ·
callback 78.14 · seconds 84.0 (end 90.26). Every cut is a wipe (WIPES).
CHAPTERS: THE IMPOSSIBLE OPENING / THE GIANT BREWERY / THE FAILURE /
THE BEER WAVE / THE NEIGHBOURHOOD / A DEADLY DISASTER / THE LEGACY / OUTRO.

POPS (`direction/shots.js`): 1814! 8.9 · IMPORTANT BUSINESS! 21.9 · SNAP! 28.7 ·
CHAIN REACTION! 36.4 · TSUNAMI! 47.6 · UNBELIEVABLE! 56.6 ·
NOBODY ORDERED SECONDS! 85.7.

## Tone plan (playful vs respectful)

Comedy lives in: the teacup man + the foam-eyed wave creature, dream
"beer volcano", party-in-the-flood irony, sneaky barrel with a face, cartoon
SNAP/Sting pops. Scenes 16–17 (serious + aftermath) drop the comedy: sombre
music section (59.62–78.14), blue-grey light (hemi 0.45 / sun 0.42), quiet
boom + work sounds only. No jokes over the death toll.

## World (`world/art.js`, `world/world.js`)

`createWorld()` → `{scene, root, update, vis, stats, stateDump}`. All animation
pure f(t) (scrub-safe). Sets at origins 0/100/200/300/400: **street** (Victorian
rows, pub door + teacup man, wave, flood), **dream** (beer volcano, sleeping
owner), **brewery** (arch sign, vat hall with sight glasses, business barrel,
hoop snap → leak → burst → chain reaction), **news** (spinning front page +
gas-lamp key light at 18), **strange** (stacked barrels + suspicious face
barrel + lamp). 503 meshes, 276 textures. Light presets per scene; `dark`
preset for headline/strange, sombre for serious/aftermath.

`direction/choreography.js`: CAM fovY 44 (portrait), 22 camera KEYS, smoothstep
stateAt, 41 PROBES, `auditCamera` — every probe inside |ndc| ≤ 0.96 at all times.

## Sound design (user spec → events)

- Opening: street ambience + distant horse hooves + deep rumble (8.5).
- Brewery: wood creaks (17.2/18.9/21.5/24.9/26.3), bubbling (17.0/22.1),
  metallic tension riser (27.0→28.65).
- Hoop breaks: **sharp metallic snap (28.6) + massive wooden crack (28.64)**,
  debris, small-leak trickle (29.7).
- Flood: vat burst crack (31.64), rushing liquid (31.64 + 39.5), splashes,
  chain-reaction crashes (36.45/37.65), door tsunami hit (47.15).
- Aftermath: quiet sombre boom (60.4), cart creak, bucket thunks; music turns
  quiet + serious (bed section 59.62–78.14).
- Ending: comedic sting on "Nobody ordered seconds!" (85.75: slide whistle +
  ba-dum + sparkle), logo boing (86.85).
- Music bed: 138 BPM marimba sections (curious → tense → driving → sombre →
  playful return → silence under the punchline → endcard resolve).

## Gates (pass-1)

- `node --test projects/beer-flood/tests/production.test.mjs` → **6/6**.
- `node projects/beer-flood/tests/browser.mjs` → **ok:true** (errors 0,
  camera audit fails 0, caption issues 0, scrub mismatch 0, bright min 0.142,
  blown max 0.006, pops/endcard probes pass, 503 meshes / 276 textures).
- `node projects/beer-flood/tools/scan.mjs` → 52 frames, then
  `Animations/.venv/bin/python3 tools/verify_scan.py` → **ok:true, problems []**
  (caption ink, wipe flatness, newspaper pixels, sombre darker than party,
  endcard gold + logo, boundary cuts).
- Preview: `node -e "import('./tools/server.mjs').then(m => m.serve({port:3497, entry:'/projects/beer-flood/index.html'}))"` from `Animation/`.

## Known notes

- `render-policy.json` = preview-only; do NOT render until the user says so.
- The street wave reads as a foam-eyed creature (playful hook) — matches the
  "strange brown wave" line; keep.
- Newspaper scales 0.5→0.82 (full masthead stays in frame); news key light is
  physical-units intensity 18 (three r155+ candela).

---

# Pass-2 — deep redesign (2026-11-25)

User brief: *the beer flood is not looking good across the video — deeply
redesign it; add more scenes and shots, faster pacing, more detail per
scene/shot.*

## Pacing: 45 scenes, word-driven cuts

- Scene count **22 → 45** (avg ~1.9 s/scene, cuts land on narration
  word boundaries from `narration.json`). `direction/timing.js` holds the
  new `T` map (street 0 · doorman 1.7 · waveFar 3.01 · waveRush 4.55 ·
  dream 5.88 · volcano 7.3 · nightmare 8.47 · year1814 10.6 · brewery 12.75 ·
  brewSign 15.07 · vatHall 16.76 · vatGauge 18.85 · business 21.13 ·
  ledger 22.9 · struck 24.48 · hoopClose 26.98 · snap 28.5 · leak 30.2 ·
  burst 31.64 · smash 34.25 · chain 36.05 · cascade 37.7 · flood 39.5 ·
  floodRush 41.6 · door 44.3 · tsunami 47.14 · hood 49.13 · damage 52.0 ·
  surprise 54.03 · party 56.05 · notParty 57.87 · serious 59.62 ·
  toll 61.93 · destruction 63.6 · crews 65.37 · mud 67.5 · press 70.62 ·
  headline 71.9 · strange 74.29 · mapGB 76.4 · callback 78.14 ·
  pubSign 80.3 · plaque 82.12 · teacup2 84.0 · seconds 85.4 · end 90.264).
- `WIPES = SCENE_STARTS.slice(1, -1)` — every cut is a 0.36 s colour swipe.
- 8 chapters unchanged in name; chapter anchors re-fit to the new map.
- **14 pops** on word beats (`direction/shots.js`): A WAVE?! 3.1 · DREAM JOB!
  6.0 · 1814! 10.75 · IMPORTANT BUSINESS! 21.9 · SIGN HERE! 23.2 · SNAP! 29.0 ·
  SPLASH ZONE! 30.7 · BURST! 31.8 · CHAIN REACTION! 36.4 · TSUNAMI! 47.55 ·
  UNBELIEVABLE! 56.6 · NOT A PARTY! 58.1 · FRONT PAGE! 72.2 ·
  NOBODY ORDERED SECONDS! 85.7. None in the serious/toll/destruction runs.

## Depth pass — new world detail (`world/art.js`, `world/world.js`)

- New textures (26 exports): `posterTex`, `yearTex`, `pubSignTex`,
  `plaqueTex`, `mapTex`, `gaugeTex`, `radialTex`, `awningTex`.
- New set dressing/props: doorman + swinging pub sign, wave-far/wave-rush
  geometry, year-1814 calendar flip, MEUX brew sign, vat hall + sight-glass
  gauge (PSI needle + bubbles), ledger + stamp, hoop-close/snap hero rig
  (snap at **28.95**), smash/cascade props, floodRush spray, tsunami crest,
  resident faces (worried/sideEye), party hats (visible only in party scene),
  bucket brigade, mud run, printing press (wheel + rollers + fly-papers),
  LONDON CHRONICLE front page, engraved GB map + pin, DROWNED RAT pub sign,
  1814 memorial plaque, teacup callback (raise at 84.0), seconds scene.
- Ambient life animates every frame (pure f(t), scrub-safe): smoke, birds,
  laundry, stall steam, lamp glow, candle flames (memorial only), walkers
  (street scenes only), float debris (flood scenes only), gauge needle,
  furnace flicker, pulley sway, clock hands, map pin, quill, press cycle.
- `stateDump` keys: + walk, sig, cal, press, gauge; vis flags: + _walkers,
  _press, _candles, _float, _hat (all unconditionally assigned per update).

## Sound design pass-2 (`tools/build_sfx.py`, 67 events)

- Hoop beat retimed to the word: tension 27.0 (1.95 s) → **metal snap 28.95**
  → wood crack 29.0 → debris 29.3/29.6 → trickle 30.3.
- New inserts: calendar flip 10.75 · sign creak 15.4 · gauge bubbles 19.2 ·
  stamp 23.4 · rush splash 42.2 · umbrella pop 54.4 · bucket 68.2 ·
  press clanks 70.8/71.5 · paper rustle 72.1 · headline ding 72.7 ·
  map rustle 76.7 · pub-sign creak 80.6 · plaque tap 82.4.
- Bed sections follow the new chapter anchors; sting 85.75, endcard 86.66.
- Mix: duck + loudnorm (I=-14) → `delivery/mix.m4a` 90.86 s, 67 events.

## Gates (pass-2)

- `tests/production.test.mjs` → **6/6** (thresholds raised: scenes ≥40,
  probes ≥60, pops ≥10).
- `tests/browser.mjs` → **ok:true** (0 errors, 0 audit fails, 0 caption
  issues, 0 scrub mismatches, 16/16 vis checks, bright min 0.16, blown max
  0.006, 795 meshes / 406 textures). Scrub fix: walker position + press
  wheel computed unconditionally so state never goes stale when hidden.
- `tools/scan.mjs` → 98 frames; `tools/verify_scan.py` → **ok:true,
  problems []** (verify WIPES synced to the real cut map; endcard check uses
  the last frame so the fade-in doesn't read as missing gold).
- Preview :3497 kept alive; render-policy still preview-only.

---

# Pass-3 — frame-by-frame QA + 2K render (2026-11-25)

User order: *"deeply analyze the whole video frame by frame and fix errors and
bugs. then render the video at 2K and continuously monitor until it finishes.
then open rendered video in preview port."*

## Frame-by-frame analysis (`tools/frameqa.mjs`)

- Walks **every one of the 2708 frames** headless: camera audit per frame,
  luminance (near-black / blown-out), frozen-frame canvas diff, overlay state
  vs expectation (wipe windows, pop windows, caption presence, endcard gate)
  on every frame, caption band ink at all 98 caption midpoints, scene coverage.
- Renders into a half-res FBO (720×1280, sRGB) — screen readback stalls
  ~2.3 s/frame in headless swiftshader; FBO path runs at ~0.5 s/frame.
  (Also measured: rAF in headless ticks at ~2.2 s — never await rAF for
  capture; `setT` renders synchronously.)
- **Result: 0 real defects.** All camera/brightness/frozen/wipe/ink checks
  green. The 9 flags were expectation artifacts: 1 ms caption-chunk boundaries
  (end 7.833 / next 7.834) and the endcard legitimately suppressing the
  punchline pop's fade tail after 86.66 — QA expectations patched.
- Visual spot-check of the 6 scene mids the 98-frame scan never sampled.

## Fix found + applied

- **Press scene read as near-black**: `newsLight` (intensity 18) sits ~3 m
  from the press toward the paper stack, leaving the machinery unreadable.
  Added `pressLight` (0xffe3bb, intensity 9, dist 14) at (304.4, 3.5, 2.3),
  on during NEWS_SCENES {press, headline} — machinery readable, night mood
  kept, newspaper still ≥200 paper pixels.

## Gates after the fix (all green)

- production **6/6** (render-policy test updated: user explicitly ordered the
  render → mode=approved, render=allowed, reason cites the order).
- browser **ok:true** (0 errors, 0 audit, 0 caption, 0 scrub, 16/16 vis).
- scan 98 frames + verify **ok:true problems []**.

## 2K render

- `render-policy.json` → approved/allowed (explicit user order).
- `tools/render2k.mjs` (war-bonds/robot-arm recipe + START/END/SHARD support):
  headless capture of film+overlay canvases → JPEG pipe → libx264 crf 17
  preset slow + AAC 192k from delivery/mix.m4a.
- Measured: full-res capture ≈ 4–5.5 s/frame fill-bound (GPU process 188% on
  2 cores); two parallel workers contend and run SLOWER (>12 s/frame each) —
  single worker used. Smoke (30 frames) validated the pipeline first.
- **Full render: 2708/2708 frames, exit 0, 13 610 s (3.8 h)** →
  `Animation/output/beer-flood-2k.mp4` — 1440×2560, 30 fps, 90.28 s,
  h264 CRF 17, AAC 192k, 60.2 MB. ffprobe + extracted-frame sweep
  (t = 5/20/35/47.6/60/71.26/78/84 + endcard) verified against live setT.
- Delivered on the preview port: `projects/beer-flood/play.html` serves the
  mp4 (Range-enabled, video/mp4) at :3497 alongside the interactive preview.
