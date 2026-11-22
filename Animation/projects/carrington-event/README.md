# The Carrington Event — city / office / Earth revision

## Current revision: completed export

Latest review requested road/building collision repairs, chairs for telegraph operators, a cleaner display, a high-resolution Earth, expanded cities, better offices and more detailed transmission infrastructure. **[Watch / download the complete revised video](delivery/carrington-event-narrated-landscape-720p.mp4)** — 94,689,849 bytes. Full A/V decode and all-frame diagnostics passed; see [QA](delivery/QA.json), [frame audit](delivery/FRAME_AUDIT.json) and [review scope](delivery/REVIEW.md). The preceding 1.2× film is preserved at `50c0b36` and in an ignored local archive; it is not this revision.

Approved voice-04 is unchanged: **1.2× originals-first tempo, 283.041667 seconds, 6,793 native 1280×720 frames at 24 fps**, complete script and captions. No new narration, pitch change or omissions.

### Changes in this revision

- **One road/lot contract** replaces contradictory street/building plans. Hospital and bank move behind the curb; the old cross-street through the bank is removed. Car and bus swept footprint samples are tested against all city plots. Expanded districts use curved support matching the spherical world, not a raised rectangular plate.
- **Expanded cities:** connected street blocks, several skyline/low-rise districts, setbacks, roof plant, parapets, side windows, drainage, verges, benches and a bus shelter. No independently generated second row of buildings over a street.
- **Supported seated actors:** physical period chairs and modern operations chairs, feet on the floor, bent IK legs and a torso aligned with the seat. Both telegraph operators and Carrington have chairs.
- **Furnished cutaway offices:** panelling, skirting, doors, side returns, mail pigeonholes, filing drawers, ledgers, dispatch bench, clock and oil desk lamp. The camera-facing wall/roof remains open by design.
- **Cleaner main display:** brief chapter arrivals and captions only; removed the persistent counter, progress timeline, navigation inset, technical footer, transfer readouts and battery-status banner. Actual story devices and operations screens remain.
- **Earth:** 8,192×4,096 land/biome surface and relief art, 4K clouds, higher-resolution sphere and rim atmosphere. Natural Earth 1:50m public-domain coastlines/lakes replace hand-drawn polygon blobs. Biome/relief/cloud art is procedural illustration, NOT measured elevation or satellite observations. See `assets/earth/provenance.json` and `CREDITS.md`.
- **Grid:** bolted/braced tower footings, ladders, shield wires, bundled phases/spacers, switch bays, insulators, connected jumper terminals, cable trenches, cabinets, oil containment, bonding and additional transformer fittings. Not an engineering-certified switching or protection simulation.
- Higher transformer-to-city departure avoids the earlier roof-level route. Core original audio, connected world, detailed ships and protected older projects remain unchanged.

**56 project tests, 52 kit tests and strict original integrity pass.** Final browser preflight passed 304 samples and 16 deterministic seeks without errors or detected issues. Native still and short temporal review preceded the full export; all 6,793 compressed frames and audio decoded successfully. Automated checks and sampled review are not user aesthetic approval.

## Reproduction

From repository root, Node 22 / Python 3 / Chromium / FFmpeg:

```sh
cd Animation && npm ci && cd ..
# Always recreate baseline before the single tempo conversion:
python3 Animation/projects/carrington-event/tools/retime_audio.py
node Animation/projects/carrington-event/tools/plan.mjs
python3 Animation/projects/carrington-event/tools/mix_audio.py
mkdir -p Animation/output/carrington-event
node --test Animation/projects/carrington-event/tests/*.test.mjs > Animation/output/carrington-event/project-tests.log
node --test Animation/tests/*.test.mjs > Animation/output/carrington-event/repository-tests.log
node Animation/tools/verify-lock.mjs --strict-originals --base 56c4e7e98603309e453fc675241c1b9012113e84 > Animation/output/carrington-event/lock.log
node Animation/projects/carrington-event/tools/browser-check.mjs > Animation/output/carrington-event/browser-check.log
node Animation/projects/carrington-event/tools/render.mjs --review output/carrington-event/review
node Animation/projects/carrington-event/tools/source-manifest.mjs
node Animation/projects/carrington-event/tools/render.mjs --out output/carrington-event/carrington-picture.mp4
python3 Animation/projects/carrington-event/tools/finish_job.py
```

The finishing helper requires Pillow, NumPy and OpenCV in its Python environment. In this sandbox use `/tmp/dario-analysis-venv/bin/python`, and prefix Chromium commands with `LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp CHROMIUM_PATH=/tmp/chromium`. Otherwise use the installed Playwright Chromium and system FFmpeg or the bundled static binary.

`tools/serve.mjs` binds `0.0.0.0:3433` (optional `PORT`). `render.mjs --start 98 --end 102` makes a short diagnostic, not a full film. The production keeps width 1280, captions on and 24 fps. Do not change runtime during export: source fingerprints include geometry, direction, captions, font, Three.js and the actual retimed narration bytes. Finalizer rejects incomplete frame telemetry, source drift, failed tests/preflight, bad decode, size, audio or video properties.

Publication is native-resolution, whole-film two-pass 2,500-kbit/s average VBR when needed to remain within GitHub's per-file limit; no per-shot low peak cap or resolution/fps reduction. Original CRF18 picture and large evidence stay under ignored `Animation/output/`. `--reuse-video` is recovery for a complete same-source publication encode only, not a previous-version MP4.

## Tests and review scope

56 project regressions cover complete script/takes/tempo, chapters/captions, every-frame camera motion/planet clearance, bounded attention, IK/gait, separated places, surface transforms, external field footpoints, wind-side asymmetry, four LOS paths, phase geometry, tire contact and closed/opposing traffic. Existing 52 kit tests and strict protected-original integrity remain required.

Actual native browser checks cover 304 states, 16 nonsequential pixel-identical seeks, matrices, task/table/camera clearance, native caption safe areas, battery-free circuit state and real root travel. Sphere and original merged-primitive bounds replace the invalid assumption that a whole batched world's bounding box is solid.

Stills and benchmarks do not establish final-file quality. Final compressed A/V must be completely decoded, hash/frame checked, loudness measured and visually sampled again. All-frame 640×360 diagnostics produce an atlas/CSV and flag review candidates; this is not every-frame native-resolution human inspection or full manual audio listening.

## Limits

Compressed regional and astronomical scales, stylized coastlines/buildings, simple cartoon facial/hand performance, no phonetic lip sync. Field/CME/grid/GNSS mechanisms are explanatory geometry—not calibrated MHD, full electrical-circuit, power reliability or operational constellation simulations. Modern consequences remain conditional, hospital backup is distinguished, Earth is not destroyed. The dramatic supplied title is qualified on screen. Prior ship/molasses productions and protected originals remain unchanged.
