> **Active revision 04:** [scene-linked sound-effects preview](revision-04.md). 18 original events, independent level/VO-only controls; narration, visuals and timing unchanged from revision 03. Current evidence: `revision-04-status.json` in deliveries. No video export started.

> **Active revision 03:** see [revision-03.md](revision-03.md). Current audio is additionally sped up 1.10× from the prior 1.15× master (effective 1.265×), 113.856 s / 3416 frames. Current checks and hashes are in `revision-03-status.json` in the delivery directory. Earlier numerical results below describe prior revisions. No video export authorized.

# Tunguska — 28-shot visual implementation

## Latest: revision 02 — earlier visual beats and richer scenes

See [revision-02 directing/implementation notes](revision-02.md). Consequence/investigation cuts now occur about 1.2–3.7 seconds earlier using pause-fitted editorial cues rather than fixed-floor character allocation. The scene has richer original vector art; playback skips duplicate frame paints and caches the waveform. A fresh inspection passes all 3,758 revised frames with zero warnings; 16 project tests and the full toolkit check passed. A complete real-time VO playthrough passed after the changes. The current source-bound evidence is `Animations/deliveries/tunguska-1908/revision-02-status.json`.

The original allocation and earlier-stage scope described below are historical context, not the current timing method. Phrase associations are still estimates, not measured words or approval. Rendering remains on hold.

## Pre-render VO review workspace

The user requested a live preview alert before rendering. The default project page now opens a dedicated **listening / cue-review workspace**, playing the unchanged 1.15× VO against the existing Canvas scene using actual audio playback time. It includes a measured-amplitude waveform and source-bound local cue drafts; it does not create measured words, overwrite production timing, record approvals or encode video. Initial phrase timing remains estimated.

See [live-review instructions](../../../projects/tunguska-1908/PRE_RENDER_REVIEW.md). A fresh full inspection still passes all 3,758 frames with zero warnings. Fifteen project tests, a real-time 125-second VO playthrough, desktop/mobile cue-editor checks and the full toolkit check passed. Actual phrase synchronization, source/caption review and human approval remain pending. Nothing has been rendered to video.

The implementation details below describe the underlying 28-shot visual runtime; its original frame-only controls remain available at `index.html?visual=1`.

## Now implemented

The earlier 12-card `film.js` has been replaced by **28 authored shots** in the existing native Canvas engine at 540 × 960 / 30 fps / 3,758 frames. This is an implemented **visual blocking study**, not an encoded or synchronized narrated film.

- Every shot consumes its director-board numeric camera keys: center position, 2D zoom and restrained roll. Screen-space type does not zoom with the artwork.
- Forest plates use foreground / middle / far / sky displacement factors 1 / .65 / .3 / .08. Pixel-aspect-correct camera rotation and bounded polygon/line clipping are implemented locally, without changing root QA thresholds.
- Forest-to-sky observational views, a recurring forked foreground trunk, rooted tree rotation, a single pressure-front response, downed-tree evidence, schematic date/locator, remote-window insert and negative evidence searches are authored.
- Explanation shots show an aloft body, leading-air compression, fragmentation and dispersal, followed by a pressure front and an explicit cut to an overhead tree-fall diagram. No rock strikes the soil or produces a crater.
- Object-diameter and damage-area comparisons have an explicit different-scale divider.
- A forest-like silhouette morphs into generic roofs; HYPOTHETICAL is present from the first city frame. There is no second ground explosion or casualty depiction.
- The existing visual player offers play/pause, frame stepping, timeline scrubbing, 28-shot navigation and current-frame inspection. It is clearly labeled visual-only, without VO playback.

## What was actually checked

| Evidence | Result |
|---|---|
| All-frame actual-browser scene inspection | 3,758 frames PASS; 0 failures, 0 warnings |
| Same-browser out-of-order state/pixel seek | PASS |
| Additional midpoint pixel comparison in each shot | 28 / 28 identical after terminal seek |
| Runtime captures | 84 PNGs: start / key / end for every shot |
| Project-specific tests | 7 PASS; includes all-frame primitive validation, camera endpoints, parallax, roll, planted pivots, ordered front response, clipping and hypothetical labels |
| Primitive budget | Maximum 259 shapes/frame, below the unchanged 500-shape contract |
| Existing full toolkit `npm run check` | PASS: 110 JavaScript / 54 Python unit tests plus source, asset and research verifiers |
| Desktop/mobile visual player | 28-shot navigation, playback advance, terminal frame and inspection checked; no browser errors or mobile horizontal overflow |
| Existing MP3 and WAV | SHA-256 unchanged |

Inspection initially found floating-point interpolation at clipped polygon boundaries (values approximately −1e−18). The clipping math was corrected to clamp results to the actual viewport boundary. A **fresh** all-frame browser inspection after that correction and the final lighting changes produced the zero-warning result above. Historical 12-card warnings are retained in their original report, not used as evidence for this build.

Actual captures: [28-shot runtime overview](../../../deliveries/tunguska-1908/implemented-28-shot/runtime-28-shot-key.jpg) · [start/end comparisons](../../../deliveries/tunguska-1908/implemented-28-shot/runtime-28-shot-boundaries.jpg).

## Timing and audio: explicit limits

- Timeline allocation is **estimated**: a 24-frame floor per shot plus a largest-remainder distribution weighted by exact script cue-span character count + 24. This is not audio analysis. `blocking-provenance.json` records the method.
- 3,758 frames last 125.2667 seconds. The preserved VO lasts 125.2509167 seconds. Near-matching overall duration does **not** establish phrase synchronization.
- The exact 34 script paragraphs and selected male narration are unchanged. There was no TTS call, additional tempo pass, model download or audio upload.
- `voice` and `words` remain null in the runtime manifest. No estimated word file, listening acceptance or human approval was created.
- No narrated or silent video export was produced in this step. The live authoring view is not a substitute for the requested narrated deliverable. Audio preview/export selection and the existing real-word/final-review gates remain intact.

## Remaining direction / production work

This is a first motion implementation, not a claim that every aspect of the treatment is finished. Refine final illustration detail, event-light rim response, dust/fragment polish, negative-finding holds and motivated transition finesse in a motion review. The map remains explicitly schematic. Confirm the historical window-distance, bark-stripping and size/height qualifications before publication. Final caption layout, readability at target display size, waveform/listening-based synchronization, mix decisions and ordered human approvals are still pending.

The original SVG board and its JSON are **design-stage snapshots**. Their `rendererImplemented:false` and `runtimeGap` fields describe that original stage, not the current runtime. `production-status.json` and the evidence listed here describe the later implementation.

## Relevant source and reproduction

Project sources: `film.js`, `direction-math.js`, `shot-plan.js`, `project.json`, `index.html`, `storyboard.json`, `blocking-provenance.json`, `production-status.json` in `Animations/projects/tunguska-1908/`.

```sh
# Recompile provisional blocking from the existing design; never aligns audio:
python3 Animations/projects/tunguska-1908/build-blocking.py
node --test Animations/projects/tunguska-1908/direction-runtime.test.mjs
node Animations/tools/restricted-runtime.mjs Animations/tools/animations.mjs inspect projects/tunguska-1908 --all
node Animations/tools/restricted-runtime.mjs Animations/projects/tunguska-1908/capture-motion-board.mjs
Animations/.venv/bin/python Animations/projects/tunguska-1908/build-motion-overview.py
node Animations/tools/animations.mjs serve projects/tunguska-1908 --port 3335
# In a second terminal while that server runs:
node Animations/tools/restricted-runtime.mjs Animations/projects/tunguska-1908/check-live-player.mjs
```

Media/evidence outputs remain local review materials. No commit, push, new repository, model installation, gate override or public media publication was performed in this step.
