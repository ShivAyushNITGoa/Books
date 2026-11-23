# कम बोलने की ताकत — live story preview

This is a new, editable narration-driven stick-figure project using a 2D graphic style on real 3D characters and sets. It is a **preview, not a final render**. The user-selected Hindi voice (`voice-07`) was generated in nine sections and pitch-preservingly accelerated to 1.15×. The preview plays the 128.079-second narration, follows one recurring protagonist across 26 story beats, with 52 selectable narrative and detail setups across seven geometric 3D sets. See [RESEARCH.md](RESEARCH.md) for the downloaded animation workflow research and [DIRECTION.md](DIRECTION.md) for transcript analysis, cast, connected-world design, limitations and the complete timed shot list.

## Audio assets

- [1.15× Hindi narration MP3](https://github.com/ShivAyushNITGoa/Books/releases/download/quiet-power-hi-vo/narration-1.15x.mp3), SHA-256 `a15d7bea1cb3fca59de3aa09db5f40e90c178d4364d9b581d924a7e5e9b560c0`.
- [Nine original generated source clips](https://github.com/ShivAyushNITGoa/Books/releases/download/quiet-power-hi-vo/narration-source-clips.zip), SHA-256 `6c6e444781ba12688f79514fa0e268ce124d59c11c4fba1de065a53667e8194b`.

Put the MP3 at `media/narration-1.15x.mp3` for same-origin playback. The preview downloads the complete file before playing, and tries the release URL if the local file is missing. If both fail, use Retry or choose the downloaded MP3 in the player; network access and MP3 support still depend on the browser. To rebuild the narration, extract all nine source WAV files into `media/`, install Python `imageio-ffmpeg`, and run `python3 Animation/projects/quiet-power/prepare_audio.py`. The local `media/` and `output/` are ignored, consistent with repository conventions.

## Run and verify

From the repository root:

```sh
node --input-type=module -e "import {serve} from './Animation/tools/server.mjs'; await serve({port:4173,entry:'/projects/quiet-power/preview.html',threeFiles:true});"
node Animation/projects/quiet-power/check-storyboard.mjs
node Animation/projects/quiet-power/generate-plan.mjs
node Animation/projects/quiet-power/check-preview.mjs
node Animation/projects/quiet-power/audit-framing.mjs
node Animation/projects/quiet-power/audit-collisions.mjs
node Animation/projects/quiet-power/audit-acting.mjs
node Animation/projects/quiet-power/audit-effects.mjs
node Animation/projects/quiet-power/audit-camera.mjs
node Animation/projects/quiet-power/audit-sightlines.mjs
node Animation/projects/quiet-power/audit-inserts.mjs
node Animation/projects/quiet-power/audit-story.mjs
node Animation/projects/quiet-power/audit-visibility.mjs
node Animation/projects/quiet-power/audit-walking.mjs
node Animation/projects/quiet-power/audit-walking-geometry.mjs
node Animation/projects/quiet-power/review-beats.mjs
```

The browser test needs the packages installed in `editing/three-demo` (`npm ci`) and generates preview-only stills in ignored `output/`. The preview requires WebGL and serves the audio via a same-origin relative URL. It was tested for audio metadata, playback, seeking, all 52 shots, sound decoding, mute, volume, missing-sample fallback, simulated narration-source fallback, camera controls, VFX toggle, and browser errors. Separate audits sample principal-character framing, test rig/phone clearance against tagged furniture and substantial props at nine points per setup, verify support and floor clearance, check beat-specific motion across cuts, sample visible face sightlines and selected background tangencies, check detail-shot targets and the single-protagonist story plan, compare sampled protagonist visibility at the pixel level, check actual planted feet and matching footstep cues, and generate three-moment contact sheets for each beat. These are sampled checks, not proof that every collision, occlusion or visual issue is absent. No video-render command is included or has been run for this project.

## Important limits

Audio clip boundaries are measured, but shot placement **inside** each clip is approximate and has not been checked word by word. The characters do not mime narration; the Hindi voice remains external narration. The voice master has not been manually audited for every word; the narration has not been professionally mixed. Performers and sets are 3D geometry with a stylized graphic look. B is the recurring protagonist; contextual coworkers appear in selected group setups. Character actions use beat-level interpolated gestures, reactions and phone/foot motion, with some shared procedural poses. A phone on the sofa sets up the home sequence before a cut to the character holding it; the pickup itself is not shown. Three phone taps are keyed to message changes and effects. The two corridor walks have a directional gait with alternating planted feet and footstep cues. A marked work note returns as a visual motif in the final plan. Papers, the solution diagram and its moving marker are visual metaphors rather than physically manipulated props. To avoid foreground obstruction, only the current location is visible in each edited shot; some secondary performers are omitted in singles as an editorial staging cheat. The camera presets include oblique views. Review controls add bounded angle, distance and height offsets to the whole track; they are not a per-shot editor or free-roam mode, and only the default path has been audited. The reference-inspired character treatment uses flat white faces, strong outlines, animated facial features, individualized hairstyles, accessories and clothes on articulated 3D geometry. Each of the seven sets has location-specific architecture and props. External CC0 effects by Kenney are on by default and can be muted; thirty source files, their hashes, pack links and MP3 transcodes are documented in [sfx/README.md](sfx/README.md). Twenty-four sounds are used in 57 approximate beat cues, including footsteps, cloth, paper, phone and editorial transitions. The camera-aware VFX include listening arcs, thought dots, phone rings and idea accents; object details are modeled 3D geometry rather than speech panels. Effects remain a rough preview, not a finished mix. The closing image echoes the opening theme, but a seamless loop is not verified.
