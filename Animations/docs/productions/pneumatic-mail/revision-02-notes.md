# The cities that delivered mail through underground tubes — dimensional revision 02

[**Open the latest 2.5D live preview**](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/?visual=depth-r2) · [48-shot direction board](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/direction.html)

**540 × 960 · vertical 9:16 · 30 fps · 106.033125-second narration · 3,181 frames.**

## What changed

The user requested more detailed 2.5D or 3D scenes through code. This revision replaces the flat scene recipes with a new **layered 2.5D renderer**, using actual XYZ geometry projected into native Canvas paths. All **23 scene families / 48 story beats** are rebuilt, not just decorated with new captions.

- `mesh-art.js`: XYZ boxes, faceted spheres, cylindrical carriers, hollow pipe sections, annular flanges, end caps, letters, dimensional clerks, buildings, tables and pressure gauges. Explicit normals drive directional diffuse face lighting. Back-facing polygons are culled; visible faces are depth-sorted. Authored contact-shadow polygons ground props.
- `dimensional-scenes.js`: deep postal-room interiors, recessed windows, tiled floors, thick counters, pigeonholes and roller cradles; brick/service galleries with support saddles and near-wall occlusion; open-wall pipe and carrier sections; flywheel, crank, piston, reservoir and valves; raised city strata and tabletop Paris network; dimensional street transport, repairs and modern comparisons.
- `film.js`: lean scene assembly plus screen-fixed safe typography; narration-clock playback and frame determinism retained.
- The same shared camera tracks continue without stops/resets across connected shots, now with separate distant (.24), subject (~.7) and foreground (1.12–1.22) parallax layers.

This is **orthographic XYZ geometry rendered as layered 2.5D**, not a claim of photorealistic WebGL, PBR, ray tracing or a physics simulation. Pipeline `project.style` remains `canvas-2d` because that is the output adapter, not because the authored geometry is flat. See `visual-treatment.json` for implementation boundaries.

## What stayed exactly the same

- The user's **second revised script**, all **34 exact paragraphs**, with title and bracketed cues unspoken.
- The explicitly selected **playful male voice-09**, its original generated clips, original assembly, active master and MP3 bytes.
- **1.10× original narration**, applied once with atempo; player remains 1×. No new speech, voice filter or extra speed-up.
- All **48 shot boundaries**, frame count, duration, text-beat partitions, **35 shared camera tracks / 13 same-plate joins** and **28 SFX events / seven original assets**.
- No music, archive imagery, model downloads, measured-word file, invented listening acceptance or production approval.

Historical/source qualifications remain in [research.json](research.json). Routes and carrier designs are schematic and differed between cities. London message tubes are not electric Mail Rail. Fast station transit is not literal instantaneous door-to-door delivery. Human sorting and last-mile delivery remained. Modern building pneumatic systems still exist.

## Review and evidence

Fresh project tests cover every native frame, revision01 byte/timeline invariants, all dimensional scene families, real depth response, face-normal lighting/sorting and interior pipe faces. The browser pipeline rechecks all frames, 144 captures, 48 pixel-seeks, live player, board images, mobile layout, SFX controls and full real-time narration-clock playback. Current completed results are recorded in `deliveries/pneumatic-mail/depth-revision-02-status.json`; historical flat-preview evidence is **not** substituted for a fresh revision02 pass.

Earlier sources/status are preserved under project `review/revision-01/` and delivery `live-preview-status-revision-01.json`. [Revision01 notes](revision-01-notes.md) are historical.

**No encoded video export has been authorized or started for this project.** Review the new depth treatment first. The completed Great Smog MP4 is a different project and remains untouched.

## Revision02 checks — completed

- **14 project tests passed**, including all 3,181 native frames, exact revision01 VO/script/timeline/SFX invariants, 23 scene families, XYZ depth response, face lighting/sorting, hollow pipe interiors and support-plane ordering.
- Maximum **496 shapes per frame**, within the unchanged 500-shape contract. No validation budgets were relaxed.
- Fresh browser inspection: **3,181 frames, zero warnings/failures, 144 captures and 48 deterministic pixel-seeks**.
- All 48 player shot-seeks, 48 board images, actual VO decode, play/pause/restart, player-rate guard, mobile layout and SFX toggle/mute/output checks passed.
- Full **106.242-second real-time playback** reached normal end, visited all **48 shots / 28 effect windows**, and had **zero sampled audio-clock mapping error**. 3,169 scene draws were observed; this is not a claim that every browser/device displays every frame. No browser errors.
- Default PCM audio sum remains unchanged: peak **0.601413**, zero clipped samples.
- `npm run check` passed (110 root Node tests, Python tests, pinned source/asset/research verification). Native project tests are additional.

Active binding: `ff88b5164ac02a453bb5e970c6bd176135f0191237737febeee19c68a9697f6c`.

A manual look at representative runtime captures (postal loading/sorting, machinery, moving carrier, city strata and raised network) was used to correct framing, worker scale, annotation contrast and large-support-plane ordering. This is assistant visual inspection, not human acceptance or a listening approval.
