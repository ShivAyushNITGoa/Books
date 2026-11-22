# Zeigarnik effect — full 2.5D Hindi film

A 112-second portrait animation, authored at 1440×2560 and 30 fps (3,360 frames). The existing Hindi narration is sped up 1.15× without changing pitch; the 110.76-second voice track is padded to the full runtime. No music. The on-screen Hindi text is an editorial summary, not a word-for-word subtitle track.

## Visuals and sound

Eleven sets are placed 70 world units apart: night desk, 1920s Berlin street, café, laboratory, phone room, thought-suppression study, abstract thought space, bedroom, cinema, planning room and bright conclusion. The perspective camera holds for approximately three seconds before a roughly 0.55-second eased move to a new position; brief dark dips mark location changes. Characters have rounded, lit forms, role-specific clothes and accessories, expressive faces and articulated stick limbs. The surroundings are stylized and procedural; this is an interpretation of the user's railroad-film reference rather than a reproduction of its look.

The synthetic sound-effects mix uses seeded procedural whooshes, clinks, flutter, pops and soft dings at selected scene/action beats; effects are deliberately kept quieter than speech. There is no music. Timing is scene-level editorial timing, not verified word-by-word alignment.

The narration retells the historical report of roughly doubled recall in the original experiments. Research findings on the effect vary by study; neither that number nor the other simplified claims in the voiceover should be treated as a universal rule.

## Files and reproduction

- `scene.js` / `index.html`: three.js scenes and composited Hindi captions. `window.setT(t)` advances the scene deterministically for rendering.
- `sfx_mix.py`: decodes `media/narration_original.mp3`, applies 1.15× `atempo` and writes `media/mix_full.wav`.
- `render.mjs`: Playwright / Chromium stills and offline H.264 + AAC exporter, with frame count and browser error checks.
- `qa.py`: validates final metadata, decodes all frames, measures audio levels and records the SHA-256 digest.
- `script-hi.txt`: the voiceover script; `media/` and `output/` are ignored, so the selected voice track must be supplied separately in a clean checkout.

Install Node dependencies with `npm ci` in `editing/three-demo` and Python packages `numpy`, `scipy`, `imageio-ffmpeg`. Place the selected voice-05 original narration at `media/narration_original.mp3`. Then:

```sh
python3 Animation/projects/zeigarnik-full/sfx_mix.py
node Animation/projects/zeigarnik-full/render.mjs --stills
node Animation/projects/zeigarnik-full/render.mjs --benchmark
node Animation/projects/zeigarnik-full/render.mjs
python3 Animation/projects/zeigarnik-full/qa.py
```

The image stream is JPEG quality 97, encoded into H.264 CRF 18 yuv420p with AAC stereo, 192 kb/s. The renderer uses the browser's 1440×2560 drawing buffer, independent of preview window size. It uses sequential chronological rendering; arbitrary out-of-order seeking is not separately certified.

## Checks before export

- Twenty-six representative frames rendered at native resolution and were inspected during scene development; Hindi fonts and captions rendered and browser error count was zero.
- A 30-frame benchmark across five locations completed without browser errors in 41.06 seconds on the available two-core machine, projecting about 77 minutes for 3,360 frames. Runtime will vary with hardware and scene complexity.
- The final MP4's format, full decode, frame count and audio levels must be checked after export; the benchmark alone is not a final-video validation.
