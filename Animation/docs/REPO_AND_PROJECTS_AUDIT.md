# Repository, instruction and project audit

Written 2026-12-14 against branch `arena/5ad0f7f7-books` (base `653206f`).
Everything below was read from the checkout, not assumed. Where a number comes from a
computed measurement, the command used to get it is stated so it can be re-run.

Baseline verified before auditing: `npm test` → **95/95 pass**, `npm run verify-lock`
→ **LOCK OK (40 bundled files, 20/20 originals)**, `npm run verify-lock --strict-originals`
→ PASS.

---

## 1. What this repository actually is

Despite the name `Books`, this is a **video-production repository**. It contains one
large self-contained animation kit plus several earlier, partially-superseded
pipelines, plus the raw voice-over recordings for an ongoing YouTube series.

| Top-level item | What it is | State |
| --- | --- | --- |
| `Animation/` | The real product: locked approved reference + reusable engine + 12 authored film projects + story-world extension + shared production tooling | Active, tested |
| `editing/` | Talk2Society "proedit1" kit — SRT + images + VO → 2560×1440 MP4 with Ken Burns/camera moves, cue-class grading | Self-contained Python, active |
| `build_video.py` | Older 330-line single-file Ken-Burns assembler (TV6) | Superseded by `editing/build_video.py` (792 lines) |
| `psychology-of-human-attraction/` | A Next.js 16 app wrapping the **original** locked classroom animation assets at their historical paths (needed by `verify-lock --strict-originals`) | Carries 108 MB `public/`, mostly frozen originals |
| `TV*.mp3`, `video N full.mp3` | Raw VO masters for episodes TV6–TV12, V11 (≈110 MB) | Working media, untracked by design? No — **tracked** |
| `Dario Amodei_ …mp4` | The current **primary visual/camera reference** (25 MB, 5,339 frames, 720×1280/30) | Tracked, immutable, analysed in `Animation/references/` |
| `downloads/`, `psychology-of-human-attraction.zip` | Source prompt ("ScriptForge 2D Niche Prompt") and a snapshot zip | Reference material |
| `.github/workflows/animation.yml` | 6-job CI: lock integrity, unit tests, story browser test, and per-project Playwright smoke tests | Active |

### 1.1 Working rules that are easy to get wrong

These are stated across `Animation/AGENTS.md`, `README.md`, `STYLE_GUIDE.md` and
`story/PRODUCTION_LESSONS.md`, and they are *enforced* by tooling:

1. **`Animation/locked/` and seven `Animation/references/` files are byte-frozen.**
   `locked/manifest.json` hashes them; `tools/verify-lock.mjs` and CI fail otherwise.
   The manifest also covers `references/final.mp4`, `image-1…5.png`, `script-prompt.md`.
   Editing them is never the fix — new work goes in `projects/<slug>/` or unlocked engine code.
2. **The approved classroom film is an integrity archive, not the quality target.**
   The user later rejected its quality relative to the references. Do not cite it as "reference-level polish".
3. **Rejected iterations must stay labelled rejected.** `projects/character-style-test/`,
   `projects/black-box/`, `black-box-rebuilt/` (geography), `molasses-flood/` (first cut)
   are history, not templates.
4. **Preserve accepted narration and the user's words.** Several projects record "voice-04",
   "1.2× originals-first", "no music", "silent", etc. Never re-generate or re-time accepted
   voice to make a new camera cut easier.
5. **Honesty clauses are part of the spec.** "Tests passing ≠ aesthetic approval",
   "thumbnail coverage ≠ native-resolution inspection", "no full export has started" are
   required statements where true. The docs repeatedly correct claims that were too strong.
6. **Outputs stay out of Git.** Renders go to `Animation/output/` (ignored); only the
   small, deliberate 720p deliveries (≤ ~91 MB) and preview clips are tracked.

### 1.2 Repo weight (worth knowing before adding anything)

`git ls-files` counts **177 media files**; the working tree is ≈721 MB under `Animation/`
and `.git` is ≈1.5 GB. The single largest tracked file is
`projects/carrington-event/delivery/carrington-event-narrated-landscape-720p.mp4` at 91 MB
(the 302 MB native-2K master is deliberately *not* committed).
**Implication:** new deliverables should be 720p review cuts or external artifacts, never
2K masters, and never large regenerated datasets.

---

## 2. The animation kit (`Animation/`) in detail

### 2.1 Two rendering systems, one contract

| | **Classroom engine** (`engine/`) | **Story World Studio** (`story/`) |
| --- | --- | --- |
| View | Real Three.js perspective room, one continuous classroom | Oblique 2.5D Canvas projection, scene-sized worlds |
| Characters | Cutout billboards in a lit 3D room, stick limbs, mouth from RMS envelope | Illustrated cutout actors, per-story actions |
| Data | `projects/<id>/project.json` (schema-validated, cross-field checks in `engine/project.js`) | `story/engine/story.js` + `story.schema.json` |
| Voice | Supplied narration (no TTS) | Local English eSpeak NG via `story/tools/tts.py` (basic, disclosed) |
| Captions | Verbatim cues; SRT import; word-weighted if no SRT | Per-scene measured clips → captions, no forced alignment |
| Export | `tools/render.mjs` → headless Chromium `toDataURL` → ffmpeg image2pipe | Same exporter with `--story` |

The **shared export contract** is the important part and is already correct:

- every frame is a pure function of absolute time — `window.setT(t)`, no wall-clock physics,
  no `requestAnimationFrame` state, seeded randomness;
- the renderer exposes `window.renderSafe` / `window.renderError` and the exporter waits for it;
- frames are produced by `setT(t)` + `toDataURL('image/jpeg'|'image/png')` on the *actual
  canvas*, piped into one ffmpeg process with `-f image2pipe`;
- BT.709 tagging, `yuv420p`, `+faststart`, atomic rename, and range exports rebase the SRT;
- output is refused outside `Animation/output/` so the frozen archive cannot be overwritten.

That is the same deterministic-frame model Remotion/HyperFrames sell, implemented without
the dependency. It is genuinely the right foundation for long-form work — see the
implementation study in `ANIMATION_RESEARCH_AND_IMPLEMENTATION.md` §2.

### 2.2 The project progression and what each one is *for*

Computed durations come from each project's `narration.json`.

| Project | Duration | Structure | Status / lesson it encodes |
| --- | --- | --- | --- |
| `alexandria` | 60 s, 9:16 | Supplied SRT, dedicated harbour world | Preserve supplied English timing; don't synthesise a substitute voice |
| `black-box` | 65.0 s | One continuous camera | **Rejected** — linear conveyor motion, centre-pinned subject |
| `black-box-rebuilt` | — | Independent eye/aim/subject curves, clearance tests | **Rejected geography** — forest/water co-located as exhibits |
| `black-box-locations` | — | Five genuinely separate locations + travel | "A bit good", still too small/patch-like |
| `black-box-journey` | 65.0 s | One 8.5×8.4 km land-to-seabed field, no cuts | Latest iteration; technical pass ≠ approval |
| `bulbous-bow` | 205.25 s | Calm one-sided ship views, no repeated orbits | Explicit "slow down / don't circle" correction |
| `molasses-flood` | — | Slide-like staging | **Rejected** |
| `molasses-flood-rebuilt` | 222.67 s | World-space travel, distance-driven gait, continuous camera | Structural rebuild, not yet approved |
| `carrington-event` | 283.04 s | 17 chapters, native 2560×1440/24, 6,793 frames | The most complete production; 80-item improvement ledger |
| `aral-sea` | 310.79 s | 151 shots / 23 scenes / 176 authored camera corridors | **No export started** — live preview is the review gate |
| `beringia-crossing` | 514.30 s | 319 shots / 23 beats / 8 worlds | Longest project; no delivery video yet |
| `character-style-test` | 5 s | Flat illustrated engineer | **Rejected**; drove the Dario re-analysis |

### 2.3 The reusable production kit (`tools/production/`, `templates/`)

- `engine/production/rounded-route.js` — exact-endpoint filleted Three.js routes for wires,
  hitches, beams; bounded by the control polygon (tested).
- `engine/production/timing.js` — `originalsFirstTiming()` (single `atempo` in [0.5,2],
  frame-aligned duration, refuses to stack retimes), `retimeCuesFromOriginal()`,
  `chapterRelativeCues()` (for SFX placed after the final tempo is chosen). Tested.
- `tools/production/provenance.mjs` — frozen input manifests (`snapshot` / `verify`),
  SHA-256 of every declared input; refuses globs, `..`, absolute paths, overwrites.
- `templates/film-production/ACCEPTANCE.md` — brief/preflight/final-delivery templates.

This kit is the strongest under-used asset in the repo: any new film should start by
copying the acceptance template and creating a provenance manifest, because "green tests"
has repeatedly been mistaken for delivery quality.

### 2.4 The current visual/character contract (latest override)

`references/dario-character-camera/ANALYSIS.md` is now the primary target for **both**
character construction and camera handling:

- rounded pale near-spherical heads (≈⅖ of standing height), compact egg/bean torso,
  clustered rounded hair with real modelled thickness (rear view matters), very thin dark
  tubular limbs, rounded mitten hands, small rounded shoes;
- simple *drawn-looking* facial marks on a dimensional head (eyes/lids/brows/mouth change
  with head tilt); glasses with visible bridge/side pieces;
- warm dimensional sets, soft shading + occlusion, fine contour accents — not thick vector outlines;
- camera: independent POSITION and AIM; real parallax from foreground props; short motivated
  arcs with height changes; **rapid transfer → readable settle** rhythm; the camera may
  follow the idea into a prop and leave the actor out of frame; it is allowed to cut —
  several source transitions are visible blends/cuts, not one continuous take.

The existing engine matches the *art direction* only partly: `engine/world.js` is cutout
billboards in a 3D room; the dimensional-character rig lives in the per-project code
(`projects/carrington-event/cast/actor.js`, `projects/aral-sea/cast/actor.js`) — analytic
two-bone IK, joined ball/tube geometry, contact shadows, telemetry. **That rig is the
reusable basis for the Dario-style work, and it is not yet hoisted into `engine/`.**

### 2.5 What the standing "carry-forward" lessons actually require

From `story/PRODUCTION_LESSONS.md` + `STYLE_GUIDE.md` (12 numbered review gates) and the
Carrington 80-item ledger, the non-negotiables for a new film are:

1. Direct camera/eye/aim/subject independently; plot rhythm, not a constant conveyor.
2. Vary composition (left/right, wide/close); don't pin the hero at one screen point.
3. Finish every visible side of an object before taking the camera round it.
4. Test **world-space clearance and projected silhouettes** with the delivery camera.
5. Ground feet, wheels, benches, supports.
6. Geography: real separation, coherent terrain/coast/bathymetry, joined infrastructure.
7. Validate rotation/roll as well as position; deterministic seeking for backward jumps.
8. Review the *final encoded file*, not only source previews; decode + audio + loudness.
9. Keep accepted words/voice; state limits honestly.
10. Carry corrections forward as regression gates in this repository.

### 2.6 Gaps and inconsistencies found (actionable)

Each item below was checked directly; a claim that could not be verified is labelled as such.

| # | Finding | Where | Suggested action |
| --- | --- | --- | --- |
| 1 | **`projects/beringia-crossing/` has no README.md** — the only project without one, and the *longest* film in the repo (514.3 s / 8m34s). Its structure, beat map, worlds and audio state are undocumented outside code comments. | `projects/beringia-crossing/` | Write one in the house format: state / revision / beat map / evidence / limits |
| 2 | **CLI parsing is fragile.** `node tools/cli.mjs render -- --project …` fails with `Missing value for --` because `cli.mjs` parses `process.argv.slice(2)` and has no `--` handling. It works when invoked through npm scripts (`npm run render -- --project …`, npm strips the separator), and that is how the README shows every command — so the *docs* are right and the *direct argv* case is the trap. | `tools/cli.mjs:6` argument loop | Ignore a leading bare `--`; add a test for direct invocation |
| 3 | **`cli.mjs` usage text omits `--out`**, although `render.mjs` supports it and the README uses it. `--width/--height` also appear in the README but not in the usage block. | `tools/cli.mjs` help branch | Complete the usage block |
| 4 | **Preview banner prints a non-navigable address**: `Animation preview on 0.0.0.0:${port}`. The server does correctly bind `0.0.0.0` (`tools/server.mjs:33`) — the string is the problem, not the socket. | `tools/cli.mjs:43` | Print `port=<n>, entry=<path>` or the Arena proxy form |
| 5 | **`aral-sea` documentation and its artifact disagree.** README says "**No full video render/export has started**" and `delivery/preview-qa.json` says `fullVideoExportStarted:false` — but `delivery/aral-sea-revision-8-preview-clip.mp4` (15.8 MB) is committed and is **mentioned nowhere** in the README or `REVISION_8.md`. Whether it is a 20-second review clip or a partial film is unstated. (Its duration could not be probed here: `ffmpeg-static` has no binary because the sandbox install used `--ignore-scripts`.) | `projects/aral-sea/delivery/` | Name the artifact, state its duration/scope, and link it from the README |
| 6 | **No published-artifact policy.** `.gitignore` excludes only `projects/*/media`, so every 720p delivery and preview clip is committed via explicit `git add -f` (177 media files tracked; largest 91 MB). Nothing states *which* files are the publishable set per project. | repo root / `Animation/.gitignore` | A "what we publish" table: 720p cut + QA json + captions + source, masters external |
| 7 | **Every project re-implements the renderer.** `projects/carrington-event/tools/render.mjs` (PNG pipe ≥2K, backpressure, embedded manifest, per-frame camera telemetry) is strictly better than `tools/render.mjs` (JPEG only, no manifest, no telemetry), yet the newer logic is not shared. `aral-sea/tools/render-video.mjs` and `beringia-crossing/tools/time-render.mjs` are further variants. | `projects/*/tools/` | Promote one renderer into `tools/`, leave project-specific hooks as options |
| 8 | **Procedural camera variation is disguised as direction — in *both* films that claim otherwise.** `beringia-crossing/direction/timeline.js` offsets every visit by `sin(visit*1.71)*.23` / `cos(visit*2.31)*.22` and nudges FOV by `sin(visit*1.3)*.8`. Built shot list: **319 shots, ASL 1.61 s, median eye travel 18.0 units/shot**; the `dz` offset flips sign 15–43 times per scene. `aral-sea` REVISION_8 rejects this pattern and hand-authors 176 corridors — but uses **the identical formula**, selects catalogue rows `0..6` in the same order in every scene, and leaves **57 of 176 corridors unreachable** (measured; see `DEEP_ANALYSIS_PASS_2.md` §1.1). Perceived variety comes from low per-scene visit counts, not from unique direction. | `projects/beringia-crossing/` | Either author real corridors per scene or label the direction as procedural |
| 9 | **Stale duplicate script at the repo root.** Root `build_video.py` (330 lines) diverges from `editing/build_video.py` (792 lines). Running the root copy silently produces the old pipeline. | `/build_video.py` | Replace with a deprecation notice pointing at `editing/` |
| 10 | **`psychology-of-human-attraction/` purpose is undocumented.** It is a working Next.js app whose `public/` carries 108 MB of the *frozen originals* at historical paths — required by `verify-lock --strict-originals`. Nothing says that, so deletion looks safe and is not. | that folder | One paragraph: read-only archive that keeps lock verification honest |
| 11 | **No render-throughput record anywhere.** Carrington's renderer logs `${f} frames \| ${s}s elapsed` but no `seconds/frame` figure is committed, so "can this machine do a 15-minute film?" has no evidential answer. | all deliveries | Commit a small `render-time.json` per delivery (s/frame, resolution, preset, workers) |
| 12 | **Browser smoke tests are not portable.** `projects/*/tools/browser-check.mjs` hard-code `ROOT='/home/user/Books'`, `http://127.0.0.1:3460` and `executablePath '/tmp/chromium'`. They pass in this sandbox and in the authored environment; `CHROMIUM_PATH` is already env-overridable, root/port are not. | `projects/*/tools/browser-check.mjs` | Read root/port from env with current values as defaults |
| 13 | **No index linking the root VO masters to episodes.** 23 `TV*.mp3` / `video N full.mp3` files exist at root; `editing/` expects `audio/tvN_master.mp3`, `tvN.srt`, `images_tvN/`. The mapping is implicit. | repo root | `episodes/README.md` with VO → episode → SRT → image dir → build state |
| 14 | **Font/script limits are buried.** English + Devanagari only (Inter + Noto Devanagari, both OFL); other writing systems need an added font and possibly shaping work. Stated deep in `PROJECT_FORMAT.md`, not at README top level. | `Animation/README.md` | One line near the top |

Verified as **not** problems (checked, then dropped from the list): npm-script invocation of
every documented command; the `0.0.0.0` bind itself; `locked/` immutability (lock passes);
README coverage for the other 11 projects; CI job coverage.

---

## 3. The `editing/` pipeline (Talk2Society proedit1)

Purpose: SRT + one image per cue + one VO master → filmic **2560×1440 / 24 fps** MP4,
split into YouTube parts < 100 MB, then verified.

Stage order (`editing/COMMANDS.md`):

```sh
pip install -q --break-system-packages pillow imageio-ffmpeg numpy   # 0
python3 editing/gen_cue_classes.py --srt tvN.srt --vo audio/tvN_master.mp3 \
  --manifest prompts/manifest.json --labels tvN_label_map.txt \
  --chapters "CH" --out prompts/cue_classes.json                     # 1 sidecar
python3 editing/build_video.py --dry-run  …                          # 2 plan
python3 editing/build_video.py --limit 12 …                          # 2 smoke
python3 editing/build_video.py … --style pro --res 2560x1440         # 2 full
python3 editing/split_parts.py  --bounds "0.0,T1,…,TOTAL"            # 3 parts
python3 editing/verify_parts.py --ev tvN --cues N                    # 3 verify
```

Design points worth keeping in mind for any new implementation:

- **1 cue = 1 image = 1 duration, strict** (R3). Timing never "interpreted".
- Cue **classes** (class/mood/lighting/VO-energy) drive cut vs dip vs fade, grade, bloom,
  punch-ins and pacing. Mostly cuts is the healthy outcome; fades cluster on soft host shots.
- Eased hand-held camera, subject-aware framing, intra-cue punch-ins, day→night drift,
  grain, vignette, light sweeps; four looks `pro|art|doc|classic`.
- **Segment cache** (`output/segments_{style}_proedit1/`) → re-running the identical
  command resumes after interruption. This is the single most valuable operational trick
  in the repo for long renders, and the `Animation/` renderer does **not** have it.
- Prints a **pacing report** and **same-shot warnings** (perceptual hash of adjacent labels)
  so accidental duplicate images are caught, not discovered at review.
- `verify_parts.py` checks size, streams, duration and cue frames per part.

**Weakness relative to the animation kit:** images are generated separately and only
pulled into motion by Ken Burns-style moves, so the "2D/2.5D animation" content is a
pan/zoom on a static frame. For an *engaging long* video, that is the exact failure mode
the repo's own `STYLE_GUIDE.md` forbids ("do not substitute sliding cards for animation").
I treat it as the **fallback path**, and treat `Animation/` as the path for anything that
must actually move. See the research doc §3.4 for how the two can share one timeline.

---

## 4. What "engaging long video" means in this repo already

Measured from shipped timelines:

- **`aral-sea`**: 310.8 s, 76 narration segments, 23 scene setups, **151 shots**,
  max shot **2.33 s**, mean caption **2.29 s**, 134 captions, **893 words → 172 wpm**.
  Caption gaps average 0.10 s (near-continuous speech). Authoritative content: 7 chapters,
  36.5–50.6 s each.
  → *This is the template for a 5-minute piece*: chapter-level ideas (~45 s), beat-level
  narration (~4 s), visual changes every ~2 s.
- **`beringia-crossing`**: 514.3 s (8m34s), 23 narration segments averaging 22.4 s
  (13.7–73.4 s max), 319 shots at 1.61 s ASL. Longest single segment is 73 s, i.e. a full
  minute-plus on one idea — the riskiest stretch for retention in the repo.
- **`carrington-event`**: 283.0 s, 17 chapters (~16.6 s each), 108 captions, 122 sound cues.
- **`bulbous-bow`**: 205.25 s, 568-word script → ~166 wpm.

So the repo's implicit grammar is: **one idea per 15–45 s chapter**, **a new visual every
1.6–2.3 s**, **continuous speech with short breaths**, and **one bespoke camera idea per
scene rather than one rule for the film**. The research doc turns this into explicit,
testable budgets for an 8–15 minute target.

---

## 5. Reading order for a new contributor

1. `Animation/AGENTS.md` (the override + invariants)
2. `Animation/STYLE_GUIDE.md` (visual contract + 12 review gates)
3. `Animation/references/dario-character-camera/ANALYSIS.md` (current art *and* camera target)
4. `Animation/story/PRODUCTION_LESSONS.md` (15 carry-forward lessons)
5. `Animation/tools/production/README.md` + `templates/film-production/ACCEPTANCE.md`
6. The nearest project to your task — `aral-sea` for shot rhythm, `carrington-event` for
   pipeline rigour, `beringia-crossing` for long-duration structure.
7. `ANIMATION_RESEARCH_AND_IMPLEMENTATION.md` (companion document) for technique + plan.
