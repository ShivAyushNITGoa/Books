# DIRECTION log — project `war-bonds`

## Pass 1 — request (new short vertical video)
"new short vertical video, use same voice for VO and build sound design
according to narration and visuals, dont render until i say, open preview.
make it fast paced visuals video and speed up to 1.1x of original generated
VO. use attached channel logo (circular part only) when required. you may use
2.5D animations to explain. make it playful, funny, joking and engaging by
visuals according to narration."

- Script: "How American Kids Helped Finance a World War!" (WWII War Bonds /
  War Savings Stamps, kid perspective, 1943 → Truman 1945, ends
  "This is AnimationJsx!"). On-screen title line is NOT spoken.
- VO: reuse the petrol-nozzle voice **voice-16**, generated fresh for this
  script, then **sped to 1.1×** (atempo=1.1) — final delivery audio is the
  sped take; all timings/sound design align to the sped timeline.
- Logo: attached circular badge (assets/logo-circle.png, circle masked) used
  where required (outro "This is AnimationJsx!" + end card).
- Style: playful, funny, fast-paced **2.5D cut-out** motion graphics in the
  channel palette (navy/gold/red/cream), kinetic type, bouncy squash-stretch,
  parallax layers.
- Sound design: SFX events + bed built to the narration and visuals (numpy
  synthesis, petrol build_sfx approach), mixed under the sped VO.
- **Render gate: preview-only until explicit user approval.**

## Pass-1 (2026-11-25) — first playable cut (preview-only, RENDER GATE HELD)

**Scope (user):** fast-paced playful/funny vertical short, 2.5D animation, same VO voice,
sound design fitted to narration + visuals, VO sped 1.1×, circular channel logo where
required (outro), preview opened, **no render until explicit approval**.

**Delivery chain**
- VO: voice-16, 3 chunks → concat + atempo=1.1 → `delivery/voiceover.wav` **111.51 s** (sha feabf775…).
- `narration.json`: 302 words → **76 caption cues** (≤4 words, ≥0.34 s, non-overlapping), 3345 frames @30.
- Film duration **115.11 s** (VO + 3.6 s end-card tail), 3453 frames.

**Picture (13 hard-cut scenes, narration-anchored)**
0 kid/cold-open (0) · 1 war bill (13.1) · 2 war bonds IOU (25.3) · 3 $25 problem (31.0) ·
4 stamps (41.0) · 5 challenge/bicycle (52.5) · 6 schools (61.4) · 7 90,000 jeeps (69.7) ·
8 Truman report (82.1) · 9 millions (95.4) · 10 quarter-vs-candy showdown (101.3) ·
11 chapter book (104.5) · 12 logo outro (110.45). Colour-swipe wipe on every cut.
- 2.5D rig: ortho camera pan/zoom/roll keys (28 rows, smoothstep), 4 parallax layers
  (0.15/0.55/1.0/1.3), canvas cut-out art (`world/art.js`), kinetic label/pop sprites.
- POPS: WAIT… WHAT?! · CANDY?! · JUST 25¢! · GETS CRAZY · 90,000 JEEPS! · HUGE! · 25¢ > CANDY.

**Sound (tools/build_sfx.py)**
- **94 events** (coins, stamp thuds ×8, jar coins ×7, honks, punch, gong, odometer ticks ×14,
  riser→punch stop-time at the showdown, logo pop…) placed on the visual beats from BEATS.
- Music bed: 138 BPM playful loop, 13 sections mapped to scenes (march→quirky→bouncy→drive→
  grand→stop-time→resolve), marimba+bass+hats+kick, VO sidechain duck 0.62.
- `delivery/mix.m4a`: **−15.0 LUFS / −1.8 dBTP** (ebur128), `delivery/sfx-cues.json` logged.

**Gates (all green)**
- production tests **8/8** (VO sha/speed, caption contract, beats, pops, stateAt purity,
  camera keys, chapters, render-policy preview-only).
- browser boot **PASS**: 0 console errors, auditCamera ok, maxMeshes 12, probes
  bright>0.05 & blown<0.05 at 17 times.
- framescan **58 PNGs**: max blown **0.017**, min bright **0.702**, no mid-scene flashes
  (all Δ>60 land on cut boundaries); jeeps scene lifted mean 46→118 (sky+road+bigger jeeps).
- ASCII composition checks: subjects centered, captions/pops/rail present.

**Open for pass-2:** richer per-scene micro-gags if user wants, tighter music variation,
logo bug watermark option. **Render stays forbidden until the user says otherwise.**
