# Implementation and audit work queue

Updated 2026-11-25. This is a durable continuation queue, not a claim that every task is complete or a background worker is running. Work stays under `Books/Animations/` on the current Arena branch. No new repository or submodule is needed.

## Completed checkpoints

| ID | Work | Evidence / boundary |
|---|---|---|
| P1 | Guided CLI selector with independent style/dimension/pace/content/tone/resources | [Selector/specification](universal/README.md), strict JSON and interactive tests; advisory, not scene generation |
| P2 | Per-request preview audio choice, with silence remaining valid | Planner and root `render --audio silent\|narration\|mix`; [usage](PREVIEWS.md) |
| P3 | Narrated preview capture/mixer/mux/QA without granting final approval | [Real synthetic preview test](evidence/preview-audio-pipeline.json), missing audio/silent voice/source/duration/overwrite/cleanup rejection |
| P4 | Final approval/codec/mixer regression after preview integration | [Real synthetic final test](evidence/synthetic-final-pipeline.json); test-only gates removed, not human acceptance |
| P5 | Versioned intent, shot overrides and explicit capability registry | [Intent contract](INTENT.md); strict validation and no silent backend/dimension substitution |
| P6 | Explicit dimensional/stylized/English draft migration | [Migration scope](MIGRATION.md); six tests plus actual [browser smoke](evidence/migration-smoke.json); placeholders are not authored content/approvals |
| P7 | Non-speech music/SFX soundtrack previews | `--audio soundtrack`; actual empty/unknown sound rejection, no fake voice/words, unchanged final gates |
| P8 | Browser-adapter conformance seam | Host version/style/duration/dimensions/method checks plus captured-pixel seek evidence; real malformed/stateful fixtures rejected. Not a 2D production adapter |
| P9 | Provider-neutral AI discovery and shared instructions | Node-only `context`, `agent.json`, Claude/Gemini/Copilot pointers, isolated no-dependency CLI tests; not product-by-product model certification |
| P10 | Required-media inclusion policy and integrity | Curated PNG/WAV diagnostics, provenance/rights/hashes/budgets, same-origin asset mount, shared asset fingerprints and negative tests |
| P11 | First native 2D backend | [Minimal/technical vector contract](CANVAS_2D.md); actual 2-shot/4-audio-mode pipeline and failure cases. Broader brushes/rigs/languages remain pending |
| P12 | Guided planning UI and shot-level declaration editing | [Workbench](WORKBENCH.md), 4 unit/HTTP regressions and actual browser import/export/independent-shot/audio/failure checks; no render/project-write/approval endpoints |
| P13 | Explicit native Canvas draft migration | [Scope/safety](MIGRATION.md), 4 additional regressions and actual 150-frame generated-draft browser/render/decode QA; mixed renderers remain refused |
| P14 | Bounded native 2D paths/reveals/arrow helpers | [Contract/example](CANVAS_PATHS.md), 7 pure regressions and actual pixel/seek/encode/failure checks; not SVG/brush/automatic layout |
| P15 | Visual-only frame/shot player | [Controls and limits](PLAYER.md), 4 pure controller regressions and actual Canvas/3D browser controls/capture-isolation checks; no audio playback or approval endpoints |
| P16 | Provider-neutral audio source intake | [Source/mix options and limits](AUDIO_INTAKE.md), 4 added questions (21 total), 6 regressions and actual browser round-trip/conflict checks; no automatic generation/download/master or arbitrary-stem importer |
| P17 | Reusable animation skill and strict technical runner | [Usage/analysis](AUTOMATION.md), 17 new JS regressions and actual 2D/3D CLI inspect/render/decode QA. Agent authors scenes; no automatic TTS/rights/human approvals or cached-step skipping |
| R1 | Original 30-repository targeted comparison | [Landscape](research/2026-11-25-code-video-landscape.md), not exhaustive semantic review |
| R2 | Complete pinned path inventory for original 30 repositories | [Ledger](../research/audit/README.md): 67,379 blobs plus 6 unexpanded submodule references |
| R3 | First bounded whole-text repository review | motion-skills: 8 source files reviewed, 2 media files excluded; separate linked packs not covered |
| R5 | Revideo examples submodule text scope + parent scaffold | [100 additional path reviews](../research/audit/REVIDEO_EXAMPLES_REVIEW.md): 97 child + 3 parent, 4 child media excluded; 1 expanded/text-complete submodule, no upstream execution |
| R4 | Additional implementation-path batches | 4 JavaScript utility files plus 30 Hmzbo install/render/shader/Manim/preflight/metadata files; remaining files pending |

## Pending implementation, in order

1. **Broader draft lanes and adapter-specific proofs.** Explicit English dimensional/stylized and Canvas/minimal-technical homogeneous draft creation is implemented; it preserves requirements but does not author them. A backend-neutral browser identity/method/capture/seek boundary is now enforced and tested. The first bounded native 2D vector lane now passes actual diagnostics. Next expand brushes/rigs/styles/languages and detailed resource/visual tests before broadening migration. Keep `project.json` and approvals strict; declarations/drafts are not acceptance.
2. **Expand 2D diagram/type authoring.** Native vector primitives now implement readiness, exact shots, finite geometry, pure-time seeking, captions and the shared preview modes. Straight-segment paths/polygons, pixel-length reveals and derived arrows are now implemented. Next add curve/diagram/type/brush/rig tooling, language/alpha/color proofs and representative performance tests. Optional upstream engines still need safety/license review; no renderer is installed solely because it appeared in the landscape.
3. **Soundtrack acceptance and optional asset import.** Procedural non-speech preview routing/mastering now works and has real synthetic checks. Audio intake now preserves supplied full mixes, clean VO, separate stems, generation/recording, online/library, procedural and hybrid origins. Direct master passthrough and external stem import/mixing still need implementation/QA; the planner blocks unsupported requested audio previews. Human listening and authored sound fit remain separate; do not change final narration gates casually.
4. **Richer characters and motion.** Expressions, hands, turns, stairs/support contact, mouth cues and identity continuity; visual reference fixtures plus human acceptance. Finite matrices are not contact proof.
5. **Optional Blender/DCC adapter and resumable workers.** Environment pins, safe local control, source/asset/dependency hashes, bounded workers/backpressure, exact chunk boundaries and decode-verified recovery. Benchmark representative scenes before estimating production throughput.
6. **Richer guided editing.** The Node-only planning workbench now shares the strict intent/resolver and edits independent shot declarations, exact intervals and backend choices. A bounded visual-only integer-frame/shot player is now implemented for active Canvas/3D templates. Audio/media scrubbing, an editable visual timeline, asset library and direct authored scene editing remain pending; no hidden rendering or approval action is added.
7. **Creative/runtime acceptance.** Resolve existing cropped demo sign, review gait/contact/occlusion, test delivery geometry and multilingual shaping/alignment, and watch/listen to an actual authorized narrated film. Synthetic tests are not substitutes.

## Pending exhaustive research

Current exact progress is machine-readable in [progress.json](../research/audit/progress.json): **142 semantically reviewed source/text paths; 54,090 source entries pending; 1 expanded/text-complete submodule and 5 unexpanded references.** The 100-file batch adds 97 reviewed child paths to the denominator and closes 3 parent pending paths; [exact arithmetic/method](../research/audit/REVIDEO_EXAMPLES_REVIEW.md). The three additional candidates (PixiJS, Reanimate, Rive) are discovery-only and not in that denominator.

Next batches should finish bounded production-path reviews before expanding scope: remaining JavaScript skill templates/references, remaining Hmzbo preflights/export internals and small character/production repositories. For each file retain role, contract, risks, reuse and verification notes tied to its pinned commit/object. Review linked dependencies and submodule contents separately. Large trees require subsystem batches; no inventory or automated summary can mark them understood.

No upstream project has been executed as part of this static audit. Preserve media/binary exclusions, source rights and the distinction between actual tests, static review and human acceptance.

## Publication state

GitHub connectivity recovered; commits through `cfaa3b2` were successfully pushed and remote-verified before this 100-file/submodule and audio-intake checkpoint. An initial push for this work session reported up to date. The earlier TLS failures are no longer a current blocker. Publish later work to **only the current branch** and verify the remote hash before reporting success. Unrelated root review files remain untouched/untracked.

## Latest additional runtime batch and script-only preparation

Another **100 TypeScript source/test/declaration paths** in the pinned Revideo core/audio/export client have semantic notes: [findings](../research/audit/REVIDEO_RUNTIME_REVIEW.md). Current ledger is 242 reviewed / 53,990 source entries pending. An additional submodule was **not completed**: five Blender platform gitlinks are hosted outside the session's outbound allowlist. [Pinned blocker/resumption requirements](../research/audit/SUBMODULE_ACCESS_BLOCKER.md). Never substitute inventory or parent-reference analysis for a child review.

Explicit `script-only` intake now covers no supplied audio and AI narration from an actual approved script, with staged voice authorization, optional generation, output decode/listening, measured alignment, conform and review. CLI/workbench/intent/handoff preserve it. TTS execution/provider adapters, actual speech/alignment/listening acceptance, master/external-stem imports and visual-player audio remain pending; [audio preparation](AUDIO_INTAKE.md#script-only-no-audio-supplied) is planning, not a submitted job. Final gates are unchanged.

## Additional 500-source-boundary checkpoint

[500 pinned Remotion `.ts/.tsx` boundaries](../research/audit/REMOTION_BOUNDARIES_REVIEW.md) now have static notes and verified identities. This includes 265 implementation boundaries and separately counted re-exports/types/constants/tests/fixtures, not 500 implemented features. Current total: **742 reviewed / 53,490 pending**. Fresh exact-pin GitHub searches found no indexed match for the five remaining Blender children; origin access stays blocked and **0 extra children** are complete. Keep this request open pending authorized exact-pin child access and real child review. No upstream runtime or new renderer/TTS adapter is delivered.

## Active 5,000-source-file + one-child request (not complete)

The [pinned campaign](../research/audit/campaigns/additional-5000.json) records 5,000 new candidate TypeScript source paths, excluding the 742 already reviewed at creation. **84 actually reviewed, 4,916 remain; 0 additional submodules complete.** Overall ledger: **826 / 53,406 pending**, five gitlinks still unexpanded. Prioritize [narration/transcript findings](../research/audit/VOICE_IMPORT_REVIEW.md), remaining converter tests/fixtures, licensing/model execution boundaries and then queued core/media/render/studio paths. A source queue/download/format recognizer is not semantic completion or working audio generation. Reconcile `review_campaign.py --next 20` and add actual source-backed notes; never mass-generate placeholder reviews. Child completion needs authorized exact-pin origin/archive plus real child review, not more parent source notes.

## Active 50,000-source-file request and usefulness register

[Current source-backed usefulness/limits](../research/audit/USEFULNESS.md) and [request status](../research/audit/requests/additional-50000-progress.json) keep the larger target open: **26 new source files reviewed**, **49,974 still required against that target**, **852 overall semantic source/text reviews / 53,380 pending**. Reuse/risk/verification text is queryable for every actual review; unread paths remain null judgment. The explicit extension heuristic finds only 39,592 initially-unreviewed code candidates in current pinned scope, not 50,000 verified code files. Continue real per-file review, inspect ambiguous formats and establish additional pinned source scope as needed; do not fill counts with docs/assets/duplicate retrievals. Existing 5,000 queue advances to 110 reviewed/4,890 pending; requested additional child still blocked. Runtime/rights/creative acceptance remain separate.
