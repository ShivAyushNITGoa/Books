# Production intent and capability registry — schema version 1

This is a **validated planning contract**, not automatic film generation. It adds shot-level choices and explicit backend limits without relaxing existing `project.json`, approval or delivery rules.

From `Animations/`:

```sh
npm run animations -- capabilities
npm run animations -- intent docs/universal/example-intent.json
```

Both commands print JSON. Neither command installs a backend, downloads assets, launches an application, writes a project or grants approval. A successful exit means the input contract is valid; **inspect `blockers` and `readiness`**. The example deliberately includes a proposed diagram adapter and pending rights, so it is not production-ready.

## Three different documents

| Document | Responsibility | Implemented behavior |
|---|---|---|
| Planner answers | Independent global choices and resources | `plan` validates seventeen questions and returns workflow/resource advice |
| Production intent v1 | Audience/goal, global answers, per-shot overrides, chosen backends, asset declarations and acceptance criteria | `intent` validates/resolves declared choices and reports blockers |
| Existing `project.json` v1 | Executable scene, dimensions, integer shots, real voice/words and supported runtime style | Existing `validate`, `render`, `qa` and ordered gates remain authoritative |

There is now a separate **explicit draft migration** for supported English dimensional/stylized or Canvas/minimal-technical intent via `migrate <intent.json> --draft`. See [migration scope and safety](MIGRATION.md). It creates placeholder source files and preserves unresolved requirements, not arbitrary authored scenes or approvals. Never rename an intent document to `project.json`; use the strict generated manifest and author the draft before approval.

## Intent fields

See the complete [example](universal/example-intent.json). The validator is `tools/intent.mjs`.

- `schemaVersion`: exactly `1`.
- `id`: lowercase slug, up to 64 characters.
- `audience` and `goal`: nonempty statements of who the film is for and what it should achieve.
- `answers`: the existing strict planner answer object. `previewAudio` is `silent|with-audio|ask`; omission in older files becomes `ask`. Global fps is fixed at 30; requested duration rounds to integer frames.
- Optional audio answers `audioInput`, `voiceSource`, `effectsSource`, `musicSource` default independently to `ask` for old files; see [audio source intake](AUDIO_INTAKE.md). The resolver returns the advisory `audio` plan and merges its blockers/warnings. No generation/download/master or external-stem import occurs.
- `assets`: optional array, default empty. Entries have a unique slug `id`, `kind` (`voice|audio-mix|ambience|font|model|image|footage|music|sfx|data`), safe project-relative `path`, `rights: cleared|pending` and nonempty `notes`. These are declarations, **not** downloaded assets, filesystem validation or legal clearance.
- `shots`: 1–1000 ordered entries covering the complete integer-frame timeline without gaps/overlap.

Each shot contains:

| Field | Contract |
|---|---|
| `id` | Unique lowercase slug |
| `startFrame`, `endFrame` | Safe integers; inclusive start / exclusive end; adjacent shots meet exactly |
| `overrides` | Optional independent `contentType`, `dimension`, `visualStyle`, `pace`, `tone`, `presentation` choices; no hidden timebase/hardware/duration override |
| `backend` | Optional explicit known backend ID; otherwise use the planner's explained recommendation |
| `assets` | Optional unique IDs from the global asset ledger; missing references fail validation |
| `acceptance` | Nonempty list of shot-specific review criteria; these are requirements, not passed checks |

Unknown fields, invalid enum choices, missing audience/goal, invalid paths, duplicate IDs, incomplete coverage and unsupported schema versions fail validation. Null does not mean an empty asset/override list. Asset paths are not followed or read by this command.

## Resolver behavior

`resolveIntent` returns normalized intent, delivery settings, independent effective shot selections, recommendation, selected backend, source of selection, capability declaration and blockers.

- **No silent substitution:** explicit backend remains selected even when incompatible. A requested 2D shot using the 3D-only root lane gets a dimension blocker, not a flattened actor or an automatic engine switch.
- **Recommended is not necessarily implemented:** Manim/Blender remain proposed integrations. Native Canvas now supports authored minimal/technical English vectors; unsupported Canvas appearances/languages receive explicit blockers. No resolver installs anything or generates approved scenes.
- **Authored is not accepted:** even the available root Three lane still needs authored scene/material/camera work and fresh runtime/human evidence.
- **Limits are explicit:** the actual root project limit is ten minutes at 30 fps, even though planning accepts requests up to one hour. The resolver reports the incompatibility instead of changing duration.
- **Appearance is not dimension:** unsupported 3D sketch/painterly/typography treatments require their own materials/line rendering and tests. The default treatment is not silently substituted.
- **Audio remains per request:** silent feedback needs no narration. The dimensional root lane now supports non-speech `soundtrack` previews as well as narration/mix; other lanes must declare/test their own support. `ask` remains a user decision, not a permanent preference.
- **Rights are separate:** global/asset pending rights remain blockers. Checking a `cleared` field is not evidence of consent or an approval record.

`readiness.canRenderAutomatically` and `productionApproved` are always false. The command does not possess authored scene files or production evidence. It cannot certify local installed packages, language shaping/voice support, asset existence, correctness, visual quality or performance.

## Backend registry

[`capabilities/backends.json`](../capabilities/backends.json), also schema v1, is the source for backend declarations. `tools/capabilities.mjs` strictly validates it. The planner now includes the matching declaration with each primary recommendation, rather than presenting availability without its limits.

Each declaration has:

- stable ID/label and status: `available-with-authored-scene`, `manual-adaptation-required`, `proposed-integration` or `external-workflow`;
- dimensions supported **by this adapter lane**, not every upstream feature of the named application;
- shared 30 fps conformance timebase;
- explicit limits where implemented, otherwise `null` instead of invented limits;
- actual root preview modes where implemented, dependency prerequisites, non-media evidence paths and limitations.

Only the dimensional Three lane currently declares root audio modes and runtime evidence. Empty dependency/evidence lists on proposed lanes mean **not integrated/tested**, not no dependencies required. Available entries require nonempty evidence, dependencies and bounds. Tests check evidence files exist, but those synthetic/basic records are not blanket per-style/hardware/language certification or human acceptance.

Registry data is source-controlled and included in runtime fingerprints alongside active tools, engine/audio code, npm lock and Python requirements. Changes intentionally invalidate existing runtime approval/QA identities. No old evidence authorizes a new production merely because the registry points at it.

## Exit criteria still open

- Extend explicit draft migration beyond the supported English dimensional/stylized or Canvas/minimal-technical lane, with deliberate authorship and per-adapter proofs; do not infer creative approval.
- Add per-backend adapter schemas, capability-specific runtime fixtures, font/language evidence and resource measurements as real integrations arrive.
- Resolve/author unsupported combinations, expand the first bounded native 2D lane and build the UI. Non-speech preview support is implemented for both available root lanes.
- Maintain the [work queue](ROADMAP.md) and [separate exhaustive audit ledger](../research/audit/README.md). Contract validation is not semantic source review.
