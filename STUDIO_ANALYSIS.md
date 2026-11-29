# 3D Video Studio — deep repository analysis

**Reviewed 2026-11-25 · source pinned to `f26f4d7f38cf2629072e5d93bf4a867d3b57fb75`**  
Upstream: <https://github.com/codewithsiddique-04/3d-video-studio>

## 1. Completion and scope

**All 64 non-media files have a file-specific review entry.** The complete upstream tree contains 65 files; the remaining file is `look/example_look_sheet.jpg`, excluded under your media restriction. It was not downloaded or examined. There were no upstream MP3/MP4 files in this pinned tree.

| Evidence | Result |
|---|---:|
| Complete upstream tree | 65 blobs, not truncated |
| Fetched, verified source | **64 files · 925,909 bytes · 9,668 text lines** |
| Excluded media | **1 JPEG · 230,138 bytes** |
| Per-file semantic ledger | **64 unique entries; no missing/extra paths** |
| Identity checks | Upstream Git blob SHA-1, size and local SHA-256 match for every fetched file |
| JavaScript syntax | 20 files pass |
| Python AST | 15 files pass |
| JSON parsing | 7 files pass |
| HTML/import maps | 2 HTML documents and 2 import maps parse |
| Shell syntax | `setup.sh` passes `bash -n` |
| Coverage-verifier tests | **15/15 pass**, including rejecting stale/missing/extra/unreviewed data |

The source lives separately at [`external/3d-video-studio/`](external/3d-video-studio/README.md). It was retrieved from the GitHub tree/blob API, **not merged into Books or cloned with media/history**. Existing Books production files and previous review reports were left unchanged. No upstream code was repaired.

### Audit trail

- **[Every-file review, with source links](analysis/studio/FILE_REVIEW.md)** — purpose, construction, contracts, risks and testing limits for each file.
- [Machine-readable ledger](analysis/studio/file-coverage.json) and [original source manifest](analysis/studio/source-manifest.json).
- [Independent verification results](analysis/studio/verification.json) and [verifier mutation-test results](analysis/studio/verifier-tests.json).
- [Scene/geometry results](analysis/studio/engine-probes.json), [Python/data/audio results](analysis/studio/python-probes.json), [HTTP-handler results](analysis/studio/film-probes.json).

**What “reviewed” means:** file-level semantic review of purpose, control flow/data, interfaces and likely failure modes, supplemented by syntax, integrity and targeted execution. It does **not** mean formal verification, every branch executed, or a human visual inspection of every numeric element in packed profile arrays. The verifier checks that the audit ledger covers current verified bytes; it cannot mechanically prove understanding.

## 2. What this repository actually is

This is a **code-driven short-film production skill and reusable engine**, not a finished video editor, hosted app, or collection of complete movie projects.

Its main product is a repeatable agent-assisted workflow:

```text
reference or topic
  → title + script + rig feasibility
  → cast.json + visual bible
  → look sheet using shared sets
  → storyboard + continuity/carry plan
  → 5-second preview
  → user supplies recorded voice
  → ASR word timing → sentence/word-based edit
  → full Three.js shots + geometric/reference checks
  → silent H.264 picture + synthesized sound mix
  → mux + frame-by-frame QA + human approval
```

`SKILL.md` supplies nine stages and approval expectations, with a sound substage. Those instructions are a substantial part of the system. They are **not backed by an enforced approval-state database**. Invoking the render CLI directly does not require script approval, final voice, a passing reference comparison or a passing look check.

### Major layers

| Layer | Files | Responsibility |
|---|---|---|
| Creative process | `SKILL.md`, `story/*.md`, `look/*.md` | Script format, staging feasibility, treatment, approval, continuity and delivery |
| Browser engine | `engine/src/core.js`, `stage.js` | Analytic time evaluation, camera, lighting, layered rendering and QA |
| Asset grammar | `chars.js`, `cars.js`, `props.js`, `scenery.js`, `sets/*` | Procedural, parameterized reusable scene construction |
| Project examples | `engine/template/*` | Worked 5 s opener, look-sheet cards and a richly dressed lobby |
| Variation | `variety.js`, `cast.mjs`, `registry.json` | Seeded look selection and best-effort avoidance of recent looks |
| Film automation | `engine/film.mjs` | Local serving, Playwright frame capture, FFmpeg encode, cue/check commands |
| Voice and sound | `kit/words.py`, `engine/audio/*` | Word timing, procedural effects/score, ducking, loudness and limiting |
| Reference/QA | `tools/*.py`, two saved profiles | Measurement, comparison, review sheets and output diagnostics |

## 3. How the picture is constructed

### Rendering and time

`core.js` owns the 1080×1920, 30 fps pipeline. The world, characters and car glass have separate layers. The world gets depth-aware treatment: optional paint filtering, ink silhouettes/creases/object boundaries, contact shading, bloom, haze, grading and lens blur. Characters retain their own crisp outlined treatment. Glass is drawn last to overlay cabin and driver correctly.

The API's phrase “two passes” is conceptual, not a promise of exactly two GPU draws: ID, depth and post-processing can add work. The oil-paint filter is **off by default** in the current documented look; this is not simply an always-painted renderer.

Shots are time intervals with `stage`, `update(t, lt)`, camera/marks, optional transition/DOF, setup type and sound metadata. Camera motion can come from Hermite tracks and precomputed sampled motion tables. `update` must reconstruct state from time because stills, dissolves and render ranges can seek nonsequentially. Motion-blur subsamples are constrained to the selected shot span to avoid blending adjacent hard-cut shots.

The geometric checker projects authored marks, raycasts occlusion/coverage and registered text surfaces, checks camera motion and hero-face size, and validates dissolve length. **Unregistered heads/text are not automatically discovered as story-critical content.** Neither these checks nor the pixel proxies establish that text is actually readable.

### Characters

Characters are hybrid assets: canvas-painted, camera-facing heads; shaped 3D torsos and layered garments; ink-tube arms/legs and round hands/feet. Expressions have timed blending, blinks, squash/pop and vowel-derived speech flaps. View-dependent head drawing simulates turning without a fully modeled face.

This explains the unusually detailed `story/rig-check.md`: fine finger actions, convincing body contact, inverted heads and on-screen costume changes need substitutions. This is **not** a skeletal animation system or general humanoid rig. Runtime limb rebuilding/disposal and canvas-head updates are also performance considerations at larger cast sizes.

### Cars, sets and props

Cars are built from side-profile specifications: hollow cabin, clipped lower shell, wheel arches, greenhouse with real window openings, separate glass, roof, trim, lights and interiors. Eight body types and modern/old interiors can be varied with paint, shape jitter and decorative skins. Steering-wheel hand anchors and car-seat specs support driver posing.

Rooms expose named world anchors and movable `items`; houses expose driveway/door/lawn/window anchors; highway scenery fills a configurable road range. Forests, houses, cash and grass use merged/instanced geometry to keep repeated dressing economical. These are useful **staging aids**, not collision/contact constraints.

`template/sets.js` demonstrates the house treatment through a layered lobby: wall bands/wainscot, signs/portraits/pegboard, terrazzo and emblem, ceiling, furniture, practical lamps and clearcoat. Sharing set functions between look sheet and movie prevents approval/build divergence—provided the project actually uses those same functions.

## 4. How voice, sound and timing fit together

The user supplies voice; there is **no Cartesia API client**. `story/voice-cartesia.md` is a handoff format and third-party usage guidance, not an authenticated integration.

`words.py` decodes at 16 kHz, finds quiet boundaries for long recordings, runs a locally downloaded Parakeet recognizer, assembles subwords, aligns approved script spelling to recognized timing, then emits `{w,s,e}` JSON. Captions and shot timings can use those real word/sentence starts, with estimates available for previews.

Sound is synthesized in Python at 48 kHz: effects and ambience, a seeded motif arranged by mood, speech-keyed music ducking, relative leveling, master gain and an oversampled limiter. `film.mjs cues` exports timeline declarations; `mix.py` writes final mix, pre-limiter stems and a cue/level report. The picture render itself is silent and needs a separate mux.

**Positive evidence:** all 44 registered sounds produced finite stereo arrays; day/night/rain score probes were finite. Impulse, sine and noise limiter controls measured approximately −1.5 dBTP (noise −1.4987). That tiny numerical difference is **not being reported as a meaningful limiter failure**. Stem sums differing from the limited final mix are also expected, not a defect.

## 5. Findings, ordered by repair priority

Severity is relative to a local production toolkit, not an internet-exposed service. “Reproduced” below identifies execution evidence; source-only risks are marked separately.

### S01 · High · Final QA can print `FAIL` and still exit successfully

**Source:** [`tools/video_qa.py`](external/3d-video-studio/tools/video_qa.py), especially lines 61–68, 75–79 and 97–98.  
**Evidence:** [Python probe](analysis/studio/python-probes.json), `videoQaExit`.

The CLI appends failure text for blended cuts but never derives a nonzero exit code from the results. With an injected known-blend detector result and a synthetic 20-frame all-black sequence, the actual top-level script printed `FAIL blended frame at cut` and exited **0**. The codec/probe and image-write boundaries were mocked; this reproduces reporting/exit behavior, **not detector accuracy on real footage**.

Also reproduced: the sequence stayed frozen to EOF but `frozen spans >=12f []` was reported, because a run is only finalized when a later moving frame arrives. For no-audio inputs, conditional-expression precedence reduces the entire specs line to `NONE`, losing video dimensions/fps information. Format, missing audio, black/white and silence reports are largely informational rather than enforceable gates.

**Repair:** emit structured findings, finalize trailing runs, preserve video specs without audio, and exit nonzero on required final-delivery violations. Add real tiny-codec fixtures after the media restriction is lifted.

### S02 · High · Script alignment can emit impossible word intervals

**Source:** [`kit/words.py`](external/3d-video-studio/kit/words.py), lines 81–102 and 119–120.  
**Evidence:** real `main()` output writer under mocked decoding/ASR, `unmatchedTail` / `unmatchedHead` in Python results.

One matched word is enough to accept alignment. Unmatched trailing words advance at 0.3 s each without knowing the audio end. End times are capped by the next word or maximum word length, but **not globally by audio duration for nonfinal words**. The final word can then end before it starts.

For a 0.4 s recording with only `hello` recognized at 0.1 s and script `hello extra tail words`, output included:

```text
extra   start 0.4   end 0.7
 tail   start 0.7   end 1.0
words   start 1.0   end 0.4
```

Unmatched leading words can also collapse onto the same zero start. This contaminates captions, sentence-based edits, speech pace and music ducking.

**Repair:** require sufficient alignment coverage, pass duration into alignment, bound/interpolate unmatched spans and reject nonfinite, nonmonotonic or nonpositive intervals before writing them. Where there is no credible timing evidence, request corrected voice/script instead of inventing confident timings.

### S03 · Medium · Local file server does not contain requested paths

**Source:** [`engine/film.mjs`](external/3d-video-studio/engine/film.mjs), lines 30–43.  
**Evidence:** [isolated exact `serve()` handler probe](analysis/studio/film-probes.json).

Decoded request paths are joined with engine/project roots without a containment check. In a synthetic filesystem, requests `/%2e%2e/private-note.txt` and `/_engine/%2e%2e/private-note.txt` both attempted `/test/private-note.txt`, outside their respective roots. Malformed percent encoding throws uncaught `URIError`.

**Scope:** the server binds loopback and an ephemeral port. This is local read/crash exposure during filming, **not evidence of a public remote server or arbitrary code execution**. The test did not open a port or read private files.

**Repair:** decode defensively, reject invalid/NUL/traversing paths, resolve and enforce root containment per mount, and restrict serving to the intended asset roots. Keep loopback binding for the offline CLI.

### S04 · Medium · Reference measurements silently assume 30 fps

**Source:** [`tools/vidmetrics.py`](external/3d-video-studio/tools/vidmetrics.py), `FPS=30` at line 23, `decode` at 50–64, `measure` at 553 and `summarize` at 589 onward; also `video_qa.py`'s frame-to-time handling.  
**Evidence:** synthetic raw profile carrying 60 frames / 60 fps summarized as **2.0 s**, not 1.0 s.

The probe records actual fps, but decoded frames are only scaled, not normalized to 30 fps, while durations, transitions, setup times and many comparisons use `/30`. Both committed reference profiles happen to be 30 fps, so this does not invalidate those two stored samples.

**Repair:** either reject non-30-fps sources clearly, or deliberately normalize decode to a canonical timebase and use consistent timestamps throughout. Variable-frame-rate references need explicit treatment too.

### S05 · Medium · Geometric QA can succeed without meaningful coverage

**Source:** [`engine/src/core.js`](external/3d-video-studio/engine/src/core.js), `window.check` at line 459; [`film.mjs`](external/3d-video-studio/engine/film.mjs), lines 110–129.  
**Evidence:** real core under renderer/Canvas doubles returned `[]` for reversed, NaN and out-of-interval ranges on a locked, unmarked test shot.

The CLI determines failure solely from returned `fail` rows and optional voice pace if a word file exists. Invalid or unproductive requests are not separately rejected. An unmarked/locked scene can produce no rows; absence of recorded failures is not proof of checks performed. A negative step is an additional nontermination risk by source inspection; it was **not executed**.

**Repair:** validate finite ordered bounds and positive step; report sampled frame/shot/mark/text counts; require expected shot/annotation coverage, and make missing required voice input an explicit final-mode error.

### S06 · Medium · Reference/style comparison has missing-dimension loopholes

**Source:** [`tools/compare_video.py`](external/3d-video-studio/tools/compare_video.py), lines 38, 77–87 and 120; [`look_score.py`](external/3d-video-studio/tools/look_score.py), `score`; film `lookcheck` at 130–170.  
**Evidence:** data-only `judge()` probe using the saved dashcam summary, with our dissolves removed and caption height absent.

- Reference has dissolves but ours has none: **no dissolve judgment row** is emitted.
- Reference captions found but ours absent: **WARN**, not FAIL.
- Detail between 0.5× and 0.7× reference is WARN, although the workflow expects reaching 0.7×.
- Missing look metrics are omitted; `lookcheck` prints `LOW` but does not set failure status. This is consistent with its advisory documentation, but it is not an automatic approval gate.

`compare_video.py` itself **does** exit nonzero on its defined FAIL rows; it should not be conflated with S01. Nor should every stylistic difference always be a failure—cashier legitimately has no hard cuts and differs in story structure.

**Repair:** distinguish required, optional and not-applicable dimensions, disclose missing evidence, add a configurable strict delivery policy and implement explicit approvals for accepted differences.

### S07 · Medium · Render failure/lifecycle handling is incomplete — source-traced

**Source:** [`engine/film.mjs`](external/3d-video-studio/engine/film.mjs), `open()` lines 46–57, acquisition before `try` at 82–84, encode at 98–109.

Browser launch/navigation/ready failure occurs before the surrounding cleanup block owns the resources. Child-process/pipe `error` handling is absent. The FFmpeg close listener is only installed after feeding frames; an early failure combined with backpressure can leave an await or error path poorly handled. These are **source-traced risks, not a browser/FFmpeg fault-injection reproduction**.

A separate arithmetic probe shows independent range rounding: rendering `[0,.05]` and `[.05,.1]` at 30 fps requests 2+2 frames, while `[0,.1]` requests 3. This affects arbitrary non-frame-aligned segmented renders; aligned whole-film renders need not drift.

**Repair:** acquire resources inside guarded cleanup, attach completion/error promises before feeding input, handle broken pipes/drain/abort, and convert boundaries to one shared integer frame grid.

### S08 · Hardening backlog · Audio, installation and licensing

These are source-reviewed concerns, not claims of observed damage to a real film:

- `mix.py` skips unknown bed names, logs then skips unknown event names, and silently crops/pads voice to requested output duration. Catch misspellings and narration truncation before synthesis.
- A completely silent mix yields `integrated=-inf`; master gain then has no finite-loudness preflight. Validate voice, cue types/ranges and finite arrays before normalization and WAV writing. The successful 44-sound probes do not test every malformed cue or the complete mix CLI.
- `setup.sh` installs unpinned Python packages, uses `npm install` instead of `ci`, and accepts any matching model directory as proof of installation. A partial extraction can remain broken. Verify model contents/checksum, use atomic installation and document dependency versions. The advertised Node minimum is not actually version-checked.
- A third-party MIT notice is present for inherited work, but **no top-level license for all first-party studio code** is in this tree. Clarify reuse rights before redistribution; “free” in the README is not itself a complete license grant. This is a provenance observation, not legal advice.

## 6. What the previous-project material really establishes

There are **two reference studies**, not two reproducible finished projects:

| Reference | Packed profile | Editorial notes / mismatch |
|---|---|---|
| Cashier | 1,732 frames, 57.733 s, 23 setups, 0 hard cuts, dissolve median 10 f; 200 words / 3.46 wps | Narrative table has 19 rows and four colour acts; procedure reveal and three spoken lines depart from the original formula. Its 3.46 wps is below the universal 3.5 gate. |
| Dashcam | 1,867 frames, 62.233 s, 20 setups, 7 hard cuts, dissolve median 9 f, max 15 f | Narrative describes 19 setups; prose/table include differing older dissolve lengths. Saved profile has no word summary, although notes state 238 words / 3.82 wps. |

For both, all ten per-frame arrays match their frame count; raw setups cover `[0,n)` contiguously; duration, setup count, still seconds and frame-diff summary controls recompute exactly. **That is data-consistency evidence, not fresh verification of the original media or all hand-written labels.**

The differences have plausible causes: automatic segmentation versus editorial grouping, different analysis tools, and later measurement corrections. They should be reconciled, not silently collapsed into one supposedly exact recipe.

The prior-project name in `registry.json` records palette and look signatures only. The complete `cars_watching_the_road/video.js` mentioned in the API—containing pool/rain/HUD overlays—is not present. Consequently I can explain the supplied architecture, worked opener and documented construction patterns, but **cannot reconstruct absent project source or inspect omitted reference frames**.

## 7. Targeted execution: results and boundaries

| Probe | Observed result | What it does not prove |
|---|---|---|
| Fixed-seed cast | Repeatable output for identical inputs | Guaranteed uniqueness after retry exhaustion |
| 12 hair styles × 7 builds | **84 finite geometry/standing cases** | Hair/accessory art fits its real Canvas or looks correct |
| All outfits | **19 finite seated construction cases** | All poses/contact/deformation are correct |
| 8 car types × 3 interior states | **24 finite cases**, combined skins | No intersections, correct glazing, normal direction or visual fit |
| Registered props | **32 finite constructions**, required arguments supplied | Legibility/OCR or every parameter combination |
| Room/house/highway | **5 room kinds, 4 roofs, 1 reduced-dressing highway finite** | Pixel density, shadow quality, every staging anchor contact |
| Actual opener seek | Pre-impact bumper yaw restored after seeking from post-impact | Universal update purity across every object/time |
| Sound registry | **44/44 finite stereo arrays** | Listening quality, full-film mix balance or all invalid options |
| Score | **3 mood cases finite** | Musical quality or finished movie loudness |
| Saved profiles | Arrays/setups and selected summary controls pass | Reference-media authenticity/visual interpretation |
| Synthetic cut | Clean black→white boundary detected at frame 10 | Detector precision/recall on real edits |
| Negative QA/timing/server controls | Defects S01–S06 reproduced at stated boundaries | A real codec/render/browser exploit or end-to-end film failure |

A suspected template bumper state leak was **disproved**: `Euler.set(...)` resets all axes before impact. It is not listed as a bug. Likewise, the limiter controls and both profile consistency checks are positive evidence, not spun into findings.

**Not performed:** real WebGL rendering/shader compilation, Chromium install, FFmpeg encode/decode, media fetching/inspection, ASR model download/inference, voice generation, real-image look scoring, listening, dependency CVE audit or complete final-film delivery. Node probes use real Three r187 geometry/math with explicit renderer, PMREM and Canvas doubles. They cannot certify the visual result. Python uses generated in-memory arrays and packed JSON only; no media artifact was created or decoded.

## 8. Reproducing the analysis

Run from the Books repository root. Isolated dependencies are ignored by Git; the verified upstream source is never edited by these checks.

```bash
# Re-create only if these isolated environments are absent:
npm install --prefix analysis/studio/runtime --ignore-scripts --no-audit \
  --no-fund --package-lock=false --no-save three@0.187.0
python3 -m venv analysis/studio/.venv
analysis/studio/.venv/bin/pip install numpy==2.4.6 scipy==1.17.1 pillow==13.0.0

python3 analysis/studio/verify-studio.py
python3 analysis/studio/test-verify-studio.py
node --experimental-vm-modules analysis/studio/probe-engine.mjs
node analysis/studio/probe-film.mjs
analysis/studio/.venv/bin/python analysis/studio/probe-python.py
```

Environment used: Node 22.22.3, Python 3.11.2, Three 0.187.0, NumPy 2.4.6, SciPy 1.17.1 and Pillow 13.0.0. The diagnostics deliberately assert some currently broken behaviors so findings remain reproducible; a successful diagnostic run is **not** a clean bill of health for production.

## 9. Recommended order before relying on it for delivery

1. Fix word interval validity and make final QA fail closed; add regression tests for both.
2. Validate CLI ranges, timebase, required voice/cues and annotation/measurement coverage.
3. Contain local HTTP paths and harden browser/FFmpeg resource and failure handling.
4. Define strict versus advisory reference/look policy and reconcile reference documentation.
5. Lock installation/model integrity, clarify first-party licensing and restore any intended public worked-project sources.
6. With explicit permission to handle media, render a small canonical project and validate pixels, text, shader paths, codec properties and audible mix quality before attempting a complete short.

**Bottom line:** the strongest reusable idea is the combination of an asset grammar, analytic shot timing, shared approved sets, recorded voice and multiple review gates. The supplied implementation is coherent and many construction/data probes succeed. Its largest weakness is **trust in successful commands and incomplete evidence**: a clean process exit or missing FAIL row can currently conceal missing checks or invalid timing. The review is complete at the stated non-media, file-semantic and targeted-test scope—not at visual/end-to-end production certification.
