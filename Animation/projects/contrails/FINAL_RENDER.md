# Final 2K render — authorized

The user explicitly requested the gauge fix, a final visual pass, full 2K rendering, monitoring through completion, and opening the rendered video. This supersedes the earlier preview-only gate.

## Frozen picture revision 06

- Moisture-dial needle now has a true base pivot at the centre hub; the entire sweep stays in the upper semicircle. Tick colours, Dry/Humid ends and a concise Air moisture label identify it as an instrument rather than an unexplained clock.
- A dial backplate, lower rim and end caps make the gauge dimensional and legible. The liquid insert has an additional highlight light.
- Ground-up aircraft views, clear white wake, minimal text, smoke-only initial question, verbatim voice19/native-speed narration and final ten-second stacked comparison remain.

## Output contract

- 1440×2560 portrait,24fps,2,312 actual output frames.
-96.333333s picture/container duration; original narration96.31425s plus final frame padding.
- H.264/yuv420p/CRF18,192kbps AAC/48kHz from the SHA256-checked lossless FLAC master.
- No whole-frame upscaling. Aircraft,characters,instruments,terrain,molecular geometry and captions are rendered at native1440×2560.
- Soft participating media are rendered separately at540×960,depth-masked against scene geometry,and composited into the native2K frame. This is an explicit volumetric-pass optimization,not a claim that every internal pass has2K sampling.
- Four1440×2560 comparisons against the unoptimized path had mean absolute RGB differences0.024,0.025,0.433 and0.025 on a0–255 scale. Encoded-picture QA must still inspect actual output.

## Reproduce

```sh
LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/contrails/tools/render.mjs --approved
# Optional unoptimized volumetric sampling at full frame size:
LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/contrails/tools/render.mjs --approved --volume-scale 1
```

Default native movie: ignored `Animation/output/contrails/cloud-artist-2k-portrait.mp4`.
Progress/ETA: `Animation/output/contrails/render-status.json`.
The renderer must decode the complete MP4 before writing successful metadata.

## QA status at render start

- Frozen revision source tests passed in both ordinary and depth-composited modes.
- Gauge needle base-to-hub distance below1e−6 at dry,middle and humid samples; tip stays above the hub and the angular direction is correct.
-43 narration clauses,69 captions,all original voice-take SHA256s and native1.0×speed preserved.
-2,312 finite delivery-camera poses;157 picture probes;18 full-plane endpoint checks;14 deterministic seek roundtrips;actual audio playback;mobile390px layout;no page/shader/resource errors.
- COMPLETED: 2,312-frame encode and strict complete-file audio/video decode; 29 encoded-picture probes, 24 browser-video probes, native playback/seeking/mobile/range-request tests with WebGL disabled. Encoded gauge at 66/68.5s, opening white wake, smoke-only question, engine cutaway, crystal cloud and final stacked comparison inspected. Audio measured −16.2 LUFS / −1.5 dBFS true peak. See DELIVERY.json for hashes.

The existing review03 MP4 is not the final movie. Large final media follows the repository output/ignore convention; source and render instructions are versioned.
