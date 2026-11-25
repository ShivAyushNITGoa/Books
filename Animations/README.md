# Animations

**A source-first animation production toolkit combining Books’ dimensional filmmaking with 3D Video Studio’s reusable production system.**

The integration is real: the default film creates a Books-derived volumetric, two-bone-IK character **inside a studio-dressed 3D world**, rendered by the studio compositor. One root CLI handles project creation, preview, inspection, approvals, frame capture, procedural audio assembly, encoding and delivery QA.

This is not a drag-and-drop desktop editor or an automatic guarantee of reference-quality films. It is an editable JavaScript/Python studio for an author or coding agent. No private voice, uncleared reference media, browser binaries, ASR models or disposable rendered videos are committed. Required rights-cleared media is now permitted through the [curated catalog](docs/MEDIA.md); two tiny original diagnostic assets are included.

> **Location:** this toolkit lives in `Books/Animations/` on branch `arena/ee0ab61f-books`, as a regular folder—not a submodule or separate GitHub repository. Run the commands below from this folder.

> **Rights:** neither source repository supplied a blanket license covering all first-party material. See [LICENSE_STATUS.md](LICENSE_STATUS.md). Inclusion in Books does not grant otherwise-missing redistribution rights; attribution and license notices are preserved.

## Portable ZIP for an AI agent

[Bundle setup and provider-by-provider usage](docs/BUNDLE.md) explains extraction, integrity checking, dependencies and what Claude/Gemini/Arena/ChatGPT can actually do. The ZIP contains the committed toolkit, shared skill, active engines, templates, tests, preserved notices/source and research evidence—not private media, models, dependencies, Git history or the whole Books media collection. It is a source workspace, not a universal skill installer or an AI model. Load the canonical skill explicitly; terminal-enabled agents can execute, chat-only sessions cannot claim rendering. Read license/consent limits before uploading to any service.

From the original Books checkout, after committing intentional changes:

```sh
python3 Animations/tools/package-agent-bundle.py --output Animations/bundles/Books-Animation-Agent.zip
```

The builder is offline, deterministic for the same committed payload/toolchain, and refuses existing output. Scratch builds stay ignored; the explicitly requested [verified portable ZIP](bundles/Books-Animation-Agent-Portable.zip), [checksum](bundles/Books-Animation-Agent-Portable.zip.sha256) and [validation report](bundles/Books-Animation-Agent-Portable.validation.json) are published. The ZIP is pinned to source commit `9b02182c064877c1cb4395c764f1881231cf6936`; later packaging/publication changes are separate. Published bundles are excluded from rebuild inputs to prevent recursion. Extracted execution does not require Git; dependency installation remains explicit.

## Animation automation skill

Use [the reusable skill](skills/animation-automation/SKILL.md) with a capable coding assistant to clarify a brief, preserve independent creative/audio choices, author actual scenes and run the production loop. [Usage/recovery](docs/AUTOMATION.md) · [repo architecture analysis](docs/AUTOMATION_ANALYSIS.md).

```sh
# From Animations/:
node tools/animations.mjs automate describe
node tools/animations.mjs automate plan docs/universal/example-canvas-intent.json
# After authoring a project and confirming this preview's audio:
node tools/animations.mjs automate run projects/my-film --preview --audio silent
# After actual voice and fresh ordered human gates through build:
node tools/animations.mjs automate run projects/my-film --final
```

The runner automates **preflight → every-frame inspection/seek check → render → full-decode/spec/audio QA**, with local per-run journals, explicit overwrite and fail-fast behavior. Preview audio is required explicitly; no permanent silent default. The skill is not a model/TTS gateway: scripts/scenes still need authorship, optional audio generation needs authorization/tools, and human approvals/delivery are never fabricated. Read-only discovery/planning still works before npm dependencies are installed.

## Latest source-review checkpoint

**What is worth using in this bundle?** [Practical source selection](research/audit/BUNDLE_SELECTION.md): 12 source-backed contracts/concepts/test selections mapped to existing modules; all 54,232 required source/text entries filtered into inspect-first/support/defer/hold. The 1,850 inspect-first paths include 1,544 unread candidates, not certified useful code. No bulk source import or new backend is implied.

The **50,000-source-file request is not complete**. [Usefulness register and findings](research/audit/USEFULNESS.md): **26 new source files reviewed**, **852 source/text reviews overall**, **53,380 pending entries with no usefulness judgment**. Every actual reviewed file has a queryable authored reuse/risk record; the new 26 also have explicit useful/unsuitable/required-change decisions. Inventory, downloads, wrappers and old reviews are not counted as 50,000 new implementations. The earlier 5,000-file queue is now 110 reviewed / 4,890 pending; no additional submodule is complete. No upstream execution, model/voice downloads, provider upload, telemetry or credentials were used.

## Use with Claude, Gemini, ChatGPT or another assistant

The toolkit is **AI-provider-neutral**: local files and one standard CLI, with no mandatory provider SDK/API key. Read [AI agent setup and starter prompt](docs/AI_AGENTS.md); `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` and Copilot instructions point to shared contracts rather than competing workflows. Chat-only assistants can propose edits but cannot claim they ran local tests.

```sh
# Read-only JSON discovery; Node built-ins only, even before npm ci:
node tools/animations.mjs context
node tools/animations.mjs context examples/dimensional-demo
```

[`agent.json`](agent.json) lists instructions, commands and the portable handoff template. This is shared-file/CLI interoperability, not an embedded provider router or a claim every AI product was tested. Real tools, supported backends, rights, QA and human approvals are still required.

## Guided planning workbench

```sh
node tools/animations.mjs workbench --port 3334
```

Open the exposed port for the [guided web workbench](docs/WORKBENCH.md): all 17 independent planning fields, a shot board with exact frame boundaries/overrides, capability warnings and JSON/AI-handoff import/export. Node-only, no AI key or frontend build step. It does **not** create projects, render, upload media or approve anything. Download before closing; plans are not persisted automatically.

## Guided planning and expanded research

Choose style, dimension, pace, tone, presentation, voice and resource constraints independently with the [universal toolkit planner and specification](docs/universal/README.md):

```sh
npm run animations -- plan --interactive
npm run animations -- plan docs/universal/example-answers.json
npm run animations -- capabilities
npm run animations -- intent docs/universal/example-intent.json
```

These return advisory workflows and [validated shot-level intent/capability declarations](docs/INTENT.md), not approvals. Explicit [draft migration](docs/MIGRATION.md) can create an unapproved dimensional or native Canvas scaffold for supported selections; it does not author the requested story. Proposed integrations remain labeled separately. The [exhaustive research ledger](research/audit/README.md) records each path and actual per-file coverage; the semantic audit is **not finished**. See the [work queue](docs/ROADMAP.md).

**Preview choice is per request:** silent feedback and previews with audio are both valid; ask if unspecified. Use `--audio silent|narration|mix|soundtrack` for silence, voice-only, narrated full mix or non-speech music/SFX. See [preview modes](docs/PREVIEWS.md). Final-render voice/approval/QA requirements remain unchanged.

## Start here

Requires Node **22.17+**, Python **3.11+**, system **FFmpeg + ffprobe** on PATH, and a Playwright-compatible Chromium with its system libraries. Python audio/analysis packages are optional until final sound assembly.

```sh
npm ci
npx playwright install --with-deps chromium
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
# Activate this environment for final renders, or set PYTHON=.venv/bin/python.
. .venv/bin/activate
npm run check
npm run animations -- doctor
npm run demo
```

Open port 3333. The server binds to `0.0.0.0` and uses relative browser URLs, including dependencies. It serves only the project and explicit runtime mounts, not the full repository.

The demo displays an initialized still at time zero. To scrub, use the browser console: `animations.draw(2)`; the same function is used by export. The scene preview has no timeline scrubber or automatic playback loop. The separate planning workbench now edits intent/shot declarations; it is not a media editor.

### Make a project

```sh
npm run animations -- init my-film
npm run animations -- validate projects/my-film
npm run animations -- serve projects/my-film --port 3333
npm run animations -- inspect projects/my-film
npm run animations -- render projects/my-film
npm run animations -- qa projects/my-film --preview
```

`render` defaults to a **silent preview**, not final delivery. `--audio narration` uses voice-only; `--audio mix` adds authored sound/music; `--audio soundtrack` renders music/SFX/ambience without requiring voice or word files. Narration/mix require configured voice and corrected measured words; all non-silent modes use Python audio dependencies. `--overwrite` is required for existing named output. All-frame render inspections and separate QA remain mandatory.

- Default new project: dimensional actor, 1080×1920, 30 fps, five seconds.
- Included `examples/dimensional-demo`: 360×640 to keep software-GPU validation practical. It is a technical integration, not an approved film.
- `init alternate --style studio`: explicit alternate sprite-faced studio treatment, 1080×1920. Its starter is the upstream five-second highway scene; rewrite the topic/script/bible/cast/storyboard before approval. Do not confuse it with the dimensional visual direction.
- `init vector-film --style canvas-2d`: [native minimal/technical 2D vectors](docs/CANVAS_2D.md), not flattened 3D or a general sketch/painterly backend. The explicit starter has an empty script and no voice/approvals.
- All edits use integer project frames and a canonical **30 fps** timebase. Normalize references explicitly rather than treating a 60 fps frame as 1/30 second.

For restricted Linux x64 environments where browser/codec downloads are blocked, see [docs/INSTALL.md](docs/INSTALL.md). The helper uses locked npm packages plus a PyPI FFmpeg wheel; no executables are versioned.

### Author vector routes and diagrams

Native 2D now supports [bounded paths, polygons, stroke reveals and arrow helpers](docs/CANVAS_PATHS.md). `examples/vector-path-demo` is a source-authored pulse/route example, not an approved film or automatic diagram generator. Curves, SVG, sketch/painterly brushes and richer rigs remain unsupported.

## Finish a real narrated film

Follow the [nine-gate production procedure](docs/WORKFLOW.md). Approvals are attributed review records, not a claim that the software can decide artistic quality. Each binds source/evidence hashes; changes require reapproval. No approvals are supplied for the demo.

```sh
npm run animations -- approve projects/my-film topic \
  --reviewer 'Your name' --evidence review/topic-decision.md
# Repeat in order: script, visual-bible, look, storyboard, preview, voice, build.
# Use real recorded voice plus corrected measured words; set project.voice/project.words.
npm run animations -- render projects/my-film --final
npm run animations -- qa projects/my-film
npm run animations -- approve projects/my-film delivery \
  --reviewer 'Your name' --evidence review/delivery-decision.md
```

A final render validates the real voice’s duration, approved script/word text and timing bounds, derives captions from those words, mixes procedural ambience/SFX/score with the narration, encodes H.264/AAC and fingerprints its inputs. Delivery requires fresh passing final QA **and** a named human’s review. Rights, facts, visual style, foot contact, character identity, reference fidelity and listening remain review responsibilities.

## Repository map

| Location | Purpose |
|---|---|
| [`docs/SYNTHESIS.md`](docs/SYNTHESIS.md) | Deep comparison, design decisions, migration and residual risks |
| [`docs/WORKFLOW.md`](docs/WORKFLOW.md) | Topic → script → visual bible → look → storyboard → preview → voice → build → delivery |
| [`docs/CONTRACT.md`](docs/CONTRACT.md) | Root project schema, runtime adapter, timing, evidence and command contracts |
| `engine/canvas/`, `templates/canvas-2d/` | Native seekable 2D primitives/paths/reveals/Latin text and unapproved minimal-vector starter |
| `engine/dimensional/` | Adapted Books actor, geometry, gait, math and isolated seating constants |
| `engine/browser/adapter.js` | Common browser capture, inspection, cues, determinism and measured-caption bridge |
| `engine/{timing,rounded-route}.js` | Reusable Books production timing and route helpers |
| `studio/engine/src/` | Reusable stage, rooms, roads, cars, props, alternate cast, postprocessing, captions and geometric QA |
| `studio/engine/audio/` | Procedural sound library, score, voice ducking, mastering and inherited MIT notice |
| `studio/{story,look,tools,kit}/` | Creative worksheets, visual guidance, reference/look analysis and optional ASR |
| `assets/` | Curated, cataloged required media; exact hashes/provenance/usage and tiny image/sync diagnostics |
| `agent.json`, `docs/AI_AGENTS.md` | Provider-neutral discovery, shared instructions and portable handoff |
| `tools/` | Supported CLI, hardened HTTP server, approvals, export, codec/pixel/audio QA, source verification |
| `templates/dimensional/` | Editable integrated project starter and dressed set |
| `examples/dimensional-demo/` | Source-only executable five-second integrated scene |
| `tests/` | Contract, server, gate, motion, pixel and ASR-alignment regression tests |
| `sources/books/` | All **666** tracked non-media text/source files from pinned Books commit |
| `sources/studio/` | All **64** non-media files from pinned studio commit, byte-identical |
| `provenance/` | Source URLs/commits, per-file hashes, exclusions, adaptation notes |
| `docs/reviews/` | The completed source reviews that informed this synthesis; historical evidence, not new-film approval |

**730 immutable source files retained; 282 media/binary assets excluded from those historical imports.** The new active curated-media policy does not rewrite snapshots or auto-import these omitted files. Source snapshots include old manifests and QA records for context. Many historical projects cannot render without their deliberately omitted assets. Do not run them as if they were the supported combined pipeline.

## Validation and boundaries

```sh
npm run check                    # JS regressions + stdlib Python alignment tests + 730 source hashes
npm run test:browser             # actual browser integration; needs installed Chromium
npm run animations -- inspect examples/dimensional-demo --all
```

See [docs/VALIDATION.md](docs/VALIDATION.md) for actual test evidence and limits. A machine PASS is not human creative acceptance. Preview QA permits silence only for the selected silent mode; audio previews and finals require matching audio streams. No preview grants final approval.

Upstream originals remain unchanged under `sources/`. Active fixes and integration changes are listed in [provenance/ADAPTATIONS.md](provenance/ADAPTATIONS.md). Never invoke historical `film.mjs` or setup scripts as a substitute for the root CLI’s safety and approval checks.

### Visual frame controls

Active Canvas and dimensional templates include an initially paused [visual-only frame/shot player](docs/PLAYER.md): seek, step, jump to shots and inspect. It does not play sound, render files or approve work; use the per-request rendered preview modes for audio.

## Per-request audio source intake

For both previews and video production, ask whether the user supplies a full mix, VO only, separate VO/SFX/music/ambience stems, or wants recording, generation, rights-cleared internet/library audio, procedural sound or a hybrid. Preserve originals, source timing, transcript, consent and licensing; never double mix a supplied master. The shared CLI/workbench has 21 questions and [explicit audio intake](docs/AUDIO_INTAKE.md) with unresolved choices and actual import limits. It does not automatically call providers/download audio or implement master/external-stem mixing; unsupported requests remain blockers. Preview audio remains per request and final voice/word/approval gates are unchanged.

Script only, no supplied audio, and AI should generate narration? Select `audioInput: script-only`, `voiceSource: generate`, `narration: synthetic`; see the [explicit script-to-audio preparation](docs/AUDIO_INTAKE.md#script-only-no-audio-supplied) and [example answers](docs/universal/example-script-only-answers.json). This is provider-neutral planning/handoff, not bundled TTS execution.
