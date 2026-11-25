# Visual scene player

The active Canvas and dimensional templates, `dimensional-demo` and `vector-path-demo` now include optional DOM controls around the canvas. This is a **visual-only, initially paused frame viewer**, not an audio preview, video editor, render launcher or approval interface.

From `Animations/`:

```sh
node tools/animations.mjs serve examples/vector-path-demo --port 3333
```

Open the served URL. Controls provide:

- Exact integer-frame range and number inputs; first/last frame and single-frame stepping.
- Explicit Play/Pause and restart from frame zero after reaching the last frame.
- Shot-start jumps, active shot identity and frame/time readout.
- Inspection of the displayed frame with failure/warning counts. This does not store QA or grant creative acceptance.

The current strict timebase is 30 fps; the final drawable frame is `durationFrames - 1`, never the exclusive duration endpoint. Seeking and shot selection pause playback. Real-time viewing derives the target integer frame from elapsed absolute time and may skip displayed frames on slow machines; export still captures and inspects every frame. Hiding the tab pauses viewing. Draw errors stop the loop and show an error instead of continuing uncontrolled.

## Audio and output isolation

**There is no audio playback in this viewer.** Do not substitute it for an audio preview requested by the user. Confirm the per-request audio choice and use [the preview render modes](PREVIEWS.md) for silent, narration, soundtrack or mixed output. Final voice, timing, ordered approvals and delivery gates are unchanged.

Controls do not call project-write, render or approval endpoints. UI text uses DOM `textContent`. The root capture pipeline opens `/?capture=1`; integrated templates omit controls in that mode. This query is a presentation toggle, not an authorization boundary. Older authored project HTML remains compatible and is not silently rewritten; to opt in after adapter readiness:

```js
if (new URLSearchParams(location.search).get('capture') !== '1') {
  const {installPlayer} = await import('/engine/browser/player.js');
  const player = installPlayer(project);
  // Optional programmatic frame seek, or remove controls and cancel playback:
  // player.seek(42);
  // player.destroy();
}
```

The project needs the standard canvas `id="out"` and ready `window.animations` adapter. The viewer is installed at most once per canvas. It adjusts CSS canvas max-height to make space; it does not resize the canvas's render resolution. Mobile controls wrap, and inputs/buttons have accessible names and focus indicators. This is a bounded accessibility/layout diagnostic, not assistive-technology certification.

## Executed evidence and limits

- Four pure controller regressions cover canonical frames, elapsed-time skipping, explicit play/pause/restart, cancellation, seeking, disposal and draw-error shutdown.
- [Actual browser evidence](evidence/player-smoke.json) covers Canvas and dimensional controls, shot jumps, stepping, terminal frame, invalid seek, play/pause/restart, inspection, narrow viewport layout, and capture mode with no controls.
- Within the **same browser context**, removing DOM controls preserves captured canvas bytes. Cross-context JPEG equality was not assumed: separate contexts differed, so this test does not claim cross-context/font/driver pixel identity.
- This is not synchronized narration, soundtrack playback, media scrubbing, visual scene authoring, automatic approval, real-time performance benchmarking or human creative acceptance.

Reproduce with `npm run check` and `node tools/restricted-runtime.mjs tests/player-smoke.mjs` in the restricted build workspace. A normal installed Chromium environment can run `node tests/player-smoke.mjs` directly.
