# The Cloud Artist — final 2K delivery

## Current status

**The user-authorized full render is complete and technically verified.** Current movie: `Animation/output/contrails/cloud-artist-2k-portrait.mp4` (24,443,120bytes,approximately24.4MB). This is the final picture revision06,not an older review clip or capability still.

-1440×2560 portrait,24fps,H.264/yuv420p.
-2,312 decoded video frames;96.333333s container duration including final-frame padding.
- Selected voice19,original narration at native1.0×speed,69 burned caption cues,original restrained sound effects.
- Full audio/video decode passed,29 native encoded-picture probes passed,24 browser-video probes passed,and the final player passed with WebGL explicitly disabled.
- The gauge needle now turns around its actual hub,stays inside the semicircle,and clearly indicates Dry→Humid under an Air moisture label.

`DELIVERY.json` records the file/source hashes and verification summary. `FINAL_RENDER.md` documents rendering details. `SCENE_AUDIT.md` maps all43 narration clauses to30 shots. Technical checks do not claim exhaustive artistic inspection of every frame or manual listening to the entire narration.

## Viewing

The preview server opens the **actual final MP4** in a standard video player,not the live renderer or previous review03. The native player shares one audio/video clock,requires a decoded picture before enabling Play,and supports seeking and download. It imports no Three.js/world modules. Relative URLs and HTTP byte ranges work through the preview proxy.

- Final movie: `index.html?mode=video&delivery=final`.
- Optional unrendered source: `index.html?mode=live`.
- Prior review03 is retained only as historical media; it is not final delivery.

The source preview is deterministic and supports seeking. Initial graphics errors pause audio rather than silently continuing sound-only. The user's earlier blank-picture report was real client behaviour; it was not dismissed based on sandbox tests. Final delivery avoids that graphics dependency entirely.

## Render and colour/scale scope

The final file is1440×2560 throughout. Aircraft,characters,instruments,terrain,molecular geometry and captions render at native delivery resolution. Soft volumetric smoke/contrails use a separate540×960 pass with scene-depth occlusion and are composited into the native frame. There is **no whole-frame upscale**. This standard soft-medium optimization is recorded explicitly in the output metadata.

Four native-size comparisons to the unoptimized volume path had mean absolute RGB differences0.024,0.025,0.433 and0.025 on a0–255 scale. The actual encoded gauge,ground sky,smoke,engine,crystal-cloud beat and final comparison were inspected after export.

## Recoverable assets and voice

Original voice WAVs,mastered `assets/narration-master.flac`,browser MP3,script,timings,captions,scene source and production tools are versioned. The original take and master SHA256s remain in `narration.json`. Voice19 was explicitly selected. No shortening,pitch shift,tempo processing or inherited1.1×speed instruction is applied.

Narration duration96.31425s;caption subdivisions are pause-based/proportional,not forced phoneme alignment. `tools/prepare-audio.py` reconstructs the mix and original three synthesized airy/crystalline effects. No music. Encoded AAC loudness measured−16.2LUFS and−1.5dBFS true peak. The final master used the verified lossless FLAC,not the browser MP3.

Large final movies and diagnostic frames follow the ignored `Animation/output/` convention. Source,small historical review assets and delivery hashes are backed up in Git. Download the final movie from the viewer for independent archival storage.

## Visual and scientific boundaries

Main aircraft views look UP from human eye height,not down from overhead. A clear white wake remains against unobstructed blue sky. Close engine/molecular shots are explicit schematic inserts. The final ten seconds retain vertically stacked dry/humid comparison;the drawing pilot returns in a small inset without covering either lane. Extra commentary headlines are removed;captions and short essential identification/temperature/comparison cues remain.

The initial smoke question shows **only smoke**. The later comparison introduces ice and rejects smoke. Fuel injection,combustion and water exhaust follow their measured narration cues. Warm/cold streams cross;a droplet precedes ice;lattice nodes build;BOOM introduces a white crystal cloud;the plane leaves while a persistent trail stays behind;ambient moisture increases;dry ice sublimes;humid ice grows.

- Illustrates exhaust contrails,not every aerodynamic condensation trail.
- Jet combustion produces water vapour;mixing/cooling can create droplets that freeze. Molecules/crystals are enlarged colour-coded representatives,not visible orange vapour or literal millions of drawn particles.
-−40°C is illustrative,not a universal formation switch. Pressure,humidity and engine/exhaust properties matter.
- Persistence depends on sufficient ambient humidity relative to ice. “Humid” is the script's shorthand;no measured weather simulation is claimed.
- Dry disappearance is solid-to-gas sublimation;humid growth is deposition. Crystals do not merge into a solid stripe;many scatter light to create the trail.
- Flight distances,elapsed hours and cloud growth are schematic/time-compressed. No climate-impact calculation or airline affiliation is claimed.

## Reproduce / verify

From repository root:

```sh
npm ci --ignore-scripts --prefix Animation
PORT=5000 node Animation/projects/contrails/tools/preview.mjs
PREVIEW_URL=http://127.0.0.1:5000 VOLUME_SCALE=.375 LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/contrails/tests/film.mjs
LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/contrails/tools/render.mjs --approved
Animation/.venv/bin/python Animation/projects/contrails/tools/verify-final.py
PREVIEW_URL=http://127.0.0.1:5000 LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/contrails/tests/final-video.mjs
```

Chromium/FFmpeg paths are configurable with `CHROMIUM_PATH`/`FFMPEG_PATH`. This sandbox uses `/tmp/chromium` with `LD_LIBRARY_PATH=/tmp/al2023/lib` and a Python virtual environment containing `imageio-ffmpeg` and `Pillow`. These tooling binaries are not movie assets and are not versioned. On another machine,create the virtual environment and install those packages,or supply compatible installed binaries.

Full render defaults to1440×2560/24fps,H.264/CRF18 and192kbps AAC. `--approved` is required for a new full export;the user explicitly authorized this one. `--volume-scale 1` selects the slower unoptimized medium path. No approved shared engine or other production was modified.
