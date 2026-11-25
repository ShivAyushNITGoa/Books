# Remaining implementation review: code paths, defects and verification gaps

Reviewed 2026-11-25 on `arena/ee0ab61f-books`, based on source commit `653206fdd3e351fd42a7bbf4c3fe1ea4567dd848`.

This supplements [REPOSITORY_ANALYSIS.md](REPOSITORY_ANALYSIS.md). The first report explains project history and architecture; this pass traces lower-level implementation, data contracts and failure paths. **No production files, protected originals or historical delivery metadata have been repaired or rewritten.**

## 1. Scope and evidence standard

The tracked non-vendor JS/MJS/TS/TSX/Python inventory contains **308 files / 26,556 source lines**, including historical/frozen copies. Inventory coverage is not a claim that every line is newly authored or every behavior has been executed. This pass concentrated on the previously less-examined code paths:

- Python image editing, frame allocation, cache identity, splitting and part verification.
- Original Next.js studio, render API, filesystem/PID jobs, download ranges and Node/Python exporters.
- Classroom project validation and audio preparation; story validation, local TTS, scene assembly and Canvas playback.
- Rounded routes, timing, explicit provenance and lock verification.
- Later film runtime import graphs, geometry batching, cast math, shaders, geographic data and map composition.
- Beringia caption generation/rendering, world state, animal animation and browser-check implementation.
- Carrington, molasses and ship finalization, including evidence/source identity and publication boundaries.

Evidence labels below:

- **Reproduced:** dependency-free execution of the relevant function/data/scene graph.
- **Source-confirmed:** direct control/data-flow defect, not a claim that an existing encoded film was newly inspected.
- **Risk/limit:** a failure scenario or missing guarantee that needs a targeted regression or integration test.

Read-only diagnostic programs accompany this report:

```sh
node analysis/review-js.mjs
python3 analysis/review-python.py
```

They print evidence and are **not acceptance tests**: successful process exit means the diagnostics ran, not that the defects are fixed. They require no downloaded dependencies or media. The JS program uses bundled Three.js math/scene graphs, not WebGL rendering; caption metrics are stubbed only to check token selection, not native layout.

## 2. Priority findings

### R01 — Beringia drops the last displayed word of every caption

**High · reproduced against current data and renderer.**

Files: [caption generator](../../sources/books/Animation/projects/beringia-crossing/tools/align_caption_words.py), [word renderer](../../sources/books/Animation/projects/beringia-crossing/ui/word-captions.js), `delivery/captions-word-timed.json`.

The generator writes `wordEnd = idx + wcount - 1` (inclusive). The inherited renderer calls `words.slice(wordStart, wordEnd)` (exclusive). **All 23/23 current caption records lose their final displayed token.** At 22.075 s the first paragraph's final word, `history.`, is acoustically active in the data, but the drawing function produces no corresponding highlight because it is outside the rendered slice. Aral, whose generator uses exclusive ends, has **0/144** such mismatches.

Correction direction: adopt one half-open range contract everywhere, regenerate Beringia data, and test exact displayed text plus first/last word highlighting for every cue. Keep word/phrase metadata tied to the actual narration bytes.

### R02 — Beringia map geometry and camera coordinates do not agree

**High · reproduced using actual meshes, authored cameras and frustum math.**

Files: [Americas world](../../sources/books/Animation/projects/beringia-crossing/world/americas-spread.js), [lenses](../../sources/books/Animation/projects/beringia-crossing/direction/lenses.js), [timeline](../../sources/books/Animation/projects/beringia-crossing/direction/timeline.js).

Continent coordinates use longitude × 1.4 without recentering, while the map cameras aim near the origin. North America's world-space X interval is approximately **−182 to −81.2**; South America's is **−102 to −39**. At **10 of the 16 map-shot midpoints**, both continent bounding boxes are completely outside the actual camera frustum.

This is conservative geometric evidence of absent continent geometry at those samples, not a screenshot or a full-frame visual review. On-screen headings/ocean/markers may still be present, so it should not be described simply as ten black frames.

Additional source defects in the same scene:

- `mapState` passes absolute film seconds as `spread`; the world clamps this directly to `[0,1]`. The first map begins at 306.625 s, already at `spread=1`; there is no gradual beat-relative reveal.
- Fixed aim does **not** mean fixed camera orientation. The first map shot changes orientation by **16.21°** because its eye moves laterally, contradicting the stated no-map-rotation contract.
- The migration line is made from `NORTH.concat(SOUTH)` coastline outlines, not a separately authored migration route. Continent meshes also use different offsets from path/settlement data.
- A 40-point marker buffer receives only 12 initialized locations, leaving 28 points at the origin unless draw range is restricted.
- Segment selection for moving path particles uses `f*(length-1)`, but interpolation uses `f*length-idx`; the fraction can exceed 1 and overshoot a segment.

Correction direction: use one explicit geographic transform for meshes, route, markers and camera target; author actual migration paths; use beat-normalized progress; set buffer draw range; test frustum inclusion, map orientation and geographic registration.

### R03 — Beringia wolf positions depend on seek history

**High · reproduced from the current source expression and actual animal helper.**

File: [beringia.js, update loop](../../sources/books/Animation/projects/beringia-crossing/world/beringia.js#L40).

`x = 10 + sin(t*.3 + previousX*.1)*2` reads the group's mutable prior X. Its animal helper does not reset that coordinate. Sampling `40 → 200 → 40` seconds produces **10.840334 → 10.469099** for the repeated 40-second sample, a difference of about **0.371235 scene units**.

This breaks the absolute-time contract used by preview seeking and offline export. It can also produce different behavior when a scene is updated only while visible versus evaluated densely.

Correction direction: retain immutable base position/phase per animal and derive position only from time and that definition. Add out-of-order full-scene seek comparisons, not just camera comparisons.

### R04 — Animal breathing updates detached meshes after batching

**Medium · reproduced on four actual scene-graph factories.**

Files: [Beringia common animal builders](../../sources/books/Animation/projects/beringia-crossing/world/common.js), [geometry batching](../../sources/books/Animation/projects/beringia-crossing/engine/geometry.js).

`mammoth`, `bison`, `horse` and `direWolf` create a `body`, call `batch(g)` (which merges/removes that mesh), then their update function changes the original detached `body.scale.y`. Traversing the rendered meshes after `update(0)` and `update(1)` yields identical transforms for all four helpers. The intended breathing animation does not reach visible geometry.

Correction direction: exclude animated parts from batching, or animate a retained parent group around the intended body geometry. Validate visible hierarchy membership as well as finite numbers.

### R05 — Image-editor cue boundaries drift even when total frame count is correct

**High · reproduced with pure `plan()` fixtures.**

File: [editing/build_video.py:289–307](../../sources/books/editing/build_video.py#L289).

The planner floors each cue's duration independently, then puts the entire remaining frame budget into the final cue. Total duration can be correct while earlier image changes increasingly lead narration.

Fixture: 100 cues × 1.01 seconds at 24 fps. Final cue should start at **99.99 s**, but encoded segment durations put it at **99.0 s**. The last cue lasts **2.0 s** instead of 1.01 s. Thus the documented ≤1-frame cumulative-boundary guarantee is not enforced. A second fixture of ten 0.01-second cues produces **20 frames** for a rounded **2-frame** target because every segment has a minimum of two frames.

Correction direction: quantize cumulative absolute boundaries once, subtract adjacent boundaries for segment lengths, and explicitly reject/merge cues that cannot meet a minimum frame budget.

### R06 — Editor caches silently reuse incompatible or obsolete inputs

**High · source-confirmed invalidation defect.**

File: [editing/build_video.py](../../sources/books/editing/build_video.py), `seg_dir` / `_cached`; [gen_cue_classes.py](../../sources/books/editing/gen_cue_classes.py), `vo_energy`.

A segment is reused solely because `output/segments_<style>_proedit1/NNN.mp4` exists and is larger than 2,048 bytes. Its cache identity omits episode name, image bytes, SRT boundaries, dimensions, CRF, cue policy, chapter boundaries and code version. For example, a 720p build followed by a 2K build in the same directory/style can reuse 720p video segments. An interrupted build is resumable, but an intentionally changed build is not safely invalidated.

Voice-energy analysis similarly reuses `output/vo_pcm_s16le_8k.raw` merely because it exists, even if `--vo` changes. The image-anchor cache uses basename+mtime rather than full path/content, so separate image directories can also collide.

Correction direction: content/spec-hashed cache manifests, verified frame/dimension metadata and atomic publication. Keep cache reuse separate from artistic duplicate-image warnings.

### R07 — The documented professional split pipeline reads the wrong artifacts

**High · import resolution reproduced; path mismatch source-confirmed.**

Files: [split_parts.py](../../sources/books/editing/split_parts.py), [build_video.py](../../sources/books/editing/build_video.py).

The professional builder writes `output/segments_<style>_proedit1/NNN.mp4`. The splitter does not split its declared `VIDEO` variable; it constructs concat lists from **`output/segments/NNN.mp4`**. Those can be absent or stale older-builder artifacts.

Furthermore, `sys.path.insert(0, cwd)` makes `from build_video import ...` resolve to the repository-root **legacy TV6 builder** when run here, not the sibling portable editor. In a different episode directory it can instead import another file or the sibling, so behavior depends on cwd contents.

Correction direction: explicit package/local helper imports and an explicit source picture/segment manifest from the completed professional build. Validate that split frame ranges cover that exact source once, in order.

### R08 — Smoke-build picture duration is not propagated to the final audio mux

**Medium · planner output reproduced; mux behavior source-confirmed, not encoded here.**

File: [editing/build_video.py](../../sources/books/editing/build_video.py), `plan(limit=...)` and final mux around lines 717–740.

`plan()` locally shortens `total` for `--limit`, but only returns cues/segments. `build()` retains the full episode total, muxes the full master VO, and supplies the original `-t` without `-shortest` or explicit matching audio trim. A pure fixture produces a **3-second limited picture** while the build still carries a **101-second mux target**. This permits an audio-longer-than-picture smoke artifact rather than the promised representative short clip.

Correction direction: return an explicit frame-aligned range/spec from the planner and apply it consistently to picture, audio, captions and output naming.

### R09 — Part verification does not prove continuous episode coverage

**Medium · source-confirmed missing checks.**

File: [verify_parts.py](../../sources/books/editing/verify_parts.py).

It checks per-file stream properties/size and the source SRT block count. It prints the sum of durations, but never compares it with an expected episode duration and never verifies part numbering, overlap/gap boundaries, decoded frame counts or cue-to-image coverage. Missing, duplicated or overlapping parts can therefore retain a misleading overall pass if each remaining file independently looks valid. An unparseable duration can also reach formatting with `None` and crash instead of producing a structured failure.

Correction direction: consume the builder/split manifest, assert full contiguous coverage and actual decoded lengths, and distinguish probe failure from a valid zero duration.

### R10 — Finalizers reject the current healthy suite because of a historical exact count

**High for reproduction · reproduced predicate; no media finalization run.**

Files: [Carrington finalize.py:48](../../sources/books/Animation/projects/carrington-event/tools/finalize.py#L48), [rebuilt-molasses finalize.py:61](../../sources/books/Animation/projects/molasses-flood-rebuilt/tools/finalize.py#L61).

Both require the literal substring `# pass 52` in repository test logs. The current top-level suite passes **95 tests**, so a fresh healthy log fails that condition. They also write hard-coded `kitTests`/`repositoryTests: 52` into new reports.

Correction direction: record source-linked machine-readable test results, require zero failures plus the intended named coverage, and report the actual count. Do not edit historical QA files to pretend they were newly run.

### R11 — Beringia's browser checker can log failures and still exit successfully

**High for QA trust · source-confirmed.**

File: [browser-check.mjs](../../sources/books/Animation/projects/beringia-crossing/tools/browser-check.mjs).

Captured page errors/render issues are printed and saved, but there is no failing exit status when those arrays are nonempty. Its comment says it verifies finite camera values/roll, yet the loop only checks that a scene name exists when camera/target fields exist. The supposed ten-scene check records a set without asserting the expected set. A unique-direction check has a comment but no implementation. It samples only the first six eligible word highlights, missing every caption-final token defect above. Optional absent `inspectWorld` is treated as no issues.

Correction direction: explicit asserted contracts, nonzero failure exit, all cue-boundary coverage, actual quaternion/bank checks, expected scene-set equality, and randomized deterministic seeks. Preserve diagnostic JSON even on failure.

### R12 — Aral/Beringia water shader mixes normal and view coordinate spaces

**Medium · source-confirmed shader math defect; visible severity not raster-tested.**

Files: `world/common.js` in [Aral](../../sources/books/Animation/projects/aral-sea/world/common.js) and [Beringia](../../sources/books/Animation/projects/beringia-crossing/world/common.js).

Vertex code uses Three.js `normalMatrix`, producing a **view-space normal**. Fragment code computes `V = normalize(uCamera - vWorld)` in **world space**, then evaluates Fresnel/specular dot products between them. Camera rotation can therefore change highlights incorrectly, beyond physically appropriate view dependence.

Correction direction: evaluate normal, view and light vectors consistently in one space, including inverse-transpose handling for scaled models. Add rotational shader/appearance regressions separately from camera-path tests.

## 3. Additional source and operational risks

These are narrower guarantees or edge cases, not claims that every saved movie is broken.

| Area | Finding and boundary |
|---|---|
| Shared IK (`engine/math.js` copied across later projects) | With root `[0,0,0]`, target `[0,0,1]`, two unit bones and collinear pole `[0,0,1]`, fallback cross product is also zero. The result has **0.5/0.5 bone lengths**, yet `reachError=0`. Reproduced. Choose a nonparallel fallback axis, handle coincident targets explicitly, and validate lengths; no claim that this exact pose occurs in a saved film. |
| Story validator | `!a.scale || ...` accepts `scale:0` despite the stated positive-scale contract; the renderer's fallback can silently reinterpret zero as default scale. Reproduced. Use presence checks rather than truthiness for numeric options. |
| Classroom `prepare` | Media files are moved one at a time before `project.json`/SRT are saved. An I/O failure can leave new media with old timing metadata. Staging helps temporary cleanup but does not make the complete project update transactional. Risk inferred from write order; failure not injected into a real project. |
| Shared/project export paths | Several exporters use lexical `startsWith(output + separator)` rather than resolving the actual output parent. Caller-created symlinks can defeat the claimed directory boundary. Local trust hardening concern, not an observed external exploit; do not demonstrate it by writing into protected originals. |
| Aral sequence exporter | It recursively deletes the caller-selected `FRAMES_DIR` without a safe-root check, and it lacks the mature pipeline's frozen input manifest/finalizer chain. It logs page errors but does not consistently make them fatal. The encoder has no explicit `error` event handler, only `exit`. Treat it as experimental, not interchangeable with Carrington's guarded exporter. It was not executed. |
| Original render API | Invalid JSON is converted to `{}` and can start a default render; JSON `null` is not checked before property access. All timelines are bounded by the global 1,233 s maximum, so a missing `end` can request a 20:33 demo whose browser timeline is only 30 s. Require a schema, finite explicit range and timeline-specific limits before launching work. |
| Render queue | Filesystem/PID state has no durable job identity, atomic status publication or cross-process admission lock. PID reuse/`pid=0` fallback and worker crashes can misclassify jobs. Single-process synchronous admission is not itself proof of an interleaving race; cross-worker deployment needs an actual queue/lock design. |
| Download route | `bytes=-500` is interpreted as bytes 0–500 rather than the final 500 bytes. Unsatisfiable ranges fall through to full HTTP 200 instead of 416; the regex is unanchored. These defects are in the original Next route, not the newer shared Animation server, which has stronger range handling. |
| Original Node exporter | It waits for `drain` without racing encoder failure. An early encoder exit can leave the loop waiting indefinitely. Browser launch occurs before the cleanup `try`, and final output is written directly rather than validated then atomically promoted. Later shared exporters improve these paths. |
| Preview messaging | Parent and iframe use `postMessage('*')` and accept messages without checking expected `origin` and `source`. Restrict both ends before treating the studio as an untrusted embedded/multi-user app. This is control-plane hardening, not evidence of credential exposure. |
| Final publication | Carrington computes `exact_repeats` but does not assert it is zero in `finalize.py`; it records the value. `finish_job.py` gates near-black frames but does not turn that repeat metric into a rejection. Rebuilt-molasses muxes directly into its final delivery filename before validation; a failed check can leave a replaced/unvalidated file. Historical successful reports do not establish a universally atomic release pipeline. |
| Python safety gates | Production finalizers make extensive use of `assert`. `python -O` disables those gates. Run unoptimized today; use explicit exceptions for future safety-critical acceptance checks. |
| Geographic acquisition | Aral builds from pinned Git blob IDs and hashes outputs, but existing ignored raw-cache bytes are trusted without recomputing their Git blob identity. Its provenance records are stronger than arbitrary downloads, not a guarantee against stale/tampered local input cache. |

The Beringia originals-first/pause-assembly bug, hard-coded encoder location, incomplete handoff/license references, and Aral revision-document drift remain as documented in the first report. They were not repaired here.

## 4. Deeper implementation understanding

### Static geometry and rig separation

`alexandria/batch.js` bakes static meshes by material and supports explicit excluded subtrees; later `engine/geometry.js` implementations merge opaque untextured meshes and immutable lines, preserving approximate collider-part data. Their optimization contract is **immutability**, not simply “anything beneath this group.” R04 demonstrates why retaining a JavaScript reference is insufficient after its mesh leaves the rendered hierarchy. Dynamic pivots/face parts/cloth should remain in explicit unbatched rig subtrees.

The exact-copy inventory also explains propagation risk: Aral, Beringia and Carrington share byte-identical actor, motion and geometry source copies; their math also matches rebuilt-molasses. Aral and Beringia share identical word-caption drawing code. Shared semantics already exist, but copied files are not automatically updated together. Extracting a library should preserve old releases and add cross-project contract fixtures first.

### World geometry and cameras

Black-box journey uses one analytic field for terrain, biome/vegetation, road grounding, shore/bathymetry and camera clearance. Its pure curve utilities, actual-orientation trace and dense terrain/silhouette gates are more meaningful than checking position smoothness alone. Later Carrington adds scale-aware world/local transitions, enclosed-room routes and exact connection ports; these remain authored models, not a general physics solver.

By contrast, Beringia builds separate local scene roots, switches visibility per shot and uses short eye/aim corridors. Its map is hand-authored simplified geometry, not the Natural Earth dataset used by Aral. Those systems must not be described as geographically equivalent. Camera corridor counts or scene-name alternation do not prove framing, determinism, map registration or readable acting.

### Geographic and caption data

Aral's `build_geography.py` produces local JSON/atlas assets from Natural Earth inputs. `maps/geography.js` supplies the same local equirectangular projection for shapes and labels, including polygon holes; `maps/annotations.js` projects labels through the actual camera and suppresses viewport/HUD/caption collisions. Historical retreat states are explicitly reconstructed, not dated satellite surveys.

Aral's aligner asserts exact transcript-token order and emits **exclusive** phrase word ranges. Beringia changes to paragraph-long cues, permits alignment fallback and introduces inclusive ends, but retains the same drawing function. The regression is at the producer/consumer boundary, not in binary-search lookup. Equal narration hash strings in two metadata files are also not a fresh runtime hash of the playing audio; source tests/frozen manifests supply a separate integrity layer.

### Audio preparation and sound contracts

The classroom uses narration-only RMS envelopes so Foley never drives mouth motion. Procedural effects are seeded and ducked, with peak limiting; this does not itself establish perceptual loudness or phonetic lip-sync. Story preparation actually decodes/normalizes each scene, adds sample-counted padding and derives contiguous measured scenes, unlike the defective declared-only Beringia pause logic.

Later films preserve user-selected takes and have project-specific tempo, effects and caption decisions. Existing voice names in JSON are production records, not reusable registered speech-tool IDs. Nothing in this analysis regenerates narration or silently replaces an approved voice.

### Evidence and provenance

`tools/production/provenance.mjs` is one of the strongest reusable modules: explicit file lists, real-path containment, SHA-256 snapshots, added/removed/changed detection and exclusive snapshot creation. Its limit is caller completeness: it cannot discover an omitted dynamically loaded texture/audio/font. Carrington's source manifest enumerates runtime directories and selected assets, but should still be compared against the true runtime graph when extending a project.

The older ship/black-box finishers verify picture-stream hashes through audio muxing and actual camera traces. Carrington adds more complete source/browser/native-raster/audio gates. These are distinct generations with different guarantees, not a single universal acceptance function. Keep test/browser/source evidence linked to the same export, and review the actual final bytes.

## 5. Import and regression checks performed

A recursive static runtime-import walk from each selected `film.js` found no missing relative static JS imports. It excludes dynamic imports, runtime fetches, fonts/textures and browser-only behavior from that guarantee.

| Runtime root | Reachable non-vendor JS modules |
|---|---:|
| Alexandria | 6 |
| Black-box journey | 24 |
| Bulbous bow | 22 |
| Rebuilt molasses | 14 |
| Carrington | 30 |
| Aral Sea | 39 |
| Beringia | 24 |

Executed again after this review:

```sh
node --test --test-reporter=spec Animation/tests/*.test.mjs Animation/projects/*/tests/*.test.mjs
node Animation/tools/verify-lock.mjs --strict-originals --base 653206fdd3e351fd42a7bbf4c3fe1ea4567dd848
node analysis/review-js.mjs
python3 analysis/review-python.py
```

- **227 existing tests passed**, zero failures/cancellations/skips (95 main + 132 project-specific).
- **Protected integrity passed:** 40 bundled entries; all 20 original entries checked.
- New diagnostics reproduced the range, scene-graph, seek, camera, IK, validator and frame-budget findings above.
- Production source remains unchanged. Temporary bytecode generated during initial import inspection was removed; the retained Python diagnostic disables bytecode writing.
- No package installation, media download, Next build/typecheck, browser/WebGL run, FFmpeg encode/decode or new full-film human viewing/listening occurred. Raster appearance, codec-specific outcomes and deployment behavior remain appropriately unverified.

**Why the green suite missed these defects:** no dedicated Beringia unit suite currently covers these boundaries; old editor/plumbing logic has little integrated coverage; most current tests check intended timeline/math/geometry invariants, not every producer/consumer contract or recovery scenario. Passing 227 existing tests is useful regression evidence, not complete functional correctness.

## 6. Recommended repair sequence — not performed

1. Fix Beringia's audio/timing authority before regenerating captions or using its current declared duration for final production.
2. Repair half-open caption ranges, map coordinate/route/framing/reveal contracts, deterministic wolf state and dynamic batching exclusions; add pure regressions for each.
3. Make browser checks genuinely fail on defects and test all cue endings, scene visibility and nonsequential seeks.
4. Fix cumulative frame quantization, spec-aware caching and builder/splitter artifact identity in the image-editing pipeline; then verify actual split coverage.
5. Modernize finalizer test-evidence gates and atomic publication without rewriting historical QA records.
6. Harden the original web render API/job/download/export failure paths before deployment beyond a trusted local studio.
7. Only then install/configure browser/encoder dependencies, inspect representative native stills/motion/audio, freeze source inputs and perform an explicitly authorized full export.

These changes should be small, separately validated and confined to unlocked/current tooling or a new project revision. Rejected and protected historical productions must retain their original identity.
