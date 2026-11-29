# Tunguska — visual and camera direction

**Design-stage snapshot, not a rendered or approved film.**

**Active revision 04:** [sound-effects live review](revision-04.md) adds 18 original scene-linked effects, with separate level and VO-only comparison controls. No video export has started.

**Revision 03 baseline:** [deeper material detail and current narration +1.10×](revision-03.md) are implemented: 113.856 seconds, effective 1.265× original. Open the live preview before rendering.

**Historical revision 02:** [earlier visual beats and richer scene details](revision-02.md) are now implemented; refresh the live preview. Timing remains an editorial estimate, not measured word alignment. Rendering is still on hold.

**Implementation update:** the existing runtime now contains a later 28-shot visual-blocking implementation with the designed cameras and original Canvas art. See [current implementation status](implementation-status.md) and [actual runtime keyframes](../../../deliveries/tunguska-1908/implemented-28-shot/runtime-28-shot-key.jpg). The design JSON’s `rendererImplemented:false` and `runtimeGap` fields, and the original handoff section on the SVG board, record the earlier design stage; they are not current runtime status. Measured VO timing and final production review remain pending.

Open **[visual-camera-direction.html](visual-camera-direction.html)** for the main self-contained visual board. It contains 28 original SVG composition studies, 12 sequence treatments, exact script phrase anchors, per-shot numeric camera keys, action progressions, transitions, optional sound notes and acceptance checks. The caption/subject-safe toggle helps evaluate planned composition; it does not certify final caption layout or any platform UI.

## Deliverables

- `visual-camera-direction.html` — complete readable visual board; no network dependencies.
- `direction-overview.jpg` — all 28 composition studies on one 1296 × 4618 overview sheet.
- `directors-treatment.md` — detailed text treatment and camera implementation handoff.
- `direction-plan.json` — authoritative authored design data. Edit this before rebuilding.
- `direction-panels/*.svg` — 28 individual original vector composition studies.
- `direction-validation.json` — script coverage / numeric design checks.
- `board-browser-check.json` — desktop/mobile document checks, not animation QA.

## Narrative / camera progression

| Sequence | Shots | Directing intention |
|---|---|---|
| 01 — Hook | 01A–B | Sky-dominant lateral reveal → ground-near consequence; establish a recurring forest landmark. |
| 02 — Missing evidence | 02A–C | Ground survey, evidence detail, deliberate widening; let empty space carry the mystery. |
| 03 — Date / place | 03A | One readable date and schematic locator; motivated editorial transition back into the forest. |
| 04 — Witness reconstruction | 04A–C | Track the fireball, hold reflected light, then show a single distant aloft expansion. |
| 05 — Pressure | 05A–C | Root/soil insert, geographically separate window insert, ordered forest tree response. |
| 06 — Extent | 06A–B | Survey rise into damage → explicit overhead approximate-area diagram. |
| 07 — Survivors | 07A–B | Occluding trunk reveal → vertical detail inspection; slow down near the ellipsis. |
| 08 — Search | 08A–C | Notebook expectation → two quiet negative findings → give the sky more room. |
| 09 — Explanation | 09A–D | Motivated upward reveal → atmosphere entry → breakup aloft → pressure-to-tree-fall explanation. |
| 10 — Name | 10A | Nearly locked title resolution over the previously explained pattern. |
| 11 — Size reversal | 11A–B | Diameter bracket → explicit different-scale composition; no misleading single-scale city comparison. |
| 12 — Counterfactual | 12A–B | Match canopy to generic roofs, label HYPOTHETICAL immediately, then widen without another disaster spectacle. |

## Meaning of the numbers

- `u` is normalized shot progress from 0 to 1, **not seconds or measured word timing**.
- `cx` / `cy` are sequence-local composition-plate camera centers, not geographical coordinates.
- `zoom` is 2D composition scale, not a physical focal length.
- `rollDeg` is zero except the tiny damped ground-vibration insert.
- `startFrame` / `endFrame` are deliberately null. Earlier 12-scene estimated frames are retained only as clearly labeled legacy references, not allocation of these 28 new shots.
- Art panels illustrate one key composition. They do not apply or validate the proposed camera transforms, and do not show every action beat or transition.

## Preserve / do not infer

The original 34 script paragraphs and existing 125.2509167-second male VO at 1.15× are unchanged. No new voice generation, model download, audio upload, forced alignment, measured word file, listening acceptance or human approval was performed or fabricated. Optional sound ideas are not an implemented mix.

`Animations/projects/tunguska-1908/film.js` remains the earlier 12-scene concept. It has **not** been upgraded to the 28-shot direction. Runtime plates, camera transforms, parallax, refined breakup and tree propagation remain implementation work. Source-review flags in the treatment remain open, especially window distance, witness brightness, bark detail, size estimates and final cartography. This document adds no new source verification.

## Rebuild / check

Run from the Books repository root, using already available dependencies:

```sh
python3 Animations/docs/productions/tunguska-1908/validate-direction.py
python3 Animations/docs/productions/tunguska-1908/build-direction-board.py
node Animations/tools/restricted-runtime.mjs Animations/docs/productions/tunguska-1908/check-direction-board.mjs
Animations/.venv/bin/python Animations/docs/productions/tunguska-1908/build-overview.py
```

The browser check creates intermediate captures in excluded `Animations/.cache/tunguska-direction-review/`; the overview builder uses them. The board builder requires only Python's standard library. Browser checking uses existing Playwright/Chromium; overview assembly uses existing Pillow. No additional packages or models are downloaded by these commands.

Checks cover 12 sequences, 28 unique subshots, all 34 original script paragraphs, script hash, cue fragments, bounded/ordered camera keys and action beats. Browser checks cover navigation targets, 28 displayed panels, 1440 px desktop / 390 px mobile overflow, working guide toggle, browser errors and absence of external requests. None substitutes for actual camera-render inspection, synchronization, listening review or final approval.
