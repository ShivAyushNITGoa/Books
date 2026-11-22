# The Day the Sun Almost Destroyed Modern Civilization

## Expanded-landscape revision — completed export

The newest instruction is **1.2× the original approved voice-04 recordings**, superseding 1.25×. Audio was rebuilt first from all five unchanged originals, then retimed once with pitch preserved. **283.041667 seconds / 6,793 frames / native 1280×720 / 24 fps**, all 68 paragraphs and 108 captions retained.

**The new complete 1.2× film is in [delivery/](delivery/carrington-event-narrated-landscape-720p.mp4)**: 94,688,400 bytes, all 6,793 native frames and audio decoded successfully. See [QA](delivery/QA.json), [frame audit](delivery/FRAME_AUDIT.json), and [review scope](delivery/REVIEW.md). The previous 1.25× film remains in Git history at `1879af9` and is not mislabeled as this revision.

### New work

- Four substantially expanded, smooth irregular landforms across a 10,560 × 9,280-unit working region. Terrain uses **5-unit cells near filming locations**, 20/40-unit regional cells, not the previous maximum 100-unit triangular patches. The current terrain has **441,900 triangles in 571 spatial tiles**. Shared boundary heights close resolution seams.
- **4,096² procedural ground texture**, biome/height/coast vertex color, shore/beach bands, curved sea surface, inland ridges/hills, graded settlements and an explicit line/road clearing. This is compressed illustrative geography, not a GIS survey.
- **28,660 trees / seven species/age types** in spatially instanced mixed woodland, dense groves, farmland rows, orchard/field boundaries, tropical agricultural terraces, boulders, town pavement, drains, street planting and waterfront bollards/crates. Built objects and trees use the same support surface.
- The passenger car used as a tractor is replaced by a **connected three-axle prime mover, four-axle low-loader, gooseneck/fifth-wheel coupling, timber cargo saddles, capped shipping bushings and chains ending at deck/load lugs**. Tires roll with the entire assembly's actual yard travel.
- Original station-built merchant sailboats with continuous indexed hulls, decks/planking, bulwarks, cabins, hatches, masts/booms, shaped sails, seams, shrouds/ratlines, anchors, rudders, fenders and quay moorings. Frozen ship-film sources are untouched.
- Removed Portland's pointless offshore out-and-back. Added explicit climb/cruise/arrival anchors. Transfers reparameterize **eye and attention together by visual scale**, replacing the prior one-frame final-kilometre jumps. Every-frame view-angle and log-focus-scale tests supplement positional continuity; actual temporal review is still required.

See [latest revision ledger](REVISION.md), [camera/geography direction](DIRECTION.md), and [historical/physical accuracy](ACCURACY.md). Tests and sampled review do not establish user aesthetic approval. The preview on port 3433 uses this new world and actual 1.2× audio.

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

46 project regressions cover complete script/takes/tempo, chapters/captions, every-frame camera motion/planet clearance, bounded attention, IK/gait, separated places, surface transforms, external field footpoints, wind-side asymmetry, four LOS paths, phase geometry, tire contact and closed/opposing traffic. Existing 52 kit tests and strict protected-original integrity remain required.

Actual native browser checks cover 304 states, 16 nonsequential pixel-identical seeks, matrices, task/table/camera clearance, native caption safe areas, battery-free circuit state and real root travel. Sphere and original merged-primitive bounds replace the invalid assumption that a whole batched world's bounding box is solid.

Stills and benchmarks do not establish final-file quality. Final compressed A/V must be completely decoded, hash/frame checked, loudness measured and visually sampled again. All-frame 640×360 diagnostics produce an atlas/CSV and flag review candidates; this is not every-frame native-resolution human inspection or full manual audio listening.

## Limits

Compressed regional and astronomical scales, stylized coastlines/buildings, simple cartoon facial/hand performance, no phonetic lip sync. Field/CME/grid/GNSS mechanisms are explanatory geometry—not calibrated MHD, full electrical-circuit, power reliability or operational constellation simulations. Modern consequences remain conditional, hospital backup is distinguished, Earth is not destroyed. The dramatic supplied title is qualified on screen. Prior ship/molasses productions and protected originals remain unchanged.
