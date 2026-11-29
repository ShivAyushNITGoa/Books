# Bernie Madoff — procedural 3D documentary draft

A 2:15 vertical documentary draft based on the supplied narration and eight-scene brief. One shared Three.js environment contains an Art Deco office, an opening in its back wall, glass doors and a skyline beyond the window. The character, desk, money, statements, investors, moving circular transfer mechanism and agents are all authored as 3D geometry. The opening is warmer, the reveal cooler and the crisis redder. The final amount is presented as a client-statement total including fictitious gains, not an amount of cash stolen. All characters, buildings and events are stylized reenactments, not historical likenesses or documentary footage.

- `film.js`, `project.json` and `storyboard.json`: seekable scene source and 26 shot intervals.
- `voice-source/01.mp3`–`08.mp3`: the generated narration clips, using the previously selected voice. Stage directions are not spoken.
- `exports/Madoff-narration.mp3`: narration at the generated speed, scheduled to the 135-second timeline, with pauses.
- `exports/Madoff-voice-music-sfx.mp3`: the same narration with original procedural score, cash, stamping, paper, ticking, alarm and door effects. Score and effects are muted during the core number reveal; speech remains audible. The generated narration currently runs at **1×**, not the earlier 1.15× preference; this remains an editorial choice to resolve before final export.
- No MP4 has been rendered for this revision. If later authorized, the lightweight renderer produces 15 unique visual samples per second, encoded at 30 fps, at 540×960.

The supplied reference-image URLs could not be inspected in this environment; the written Art Deco/noir descriptions guided the design. No image plates or imported models are used. The user-provided time ranges are editorial targets, so a few shot boundaries have been shifted to accommodate actual voice clip lengths. Within individual clips, timing is approximate, not manually word-aligned. `build_audio.py` places the original clips without cutting them, synthesizes the procedural music/effects using NumPy, and emits the WAVs used by `render-preview.mjs`. TTS, listening, creative acceptance, and human approval are separate from technical checks.

## Accuracy review before publication

The requested headline “stole $65 billion without building anything” and absolute claims that no dollar was invested and no company was built are misleading without qualification. The U.S. Attorney stated that November 2008 client statements reported **$64.8 billion** while the firm held only a small fraction on behalf of clients; this is not the same thing as $64.8 billion in actual stolen cash. The SEC described separate market-making and proprietary-trading operations, at least portions of which appeared legitimate, alongside the fraudulent investment-advisory operation. The original narration has been preserved in this draft for review; revise those absolute claims and the headline before presenting the piece as factually finalized.

Sources:
- U.S. Attorney, Southern District of New York, criminal information announcement: https://www.justice.gov/archive/usao/nys/pressreleases/March09/madoffbernardinformationpr.pdf
- SEC complaint describing the investment advisory, market-making and proprietary trading operations: https://www.sec.gov/files/litigation/complaints/2010/comp21424.pdf
- U.S. Attorney sentencing announcement, 150-year sentence: https://www.justice.gov/archive/usao/nys/pressreleases/June09/madoffbernardsentencingpr.pdf

## Runtime and verification

The project uses the extracted portable toolkit plus installed locked npm dependencies, a compatible browser and FFmpeg. For restricted Linux x64, install `imageio-ffmpeg==0.6.0` and `numpy==2.4.6` into the toolkit's `.venv` as well. After copying this project to `Animations/projects/madoff-3d/` in a verified extraction, from the extracted `Animations/` directory:

```sh
.venv/bin/python /path/to/madoff-3d/build_audio.py /path/to/madoff-3d/voice-source /path/to/scratch /path/to/ffmpeg
node tools/restricted-runtime.mjs projects/madoff-3d/render-preview.mjs /path/to/scratch/mix.wav /path/to/output.mp4
node tools/animations.mjs serve projects/madoff-3d --port 42370
```

Copy `exports/Madoff-voice-music-sfx.mp3` into the runtime project alongside the HTML. The interactive preview plays the mix as the master clock, and offers playback, scrubbing and shot selection. Browser-facing paths are relative. The audio clock controls the visualization, which may skip frames on slower machines.

Project validation passed. One midpoint per shot (26 in total) was inspected with no failures and four occlusion/close-up warnings. The preview’s play/pause, audio clock and shot seeking were exercised in a browser. The `amount` shot is an intentional full-screen typographic insert over black, so its manifest explicitly has no spatial subject mark; this exception is not applied to the rest of the film. Selected frames were visually inspected and informed composition fixes, including uncovering the opening portrait and adding an actual doorway. No all-frame strict automation, measured word alignment, human listening, visual acceptance or final approval is claimed. This is a rough stylized preview and its visual action, sound balance and factual language still need review. The stopped partial MP4 has been discarded; do not render a new export until requested.
