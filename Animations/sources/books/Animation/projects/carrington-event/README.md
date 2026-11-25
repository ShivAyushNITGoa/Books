# The Carrington Event — enclosed architecture / detailed space / 2K revision

## Current state: full native-2K export complete

**Updated native-2K film complete — supplied through the Arena file viewer** — native **2560×1440, 24 fps, 6,793 frames / 283.041667 seconds**, 301,930,355 bytes. Full A/V decode, all-frame diagnostics, loudness validation and final compressed-file sampled review completed. See [current QA](delivery/native-2k/QA.json), [frame audit](delivery/native-2k/FRAME_AUDIT.json), [delivery identity](delivery/native-2k/DELIVERY.json) and [review scope / visible limits](delivery/native-2k/REVIEW.md).

The latest 15-point request supersedes the preceding 720p delivery. **The tracked [720p film](delivery/carrington-event-narrated-landscape-720p.mp4), root delivery/QA.json and root delivery/FRAME_AUDIT.json are the previous completed revision**, preserved rather than relabelled as new. The current 302 MB full-quality 2K film is supplied as a file-viewer artifact, not an upscale of that old MP4. GitHub release asset upload failed at the upload endpoint; no functioning release-download URL is claimed. Local completed file: `Animation/output/carrington-event/delivery/carrington-event-narrated-landscape-2k.mp4`.

The complete approved script, five original voice-04 takes and **single originals-first 1.2× tempo conversion** remain unchanged. New quiet procedural Foley is chapter-relative and ducks beneath speech. No music or new narration.

## First version → last version / reuse

See the [complete cumulative improvement history](IMPROVEMENT_HISTORY.md): revision sequence, 80 implemented improvements, reusable extraction and remaining limitations. The [shared production kit](../../tools/production/README.md) and [future-film acceptance template](../../templates/film-production/ACCEPTANCE.md) carry the general techniques forward without changing this delivered film's frozen runtime.

## This source revision

- **Enclosed buildings:** all five working locations now have opaque complete roofs, side elevations, glazed window apertures, front walls, open double entrance doors, vestibule partitions, floor support, roof beams, gutters and practical fixtures. These are not camera-facing open stages or camera-dependent disappearing walls. The lens travels through entrances. Per-frame tests check the five architectural envelopes.
- **Telegraph termination:** one exterior/interior wall-feedthrough contract, insulator plates, properly routed interior cable and rounded exterior service loops. Filleted cable geometry preserves exact terminal endpoints without spline overshoot or sharp right-angle elbows into the instrument. Line and earth return remain connected when the source is bypassed.
- **Transmission and transformers:** shared HV/LV/neutral ports, individually connected switch input/output lugs, vertical bushing approaches, distinct phase jumper routes, shield wires, paired conductors and grounded vault transitions. Removed duplicate central conductors and dead-end feeder spurs. This is a schematic explanatory grid, not engineered protection/voltage-clearance certification.
- **Carrington's observatory:** enclosed room, axis-aligned supported refractor, recessed objective, focus rack, adjustable support/tripod, an actual screen easel, projection beam ending on the screen, observation desk/records/storage. Removed the unsupported old lamp in the lab. Safe projection is illustrated; no direct solar viewing.
- **Phone workplace:** complete glazed research office, storage/books/reference frames, server hardware, plants, workstation accessories and supported device-sized phone/cradle. Ground receiver coordinates are unchanged and still match the orbital signal endpoints.
- **Satellites:** six articulated solar-array wings / 300 cells, backsheets and braces, hinge hardware, foil seams, fasteners, radiator louvers, paraboloid antenna with three feed struts, thrusters and star tracker. A directed close approach makes the hardware visible before returning to the constellation and ground receiver.
- **Camera:** entrance/exit corridors replace through-roof transfers; extended logarithmic-scale space departure, additional high exterior approach, satellite detail pass and revised phone dolly. Tests retain continuous motion, bounded frame angle/scale, surface clearance and deterministic seeks. Transfers remain deliberately time-compressed.
- **Cities:** ground-level shopfronts/canopies, roof hatches/coping/water storage, bins/bollards/cycle stands and corner traffic signals, all on existing reserved lots/verges; no new building rows or contradictory roads.
- **Aurora and ships:** five finely tessellated folded curtains with a low green emission rim, filament detail and red upper emissions; additional deck cargo, barrels, belaying pins/lines, wheel and supported tender on the period merchant hulls. Original ships projects remain immutable.
- **Earth on descent:** original 8K coastline atlas / relief and 4K clouds, 256×160 globe, textures explicitly uploaded before frame zero, local terrain enabled earlier during descent and altitude-based cloud fade near the surface. The atlas is original illustrative art derived from public-domain cartography, not measured satellite/DEM data.
- **Sound:** 122 low-gain procedural cues/beds: telegraph keys/sparks, paper, harbour shore/rigging, traffic, diesel, transformer hum, soft monitoring alerts and device tap. Sidechain speech ducking; measured mix and final loudness gates. Two quiet space accents are explicitly non-diegetic, not sound propagating in vacuum.
- **Solar monitoring station:** complete operations building, furnished consoles, physical keyboards, racks/status lamps, cable ladder, redundant service equipment and glazed supervisor-room partition. In-world observation displays remain; the persistent editorial HUD remains removed.
- **Storm interaction:** dayside bow-shock surface, diverted plasma trajectories outside the opaque planet, field compression, magnetotail and polar emission ovals. No burning/exploding Earth; schematic geometry, not an MHD simulation.
- Removed the duplicate small opening chapter title. Captions and occasional brief chapter cards remain.

## Reproduction

From repository root, after installing `Animation` dependencies and a compatible Chromium:

```sh
python3 Animation/projects/carrington-event/tools/mix_audio.py
node --test Animation/projects/carrington-event/tests/*.test.mjs > Animation/output/carrington-event/project-tests.log
node --test Animation/tests/*.test.mjs > Animation/output/carrington-event/repository-tests.log
node Animation/tools/verify-lock.mjs --strict-originals --base 56c4e7e98603309e453fc675241c1b9012113e84 > Animation/output/carrington-event/lock.log
FILM_WIDTH=2560 node Animation/projects/carrington-event/tools/browser-check.mjs
node Animation/projects/carrington-event/tools/render.mjs --width 2560 --review output/carrington-event/enclosed-2k-review
node Animation/projects/carrington-event/tools/source-manifest.mjs
node Animation/projects/carrington-event/tools/render.mjs --width 2560 --out output/carrington-event/carrington-picture.mp4
python3 Animation/projects/carrington-event/tools/finish_job.py
```

Sandbox Chromium requires `LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp CHROMIUM_PATH=/tmp/chromium`. The finishing helper requires Pillow/NumPy/OpenCV; use `/tmp/dario-analysis-venv/bin/python` here. Do not rerun retiming/planning during a render; original narration is already approved and prepared.

`production.json` is the native-resolution and quality contract. The renderer captures its own source fingerprints; finalization rejects drift, missing full-frame telemetry, non-native dimensions, stale audio, failed tests/browser checks or bad full-file decode/loudness. Large CRF18 picture, CRF20 2K delivery and diagnostics stay in ignored `Animation/output/carrington-event/`. **Do not bitrate-starve 2K into a sub-100MB Git object.** Deliver the full file through the file viewer / GitHub release asset. Final QA/review must identify the actual resulting file, not the preserved 720p predecessor.

`tools/serve.mjs` binds `0.0.0.0:3433`; play uses the current complete soundtrack, with seek and CC controls. `--still` / `--review` / short `--start` and `--end` renders are preflight, not a complete export.

## Validation and honest limits

66 project tests currently pass at source preflight, including the new envelope, cable, spacecraft, plasma clearance, sound and 2K contracts. The 52 repository kit tests and strict protected-original integrity remain mandatory. Frozen-source native 2K browser validation passed 304 samples and 16 deterministic seeks, with no errors, detected issues or warnings. All 60 native 2K preflight stills (seven sheets, plus full-size problem views) were visually inspected. Three native 2K temporal clips (24 frames each) decoded successfully; six sampled motion frames per clip were inspected for the lab entrance, storm/field coupling and phone arrival. The new full export passed strict A/V decoding of all 6,793 frames, with zero dropped/duplicated/exact-adjacent-repeat or near-black frames. Final compressed-file sampled review covered all six chapter sheets (51 frames), ten overview sheets (114 frames) and nine candidate-transition sheets (72 frames). Final audio measures −16.77 LUFS / −1.70 dBTP; SSIM against the picture mezzanine is 0.995028. Post-render tests and protected-original checks passed again. Some transfers remain abrupt with brief wall-dominant/sparse views; see [actual review and limits](delivery/native-2k/REVIEW.md) and [revision ledger](REVISION.md).

Compressed geography and space scales; original stylized rooms/cities, illustrative atlas/relief/clouds; simplified educational circuits/solar physics, not calibrated simulations. Test gates and sampled inspection are not every-frame native human review, complete manual audio listening, universal mesh-collision certification or user aesthetic approval. Historical reproductions are interpretive. Earlier protected projects/originals remain unchanged.
