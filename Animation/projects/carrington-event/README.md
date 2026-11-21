# The Day the Sun Almost Destroyed Modern Civilization

Native **16:9 / 1280×720 / 24 fps**, complete approved `voice-04` narration, **339.625 s / 8,151 frames**. This is a separate project; the molasses/ship productions and protected originals are not rewritten.

## Completed delivery

[**Watch/download the complete narrated landscape MP4**](delivery/carrington-event-narrated-landscape-720p.mp4)

Full source, approved narration, all 17 animated stages, captions and the actual full MP4 are complete. The final **92,257,669-byte** file fully decoded to **8,151 frames**, with zero dropped/duplicated frames or exact adjacent decoded repeats. Native WebGL and overlay resolution is 1280×720—not an upscale of the portrait film.

See [actual QA/checksum](delivery/QA.json), [complete decoded-frame measurements](delivery/FRAME_AUDIT.json), and [final visual review / explicit remaining limits](delivery/REVIEW.md). The higher-bitrate CRF18 picture master remains ignored; the published two-pass VBR video's whole-film SSIM against it is **0.988848**. Final AAC is −16.76 LUFS / −1.78 dBTP.

The live player is `projects/carrington-event/index.html` through the local server; it already contains the complete animation and approved narration. Play / seek / CC work without external assets. The final encoded file has separately passed its decode, frame, loudness and source checks.

- [Direction and 17-stage plan](DIRECTION.md)
- [Historical/physical accuracy and two explained wording corrections](ACCURACY.md)
- [Actual narration-driven timing](direction/stages.json)
- `delivery/captions.srt`: complete English sidecar captions
- `delivery/voiceover.flac`: complete approved-voice assembly
- `delivery/carrington-event-narrated-landscape-720p.mp4`: completed final narrated film
- `delivery/QA.json`: actual final-file measurements/checksum

## What carries forward—and what changes

The dimensional cast/IK/gait/math and geometry utilities are forked from the corrected molasses foundation rather than a new low-detail stick-figure test. New modules build a projection observatory, working telegraph/battery/earth circuit, long-wire city, tropical aurora harbour, Sun–Earth/CME/field model, technology comparison gallery, transmission grid, Québec blackout, satellites, heavy-haul transformer yard, essential services and warning centre.

The world is a connected **explanatory exhibit field**. It is explicitly not literal geographic continuity from England through Canada to the Sun. One camera travels continuously between the stages. No full-frame wipes, moving still-image slides, character billboards or shot-plane world replacements are used. Spatial broad-phase culling is based on camera distance, not narrative scene swapping.

The camera's all-frame median is **6.011 scene units/s**, **2.518×** the previous film's 2.3869. Minimum is .094; no sampled camera stop. Fast inter-stage travel is intentionally compressed and can be much faster than local reading sweeps. Those figures are scene-unit telemetry, not a claim of identical image-space speed across portrait/landscape and cosmic/human scales.

## Completed validation

- 21 project regression tests; 52 existing kit tests.
- Strict integrity check: 40 bundled files, 20/20 original files.
- 8,151 actual camera samples: finite, bounded attention, moving, above the ground/front corridor; median within requested 2–3× band.
- 256 actual-browser states and 16 pixel-identical nonsequential seek checks: no errors, issues or warnings in the final preflight run.
- Browser checks: native raster, subtitle safe areas, camera outside opaque mesh bounds, task-character head/torso/tabletop envelopes, circuit state, matrices and real root travel.
- Visual review: all 51 chapter-interior/contact images in the first complete pass, targeted corrected detail sheets, and an actual five-second native-resolution motion benchmark. Final-file review is also complete: all 51 chapter images, all 136 2.5-second overview frames, and three native-resolution detail checks. All 8,151 frames were processed in the aspect-correct diagnostic; 46 sequential atlas pages were generated, with no near-black frames or joint large-change candidates under the documented thresholds. This is not every-frame native-resolution human inspection.

The initial clearance pass caught a line operator approaching the desk sideways. The route now approaches along a clear aisle before turning toward the key. Earlier fixes moved foreground service buildings away from the lens, separated torsos from task tables, lengthened reachable leg IK segments and enlarged the projected flare patches/insert framing.

## Reproduction

From repository root (Node 22, Python 3, Chromium, FFmpeg):

```sh
cd Animation && npm ci && cd ..
python3 Animation/projects/carrington-event/tools/prepare_audio.py
python3 Animation/projects/carrington-event/tools/build_timeline.py
node Animation/projects/carrington-event/tools/plan.mjs
python3 Animation/projects/carrington-event/tools/mix_audio.py
node --test Animation/projects/carrington-event/tests/*.test.mjs
node --test Animation/tests/*.test.mjs
node Animation/tools/verify-lock.mjs --strict-originals --base 56c4e7e98603309e453fc675241c1b9012113e84
node Animation/projects/carrington-event/tools/serve.mjs
```

Server binds `0.0.0.0:3433`; all browser requests are same-origin. Optional `PORT` changes the port. No API keys or remote textures required.

### Preflight and picture render

```sh
mkdir -p Animation/output/carrington-event
node --test Animation/projects/carrington-event/tests/*.test.mjs > Animation/output/carrington-event/project-tests.log
node --test Animation/tests/*.test.mjs > Animation/output/carrington-event/repository-tests.log
node Animation/tools/verify-lock.mjs --strict-originals --base 56c4e7e98603309e453fc675241c1b9012113e84 > Animation/output/carrington-event/lock.log
node Animation/projects/carrington-event/tools/browser-check.mjs > Animation/output/carrington-event/browser-check.log
node Animation/projects/carrington-event/tools/render.mjs --review output/carrington-event/review --out output/carrington-event/review.png
node Animation/projects/carrington-event/tools/source-manifest.mjs
node Animation/projects/carrington-event/tools/render.mjs --out output/carrington-event/carrington-picture.mp4
python3 Animation/projects/carrington-event/tools/finalize.py
```

In this sandbox, prefix browser commands with `LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp CHROMIUM_PATH=/tmp/chromium`. Else use Playwright's installed Chromium. `--still 55.9`, `--start 10 --end 15`, `--width 640`, and `--captions off` are diagnostic/export options; the master uses **1280** and captions on. `--width 640` is not the final-quality baseline.

Do not edit runtime files while rendering. `render-source.json` binds the output to exact code, font, Three.js, caption and narration bytes. Finalizer rejects source drift, incomplete picture telemetry, failed preflight/tests or an invalid final decode.

Finalizer uses a full-film two-pass VBR encode, preserving native dimensions/fps. To repair only audio without re-encoding an already complete publication video, `finalize.py --reuse-video Animation/output/carrington-event/publication-video-approved.mp4` still runs all final-file gates. This was used to correct measured AAC peak overshoot; the final mix receives −0.6 dB pre-AAC gain. Do not point recovery at a partial or sample file.

### Decoded diagnostic

```sh
# Optional imaging tools: numpy, opencv-python-headless, Pillow
python3 Animation/projects/carrington-event/tools/audit_landscape.py \
  Animation/projects/carrington-event/delivery/carrington-event-narrated-landscape-720p.mp4 \
  Animation/output/carrington-event/all-frame-audit
```

The full-frame atlas/CSV, lossless effects mix, render logs, benchmark and partial encodes stay in ignored `Animation/output/`, not Git. The final MP4, compact QA, source narration and captions are deliberately published.

## Limits, not hidden behind tests

- Original stylised procedural cartoon models, not the reference creator's proprietary rigs/rendering.
- Factual dates/mechanisms retained; scene geography, historical buildings, solar plasma and grid operation are explanatory reconstructions, not archival surveys or calibrated simulations.
- All-frame mathematical checks and broad sampled collisions do not certify every triangle intersection or every composition. Large foreground structures can intentionally occlude scenery during travel; some world-space signs crop during oblique sweeps, with the corresponding information retained in screen-space labels.
- Captions use measured pauses and dynamic duration/word weights, not speech-recognition forced alignment. No complete manual audio-listening or phonetic lip-sync claim.
- Hospital backup remains visible; conditional modern risk is not a guaranteed worldwide catastrophe. The supplied dramatic title is qualified on screen.
- Technical results and the approved voice do not imply user aesthetic approval of the film.
