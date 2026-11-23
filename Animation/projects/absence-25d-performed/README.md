# Absence — 2.5D performed stickfigure revision

This revision keeps the previous 24-scene storyboard, its 134-second 1080×1920 timeline, the 1.15× Hindi narration and the existing original low-volume synthesized score and effects. It uses a **layered 2.5D canvas treatment**, not fully modelled 3D: illustrated set planes move at a different rate from the cast, while shaded vector heads, torsos, hands and jointed limbs suggest volume. The two repeated designs are included as `assets/character-A.png` and `assets/character-B.png` and use the same rig as the animation.

The performers now have changing facial expressions, blinks, gaze, head motion, animated mouths and larger conversational gestures, as well as walking, sitting, phone interaction, writing and a task handoff. These are authored story actions; the characters' mouth shapes are not lip-synchronized to the narrator. No separate character dialogue was added. The overall scene-to-narration timing remains approximate, not word-aligned. The two locations and any recurring scenes retain their character/clothing continuity.

The source first and last canvas frames match, but the preserved narration contains its original opening title and short edge silences; a gapless spoken loop is not claimed. No navigation interface appears in the export. The supplied narration's claims about scarcity in relationships are not guaranteed behavioral outcomes.

## Reproduce

Place [the revised narration](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-hindi-vo/absence_revised_full_1.15x.mp3) at `media/narration_1.15x.mp3`, SHA-256 `696e91fefee94b6e6834c0399f7a8717c37735ebb79999d1b5b038e72c012225`. Install dependencies under `editing/three-demo` with `npm ci`; Python requires numpy, scipy and imageio-ffmpeg. Then run:

```sh
python3 Animation/projects/absence-25d-performed/sfx_mix.py
node Animation/projects/absence-25d-performed/references.mjs
node Animation/projects/absence-25d-performed/render.mjs --stills
node Animation/projects/absence-25d-performed/check-loop.mjs
node Animation/projects/absence-25d-performed/check-performance.mjs
node Animation/projects/absence-25d-performed/render.mjs --benchmark
node Animation/projects/absence-25d-performed/render.mjs
python3 Animation/projects/absence-25d-performed/qa.py
```

Native benchmark: 30 frames in 9.724 seconds, estimated full render 21.7 minutes, no browser errors. The loop test checks exact canvas-frame equality; the performance test checks for pixel changes in representative expression, conversation and walking regions, not artistic quality or lip sync. Audio files and renders are ignored derivatives.
