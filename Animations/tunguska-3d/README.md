# Tunguska: narrated procedural 3D

This is a stylized Three.js documentary reconstruction made from the user's script. The forest, treefall, meteor, researchers, village, atmospheric entry, blast and hypothetical city are procedural 3D geometry and shaders: **no image plates, stock footage or imported 3D models**. Title cards are editorial labels, not word-timed subtitles. See [visual analysis](VISUAL_ANALYSIS.md) and [shot-by-shot storyboard](storyboard.json).

## Deliverables

- `exports/Tunguska-3D-enhanced.mp4` — 540×960 vertical H.264/AAC preview, 104.03 seconds, encoded at 30 fps from 15 unique 3D samples per second. It contains narration and no music or sound effects.
- `exports/Tunguska-narration-1.15x.mp3` — selected generated voice, sped up with FFmpeg `atempo=1.15`, with short chapter gaps added after speed adjustment.
- `voice-source/01.mp3` through `06.mp3` — the six generated voice clips in story order. These are the unspeeded originals used in this cut.

The new voice clips were regenerated because the previous temporary audio was no longer present. Shot boundaries were retimed from the actual six clip durations. Within each chunk the editorial cuts are approximate, not manually corrected word-level alignment. The scene has a deliberately stylized, low-poly look; it is not archival footage or a physically scaled simulation. Review playback and narration before treating the video as a final deliverable.

## Code and reproducibility

`film.js`, `project.json` and `index.html` are the toolkit project source. `prepare-audio.py` re-creates the 1.15× WAV from `voice-source/`; `render-preview.mjs` captures the 3D frames and muxes audio with FFmpeg. Dependencies are not bundled in these files. Extract the verified portable ZIP to a fresh workspace and install its npm and browser/codec prerequisites as described in the bundle `START_HERE.md` and `Animations/docs/INSTALL.md`. Copy the project files and preview renderer into `Animations/projects/tunguska-3d/` in the extraction. For the Linux restricted-runtime helper, with its prerequisites installed:

```sh
python3 prepare-audio.py voice-source /absolute/path/to/narration.wav /path/to/ffmpeg
# From the extracted Animations/ directory:
node tools/restricted-runtime.mjs projects/tunguska-3d/render-preview.mjs \
  /absolute/path/to/narration.wav /absolute/path/to/output.mp4
```

Project timebase and cuts are specific to the six included source clips; changing the audio requires retiming. The helper renders trusted authored JavaScript and is not an untrusted-code sandbox. The toolkit's strict narrated renderer instead requires corrected measured word timing and evidence-bound human review gates.

## Verification and limits

The project manifest validates and 17 browser-frame inspections across the timeline passed with no failures; two sampled generic subject-mark occlusion warnings remained. Captures at five sampled times were byte-identical before and after seeking elsewhere. This is not all-frame inspection, a full creative review, or a human approval. The narrated export uses the separate lightweight preview renderer rather than the toolkit's strict narrated-render/approval pipeline.

FFprobe found 3,121 H.264 frames at 540×960/30 fps and an AAC 48 kHz mono audio stream, with a container duration of 104.033 seconds. A full FFmpeg decode completed without errors; the narration rebuild from the six originals was byte-identical to the WAV used in the render. These checks do not replace end-to-end watching and listening. The output remains a preview, not a certified final.
