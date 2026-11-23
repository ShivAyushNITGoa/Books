# Zeigarnik effect — revised 3D stickfigure film

A new pass on `../zeigarnik-full`, preserving the same 112-second Hindi narration and 1440×2560 / 30 fps output. Visuals remain stylized cartoon **stickfigures**, not realistic human models. Original narration (voice-05) is sped up 1.15× without pitch change; no music. Scene-level titles are editorial labels, not word-aligned subtitles.

## Revised visual design

- Character heads and torsos are lit ellipsoidal geometry with deeper forms; face and clothing art follow the curved surfaces. Spherical eye highlights, noses, ears, physical hair accessories, shaded articulated limbs, joint caps, cuffs, hands and shoes add depth. A joined arm rig holds the café tray and two joined arms grip the phone instead of disconnected props.
- Eleven far-separated sets retain their narrative purpose but have distinct detailing: night desk and task list, 1920s street and bicycle, café tables / menu / bill, lab activities and recall chart, phone notifications, white-bear study, open-loop mental space, bedside clock, cinema and unsent message, planning board with three separate task illustrations, and a bright outdoor ending.
- The lab's piece moves before the interruption, the bill changes the waiter's remembered ticket, notifications appear in sequence, and planning visuals change between small steps, writing and a timer. Gestures, blinking, breathing and head motion complement these beats. The presentation is still a simplified procedural animation; hands and eyes are stylized, not a full performance-captured character rig.
- The camera uses **per-scene shot plans** rather than repeating one sequence of positions. It holds viewpoints, moves with eased travel over approximately 0.55 seconds and retains brief location-transition dips. Posed shots and graphic placement were reviewed as stills; this is not a claim of frame-by-frame manual animation or word-level narration sync.
- Soft generated sound effects are keyed to transitions and visual beats; effects are capped separately and mixed below speech. The narration repeats a historical report of roughly doubled recall; research findings vary and this should not be interpreted as a universal rule.

## Reproduce

Install the Node dependencies in `editing/three-demo` using `npm ci` and install Python packages `numpy`, `scipy`, `imageio-ffmpeg`. Place the selected original voice track at `media/narration_original.mp3` (media and rendered output are ignored by git):

```sh
python3 Animation/projects/zeigarnik-full-revised/sfx_mix.py
node Animation/projects/zeigarnik-full-revised/render.mjs --stills
node Animation/projects/zeigarnik-full-revised/render.mjs --benchmark
node Animation/projects/zeigarnik-full-revised/render.mjs
python3 Animation/projects/zeigarnik-full-revised/qa.py
```

The exporter uses a native 1440×2560 drawing buffer, JPEG quality 97 frames, H.264 CRF 18 yuv420p and AAC stereo at 192 kb/s. The checked-in source does not contain the generated voice track or video.

## Pre-render checks

Twenty-six native-resolution stills were rendered and sampled during development. Browser errors: 0. A 30-frame representative benchmark took 24.96 seconds on the available machine, projecting roughly 47 minutes for 3,360 frames. This benchmark is not a substitute for checking the final encoded file.

## Final export checks

The completed MP4 is 112.00 seconds, 1440×2560 at 30 fps. All 3,360 frames decoded and the exporter reported zero browser errors. Audio mean was −20.6 dB and peak −2.7 dB. Render time was 2,364 seconds. The 31,510,865-byte file has SHA-256 `9886cd5c21182eee8cd8c21c8fc1507916d6a8814a9203feaf375e1c29e69a5d`. Representative frames were extracted from the final encoded file for visual spot checks; the narration was not verified word by word against the scene timeline.
