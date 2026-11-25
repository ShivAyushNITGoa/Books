# Repository analysis closure

Reviewed **2026-11-25** on `arena/ee0ab61f-books`, against base `653206fdd3e351fd42a7bbf4c3fe1ea4567dd848`.

## Result and meaning of “all analyzed”

**Every one of the 947 tracked files is now accounted for in a per-file evidence ledger.** The five review passes cover the repository's architecture, implementation, scene/runtime invariants, individual productions, supporting tools and remaining configuration/data relationships. This closes the tracked-file inventory and the source-review series—not a certification that every behavior works or every line has received independent manual approval.

- **666 text files:** read in full by the structural audit, with language-specific checks where available. Manual semantic investigation across the five reports is concentrated on first-party implementation, contracts, entry points and failure paths; automated full-text consumption must not be confused with manual line-by-line review.
- **281 binary assets:** inventory, sizes and SHA-256 identities only. No new download, media decode, listening, playback, image inspection, font parsing or archive extraction was performed. This preserves the requested media exclusion.
- Production code, approved originals, delivery metadata and media remain **unchanged**. Only reports and diagnostic artifacts were added.

### Main deliverables

| Artifact | Purpose |
| --- | --- |
| [Per-file coverage ledger](analysis/FILE_COVERAGE.md) | All 947 tracked paths, area, bytes and checks actually performed |
| [Machine-readable ledger](analysis/file-coverage.json) | Per-file hashes, text definitions/imports where applicable, scan summary and unresolved-reference candidates |
| [Closure diagnostic results](analysis/data-checks.json) | Example validation, subtitles, timeline/camera data and reproduced insert-character support gaps |
| [Inventory scanner](analysis/closure-audit.py) | Reproducible structural/reference audit; not a semantic approval engine |
| [Data/geometry diagnostic](analysis/closure-data.mjs) | Runs production validators and selected actual Three.js builders without a browser |

The ledger excludes the newly added, untracked review artifacts themselves. It describes the existing product snapshot, not ignored dependencies, ignored generated outputs, other branches or the contents of the binary ZIP.

### Independent completeness recheck

After the request to make sure each file is analyzed, a separate [coverage verifier](analysis/verify-coverage.py) checked the existing ledger **without regenerating it**. [Recorded result](analysis/coverage-verification.json): **PASS**, 947 unique entries for 947 tracked files, all 947 current hashes/sizes matching, no missing paths, duplicate paths or missing required per-type checks. It also syntax-checked all eight review programs. Nine [mutation tests](analysis/test-verify-coverage.py) pass, including rejection of missing/duplicate entries, changed content, missing files, missing syntax evidence, misclassification, unexpected entries and recorded parse failures.

```sh
python3 analysis/test-verify-coverage.py
python3 analysis/verify-coverage.py
```

This specifically verifies **per-file structural/identity coverage**. It does not upgrade that coverage into a claim of exhaustive manual semantic review. The media, archive and runtime exclusions below still apply.

## 1. Read the five reports as one analysis

| Report | Main responsibility |
| --- | --- |
| [REPOSITORY_ANALYSIS.md](REPOSITORY_ANALYSIS.md) | Project history, architecture, source completeness, ownership boundaries and initial operational risks |
| [CODE_REVIEW.md](CODE_REVIEW.md) | Editor algorithms, API/server/export paths, schema/data contracts, captions, geography and validation weaknesses |
| [SCENE_RUNTIME_REVIEW.md](SCENE_RUNTIME_REVIEW.md) | Production scene-graph reproduction of predator overlap, disconnected kelp, floe placement, gates, wheel phase and CSS generation |
| [PROJECTS_SUPPORT_REVIEW.md](PROJECTS_SUPPORT_REVIEW.md) | Journey roads/trees/traffic, fail-open preview evidence, legacy playback/export and remaining production/support construction |
| **This report** | Exhaustive tracked-path coverage, final data/reference adjudication, additional Aral grounding finding and verification boundaries |

Earlier findings remain open; these are **analysis reports, not repairs**. Passing the existing tests does not disprove the reproduced defects.

## 2. Remaining-file closure by subsystem

### Product families

- **Classroom engine, examples, locked release:** local procedural scene/actor rendering, project validators, SRT/audio preparation and portable rendering tools. The immutable approved bundle is a release reference, not the extension surface. Both tracked editable example projects pass the actual `validateProject` function. The frozen renderer and duplicated original assets were included in syntax/identity coverage without rewriting them.
- **Story extension:** declarative cast/scenes/props, its own validator, local English voice preparation, measured audio timing and separate scene rendering. Both tracked story examples pass the actual `validateStory` function. This is a second data/runtime contract, not an arbitrary configuration for the classroom engine.
- **Alexandria:** authored stage/camera timeline, procedural/texture art, caption metrics, batching, silent and narrated deliveries. Historical production hashes and QA claims are records; this pass did not newly decode those editions.
- **Black-box family:** four distinct production iterations—original, rebuilt, locations and journey—with substantial shared assets/audio but different geography and choreography. All four recorded camera traces were inspected numerically; each has 1,561 increasing time samples and finite camera/target coordinates. Large per-frame steps in the location/journey traces can be authored cuts; they are not automatically interpolation defects.
- **Bulbous bow:** shared regional heightfield and seabed, separately built facilities, ship and wave models, timeline choreography and final assembly. Its terrain sampling uses denser axes around the lab/dock and explicit subgrade clearance; it should not be reduced to an unsupported “floating indoor ocean” claim. Schematics and authored wave interference are explanatory illustrations, not hydrodynamic simulation evidence.
- **Molasses original and rebuilt:** distinct scene/geography/fluid implementations and delivery pipelines, sharing relevant production primitives but not one interchangeable accepted film. Rebuilt browser-check imports execute in page context, as adjudicated below.
- **Carrington:** authored stages, geographic/globe conventions, schematic storm paths, marine detail and electrically connected apparatus. Cable routing has explicit connection endpoints and rounded bends; apparatus/electrical detail modules were followed through these contracts. This is stylized explanatory geometry, not a physical MHD or power-grid solver.
- **Aral:** separate sites/inserts, geographic reference data, authored shot/lens direction, actor IK, word captions and externally sourced SFX. Remaining inserts and architecture helpers were inspected; the grounding defect below is additional to the already reproduced gate/QA weaknesses.
- **Beringia:** inherited production primitives plus its own environments, migrations, map state, narration and word timing. Existing caption/map/environment findings still apply. The original absence of project-level direction/production documents is not evidence that the script itself is lost; narration content is in its JSON data.
- **Character-style prototype:** retained historical sample, explicitly rejected as the style target. Its existence is not approval to reuse flat characters for the newer Dario-led direction.

### Other tracked files

- **Legacy Next studio:** ten TS/TSX files plus public runtimes, Node/Python render tooling, voice preparation, CSS, package/config and database scaffolding. The current home page renders the studio; the database schema is empty scaffolding rather than proof of persisted render jobs. `DATABASE_URL` is required at database-module import. Drizzle's JSON points at a local development database independently of that runtime environment variable; deployment must intentionally reconcile the two. No connection was attempted.
- **Editing/root Python:** render construction, cue classification, splitting and verification are covered in the implementation/support reports; root and `editing/` versions are not assumed equivalent. Prompt/specification documents supply editorial intent, not executable validation. The English cue classifier's limits and split/cache/verification concerns are already recorded.
- **Build/CI/configuration:** pinned Animation lockfile, scripts, Python requirements, TypeScript/ESLint/PostCSS/Next configuration, Git attributes/ignores and the single workflow were included. Git attributes protect approved byte identities. Animation ignores generated output and dependencies. The workflow separates dependency-free verification from browser/export work and pins GitHub actions by commit. Its declared browser jobs are not evidence that those jobs ran in this review. Legacy Next has a package manifest but no tracked dependency lockfile; do not transfer Animation's lockfile guarantee to it.
- **Data, captions and stored QA:** all 103 JSON files parse. Four source examples additionally pass their production validators. Twenty-two SRT files have positive, nonoverlapping scanned intervals and parse with the supplied parser. This does **not** prove transcription accuracy or acoustic alignment. QA snapshots, camera traces, captions, manifests, geodata, amplitude arrays and production records have different schemas; valid JSON alone is not schema conformance.
- **References, notices and prompts:** text analyses/CSV/credits/licenses were inventoried alongside the source. Existing reference analyses are prior author/reviewer evidence, not media newly inspected here. Three.js/font notices and the distinction between open-source dependencies, generated assets and user-supplied study material are important; no blanket redistribution approval follows from a local filename or bundled credits.
- **Top-level audio/video and legacy ZIP:** all present tracked paths have byte identities in the ledger. The archive was not extracted; its potentially duplicated internal source is **not** claimed as a separately reviewed project.

There are no unassigned tracked paths: the ledger—not just this family-level summary—is the exhaustive accounting.

## 3. Additional reproduced finding: Aral insert actors lack support

**C01 · Medium · actual production scene-graph reproduction.**

Files: [market](../../sources/books/Animation/projects/aral-sea/world/inserts/fish-market.js), [ground station](../../sources/books/Animation/projects/aral-sea/world/inserts/ground-station.js), [canal](../../sources/books/Animation/projects/aral-sea/world/inserts/canal-tree.js), [route interpretation](../../sources/books/Animation/projects/aral-sea/cast/motion.js), [actor construction](../../sources/books/Animation/projects/aral-sea/cast/actor.js), [world integration](../../sources/books/Animation/projects/aral-sea/world/index.js).

Route tuples are `[time, x, z, y]`. These inserts place actor roots at elevations `.7` or `.8`; the actor constructor and gait put planted shoe bottoms approximately at **root Y**, not root Y minus those elevations. There is no ground projection in `Actor.update`.

The diagnostic builds each actual site separately, runs `update(280)`, updates world matrices, excludes actor meshes from support queries and casts down from each shoe-bottom height against opaque solid scene meshes. It finds:

| Actor | Shoe bottom Y | Highest intersected opaque support Y | Vertical gap |
| --- | ---: | ---: | ---: |
| Market vendor | .800 | −.080 | **.880** |
| Market buyer | .800 | −.080 | **.880** |
| Ground technician | .700 | −.080 | **.780** |
| Canal walker | .800 | .150 | **.650** |

Both feet reproduce each value. The marketplace tables do not underlie the sampled feet. The canal walker is also positioned in the canal rather than on its service path at `x=4.2`; the opaque support query hits the channel base. Transparent shader water was deliberately excluded, so `.650` is the gap to that solid—not a claim of `.650` clearance above the visible water surface. The water plane is authored at `.18`, still well below the shoes.

These sites are wired into `buildWorld` and the authored shot-selection vocabulary. The sample at 280 s establishes model-space support geometry; it does not assert all four actors are simultaneously in the active rendered shot at that instant. Their route elevations are constant in the supplied definitions, not an isolated numerical excursion.

**Impact:** physically unsupported cast in additional inserts, despite finite transforms and self-reported ground-contact telemetry. **Recommended repair:** set route elevations from the actual walkable surface, relocate the canal walker onto the intended bank/path, and validate feet against non-actor world support. Check the selected camera ranges before accepting the visual result. No production fix was applied.

**Limits:** Canvas is stubbed only for texture creation; this is not pixel inspection, a browser screenshot, shader compilation or a newly decoded delivery-film defect.

## 4. All six missing-reference candidates adjudicated

The literal scanner found **928 reference candidates**, with six unresolved paths. They do not represent six equivalent runtime failures.

| Candidate | Adjudication |
| --- | --- |
| Aral `delivery/index.html` → `aral-sea-revision-8.mp4` | Absent local video. README and production data explicitly say no full export has started. This delivery landing page cannot play from this checkout; it is not proof of a failed completed export. Use the project interactive preview, not this placeholder, for current review. |
| Beringia `index.html` → `DIRECTION.md` | **Genuine broken documentation link.** The local direction document is absent. Low-priority navigation/documentation defect; film rendering need not fail because of it. |
| Rebuilt molasses `tools/browser-check.mjs` → `./engine/geometry.js` | **False positive under Node-file-relative interpretation.** Import occurs inside `page.evaluate`, after navigation to the project page; the module exists relative to that document. |
| Same checker → `./world/geography.js` | Same page-context resolution; **not** a demonstrated missing runtime import. |
| Legacy vendored `GTAOPass.js` → `../math/SimplexNoise.js` | Missing optional vendor dependency. A search finds no first-party caller of this pass in the checked-in application. The optional module is not independently importable as bundled; no current application outage established. |
| Legacy vendored `SSAOPass.js` → `../math/SimplexNoise.js` | Same incomplete optional-vendor surface; distinguish it from the active studio import graph. |

This scanner does not model every import map, dynamic URL, template literal, server root, generated resource or dependency-package export. In particular, `fetch`, texture loads and audio URLs resolve through their browser/document/call-site context. The machine-readable resource list deliberately records that limitation; it also includes harmless `document.fonts.load` strings that are not filesystem URLs. It is not a universal link checker.

## 5. Remaining data-contract observations

The final diagnostic validates the four examples with their respective production validators, parses all 22 tracked subtitle files and numerically examines the four black-box camera traces and ten narration/timeline JSON records matching its declared filter.

- **No invalid or overlapping caption intervals** were found in those ten timeline records. Beringia has no inline `captions` array in its narration file; its separate word-caption data is the relevant rendering contract and retains the earlier reviewed inclusive/exclusive defect.
- Nine sampled narration/timeline records have exact declared frame-duration agreement. Beringia declares `514.304348 s`, `24 fps`, `12,343 frames`: a **0.304352-frame / approximately 12.68 ms** discrepancy. This is a subframe quantization difference, not proof of a materially truncated film.
- Finite camera traces and increasing times are necessary but insufficient for composition, occlusion, terrain clearance or motivated cuts. Those require the authored shot boundaries and actual framing, not a generic distance threshold.
- **Aral revision labels disagree:** README and top-level preview QA say revision 8, while `production.json` still declares revision 7 and points `currentEvidence` at a revision-2 directory whose `preview-qa.json` declares revision 3. This is metadata/navigation drift, not evidence that all older records are fraudulent. A consumer must select one authoritative source snapshot and revision rather than inferring “latest” from a folder name. Do not rewrite old QA history to conceal the mismatch.

No historical QA “PASS” field has been promoted to a fresh browser or media acceptance result.

## 6. Verification actually run

| Check | Result | What it establishes |
| --- | --- | --- |
| Full tracked inventory | **947/947** | Every tracked path has a coverage record |
| Text / opaque binary split | **666 / 281** | Scope of structural versus identity-only inspection |
| All tracked JS/MJS `node --check` | **339 passed** | Syntax only, including frozen/vendor files |
| All tracked Python AST parse | **46 passed** | Syntax/AST only; no imports or production side effects executed |
| All tracked JSON parse | **103 passed** | JSON syntax, not full application schemas |
| HTML tokenization | **22 files** | Literal references collected, not rendered or standards-validated |
| SRT timestamp scan and supplied parser | **22 passed** | Basic timing/parse consistency only |
| TS/TSX | **10 structurally scanned** | **No typecheck or Next build** |
| Actual example validators | **4 passed** | Two classroom projects and two story projects |
| Current dependency-free Node suites | **227 passed, 0 failed/skipped/cancelled** | Existing main/project unit and server tests |
| Strict original/base lock verification | **40 bundled; 20/20 originals passed** | Protected identities match the approved lock/base checks |
| Production diff against session base | **Empty** | No tracked product changes |

Commands for reproducing this closure:

```sh
python3 analysis/closure-audit.py
node analysis/closure-data.mjs
node --test --test-reporter=spec Animation/tests/*.test.mjs Animation/projects/*/tests/*.test.mjs
node Animation/tools/verify-lock.mjs --strict-originals --base 653206fdd3e351fd42a7bbf4c3fe1ea4567dd848
git diff --exit-code 653206fdd3e351fd42a7bbf4c3fe1ea4567dd848 -- Animation psychology-of-human-attraction
```

Successful diagnostic exit means **the diagnostic ran**, not “the observed defects were fixed.” Outputs remain small text review artifacts; no dependency trees, contact sheets, rendered video or large datasets were added.

## 7. Work that is intentionally not claimed

- Independent manual line-by-line approval of all third-party code, frozen duplicates or generated data rows.
- Media listening/playback/decode, new frame-by-frame film inspection, font or ZIP internal review.
- Chromium/WebGL execution, shader compilation, real Canvas typography/raster/layout, screenshot comparison or new full exports.
- Next.js installation/build/lint/typecheck, live PostgreSQL checks, external TTS, network API validation or security certification of the dependency supply chain.
- Exhaustive runtime resource resolution or all-platform/browser/codec reproducibility.

These are explicit remaining **verification scopes**, not forgotten tracked paths. They require different evidence and, for media, permission to expand the exclusion. With that boundary, the repository-wide source/inventory review is closed; the next productive step is prioritized repairs and regression tests rather than another unbounded inventory pass.

## 8. Suggested repair order

1. Fix correctness and failure-propagation defects already reproduced: Beringia caption slicing, editor/render path consistency, server input validation and encoder-exit handling.
2. Make QA fail closed: required evidence arrays/counts, finite numeric fields, source identity and authoritative revision metadata.
3. Correct scene invariants: downward roads, tree/curve consistency, tail-first traffic, detached/overlapping environment objects, Aral gates and newly measured insert support gaps.
4. Add targeted regressions for each finding, then run short real browser/render ranges and visual/audio review before expensive full exports.
5. Clean up placeholder/broken delivery and documentation links and either complete or remove unused partial vendor modules—without modifying frozen originals.
