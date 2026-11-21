# The Day the Sun Almost Destroyed Modern Civilization

## Connected-world revision — complete narrated film

The user reviewed the first landscape film and requested a structural rebuild, not cosmetic additions. This revision uses the complete approved **voice-04 at pitch-preserving 1.25× tempo**, native **1280×720 / 16:9 / 24 fps**, **271.708333 seconds / 6,521 frames**. Same script, 68 paragraphs, 108 captions.

[**Watch / download the rebuilt narrated film**](delivery/carrington-event-narrated-landscape-720p.mp4) · [Final-file QA](delivery/QA.json) · [Decoded-frame audit](delivery/FRAME_AUDIT.json) · [Review scope and visible limitations](delivery/REVIEW.md)

The **complete revised MP4** is 90,931,811 bytes (86.72 MiB), with 6,521 decoded frames and no dropped, duplicated or exact-adjacent-repeat frames. Approved voice-04 is at **pitch-preserving 1.25× tempo**. Final AAC measured **−16.79 LUFS / −1.28 dBTP**. All 108 captions are burned in and supplied separately. The earlier 339.625-second film remains in Git history at `77be8ff`, not presented as this delivery.

Final picture SHA-256: `cd447c370858ecb4ffa425533b8912f4430609eeec6c584624477959f1db9e23`.

The compressed MP4 was fully decoded and visually sampled after encoding: 51 chapter frames, 109 time-spaced overview frames and 52 additional frames around all 22 image-change candidates. This is not full continuous manual listening, every-frame native-resolution inspection or user aesthetic approval. Some compressed long-distance transfers remain abrupt and sparse; see the review ledger rather than interpreting camera-coordinate continuity as uniformly smooth screen motion.

- [Root-cause audit and correction ledger](REVISION.md)
- [New camera/geography direction and timing](DIRECTION.md)
- [Historical/physical accuracy and limitations](ACCURACY.md)
- [Narration-driven chapters](direction/stages.json)
- `delivery/carrington-event-narrated-landscape-720p.mp4`: complete rebuilt narrated landscape film
- `delivery/voiceover.flac`: actual 1.25× complete narration
- `delivery/captions.srt`: complete retimed English captions

The player `/projects/carrington-event/index.html` on port 3433 previews the new world with Play / seek / CC and local assets. No account, API key, external textures or browser-facing localhost requests are required.

## Structural changes

- One full spherical Earth, surface-aligned terrestrial places and shared returning locations—not an `ordinal * 95` exhibit row or floor-clipped Earth prop.
- Separate Boston and Portland towns, approximately 296 horizontal scene units apart, joined by road, countryside and **28 connected telegraph spans**. Approximately 160 km real separation and compressed route are shown in a map inset.
- England, tropical waterfront and Québec have distinct locations. Grid, transformer yard, modern street, service distribution and operations are separate connected districts with routed roads/feeders.
- Individually authored camera routes, local optical/phone/circuit inserts, line-following journeys, coherent town arrivals, streets and waterfront travel. No repeated pendulum-offset array.
- Vehicles face their travel direction on a closed road loop. Correct axles, distance-driven wheels, wheel-arch openings, bus door clearance, separate windows, windshield, lights, hubs and mirrors.
- Solid bevelled phone, inset screen, cradle and real route/status/uncertainty display. Four straight, checked GNSS LOS paths to one surface receiver; phone remains at its ground location, not floating beside Earth.
- Analytic exterior dipole lines, anchored feet, compressed sunward side, extended antisolar tail. Localized solar flare separate from anchored coronal loops and expanding hollow CME front.
- Transverse three-phase arms and insulator contacts, connected bushing drops, neutral grounding, routed underground feeders. Telegraph line/earth return is a separate mechanism; battery removal uses a bypass, not a broken communication line.

See `REVISION.md` for errors actually found during native visual review, how they were repaired and remaining limits. Machine checks are regression evidence, not user aesthetic approval.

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

37 project regressions cover complete script/takes/tempo, chapters/captions, every-frame camera motion/planet clearance, bounded attention, IK/gait, separated places, surface transforms, external field footpoints, wind-side asymmetry, four LOS paths, phase geometry, tire contact and closed/opposing traffic. Existing 52 kit tests and strict protected-original integrity remain required.

Actual native browser checks cover approximately 296 states, 16 nonsequential pixel-identical seeks, matrices, task/table/camera clearance, native caption safe areas, battery-free circuit state and real root travel. Sphere and original merged-primitive bounds replace the invalid assumption that a whole batched world's bounding box is solid.

Stills and benchmarks do not establish final-file quality. Final compressed A/V must be completely decoded, hash/frame checked, loudness measured and visually sampled again. All-frame 640×360 diagnostics produce an atlas/CSV and flag review candidates; this is not every-frame native-resolution human inspection or full manual audio listening.

## Limits

Compressed regional and astronomical scales, stylized coastlines/buildings, simple cartoon facial/hand performance, no phonetic lip sync. Field/CME/grid/GNSS mechanisms are explanatory geometry—not calibrated MHD, full electrical-circuit, power reliability or operational constellation simulations. Modern consequences remain conditional, hospital backup is distinguished, Earth is not destroyed. The dramatic supplied title is qualified on screen. Prior ship/molasses productions and protected originals remain unchanged.
