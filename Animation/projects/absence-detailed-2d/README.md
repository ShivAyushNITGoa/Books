# Absence — detailed 2D stickfigure revision

This edition builds on the prior 24-scene 2D storyboard, preserving its 134-second timeline, 1.15× Hindi narration, low-volume synthesized piano-like score and original quiet sound effects. The figures have slimmer articulated stick limbs, visible joints, cuffs, clothing seams, refined facial details and matching hand-held props; A remains in charcoal, B in olive with stubble. The consistent vector rig also generates the included character reference images. The living room, workroom, café, office and park were redrawn with richer window views, furniture, plants, floors, shelving, light fixtures and background details while retaining the burgundy/charcoal/gold palette. All visuals remain code-generated 2D.

The existing scene actions, captions and controlled 2D camera movements are retained. The first and last source frames are identical, and the original spoken track has small edge silences; the visual match does not imply a gapless spoken loop. The timeline was estimated from transcript and pauses; scenes and effects have not been verified word by word or by ear. The supplied narration's relationship claims are not guaranteed outcomes.

## Reproduce

Place [the revised 1.15× narration](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-hindi-vo/absence_revised_full_1.15x.mp3) at `media/narration_1.15x.mp3`; SHA-256 `696e91fefee94b6e6834c0399f7a8717c37735ebb79999d1b5b038e72c012225`. The renderer reuses the dependencies in `editing/three-demo`; Python requires numpy, scipy and imageio-ffmpeg.

```sh
node Animation/projects/absence-detailed-2d/references.mjs
python3 Animation/projects/absence-detailed-2d/sfx_mix.py
node Animation/projects/absence-detailed-2d/render.mjs --stills
node Animation/projects/absence-detailed-2d/render.mjs --benchmark
node Animation/projects/absence-detailed-2d/check-loop.mjs
node Animation/projects/absence-detailed-2d/render.mjs
python3 Animation/projects/absence-detailed-2d/qa.py
```

Export target is 1080×1920 portrait, 30 fps, H.264/AAC stereo, as requested in the latest production document. The native-resolution benchmark processed 30 frames in 8.490 seconds, estimated full render 18.96 minutes, with zero reported browser errors. Character references are checked in; narration, mix and output video are ignored derivative media.

## Completed export

[Download the detailed 2D stickfigure video](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-detailed-2d-1080/absence-detailed-1080.mp4). Full decode returned 4,020 frames; zero browser errors. Audio mean −21.0 dBFS and sample peak −3.2 dBFS. File size 25,696,382 bytes; SHA-256 `6a25a26a602dbca04756d17d20077b52a55f55ef453f34351f674f7393f054c0`. Render time 1,036.372 seconds. Selected encoded frames were visually spot-checked, not every frame; narration, music and effect timing were not manually checked by ear or word by word.
