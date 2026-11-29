# Camera revision 04 — continuous motion, not segmented zoom pulses

## Diagnosis

The user's observation was reproducible in the camera code, not just subjective playback preference.

1. `cameraAt()` previously applied a fresh **smoothstep independently between each pair of keys**. Smoothstep's derivative is zero at both ends. Every shot had an interior key at progress **0.62**, so the camera slowed almost to a stop there and then accelerated again. This produced two separate zoom pulses inside a nominally single move.
2. Each shot also started a new camera at unrelated start coordinates/zoom. This was inappropriate when the underlying plate continued: the approach shoreline, Mayak exterior, sediment section, regional spread, containment section and final pullback visibly restarted their motion.
3. Camera values were evaluated in the film as well as in the monitor. Merely changing the direction table or UI would not have been sufficient; the rendered native geometry had to use the corrected evaluator.
4. Some same-plate visual phases also restarted: reed/ripple motion used each shot's local progress, and regional route arrows faded out then reappeared at the next cut. These resets were separate from the camera but reinforced the segmented impression.

Before-state analysis sampled all authored frame-to-frame zoom values. **All 30 shots** had a near-pause around the internal key, using the declared diagnostic threshold of less than 15% of median absolute log-zoom speed. The six proposed shared plate tracks exposed **13 same-plate boundaries** with camera restarts. See `review/camera-before.json`; original camera source and shot plan were preserved in ignored review files.

## Correction

### Continuous velocity through keys

The evaluator now uses **shape-preserving cubic Hermite interpolation (PCHIP-style tangents)**. Interior keys share a nonzero derivative for monotone moves instead of being eased independently to zero. Position is interpolated in its native units; magnification is interpolated in **log-zoom**, so equal increments correspond to equal proportional/perceived zoom motion. Constant axes stay constant and the interpolation remains bounded by authored values.

This is deterministic evaluation from an absolute source frame. It does not accumulate deltas, depend on playback history, smooth audio time, change narration speed or hide timing mistakes behind browser-only CSS transforms.

### Six shared absolute-frame tracks

Connected views now sample a single master camera over the entire plate run:

| Shared camera track | Shots | Motion intent |
| --- | --- | --- |
| Shore approach | 01A → 01B | One continuing approach from wide lake to human-scale shore |
| Mayak truck | 03B → 04A | Continuous lateral industrial reveal through fence/pipe layers |
| Into sediment | 05A → 05B → 06A | One progressive push/down move from outfall to retained mud |
| Regional spread | 08C → 09A | Continuing regional pullback, no scale reset at the lake-boundary explanation |
| Containment to stewardship | 09B → 09C → 10A → 10B → 11A → 11B → 11C → 12A | One controlled push/down through infill, cover, retained waste and monitoring |
| Final pullback | 12B → 12C | One continuous withdrawal from the covered source to prior external spread |

These tracks remove resets at **13 boundaries**. Local start/middle/end values in the direction board are **samples of the shared track**, not new ease/stop waypoints. The four earlier isolated close-up endpoints are superseded where they conflicted with a shared motion; the sediment end still reaches 1.50× and the independent dust move still reaches 1.22×. The containment sequence keeps moving through its close views toward 1.40× rather than repeatedly snapping between standalone zooms.

There are still **16 editorial cuts to different composition plates**. A lake, clock, instrument insert and regional schematic are not one physical camera space. This pass deliberately does not fake a seamless 95-second take or interpolate unrelated geography just to keep a zoom number continuous.

### Rendered scene and background phase

The film's rendered primitives and the director's camera monitor now use the same `cameraForShot()` result. Shared camera progress also drives continuous shoreline reed/ripple phase and regional route fading. Local explanatory action—filling rocks or placing blocks—retains its own shot progress, so removing a camera reset does not restart or stretch the narration, SFX or construction event timings.

## Verification

- After-state analysis finds **zero internal near-pause shots**, versus 30 before.
- At all 13 shared boundaries the log-zoom step matches its neighbours to floating-point precision: maximum join-to-neighbour speed ratio approximately **1.000000000001**, rather than a reset spike or reversal.
- **21 project tests** cover continuous key velocities, no interior slow pulse, shared boundary transforms and velocity, no interpolation overshoot, arbitrary-seek determinism, native scene budgets, persistent contaminants, source qualifications and the existing sound scheduler.
- An actual-browser probe inspects **52 rendered frames around the 13 joins**. Stable world vertices in native scene snapshots match the corrected camera projections with **zero observed normalized-vertex error**. This verifies the renderer, not just camera metadata.
- All-frame native browser inspection, 90 refreshed runtime captures, 30 midpoint seek/pixel comparisons, desktop/mobile preview checks, sound-output checks and a full narration/SFX playthrough are refreshed for this revision. Current results are recorded in `camera-revision-04-status.json` in deliveries.

The numerical continuity checks describe source-camera motion at 30 fps. They do not promise uninterrupted device display under browser/system load, certify editorial phrase matching or constitute human listening/production approval.

## Unchanged

Selected **voice-03**, the exact 25-paragraph script, **1.10× original VO**, 95.176958-second narration, all 30 shot boundaries, 23 SFX events, nine SFX assets, default mix levels and material artwork remain in place. No new voice processing, soundtrack replacement, model download, measured words, approval or video encoding is introduced.

Open the updated live preview on **port 3338**. The direction board includes the revised camera tables and track semantics. Review the actual motion before requesting another video export.
