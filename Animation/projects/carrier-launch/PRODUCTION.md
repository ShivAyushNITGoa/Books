# Runway at Sea — final revision05

**Full 2K rendering is now explicitly authorized by the user.** The latest instruction requests transparent captions, a final visual refinement, monitored completion and opening the rendered movie. Revision05 is complete at native1440×2560/24fps; whole-file decode, encoded picture/audio verification and native-player checks passed. The final preview opens the rendered MP4. See `FINAL_REVISION05.md`, `render-policy.json` and `DELIVERY.json`. Earlier no-render notes below describe historical revisions only.

New standalone portrait film requested after *The Cloud Artist*. Reuses its selected mature masculine **voice19**, native speed, rounded dimensional cartoon treatment, narration-led modular production and 1440×2560/24fps delivery workflow. The previous project and shared locked engine remain unchanged.

## Revision04 foundation — complete cycle and inspection explorer (retained)

Revision04 adds actual winding-turn geometry, a distinct holdback/tension insert, induced-current and field schematics, shuttle braking and empty return. A new silent18-second companion explorer has eight stages, a scrubber, play/pause, and deck/cutaway/magnetic/paused-exploded inspection views. It pauses and preserves the narrated film position; it does not append or retime narration. See `CATAPULT_REVISION04.md` and `REVIEW04.json`. No video was encoded.

## Revision03 foundation — deeper catapult working (retained)

The simple cutaway is replaced by a labelled electromagnetic example with rotating energy-storage housings, power conversion, sequentially lit fixed stator sections, moving induction plate, rigid neck, deck shuttle, full fighter, engaging nose-gear launch bar and a release detail. Storage/converter inserts, low drive tracking, coupling macros and projected physical-anchor callouts replace repetitive views. Steam catapults are explicitly distinguished; no universal internal mechanism is claimed. All dimensions, section layout, coupling/braking detail and field animation are schematic. See `CATAPULT_REVISION03.md` and `REVIEW03.json`. The original narration, voice19 and96 short captions remain unchanged.

## Narration and picture

The supplied spoken script is preserved verbatim in `script.txt` (formatting emphasis removed, not words). Voice19 was reused directly; no re-audition, pitch shift, shortening or tempo processing. Four original WAV takes are versioned with SHA256s in `narration.json`. Native narration/mix duration90.635333s includes short joining pauses and a final tail.36 measured phrase cues generate96 short captions, each exactly2–3 words. Caption subdivisions are proportional within measured waveform-pause boundaries, not forced word alignment; those limits are explicit.

`storyboard.json` maps every narration cue to49 camera shots. The requested six editing beats are all present:

1. Newly added long land-runway shot establishes the contrast. A carrier-deck fighter with **WHERE’S THE RUNWAY?** follows, then an ocean/ship scale reveal.
2. New opened deck section shows the structural slot and moving below-deck carriage, with an animated closing lock. A throttle-control insert, nozzle/engine spool shot and actual deck-team ready signal cover the preparation clauses. The nose-gear launch bar engages the orange deck shuttle along a dark recessed catapult track. The aircraft’s own engines spool; a jet-blast deflector rises behind it.
3. Tracking catapult launch with a motivated camera push-in, followed by airborne departure and landing-gear retraction. A brief, explicitly labelled slingshot analogy is separate from the actual launch system.
4. A **different** carrier model has a continuous curved ski-jump and **no catapult**. Calm side/profile views show the raised bow; the jet moves under its own thrust, pitches along the ramp, then leaves on an upward flight path.
5. Bow turns toward fixed world-space oncoming airflow. A separate wing explanation shows moving nose-to-tail streamlines and an upward lift cue.
6. A final carrier launch and nose-on flyaway keep the warship visible behind the aircraft.

No repeated arbitrary orbit. Explanation views hold a bearing with restrained dolly motion; close-ups, scale reveals and explicit cuts carry changes of subject. Characters have rounded pale heads, bean torsos, tubular limbs and surface facial marks. The pilot has actual stick/throttle controls; foreground canopy posts were moved out of the face silhouette after picture inspection.

## Accuracy / illustration boundaries

- Generic **unarmed** naval twin-engine fighter and illustrative carriers; no specific service, aircraft type or measured performance is asserted.
- Catapult launch is illustrated by a nose-gear launch bar and deck shuttle. Steam/hydraulic and electromagnetic systems differ; the deeper insert explicitly identifies its electromagnetic example rather than claiming a universal internal mechanism or depict an elastic cable as actual machinery.
- **Ski-jumps do not supply catapult acceleration or create lift by themselves.** The requested sentence about “extra lift” remains in the narration; the picture and small explanatory cue clarify that the ramp redirects the takeoff path. Engines provide thrust and wing airflow provides aerodynamic lift. Operational payload/aircraft limitations are not simulated.
- Forward ship motion into the wind contributes to wind over deck. Fixed arrows enter from ahead of the bow; the ship aligns to them. Wing airflow moves from the nose toward the tail. The curves are explanatory, not CFD or a claim of equal upper/lower transit time.
- Launch time, ship turning, ocean distance and apparent speeds are schematic/time-compressed. “Slowed for clarity” labels the launch insert; there is no precise speed readout. Hull/deck are continuously modelled forms, with attached island/sponsons, parked aircraft and safely offset crew. Wheel support, launch-bar/shuttle relationship and camera/aircraft framing have project-specific tests.
- The three supplied image links are recorded as user references, not downloaded/copied footage. Their host is outside the sandbox’s allowed outbound hosts. All movie geometry, ocean/sky and restrained sound effects are original procedural assets; the film has no runtime network/media dependency.

## Revision02 pacing/caption foundation (retained)

48 shots average1.89s, down from25 shots averaging3.63s. Faster cuts, forward/tracking camera moves and detail-to-wide match cuts preserve explanatory holds rather than introducing arbitrary orbits. Every narration clause has shot coverage. New runway, controls, deck-team, opened-slot, moving-carriage, closing-lock, gear-retraction, flat-reference/ramp and wing-section beats replace missing or repetitive coverage. Additional fighter panel seams/rivets/nozzle petals/canopy hoops, deck tie-downs, tow tractor, safety equipment and island pipework add close-view detail. Caption typography is heavier and larger, with ivory body text, cyan active-word accents, gold key terms and a dark glyph outline. Revision05 removes the caption backing rectangle while preserving the rest. There are96 cues; every cue has2 or3 words, with no script words dropped. Caption duration is based on measured phrase pauses/proportional estimates, not forced word alignment.

## Implementation

- `world/catapult-cycle.js`: independent, pure silent-cycle state with smooth acceleration/braking/return.
- `ui/explorer.js`: stage/view controls, scrubbing and narration-position restoration.
- `world/catapult.js`: detailed electromagnetic-example energy/drive/coupling/release assembly.
- `world/inserts.js`: land runway, opened launch slot/carriage, wing cross-section and additional deck equipment.
- `world/geometry.js`: local primitives and static material batching.
- `world/carrier.js`: connected hull, integral deck/ramp topology, launch track, shuttle, raised deflector, island, radar and galleries.
- `world/fighter.js`: swept wings, twin fins, engine apertures, canopy/pilot, wheel/strut assemblies, launch bar, no weapons.
- `world/ocean.js`: deterministic ocean shading, distant dimensional cloud clusters, sky gradient and wake.
- `world/people.js`: pilot/crew rigs and cockpit interaction.
- `world/explainers.js`: explicitly separate slingshot metaphor and moving airflow/lift diagram.
- `direction.js`:49 independent eye/aim/action shots; no shared-engine edits.
- `film.js`: seekable actions, launch poses, camera, audio-clock preview and native raster production.
- `ui/picture.js`: captions plus concise essential cues.

All visual passes render natively at1440×2560 for final delivery; **no whole-frame or separate volume-pass upscale**. Static geometry batching keeps the software render practical. The video player is a separate non-WebGL entry; it enables Play only once a real picture has decoded and uses one native video clock for audio and image.

## Reproduce

From repository root, using already installed Animation dependencies and a local Chromium:

```sh
PORT=5004 PREVIEW_MODE=video node Animation/projects/carrier-launch/tools/preview.mjs
Animation/.venv/bin/python Animation/projects/carrier-launch/tools/prepare-audio.py
PREVIEW_URL=http://127.0.0.1:5004 LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/carrier-launch/tests/film.mjs
PREVIEW_URL=http://127.0.0.1:5004 LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/carrier-launch/tests/explorer.mjs
# Authorized by the latest explicit user request:
LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/carrier-launch/tools/render.mjs --approved
Animation/.venv/bin/python Animation/projects/carrier-launch/tools/verify-final.py
PREVIEW_URL=http://127.0.0.1:5004 LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/carrier-launch/tests/final-video.mjs
```

Python tooling needs `imageio-ffmpeg` and `Pillow`; browser tooling uses installed `playwright`. Chromium defaults to `/tmp/chromium`; `CHROMIUM_PATH`/`FFMPEG_PATH` can override binaries. `npm ci --ignore-scripts --prefix Animation` restores the JS dependencies. Original voice WAVs and lossless FLAC master are deliberate small project assets. Generated MP4s, QA stills and progress logs live under ignored `Animation/output/carrier-launch/`; browser binaries, dependencies and temporary files are not versioned.

## Historical QA / delivery status — revision04, before render authorization

Source gates passed:36 clauses/96 captions/original takes and master hashes;2,176 finite planned frame poses; system separation; launch shuttle tracking; supported deck-run heights; bounded within-shot camera rotation;15 full-aircraft silhouette endpoint probes;149 actual picture/transition probes; reverse-seek pixel reproducibility; native audio playback; mobile390px fit;1440×2560 capability still; no shader/page/resource errors. A Chromium Canvas backend change initially caused tiny caption/gradient seek differences; explicitly requesting the stable readback context resolved it rather than weakening the deterministic test.

The old revision01 short2K launch-range encode is not this revision. No revision02, revision03 or revision04 video has been encoded. The explorer additionally passes1,081 state checks and32 actual view/stage picture probes, including silent playback and restoring narration after inspection. The new policy gate blocks exporting until the user explicitly requests it. Launch-bar hub/endpoint attachment, real lock motion, the crew signal, flat-reference visibility and 2–3-word caption counts have additional live source assertions. The short2K launch-range encode and full-film export are separate future gates. Do not describe a source still or range clip as the finished film. Final complete-file decode,encoded-picture/audio verification and native-player QA must pass before delivery status changes to complete. See `DELIVERY.json` once available. Technical tests do not imply exhaustive artistic inspection of every frame, manual listening to the entire narration or user approval.
