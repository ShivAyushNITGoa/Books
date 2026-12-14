# Deep analysis — measured findings and technique research, pass 2

Second pass. Pass 1 (`REPO_AND_PROJECTS_AUDIT.md`, `ANIMATION_RESEARCH_AND_IMPLEMENTATION.md`)
catalogued the repo and surveyed the technique. This pass **measured the shipped timelines
from their own modules** and found a set of things that prose review had missed.

All figures below are reproducible with the committed tool:

```sh
cd Animation
node tools/analyze-pacing.mjs projects/aral-sea
node tools/analyze-pacing.mjs projects/beringia-crossing
node tools/analyze-pacing.mjs projects/carrington-event
```

Existing films are frozen evidence. The tool **fails their gates on purpose** and is
deliberately not wired into `npm test` — it describes the shipped work, it does not
re-litigate it.

---

## 1. What the measurements changed

### 1.1 Shot rhythm: three films, three different rhythms, one shared weakness

| | `aral-sea` | `beringia-crossing` | `carrington-event` |
| --- | --- | --- | --- |
| Duration | 310.8 s | 514.3 s | 283.0 s |
| Structure | 151 cuts | 319 cuts | **no cuts** — one spline through 117 keys |
| ASL | 2.06 s | 1.61 s | 2.42 s (key-to-key) |
| **Shot-length CV** | **0.092** | **0.023** | **0.706** |
| Longest | 2.33 s | 1.67 s | 9.25 s |
| Frames effectively still | 3.3 % | **0 %** | 1.1 % |

Three conclusions the prose review could not have reached:

1. **`beringia-crossing` is not a film with a rhythm; it is a fixed frame-count tiling.**
   Only five distinct shot durations exist (1.500 / 1.542 / 1.583 / 1.625 / 1.667 s), and
   **51 of 319 shots are exactly 40 frames**. `MAX_SHOT_FRAMES=40` *is* the director. A
   8m34s film therefore contains 319 slices of near-identical duration — the metronome the
   retention research warns about, in its purest form.
2. **`aral-sea` documents a camera philosophy its own code does not implement.** REVISION_8
   states: *"every scene has its own designed camera movement/direction (no shared pattern
   across the film)"* and *"no two scenes share the same (movement-type, primary-axis)
   signature"*. Both assertions are false as built:
   - the per-visit offset is `sin(visit*1.71)*.23` / `cos(visit*2.31)*.22`, applied
     identically to every scene — the brief's "0 duplicate signatures" is true only at the
     *catalogue* level;
   - with `j % candidates.length`, **every scene selects exactly catalogue rows 0–6 in order**
     (`harbour` → visit 0,1,2…). 17 scenes therefore replay the same index sequence, and only
     low visit counts keep them from being identical;
   - **57 of the 176 authored corridors are unreachable** (row 7 is never selected by any
     scene; `fish-market` uses 2 of 8, `orbit` 2 of 8, `canal-tree` 3 of 8).
   The claim was verified by classifying the catalogue, not by classifying the *resulting*
   shots. That is exactly the failure mode `STYLE_GUIDE.md` gate #7 describes.
3. **`carrington-event` has the opposite problem and it is the one to copy.** CV 0.706 with
   a real distribution — p25 0.96 s, p50 1.91 s, p90 4.78 s, max 9.25 s — because the
   cadence is authored per key against the narration, not computed from a frame budget.
   Its flaw is different: because the camera is one unbroken spline, **1.1 % of frames are
   effectively still and no shot is a hold**. The film never rests, so the viewer gets no
   anchor. Aim rotation confirms it is *never* static: median 0.183°/frame, p90 1.12°/frame.

**The synthesis: no shipped film has both authored cadence and deliberate stillness.**
That combination is the actual design target, not "more shots" or "fewer cuts".

### 1.2 Cuts do not respect the voice

In `aral-sea`, only **33 % of shot boundaries fall within 0.15 s of a caption start**.
Speech covers **96.5 %** of the runtime, with 15 segment gaps over 0.4 s totalling 9.5 s.
So roughly two-thirds of the 150 cuts land *inside* a spoken phrase.

This matters because the audio research is unambiguous: cuts should land on the narrator's
breath or on an emphasised word, and a beat of silence before a key line is one of the
cheapest emphasis tools available. Cutting mid-phrase while speech is continuous and
music-free gives the viewer no acoustic punctuation at all — every cut is visually and
aurally unrelated.

### 1.3 The mix is built one channel short, and 1.5 dB quiet

Every delivery is mono: `carrington-event -16.77 LUFS / -1.74 dBTP`,
`molasses-flood-rebuilt -16.04 / -1.41`, `alexandria` mono with no loudness record at all.

- No film can place ambience or music under the voice spatially, and no film has a stereo
  bed to duck. The stated policy is "no unrequested music", which is a *content* decision,
  but mono is a *format* decision that forecloses the option permanently.
- The mix target is ~1.5–2.8 LU down from what platforms normalise to. YouTube only turns
  loud material down; quiet material stays quiet, so every upload here plays quieter than a
  competitor mixed at reference.
- `alexandria` records no integrated loudness or true peak at all — the only delivery
  without an audio QA figure.

### 1.4 The renderer's own safety net excludes the house style

`projects/carrington-event/direction/camera.js` raises a `'stopped'` issue for any frame
with speed < 0.035. Its `settledBounds` array is present and **initialised empty**, so the
"settle" concept exists in the data model and is never populated. The audit therefore reports
`issues: 0` while 1.1 % of frames are still — not because stillness is fine, but because the
check for it was never implemented. A camera policy that forbids stopping cannot produce the
`rapid transfer → readable settle` grammar that the Dario analysis identifies as the target.

### 1.5 Two shots in Carrington are sub-2-frame tails

`eruption` ends with a 0.074 s tail and `orbit` with a 0.064 s tail (1.8 and 1.5 frames).
They are spline leftovers, not ideas. Harmless visually, but they show that key placement is
not validated against a minimum dwell.

### 1.6 The house style is not what the shaders do

The most consequential visual finding. Every film uses **smooth PBR with filmic tone mapping**:

```js
renderer.toneMapping = T.ACESFilmicToneMapping;   // carrington 1.12, aral 1.08, bbj 0.98
new T.MeshStandardMaterial({color, roughness:.85, metalness:0})
```

ACES filmic tone mapping compresses highlights and desaturates; `MeshStandardMaterial` with
`roughness 0.85` produces continuous soft shading. That is a **dimensional, softly-rendered
look**, and it is a reasonable match for the Dario reference's "soft tonal gradients, fine
contour accents".

But there is **no cel/toon material and no outline pass anywhere** — `MeshToonMaterial`,
`gradientMap` and inverted-hull outlines appear in zero project files. Meanwhile
`engine/world.js` *draws* thick ink outlines on its 2D canvas characters, and the docs
describe "heavy dark outlines". So the repo contains **two incompatible line philosophies**:
outlined cutouts in the classroom engine, un-outlined ACES PBR in the film projects.

The Dario analysis settles which one the target needs: *"thin dark contour/seam accents"*, not
heavy outlines, on a *dimensional* form. The film projects are already closer than the
classroom engine, and adding cel banding or a heavy hull outline would move **away** from the
reference. If any stylisation pass is added, it should be a thin, distance-attenuated
contour — not banded shading.

### 1.7 Captions violate the redundancy principle as implemented

Caption coverage is ~23–26 per minute in every project (mean cue 2.2–2.6 s, gaps 0.04–0.10 s)
— i.e. essentially every spoken word is also on screen, continuously, for the whole film.
`STYLE_GUIDE.md` mandates this ("heavy cream/white captions"), and captions are genuinely
required for accessibility.

The conflict is real and the research quantifies it: Mayer's redundancy principle has a
median effect of d ≈ 0.10–0.86 across studies (the modern Handbook calls a blanket
"remove on-screen text" rule *oversimplified*), with clear boundary conditions — printed text
**helps** for second-language viewers, for short key phrases, and when the learner controls
the pace; it hurts when it duplicates narration word-for-word at system pace.

Every film here is exactly the harmful case: full narration duplicated, larger than the
reference's captions, system-paced, burn-in unavailable as a toggle. The fix is cheap and does
not cost accessibility: **render a clean master and deliver captions as a sidecar + soft
subtitle track** (YouTube accepts `.srt` and toggleable CC), reserving burn-in for short-form
clips where the platform has no CC. That is a one-flag change in the delivery step and it is
worth ~0.1–0.5 SD of comprehension on long-form content.

### 1.8 The one measurable thing the repo has never measured

No delivery records seconds/frame, so "how long does a 15-minute film take?" is unanswerable
from the repository. The renderer already prints `… s elapsed` every 2 s of footage; nothing
captures it. A 12-line change would make every future delivery self-documenting.

---

## 2. Ranked findings

Ordered by impact on a future long-form film, not by how interesting they were to find.

| # | Finding | Evidence | Fix cost |
| --- | --- | --- | --- |
| 1 | Shot cadence is a frame-count artifact (`MAX_SHOT_FRAMES`), not direction | beringia: 5 distinct durations, CV 0.023, 51/319 at exactly 40 frames | Author per-shot durations; add CV gate |
| 2 | No film ever holds still | carrington 1.1 % still frames, 0 static shots; `settledBounds: []` | Implement settle; permit + require holds |
| 3 | Direction claims verified on the catalogue, not the result | aral: identical offset formula everywhere, same index order, 57/176 corridors unreachable | Gate on built shots, not authored data |
| 4 | Cuts ignore speech | aral: 33 % of boundaries near a caption start, 96.5 % speech coverage | Snap cuts to pauses/emphasis; add acoustic punctuation |
| 5 | Mono + under-target loudness | all deliveries mono; −16.0/−16.8 LUFS; alexandria unmeasured | Stereo master, two-pass −14 LUFS |
| 6 | Continuous narration + continuous captions + no music | 23–26 cues/min, 0.04–0.10 s gaps | Sidecar/soft captions; plan music zones |
| 7 | Render throughput never recorded | no `render-time.json` in any delivery | Log s/frame per delivery |
| 8 | Two line philosophies; neither is the reference's | ACES PBR, no cel/outline pass; classroom draws thick outlines | Thin contour pass only if any |

---

## 3. Additional research (this pass)

### 3.1 Evidence-based multimedia design — the strongest lever in the repo

The retention literature in pass 1 is *audience behaviour*. This is *learning outcomes*, and
it is far better evidenced. Mayer's principles with median effect sizes across published
experimental tests:

| Principle | Effect (d) | Tests | What it means for these films |
| --- | --- | --- | --- |
| Multimedia (words + pictures) | **1.35** | 13/13 | Already satisfied — the whole premise |
| Temporal contiguity | **1.31** | 8/8 | Narration must name the thing *as* it changes. Author captions and visuals in the same beat |
| Spatial contiguity | 0.82–1.12 | 9/9 | Label the *part* on screen, not a legend at frame bottom |
| Modality (speech > print) | **1.00** (0.88 in later meta) | 18/19 | Argues against full burned-in duplication |
| Pre-training | 0.78 | 10/10 | Name the components before explaining the mechanism |
| Signaling (cueing) | 0.52–0.71 | 26/28 | Arrows, spotlight, emphasis, dimming. Cheap to add in code |
| Segmenting | 0.60–0.67 | 7/7 | Break at causal boundaries; chapter markers |
| Coherence (drop seductive detail) | 0.86–0.97 | 18/19 | Decorative props and music under narration actively cost learning |

Two boundary conditions matter enormously here:

- **Animation vs static pictures**: animation wins overall at d ≈ 0.22–0.37, but **d ≈ 0.64
  when the content is about change over time** (speed, acceleration, growth, retreat). This
  repo's subjects — an ice-age land bridge, a shrinking sea, a 19th-century telegraph
  cascade — are *entirely* time-varying. Animation is the correct medium; the evidence
  supports it strongly. It also means static-picture beats (maps, comparison anchors) are the
  weakest material and should be short.
- **Expertise reversal**: scaffolding helps novices (d = +0.505) and *hurts* experts
  (d = −0.428). A film cannot serve both, so it must pick an audience — which none of the
  project briefs currently state.

Sources: Mayer's principle tables and effect sizes — [1](https://edtechbooks.s3.us-west-2.amazonaws.com/pdfs/423/10349.pdf), [2](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf), [3](https://educationaltechnology.net/mayers-principles-of-multimedia-learning/), [4](https://www.growthengineering.co.uk/multimedia-learning-theory/), [5](https://scenema.ai/articles/mayers-principles-of-multimedia-learning), [6](https://pmc.ncbi.nlm.nih.gov/articles/PMC9762622/) (animation-vs-static meta-analyses: Höffler & Leutner 2007, Berney & Bétrancourt 2016, Castro-Alonso et al. 2019, Ploetzner et al. 2020).

### 3.2 Cel shading: researched, and recommended *against* for this target

Technique, for the record: quantise the diffuse term into bands via a small nearest-filtered
gradient map (`MeshToonMaterial`), or `floor()`/`ceil()` the half-Lambert term in a custom
shader; hard-threshold specular; add a Fresnel rim. Outlines are a **separate** pass —
inverted hull (back-faces, vertices pushed along **smoothed** normals, thickness scaled by
view distance) or screen-space depth/normal edge detection (catches interior creases, needs a
pre-pass). Inverted hulls break on hard edges unless normals are smoothed, and they cannot
produce interior lines such as a nose crease.
Sources: [7](https://threejsdemos.com/demos/shaders/toon), [8](https://moonjump.com/game-dev-mechanics-toon-shading-cel-shading-how-it-works/), [9](https://webiano.digital/knowledge-base/3d-graphics-animation/real-time-3d/cel-shading/), [10](https://threejs.org/docs/pages/MeshToonMaterial.html), [11](https://jargon-buster.sivaram.dev/3d-webgl/toon-shading-cel-shading/).

**Why not here:** the reference does not have hard banding — it has soft tonal gradients with
fine contour accents. Quantising the light term would produce the graphic/cel look of *Wind
Waker* or *Borderlands*, which is a different art direction. And the repo's flat-shaded
low-poly geometry is the case where, per the shading literature, *"banding a mosaic that is
already a mosaic changes very little"* while the outline does the work.

**If** a stylisation pass is ever requested, the correct minimal version is:

```js
// One shared outline material, thickness in screen pixels, attenuated with distance.
const outlineMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: {uThickness: {value: 1.5}},
  vertexShader: `
    uniform float uThickness;
    void main(){
      // scale by view distance so the line holds at any depth
      vec4 mv = modelViewMatrix * vec4(position,1.0);
      vec3 n  = normalize(normalMatrix * normal);
      mv.xyz += n * uThickness * -mv.z * 0.0016;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `void main(){ gl_FragColor = vec4(0.16,0.13,0.12,1.0); }`
});
```

Do it on silhouettes only (characters, hero props), never on terrain or crowds — at 2K with
thousands of trees the draw cost and the visual noise both scale badly.

### 3.3 Rig architecture: borrow the *state machine*, not the game engine

The repo's actor already has analytic two-bone IK and joined volumetric geometry, driven by
explicit per-shot actions (`gesture`, `phone`, `book`, `nod`). What it lacks is composition.
Game animation solved this and the pattern transfers directly:

- **Layers with masks**: lower body (locomotion) / upper body (gesture) / facial (blink,
  gaze) evaluated independently, then composited. Already implied by the rig, not implemented.
- **Override vs additive**: an override layer *replaces* masked joints (a full-body action);
  an additive layer applies a *delta from a reference pose* so one "lean" or "breathing" or
  "aim offset" works over idle, walk **and** talk without authoring every combination. This is
  the single highest-leverage change for making a talking character not look like a animatronic.
- **Transitions are timed cross-fades in local joint space** (never blend global matrices — the
  result is non-rigid shrink). 0.2–0.4 s blends from locomotion into an idle; too fast pops,
  too slow floats.
- **Pose matching**: the first frame of an idle must be reachable from the last frame of the
  walk cycle, or the blend snaps even with smoothing.
- **Fidgets**: short additive one-shots every 30–60 s (adjust clothing, shift weight, look
  aside) break idle monotony. For this repo that is the difference between a character that
  *is* on screen and one that *performs* being on screen for 8 minutes.
- **Loop coherence**: a 2–4 s idle that starts and ends on the same pose with matching joint
  velocity; longer weight-shift cycles (8–12 s) if the shot holds.

Sources: [12](https://mocaponline.com/blogs/mocap-news/idle-animation-game-dev-guide), [13](https://mocaponline.com/blogs/mocap-news/animation-layers-guide), [14](https://mightyprofessionalgaming.com/tutorials/animation-advanced-from-scratch.html), [15](https://isg.cs.utep.edu/documents/Animation%20Guidelines%20for%20Believable%20Embodied%20Conversational%20Agent%20Gestures.pdf), [16](https://openhuman.ai/animation-graph).

The embodied-agent paper is the closest published analogue to this repo's problem (a
cartoon character explaining to camera in a fixed set) and its conclusion is worth quoting
because it contradicts the "more gestures = more engaging" instinct: *"we focused on the
mechanics of the gesture rather than the gesture itself"* — i.e. the preparation and
transition into a gesture is what reads as lifelike, not the gesture's shape.

### 3.4 Sound: the specific numbers to implement

Under narration, with the voice peaking near −6 dBFS:

| Layer | Level | Notes |
| --- | --- | --- |
| Voice | peak −6 dBFS; −16…−18 LUFS short-term | high-pass 80–100 Hz |
| Music under speech | **15–20 dB below voice** | duck 6–12 dB; up to 22 dB for dense educational content |
| Ambience / room tone | 25–35 dB below voice | a continuous bed at ≈ −40 dB reads as presence, not noise |
| Effect peaks | 8–12 dB below voice | 2–6 well-chosen sounds per scene is plenty |

Mechanics: sidechain duck with **10–30 ms attack** and **200–400 ms release**; sub-100 ms
release is the classic "pumping" bug. Carve a **2–4 dB dip in the music at 1–4 kHz** rather
than turning the whole bed down — that band is where consonant intelligibility lives. Explainer
beds sit at **70–100 BPM** (85–110 for energetic explainers); plan **two to four musical
zones** per film (opening identity / neutral body / lift at the key insight / resolving outro)
because the ear habituates to a single track in ~4 minutes. Leave **300–500 ms of music-only
audio** at section changes — that silence signals a new chapter better than any transition.
Sources: [17](https://domer.io/blog/ai-voice-and-music-workflow-for-video-029b924f), [18](https://domer.io/blog/ai-voiceover-and-music-workflow-for-video-7a3a63d6), [19](https://www.melliusai.com/duck-music-under-voice), [20](https://www.foximusic.com/blog/explainer-video-music-background/), [21](https://domer.io/blog/ai-background-music-and-voiceover-workflow-for-video-scenes), [22](https://github.com/OpenMontageInc/OpenMontage/blob/main/skills/creative/sound-design.md).

Repo-specific consequence: the "no music" policy is defensible for tone, but combined with
mono output, 96.5 % speech coverage and continuous captions, it means **the entire audio bed
is a single uncompressed voice track with zero dynamic variation for 5–9 minutes**. That is
the least engaging configuration the format allows, and it is a policy artefact, not a
creative choice.

---

## 4. Revised plan deltas (supersedes parts of pass 1 §5)

Pass 1's ordering was: fixes → rig → renderer → authoring system. The measurements reorder it,
because the cheapest work now has the largest effect.

**Now (½ day, no new dependencies)**

1. Commit `tools/analyze-pacing.mjs` (done in this pass) and run it on every delivery before
   publication; record the JSON next to the QA file.
2. Replace `MAX_SHOT_FRAMES` with authored per-shot durations in new projects. Keep the
   constant only as a *ceiling*, never as the generator.
3. Add `hold` as a first-class shot property and populate `settledBounds` from it, so the
   camera audit stops reporting "no issues" for a film that never rests.
4. Stereo master + two-pass `loudnorm=I=-14:TP=-1.5:LRA=11`; record LUFS/TP for every
   delivery including `alexandria`.
5. Sidecar/soft captions by default; burn-in only for short-form clips.
6. Snap cut points to narration sentence/pause boundaries; assert ≥60 % of cuts within 0.15 s
   of a caption start (currently 33 %).

**Next (rig)**

7. Add the additive-layer capability (`delta from reference pose`) and a fidget scheduler.
8. Implement the expression state machine + blink/gaze layers with bone masks.

**Then (long-form)**

9. Renderer with raw-RGBA multi-worker capture, segments, `render-time.json`.
10. The shot schema and gates from pass 1 §3.4 — now with the CV and stillness gates proven
    against real films by this tool.

**Deliberately not doing:** cel banding, heavy outlines, AI depth-map warping, and any
"more cuts = more engaging" optimisation. Each would move away from the measured target.
