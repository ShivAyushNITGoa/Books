# Revised Hindi narration — absence and perceived value

The revised supplied script is in `script-hi.txt`; `scene-plan.md` contains the storyboard, reference observations and planned effects. The 2K video has been rendered. Storyboard timestamps are estimates, not verified word-aligned cues.

The previously selected voice was used to synthesize four sequential clips. They were joined and processed once with FFmpeg `atempo=1.15`; the resulting narration is 2:13.71. It contains no sound effects or music. The final audio decoded successfully, but has not been manually checked word by word against the script.

Generated audio is kept outside Git history as GitHub release assets:

- [Revised full Hindi VO, 1.15×](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-hindi-vo/absence_revised_full_1.15x.mp3)
- [Four original source clips](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-hindi-vo/absence-revised-source-clips.zip)

## Recreate the sped-up narration

Unzip the source clips and run from the extraction directory:

```sh
ffmpeg -i 01.mp3 -i 02.mp3 -i 03.mp3 -i 04.mp3 \
  -filter_complex '[0:a][1:a][2:a][3:a]concat=n=4:v=0:a=1,atempo=1.15[a]' \
  -map '[a]' -codec:a libmp3lame -b:a 192k absence_revised_full_1.15x.mp3
```

The original script asserts that absence changes the other person's behavior and applies product scarcity concepts to relationships. Those outcomes are not guaranteed; consult the qualifications in the visual plan.

## Video production

`scene.js` defines fifteen authored, physically separate scene groups using Three.js dimensional stickfigures and perspective cameras. The visible canvas contains scene artwork and short editorial captions, not editor navigation or camera controls. Camera moves, poses and scene timings are procedural and approximate; they are not verified to match individual words. `sfx_mix.py` adds synthesized quiet effects without music to the already 1.15× narration; it does not apply a second speed change.

To reproduce, install the repository's `editing/three-demo` dependencies plus Python `numpy`, `scipy` and `imageio-ffmpeg`. Place the linked narration at `media/narration_1.15x.mp3`, then run:

```sh
python3 Animation/projects/absence-scarcity-revised/sfx_mix.py
node Animation/projects/absence-scarcity-revised/render.mjs --stills
node Animation/projects/absence-scarcity-revised/render.mjs --benchmark
node Animation/projects/absence-scarcity-revised/render.mjs
python3 Animation/projects/absence-scarcity-revised/qa.py
```

The exporter uses 1440×2560 portrait, 30 fps, H.264 and AAC stereo; the render and media are ignored by Git. The 30-frame native-resolution benchmark took 24.465 seconds with no browser errors on the current machine (an estimated 54.6 minutes for 4,020 frames). Actual time and validation results are recorded after completion.

## Completed render and release

[Download the 2K video](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-revised-2k/absence-revised-2k.mp4)

The completed file is 134.00 seconds, 1440×2560 at 30 fps, H.264/AAC stereo, 51,309,853 bytes. Full decode returned 4,020 video frames; no browser errors were reported. Audio mean was −21.0 dBFS and sample peak −3.3 dBFS. SHA-256: `2017cbbda40665a588e49355b9e2059671b511c70561777539fb27f2336b1cc8`. Render time was 2,872 seconds. Final encoded stills at 8, 52, 76 and 129 seconds were visually spot-checked, not every frame. Narration was not checked word by word against the timeline or manually audited for intelligibility. Scene captions are thematic rather than verbatim.
