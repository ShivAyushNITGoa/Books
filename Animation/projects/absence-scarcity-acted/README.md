# Absence and perceived value — 2D acted revision

This revision replaces all 3D imagery with original, programmatically drawn 2D vector artwork. It keeps the revised Hindi narration at the existing 1.15× speed and the original low-level effects mix, without music. Short Hindi text is thematic, not verbatim subtitles, and scene timing remains approximate rather than word-aligned.

The timeline includes phone interaction, typing, walking, reading, listening, pointing, communicating boundaries and carrying a planter together. Positions, hand/prop contacts and camera transitions are generated deterministically in `scene.js`; the animated camera consists solely of 2D pan and zoom. The export contains no navigation controls. The environments include a home, café, office, concept gallery, bus stop, library, workshop, park and rooftop. This is a stylized illustration rather than an assertion that scarcity reliably causes a particular relationship outcome.

## Reproduce

The audio is a release asset, not committed to git. Place [the revised 1.15× VO](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-hindi-vo/absence_revised_full_1.15x.mp3) at `media/narration_1.15x.mp3`. The file SHA-256 is `696e91fefee94b6e6834c0399f7a8717c37735ebb79999d1b5b038e72c012225`. Install the renderer dependencies in `editing/three-demo` as in the original project; Python requires numpy, scipy and imageio-ffmpeg. Then:

```sh
python3 Animation/projects/absence-scarcity-acted/sfx_mix.py
node Animation/projects/absence-scarcity-acted/render.mjs --stills
node Animation/projects/absence-scarcity-acted/render.mjs --benchmark
node Animation/projects/absence-scarcity-acted/render.mjs
python3 Animation/projects/absence-scarcity-acted/qa.py
```

Target: 1440×2560 portrait, 30 fps, 134 seconds; H.264/AAC. Native benchmark: 30 frames in 8.685 seconds; estimated full render 19.4 minutes, zero browser errors. Stills and encoded output are ignored local derivatives, not source. Narration and SFX were not manually checked word by word against the footage.

## Completed export

[Download the 2D 2K video](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-2d-acted-2k/absence-acted-2k.mp4). Export completed in 962.2 seconds. The complete video decoded to 4,020 frames; browser errors: zero. Audio mean −21.0 dBFS, sample peak −3.3 dBFS. File size 14,397,093 bytes; SHA-256 `5c6f992f92c803c6b4445b51a70f9ff0aac931beaa80164211e339b4dcca5201`. Several encoded frames were visually spot-checked, not every frame; timings and audio were not manually checked word by word.
