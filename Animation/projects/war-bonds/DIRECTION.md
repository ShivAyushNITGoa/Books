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

## Pass-2 (2026-11-25) — user review round: captions, scene count, visuals, sound

**User asked:** (1) better visuals everywhere, (2) 3–4 word captions with the spoken
word highlighted, (3) more scenes matching the narration, (4) better sound design.

**Captions** — rebuilt `narration.json` on a fresh VAD pass (52 segments / 98.5 s speech):
word times now sit inside real speech bursts, grouped into strict **3–4 word cues**
(77 cues: 71×4 + 6×3; zero 2-word cues). Overlay karaoke rewritten: active word =
gold + 1.1× pop, already-spoken = cream, upcoming = 62 % cream, ink stroke throughout.

**Scenes** — 13 → **29 hard cuts**, one per narration beat:
kid · teacher · what · candy · warbill · fleet · bonds · iou · $25 · piggy ·
stamps · fill · challenge · bicycle · actualwar · schools · pennies · crazy(1s) ·
90k · parade · cards · bigger · report · odometer · notwar · huge · showdown ·
chapter · outro. Timing/shots/choreography rewritten (29 CHAPTERS, 33 camera keys).
Every cut keeps the colour-swipe wipe (cream/gold/pink cycle).

**Visual polish** — gradient skies + sprinkle patterns (`bgCanvasGrad`), cream clouds,
doodle stars, bunting, spirit cup, ground shadows under characters, breathing/idle
motion, deterministic twinkling sparkle fields per scene, per-scene micro-gags
(fly-in stamps with landing counter, odometer roll, card flip, high-five lean,
candy uppercut). Whites tamed (clouds/dream/karaoke → cream) after pixel QA.

**Sound v2** — 179 events (was 94): scene-cut whooshes on all 28 cuts (alternating
up/down), woodblock+xylo accents on every word pop, foley per gag (swish/zip/slide
whistle/register cha/typewriter-ish ticks/crowd yay/choir/fanfare), engine bed under
the parade. Music bed now **style-aware** per section: intro xylo → march snare
rolls → quirky offbeat comps → bouncy → party → four-on-the-floor drive →
brass fanfare (Truman) → stop-time (showdown) → warm outro, with tom fills every
4 bars. Delivery `mix.m4a` re-loudnormed: **−15.5 LUFS / −1.7 dBTP**.

**Gates (green)** — production **8/8**; browser **PASS** (0 errors, 29 scenes,
audit ok, probes clean); framescan **58**: max blown **0.029**, min bright **0.552**,
min color 22.7, every Δ>60 lands on a cut boundary (no mid-scene flashes).

**Render still FORBIDDEN until the user says otherwise.** Preview :3491 serves the
new cut live (no-store headers).

## Pass-3 (2026-11-25) — captions to 2-3 words + sound-design volume balance

**User:** (1) 2-3 words per caption with the spoken word highlighted, (2) adjust the
sound-design volume.

**Captions** — regrouped `narration.json` from 3-4 → **strict 2-3 words**
(105 cues: 92×3 + 13×2, VAD word times preserved, no overlaps, all inside the VO).
Karaoke unchanged: active word gold + 1.1× pop, spoken cream, upcoming dimmed.
Tests tightened: production asserts 2-3 words & ≥90 cues; browser probe asserts
2-3 items with a valid active index at 15 timestamps.

**Sound volume** — sound design brought forward in the mix: bed ×1.25, events ×1.45,
VO duck depth 0.62 → **0.42** (music/SFX stay present under narration instead of
being buried). Delivery chain hardened after true-peak chasing:
`build_sfx` → python gain-to-target → **4× oversampled tanh ceiling −4 dBFS** →
linear trim to wav TP −2.5 → encode `lowpass 16.5k + volume +0.8 dB + AAC 256k`
(the lowpass removed the HF that made AAC overshoot +1.4 dBTP).
**Final `mix.m4a`: −15.6 LUFS / −1.6 dBTP** (ebur128).

**Gates** — production **8/8**; browser **PASS** (0 errors, captionIssues empty,
29 scenes, probes in gate). Render still forbidden.

## Pass-4 (2026-11-25) — sound design pulled down (user: "too louder")

- events ×1.45 → **×1.0** (−3.1 dB), bed ×1.25 → **×0.95**, VO duck depth 0.42 →
  **0.58** (music sits ~5 dB lower under narration than pass-3).
- Same hardened master chain: gain → 4× tanh −4 dB → wav TP −2.5 → lowpass 16.5k +
  AAC 256k → **−15.2 LUFS / −2.0 dBTP**.
- Production gates 8/8. Preview :3493 picks the new mix up on refresh (no-store).

## Pass-5 (2026-11-25) — sound down again + WebGL fallback + fresh preview port

- **Sound (user: still too loud):** events ×1.0 → **×0.65**, bed ×0.95 → **×0.60**,
  duck depth 0.58 → **0.65** — cumulative vs pass-3: events −6.9 dB, music under
  narration ≈ −11 dB. Master re-verified: **−15.3 LUFS / −2.3 dBTP**.
- **"Visuals not showing":** full asset chain on the live port = all 200; headless
  renders 29 scenes with 0 console errors → code path healthy. Added a visible
  on-page banner if WebGL init fails (previously a silent black screen), and moved
  the preview to a **fresh port** so no stale tab/widget can point at a stopped one.
- Gates: production 8/8, browser PASS (captionIssues empty).

## Pass-7 (2026-11-25) — caption ↔ narration alignment audit & rebuild

**Audit found:** mix↔VO envelope lag 0 ms (audio side fine); but char-weighted word
mapping let ~10 % of words straddle breath pauses, and the last VAD segment had
absorbed the whole word backlog (40 words crammed into 1.72 s → all short cues at
109–111 s).

**Rebuild (segment-aware v4):** words assigned to VAD segments by char-midpoint
(exactly-once, no backlog), proportional times inside each segment, cue ends at real
spoken ends with ≤0.25 s display trail, cue grouping never crosses a segment once
≥2 words, min duration padded overlap-safely.

**Result:** 111 cues (80×3 + 31×2), min dur 0.445 s;
**words inside one segment 302/302 (100 %), midpoints in speech 302/302 (100 %)**,
mix↔VO lag 0 ms, cue coverage mean 0.91 / median 1.0 / zero cues <0.5.
Gates: production 8/8, browser PASS (active-word index valid at15 probes).

## Pass-8 (2026-11-25) — frame-by-frame bug sweep + 2K render approval

**Measured, not eyeballed** (image returns unreliable → PIL color/row probes +
in-page measurement audit). Fixed:
- **Text texture fitting:** `textTex` now shrinks font to fit the 900-px canvas
  (width *and* height), stroke capped — kills mid-word clipping on 27 long labels
  (CONGRATS 2117 px, WAR NEEDS 1977 px, …).
- **Canvas aspect = plane aspect** in `textMesh` (ch = 900·worldH/worldW): labels
  were vertically stretched up to 2.4× (excl, progress, HUGE!).
- **Captions & pops fit** the safe width before drawing (drawCaptions, drawPop).
- **Painters fit:** booklet 'WAR SAVINGS/STAMPS' and bond 3-line text fit their cards.
- **Chip repositions:** progress → booklet tag (0.9,−1.9); FILL → top gap (0,2.49);
  SCHOOLS → top (0,3.89) + bunting raised/shrunk; JUST 25¢ → (1.5,−2.4) w2.6;
  JEEPS WIN → top (0,3.4); outro sign → (0,−2.2) — all caption-band collisions gone.
- **Camera-aware frame audit** (eye ±0.5, zoom ≤1.16): 17 chips pulled inside the
  frame (money, digits, bigNum, chip1943, excl, pricey, oweBig, think, small, slice,
  fleet, need, dream, bubble, chal, odo + widths) — worst over-edge now 4 px.
- **Render-order bug:** `textMesh` computed `renderOrder` from the default z before
  `position.set` — props (card z0.8) painted over labels (stale order 104).
  `finishWorld.update` now recomputes renderOrder from live z (wipe keeps 999).
- **Card double-scale:** flip animation multiplied geometry by 2.3×3.0 → card
  filled the frame; now a unit flip factor.
- **Road:** `bgCanvas('dots')`×brown = near-black → `bgCanvas('gold')`×brown =
  readable dirt road (120,88,48).
- **POPS:** dropped 'HUGE!' (stacked on the HUGE! world label at 99.8–101.3).

**Verification:** prod 8/8, browser ok/errors[], scan 58/58 errors[], 23/23 PIL
probes (chip positions, caption edges, road, sign, HUGE pill, booklet title),
44-chip geometry audit worst 4 px.

**2K render approved (user):** render-policy.json preview-only → approved
(guard test updated in step); `tools/render2k.mjs` exports 1440×2560 @30 fps,
in-page setT capture → mjpeg pipe → libx264 crf17 + mix.m4a, smoke-tested 60 frames.
