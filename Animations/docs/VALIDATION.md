# Combined-system validation — 2026-11-25

These are tests of the **new root toolkit**, distinct from the historical source reviews. Results below were actually executed in the build workspace. No historical production approval was borrowed for the new demo.

## Animation skill and strict technical automation

- Full `npm --prefix Animations run check`: **110 JavaScript / 46 Python / 730 immutable hashes / 282 historical exclusions / 2 curated assets PASS**. Seventeen new JS tests cover requirement/audio preservation, unsupported draft lanes, explicit options, Node-only discovery, ordered execution, false/partial/mismatched evidence, source/artifact mutation, lock/symlink/output safety, exclusive drafting, failure exit codes, rerun freshness and skill discoverability. Test doubles are explicitly not render evidence.
- Actual `node tools/restricted-runtime.mjs tests/automation-pipeline.mjs` from `Animations/`: **PASS**. Native Canvas 160×284 / 30-frame silent and procedural-soundtrack runs, plus dimensional 160×284 / 30-frame silent run, through the actual CLI/Chromium/FFmpeg pipeline. All-frame scene inspection, sampled seek pixel/state equality and decoded QA passed. Existing-output refusal, malformed-timeline stop-before-export, previous-output preservation, lock release and final-without-human-gates rejection passed. [Recorded evidence](evidence/automation-pipeline.json).
- New [skill/runner](AUTOMATION.md) does not execute AI providers/TTS/ASR, acquire assets/models, invent measured speech, create approvals or claim human listening/visual/delivery acceptance. Synthetic technical fixtures were removed; no private narration or rendered binaries committed. Historical source/research coverage is unchanged. Older checkpoints below describe their own earlier executed scope, not current counts.

## Active 50,000-source-file request: usefulness register and 26 new reviews

- Full `npm run check`: **93 JavaScript / 38 Python / 730 immutable hashes / 282 historical exclusions / 2 curated assets PASS**. Eight new findings-test methods cover incomplete target/source-candidate counts, exact per-file prose reproduction, null unread judgments, full required-path export, executable/empty/ambiguous taxonomy, invalid utility/schema/baseline/request membership and tranche identity/no credential copying. Existing queue tests now distinguish immutable 84-file evidence from later live progress.
- [26 new source files](../research/audit/evidence/utility-tranche-26.json): **26 blobs / 66,563 verified bytes**, 8 implementation boundaries, 2 re-exports, 16 test sources read (not run). Each has authored useful/unsuitable/decision/required-change fields. Byte length, Git blob SHA1, UTF-8 and SHA256 rechecked from the local source cache ([executed evidence](evidence/usefulness-request-50000.json)).
- [Usefulness register](../research/audit/USEFULNESS.md): **852 actual source/text reviews / 53,380 pending**. The new request remains **26/50,000**, not complete. Old 826 reuse/risk/verification records are projected verbatim, not reread/reclassified automatically; unknown pending entries have no utility judgment. A full **54,232-path status/prose projection** was generated and counted in ignored cache, not committed or claimed as source reads.
- Current conservative source-extension heuristic (including regular executable blobs): **39,592 newly eligible code candidates at this request baseline**, not 50,000 verified source files. Docs/data/ambiguous formats are separate and still pending. The earlier queue is **110 reviewed / 4,890 pending**, with **0 additional child completions**. Counts do not imply runtime/rights or independence of generated/vendor/test paths.
- This update changes research tooling/tests/docs only. No browser/pipeline rerun, upstream code/test import, provider upload, account/telemetry call, model/font/media download, credential reuse/validation, human listening or approval is claimed. Previous browser/render evidence below remains historical; final gates unchanged.

## Previous 5,000-source-file + one-child checkpoint: first 84 reviewed

- Full `npm run check`: **93 JavaScript / 30 Python / 730 immutable hashes / 282 historical exclusions / 2 curated assets PASS**. Eight new campaign test methods exercise pinned selection, duplicates/stale/unknown/prior paths, count/identity drift, review membership/deletion, malformed source classes/hashes, cache corruption/symlinks, bounds and separate child expansion/text-completion requirements. This is local accounting validation, not proof of prose or upstream runtime.
- [Actual tranche](../research/audit/VOICE_IMPORT_REVIEW.md): **84 reviewed source paths / 84 distinct blobs / 168,093 verified bytes**, individually read and annotated. Split: 69 implementation boundaries, 7 re-exports, 5 type declarations, 3 constants/data. No upstream tests or fixture files counted. All 84 cached texts were independently rehashed via source-root verification ([executed checkpoint evidence](evidence/voice-import-campaign.json)).
- Campaign status **at that checkpoint**: **84/5,000 source files complete, 4,916 source files remaining; 0/1 additional submodules complete**; the [live campaign](../research/audit/campaigns/additional-5000-progress.json) includes later reviews. The queue is metadata, not 5,000 downloads/reviews. Overall ledger: **826 reviewed / 53,406 pending**, one previous expanded child and five unexpanded. Both `allSourceReviewed` and campaign `requestComplete` remain false.
- [Child blocker reconciliation](../research/audit/evidence/submodule-recheck-5000.json) matches all five exact Blender pins. No new host access, mirror, child tree/review or GitHub search was claimed; existing exact-pin search evidence was reused as historical evidence, not repeated.
- No active render/planner code changed. Browser/pipeline evidence below was **not rerun** for this research/tooling/docs checkpoint. No model/voice acquisition, ASR/TTS execution, measured alignment, native/WASM/GPU behavior, licensing or human listening acceptance is implied.

## Previous additional 500-source-boundary checkpoint

- Full `npm run check`: **93 JavaScript / 22 Python / 730 immutable hashes / 282 historical exclusions / 2 curated assets PASS**, now also running the research ledger and 500-batch metadata verifier. Six new Python test methods cover identity/count/class drift, duplicate/stale/unknown/empty inputs, missing/placeholder reviews, cache-byte corruption, path traversal/symlinks and honest submodule status.
- [500-file static evidence](../research/audit/REMOTION_BOUNDARIES_REVIEW.md): **500 paths / 493 distinct blobs / 189,017 verified bytes**. Each full source text was read; source byte length, Git blob SHA1 and SHA256 rechecked with `review_batch.py --source-root`. Split: 265 implementation boundaries, 45 re-exports, 29 types, 20 constants, 104 test sources, 4 test support, 33 fixtures. No upstream execution, new Remotion adapter or acquired test media.
- Ledger: **742 reviewed / 53,490 pending / 1 expanded / 5 unexpanded**, `allSourceReviewed: false`. Additional submodule acceptance is **not met**. [Exact-pin GitHub searches](../research/audit/evidence/submodule-recheck-500.json) returned no indexed match for each remaining child; blocked declared origins were not accessed. Search absence is not proof of mirror absence.
- No active planner/render code changed in this batch. Existing browser/pipeline evidence below belongs to the earlier checkpoint and was **not rerun** for this documentation/audit-only change. No actual TTS, narration, alignment or listening acceptance is implied.
- Metadata-only checks do not prove semantic prose, classification, original source reading, licensing or runtime safety. Optional byte hashing validates supplied cache content only. See the detailed report for known limits and source-local findings.

## Previous additional 100-source-file and script-only checkpoint

- Full `npm run check`: **93 JavaScript / 16 Python / 730 immutable hashes / 282 historical exclusions / 2 curated assets PASS**. Three new script-only planner/intent/handoff tests and two durable source-batch/submodule-blocker integrity tests.
- [New pinned runtime review](../research/audit/REVIDEO_RUNTIME_REVIEW.md): **100 additional TypeScript source/test/declaration paths**, 100 distinct blobs, **137,376 verified bytes**; disjoint from the earlier examples checkpoint. Individual contracts/risks/reuse/hashes retained. Upstream tests/source were read, not executed; no copied engine implementation, service call or audio acquisition.
- Offline audit: **242 reviews / 53,990 pending / 1 previously expanded child / 5 unexpanded**, `allSourceReviewed: false`. The requested **additional submodule remains unfinished** because declared Blender origins are outside the allowed network; [exact pins and resumption blocker](../research/audit/SUBMODULE_ACCESS_BLOCKER.md). Parent `.gitmodules` review is not child completion.
- Actual [workbench browser diagnostic](evidence/workbench-smoke.json) PASS: script-only option, seven-stage preparation/handoff, intent import/export round-trip, silent versus audible preparation, existing source conflicts, 21 questions, mobile bounds, no external requests or localStorage persistence. No script existence, actual audio generation, measured alignment or approval is claimed.
- Fresh restricted-runtime **preview-pipeline, final-pipeline, canvas-pipeline, migration-smoke, canvas-migration-smoke and player-smoke all PASS** after active planner/runtime fingerprint changes. These are synthetic diagnostic renders, not speech/creative/listening acceptance.
- The [script-only preparation](AUDIO_INTAKE.md#script-only-no-audio-supplied) is provider-neutral planning/portable handoff. TTS/provider execution, arbitrary imported stems/masters and visual-player audio remain unimplemented. No actual narration was generated or aligned by this checkpoint; final voice/word/ordered approval requirements are unchanged.

## 100-file/submodule and audio-intake checkpoint

- Full `npm run check`: **90 JavaScript / 14 Python / 730 immutable source hashes / 282 historical exclusions / 2 curated assets PASS**. Six new audio-intake regressions and three new submodule integrity/closure regressions. Node-only discovery still works without provider keys or npm engines.
- [Static batch identity/evidence](../research/audit/evidence/revideo-batch.json): **100 new semantic source/text path records** (97 child + 3 parent; 67 distinct blobs, 669,345 source bytes verified). One existing Revideo gitlink expanded and its complete non-media text scope reviewed; four child media assets excluded, no upstream installs/builds/provider calls/cloud/render execution. [Exact method/findings](../research/audit/REVIDEO_EXAMPLES_REVIEW.md).
- Offline audit verifier: **142 reviews / 54,090 pending / 1 expanded text-complete submodule / 5 unexpanded**. Added child source entries increase the denominator; this is not a 100-entry reduction of original pending work. Structural validity is not proof of review prose or runtime quality.
- Actual [workbench browser smoke](evidence/workbench-smoke.json) **PASS**, 21 fields, legacy audio defaults at ask, independent origin edits, intent/handoff import/export round trip, online/offline conflict, full-mix import limitation, narrow viewport, no network requests outside the local workbench and no approvals.
- Actual `tests/{preview-pipeline,final-pipeline,canvas-pipeline,migration-smoke,canvas-migration-smoke,player-smoke}.mjs` all rerun through `tools/restricted-runtime.mjs`: **PASS**. These verify synthetic plumbing/existing render modes and draft/player regressions, not new external-master/stem imports, audio generation, recorded speech or human listening.
- Provider-neutral audio source planning does **not** implement automatic acquisition, TTS/SFX service calls, microphone recording, arbitrary external-stem mixing or premixed-master passthrough. Full final voice/word/fresh approval requirements unchanged.

## Visual frame-player checkpoint

- Full check: **84 JavaScript / 11 Python / 730 immutable hashes / 282 historical exclusions / 2 curated assets PASS**. Four new controller tests cover canonical integer frames, bounded terminal time, explicit play/pause/restart, seek cancellation, disposal and draw-error shutdown.
- Actual [player browser smoke](evidence/player-smoke.json): Canvas and dimensional controls, shot jumps, frame stepping/seek, invalid seek, playback/pause/restart, inspection summary, narrow viewport and export capture isolation **PASS**. Same-context canvas bytes are unchanged when DOM controls are removed; no cross-context pixel identity is claimed.
- Actual native-path encode/seek/pixel QA, narrated-preview pipeline and synthetic-final pipeline rerun successfully after capture URL integration. Their refreshed evidence records remain synthetic technical diagnostics, not human speech/listening/creative acceptance.
- The source-authored `vector-path-demo` itself now passes actual all-frame inspection: **150 frames, no failures/warnings, same-browser seek capture equality**. This is inspection, not a rendered-film or human approval claim.
- Interactive viewer has **no audio playback**, render/write/approval endpoints, or timeline/media editing. Requested audio still uses the per-request export modes.

## Native path-authoring checkpoint

- Full check: **80 JavaScript / 11 Python / 730 immutable hashes / 282 historical exclusions / 2 curated assets PASS**. Seven new pure regressions cover per-path/frame point bounds, finite geometry, closure/fill/reveal semantics, pixel-length/aspect math, duplicate/closing segments, pure clocks and short-arrow geometry.
- Actual [path smoke](evidence/canvas-paths-smoke.json): **PASS**, 160x284 / 30 frames. Exact background/stroke/polygon pixels, partial/full reveal, actual seek equality, all-frame encode and full-decode silent preview QA. Invalid reveal preserves previous video; zero-reveal subject-only paths cannot satisfy marks.
- This is technical bounded-vector evidence, not automatic layout, imported SVG, handwriting/brush simulation, cross-driver/full-size performance, reference likeness or human creative acceptance. Other appearances remain blocked; final approval/audio rules are unchanged.

## Pinned Manim skill source-review checkpoint

- Added nine verified-Git-blob semantic records; all ten files in this pinned Manim skill subtree now have full static notes, including previously reviewed stitching. This does not cover the external Manim engine or the whole Hmzbo repository.
- Verified coverage: **42 semantic reviews / 54,093 pending source entries / 6 unexpanded submodules**. Inventory counts are unchanged. All source references remain tied to original commits/object IDs.
- No upstream preflight, dependency provisioner, Manim/LaTeX command or scene was run. Import readiness, speculative chapter/API behavior, rendering quality and inherited audio/stitch risks are not converted into runtime certification.
- Full checks remain **73 JS / 11 Python / 730 immutable hashes / 282 historical exclusions / 2 curated assets PASS**. Actual workbench, generated Canvas migration, native Canvas preview modes, original dimensional migration, root preview-audio and synthetic-final pipelines were rerun successfully after these checkpoints. This keeps runtime evidence distinct from the static upstream review.

## Native Canvas draft migration checkpoint

- Full check: **73 JavaScript / 11 Python / 730 immutable source hashes / 282 historical exclusions / 2 curated assets PASS**. Four new Canvas migration regressions cover explicit consent, effective shot selection/requirements, homogeneous-backend refusal, unsupported appearance/language/dimension, no asset/voice/word/approval imports, no dimensional rig and exclusive CLI creation.
- Actual [generated Canvas draft browser/encode/decode QA](evidence/canvas-migration-smoke.json): **PASS**, 2 shots / 150 frames, six boundary/middle samples, same-browser seek pixels equal, all-frame inspections and full video decode QA, no scene warnings. Requested 1080x1920 is deliberately downsampled to 160x284 for this diagnostic, not certified at full resolution.
- Source intent still leaves audio at `ask`; the test explicitly selects silent diagnostic export without changing that request. No fake script/voice/words/assets/approvals; final rendering still refuses the topic gate. This does not certify semantic authorship, human approval or unsupported mixed-renderer composition.

## Guided workbench checkpoint

- Full check: **69 JavaScript / 11 Python tests / 730 immutable hashes / 282 historical exclusions / 2 curated assets PASS**.
- Four new unit/actual HTTP regressions cover exact shot edits, retained metadata, pending approval/privacy state, resolver identity, route isolation, origin/header/content-type restrictions, malformed JSON and 256 KiB sized/chunked-body rejection.
- Actual [browser smoke](evidence/workbench-smoke.json): **PASS**. Seventeen fields, two independent shots, linked frame boundaries, unsupported backend preservation, per-request audio and import/download round trips. Invalid/currently unvalidated exports are disabled and duration changes do not silently retime shots. HTML-like user text stays inert; no external requests/localStorage writes in the fixture; 390 px viewport has no horizontal overflow.
- This milestone adds planning only: no project writes, media imports, scene rendering or approvals. It does not certify all browsers, full accessibility or creative acceptance.

## Provider-neutral agents, required media and native 2D checkpoint

- Full check: **65 JavaScript / 11 Python tests**, all **730 immutable source hashes / 282 historical exclusions**, and both curated asset identities pass. Isolated discovery tests copy only local tools/registry/metadata—no npm packages, browser, model or provider keys—and execute JSON context/capability/question commands successfully. These are CLI interoperability tests, not real Claude/Gemini/ChatGPT product certification.
- Catalog tests reject unsafe/duplicate paths, pending rights, missing basis/hash/size, modified/missing/uncataloged media and symlinks. The same-origin server serves the PNG/WAV with MIME/ranges and rejects mount traversal. Current originals total **96,287 bytes**; private recordings and disposable exports remain ignored.
- Actual [Canvas pipeline](evidence/canvas-pipeline.json): **PASS**, 2 native vector shots, 30 frames at 160x284; six boundary/middle inspections, no scene warnings, same-browser seek pixels equal. Silent, SFX-only soundtrack, synthetic-tone narration and full-mix exports all passed separate decode/spec/audio QA.
- Actual negative browser cases reject timeline mismatches, nonfinite vectors, wholly outside subjects and missing subject marks; empty soundtrack preserves previous output. Final rendering refuses missing topic approval and no approvals are created. Resolver tests preserve unsupported sketch/other-language requests as blockers.
- The browser actually decoded the committed 96x96 PNG to known RGB pixels and the WAV to 48,000 mono samples at 48 kHz. These are image/sync diagnostics, **not speech, listening acceptance or approved art**. Native shape primitives do not yet import external image/audio tracks.
- Native Canvas, existing dimensional preview/final pipelines, browser-protocol negative fixtures and explicit migration smoke were rerun under the new shared-asset fingerprints: PASS.
- New shared assets join runtime fingerprints intentionally, invalidating old approvals/QA. Full-size/long-duration performance, brush/rig/image imports, language shaping, cross-driver determinism and human creative acceptance remain untested/unimplemented as documented.

## Browser-adapter protocol checkpoint

- Full check: **54 JavaScript tests / 11 Python tests / 730 immutable hashes / 282 exclusions PASS**. Four new unit regressions cover runtime version/style/duration/dimensions/methods, structural JPEG rejection, finite snapshots and actual seek-pixel equality even with empty snapshots.
- Actual [protocol browser smoke](evidence/runtime-contract-smoke.json): **PASS**. Wrong version and missing capture method failed before the production callback. A stateful canvas fixture with constant empty actor snapshots was rejected for changed pixels. An absolute-time fixture passed at 160x284. These test-only canvases are not a registered/installed 2D production adapter.
- Migration browser smoke and actual preview/final render pipelines re-run under the stricter host checks: **PASS**. Migration still passes same-browser seek pixels and refuses final approval bypass.
- This change invalidates prior runtime fingerprints intentionally. Same-browser sampled pixel equality is stronger than transform-only sampling, but not all-frame, cross-hardware, language, creative or listening acceptance.

## Scoped migration / soundtrack checkpoint

- `npm run check`: **50 JavaScript tests, 11 Python tests**, all **730 immutable source hashes / 282 exclusions** pass. Six added migration tests cover explicit consent, strict lane/style/language/duration refusal, timeline preservation, no fake speech/assets/approvals, existing destination/symlink preservation, early unsupported rejection and real CLI usage.
- Actual [migration browser smoke](evidence/migration-smoke.json): **PASS**, two shots / six boundary-middle samples, real out-of-order pixel equality, no scene-inspection warnings, final gate rejection. Requested geometry was 1080x1920; the diagnostic explicitly downsampled to 160x284. Not full-film/performance/creative acceptance.
- Expanded actual [preview pipeline](evidence/preview-audio-pipeline.json): **PASS** for music-only and SFX-only soundtracks without any voice/word files, empty soundtrack/unknown cue rejection, plus existing silent/narrated/mix paths and source/audio/failure checks. The no-sound fixture explicitly disables implicit ambience (`bed: none`) as well as music.
- Actual [synthetic final path](evidence/synthetic-final-pipeline.json) re-run: **PASS**, with strict voice, ordered test-only gates and tamper rejection unchanged. No human approval or real listening acceptance is borrowed from this fixture.
- Static audit now records **33 semantic source reviews / 54,102 pending source entries / 6 unexpanded submodules**. Eleven complete shader-subtree files were byte-identity verified and read, not built or run.

## Intent / capability checkpoint

- `npm run check`: **44 JavaScript tests, 11 Python tests**, all **730 source hashes / 282 exclusions** pass after adding six intent/capability tests.
- Registry v1 validates eight lanes, copy-safe declarations and actual evidence-file paths. Intent tests cover strict schema/enum/interval/asset/rights rules, per-shot overrides, exact explicit backend preservation, unavailable integrations, non-speech audio limits and the root CLI.
- Registry data is declarative: existing synthetic evidence does not prove every style, language, hardware or scene. No automatic scene generation/migration, extra backend installation or production approval is claimed.

## Selectable preview audio checkpoint

Executed on 2026-11-25 after the planner checkpoint below:

- `npm run check`: **38 JavaScript tests, 11 Python tests**, all **730 source hashes / 282 exclusions** pass. Six new tests cover strict preview flags, audio/metadata contracts, early missing/estimated word rejection, unchanged final-gate requirements and root CLI errors.
- Actual Chromium/software-GPU/FFmpeg/Python mixer integration: **PASS** for silent preview without voice, narration-only and full mix. See [preview-audio-pipeline.json](evidence/preview-audio-pipeline.json). Checks include missing/stripped audio, stale sources, wrong requested mode, mismatched duration, silent voice, overwrite guards, preservation of previous output and scratch cleanup. No preview approval was manufactured.
- Re-ran actual [synthetic final integration](evidence/synthetic-final-pipeline.json): **PASS**, including ordered test-only gates, full decode/mix/AAC QA and media-tamper rejection. Its isolated test approvals were removed.
- Re-ran actual [browser smoke](evidence/browser-smoke.json): **PASS**, including out-of-order seek and actual canvas capture; the pre-existing cropped-sign warning remains unresolved.
- Audit ledger additionally passes with **22 semantic file reviews / 54,113 pending source entries / 6 unexpanded submodules** after ten pinned Hmzbo production/installation-file reviews; upstream scripts were not executed.
- Fixtures use synthetic tone/word labels, not measured speech. No real-voice listening, aesthetic acceptance, full-HD performance or production delivery is certified. Non-speech-only audio previews remain pending.

## Universal planner and audit checkpoint

The expanded planning/research change was tested separately on 2026-11-25:

- `npm run check`: **32 JavaScript tests and 11 Python tests passed**, plus all **730 immutable source hashes / 282 exclusions**. This includes the prior regressions plus seven planner tests and six audit-ledger tests.
- Planner tests cover independent axes, every selectable enum, actual/proposed routing, strict input validation, calibrated arithmetic, per-request preview selection, missing-audio-source/rights blockers, language/offline/caption warnings, an interactive seventeen-question session with retry, and real root/direct CLI invocation against the answer fixture.
- Audit tests cover inventory-versus-review separation, submodules, changed hashes/extra files, incomplete trees/pin mismatch, stale/missing review notes, media falsely counted as source review, and verification against the actual thirty-tree inventory.
- `python3 research/audit/audit.py verify`: coverage integrity passes; **12 semantic file reviews**, **54,123 source entries pending**, **6 unexpanded submodule references**. This is not exhaustive semantic completion.
- No upstream script/package was executed, no backend was installed, no new browser/media render or listening review was performed for this extension. Historical runtime results below were not rerun or promoted into fresh production acceptance.

## Original integration results (historical checkpoint)

| Check | Actual result | Evidence / limits |
|---|---|---|
| Root JS regressions | **25 passed** | `npm test`: project timing, unsafe paths, word bounds, empty QA evidence, terminal freeze, intentional stills, IK degeneracy/bone lengths, distance-driven stance, seekable route state, rounded route endpoints, original-tempo timing, actual HTTP GET/HEAD/ranges/methods/traversal/symlink containment, ordered/fresh approvals and script-word identity |
| Python alignment regressions | **5 passed** | `npm run test:python`; actual alignment function extracted through AST, no ASR/model/media needed; exact match, wrong script, missing boundaries, low coverage and syntax |
| Source archive identity | **730 verified; 282 excluded** | `npm run verify:sources`: exact source path sets, SHA256s and byte sizes; see `provenance/sources.json` |
| Active syntax/JSON | **44 JS, 16 Python, 14 JSON passed** | [`evidence/syntax.json`](evidence/syntax.json); excludes generated output, review data and caches |
| Actual combined browser | **PASS** | [`evidence/browser-smoke.json`](evidence/browser-smoke.json); a Books actor is in the studio scene, no nonfinite geometry, first/middle/last frame inspections, active marks, nonempty actual JPEG capture, invalid QA range rejection and out-of-order actor-transform equality |
| Actual demo H.264 render | **150 frames, 30 fps, 360×640, five seconds** | [`evidence/demo-render.json`](evidence/demo-render.json); all 150 frame scene inspections passed, encoder exited successfully; a real MP4 was generated locally but deliberately excluded from Git |
| Actual demo preview decode QA | **PASS** | [`evidence/demo-preview-qa.json`](evidence/demo-preview-qa.json); exact decoded count/specs, no detected blank or unapproved freeze; no audio expected in preview |
| Actual synthetic final-path integration | **PASS** | [`evidence/synthetic-final-pipeline.json`](evidence/synthetic-final-pipeline.json); temporary 30-frame rotating-cube scene plus oscillator audio, test-only ordered gate records, real Python mix, real AAC mux, final codec/decode/audio QA, and rejection of tampered final video |
| Missing approval rejection | **PASS** | Demo `render --final` exited 1 with `Missing or stale approval: topic`; no final demo authorization or fake human approval supplied |
| Original Books production | **Unchanged** | Original checkout `git ls-files --modified` remained empty; combined work was initially validated in isolation; it is now a regular `Animations/` folder in Books, with no nested Git repository |
| Publication layout | **Books branch, not a separate repository** | Per the user's revised request, `Animations/` is a regular folder on `arena/ee0ab61f-books`; no new GitHub repository is needed. See [GITHUB_PUBLISH.md](GITHUB_PUBLISH.md) |

## Actual runtime used

- Node 22.22.3, Python 3.11.2.
- Root locked Three 0.187.0 and Playwright 1.55.1.
- npm-installed Chromium 158.0.0 with bundled Linux libraries via the explicit restricted-runtime helper; software GPU.
- PyPI `imageio-ffmpeg==0.6.0` supplied the FFmpeg 7.0.2 executable; locked npm ffprobe platform package supplied ffprobe.
- Python audio dependencies: NumPy 2.4.6, SciPy 1.17.1, Pillow 13.0.0.
- No external ASR model downloaded, no real narration generated/recorded, no user/reference media imported.

Browser checks use actual rendering, not Canvas/WebGL stubs. Unit/alignment checks deliberately avoid needing a browser/model; their narrower scope is explicit. The earlier historical reviews used additional diagnostic stubs as documented in those reports; their counts are not added to the 30 root regressions.

## Known demo warnings / what was not accepted

- The decorative background sign `IDEAS INTO MOTION` is partially cropped by the narrow portrait framing. Scene inspection reports this warning across the 150-frame technical demo. It is **not** a waived delivery criterion or an approved look. Reframe/resize it before using the starter as a finished production.
- A representative actual decoded frame was inspected in the build workspace: the dimensional actor, attached facial features, studio room/ceiling/lights, furniture and captions are present. That observation is not a full-resolution human creative acceptance, complete contact/collision review or reference-quality judgment.
- The actor’s route/gait is inherited eased piecewise straight travel. Turns, stairs, uneven supports, planted feet and arm/prop contact still need project-specific review. Matrix finiteness and a straight-line gait regression cannot certify all contacts.
- Preview is silent. Its PASS is **not** an audio-delivery PASS.
- The synthetic final-path fixture validates mixer/encoder/gate/QA plumbing only. Its oscillator is not speech; its word labels and automated test-gate records are explicitly not measured human narration or human creative approval. The fixture and all its output/approvals are removed after the test.
- No chosen-topic narrated film, human listening pass, new real-voice alignment, external reference comparison, multi-shot production acceptance, 1080×1920 dimensional performance certification, complete alternate-studio browser film pass, or cross-machine pixel determinism claim is made.
- Supplementary active studio comparison/video/ASR helpers received targeted source hardening and syntax checks. They have not all received full end-to-end media certification. Historical unchanged originals are retained for audit, not advertised as fixed.
- The server is for trusted local authoring and preview access, not public authenticated hosting.
- Source licensing remains unresolved for blanket redistribution. Parent-repository inclusion is not a grant of rights.

## Reproduce

```sh
npm ci
npm run check
# Normal provisioned machine:
npm run test:browser
npm run animations -- render examples/dimensional-demo --overwrite
npm run animations -- qa examples/dimensional-demo --preview

# Restricted Linux x64 machine after the setup in INSTALL.md:
node tools/restricted-runtime.mjs tools/browser-smoke.mjs
node tools/restricted-runtime.mjs tools/animations.mjs render examples/dimensional-demo --overwrite
node tools/restricted-runtime.mjs tools/animations.mjs qa examples/dimensional-demo --preview
node tools/restricted-runtime.mjs tests/final-pipeline.mjs
```

Regenerated diagnostic evidence may change timestamps and GPU/codec-dependent pixels. Validate the current source fingerprint; do not treat a copied report as fresh approval. Root fingerprints include project source, active engine/runtime/tools and npm lock, not these descriptive documents or generated output. The toolkit is packaged as a regular folder in the existing Books branch; no new-repository creation permission is required.
