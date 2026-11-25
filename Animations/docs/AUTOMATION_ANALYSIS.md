# Repository analysis: from authored productions to a reusable animation skill

Observed 2026-11-25. This is a targeted architectural/source review of the active
animation toolkit and its historical entrypoints, **not** a claim to have newly
read every file/media item in Books or the 54,232-entry external research corpus.
The external source-review ledger is unchanged by this work.

## 1. How this repository was built

Books is not one app. `Animation/` contains earlier classroom/story engines,
locked originals and bespoke productions. Its README explicitly distinguishes
rejected iterations from later connected-world rebuilds. `PROJECT_FORMAT.md`
uses seconds, 1–60 fps, a different manifest and project-specific actor/camera
contracts. Those are historical authoring resources, not interchangeable inputs
for the newer toolkit.

`Animations/` is the ordinary-folder integration built from two pinned sources:
Books' dimensional filmmaking and 3D Video Studio's reusable staged production.
`provenance/ADAPTATIONS.md` identifies the extracted Aral actor, motion, geometry,
math, timing/routes, active studio changes and the 730-file immutable snapshot.
The studio compositor, dressed sets, caption renderer and procedural mixer are
active dependencies; immutable `sources/` is evidence, not the execution target.

The correct automation boundary is therefore the **new root CLI and shared
contracts**, not an attempt to unify all legacy CLIs, change historical films or
vendor tens of thousands of external files.

## 2. Active execution trace and implications

| Source inspected | Actual behavior | Skill/automation consequence |
| --- | --- | --- |
| `tools/animations.mjs` | Root discovery, planning, migration, init, validation, server, inspection, render, QA and approvals | Extend this entrypoint; no competing runner invoking old CLIs |
| `tools/workflow-planner.mjs`, `intent.mjs`, `audio-plan.mjs` | Strict independent answer axes, shot overrides, pinned capability routing, blockers, advisory audio intake | Reuse v1 intent; preserve requested semantics and distinguish unsupported adapters from usable backends |
| `tools/migrate-intent.mjs` | Explicit exclusive source-only draft creation, exact shot intervals; empty script; English stylized 3D or minimal/technical 2D only | Draft is a scaffold, not automatic prose-to-scene authorship or voice generation |
| `tools/contracts.mjs`, `projects.mjs` | Canonical 30 fps/geometry/timeline, safe paths, script-matched word bounds, source/evidence-bound ordered gates | No alternative weak schema/approval system inside the skill |
| `engine/dimensional/{actor,motion}.js` | Volumetric parts/analytic IK, absolute-time routes and distance-driven gait | Retain real world contact/geography and seekability; no automatic terrain navigation/collision solver claimed |
| `studio/engine/src/core.js`, `engine/browser/adapter.js` | Shared renderer/compositor and capture/inspection/cues/snapshot protocol, manifest shot matching | A backend adapter must meet the protocol, not just export a canvas |
| `engine/canvas/{adapter,contract,paths}.js` | Native bounded vectors, pure frame functions, text/font readiness, subject checks, deterministic capture | Genuine 2D lane rather than flattening 3D; still not arbitrary style/HTML/SVG/video generation |
| `tools/production.mjs` | Actual browser capture, every-frame validation, backpressure, owned temp dirs, optional procedural AV mix, unchanged-source promotion | Orchestrate these functions, do not reimplement encoding/mixing in a skill script |
| `tools/render-options.mjs` | Four preview audio modes; final full mix cannot be overridden | Automation requires explicit preview audio per invocation; no inherited silent preference |
| `tools/production.mjs` QA | Exact codec/geometry/rate/count, full low-resolution decode, blank/freeze diagnostics, audio spec/loudness, fingerprint/video hashes | Render success is not QA success; execute both and propagate failure |
| `tools/projects.mjs` approvals | Ordered reviewer/evidence records; conservative freshness; delivery requires fresh final QA | Never synthesize human evidence, infer consent or auto-approve final delivery |
| `tools/server.mjs` | Mounted realpath-contained authoring server, exact dependency mounts, no authenticated sandbox | Scene JS is trusted local code; no multi-tenant/untrusted-code isolation claim |
| `tools/agent-context.mjs`, `agent.json` | Provider-neutral read-only discovery and handoff, no AI gateway | Add a portable skill without making provider SDKs or keys mandatory |
| `tests/` and prior evidence | Separate offline tests and real browser/codec fixtures | Test workflow control with explicit doubles and execution separately with real codecs/browser |

The reading included the workflow/contract/install/agent/synthesis docs,
provenance ledger, active CLIs/planners/project/production code, renderer adapter
and timing/motion/actor interfaces, templates and existing migration/runtime/
preview/Canvas test patterns. This is architectural understanding of these
interfaces, not a new line-by-line audit of every inherited shader or audio cue.

## 3. Main gaps identified

1. **Agent instructions were distributed.** Shared discovery existed, but no
   task-focused `SKILL.md` taught a capable assistant to go from brief through
   actual scene authoring, audio handoff, technical execution and honest delivery.
2. **The technical loop required separate commands.** An assistant could render
   without following QA, forget its audio mode, continue after an earlier failure
   or report an old artifact as current.
3. **No per-run workflow evidence.** The render and QA reports existed, but not a
   single attempt journal describing what was attempted, where it failed and
   whether the whole sequence completed.
4. **Scaffolding risked becoming the claimed deliverable.** Generated drafts are
   intentionally not scripts, authored scenes, approved looks or measured audio.
5. **Provider neutrality could be misunderstood as autonomous generation.**
   File/CLI interoperability does not supply model access, voice consent, an
   external master/stem mixer or a general script-to-animation model.

## 4. Implemented response

- `skills/animation-automation/SKILL.md`: task trigger/description, shared bootstrap,
  clarification policy, intent creation, explicit drafting, actual authoring,
  script-only/supplied/generated audio handling, technical loop and human review.
- `references/authoring.md`: source map for native Canvas, dimensional actors,
  stage/camera, captions/audio, runtime adapters, rights and reviewed research.
- Skill `scripts/animations.mjs`: thin path-stable wrapper around the **same** CLI.
- `tools/automation.mjs`: read-only `describe`, `plan`, `status`; exclusive `draft`;
  explicit `run --preview --audio ...` or `run --final`.
- Run sequence: preflight → all-frame inspection + sampled seek evidence → render
  → full-decode/spec/audio QA. Fresh source fingerprint and actual artifact hash
  bind the successful run; mismatched or false results cannot pass.
- UUID local run journals, failure-stage evidence, per-project runner lock,
  symlink/non-regular output/report checks, explicit overwrite and no cached-step
  skipping. This applies to the new runner; it does not make every historical
  direct command concurrent-safe or safe for hostile filesystem mutation.
- Discoverability via `agent.json`, root CLI help, shared docs and skill entrypoint.
  No SDK, service, new runtime dependency, source import or source snapshot edit.

This implements reviewed **concepts** from the bundle selection—owned output,
correlated run identity, strict failure propagation, source/artifact freshness—
without importing upstream implementations, account telemetry or live tests.

## 5. What remains deliberately outside automation

| Work | Why it is not automatic here |
| --- | --- |
| Arbitrary natural-language story-to-scene synthesis | Requires an agent to author meaningful world, geometry, animation and timing; templates cannot certify requested content |
| TTS/ASR/alignment/model/media acquisition | Requires available tools, consent, licenses, privacy/cost choices and actual decoding/listening; planner handoff only |
| Supplied full-mix/external-stem preservation/remix | Existing mixer is clean narration + procedural cues; a separate tested importer is still needed |
| Photoreal/VRM/lip-sync/Manim/Blender/mixed-backend automatic rendering | Capability candidates are not implemented adapters; inspect/integrate intentionally |
| Human look/script/voice/rights/delivery decisions | Technical checks cannot supply these judgments |
| Crash-proof multi-process transactional storage | Lock prevents overlapping runner invocations only; abrupt kills can leave a stale lock/running journal, and direct commands are outside that lock |
| Comprehensive long-film resource/security proof | Existing decoder uses bounded command output and some in-memory analysis; trusted local source and practical resource limits still apply |

## 6. Evidence and use

See [AUTOMATION.md](AUTOMATION.md) for commands/recovery and
[evidence/automation-pipeline.json](evidence/automation-pipeline.json) for the real
CLI/browser/codec test. Unit tests explicitly label their production doubles;
they are not rendered-film evidence. Actual smoke fixtures are synthetic vectors, dimensional actors
and procedural sound, not measured narration, human listening/visual acceptance
or a delivered user film. The runner can orchestrate existing authored 3D/studio
projects through the same root functions, but the new real smoke evidence is
scoped to Canvas/procedural-sound and dimensional silent fixtures, not universal rendering certification.
