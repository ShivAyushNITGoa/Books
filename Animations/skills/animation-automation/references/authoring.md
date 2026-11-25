# Authoring map for the animation skill

All paths below are relative to `Books/Animations/`. Read the actual source before
editing; these are active interfaces, not permission to execute historical tools.

| Concern | Source of truth | Authoring rule |
| --- | --- | --- |
| Project, words, shots | `tools/contracts.mjs`, `docs/CONTRACT.md` | 30 fps contiguous integer intervals, safe paths, real corrected words |
| Native 2D vectors/paths | `docs/CANVAS_2D.md`, `docs/CANVAS_PATHS.md`, `engine/canvas/{contract,paths,adapter}.js`, `templates/canvas-2d/film.js` | Export `scene` with exact manifest shot intervals, pure `frame(t, context)` shapes, active subjects, deterministic cues; minimal/technical vector lane, not arbitrary SVG/photoreal/style support |
| Dimensional actors | `engine/dimensional/{actor,motion,geometry}.js`, `templates/dimensional/{film,sets}.js`, `examples/dimensional-demo/` | Volumetric actor, two-bone IK, absolute-time routes/actions, actual support height and occlusion; template motion is not the requested story |
| Stage/camera/props | `studio/engine/src/{core,stage}.js`, `studio/engine/src/sets/`, `templates/dimensional/sets.js` | Construct one coherent world; reuse approved set in actual film, motivate cameras; preserve root adapter protocol |
| Alternate studio style | `docs/CONTRACT.md`, `studio/engine/template/` | Explicit sprite-faced alternate treatment, not default dimensional cast; fixed inherited geometry limits apply |
| Narration/captions | `docs/AUDIO_INTAKE.md`, `tools/projects.mjs`, `studio/engine/src/captions.js` | Exact script/word identity, measured positive ordered bounds, real audio duration, listening; estimates only for labeled blocking |
| Procedural sound | `studio/engine/audio/`, `docs/PREVIEWS.md` | Valid authored cue names/ranges and finite non-silent mix; no arbitrary external-stem importer |
| Timing | `engine/timing.js`, `engine/browser/adapter.js` | Seekable absolute time; retime from unchanged source, not repeated exports |
| Technical run | `tools/automation.mjs`, `tools/production.mjs` | Explicit audio/mode; inspect every frame, encode then decode/QA; no automatic approval |
| Rights/reference reuse | `docs/MEDIA.md`, `LICENSE_STATUS.md`, `provenance/ADAPTATIONS.md` | Cleared provenance and notices; no blanket first-party redistribution grant |
| External research | `research/audit/BUNDLE_SELECTION.md` | Select reviewed concepts/tests first; unread candidates are not ready to copy |

## Useful implementation patterns from the repo analysis

- Keep renderer/codec functions in `tools/production.mjs`; do not fork a weaker
  pipeline inside a skill or use historical `sources/` CLIs.
- Bridge optional backends through the documented browser protocol: version,
  style/duration/geometry, `draw`, `capture`, `inspect`, `cues`, `snapshot`.
- Use pure-time functions for motions/cameras and seeded procedural content;
  do not derive scene state from playback history or previous frames.
- Validate authored per-shot requirements with both technical assertions and
  actual visual/listening review. A finite transform cannot certify contact or
  a legible label; a nonempty WAV cannot certify speech.
- Keep plans and generation handoffs explicit. Never convert an upstream method
  name, transcript segment timestamp or TTS bookmark into measured word evidence.
