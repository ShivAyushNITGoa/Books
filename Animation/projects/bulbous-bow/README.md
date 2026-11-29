# Why Ships Have a Strange Bulge Under Their Nose

A complete **205.25-second narrated portrait film** using the user's entire supplied English script (568 body words), delivered as a tighter **1.2× programme** (171.04 seconds) with an external foley bed and spoken-word caption highlighting. The new direction deliberately avoids the previous film's repeated object-centred camera journeys: explanations are held from one side, with purposeful travel between actual outdoor and indoor settings.

## Review revision

The current film incorporates the user's requested corrections: a **reference-shaped bow integrated into one welded hull mesh**, restored outward-facing hull plating and a **higher-riding ship**, a lab floor physically separated from the terrain to remove depth flicker, and slow camera tracking/dolly/crane moves as well as active wakes, sea response, pond impacts and testing machinery. English VO, full script and duration are unchanged. See [the changes, geometric causes and regression checks](REVISION.md).

## Smooth-camera pass

The rendered camera now runs through three Gaussian tracks before anything hits the screen: the eye position (sigma 0.5 s at 60 Hz, rounding every C1 tangent kink into a glide), the orientation (sigma 1.1 s over a +/-3 s window) and the portrait-dolly depth (sigma 0.18 s, applied as one smoothed product with the focus fade so window ramps cannot cliff). Peak acceleration through the timeline dropped from over 900 m/s² to under 513 m/s², and `tests/production.test.mjs` now asserts a <600 m/s² ceiling alongside the never-park test. The bulb head was pushed rounder still: nose sections at a 0.52 exponent (near-circular), a wider flattened tip plateau in the stem stations, fuller bottom and top shoulder transitions — exposed width 3.76 m, still one welded genus-zero hull.

## Perpetual-motion camera pass

The rail never parks: a browser-side test asserts the rendered position keeps moving (no hold of 1.5 s or more below 0.2 m/s) in every scene, and the long explanations now sweep **one-way around their subject** for fresh angles — bow-quarter to abeam at sea (~70°), across the ripple pond, along the design basin, down the tow tank, and a deeper closing arc on the final approach. The old flat 25° hold is replaced by per-scene sweep budgets (dock 45°, sea 95°, final 60°) with a no-oscillation check, so the camera still never turntables or reverses back-and-forth circling. The bulb itself was reshaped to a real rounded head — blunt near-circular nose sections, fuller near-keel belly and rounder stem shoulders (exposed width 3.57 m, still a single welded hull). Detail passes add anchors and hawse rings, deck hatches, radar and life rafts on the ship; fenders, bollards, a second ladder and an inspection scaffold in the dry dock; wall conduits, cable trays and a tool cabinet in the lab; a third gantry crane, mooring dolphins and a channel buoy at the terminal; a buoy off the ocean track and three more crew figures.

## 1.2x engagement pass

`speed.js` exports the single programme speed (`SPEED = 1.2`); captions, chapters and the camera rail stay on the authored narration clock while the player plays `#vo` at 1.2x, the renderer samples every `1.2 / 24` narration seconds and `tools/finish.py` muxes the voiceover through `atempo=1.2`, so the delivered MP4 is 4,105 frames / 171.04 s. The eye rail's explanatory sweeps were widened toward their tested speed caps (dry-dock descent, bow-wave and interference passes, the ripple pond and the underwater glide) for stronger parallax; travel segments between geography remain time-compressed. `tools/mix_foley.py` builds `audio/foley.flac` from two public-domain Unlicense sample packs (`code4fukui/sound-cc0`, `mrbid/Sound-Effects`, kept outside Git under `Animation/output/bulbous-bow/sfx-src/`) plus synthesised pond plops and underwater bubbles — 38 narration-clock events, no music — mixed under the voice by `finish.py`. The burned-in captions highlight the **word currently being spoken** (char-weighted per-word spans inside each cue; no forced alignment is claimed).

## Delivery

- [Watch/download the narrated film](delivery/bulbous-bow-narrated-720p.mp4) — H.264/AAC, **720 × 1280, 24 fps, 4,105 frames (205.25 s of narration at 1.2x = 171.04 s)**.
- [English captions](delivery/captions.srt, timestamps at delivered-video time), also burned into the video with the active spoken word highlighted.
- [Selected English voiceover](delivery/voiceover.flac), [poster](delivery/poster.jpg), [delivery measurements](delivery/production.json).
- [Original full script](script.txt), [caption/chapter timing](narration.json), [direction and review notes](DIRECTION.md).

The MP4 is the finished deliverable; the browser animation is editable production source, not a replacement for an exported video. The final-file production manifest is written by `tools/finish.py` only after successful mux, full decode, audio measurement and frame-count checks.

## Story and staging

Narration-clock times below; the delivered film runs at 1.2x.

| Programme time | Explanatory action |
|---|---|
| 0–29 s | A dry-docked cargo ship exposes the apparent design mistake below its bow. Camera descends within the excavated dock, then rises to leave. |
| 29–64 s | The moving ship displaces water; bow-wave energy is linked to engine work. Calm starboard bow views, not a turntable. |
| 64–85 s | One descent below the waterline reveals the bulb, with illustrated flow tracers. |
| 85–105 s | Bow and bulb wave components are shown separately and combined; cancellation is partial. |
| 105–120 s | Two sources in a real outdoor ripple pond demonstrate superposition. |
| 120–157 s | An outdoor model-design basin connects efficiency with speed/loading and contrasts matched and off-design conditions. |
| 157–176 s | Camera enters an actual separate naval laboratory, where a carriage tows a miniature model and screens show schematic measurements. |
| 176–187 s | Travel past a working cargo terminal connects many voyages with operating economics. |
| 187–205.25 s | Return to the ocean for the final wave-maker reveal, with a slow final approach. |

This is a continuous, time-compressed geographic journey, not a real-time shipyard flight. Two full-size ships occupy the dry dock and ocean; **only miniature models** are in the model-testing facilities. People use the established flat illustrated character drawing on upright billboards, not full 3D human meshes.

## Physical explanation: scope and limitations

The waves are **dimensionless teaching schematics**, not a hydrodynamic simulation. Opposed sinusoidal components illustrate how one part of a wave system can weaken another. The result is not completely flat. A phase/amplitude mismatch illustrates why an off-design bulb may increase resistance. No numerical fuel-saving percentage, measured towing force, Reynolds/Froude equivalence or CFD accuracy is claimed. Real ship wave fields, viscous effects and optimisation are more complex than this explanatory model.

The pond analogy is explicitly an analogy, not a literal hydrodynamic model of a translating ship. Underwater flow lines are illustrative tracers. The entire supplied script is retained; explanatory disclaimers supplement it rather than rewriting its narration.

## Source map

- `assets/ship.js`: single welded parametric hull/forefoot/deck, bridge, containers, fittings, propeller and miniature variants.
- `environment/geography.js`: shared coastal terrain/seabed, excavated dock, garden grading and regional trees.
- `environment/facilities.js`: dock engineering structures, pond garden, outdoor basin, separate tow-tank building and cargo terminal.
- `environment/waves.js`: ocean/bow wave shaders, two-source pond surface, model-basin waves and underwater tracers.
- `environment/atmosphere.js`: daylight and smoothly changing underwater visibility.
- `direction/`: chapter timing, independently authored eye/aim rail, smooth quaternion orientations and portrait feature-framing protection.
- `speed.js`: single 1.2x programme-speed constant shared by player, renderer and finalizer.
- `world.js`: deterministic world assembly, illustrated cast, carriage/model movement and animated research screens.
- `ui/overlay.js`: English captions, feature leaders and compact wave/energy/operating-condition schematics.
- `film.js`, `index.html`: deterministic canvas playback, audio controls and camera telemetry.
- `tools/prepare_audio.py`: original selected-take assembly, loudness normalisation and speech-activity/word-weight captions.
- `tools/mix_foley.py`: external Unlicense SFX + synth cue mix into `audio/foley.flac` with a source/license manifest.
- `tools/render.mjs`, `tools/finish.py`: actual frame export at 1.2x, narration/foley mux and final-file QA.

Shared local dependencies are referenced, not duplicated: bundled Three.js, the OFL caption font, static geometry batching, established illustrated character drawing and the local preview/media tooling. No stock imagery, external CDN or credentials are required to play the film source.

## Reproduce

From the repository root, install the existing `Animation` Node dependencies and a compatible Playwright Chromium. FFmpeg is resolved by the repository media helper; Python finishing accepts `FFMPEG_PATH`.

```sh
node --test Animation/projects/bulbous-bow/tests/production.test.mjs
node Animation/projects/bulbous-bow/tests/browser.mjs

# Optional: rebuild the unchanged selected voice from its eight source takes.
python3 Animation/projects/bulbous-bow/tools/prepare_audio.py

# Rebuild the foley bed from the downloaded Unlicense packs (see mix_foley.py header).
FFMPEG_PATH=... python3 Animation/projects/bulbous-bow/tools/mix_foley.py

# Representative review images (ignored intermediates).
node Animation/projects/bulbous-bow/tools/render.mjs \
  --width 360 --review output/bulbous-bow/review

# Full-resolution rendered picture, then narration and delivery QA.
node Animation/projects/bulbous-bow/tools/render.mjs \
  --width 720 --out output/bulbous-bow/bulbous-bow-clean-720p.mp4
python3 Animation/projects/bulbous-bow/tools/finish.py

# Preserve the approved original projects.
node Animation/tools/verify-lock.mjs --strict-originals \
  --base 56c4e7e98603309e453fc675241c1b9012113e84
```

The sandbox's compatible Chromium needs `CHROMIUM_PATH=/tmp/chromium` and `LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp`; those temporary runtime paths are not project dependencies. On a normal installation use Playwright's installed browser instead.

For browser playback, run the existing animation preview server and open `/projects/bulbous-bow/index.html`. Rendering is deterministic and supports arbitrary seek times, caption toggling, review stills and start/end ranges. Intermediate videos, raw PCM, screenshots and telemetry stay in ignored `Animation/output/bulbous-bow/`, not Git.

## Review honesty

Automated tests check the complete script/caption text, timing, 1.2x speed wiring, interference teaching model, dry-dock/terrain clearance, portrait feature framing and lack of ship-circling over every delivery frame. Browser review checks representative poses and catches JavaScript **and shader compilation** errors. Final finishing checks decode, black intervals, frame count, picture-stream preservation and narration loudness. Representative rendered images were visually inspected; this is not a claim of manual listening, human review of every frame or parity with the supplied railway reference.
