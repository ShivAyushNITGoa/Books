# Animations

**A source-first animation production toolkit combining Books’ dimensional filmmaking with 3D Video Studio’s reusable production system.**

The integration is real: the default film creates a Books-derived volumetric, two-bone-IK character **inside a studio-dressed 3D world**, rendered by the studio compositor. One root CLI handles project creation, preview, inspection, approvals, frame capture, procedural audio assembly, encoding and delivery QA.

This is not a drag-and-drop desktop editor or an automatic guarantee of reference-quality films. It is an editable JavaScript/Python studio for an author or coding agent. No voice, reference media, fonts, browser binaries, ASR models or rendered videos are committed.

> **Location:** this toolkit lives in `Books/Animations/` on branch `arena/ee0ab61f-books`, as a regular folder—not a submodule or separate GitHub repository. Run the commands below from this folder.

> **Rights:** neither source repository supplied a blanket license covering all first-party material. See [LICENSE_STATUS.md](LICENSE_STATUS.md). Inclusion in Books does not grant otherwise-missing redistribution rights; attribution and license notices are preserved.

## Guided planning and expanded research

Choose style, dimension, pace, tone, presentation, voice and resource constraints independently with the [universal toolkit planner and specification](docs/universal/README.md):

```sh
npm run animations -- plan --interactive
npm run animations -- plan docs/universal/example-answers.json
npm run animations -- capabilities
npm run animations -- intent docs/universal/example-intent.json
```

These return advisory workflows and [validated shot-level intent/capability declarations](docs/INTENT.md), not generated scenes or approvals. It labels proposed integrations separately from the existing engine. The [exhaustive research ledger](research/audit/README.md) records every path in 30 pinned trees and separately tracks actual per-file reviews; the exhaustive semantic audit is **not finished**. See the [implementation/audit work queue](docs/ROADMAP.md) for completed checkpoints, open tasks and exit criteria.

**Preview choice is per request:** silent feedback and previews with audio are both valid; ask if unspecified. Root rendering supports `--audio silent|narration|mix` for previews. See [preview modes and requirements](docs/PREVIEWS.md). Do not substitute silence or a buzz for requested narration. Final-render voice/approval/QA requirements are unchanged.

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

The demo displays an initialized still at time zero. To scrub, use the browser console: `animations.draw(2)`; the same function is used by export. This release intentionally has no timeline UI or automatic playback loop.

### Make a project

```sh
npm run animations -- init my-film
npm run animations -- validate projects/my-film
npm run animations -- serve projects/my-film --port 3333
npm run animations -- inspect projects/my-film
npm run animations -- render projects/my-film
npm run animations -- qa projects/my-film --preview
```

`render` defaults to a **silent preview**, not a final delivery. Use `--audio narration` for voice-only feedback or `--audio mix` for narration plus authored sound/music. Both audio modes require the configured voice, corrected measured words and Python audio dependencies; non-speech-only previews remain a pending capability. `--overwrite` is required to replace an existing named output. `inspect --all` and renders check every frame; normal inspection samples shot start/middle/end plus a seek-determinism comparison.

- Default new project: dimensional actor, 1080×1920, 30 fps, five seconds.
- Included `examples/dimensional-demo`: 360×640 to keep software-GPU validation practical. It is a technical integration, not an approved film.
- `init alternate --style studio`: explicit alternate sprite-faced studio treatment, 1080×1920. Its starter is the upstream five-second highway scene; rewrite the topic/script/bible/cast/storyboard before approval. Do not confuse it with the dimensional visual direction.
- All edits use integer project frames and a canonical **30 fps** timebase. Normalize references explicitly rather than treating a 60 fps frame as 1/30 second.

For restricted Linux x64 environments where browser/codec downloads are blocked, see [docs/INSTALL.md](docs/INSTALL.md). The helper uses locked npm packages plus a PyPI FFmpeg wheel; no executables are versioned.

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
| `engine/dimensional/` | Adapted Books actor, geometry, gait, math and isolated seating constants |
| `engine/browser/adapter.js` | Common browser capture, inspection, cues, determinism and measured-caption bridge |
| `engine/{timing,rounded-route}.js` | Reusable Books production timing and route helpers |
| `studio/engine/src/` | Reusable stage, rooms, roads, cars, props, alternate cast, postprocessing, captions and geometric QA |
| `studio/engine/audio/` | Procedural sound library, score, voice ducking, mastering and inherited MIT notice |
| `studio/{story,look,tools,kit}/` | Creative worksheets, visual guidance, reference/look analysis and optional ASR |
| `tools/` | Supported CLI, hardened HTTP server, approvals, export, codec/pixel/audio QA, source verification |
| `templates/dimensional/` | Editable integrated project starter and dressed set |
| `examples/dimensional-demo/` | Source-only executable five-second integrated scene |
| `tests/` | Contract, server, gate, motion, pixel and ASR-alignment regression tests |
| `sources/books/` | All **666** tracked non-media text/source files from pinned Books commit |
| `sources/studio/` | All **64** non-media files from pinned studio commit, byte-identical |
| `provenance/` | Source URLs/commits, per-file hashes, exclusions, adaptation notes |
| `docs/reviews/` | The completed source reviews that informed this synthesis; historical evidence, not new-film approval |

**730 source files retained; 282 media/binary assets excluded.** Source snapshots include old manifests and QA records for context. Many historical projects cannot render without their deliberately omitted assets. Do not run them as if they were the supported combined pipeline.

## Validation and boundaries

```sh
npm run check                    # JS regressions + stdlib Python alignment tests + 730 source hashes
npm run test:browser             # actual browser integration; needs installed Chromium
npm run animations -- inspect examples/dimensional-demo --all
```

See [docs/VALIDATION.md](docs/VALIDATION.md) for actual test evidence and limits. A machine PASS is not human creative acceptance. Preview QA permits silence only for the selected silent mode; audio previews and finals require matching audio streams. No preview grants final approval.

Upstream originals remain unchanged under `sources/`. Active fixes and integration changes are listed in [provenance/ADAPTATIONS.md](provenance/ADAPTATIONS.md). Never invoke historical `film.mjs` or setup scripts as a substitute for the root CLI’s safety and approval checks.
