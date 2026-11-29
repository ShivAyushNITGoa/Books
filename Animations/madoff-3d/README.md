# Bernie Madoff — fast-paced procedural 3D documentary draft

A 95.7-second vertical interactive draft based on the supplied narration and eight-scene brief. One shared Three.js environment contains an Art Deco office, an opening in its back wall, glass doors and a skyline beyond the window. Characters, desk, money, statements, investors, moving circular transfer mechanism and agents are authored as 3D geometry. The opening is warmer, the reveal cooler and the crisis redder. The amount is presented as a client-statement total including fictitious gains, not an amount of cash stolen. Characters, buildings and events are stylized reenactments, not historical likenesses or documentary footage.

- `film.js`, `project.json` and `storyboard.json`: seekable scene source and 26 retimed shot intervals. Rounded procedural characters use fixed-length two-bone arms for the stamp and briefcase; investors enter the aisle and agents move with distance-driven keyframed legs, not a physical simulation. The cash-flow visualization uses a supported tabletop loop and two trays, routing coins around the open center from one investor toward another. The shot-specific camera paths remain cuts within the connected world.
- `CARRINGTON_STUDY.md`: reference folder inventory, sampled visual review, reusable production ideas, specific application to this video, and limitations.
- `kinematics.mjs`, `test_kinematics.mjs` and `browser-check.mjs`: two-link solver, distance-based gait and targeted hand-contact, room-envelope and seeking regression checks.
- `voice-source/01.mp3`–`08.mp3`: original generated narration clips in script order.
- `exports/Madoff-narration.mp3`: narration accelerated **1.15×** using a pitch-preserving time stretch. Long low-level gaps were shortened; roughly 0.2 seconds of each detected gap remain for intelligibility, plus a brief closing tail.
- `exports/Madoff-voice-music-sfx.mp3`: the unchanged paced narration over a newly synthesized stereo score and action-timed Foley. Case, stamps, footsteps, cash, paper, ticking, alarms, pipeline break, coins, door and cuffs are mapped from the authored scene clock to the edited clock. A speech-sensitive duck reduces the bed under narration; music/effects fade out for part of the numerical reveal while speech continues. `design_sound.py` reproduces the mix, and `sound-cues.json` records its cue times and voice hash.
- `storyboard-source.json` and `pace-map.json`: the original authored action-clock boundaries and the silence-cut mapping used to keep action, titles and the new audio clock synchronized. Word-level alignment remains approximate.
- No MP4 has been rendered for this revision. Do not render until requested. If later authorized, the lightweight renderer produces 15 unique visual samples per second, encoded at 30 fps, at 540×960.

The original 135-second timeline used large gaps between clips. `pace_audio.py` detects pauses below −40 dB of at least 0.35 seconds, removes their middle while retaining 0.1 seconds on each side, and uses FFmpeg `atempo=1.15`. It joins narration and the earlier mix as two channels for a single time-stretch pass so they remain aligned. It then snaps shot boundaries to 30 fps and writes the new scene time map. It removed about 20 seconds of detected pauses; some short natural pauses and the ending tail remain intentionally. The latest `design_sound.py` replaces that earlier soundscape around the resulting paced narration, without re-timing the voice. This automated edit and sound design have not been human-listened through and need an intelligibility, balance and sync review before publication.

The supplied reference-image URLs could not be inspected in this environment; the written Art Deco/noir description guided the design. No image plates or imported models are used. The fast cut is shorter than the approximate 2:15 requested originally. Shot and audio synchronization are based on the edit map and estimated timing, not manually corrected word timings.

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
.venv/bin/python /path/to/madoff-3d/pace_audio.py /path/to/scratch /path/to/madoff-3d /path/to/ffmpeg
.venv/bin/python /path/to/madoff-3d/design_sound.py /path/to/scratch /path/to/madoff-3d /path/to/ffmpeg
.venv/bin/python /path/to/madoff-3d/test_sound.py /path/to/scratch /path/to/madoff-3d
node --test /path/to/madoff-3d/test_kinematics.mjs
python3 /path/to/madoff-3d/test_timing.py
node tools/restricted-runtime.mjs projects/madoff-3d/browser-check.mjs
node tools/animations.mjs serve projects/madoff-3d --port 42370
# In another terminal after the preview server starts:
node tools/restricted-runtime.mjs projects/madoff-3d/ui-check.mjs
```

The interactive preview plays the mix as the master clock, and offers playback, scrubbing and shot selection. Browser-facing paths are relative. The audio clock controls the visualization, which may skip frames on slower machines. Copy all the regenerated source, JSON and MP3 files into the runtime project after rebuilding the audio.

The revised project passed schema validation and browser sampling at the start/middle/end of all 26 shots, with zero sampled failures or warnings. The sound check verifies 95.7 seconds of stereo PCM, 153 mapped cues, a bounded peak, the same paced-voice hash and a voice-only reveal; a second build produced the same MP3 hash. Metered integrated loudness was approximately −17.9 LUFS with a −3.6 dBTP true peak. Eight stamp and four handoff samples checked grip/reach, prop support and arm-centerline clearance from the desktop; the shot samples also checked camera points against major room-envelope boxes. The escort's sampled horizontal center-spacing also passed a basic proxy check; five nonsequential pixel seeks passed. The `amount` shot is an intentional full-screen typographic insert over black, so its manifest explicitly has no spatial subject mark; this exception is not applied to the rest of the film. Preview play/pause, audio clock and shot seeking were exercised in a browser. This is a rough stylized preview: no all-frame collision QA, limb-thickness clearance, human listening, measured word alignment, physics simulation or creative approval is claimed.
