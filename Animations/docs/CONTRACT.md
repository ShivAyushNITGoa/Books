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

Validation is implemented in `tools/contracts.mjs`, not delegated to a historical schema. IDs are lowercase slugs. Dimensions are even, 160–3840. Studio treatment requires 1080×1920 because its inherited composition/metrics assume that format. Dimensional treatment can use other sizes; captions scale from the 1080×1920 design grid. All films use 30 fps, at most ten minutes, with positive safe integer frame counts. Runtime times are `frame / fps`, never accumulated floating-point deltas.

Shots cover `[0,durationFrames)` without gaps/overlaps, unique IDs and exact integer boundaries. Studio runtime shot seconds must equal the manifest boundaries; mismatches fail during adapter installation. The terminal frame is `durationFrames-1`, not the duration endpoint.

`voice` and `words` are project-relative paths without hidden/dot-parent/backslash/root segments. The server and project loader additionally verify realpaths to reject symlink escapes. Media paths are not a declaration of permission to publish media. Final voice must decode to audio and agree with the timeline within .25 seconds.

Measured words are `[ {"w":"Hello", "s":0.15, "e":0.45} ]` in seconds. They must be nonempty, bounded, increasing, nonoverlapping and positive duration; `estimated:true` is rejected. Normalized text must exactly match the sentence-array `script.json`. Word timing remains subject to manual correction/listening.

## Authoring files

- `film.js`: imports root `three`, `engine/` studio modules and optional `/engine/dimensional/actor.js`; constructs stages and absolute-time updates; calls `run()`.
- `sets.js`: the same reusable set builder used for look approval and final shots.
- `index.html`: import map and output canvas; loads project, sets size, imports film and installs the root adapter.
- `topic.md`, `script.json`, `visual-bible.md`, `cast.json`, `storyboard.json`: editable creative source, not inferred approvals.
- `review/`: local evidence notes, rendered comparisons and QA, ignored.
- `output/`: preview/final exports and render metadata, ignored.

Dimensional rig route keys are `[seconds, x, z, y?]`. The inherited sampler uses eased straight segments and accumulated distance for gait; it is not terrain-aware navigation. Validate ordered route times, place routes on the actual support surface and review turns/foot planting. `roundedRoute` builds geometric cable/path fillets but is not itself a locomotion solver or engineering clearance certificate.

## Browser adapter

After the page loads, await `window.animationsReady`; a failed import/initialization sets `window.animationsError`.

```js
animations.draw(t, samples = 1);       // pure-time seek; 0 <= t < duration
animations.capture(t, samples = 1);    // JPEG data URL for actual canvas output
animations.inspect(frame);            // {frame, checks>0, marks, failures:[], warnings:[]}
animations.cues();                    // studio audio cue manifest
animations.snapshot(frame);          // actor transforms for out-of-order seek test
```

The adapter checks runtime/project dimensions and shot boundaries, finite world matrices/camera, active subject marks, studio geometry QA and browser readiness. `allowNoMarks` is an explicit per-shot exception for inserts with no subjects; use sparingly and explain it. It does not prove aesthetic framing, accurate grounding, collision-free limbs or every object’s support.

The Books actor is rendered on the normal world layer so it participates in real depth/occlusion, rather than being pasted over foreground walls. Studio characters keep their specialized layers/shader contracts. Future rigs must explicitly bridge any `headWorld`, head-radius or character-layer APIs needed by supplementary studio look metrics.

## HTTP contract

- GET/HEAD only, malformed URI caught, private/dot/backslash/NUL segments rejected.
- Exact mounts: project root, `/engine/`, `/_engine/`, root `three` and Poppins dependency directories.
- Realpath containment per mount; symlinks escaping a mount rejected.
- Single byte ranges and suffix ranges, 416 for malformed/outside ranges; content type and nosniff headers.
- CLI preview binds `0.0.0.0` for proxied browser access. Root export’s private server uses loopback internally; browser-facing modules never request a separate localhost backend.
- This is an authoring server for trusted local source, **not** authenticated multi-tenant hosting. Project files are readable to anyone who can access the preview URL; do not put secrets in served folders.

## Export/QA contract

`render` is silent preview unless `--final`. Final requires current gates through build and valid measured voice/script words. Root captures a single whole-film integer frame sequence, checks each frame, waits on encoder backpressure/errors/close, cleans only its own temporary folder and verifies sources before promoting output. Existing named output requires explicit `--overwrite`. Render metadata binds mode, exact video hash, source fingerprint, frames and warnings. An interrupted run may leave an owned `.render-*` scratch directory if the process is forcibly killed; inspect and remove only that scratch folder, never the project.

Final mixing uses active studio audio code: root decodes the voice to 48 kHz stereo WAV, writes sound cues and words into the owned scratch project, invokes mixer, then muxes H.264 video and AAC audio. Unknown/wrong-kind cues, silent/nonfinite voice/mix or invalid times fail. All temporary/stem media is excluded from Git.

QA fails nonzero on a missing/changed video, stale source, wrong codec geometry/frame timing/count/pixel format, blank frame, unapproved >=.5 s freeze (including terminal runs), missing final audio or out-of-spec loudness/true peak. The low-resolution luma detector is deliberately conservative and does not replace full-resolution watching. Preview mode allows silence. Audio target is -14 LUFS / -1.5 dBTP; final acceptance range accounts for mastering and AAC changes (-18 to -11 LUFS, true peak <= -.8 dBTP). Evaluate those ranges with human listening, not as a normalization trick.

Supplementary `studio/tools` metrics are separate diagnostics, not the root QA gate. Historical CLIs under `sources/` bypass the root protections and should not be presented as equivalent production commands.
