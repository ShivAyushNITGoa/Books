# Nancy R07 — boats alongside, not inside, the American ships

## Request and cause

The user reported small boats embedded in the American ships and requested a fix, push and updated preview. Inspection found **two competing movement layers**: `app.js` set boat approaches, then `story-scenes.js` overwrote their coordinates. Both used world-axis targets at or inside the target ship instead of respecting each ship's yaw and scale. Paired boats ended only 0.8 units apart longitudinally, despite roughly four-unit hull lengths. The earlier framing tests did not establish collision clearance.

## Correction

- `vessel-motion.js` is now the single absolute-time controller for the American ships and the four escape/boarding boats. The application calls it after story updates and before world-matrix/water-mask updates. The competing position setters were removed.
- Boats begin with separated escape formations, reach an open-water staging area, then follow distinct outer approach lanes. The first and second pairs approach in separate windows. Smoothstep segment timing is continuous and does not depend on prior playback frames or camera visibility.
- Boarding berths are expressed in **target-ship local coordinates**: lateral 3.9 units, longitudinal −2.8/+2.8, transformed by the actual ship yaw and scale. Each pair therefore sits parallel to the ship, with a water gap, rather than at the hull's center. The paired boats are separated fore/aft, not stacked on top of each other.
- Oars fold alongside the boat near the ships instead of sweeping into their sides.
- A short wooden boarding gangway bridges the deliberate gap to the aft boat of each pair. The boarding actor crosses from the boat toward the rail and deck; it no longer emerges from below/inside the hull.
- The fort-arrival and boarding camera keys were adjusted to avoid a foreground sail and show both boats alongside each prize ship. Other camera phases remain unchanged. All-frame geometric camera limits remain enforced, not relaxed.

## Collision evidence and scope

A separating-axis check uses conservative oriented footprint rectangles: boat half-width 0.65 / half-length 2.15; ship half-width 2.15 × scale / half-length 6.4 × scale. The ship width includes lateral deck-gun allowance. The required separating-axis gap is 0.35 world units. Ship roll is small; these are conservative waterline/gun envelopes, not triangle-level collisions of every sail/rope/oar tip.

The source test checks every source frame with visible escape/boarding boats. `check-vessels.mjs` separately drives the **actual browser scene pose**, then reads its actual boat/ship transforms through `window.animations.vessels()`: it does not simply rerun the pure motion formulas. It checks all 12 boat/ship and six boat/boat pairs per frame. Native sample captures cover the voyage, arrival, approach and both boarding scenes. These checks do not certify all shore geometry or every frame's pixels.

The project regression suite also checks deterministic out-of-order seeking, a maximum two-unit horizontal boat step, local-frame mooring coordinates, parallel boat/ship yaw, gangway/actor starting positions, both boarding boats' portrait framing, caption invariants, dry-hull transforms and existing story/camera contracts.

## Preserved content

The exact narration, original speed processing, master/preview hashes, `caption-cues.json`, `timeline.json`, script and project duration/resolution are byte-for-byte unchanged from R06. The caption worker remains independent of WebGL. Caption word-level semantic synchronization is still not certified; this revision makes no new caption/listening approval claim. R06's previous full narration result is historical evidence, not relabeled as a new full playthrough.

The native 1440 × 2560 export remains paused. No MP4, private audio or generated screenshot is added to Git.

## Reproduce

```sh
node --test Animations/projects/nancy-island/scene.test.mjs
node Animations/projects/nancy-island/camera-audit.mjs
Animations/.venv/bin/python Animations/projects/nancy-island/prepare-review.py
cd Animations
node tools/restricted-runtime.mjs projects/nancy-island/check-vessels.mjs
node tools/restricted-runtime.mjs projects/nancy-island/check-caption-clock.mjs
npm run check
```

[Open R07 preview](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/?film=nancy-r07-clear-boarding). The current production status records the source binding and completed technical results.

## Completed R07 review

Binding: `67ca574ae539e21fe0756ed93efafe14f2f62860dedb3462caeaec17c424c3de`. All **18 project tests** pass, including the complete visible-boat sequence, seek determinism, paired-berth coordinates, gangways, camera framing and continuity. The actual browser scene passes **915 frames × 18 collision comparisons** (12 boat/ship plus six boat/boat pairs): minimum conservative separating gaps are **1.0125** and **1.0200** world units respectively, against the 0.35-unit requirement. No boat/ship or boat/boat footprint intersection was found in that scope.

Seven native 1440 × 2560 captures passed and were visually sampled, including both corrected boarding views. All 5,296 geometric camera poses pass, maximum angular step 1.668864 degrees/frame and maximum eye step 1.365146. The independent-caption regression passes with 11 boundary seeks and 4 worker samples during a deliberately blocked 180 ms main-thread interval. Toolkit checks pass 110 JavaScript / 54 Python tests. No browser errors were recorded.

The final native samples show separate boats alongside each ship, clear water between their hulls and the gangway connected to the aft boat. The exact audio settings, caption cues, paragraph timeline, script and project config remain byte-identical to R06. No complete R07 narration playthrough or MP4 encode was run; R06 full narration/caption/SFX evidence remains explicitly historical. Rendering stays paused.
