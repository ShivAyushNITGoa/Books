# Absence — reference-inspired 2.5D storybook revision

A reference-informed reworking of the previous performed stickfigure story. See [REFERENCE_ANALYSIS.md](REFERENCE_ANALYSIS.md) for sampled visual observations, editorial mapping, and limitations. The original reference video is not redistributed here.

The existing 24-scene visual structure, two recurring Indian male characters, Hindi voice-05 narration at 1.15×, concept overlays, and audio mix remain. This version uses larger expressive round heads and flexible black limbs, simplified bodies, outlined sets, perspective floorboards, receding ceiling beams, distinctive locations and selected closer shots. A separate illustrated laboratory with two changing jars provides a visual scarcity insert. The rig adds outlined/half-lidded eyes, more distinct expressions, curved arms and bent seated legs. These are rendered as layered, shaded canvas illustrations; they are not 3D geometry. Talking mouths are procedural, not word-synchronized. Scene timing is approximate, not transcript-aligned.

## Reproduce

Place [the revised narration](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-hindi-vo/absence_revised_full_1.15x.mp3) at `media/narration_1.15x.mp3`, SHA-256 `696e91fefee94b6e6834c0399f7a8717c37735ebb79999d1b5b038e72c012225`. Install `editing/three-demo` dependencies with `npm ci`; Python requires numpy, scipy and imageio-ffmpeg. From repository root:

```sh
python3 Animation/projects/absence-codex-inspired/sfx_mix.py
node Animation/projects/absence-codex-inspired/references.mjs
node Animation/projects/absence-codex-inspired/render.mjs --stills
node Animation/projects/absence-codex-inspired/check-loop.mjs
node Animation/projects/absence-codex-inspired/check-performance.mjs
node Animation/projects/absence-codex-inspired/render.mjs --benchmark
node Animation/projects/absence-codex-inspired/render.mjs
python3 Animation/projects/absence-codex-inspired/qa.py
```

Native 1080×1920, 30 fps benchmark: 30 frames in 11.091 seconds, estimated 24.8 minutes, zero browser errors. Source first and last canvas frames were equal. Media and output are ignored derivatives.
