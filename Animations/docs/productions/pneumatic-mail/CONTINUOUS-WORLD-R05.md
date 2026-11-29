# Continuous world — R05

## Requested change

“Make it a continuous world with deep details.” R04 prebuilt 23 sets but replaced the root when a topic changed. R05 replaces that live architecture, rather than smoothing cuts between unrelated sets.

## Actual construction

`continuous-world.js` constructs one root named `one-persistent-postal-city` once. `three-preview.js` adds that root once and updates it by absolute source frame. It does not call the legacy world factory, remove a set, or change geometry visibility for a shot. The old factory is retained for rollback/component tests; its air-plant mechanism is reused as a component, not as a scene.

- One street on a permanent sectional ground slab, with modeled riser holes.
- Two counters in a shared open-front postal hall, with opaque roof/back/side structure and actual public arches.
- Physically connected outgoing and lower return pipe routes through one brick service gallery.
- One tracked carrier and one tracked envelope, including reception, reloading, return journeys, jam and release. Demonstration/museum carriers are separate supported specimens, not replacements for the tracked hero.
- Straight reveal sections are permanently open; closed bends/risers remain closed. Geometry for the enlarged elbows uses the same rounded centerline curves as the moving carrier.
- One air plant with flywheel, crank, fixed-length rod, slider, reservoir and connected pressure branch.
- Modeled repair platform, reachable IK worker, hand-attached wrench, release valve, visible control cable and hinged lower-line gate.
- Planning table in front of the hall, separate-city history miniatures inside it, and an explicitly present-day comparison annex beside it.

## Deep detail

Street: multiple building blocks, shop fascias, windows/sills, balcony rails, cornices, roof/chimney silhouettes, downpipes, lamps, pavement seams, drains, mailboxes, horse carts, spoke wheels, post bags, telegraph poles/insulators and sagging wires.

Postal hall: pigeonholes containing paper, supported sorting trays, ledger/page lines, ink, pen, stamp pad/stamp, terminal supports, beams and hanging lights.

Gallery: brick courses, piers, cross beams, pipe saddles, flanges, valves, dials, wall conduits/clips, junction boxes, service-distance markers, maintenance table, spare gasket, toolbox and platform steps.

Models: scaled detailed buildings rather than oversized full-size doors on tiny boxes; six-station/nine-link Paris schematic, blocks and moving marker; dated cards; physical communication keyboard/roller/paper, supported phone and old carrier specimen.

## Camera and timeline

`continuous-direction.js` supplies one global C1 monotone-Hermite eye/attention route over frames 0–3180. It is independent of beat IDs. Attention smoothly favors the permanent front cutaway lip while crossing street height. The camera never triggers wall fading, set replacement or a per-shot reset. Changes of direction and elevation remain deliberate; closed architecture may naturally pass in front of a subject.

48 beats remain useful editorial labels, not 48 camera cuts. `camera3d` is active direction metadata. Older `camera.sharedTrack` data is explicitly retained only for archived Canvas tooling. `build-continuous-direction.mjs` refreshes active actions, global camera samples, storyboard, treatment and direction metadata without changing locked descriptors.

## Locked production

The exact second script (34 paragraphs), unspoken performance cues, selected playful male voice09, audio bytes, once-applied pitch-preserving 1.10× rate, player 1×, 106.033125-second narration, portrait 540×960 / 30-fps timeline, 3181 frames, 48 beat boundaries and 28 relevant sound effects are unchanged. No music, voice regeneration, ASR, new model/package download or audio upload.

London, Paris and New York are separate historical system models, not connected intercity pipes. The city and machinery are illustrative, not a surveyed reconstruction or exact historical engineering plan. Last-mile staff remained; fast station transit was not instantaneous door-to-door delivery. The phone is a modern comparison exhibit. Closed city postal systems are distinct from surviving building pneumatics.

## Validation and evidence boundaries

Nine R05 tests check persistent root/mesh identity and visibility, global C1 camera behavior, all 3181 world poses, exact route endpoints, tracked carrier centerline, bounded per-frame carrier/letter movement, seek-deterministic global transforms, physical exhibit context unchanged locked bytes, key-pose carrier framing and a positive closed-gate clearance. The previous 29 project tests remain; legacy-world tests are explicitly labeled archived components, not evidence that R05 still uses those sets.

The active all-frame audit checks finite mesh transforms, IK reach/contact, foot supports, counter/body separation, modeled camera obstacles, fixed rod/crank connection and nonempty camera frustum. It does **not** require the entire city to fit inside one portrait view or silently reuse local-set full-bounds claims. Five native rasters per beat and deterministic pixel seeks test actual output separately. These are not full 3181-frame image inspection or encoded-video QA, complete rigid-body carrier/elbow collision simulation, or human aesthetic/listening approval.

Auto retains direct WebGL + native transparent HUD. Software GPUs use 270×480 while playing and native 540×960 when paused; captures are native. Hardware GPU presentation and native 30-fps playback are not certified by software-browser draw submissions.

R04 sources/reports/captures are retained in `projects/pneumatic-mail/review/revision-04/`, with prior overview/status and documentation copies. Fresh R05 results belong to `deliveries/pneumatic-mail/continuous-world-revision-05-status.json`; earlier evidence must not be attributed to the new source binding.

**Live preview only. No video export is authorized or started.**
