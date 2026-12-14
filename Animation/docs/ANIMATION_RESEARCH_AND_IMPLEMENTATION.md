# 2D / 2.5D animation for engaging long videos — research and implementation plan

Companion to `REPO_AND_PROJECTS_AUDIT.md`. This is a **technique + engineering** document:
what makes long-form animated explanation hold attention, what 2.5D actually is mechanically,
how to build it reproducibly, and what to change in *this* repository to get there.

Scope honesty: sources are cited inline. Claims about the repo are measured from the
checkout. Render-time figures are **estimates with stated assumptions**, not measurements —
this sandbox has no browser binary, so nothing here was rendered.

> **Pass 2 supersedes several of the judgements below.** `DEEP_ANALYSIS_PASS_2.md` measured
> every shipped timeline from its own modules and found: shot-length CV of 0.023 (beringia)
> and 0.092 (aral) against 0.706 (carrington); zero deliberate holds in any film; aral's
> "unique per-scene direction" false as built with 57 of 176 corridors unreachable; cuts
> landing mid-phrase 67 % of the time; and no cel/outline pass anywhere behind ACES PBR.
> Where the two documents disagree, pass 2 wins. Run `node tools/analyze-pacing.mjs
> projects/<name>` to reproduce.

---

## 1. The engagement problem, in numbers

Retention research converges on a small set of structural rules. Treat the numbers as
calibration, not law: they come from different samples and platforms.

| Finding | Figure | Implication |
| --- | --- | --- |
| Viewers lost in the first 15–30 s | 20–35 % | The hook is a *separate* design problem from the film |
| Further loss between 60–90 s | 10–20 % | Needs a deliberate re-hook, not just good pacing |
| Drop-off after ~90 s | flattens sharply | Survivors are committed; the job becomes rhythm + loop maintenance |
| Visual change cadence, first minute | every 3–5 s; 12–20 changes | Front-load density |
| Visual change cadence, rest | ~1 per 10 s minimum, "new element every ~2 s" for high-retention channels | Sustained liveliness |
| Pattern interrupts | every 60–90 s (short form) / 2–4 min (long form) | Sound + picture + topic shift together |
| Long-form average view duration | 30–50 % solid, >50 % strong | A 12-minute video should expect 4–6 minutes actually watched |
| 2D vs 2.5D completion rate | 62 % vs 71 % (one vendor's own sample) | 2.5D buys depth perceived as production value; vendor data, treat as directional |

Sources: [1](https://lenspov.com/articles/youtube-retention-guide), [2](https://longstories.ai/blog/audience-retention-tips-long-form-videos), [3](https://www.overseeros.com/blog/youtube-audience-retention-9-fixes-viewer-drop-off), [4](https://increditors.com/video-pacing-youtube-retention-science/), [5](https://pixune.com/blog/what-is-2-5d-animation/).

Three structural facts matter more than any single number:

1. **The hook is not the intro.** Opening animation, logos and "welcome back" cost 8–15 % of
   the audience in 3 seconds. Open on the strongest concrete claim or image; text in the
   first 3 seconds measurably hurts completion in at least one agency's tests.
2. **Open loops must be closed.** Nested loops (one big promise, one per section, micro-loops
   inside scenes) work because micro-resolutions teach the viewer that resolution arrives.
   A breached promise converts a viewer into a leaver.
3. **Pacing is contrast, not speed.** A film with constant ASL has one gear. Ratings of
   "breathes" vs "relentless" are about the *coefficient of variation* of shot length, not
   the mean. Hold a 6-second shot where the idea lands; cut at 1.2 s where energy is needed.

### 1.1 Shot-length calibration for animation specifically

Published medians for animated features: **5.65 s** median average-shot-length across a
genre sample; individual films range 2.5 s (*Into the Spider-Verse*) to 5.8 s (*Dumbo*).
Shorts dataset (551 shots, 9 films): mean 4.2 s, median 3 s, 76 % between 1 and 5 s,
8 % over 8 s. Explainer guidance: 3–6 s per shot, 4–8 s for tutorials, <3 s for fast social.
Sources: [6](https://www.sceneos.io/kb/average-shot-length/), [7](https://story2board.com/blog/shot-timing-data-551-films), [8](https://cutscore.io/blog/how-long-should-a-shot-be).

**These are motion-picture numbers, and they are the wrong target for a code-rendered
explainer.** Because every frame is cheap to author but expensive to *direct*, this repo
already runs far faster: Aral 2.33 s max, Beringia 1.61 s ASL, Carrington ~2.5 s effective.
That is the *fast social/explainer* band and it is defensible — but it is also why some
projects read as "many similar shots" rather than "a designed film":

- 23 scenes × ~2 s = a rhythm set almost entirely by machinery, not by meaning;
- the viewer has no time to read a *new* piece of information before the next cut;
- the composition variety within a scene becomes the only variety, and if that variety is
  procedural (see §4.3), all 8 corridors feel like the same shot.

**Recommended budget for a 10-minute (600 s) film** — deliberately *slower* than current
projects, because 10 minutes of 1.6 s shots is ~375 shots and no authoring process survives
that at consistent quality:

| Layer | Target | Rationale |
| --- | --- | --- |
| Chapters | 8–10 → 55–75 s each | One idea, one question, one payoff |
| Beats (narration segments) | 60–90 → 6–10 s each | One sentence-group, one visual *idea* |
| Shots | 180–250 → **ASL 2.5–3.5 s** | Within the short-film median; readable |
| Shot-length CV | **> 0.35** | Deliberate contrast; not a metronome. Measured: carrington 0.706 passes, beringia 0.023 and aral 0.092 do not |
| Longest shot | 6–9 s, at most 2 per chapter | Reserved for reveals/turning points |
| Shortest shot | 0.9–1.2 s, in bursts of 2–3 | Only at energy peaks |
| Pattern interrupt | every 60–90 s; **full reset at each chapter** | Music/EQ shift + new palette or place |
| Re-hook line + visual | at every chapter open, plus 50 % mark | Recovery after drop-off |
| Caption density | 1 cue per 1.8–3.2 s, continuous | Aral currently 2.29 s mean, 0.10 s gaps — good |
| Speech rate | 150–172 wpm | Aral 172 wpm is fast-but-clear; 10-min script ≈ 1,600–1,750 words |

**The `MAX_SHOT_FRAMES` rule must not be the director.** Beringia's 40-frame cap at 24 fps
(1.67 s) mechanically forced 319 shots. A long film needs a *policy* with exceptions: a hard
ceiling (e.g. 9 s), a soft default (~3 s), and an authoring path to explicitly request a hold.

---

## 2. What 2.5D animation is, mechanically

2.5D = flat artwork placed at **real depths** in front of a **real perspective camera**, so
that motion produces parallax for free. Nothing is modelled; the camera is real. It cannot
swing behind an object — that is the defining limitation, and the reason "the camera turns
too far" is the canonical 2.5D failure.
Sources: [9](https://www.moonb.io/blog/2-5d-animation), [10](https://mammothicfilms.ca/2-5d-animation/), [11](https://geturna.com/en/guides/parallax-effect-blender).

### 2.1 The depth stack, and what each layer buys

| Layer | Content | Job | Failure if missing |
| --- | --- | --- | --- |
| Foreground (z ≈ 0…-1) | rail, grass, glass edge, desk corner | *sells the movement*; the fastest-moving element is the depth cue | Camera reads as a zoom on a picture |
| Actor plane (z ≈ -2…-4) | the cast | carries performance | — |
| Midground (z ≈ -5…-12) | set walls, furniture, hero prop | context | Actor floats in space |
| Background (z ≈ -15…-60) | far wall, skyline, terrain | slow drift = scale | Scene is a shoebox |

**The three things that convert "sliding layers" into "a place":**

1. **Cast shadows between planes.** A soft shadow from a flat character onto the plane behind
   it is described by practitioners as the single quickest win — the character stops floating
   and starts standing. This repo already does this (`contactShadow` in the Carrington rig).
2. **Depth of field.** Layers away from the focus distance blur. Explicitly called the effect
   that "does more for the *looks expensive* reaction than any amount of extra parallax".
3. **Atmospheric haze.** Distant layers lift in luminance and lose contrast. Already present
   as `scene.fog` in the 3D projects; **absent** from the oblique Canvas one.

### 2.2 Parallax maths (the only formula you need)

For a lateral camera translation `Δ` at depth `z` with focal length `f`, on-screen
displacement `≈ f·Δ/z`. So a layer at 2 m moves **five times** faster than one at 10 m.
Consequences:

- **Scale far layers up**: a plane twice as far must be twice as wide to subtend the same
  angle, and must be authored wider than the frame by at least the camera's travel.
- **Keep depth gaps small.** Large gaps read as cardboard cutouts in a shoebox; small gaps
  read as a room.
- **A pan kills parallax; a truck (lateral translation) creates it.** Rotating the camera
  keeps distances constant and collapses the differential.
- **Wide/normal lenses (24–35 mm equivalent) exaggerate the differential**; telephoto compresses it.

### 2.3 The five implementation patterns, ranked for this repo

| Pattern | How it works | Cost | Fit here |
| --- | --- | --- | --- |
| **True 3D scene + flat-shaded "paper" objects** | Three.js geometry, cartoon materials, real perspective camera | Low (engine exists) | **Best** — this is what Carrington/Aral/Beringia already are |
| **Layered planes at real z in Three.js** | Quads with alpha textures at authored depths | Very low | Best for skies, crowds, distant terrain |
| **Oblique projection in Canvas 2D** | Hand-projected boxes (`story/engine/world.js`) | Lowest | Only for tiny scenes; no true parallax |
| **Displacement of a depth map** | Warp a single image by a depth map | Medium; needs depth + occlusion fill | Not recommended (see below) |
| **Pre-rendered multiplane composites** | After Effects/Blender output | High per revision | Only for one-off hero shots |

**On AI depth maps** (worth being precise, because it is the trendy answer): monocular depth
models (MiDaS, Depth-Anything v2, ZoeDepth) give per-pixel depth cheaply, and shader warping
gives an instant parallax illusion. But when the camera pivots, **occluded regions must be
invented**; naive warping stretches edge pixels ("rubber sheet"). Serious pipelines either
inpaint at 10+ minutes/frame (3D Photo Inpainting) or constrain the camera to ±5–10° and
accept the illusion. Depth inference itself is 15–30 s/frame in JS.
Sources: [12](https://beta.scrollsequence.com/blog/converting-2d-images-to-fake-3d-immersive-content), [13](https://dl.acm.org/doi/10.1145/3706599.3719727).

→ **Verdict for this repo:** you already author real geometry. Do not add depth-map warping
for story shots. Use it only to make a *single supplied still* move for one beat — and cap
the move at ~8°.

---

## 3. The technique that actually makes characters feel alive

### 3.1 Rigged (cutout/skeletal) vs frame-by-frame — and the hybrid

| | Rigged cutout | Frame-by-frame |
| --- | --- | --- |
| Time per finished second | baseline | **5–10× more** |
| Cost of a rewrite | a few keyframes | redraw the affected frames |
| Ceiling | rig's joint/pose library | unlimited |
| Best for | recurring characters, explainer series, dialogue + gesture | hero moments, impacts, big silhouette change |

Industry practice is **hybrid**: rigs carry dialogue, gesture and walk cycles; drawn (or
deliberately bespoke) passes carry the 5 % of moments that must land.
Sources: [14](https://2d-animation.com/blogs/frame-by-frame-vs-rigged-2d-animation-which-technique-fits-your-project/), [15](https://studioliddell.com/news/2d-animation-techniques-compared-pick-the-right-method).

Existing implementations for reference: **Spine** (mesh deformation is Pro-only; best engine
runtimes), **Live2D** (face/upper-body deformation; VTuber lineage), **Duik/RubberHose** in
After Effects, **Toon Boom Harmony** (both techniques), **Blender** (sprites as orthographic
geometry, real skeleton).
Sources: [16](https://www.reddit.com/r/gamedev/comments/1cqcpc7/what_is_this_animation_technique_called/), [17](https://drawphics.com/2d-character-rigging-explainer-video-cost-2026/).

### 3.2 The rig this repo should standardise on

The Carrington/Aral actor is already the right architecture: **joined volumetric cartoon
geometry + analytic two-bone IK + contact shadow + telemetry** — not layered sprites, not a
flat card. That is *better* than a classical 2D cutout rig for the Dario target, because
the Dario target explicitly has volume (rounded heads, limb tubes, hair thickness visible
from the rear) and the camera orbits it.

What it needs to reach the reference:

1. **Head as a real volume with attached facial *marks*** — brows, lids, pupils, mouth
   drawn as geometry/decals *on the sphere*, so they foreshorten and occlude correctly at
   profile. Not screen-space icons (the reference analysis is explicit on this).
2. **Hair as clustered rounded sub-meshes**, with the crown and rear modelled — the rear
   view is the discriminator.
3. **Expression set** (neutral / skeptical half-lid / wide alert / open-mouth / closed-eye)
   driven by a state machine, not per-shot hand-coding.
4. **Blink + micro-saccade** at a seeded-but-varied interval; gaze target as a world point.
5. **Mouth**: two tiers only. Tier 1 = amplitude envelope (what exists). Tier 2 = 8–10
   viseme shapes if phoneme timing is ever supplied (it is not, in any project here — and
   the docs correctly refuse to claim it).
6. **Secondary motion**: 2–4 frame phase offsets on head, hair clusters, hands and any
   trailing prop. This is what separates "rig" from "robot".
7. **Props with contact**: a hand target that is solved to the prop's port, not near it.

### 3.3 The twelve principles, as code

Practical implementation values worth encoding as defaults (sources: [18](https://github.com/matinsizen/ai-3d-animator-skill/blob/main/references/animation-principles.md), [19](https://github.com/iart-ai/motion-design-skills/blob/main/skills/animation-principles/SKILL.md), [20](https://rgb.ir/en/learn/motion-video/animation-principles/)):

```js
// Easings with a REASON. Name the reason in the timing sheet.
const easeOutCubic  = x => 1 - Math.pow(1-x,3);          // pushes, pops, landings, reveals
const easeInCubic   = x => x*x*x;                        // falling, closing, charging
const easeInOutCubic= x => x<.5 ? 4*x*x*x : 1-Math.pow(-2*x+2,3)/2; // cameras, gentle turns
const easeOutBack   = (x,s=1.70158) => 1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2); // overshoot
const smoothstep    = x => x*x*(3-2*x);                   // existing engine default

// Newton: rise decelerates, fall accelerates, apex holds ~30% of flight.
// Anticipation: 4–6 frames (at 24fps ≈ 170–250ms) of counter-move before the main action.
// Settle: overshoot 5–8% past target, ease back over 4–8 frames. Never a dead stop.
// Overlap: body starts f0, head +2f, arms +4f, hair/hands +6f; trailing parts finish later.
// Stagger: list/child elements 40–80ms apart, capped ~700ms total.
// Holds: a 12-frame hold after a landing is a shot, not empty time.
// Squash/stretch: keep volume ≈ constant (if scaleY .9, scaleX ≈ 1.055).
```

Two rules that catch most bad motion:

- **Fix spacing before duration.** A move that "feels wrong" is usually evenly spaced, not
  too fast. Slowing it down makes it a *slow artificial* move.
- **One thing moves at a time.** Stop the frame anywhere; if three elements are mid-move,
  the eye has nowhere to land.

Two modern cautions:

- **Overshoot on large or text-bearing elements reads as a rendering bug.** Cap at 3–8 % and
  only on transform/small elements. Never overshoot opacity, colour, or a clipped panel edge.
- **Anticipation costs perceived latency** — skip it on anything that responds to a direct tap
  (irrelevant for film, crucial if the same engine powers an interactive preview).

### 3.4 Making scenes feel directed rather than generated

The single most repeated failure in published 2.5D explainers, and in this repo's rejected
iterations, is **uniform camera behaviour**. The Dario reference's grammar, measured in the
in-repo analysis, is:

> **establish → enter → reveal → read**, built from **rapid transfer → readable settle**.
> Median tracked image displacement: 0.10–0.13 px/frame while settled, 5.5–9.7 px/frame
> during transfers. Speed *contrast* is the handling, not continuous motion.

Encoding that as a per-shot contract (this is the change I would make first):

```js
// Every shot declares: purpose, arc, and a settle.
{ id, scene, start, end,
  purpose: 'establish'|'follow'|'reveal'|'react'|'compare'|'inspect'|'insert'|'settle',
  move:    'truck'|'dolly-in'|'dolly-out'|'crane'|'arc'|'pan'|'follow'|'static'|'whip-in',
  speedProfile: {transfer: 0.18, settle: 0.55},   // fractions of shot: fast part, still part
  from, to, aimFrom, aimTo, fov,
  holdFrames: 0|6|12,
}
```

Rules to validate mechanically (these are cheap tests, and they are what the repo has learned
to want):

- `settle` ≥ 45 % of shot duration for every shot whose purpose is `reveal|react|insert`;
- shot-length CV per chapter > 0.25, and per film > 0.35;
- no two consecutive shots share (scene, move, primary axis);
- at least 1 `static` or `hold` shot per 60 s — the eye needs an anchor;
- chapter boundaries always change ≥ 2 of {scene, palette, sound bed, camera height band};
- at least one `whip-in` per chapter to create the speed contrast that reads as intent.

---

## 4. Reproducible rendering at long duration

### 4.1 The determinism contract (already correct here — keep it)

Every frame must be a pure function of time:

- no `Date.now()`, `performance.now()`, un-seeded `Math.random()`, CSS transitions, or
  `requestAnimationFrame` state in exported frames;
- seed all randomness by `(sceneId, elementId, frameIndex)`;
- fixed viewport, device scale factor, colour pipeline, pinned browser build;
- `await document.fonts.ready`, decoded images, compiled shaders, resolved GLB/env maps
  **before** frame 0 (`renderer.compileAsync()` where available);
- fail loudly on page errors, missing assets, shader failures or dimension drift.

This is exactly what Remotion enforces by construction (`random(seed)`,
`useCurrentFrame()`), what HyperFrames enforces via a paused GSAP timeline, and what the
Replit engine enforces by replacing `setTimeout/rAF/Date` with a virtual clock. The repo's
`window.setT(t)` + `renderSafe` flag is the same contract, hand-rolled.
Sources: [21](https://rendercomp.com/blog/remotion-vs-ffmpeg-video-generation/), [22](https://creatorops-studio.com/blog/remotion-threejs-documentary/), [23](https://blog.replit.com/browsers-dont-want-to-be-cameras), [24](https://www.wireflow.ai/blog/hyperframes-vs-remotion).

### 4.2 Where the current exporter needs to change for *long* films

Read `tools/render.mjs` and `projects/carrington-event/tools/render.mjs`. They are good for
2–5 minute films. For 10–15 minutes they have four structural problems:

| Problem | Why it bites at 10–15 min | Fix |
| --- | --- | --- |
| **JPEG `toDataURL` in the hot loop** | 6,793 frames at 2K already; at 3,000 s / 24 fps that is 72,000 frames. Base64 JPEG of a 2560×1440 canvas per frame is CPU-bound and lossy *before* encoding | Capture **raw RGBA** via `WebGLRenderer.readRenderTargetPixels`/`gl.readPixels` and pipe straight into ffmpeg as `-f rawvideo`; or PNG only for stills |
| **Single-threaded frame loop** | One Chromium tab, one frame at a time | N pages in one browser (or N browsers), each owning a contiguous frame range → **encode per-segment, then concat** (`-f concat -c copy`) |
| **No resumability** | Any crash at frame 60,000 loses everything | Segment files + a manifest of completed ranges (the `editing/` kit already does this with `segments_{style}/`; port it) |
| **No render telemetry** | No basis for planning | Write `render-time.json`: s/frame at each resolution, encode preset, worker count |

Also worth adopting from the Carrington renderer because it is strictly better:
`-vcodec png` input at ≥2560 wide (avoids double JPEG), per-frame camera telemetry
(`*.camera.json`), and `assertManifest` before/after the render to catch source drift.

### 4.3 Multi-worker + segment-concat design

```
Browser (Chromium, pinned) ─┬─ page 0 ──► frames [a0..b0) ──► ffmpeg ─► seg_0000.mp4
                            ├─ page 1 ──► frames [a1..b1) ──► ffmpeg ─► seg_0001.mp4
                            └─ page N ──► …
                                                    │
                     concat demuxer (-c copy) ──────┴──────────────► final.mp4
                     + audio mux (already produced) ───────────────► final.mp4
```

Constraints that make this safe:

- **Every segment must start on a keyframe-friendly boundary.** With `-c copy` concat,
  each segment needs identical codec params; the simplest reliable approach is to re-encode
  the concatenated file ONCE (`-c:v libx264 -crf 18`) rather than trying bit-exact concat.
  Cost: one extra pass. Benefit: no timestamp/GOP mismatches.
- **Audio is never segmented.** Render frames silently, mux the finished audio at the end.
- **Deterministic across workers** requires per-frame seeding by absolute frame index, and
  no cross-frame state. Any stateful simulation (particles, cloth, growth) must be
  *closed-form* or *pre-baked to a cache* — this is the hardest constraint and the one that
  most often forces single-worker rendering.
- **Bound memory:** at most ~3 frames in flight per worker (≈75 MB at 1080p RGBA).

### 4.4 Encode and delivery spec (verified against current guidance)

YouTube's published recommendations: MP4, progressive, **H.264 High profile**, closed GOP of
half the frame rate, 2 consecutive B-frames, **4:2:0**, CABAC, VBR, `moov` at the front;
audio **AAC-LC 48 kHz**, stereo 384 kbps; **BT.709** for SDR. Recommended SDR bitrates:
1080p 8 Mbps @24–30 (12 @48–60), 1440p 16 Mbps (24 @48–60).
Sources: [25](https://support.google.com/youtube/answer/1722171?hl=en), [26](https://www.markstudios.com/blog/youtube-export-settings-bitrate-codec-upload-quality), [27](https://loopdesk.ai/blog/best-youtube-export-settings).

**Loudness is the setting YouTube does not publish but does enforce:** uploads louder than
about **−14 LUFS integrated** are turned down; quieter uploads are *not* turned up. Because
lossy re-encode can push peaks up, master to **≈−14 LUFS, ≤−1 dBTP** (−1.5 dBTP safer).
Sources: [28](https://obra.art/mastering/for/youtube), [29](https://jonryanlab.com/ffmpeg-video-editing-guide/).

**Repo-specific discrepancy to fix:** `carrington-event` finalised at **−16.77 LUFS /
−1.70 dBTP**, i.e. ~2.8 dB quieter than YouTube's normalisation reference. That is safe but
leaves loudness on the table — every upload will play quieter than a −14 LUFS competitor.
The repo's own `finalize.py` uses `loudnorm=I=-16`, which hard-codes the quieter target.
Recommend: two-pass `loudnorm=I=-14:TP=-1.5:LRA=11` with measured values, then verify.

Practical command shape for the delivery pass (frame-count-exact, constant rate):

```sh
ffmpeg -y -f rawvideo -pix_fmt rgba -s 2560x1440 -r 24 -i pipe:0 \
  -i final_audio.wav \
  -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -preset slow -crf 18 -profile:v high -g 12 -bf 2 -pix_fmt yuv420p \
  -c:a aac -b:a 384k -ar 48000 -ac 2 \
  -movflags +faststart out.mp4
```

(`-g 12` = half of 24 fps, per the closed-GOP recommendation.)

### 4.5 Render-time reality check (estimates, stated assumptions)

No browser is available in this sandbox, so these are **planning estimates**, not measurements:

| Assumption | Value |
| --- | --- |
| Per-frame cost at 1280×720, software GL (SwiftShader), typical scene | ~180–400 ms |
| Per-frame cost at 1920×1080, hardware GL | ~30–60 ms |
| Per-frame cost at 2560×1440, hardware GL | ~60–120 ms |
| Overhead per frame (toDataURL JPEG/PNG + base64 + pipe) | +40–120 % |

→ A 10-minute film at 24 fps = **14,400 frames**:

- 720p software, single worker, JPEG path: **~1.2–3.2 hours**
- 720p software, 4 workers: **~20–50 minutes** (if the scene is stateless per frame)
- 1440p hardware, 4 workers: **~25–60 minutes**
- 1440p hardware, single worker: **~1–2 hours**

The repo's own Beringia notes ("full SwiftShader rendering is slow") are consistent with the
software figures. **Conclusion: long-form is computationally fine, and the bottleneck is
authoring, not rendering.** 250 shots of *directed* camera work at ~10–15 minutes of human
decision each is 40–60 hours; rendering is hours.

---

## 5. What to change in this repository (concrete, ordered)

### Phase 0 — cheap correctness fixes (½ day)

1. `tools/cli.mjs`: ignore a leading bare `--` (direct invocation currently dies with
   `Missing value for --`; npm-script invocation is fine); complete the usage block
   (`--out`, `--width/--height` are missing); stop printing `0.0.0.0:port` as if it were a
   browser URL.
2. `build_video.py` at root → replace with a 3-line notice pointing at `editing/build_video.py`
   (the root copy is a stale 330-line ancestor of the 792-line kit).
3. Delete the stale "unreviewed beyond page metadata" sentence in
   `references/history-characters/ANALYSIS.md` (that file is not in the lock manifest, so it
   is editable) and point it at the Dario analysis.
4. Add the missing `README.md` to `projects/beringia-crossing/` — it is the longest film in
   the repo and the only project documented solely in code comments.
5. Document `projects/aral-sea/delivery/aral-sea-revision-8-preview-clip.mp4`: the README
   says no export has started and never mentions the 15.8 MB clip.
6. Add `episodes/README.md` mapping each root `TV*.mp3` to its episode, SRT, image dir and
   current build state.

### Phase 1 — shared rig + shared renderer (3–5 days)

6. **Hoist the Actor** from `projects/carrington-event/cast/` into
   `engine/character/` (geometry, IK, contact shadow, telemetry, expression state machine,
   blink/saccade, secondary-motion offsets). Keep per-project costume/face overrides.
   Add a `character` unit test suite (range check: extremal poses do not self-intersect;
   profile/rear silhouette snapshots).
7. **Implement the Dario-layer** on that rig: spherical head with **attached** facial marks,
   clustered hair volumes, bean torso, tube limbs, mitten hands. Add a
   `?still=` + turntable harness that renders front/¾/profile/rear into `output/` for review —
   the analysis says explicitly not to judge this from a frontal still.
8. **Promote the renderer**: `tools/render-long.mjs` with raw-RGBA capture, N workers,
   segment files, resumable manifest, `render-time.json`. Keep the existing `render.mjs`
   untouched so current projects keep passing.
9. **Speed-profile support in the camera model**: replace monotone-smoothstep-everywhere with
   `{transfer, settle}` per shot, and add the validators from §3.4 as `tests/direction.test.mjs`.

### Phase 2 — the long-form authoring system (1–2 weeks)

10. **Shot schema** (`direction/shot.schema.json`) with `purpose`, `move`, `speedProfile`,
    `holdFrames`, and the invariants above as validation. This is the difference between
    "319 shots" and "a directed film".
11. **Chapter/beat planner** (`tools/plan.mjs` exists in Carrington — generalise it):
    script → chapters → beats → shot budget, printing the budget table from §1.1 and
    refusing a plan whose CV/ASL breaks the contract.
12. **Loop ledger**: a JSON of open loops `{id, openedAt, promised, closedAt}` with a test
    that fails delivery if any loop is unclosed. This is the retention structure made
    mechanical, and nothing in the repo does it today.
13. **Retention audit tool**: given a final MP4 + SRT, measure per-10-second visual-change
    density (frame-difference), shot boundaries (histogram/SSIM thresholds), longest static
    stretch, and caption gaps; emit a table to compare against §1.1. (Carrington has the
    all-frame diagnostics; this reuses them and adds the pacing view.)
14. **Audio pipeline**: two-pass loudnorm to −14 LUFS / −1.5 dBTP, + music bed with
    sidechain ducking under speech (currently "no music" by policy; make it an explicit
    per-film flag, not an absence).

### Phase 3 — first long deliverable

15. Pick the 8–10 minute script. Build it as `projects/<slug>/` with a provenance manifest
    from day one, a frozen acceptance sheet from `templates/film-production/`, and the
    regressions in §3.4 gating the render. Render at 720p first as a **pacing cut** (visual
    only, no polish), review, then commit to a 1440p master.

---

## 6. Risk register (things that have already gone wrong here)

| Risk | Evidence in repo | Mitigation |
| --- | --- | --- |
| Movement substitutes for direction | black-box rejected; beringia jitter | Per-shot `purpose` + `settle` fraction gates |
| Multi-location is faked with dioramas | black-box-rebuilt rejected | Geography first: separate worlds, shared terrain model |
| Uniform 2-second rhythm reads as machinery | beringia 1.61 s ASL, **CV 0.023**, 51/319 shots exactly 40 frames | CV > 0.35 gate; authored per-shot durations |
| A film that never rests | carrington 1.1 % still frames, 0 static shots, `settledBounds: []` | Holds as a first-class shot property; populate settledBounds |
| Procedural variation masquerades as variety | `visit*1.71` offsets | Ban index-derived camera offsets in delivered films |
| "Rendered" claims stronger than evidence | docs repeatedly correct this | Acceptance sheet + `render-time.json` + sampled-review section naming exact frames |
| Iterating a rejected design | character-style-test | Mark rejected; new test from the analysis, not from the old code |
| Accepted voice replaced to fit a new cut | noted in multiple projects | Voice/script hash in the provenance manifest |
| 2K masters bloating Git | 302 MB master kept out deliberately | 720p review cuts only; external artifacts for masters |

---

## 7. Source list

Technique: [9](https://www.moonb.io/blog/2-5d-animation) · [10](https://mammothicfilms.ca/2-5d-animation/) · [11](https://geturna.com/en/guides/parallax-effect-blender) · [12](https://beta.scrollsequence.com/blog/converting-2d-images-to-fake-3d-immersive-content) · [13](https://dl.acm.org/doi/10.1145/3706599.3719727) · [14](https://2d-animation.com/blogs/frame-by-frame-vs-rigged-2d-animation-which-technique-fits-your-project/) · [15](https://studioliddell.com/news/2d-animation-techniques-compared-pick-the-right-method) · [16](https://www.reddit.com/r/gamedev/comments/1cqcpc7/what_is_this_animation_technique_called/) · [17](https://drawphics.com/2d-character-rigging-explainer-video-cost-2026/) · [18](https://github.com/matinsizen/ai-3d-animator-skill/blob/main/references/animation-principles.md) · [19](https://github.com/iart-ai/motion-design-skills/blob/main/skills/animation-principles/SKILL.md) · [20](https://rgb.ir/en/learn/motion-video/animation-principles/)

Retention/pacing: [1](https://lenspov.com/articles/youtube-retention-guide) · [2](https://longstories.ai/blog/audience-retention-tips-long-form-videos) · [3](https://www.overseeros.com/blog/youtube-audience-retention-9-fixes-viewer-drop-off) · [4](https://increditors.com/video-pacing-youtube-retention-science/) · [6](https://www.sceneos.io/kb/average-shot-length/) · [7](https://story2board.com/blog/shot-timing-data-551-films) · [8](https://cutscore.io/blog/how-long-should-a-shot-be)

Pipeline/encoding: [21](https://rendercomp.com/blog/remotion-vs-ffmpeg-video-generation/) · [22](https://creatorops-studio.com/blog/remotion-threejs-documentary/) · [23](https://blog.replit.com/browsers-dont-want-to-be-cameras) · [24](https://www.wireflow.ai/blog/hyperframes-vs-remotion) · [25](https://support.google.com/youtube/answer/1722171?hl=en) · [26](https://www.markstudios.com/blog/youtube-export-settings-bitrate-codec-upload-quality) · [27](https://loopdesk.ai/blog/best-youtube-export-settings) · [28](https://obra.art/mastering/for/youtube) · [29](https://jonryanlab.com/ffmpeg-video-editing-guide/)
