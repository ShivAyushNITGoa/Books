# Bernie Madoff — fast-paced procedural 3D documentary draft

A 95.7-second vertical interactive draft based on the supplied narration and eight-scene brief. One shared Three.js environment contains an Art Deco office, an opening in its back wall, glass doors and a skyline beyond the window. Characters, desk, money, statements, investors, moving circular transfer mechanism and agents are authored as 3D geometry. The opening is warmer, the reveal cooler and the crisis redder. The amount is presented as a client-statement total including fictitious gains, not an amount of cash stolen. Characters, buildings and events are stylized reenactments, not historical likenesses or documentary footage.

- `film.js`, `project.json` and `storyboard.json`: seekable scene source and 44 narration-retimed story beats, preserving the 95.7-second, 1.15× narration. The camera moves continuously between the beat poses: position, quaternion orientation and field of view blend rather than cutting. The route turns back at the city window, moves around the desk and ends with a retreat through the window. Story inserts include the case handoff, fake statement, transfers, 2008 market drop, withdrawal requests and breaking mechanism. Rounded characters use fixed-length two-bone arms and distance-driven legs, not a physical simulation. Some props, actors and overlays are still staged by beat; continuous camera motion does not mean an uninterrupted naturalistic live-action take.
- `CARRINGTON_STUDY.md`: reference folder inventory, sampled visual review, reusable production ideas, specific application to this video, and limitations.
- `world-extension.mjs`: adds a physically connected, lit hallway beyond the arrest doors and a layered city district with rooftops, a bridge, boulevard, lamps and seekable traffic; the existing camera, voice and story timing are retained.
- `caption-source.json`, `captions.json`, `captions.srt` and `build_captions.py`: 47 phrase captions reconstructed from automatic speech recognition, then projected from original clip offsets through the pace map. Captions are drawn in the scene and are on by default; the interactive preview has an on/off button. The SRT is a separate editable subtitle file. Text and timing are estimates, not a human-verified transcript; listen and correct both before publishing.
- `kinematics.mjs`, `test_kinematics.mjs`, `camera-check.mjs`, `browser-check.mjs` and `caption-check.mjs`: two-link solver, distance-based gait, continuous-camera, targeted hand-contact, room-envelope, caption and seeking regression checks.
- `voice-source/01.mp3`–`08.mp3`: original generated narration clips in script order.
- `exports/Madoff-narration.mp3`: narration accelerated **1.15×** using a pitch-preserving time stretch. Long low-level gaps were shortened; roughly 0.2 seconds of each detected gap remain for intelligibility, plus a brief closing tail.
- `exports/Madoff-voice-music-sfx.mp3`: the unchanged paced narration over a newly synthesized stereo score and action-timed Foley. Case, stamps, footsteps, cash, paper, ticking, alarms, pipeline break, coins, door and cuffs are mapped from the authored scene clock to the edited clock. A speech-sensitive duck reduces the bed under narration; music/effects fade out for part of the numerical reveal while speech continues. `design_sound.py` reproduces the mix, and `sound-cues.json` records its cue times and voice hash.
- `voice-anchors.json` and `sync-cues.json`: 33 selected approximate phrase onsets obtained with PocketSphinx on the original clips and projected through the silence-cut/1.15× pace map. `sync_story.py` regenerates the projected cues and 44-beat timeline, checks the original clip hashes and rejects anchors in removed gaps. `recognize_voice.py` can rerun the unverified recognition into scratch. These are machine estimates, not a human-approved transcript or word-exact alignment.
- `storyboard-source.json` and `pace-map.json`: editable source-clock visual beats and the existing silence-cut mapping. The secret screens, name/Wall Street, transfers, market crisis, agents, amount and sentence have been reordered or retimed toward the recognized phrases; the score and Foley were also retimed.
- `render-2k.mjs`: authorized high-resolution draft renderer. It renders the procedural scene natively at 1440×2560 with 30 distinct samples per second, H.264 video and AAC audio. Unlike the lightweight preview renderer, it does not duplicate 15 fps frames. The local `exports/Madoff-expanded-captioned-2K.mp4` includes the expanded world and burned-in captions; `Madoff-2K.mp4` is the older, uncaptioned version. These drafts are not approved documentary masters and the large generated videos are not committed to Git.

The original 135-second timeline used large gaps between clips. `pace_audio.py` detects pauses below −40 dB of at least 0.35 seconds, removes their middle while retaining 0.1 seconds on each side, and uses FFmpeg `atempo=1.15`. It joins narration and the earlier mix as two channels for a single time-stretch pass so they remain aligned. It then snaps shot boundaries to 30 fps and writes the new scene time map. It removed about 20 seconds of detected pauses; some short natural pauses and the ending tail remain intentionally. The latest `design_sound.py` replaces that earlier soundscape around the resulting paced narration, without re-timing the voice. This automated edit and sound design have not been human-listened through and need an intelligibility, balance and sync review before publication.

The supplied reference-image URLs could not be inspected in this environment; the written Art Deco/noir description guided the design. No image plates or imported models are used. The fast cut is shorter than the approximate 2:15 requested originally. The selected recognizer timestamps and atempo mapping are approximate: the speech recognizer misheard several words, and there has been no manual listening or correction. Treat visual/VO sync as improved machine-assisted draft timing, not verified word-exact alignment.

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
python3 /path/to/madoff-3d/sync_story.py
python3 /path/to/madoff-3d/build_captions.py
.venv/bin/python /path/to/madoff-3d/design_sound.py /path/to/scratch /path/to/madoff-3d /path/to/ffmpeg
.venv/bin/python /path/to/madoff-3d/test_sound.py /path/to/scratch /path/to/madoff-3d
node --test /path/to/madoff-3d/test_kinematics.mjs
python3 /path/to/madoff-3d/test_timing.py
node tools/restricted-runtime.mjs projects/madoff-3d/browser-check.mjs
node tools/restricted-runtime.mjs projects/madoff-3d/camera-check.mjs
node tools/restricted-runtime.mjs projects/madoff-3d/sync-check.mjs
node tools/restricted-runtime.mjs projects/madoff-3d/caption-check.mjs
node tools/animations.mjs serve projects/madoff-3d --port 42370
# In another terminal after the preview server starts:
node tools/restricted-runtime.mjs projects/madoff-3d/ui-check.mjs
```

For the authorized 2K draft, copy the project to `projects/madoff-2k/`, change only that copy's `project.json` width and height to 1440 and 2560, then run `node tools/restricted-runtime.mjs projects/madoff-2k/render-2k.mjs projects/madoff-2k/exports/Madoff-voice-music-sfx.mp3 /absolute/path/to/output.mp4`. The renderer uses every 30 fps timeline frame and refuses to overwrite a completed output.

The interactive preview plays the mix as the master clock, and offers playback, scrubbing, shot selection and a caption toggle. Browser-facing paths are relative. The audio clock controls the visualization, which may skip frames on slower machines. Copy all the regenerated source, JSON and MP3 files into the runtime project after rebuilding the audio.

The revised project passed schema validation and composition checks at one sample per story beat (the city is checked before its turn and the crisis after its pan). There was one sampled warning: the crisis pan moves the marked subject rapidly across the frame. The camera holds the market display before turning level toward investors; the move toward the broken scheme was also shortened. Camera position, orientation and field of view were tested for continuity around all 43 beat boundaries and their transition edges; camera points were sampled at all 2,871 frames against selected room-envelope, desk and central-tower boxes. The fastest sampled camera step was 0.31 m and turn 4.74 degrees per frame (down from 0.35 m and 6.36 degrees); these are still energetic moves, not a smoothness or full collision guarantee. Ten visual-state assertions and three effect-cue checks passed against the selected machine-estimated narration anchors, and selected cue frames were inspected. Eight stamp and four handoff samples checked grip/reach, support and arm-centerline clearance; sampled escort center-spacing and five nonsequential pixel seeks passed. The amount is a typographic reveal over a darkened image and has no spatial subject mark. Preview play/pause, audio clock and beat selection were exercised in a browser.

The sound check verifies 95.7 seconds of stereo PCM, 141 mapped cues, a bounded peak, the same paced-voice hash and a voice-only numerical reveal. The expanded, captioned 2K MP4 was probed at 1440×2560, 30 fps, 2,871 frames and 95.7 seconds, with 48 kHz stereo AAC; its video and audio both decoded fully without errors. Selected output frames were inspected. SHA-256: `1f0c507265cf4f9c059824c80769a5eb9a9418f00f6ce1bc495bbc285cb3c12d`. Automated caption tests verify nonoverlap, two-line wrapping, seeking and toggle behavior, not transcript accuracy.

This is a rough stylized draft: camera points are not the camera near plane, selected envelope boxes are not all meshes, and no all-frame character/prop collision QA, human listening, measured word alignment, physics simulation or creative approval is claimed.
