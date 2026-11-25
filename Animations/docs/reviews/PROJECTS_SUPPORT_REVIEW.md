# Fourth-pass review: remaining project generations and support code

Reviewed 2026-11-25 on `arena/ee0ab61f-books`, based on source commit `653206fdd3e351fd42a7bbf4c3fe1ea4567dd848`.

This continues [the repository/history analysis](REPOSITORY_ANALYSIS.md), [implementation review](CODE_REVIEW.md), and [scene/runtime review](SCENE_RUNTIME_REVIEW.md). It focuses on the black-box project generations, older studio, reference-audit tooling, audio/classification helpers, preview-report validation and developer benchmarks. **This is analysis, not repair. Production source, protected originals, delivered media and historical reports remain unchanged.**

## 1. Main results

| ID | Priority | New finding | Evidence |
| --- | --- | --- | --- |
| P01 | Medium | Journey road ribbons face downward and are front-face-only | Production mesh normals, winding and directional ray tests |
| P02 | Medium | Journey vegetation exclusion measures a different road from the rendered one | Actual population, production curves and road-triangle intersection |
| P03 | Medium | Aral's preview revalidator accepts missing test coverage and missing playback numbers | Mutated in-memory copies of the supplied report |
| P04 | Low | One journey truck travels backward because heading ignores signed velocity | Production group transforms and actual displacement |
| P05 | Low | Repeated play commands create multiple persistent studio animation loops | Actual playback source executed with a deterministic RAF queue |
| P06 | Low | The pipeline benchmark treats encoder failure as completed encoding | Actual exit-wait expression executed with exit code 1 |

None repeats the previous caption-range, map, animal-placement, gate, editor-planner or wheel-wrap findings. P01 and P02 are independent: reversing road faces does not remove the tree planted in the road footprint.

Run the new evidence program from any directory:

```sh
node /home/user/Books/analysis/review-projects.mjs
```

Or from the repository root:

```sh
node analysis/review-projects.mjs
```

The [program](analysis/review-projects.mjs) uses bundled Three.js, production builders/data and selected actual source blocks. Canvas is stubbed solely for texture creation. It does not launch a browser, read media streams, encode video, install packages, alter production geometry on disk or rewrite any supplied QA report. An in-memory material-side change is restored after a diagnostic ray test. Successful exit means the diagnostic ran, **not that the project passes acceptance**.

## 2. Findings

### P01 — The continuous journey's road surfaces have reversed winding

**Medium · reproduced.**

Source: [journey infrastructure](../../sources/books/Animation/projects/black-box-journey/environment/infrastructure.js), `ribbon`, and [material factory](../../sources/books/Animation/projects/black-box-journey/art.js), `kit`.

`ribbon` emits the left and right edge of each station using a normal `[-tangent.z, 0, tangent.x]`. Its triangle indices are `[a,a+2,a+1]` and `[a+1,a+2,a+3]`, which orient the faces downward. The asphalt and shoulder materials are ordinary `MeshPhongMaterial`s with the default **FrontSide** setting; they are not double-sided.

Both production asphalt ribbons have:

- **802/802 downward-pointing vertex normals**;
- **0 upward-pointing vertex normals**;
- `material.side === THREE.FrontSide`.

At the tree location discussed in P02, a downward ray from above misses the asphalt with its production material, then hits the actual same triangles when the diagnostic temporarily enables `DoubleSide`. The hit height is **19.139440**. This distinguishes a winding/culling error from simply having no road geometry there.

The ribbons are deliberately excluded from static batching, so batching does not subsequently correct the winding. The search-trail helper uses the same winding. Road-marking boxes, bridge deck and surrounding terrain are separate geometry and can still appear; **this is not a claim that the entire landscape or every road-related object disappears**. Final pixel prominence was not newly inspected.

**Correction direction:** reverse triangle winding so the top faces upward, recompute normals, then test top-down hits/visibility on asphalt, shoulders and trail. Merely forcing double-sided rendering hides the winding error and adds unnecessary underside rendering; it should be an explicit choice, not the default repair.

### P02 — Trees are excluded from a polyline, but the road is a spline

**Medium · reproduced with current deterministic population.**

Sources: [road construction/distance](../../sources/books/Animation/projects/black-box-journey/environment/infrastructure.js), [field distance helpers](../../sources/books/Animation/projects/black-box-journey/environment/field.js), [vegetation population](../../sources/books/Animation/projects/black-box-journey/environment/vegetation.js).

The comment says the same road centerline drives road geometry, traffic and vegetation setback. In fact:

- Meshes and traffic use **centripetal Catmull–Rom curves** through the nodes.
- `roadDistance` uses the minimum distance to **straight node-to-node segments**.
- `populationPlan` rejects trees only when that polyline distance is below 9 units.

The current population contains **14,821 trees**. The diagnostic checks 127 candidates within forty units of the polyline against 4,000 curve segments per route. Two candidates enter the 4.35-unit shoulder half-width:

| Tree X, Z | Polyline distance used for exclusion | Actual spline distance | Result |
| --- | ---: | ---: | --- |
| 433.885893, -122.430637 | 9.105162 | **3.171082** | Tree-root XZ intersects the actual asphalt triangles |
| 582.811861, 2.272927 | 10.428735 | **3.683342** | Inside shoulder width; outside asphalt center footprint |

The first is a 15.948609-unit tree whose base height is **18.978625**. The asphalt hit is **19.139440**, so the trunk rises through the road's surface, not just somewhere above or below it in unrelated coordinates. The asphalt half-width is 3.6 units. The second is not mislabeled as an asphalt-center collision: it lies in the shoulder region.

The ray test temporarily uses a double-sided material to separate footprint from P01's reversed-face problem. No production material was saved or changed.

**Correction direction:** share one sampled spline corridor/distance field across planting, roadside details and traffic, with geometric error below the chosen clearance margin. Include trunk/crown radius where appropriate. Test the generated population against actual ribbon footprints, not against the same approximation that produced it.

### P03 — Preview revalidation can succeed without the evidence it claims to validate

**Medium · reproduced; acceptance-integrity gap.**

Source: [Aral preview validator](../../sources/books/Animation/projects/aral-sea/tools/validate-preview-report.mjs), `validatePreviewReport`.

The supplied [revision-2 browser report](../../sources/books/Animation/projects/aral-sea/delivery/revision-2/browser-report.json) contains **543 scene samples, 10 seek tests, 3 temporal-motion tests and 18 map-view samples**. It passes the current validator. The diagnostic clones this report in memory, then:

1. Replaces `samples`, `seeks` and `motion` with empty arrays.
2. Keeps only one `mapViews` entry, eliminating the actual multi-view comparison.
3. Leaves summary counters unchanged.

The validator still returns **`{issues: [], success: true}`**. No sample-count equality, expected scene/shot coverage, minimum seek/motion count or multi-map cardinality is enforced. A one-element map-view set always has one unique transform.

A second clone additionally sets `play={}`, `narrationOnly={}`, and deletes `maxShotSeconds`. It **also passes**. Comparisons such as `undefined <= 51` and `Math.abs(undefined-undefined) > .5` are false, so missing numeric evidence does not produce an issue. `undefined` is especially relevant because it is absent in ordinary JSON; this does not require inserting nonstandard NaN values into a file.

The validator is a re-evaluator of recorded JSON, not a new browser run. Neither the real reports nor their original measurements were modified, and this does **not** show the supplied complete reports are fraudulent. It shows the validator is not fail-closed when records are incomplete or from incompatible versions. Another older supplied report without iterable `wordChecks` throws a TypeError rather than returning a structured rejection; there is no explicit report-version/schema boundary.

**Correction direction:** require a versioned report schema; finite typed scalar values; nonempty expected test populations; expected scene/shot/word/map coverage; consistent counters; and source/render identity. Only evaluate semantic checks after structural validation. Preserve the original report and label revalidation separately, as the CLI already attempts to do.

### P04 — Negative route speed does not reverse the truck's heading

**Low · reproduced.**

Source: [journey infrastructure](../../sources/books/Animation/projects/black-box-journey/environment/infrastructure.js), `makeTruck` and returned `update`.

The cab/windshield is at local negative Z. All trucks orient this nose toward the curve's positive tangent. Vehicle index 1, however, advances with `speed=-.0003`; only its route parameter reverses. Its orientation is not adjusted.

Between **30.00 and 30.01 seconds**, the dot product of world nose direction and normalized actual displacement is:

| Vehicle | Signed parameter speed | Nose · movement |
| --- | ---: | ---: |
| 0 | +.00045 | +.999934 |
| 1 | **-.0003** | **-.999999999995** |
| 2 | +.0003 | +.999010 |

The negative-speed truck travels almost exactly tail-first. In isolation a reversing truck is physically possible, but nothing here models a reversing maneuver; it is the road's opposite-direction traffic definition. All trucks also use the centerline without lateral lanes, and wheels are included in the static batch rather than independently rolled. Those are modeling limits, not additional angle-measurement findings.

The open curves have modulo route parameters and would teleport at a parameter wrap if reused for long enough. **No wrap occurs for these configured speeds/phases within the current 65.041667-second film**, so this review does not attribute a wrap teleport to that delivery.

**Correction direction:** derive heading from the signed travel tangent and reserve lanes if opposing traffic is intended. Keep wheel spin as an independent unbatched motion if visible, rather than interpreting static wheel count as complete vehicle animation.

### P05 — Studio `play()` is not idempotent

**Low · reproduced from actual source.**

Source: [legacy studio main](../../sources/books/psychology-of-human-attraction/public/studio/main.js), playback block around `tick`, `play`, `pause` and message handling.

`play()` unconditionally sets `playing=true` and schedules another animation-frame callback. It neither returns early if already playing nor invalidates a previously queued callback chain. The message listener accepts repeated play commands. Pausing and resuming before a queued old callback fires can produce the same situation.

Executing the actual small source block in a VM and issuing `play(); play();` produces **two callbacks, two renders, and two next-frame callbacks at each simulated display frame**. The duplication persists. The shared `last` timestamp means this is **not twice-speed playback**: the second callback often renders with zero elapsed time. The demonstrated defect is repeated expensive drawing/postprocessing work and duplicate scheduling.

The separate wildcard-message origin/source concern was already reported in CODE_REVIEW and is not counted again here.

**Correction direction:** use one owned RAF handle and/or generation token, make play idempotent, and cancel/invalidate callbacks on pause. Test repeated commands and pause/resume before callback dispatch, not only a clean play-then-pause path.

### P06 — Encoder exit code is ignored by the performance benchmark

**Low · reproduced for the exit-wait path.**

Source: [Aral pipeline benchmark](../../sources/books/Animation/projects/aral-sea/tools/bench-pipeline.mjs).

The encode phase does:

```js
await new Promise(r => ff.on('exit', r));
```

An encoder exiting with code 1 resolves the promise; the code ignores its value and prints `ENCODE DONE` plus throughput. The diagnostic evaluates this actual expression with an injected exit code 1 and confirms execution continues. The script also lacks a child-process `error` listener for spawn failure; that is a different failure path and was not newly spawned here.

This is a **developer benchmark**, not the authoritative finalizer. Its misleading success message should not be used as evidence of successful encoding. It encodes to a null sink, so the throughput measurement does not establish output-file validity even on success.

The script unconditionally clears a fixed `/tmp/realframes` directory and has no full `try/finally` around browser work. Do not run it against shared scratch state or treat it as a read-only inspection tool. It was **read, not executed** in this review.

**Correction direction:** reject nonzero/signal exits, listen for spawn errors, distinguish failed benchmarks in the output, use a unique temporary directory and close browser/process resources in `finally`.

## 3. Deeper project-by-project interpretation

### Black-box family: four distinct generations, with live dependencies between them

| Generation | Source construction | Important boundary |
| --- | --- | --- |
| [black-box](../../sources/books/Animation/projects/black-box/timeline.js) | Recorder travels along one long educational arrangement; smoothstep camera/subject offsets; original-rate voice assembly | A continuous trajectory does not imply continuous nonzero velocity: interpolation stops at teaching keys. This was not the accepted final geography solution. |
| [black-box-rebuilt](../../sources/books/Animation/projects/black-box-rebuilt/world.js) | Persistent pavilion, inspection trolley on a sampled rail, basin and complete recorder; illustrated people drawn on upright planes | More complete blocking/framing, but still an authored exhibit world. Wheels/subject can animate independently of measured travel; it is not the later terrain system. |
| [black-box-locations](../../sources/books/Animation/projects/black-box-locations/film.js) | Separate geographic sites and long transfers, shared recorder details, fitted camera and real water crossing | The render explicitly composites a second exposure during travel. It is not accurate to claim this generation has the journey revision's `motionBlending:false` implementation. |
| [black-box-journey](../../sources/books/Animation/projects/black-box-journey/world.js) | Shared analytic terrain/bathymetry, civil-work pads, river/coast, regional species, spatial instancing, modular sites, smoothed orientation | Removes picture blending, adds actual-orientation telemetry and stronger sightline/terrain checks. Those checks do not prove road-face direction or shared planting-corridor identity. |

The latest journey directly imports `drawPerson` from the rejected `black-box-rebuilt/world.js`. Its art utilities import Alexandria texture/random/batching helpers, and those dependencies have their own transitive timeline/art imports. **“Rejected project” does not mean “unused code safe to delete.”** Extract the shared primitives before archiving/removing implementation folders; do not copy newer film-specific choreography wholesale into a generic engine.

The shared field is a real strength: coastline, terrain normals, biomes, wetland and infrastructure pads are deterministic functions. Terrain uses a single nonuniform indexed grid, avoiding overlapping patch seams. Vegetation retains deterministic population records and groups instances into spatial cells. The implementation still samples a continuous heightfield into triangles, so analytic clearance is not automatically identical to raster/triangle clearance everywhere. No newly reproduced below-terrain camera collision is claimed in this pass.

Journey camera safeguards are substantive: homogeneous clipping for person bounds, corner-envelope fitting, quaternion hemisphere continuity, time-symmetric orientation filtering, conservative tree sightlines and actual quaternion telemetry. The browser regression samples meaningful pixels and source tests evaluate the actual fitted camera over 1,561 film frames. They are not proofs of all contact, texture, winding or traffic invariants.

### Original molasses production versus the rebuild

Read [original direction](../../sources/books/Animation/projects/molasses-flood/direction/timeline.js), [shot planner](../../sources/books/Animation/projects/molasses-flood/tools/plan.py), [audio preparation](../../sources/books/Animation/projects/molasses-flood/tools/prepare_audio.py), and [browser checker](../../sources/books/Animation/projects/molasses-flood/tools/check_browser.mjs).

The original's camera reaches its end pose within `min(1.1, shotDuration*.3)` seconds and then holds. The planner explicitly describes a transfer followed by a settle, so stationary portions are not a mysterious renderer failure. They conflict with the user's later demand for sustained motivated travel, which the separate rebuild addresses. Keep this distinction when interpreting the original passing timeline tests.

Original narration preparation checks source text, decodes whole takes, uses energy bins for estimated captions and frame-aligns programme duration. It is not phonetic alignment. The original browser check fails on collected errors/issues and tests repeatable seeks, but does not establish expressive acting or fluid realism. The rebuilt [audit summarizer](../../sources/books/Animation/projects/molasses-flood-rebuilt/tools/summarize-audit.py) ties frame summaries, final-file hash and recorded frame counts together, and explicitly distinguishes screen-space flow from aesthetic judgment. Those are useful reporting practices; they should not be generalized to older tools that merely log errors.

### Rejected character sample: technical output versus design acceptance

Read [sample source](../../sources/books/Animation/projects/character-style-test/scene.js), [exporter](../../sources/books/Animation/projects/character-style-test/render.mjs), and [rejection record](../../sources/books/Animation/projects/character-style-test/README.md).

This is an articulated **Canvas illustration**, with authored foot plants, geometric knees, facial marks and a 1.2% picture zoom. A `humanBillboardMeshes:0` flag does not turn Canvas into volumetric perspective characters, and `independentParts:true` is authored telemetry, not a scene-graph test. The user rejected its design and camera handling; its technical checks must not become an approval proxy for new Dario-led work.

The exporter checks bounded feet, writes 150 frames, handles encoder backpressure/error state, and tests out-of-order illustration determinism. Its publication order is weaker than a fully staged acceptance transaction: it renames the MP4 to its delivery name **before** the final seek-determinism check and audit/poster writes. A later failure can therefore leave a replaced movie without the corresponding final evidence. This is a source-only publication risk in a historical prototype, not a claim that its existing movie is corrupt.

## 4. Support-tool and ancillary-code review

### Reference frame audit

[Reference audit](../../sources/books/Animation/references/dario-character-camera/audit_frames.py) builds all-decoded-frame atlases, per-frame luminance/differences, HSV histogram change candidates and global/environment-masked affine flow. Its caveats correctly say these are **screen-space proxies**, not recovered camera geometry, full-resolution manual review or artistic approval.

Important limits:

- It stops on the first failed `cap.read()` without distinguishing normal EOF from early decode failure or comparing against an independent expected decoded count. “Every decoded frame” is the defensible guarantee, not unconditionally “every source frame.”
- It creates/reuses an output directory and does not clear/version prior atlas pages. Rerunning on a shorter source in the same folder can leave stale higher-numbered pages beside the new summary. Use an empty source-specific output directory today.
- It loads a fixed Linux font path and requires external NumPy/OpenCV/Pillow packages; it is not dependency-free/portable like the new read-only diagnostics.
- Whole-video `read_bytes()` hashing and retaining all per-frame dictionaries in memory are reasonable for this short reference but are scaling limits for large archives.

These are source-reviewed robustness limits. The supplied reference video was **not decoded or re-audited** in this pass, and no existing atlas is alleged to contain stale pages.

### Legacy speech assembly and Foley

[build_vo.py](../../sources/books/psychology-of-human-attraction/render/build_vo.py) sorts numbered clips, changes tempo, detects short-window RMS speech, merges close activity, retains small margins, caps pauses, inserts lead/gaps, pads to a requested minimum and peak-normalizes. `--total` is padding, not a hard cap: speech longer than that value is retained. Its speech map is energy-derived, not phonetic. A successful run with no matching clips could produce padded silence rather than rejecting an empty source set; future reuse should validate clip count/content first.

[polish_audio.py](../../sources/books/psychology-of-human-attraction/render/polish_audio.py) measures narration-only mouth RMS and adds seeded quiet Foley, which correctly avoids using Foley energy as mouth motion. It is fixed to the historical scarcity production (including 1,801 envelope samples and absolute sound times), not a general arbitrary-duration audio-preparation API. It has import-time I/O and should not be imported for unit discovery.

[Black-box audio preparation](../../sources/books/Animation/projects/black-box/tools/audio.py) lays the original selected takes at measured chapter offsets and writes explicit timeline/SRT metadata. Its fixed eight-input mix and hand-entered within-take pause boundaries are film-specific choices, not a generic speech aligner. This is a valid distinction from later originals-first retiming workflows, not a new allegation of missing words.

### External SFX mixing and provenance

[Aral mixer](../../sources/books/Animation/projects/aral-sea/tools/mix_external_sfx.py) and [Beringia mixer](../../sources/books/Animation/projects/beringia-crossing/tools/mix_external_sfx.py) decode local sources, normalize source RMS, optionally low-pass wind, place paragraph-index cues, loop/fade beds and duck from actual voice activity. This is substantially more explicit than dropping untracked sound beneath a video.

Their comments say equal-power loop crossfades, but the windows use **linear** ramps. For uncorrelated material this can dip energy at a seam; it is not an equal-power sine/cosine pair. This is a source fact, **not a listening-based finding that the current mix audibly clicks or pumps**.

The [Aral source manifest](../../sources/books/Animation/projects/aral-sea/audio/external/sources.json) records revisions, licenses, byte counts and SHA-256 hashes. The mixer itself does not read/check those hashes before decoding and records a narration hash, not a fresh per-SFX digest set, in its cue report. A separate whole-project provenance snapshot can compensate when actually used. Source-pinned metadata alone is not runtime input verification; no tampering or license violation is inferred here. The limiter can also alter narration sample values in a summed mix even when narration tempo is unchanged—those are different promises.

### Cue classification and editorial language

[gen_cue_classes.py](../../sources/books/editing/gen_cue_classes.py) combines chapter overrides, manifest host/word cues, voice energy and text regexes. Its semantic regexes are **English**, whereas the surrounding legacy studio includes extensive Hindi content. Hindi-only text therefore receives no corresponding English mood/light/semantic-class matches unless metadata overrides or voice energy determine an outcome. This is a language-coverage limitation to resolve before calling it language-independent editorial intelligence.

The script uses manifest descriptions only for single-word-frame detection; it does not use English prompt descriptions to derive mood/lighting. `neutral` is documented in the class list but the classifier's final fall-through is `story`. Existing cache-identity and cwd-import defects are already covered in CODE_REVIEW, not repeated as new findings here.

### Studio renderer, database scaffold and health route

[Studio scene](../../sources/books/psychology-of-human-attraction/public/studio/scene.js) is a code-drawn study/host, then [main](../../sources/books/psychology-of-human-attraction/public/studio/main.js) feeds that Canvas through a Three.js optical-printing stack and DOM overlays. It is not a spatial 3D actor world. Grain, blink, drift and cue timing are deterministic functions of time, while DOM content uses cached updates. Native fonts and CSS are explicitly gated; mouth movement is caption-driven in this old studio, not the later narration-envelope model. No browser/native Hindi shaping was tested here.

[Database schema](../../sources/books/psychology-of-human-attraction/src/db/schema.ts) defines **no tables**; [database initialization](../../sources/books/psychology-of-human-attraction/src/db/index.ts) creates a PostgreSQL pool and exports Drizzle. Its name/package template does not imply render jobs persist in PostgreSQL—the job persistence design was reviewed separately. The [health route](../../sources/books/psychology-of-human-attraction/src/app/api/health/route.ts) checks `select 1`, but missing `DATABASE_URL` throws during the imported module's initialization, outside the handler's `try`. Treat database health and studio rendering readiness as separate checks. No live database, Next build or typecheck was run.

### Patch assembly, captions and scratch scripts

[Bulbous-bow repair assembly](../../sources/books/Animation/projects/bulbous-bow/tools/assemble_review_fixes.py) splices deterministic ranges at the same programme times, updates the camera trace and records input/output hashes. This is not narration retiming or a crossfade between locations. It copies the ending-range audit as the assembled audit, so that file alone must not be treated as an independent full assembled-file review; the finalizer/whole-file checks remain necessary. Video, trace, audit and assembly metadata are not published atomically as one transaction.

[Alexandria subtitle burn](../../sources/books/Animation/projects/alexandria/tools/burn-captions.mjs) uses supplied font advances to choose line sizes and writes timed drawtext filters over a completed clean master. It intentionally produces a silent captioned picture for later muxing. It is hard-composed for 720×1280 and sixty seconds, not a generic subtitle service. The [voiceover pass](../../sources/books/Animation/projects/alexandria/tools/add-voiceover.py) is a separate explicit cue/trim/tempo assembly with loudness/decode/picture-hash checks.

Capture/timing helpers under Aral/Beringia are environment-specific developer tools: hard-coded ports/browser paths and limited samples are not portable project-serving or acceptance interfaces. `time-render.mjs`, for example, accepts `renderError` as completion of its wait but then assumes `window.setT` exists; errors are not reported through a structured benchmark result. They were inspected, not launched against guessed servers.

## 5. Verification, scope and remaining execution boundaries

Validation executed in this pass:

- **227/227 existing dependency-free Node tests passed**, with zero failures, cancellations or skips.
- **249 tracked non-locked/non-vendor JS/MJS files** passed `node --check`; the new diagnostic passed its own syntax check as well.
- **44 tracked non-locked Python files** passed AST syntax parsing, without executing their import-time side effects or writing bytecode.
- Strict integrity verification passed for **40 bundled files and 20/20 originals**, comparing the locked release to the session base commit.
- The new diagnostic produced identical observations in **two fresh Node processes**.
- All local report links resolve, and the production-path Git diff remains empty. Earlier report findings remain unrepaired.

Important boundaries:

- **No media was fetched, decoded, listened to, re-encoded or republished.** No packages or browser binaries were installed.
- Production source, database, historical QA/atlas files and protected originals were not changed. Only review documentation and diagnostics were added.
- Road/wheel/placement observations are scene-graph/math evidence, not new final-frame artistic review.
- Source excerpts from large historical renderers were targeted around construction, state updates and failure paths; this report does not claim line-by-line execution of every historical renderer, dependency or data file.
- Existing CI omission of later project suites, exact-count finalizer checks, unsafe old exporter paths and previous scene defects are already documented. Repeating them would not constitute additional coverage.

### Recommended order after the previously reported higher-priority issues

1. Correct road winding, then make the rendered curve and all setback queries share one geometric authority.
2. Version and structurally validate preview evidence before evaluating its contents; fail closed for missing/nonfinite data and empty coverage.
3. Fix signed travel heading and idempotent playback scheduling with focused pure regressions.
4. Make benchmark failures unmistakable, and isolate scratch output.
5. Verify SFX hashes at consumption time, isolate reference-audit outputs, and stage multi-artifact publication.
6. Run short native-resolution browser ranges covering roads, nearby trees, signed traffic, playback controls and representative captions before considering a full export.

The latest codebase has useful reusable math, provenance and authored camera tools. The remaining weakness is often **agreement between representations**—curve versus polyline, triangle winding versus intended surface, report counters versus real samples, render-loop intent versus queued callbacks—not simply missing code or insufficient object counts.
