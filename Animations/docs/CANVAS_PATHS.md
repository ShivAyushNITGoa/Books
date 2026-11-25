# Bounded native paths and diagram helpers

The native Canvas lane now adds **straight-segment paths**, filled polygons, pure-time stroke reveals and arrow helpers. This is deliberate technical/vector authoring, not SVG parsing, Bezier curves, handwriting/brush simulation, automatic diagram layout or semantic explanation generation. Sketch/painterly appearance selections are still unsupported and are not silently mapped to these primitives.

## Path shape

```js
{
  id: 'route', type: 'path', subject: true,
  points: [[.2,.3], [.8,.3], [.8,.7]],
  stroke: '#f4c95d', lineWidth: .012,
  reveal: .5
}
```

Coordinates are normalized exactly as other Canvas positions. `lineWidth` uses the shorter output side. `reveal` is a finite value in `[0,1]`, default 1; it selects a fraction of **actual output-pixel arc length**, not the number of vertices or normalized Euclidean length. Thus the endpoint changes correctly with aspect ratio. Frame evaluation remains absolute-time and seekable—nothing accumulates between frames.

- **2–2048 finite points per path**, each `[x,y]` with absolute coordinate magnitudes at most 10.
- **16,384 declared path points across a frame**, within the existing 500-shape limit. Closing edges add only the bounded implicit final segment. These are structural budgets, not performance certification at their maxima.
- At least one nonzero segment is required. Repeated adjacent vertices are permitted/skipped; zero-length whole paths and zero-length line shapes fail.
- Optional `closed: true` requires at least three points and adds the closing segment to length/drawing.
- Open paths require a stroke. Closed paths can stroke and/or fill. A fill requires a closed path and a **full** reveal; partial filled polygons are rejected rather than inventing fill semantics. To reveal a polygon outline over an existing fill, author separate fill and stroke shapes.
- Color/opacity/ID/line-width constraints remain those of the [Canvas contract](CANVAS_2D.md). Joins/caps are round, bounding checks include half the stroke width, and output remains opaque.
- An entirely unrevealed path has no drawn bounds and cannot satisfy the visible subject-mark requirement. A partially revealed path is checked using the bounds of its visible segments, not future unrevealed vertices.

Bounds are not a proof of filled area, occlusion, subpixel visibility, legibility or aesthetic acceptance. Self-intersections use the native Canvas nonzero fill rule; author/review those explicitly. Add a real visible subject or an explained per-shot `allowNoMarks` for a deliberate empty opening.

## Original pure helpers

```js
import {
  pathGeometry, revealBetween, arrowShapes
} from '/engine/canvas/paths.js';

// In shot.frame(t, {width, height, ...}):
const reveal = revealBetween(t, 1, 3); // clamp a finite ordered time interval
const arrows = arrowShapes({
  id: 'causal-link', from: [.2,.3], to: [.8,.6],
  stroke: '#f4c95d', lineWidth: .01,
  head: .035, reveal, subject: true
}, {width, height});
```

`frame()` now also receives actual output `width`/`height` along with `frame`/`localTime`. Existing scene signatures continue to work. The helper's head size is measured against the shorter side in pixels; short arrows shrink their heads to avoid inversion. Heads follow the current revealed tip. At zero reveal only the invisible shaft is returned. Validate author-provided output normally through the adapter; helpers do not grant approvals.

`pathGeometry(shape, {width,height})` returns `points` and `bounds` in **pixels**, `totalLength`, `visibleLength`, and effective `closed`. Bounds are null/points empty for zero reveal. Use its tip for a pulse, label anchor or derived construction so the visual follows its source geometry rather than guessed coordinates. This function reads no DOM, random state or history.

## Source-authored example

```sh
npm run animations -- serve examples/vector-path-demo --port 3333
npm run animations -- inspect examples/vector-path-demo
```

The unapproved 360x640, five-second `vector-path-demo` routes a pulse between persistent input/output nodes. Pulse and trace share the exact geometry; no external media, narrator or approval is supplied. It is a technical example, not a commissioned explanation or a brush/rig library.

## Evidence

Seven unit regressions test invalid/bounded path states, closed-fill semantics, zero reveal, non-square pixel-length math, closing/duplicate segments, aggregate point budgets, finite clocks and aspect-aware short-arrow geometry.

The [actual browser/encode smoke](evidence/canvas-paths-smoke.json) checks exact known background/stroke/polygon pixels before/after reveal, same-browser seek pixels, a 30-frame silent diagnostic encode and full decode QA. Invalid reveal rejects without promoting over previous output; an invisible subject-only path fails inspection. These tests are not subjective diagram acceptance, maximum-budget speed, full-resolution/long-duration certification or cross-driver pixel determinism.

```sh
node tools/restricted-runtime.mjs tests/canvas-paths-smoke.mjs
```

Preview sound is still per request; this geometry diagnostic explicitly selects silence. Final voice/word/approval requirements are unchanged. Curves, automatic routing/layout, brushes/rigs, richer typography/languages, imports and general SVG remain pending.
