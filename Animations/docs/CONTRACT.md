# Supported project and runtime contract (v1)

## Project manifest

`project.json`:

```json
{
  "schemaVersion": 1,
  "id": "my-film",
  "style": "dimensional",
  "fps": 30,
  "width": 1080,
  "height": 1920,
  "durationFrames": 150,
  "voice": null,
  "words": null,
  "shots": [{"id":"opening","startFrame":0,"endFrame":150,"allowStill":false}]
}
```

Validation is implemented in `tools/contracts.mjs`, not delegated to a historical schema. IDs are lowercase slugs. Dimensions are even, 160–3840. Studio treatment requires 1080×1920 because its inherited composition/metrics assume that format. Dimensional and explicit `canvas-2d` treatments can use other sizes; captions scale from the 1080×1920 design grid. All films use 30 fps, at most ten minutes, with positive safe integer frame counts. Runtime times are `frame / fps`, never accumulated floating-point deltas.

Shots cover `[0,durationFrames)` without gaps/overlaps, unique IDs and exact integer boundaries. Three runtime shot seconds and Canvas integer shot intervals must equal the manifest boundaries; mismatches fail during adapter installation. The terminal frame is `durationFrames-1`, not the duration endpoint.

`voice` and `words` are project-relative paths without hidden/dot-parent/backslash/root segments. The server and project loader additionally verify realpaths to reject symlink escapes. Media paths are not a declaration of permission to publish media. Final voice must decode to audio and agree with the timeline within .25 seconds.

Measured words are `[ {"w":"Hello", "s":0.15, "e":0.45} ]` in seconds. They must be nonempty, bounded, increasing, nonoverlapping and positive duration; `estimated:true` is rejected. Normalized text must exactly match the sentence-array `script.json`. Word timing remains subject to manual correction/listening.

## Authoring files

- For native `canvas-2d`, `film.js` exports a bounded vector scene consumed by `/engine/canvas/adapter.js`; see [2D contract](CANVAS_2D.md). It uses the same host API/QA/gates without Three.js.
- `film.js` in Three treatments: imports root `three`, `engine/` studio modules and optional `/engine/dimensional/actor.js`; constructs stages and absolute-time updates; calls `run()`.
- `sets.js`: the same reusable set builder used for look approval and final shots.
- `index.html`: import map and output canvas; loads project, sets size, imports film and installs the root adapter.
- `topic.md`, `script.json`, `visual-bible.md`, `cast.json`, `storyboard.json`: editable creative source, not inferred approvals.
- `review/`: local evidence notes, rendered comparisons and QA, ignored.
- `output/`: preview/final exports and render metadata, ignored.

Dimensional rig route keys are `[seconds, x, z, y?]`. The inherited sampler uses eased straight segments and accumulated distance for gait; it is not terrain-aware navigation. Validate ordered route times, place routes on the actual support surface and review turns/foot planting. `roundedRoute` builds geometric cable/path fillets but is not itself a locomotion solver or engineering clearance certificate.

## Browser adapter

After the page loads, await `window.animationsReady`; a failed import/initialization sets `window.animationsError`. Readiness alone is insufficient: the host reloads/validates the project manifest and checks adapter version **1**, matching style/duration/canvas dimensions, and all five required functions before invoking production callbacks. This backend-neutral protocol does not make proposed backends available.

```js
animations.draw(t, samples = 1);       // pure-time seek; 0 <= t < duration
animations.capture(t, samples = 1);    // JPEG data URL for actual canvas output
animations.inspect(frame);            // {frame, checks>0, marks, failures:[], warnings:[]}
animations.cues();                    // studio audio cue manifest
animations.snapshot(frame);          // nested arrays of finite state/scalars for seek tests
```

Inspection now compares both finite snapshots and actual JPEG bytes before/after a seek to zero at a diagnostic frame. Empty snapshots may be valid for non-character inserts but never bypass pixel equality. This is same-browser sampled seek evidence, not cross-driver or all-frame reproducibility. JPEG capture payloads are structurally checked/bounded before encoder writes; FFmpeg and separate decode QA still own actual codec/spec validation. See [browser protocol smoke](evidence/runtime-contract-smoke.json).

The current Three.js adapter additionally checks runtime/project dimensions and shot boundaries, finite world matrices/camera, active subject marks, studio geometry QA and browser readiness. `allowNoMarks` is an explicit per-shot exception for inserts with no subjects; use sparingly and explain it. It does not prove aesthetic framing, accurate grounding, collision-free limbs or every object’s support.

The Books actor is rendered on the normal world layer so it participates in real depth/occlusion, rather than being pasted over foreground walls. Studio characters keep their specialized layers/shader contracts. Future rigs must explicitly bridge any `headWorld`, head-radius or character-layer APIs needed by supplementary studio look metrics.

## HTTP contract

- GET/HEAD only, malformed URI caught, private/dot/backslash/NUL segments rejected.
- Exact mounts: project root, curated `/_assets/`, `/engine/`, `/_engine/`, root `three` and Poppins dependency directories.
- Realpath containment per mount; symlinks escaping a mount rejected.
- Single byte ranges and suffix ranges, 416 for malformed/outside ranges; content type and nosniff headers.
- CLI preview binds `0.0.0.0` for proxied browser access. Root export’s private server uses loopback internally; browser-facing modules never request a separate localhost backend.
- This is an authoring server for trusted local source, **not** authenticated multi-tenant hosting. Project files are readable to anyone who can access the preview URL; do not put secrets in served folders.

## Export/QA contract

`render` is silent preview by default; `--audio silent|narration|mix|soundtrack` selects per invocation. Narration/mix require real voice/measured words. Narration disables authored non-speech cues; mix retains them. Soundtrack uses authored non-speech cues without voice/word imports and fails on empty/silent/invalid sound. `--final` always requires gates through build plus real voice/words/full mix and cannot combine with preview audio options. Root checks every frame, encoder backpressure, owned cleanup, source freshness and explicit overwrite before output promotion. Metadata binds mode/audio selection, video hash, source fingerprint, frames/warnings and actual audio cues. See [preview details](PREVIEWS.md).

Final and narrated-preview mixing use active studio audio code: root decodes voice to 48 kHz stereo WAV, writes the selected cues and corrected words into owned scratch space, invokes the mixer and muxes H.264/AAC. Invalid/unknown cues, silent/nonfinite voice/mix and invalid times fail. Runtime fingerprints now include `studio/engine/audio` and pinned Python requirements so mixer/dependency changes invalidate old QA/approvals. Temporary/stem media stays outside Git.

QA fails nonzero on changed/missing video, stale sources, wrong codec/geometry/timing/count/pixel format, blank frames, unapproved >=0.5 s freezes, missing selected audio, unexpected audio in a silent preview, audio specification mismatch or out-of-spec loudness/true peak. Explicit `qa --preview --audio silent|narration|mix|soundtrack` also asserts the requested mode. Old metadata without `audioMode` is interpreted as silent preview/full-mix final, never as authority to bypass current fingerprints. The low-resolution detector does not replace full-resolution watching. Audio target remains -14 LUFS/-1.5 dBTP; acceptance range is -18 to -11 LUFS, true peak <=-0.8 dBTP, plus human listening.

Supplementary `studio/tools` metrics are separate diagnostics, not the root QA gate. Historical CLIs under `sources/` bypass the root protections and should not be presented as equivalent production commands.

## Separate planning contracts

`plan`, `capabilities` and `intent` remain planning-only. Explicit `migrate <intent.json> --draft` creates a source-only English dimensional/stylized or Canvas/minimal-technical scaffold with preserved requirements and exact frame intervals, no asset imports, an empty script and no approvals. Unsupported choices and existing destinations are refused. See [intent](INTENT.md) and [migration](MIGRATION.md). No arbitrary scene authorship or final acceptance is implied. Runtime fingerprints include capability declarations.
