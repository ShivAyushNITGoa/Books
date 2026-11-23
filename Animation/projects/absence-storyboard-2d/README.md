# Absence and perceived value — storyboard-driven 2D revision

This rebuild follows the **second, 24-scene 2D cartoon storyboard**. The user selected it over the conflicting realistic-painterly version and chose to preserve the existing Hindi narration at 1.15× rather than extend the video to 2:45. Accordingly, the 24 story sections have been compressed into a 134-second edit, rather than using the first storyboard's 2:45 timecodes. Timing was estimated from the transcript, clip boundaries and detected pauses; it has not been manually verified word by word. Section names are implementation labels, not assertions of transcript-perfect sync.

The cast is drawn with a single vector rig: A wears charcoal and B wears olive-brown with stubble. The procedural reference portraits `assets/character-A.png` and `assets/character-B.png` were generated before the shots using the same drawing code; each scene reuses that exact rig. Environments reuse the living room, café, workroom, office and park designs. The animation includes interactions, phone handling, task handoffs, seated conversation and walking, as well as conceptual objects and icons. There are no navigation controls. The titles are added by the editor in Noto Sans Devanagari Bold rather than generated in images. The style is hand-coded flat 2D cartoon, not the first storyboard's painterly photorealistic style.

A quiet, original **synthesized piano-like** instrumental runs continuously under the preserved 1.15× narration, with occasional synthesized notification, footstep and handling sounds. This is not a recorded piano performance. Its last musical note wraps to the start. The source canvas's first and last frames are identical (`node .../check-loop.mjs`); a short cross-dissolve returns from the empty sofa to the opening composition before the last frame, reconciling the requested empty chair and matching opening. The narration itself includes its original title and small edge silences, so a perfectly gapless spoken loop is not claimed. No fade-to-black or outro is added.

## Reproduce

Place [the revised narration](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-hindi-vo/absence_revised_full_1.15x.mp3) at `media/narration_1.15x.mp3` (SHA-256 `696e91fefee94b6e6834c0399f7a8717c37735ebb79999d1b5b038e72c012225`). Install the existing renderer dependencies in `editing/three-demo`; Python requires numpy, scipy and imageio-ffmpeg. Then:

```sh
node Animation/projects/absence-storyboard-2d/references.mjs
python3 Animation/projects/absence-storyboard-2d/sfx_mix.py
node Animation/projects/absence-storyboard-2d/render.mjs --stills
node Animation/projects/absence-storyboard-2d/render.mjs --benchmark
node Animation/projects/absence-storyboard-2d/check-loop.mjs
node Animation/projects/absence-storyboard-2d/render.mjs
python3 Animation/projects/absence-storyboard-2d/qa.py
```

Export is 1080×1920 portrait, 30 fps, H.264/AAC stereo. The final benchmark processed 30 native-resolution frames in 5.871 seconds (estimated full render 13.1 minutes) without browser errors. Audio, render output and caches are ignored derivatives. The supplied narration's scarcity-to-relationships claims are not guaranteed outcomes; the script is preserved as requested rather than presented as a proven prediction of individual behavior.

## Completed export

[Download the storyboard-based 2D video](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-storyboard-2d-1080/absence-storyboard-1080.mp4). Full decode returned 4,020 video frames and no reported browser errors. Audio sample peak −3.2 dBFS; mean −21.0 dBFS. Size 16,269,824 bytes; SHA-256 `348962ee708eb002e1e0145e00ac2169d62e5b083925cf61ba28ea31f0af63ee`. Final render took 718.824 seconds. Selected encoded frames were visually spot-checked, not every frame; the narration, effect placement and timing have not been checked by ear or word by word.
