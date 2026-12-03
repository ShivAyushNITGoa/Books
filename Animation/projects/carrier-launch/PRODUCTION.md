# Runway at Sea

New standalone portrait film requested after *The Cloud Artist*. Reuses its selected mature masculine **voice19**, native speed, rounded dimensional cartoon treatment, narration-led modular production and 1440×2560/24fps delivery workflow. The previous project and shared locked engine remain unchanged.

## Narration and picture

The supplied spoken script is preserved verbatim in `script.txt` (formatting emphasis removed, not words). Voice19 was reused directly; no re-audition, pitch shift, shortening or tempo processing. Four original WAV takes are versioned with SHA256s in `narration.json`. Native narration/mix duration90.635333s includes short joining pauses and a final tail.36 measured phrase cues generate63 compact captions. Caption subdivisions are proportional within measured waveform-pause boundaries, not forced word alignment; those limits are explicit.

`storyboard.json` maps every narration cue to25 camera shots. The requested six editing beats are all present:

1. Carrier-deck fighter with **WHERE’S THE RUNWAY?**, followed by an ocean/ship scale reveal.
2. Nose-gear launch bar engages the orange deck shuttle along a dark recessed catapult track. The aircraft’s own engines spool; a jet-blast deflector rises behind it.
3. Tracking catapult launch with a motivated camera push-in, followed by airborne departure and landing-gear retraction. A brief, explicitly labelled slingshot analogy is separate from the actual launch system.
4. A **different** carrier model has a continuous curved ski-jump and **no catapult**. Calm side/profile views show the raised bow; the jet moves under its own thrust, pitches along the ramp, then leaves on an upward flight path.
5. Bow turns toward fixed world-space oncoming airflow. A separate wing explanation shows moving nose-to-tail streamlines and an upward lift cue.
6. A final carrier launch and nose-on flyaway keep the warship visible behind the aircraft.

No repeated arbitrary orbit. Explanation views hold a bearing with restrained dolly motion; close-ups, scale reveals and explicit cuts carry changes of subject. Characters have rounded pale heads, bean torsos, tubular limbs and surface facial marks. The pilot has actual stick/throttle controls; foreground canopy posts were moved out of the face silhouette after picture inspection.

## Accuracy / illustration boundaries

- Generic **unarmed** naval twin-engine fighter and illustrative carriers; no specific service, aircraft type or measured performance is asserted.
- Catapult launch is illustrated by a nose-gear launch bar and deck shuttle. Steam/hydraulic and electromagnetic systems differ; this film intentionally does not invent a universal internal mechanism or depict an elastic cable as actual machinery.
- **Ski-jumps do not supply catapult acceleration or create lift by themselves.** The requested sentence about “extra lift” remains in the narration; the picture and small explanatory cue clarify that the ramp redirects the takeoff path. Engines provide thrust and wing airflow provides aerodynamic lift. Operational payload/aircraft limitations are not simulated.
- Forward ship motion into the wind contributes to wind over deck. Fixed arrows enter from ahead of the bow; the ship aligns to them. Wing airflow moves from the nose toward the tail. The curves are explanatory, not CFD or a claim of equal upper/lower transit time.
- Launch time, ship turning, ocean distance and apparent speeds are schematic/time-compressed. “Slowed for clarity” labels the launch insert; there is no precise speed readout. Hull/deck are continuously modelled forms, with attached island/sponsons, parked aircraft and safely offset crew. Wheel support, launch-bar/shuttle relationship and camera/aircraft framing have project-specific tests.
- The three supplied image links are recorded as user references, not downloaded/copied footage. Their host is outside the sandbox’s allowed outbound hosts. All movie geometry, ocean/sky and restrained sound effects are original procedural assets; the film has no runtime network/media dependency.

## Implementation

- `world/geometry.js`: local primitives and static material batching.
- `world/carrier.js`: connected hull, integral deck/ramp topology, launch track, shuttle, raised deflector, island, radar and galleries.
- `world/fighter.js`: swept wings, twin fins, engine apertures, canopy/pilot, wheel/strut assemblies, launch bar, no weapons.
- `world/ocean.js`: deterministic ocean shading, distant dimensional cloud clusters, sky gradient and wake.
- `world/people.js`: pilot/crew rigs and cockpit interaction.
- `world/explainers.js`: explicitly separate slingshot metaphor and moving airflow/lift diagram.
- `direction.js`:25 independent eye/aim/action shots; no shared-engine edits.
- `film.js`: seekable actions, launch poses, camera, audio-clock preview and native raster production.
- `ui/picture.js`: captions plus concise essential cues.

All visual passes render natively at1440×2560 for final delivery; **no whole-frame or separate volume-pass upscale**. Static geometry batching keeps the software render practical. The video player is a separate non-WebGL entry; it enables Play only once a real picture has decoded and uses one native video clock for audio and image.

## Reproduce

From repository root, using already installed Animation dependencies and a local Chromium:

```sh
PORT=5001 node Animation/projects/carrier-launch/tools/preview.mjs
Animation/.venv/bin/python Animation/projects/carrier-launch/tools/prepare-audio.py
PREVIEW_URL=http://127.0.0.1:5001 LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/carrier-launch/tests/film.mjs
LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/carrier-launch/tools/render.mjs --approved
Animation/.venv/bin/python Animation/projects/carrier-launch/tools/verify-final.py
PREVIEW_URL=http://127.0.0.1:5001 LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/carrier-launch/tests/final-video.mjs
```

Python tooling needs `imageio-ffmpeg` and `Pillow`; browser tooling uses installed `playwright`. Chromium defaults to `/tmp/chromium`; `CHROMIUM_PATH`/`FFMPEG_PATH` can override binaries. `npm ci --ignore-scripts --prefix Animation` restores the JS dependencies. Original voice WAVs and lossless FLAC master are deliberate small project assets. Generated MP4s, QA stills and progress logs live under ignored `Animation/output/carrier-launch/`; browser binaries, dependencies and temporary files are not versioned.

## Current QA / delivery status

Source gates passed:36 clauses/63 captions/original takes and master hashes;2,176 finite planned frame poses; system separation; launch shuttle tracking; supported deck-run heights; bounded within-shot camera rotation;10 full-aircraft silhouette endpoint probes;84 actual picture/transition probes; reverse-seek pixel reproducibility; native audio playback; mobile390px fit;1440×2560 capability still; no shader/page/resource errors. A Chromium Canvas backend change initially caused tiny caption/gradient seek differences; explicitly requesting the stable readback context resolved it rather than weakening the deterministic test.

The short2K launch-range encode and full-film export are separate gates. Do not describe a source still or range clip as the finished film. Final complete-file decode,encoded-picture/audio verification and native-player QA must pass before delivery status changes to complete. See `DELIVERY.json` once available. Technical tests do not imply exhaustive artistic inspection of every frame, manual listening to the entire narration or user approval.
