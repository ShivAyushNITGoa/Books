# Provenance and active adaptation ledger

## Pinned inputs / immutable archive

| Origin | Commit | Included | Excluded |
|---|---|---:|---:|
| `ShivAyushNITGoa/Books` | `653206fdd3e351fd42a7bbf4c3fe1ea4567dd848` | 666 text/source files | 281 media/binary assets |
| `codewithsiddique-04/3d-video-studio` | `f26f4d7f38cf2629072e5d93bf4a867d3b57fb75` | 64 text/source files | 1 JPEG |

Full relative paths, sizes, SHA256s and exclusion statuses are in `sources.json`. `npm run verify:sources` checks the exact 730-file source set, bytes/hashes and excluded-path absence. Books files came from the checked-out tracked tree at that commit; studio files came from a complete verified GitHub blob tree pinned to its commit. No repository history, dependency tree, model, archive, media or credential file is included. UTF-8 source embedded in a `.js`/HTML file remains source, not an imported standalone asset.

`sources/` files are byte-identical and historical. New fixes belong in active code. Existing Books production source, frozen originals and manifests in the original checkout have not been changed.

## Active code derived from Books

- `engine/dimensional/{actor,motion,geometry,math}.js`: extracted from `Animation/projects/aral-sea/{cast,engine}/`. Updated relative imports, moved the seating constants out of project-world code, and changed geometry to import root npm `three` instead of vendored r170.
- `engine/dimensional/constants.js`: exact seating proportions isolated from Aral `world/common.js`.
- `engine/dimensional/math.js`: strengthened degenerate two-bone IK forward/pole fallbacks for coincident endpoints and parallel poles; regression tests verify finite results and segment lengths.
- `engine/{rounded-route,timing}.js`: original reusable Books production helpers; kept separate from project-specific actor routes.
- Root export/server design reuses Books' principles (containment, deterministic capture, source identity, encoder backpressure, temp ownership), not an unmodified incompatible classroom/story CLI.

This does not migrate every bespoke actor or prove every original gait/contact is correct. The inherited piecewise route/gait is for authored support surfaces; curved turns, stairs and ground contacts need project-specific review.

## Active code derived from 3D Video Studio

`studio/` begins as a non-media copy of the 64-file snapshot, **except `engine/film.mjs` is deliberately omitted from the active tree**. The original remains in `sources/studio/engine/film.mjs` for audit; the supported replacement is root `tools/animations.mjs` and `tools/production.mjs`.

Changes relative to the immutable studio snapshot:

- `engine/src/core.js`: dimensional projects can explicitly select manifest dimensions before import; studio treatment retains canonical 1080×1920. Added measured-caption setter and strict finite/ordered/in-bounds/positive-step QA ranges. Existing cast, cars, props, sets, stage, depth passes and shot API otherwise retain their original contracts.
- `engine/src/captions.js`: normalized caption drawing to the 1080×1920 design grid so dimensional preview dimensions scale properly.
- `kit/words.py`: require sufficient alignment coverage and matched boundary words instead of extrapolating outside the recording; validate bounded positive ordered intervals before writing output.
- `tools/video_qa.py`: include terminal frozen runs and return nonzero for known reported failures/spec/audio absence. Root QA remains the supported general pipeline; this helper is supplementary/historically formatted.
- `tools/vidmetrics.py`: reject non-30fps references instead of applying a hidden wrong timebase.
- `tools/compare_video.py`: missing required dissolves/captions fail; detail ratio defaults tightened.
- `engine/audio/mix.py`: reject unknown/wrong-kind sound cues, invalid cue ranges, silent/nonfinite voice and silent/nonfinite master before writing delivery. The inherited procedural library/score/ducking/limiter and its notice are retained.

The original setup scripts, worksheets and specialized look tools remain available, but root documentation takes precedence over their historical `film.mjs`/setup instructions. Do not imply that every supplementary reference metric has become a mandatory calibrated acceptance test.

## New integration / procedures

- `engine/browser/adapter.js`: shared capture, scene inspection, marks, source-sized canvas, measured caption, sound-cue and seek-test contract.
- `templates/dimensional/` / `examples/dimensional-demo/`: Books actor placed in the studio's shared dressed set, with motivated camera movement and explicit technical-demo status. `sets.js` starts from studio's reusable hero-set template.
- `tools/{contracts,projects,server,production,animations}.mjs`: strict root schema, ordered source/evidence-bound approvals, mounted realpath-contained server, actual browser capture, owned-temp audio assembly, encoding, fresh-video QA.
- `tools/browser-smoke.mjs`: actual browser integration evidence, not mocked geometry or human acceptance.
- `tools/restricted-runtime.mjs`: explicit optional Linux x64 dependency locator for npm/PyPI-only build environments; no binaries committed.
- `tests/`: timing, paths/ranges/HTTP, gate freshness, words, IK/foot distance and terminal freeze regressions.
- Root README, synthesis, workflow, contract, install, validation and license-status documents describe the supported combined system.
- `docs/reviews/`: historical Books/studio review reports and their non-media analysis evidence were copied from the completed review workspace. Markdown links were rebased to this repository’s immutable snapshots/evidence; recorded JSON hashes/results remain historical. Their harnesses may assume original Books directory placement and are **not** root regression commands. Do not treat their old project pass counts as new combined-engine test counts.

## Universal planning / expanded research checkpoint (2026-11-25)

- `tools/workflow-planner.mjs`: original advisory questionnaire, strict answer validation, explainable backend routing and resource arithmetic. Root CLI exposes `plan`; no renderer, dependency, approval or source snapshot is replaced.
- `docs/universal/`: independent selection axes, per-request silent/audio preview choice, actual/proposed capability boundaries, processor/resource guidance, future adapter/worker contracts and implementation order.
- `research/audit/`: pinned metadata inventories of thirty external trees, separate manually written semantic notes, coverage verifier and three discovery-only candidates. Inventory is not a source mirror or evidence all files were read. No upstream implementation/media/dependency tree imported into active code.
- `tests/workflow-planner.test.mjs` and `tests/test_research_audit.py`: offline planning and ledger regressions, separate from upstream runtime/visual certification.
- Root README, workflow and planner follow per-request preview choice: silent or with audio; ask if unspecified. Silent/narration/full-mix previews are now implemented and tested in the supported root pipeline; non-speech soundtrack preview support was subsequently added below.

## Selectable root preview audio (2026-11-25)

- `tools/render-options.mjs`: explicit silent/narration/mix preview selection, strict render option parsing and shared metadata/stream consistency checks. Final renders cannot be downgraded through preview options.
- `tools/production.mjs`: narrated previews share the validated root capture/mixer/mux path without claiming final approval. Metadata records actual audio cues and audio mode; QA checks requested audio, missing audio and unexpected audio in silent output.
- `tools/projects.mjs`: voice evidence wording now applies to preview/final audio; runtime fingerprints include active `studio/engine/audio` code and pinned Python requirements. Existing runtime approvals/QA become stale intentionally.
- `tests/preview-audio.test.mjs`, `tests/preview-pipeline.mjs`, `docs/PREVIEWS.md`: new unit/preflight/CLI tests, optional real synthetic integration and usage/limits. No upstream implementation or private media imported.

## Versioned intent / capability declarations (2026-11-25)

- `capabilities/backends.json`, `tools/capabilities.mjs`: original v1 registry and strict validation for eight actual/proposed lanes, explicit dimensions/limits/dependencies/audio modes/evidence and limitations. No upstream backend is installed by declaring it.
- `tools/intent.mjs`: original v1 audience/goal/asset/shot/override validation and explanatory resolver. Explicit backend/dimension mismatches are reported, not silently replaced; contract validity never grants rendering or approval.
- Root CLI exposes `capabilities` and `intent`; planner primary recommendations include the authoritative declaration. Runtime fingerprints now include capability source data.
- `tests/intent.test.mjs`, `docs/INTENT.md`, source-only example intent: schema/asset/interval/enum/limits/rights/no-substitution and actual CLI tests. Scoped explicit draft migration was subsequently added below; detailed adapter proofs and new renderers remain pending.

## Scoped draft migration / non-speech preview (2026-11-25)

- `tools/migrate-intent.mjs`: original explicit draft planner/generator for dimensional/stylized/English requests. Exact frame boundaries and normalized intent are retained; unsupported choices/existing destinations refused. No asset/media import, fabricated words, automatic approval or semantic scene authorship.
- `studio/engine/audio/mix.py`: active mixer adds explicit non-voice processing for preview soundtracks, fixed documented reference gain staging and no speech ducking. Default/final voice validation is unchanged; empty/nonfinite mix still fails. Immutable `sources/` copies are untouched.
- Root CLI/render/options/QA/capability/intent contracts now accept preview-only `soundtrack`; final rendering still cannot be downgraded or authorized by preview options.
- Six migration unit/CLI regressions and actual downsampled browser smoke; expanded preview integration exercises music/SFX without voice/words, empty/unknown sound rejection and existing final regression.
- Eleven more Hmzbo shader-subsystem files statically reviewed with verified upstream Git blob identity; no upstream script/compiler/shader was run or integrated.

## Browser adapter conformance seam (2026-11-25)

- Original `tools/runtime-contract.mjs` plus host integration: validate actual browser adapter identity/methods/canvas size against the reloaded strict manifest; reject malformed JPEG payloads before encoding; compare both finite nested snapshots and actual JPEG bytes after out-of-order seeking.
- Four pure regression tests plus real temporary browser fixtures reject wrong version, missing API methods and hidden pixel state with empty snapshots. Existing migration/preview/final pipelines pass again.
- No new backend is registered; test-only Canvas fixtures do not claim 2D production readiness. JPEG marker checks do not replace codec decoding/spec QA. Pixel equality is sampled/same-browser, not a cross-device determinism guarantee.

## Provider-neutral discovery, required media and native 2D (2026-11-25)

- Shared root/toolkit AGENTS instructions, Claude/Gemini/Copilot pointers, original `agent.json`, read-only `context` and portable handoff template. No provider SDK/key/hosted-model dependency added. Production imports are lazy so discovery works without npm packages. Optional context hashes approval sources but does not emit media/evidence/reviewer contents or grant approvals.
- The user explicitly permitted required repository media. Historical snapshots/exclusions remain unchanged. Active `.gitignore` permits curated media only in `assets/fixtures/`; original PNG color blocks/WAV sync clicks (96,287 bytes total) have exact hashes, provenance and limited use in the catalog. No third-party/private recording imported or license grant for inherited material implied.
- Original asset verifier/generator and same-origin `/_assets/` mount. Curated bytes participate in runtime fingerprints. Missing/changed/uncataloged/oversized/pending-rights/symlink assets fail verification; checks do not substitute for legal review.
- Original `engine/canvas/` vector contract/adapter and explicit `canvas-2d` starter. Native circle/rect/line/English text, bounded geometry/shape counts, exact timeline IDs, full-frame state reset, marks, clipping warnings and common captions/audio/host QA. No flattened 3D cast, upstream Canvas engine or brush/rig/image importer. Dimensional remains default; at that checkpoint migration was dimensional-only, subsequently extended below.
- Actual low-resolution two-shot/four-audio-mode pipeline and failure regressions, plus actual curated PNG/WAV decoding. Synthetic tones are not speech and no human approvals or universal AI/model/runtime certification are invented.

## Guided planning workbench (2026-11-25)

- Original static `ui/` form/shot editor, pure editing helpers and Node-only planning server. Reuses canonical questions, strict planner, capability registry and intent resolver; no frontend library, provider SDK, third-party assets or media introduced.
- Explicit JSON imports/downloads, per-request audio, independent shot overrides, integer boundaries, blockers/warnings and portable handoff. Current revision checks avoid stale export evidence; unvalidated/invalid edits disable downloads. No automatic retiming, localStorage, project writes, rendering, asset import or human approvals.
- Explicit route allowlist, no repository/project mount, same-origin/custom-header JSON POST, bounded bodies/timeouts and self-only script/style/connect CSP. No iframe-blocking header, so normal preview embedding remains possible.
- Four unit/HTTP regressions and actual desktop/mobile browser editing/import/export negative fixtures pass. UI screenshots remain ignored diagnostics; only non-media result evidence is retained.

## Native Canvas draft migration (2026-11-25)

- Original migration extension chooses the requested homogeneous root renderer explicitly: 3D stylized dimensional or 2D minimal/technical Canvas, English only. Mixed backends, incompatible effective overrides, unsupported languages/appearances/bounds fail before creation.
- Canvas generator supplies only absolute-time vector placeholders/exact shot intervals and an `UNAUTHORED DRAFT` label. No dimensional actor/set, imported media, voice/estimated words, semantic story generation or approvals. Normalized source intent and unmet requirements are preserved.
- Four new unit/CLI regressions and actual two-shot 150-frame diagnostic pass browser inspection/seek pixels/render/decode QA; final-gate rejection remains. The test's explicit silent mode does not overwrite preserved per-request `ask` intent.

## Complete pinned Manim skill subtree review (2026-11-25)

- Nine further files were fetched through GitHub Git blobs, verified by Git object identity and read completely, with per-file SHA256/role/contract/risk/reuse/verification notes. Together with the prior stitch review, this closes only the ten-file Manim skill subtree, not the Manim engine or whole upstream repository.
- Durable review flags unpinned/provisioning preflight, optional-tool false readiness, fps/no-audio mismatches, non-enforced layout heuristics, unverified chapter/API claims, history/randomness and inert/ambiguous troubleshooting recipes. No upstream code/installer/engine or media was executed/imported into the active runtime.
- Audit now records 42 semantic files with 54,093 source entries plus six submodules still pending. The native Canvas implementation remains independent; Manim remains proposed.

## Original bounded vector paths and arrow helpers (2026-11-25)

- Original `engine/canvas/paths.js` adds bounded straight-segment geometry, pixel-length reveal, closing/fill rules, duplicate-segment safety, pure clocks and aspect-aware arrow construction. No external SVG engine, brush assets or third-party code imported.
- Active Canvas validator/adapter enforces aggregate budgets, finite geometry and full-fill semantics; actual revealed bounds drive drawing/inspection, and fully hidden paths cannot count as subject marks. Frame callbacks receive output size for derived geometry. Zero-length line shapes are now explicitly rejected.
- Seven pure regressions and actual pixel/seek/encode/failure checks; source-authored `examples/vector-path-demo` reuses the same geometry for pulse and trace. It is not a creative approval or narration. Existing source snapshots and required-media catalog remain unchanged.

## Licensing boundary

No global MIT relicense has been applied. See `LICENSE_STATUS.md`, the retained Three vendor notice and studio audio `LICENSE-third-party.txt`. Inclusion in the parent Books repository is not a grant of rights. Obtain permission before public redistribution or replace any source not covered by existing rights.

## Visual player (original active code)

`engine/browser/{playback,player}.js` are original pure-clock/DOM visual preview controls, not copied upstream player code. Active templates and two source-authored examples opt in after adapter installation; root capture uses `?capture=1` to omit controls. Four controller tests plus actual Canvas/3D browser diagnostics cover bounded seeking/playback and presentation isolation. No audio playback, project mutation, render launch or approval capability is added. See [scope/evidence](../docs/PLAYER.md).

## Revideo text/submodule audit and original audio intake

[100 additional pinned source/text path reviews](../research/audit/REVIDEO_EXAMPLES_REVIEW.md) cover 97 child examples plus 3 parent scaffold files; the existing Revideo gitlink is now expanded/text-complete in the research ledger (no new Books Git submodule). Child media/dependencies/runtime/license acceptance are separate. No upstream implementation was installed/executed/copied into the engine. Original `tools/audio-plan.mjs` adds provider-neutral per-request source intake to CLI/intent/workbench; it is advisory, not a downloader/generator or external master/stem mixer. Static audio-container/privacy/cloud/lock findings motivate explicit source/rights/sync and unavailable-import boundaries.

## Revideo runtime review and explicit script-only audio preparation

Another [100 TypeScript source/test/declaration files](../research/audit/REVIDEO_RUNTIME_REVIEW.md) were read at immutable pins, byte/Git-blob/SHA256 verified and individually annotated; no upstream code was installed/run/copied into the engine. One additionally read diagnostic Markdown blob is not counted. The requested additional submodule remains [blocked](../research/audit/SUBMODULE_ACCESS_BLOCKER.md), not falsely complete. Original audio planner/UI/handoff now explicitly model no supplied audio, only a script and authorized optional AI narration generation; source-only example and regression tests added. No provider SDK, generation execution, private media, alignment engine or approvals are introduced.

## Reusable animation skill and technical runner (2026-11-25)

- `skills/animation-automation/`: original provider-neutral `SKILL.md`, on-demand authoring map and thin wrapper around the same supported CLI. No external skill/framework source or instructions copied as executable authority.
- `tools/automation.mjs`: original explicit orchestration over existing intent/migration/project/production functions. Read-only describe/plan/status, exclusive draft, strict per-invocation preview audio/final modes, preflight → all-frame inspect/seek → render → decode/spec/audio QA, UUID local journals, runner lock, source/artifact binding, fail-fast/nonzero status and unsafe output/report path checks. No shell hooks, auto-download, TTS/alignment, fabricated speech or approval.
- `tests/automation.test.mjs`: explicit control-flow doubles and offline/CLI/path/failure regressions. `tests/automation-pipeline.mjs`: separate real CLI/browser/codec/procedural-sound fixture; evidence in `docs/evidence/automation-pipeline.json`. Synthetic technical fixtures are not human/creative/speech acceptance.
- `docs/AUTOMATION{,_ANALYSIS}.md`: scoped architecture analysis, supported workflow, recovery and remaining authoring/audio/adapter limits. Immutable `sources/`, legacy productions and external source-review counts unchanged.
