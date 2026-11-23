# Absence — cinematic edit (work in progress)

This is a separate experimental rebuild of the reference-inspired illustrated project. It retains the same narration, story and 24 scene structure, but adds an explicit 52-setup editorial camera plan, reaction framing, cutaways, tracking/push moves, foreground silhouettes, seven additional hand-drawn locations, a perspective WebGL camera and a shared stick-figure rig with articulated arms and legs, simple expressive faces, charcoal/olive identity accents and stubble on B. Authored acting cues cover the ignored conversation, phone tapping, A withdrawing, B noticing the empty seat, the file handoff and a boundary gesture. The workroom, living room, café, office, park and scarcity laboratory remain distinct; rooftop, garden, waterside, sunroom, library, studio and promenade scenes reduce repetition while selected story-critical locations recur for continuity. Seven bilingual concept overlays, score and selective effects remain.

**Current limitations:** This is still a layered 2D/2.5D cartoon, not a physically modeled set or a professional live-action-style film. The camera translates and yaws in 3D, projecting the set and performer canvases at different depths for perspective and parallax. The set and people are flat planes, not individually modelled 3D geometry, so the camera cannot orbit behind them; furniture and characters do not have true 3D occlusion. Characters still face mostly forward and some actions are simplified; procedural mouth movements are not lip-synced. This is a work-in-progress edit, not a claim that the requested cinematic direction has been fully achieved. The source scene boundaries are approximate and have not been verified word by word against the narration.

## Narration and timing

Provide the existing 1.15× file at `media/narration_1.15x.mp3`: [download](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-hindi-vo/absence_revised_full_1.15x.mp3), SHA-256 `696e91fefee94b6e6834c0399f7a8717c37735ebb79999d1b5b038e72c012225`. The mixer applies pitch-preserving `atempo=1.2/1.15`, producing the same narration at 1.2× original speed, approximately 128.15 seconds. Scene timing and sound effect cues are scaled by the same factor. The full export is 129 seconds, with the remainder retaining the final loop frame and quiet score. This is not a verified seamless spoken loop.

## Reproduce and test

Dependencies: Node packages in `editing/three-demo` (`npm ci`), and Python packages numpy, scipy and imageio-ffmpeg. From repository root:

```sh
python3 Animation/projects/absence-cinematic/sfx_mix.py
node Animation/projects/absence-cinematic/check-direction.mjs
node Animation/projects/absence-cinematic/check-acting.mjs
node Animation/projects/absence-cinematic/check-depth.mjs
node Animation/projects/absence-cinematic/render.mjs --stills
node Animation/projects/absence-cinematic/check-loop.mjs
node Animation/projects/absence-cinematic/check-performance.mjs
node Animation/projects/absence-cinematic/render.mjs --2k --benchmark
node Animation/projects/absence-cinematic/check-loop.mjs --2k
node Animation/projects/absence-cinematic/render.mjs --2k --qa
# Or run QA separately: python3 Animation/projects/absence-cinematic/qa.py --2k
```

`preview.html` is the interactive source player, not an encoded video or render-progress screen. Output media is ignored. The native 1440×2560 / 30 fps benchmark processed 30 frames in 36.295 seconds with zero browser errors; estimate ~78 minutes for a complete render. Pass `--2k` to render, stills, loop check and QA; without it the project uses 1080×1920. 38 stills and the first/last source frame check passed. A browser-level depth test measured a 40-pixel background displacement while the foreground test marker stayed fixed when the camera yaw changed. An encode must still pass `qa.py` and visual review before distribution.

## Completed 2K export

[Download the 2K MP4](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-stick-depth-2k/absence-cinematic-2k.mp4). The export is 129 seconds, 1440×2560 at 30 fps, H.264/AAC; QA decoded 3,870 frames with no browser errors, audio mean −20.9 dBFS and peak −3.2 dBFS. Size 73,326,538 bytes; SHA-256 `27a7faba2e7c7cd96dcf8f399135ec219f14e248666369bd3aa1f4be42289720`. The upload workflow verified the assembled file's hash before publication. Voice-to-scene and mouth timing are approximate, not word-synchronized.
