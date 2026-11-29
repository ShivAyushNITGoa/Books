# Carrington → pneumatic mail: architectural analysis and R03 implementation

## Source and scope

The requested `arena/f575cde5-books` branch was fetched without changing the current working branch. `git pull --ff-only origin arena/f575cde5-books` returned **Already up to date**: its fetched head is `653206fdd3e351fd42a7bbf4c3fe1ea4567dd848`, already an ancestor of this session. The reference is `Animation/projects/carrington-event/`, not the pneumatic project under the separate `Animations/` toolkit. Reference source hashes are recorded in `carrington-analysis-r3.json`.

I studied Carrington's renderer, shot and camera direction, geometry helpers, actor and motion rigs, architectural construction, world composition, improvement history and production tests. I also read the Dario character/camera analysis required by `Animation/AGENTS.md`. That analysis is a prior frame-complete reference review, not a claim that I newly watched all of that reference film. No frozen reference files were changed, and Carrington's delivered movie was not re-rendered.

## 1. Why Carrington reads as dimensional

### Real depth, not many flat polygons

Carrington's `film.js` uses Three.js and a perspective lens. Meshes have world-space positions, lights, surface normals and a WebGL depth buffer. Its antialiased rendering, ACES tone mapping, sRGB output and warm/cool lighting are complementary; the larger improvement is that overlapping objects are resolved by real geometry.

R02 pneumatic mail did have XYZ geometry, surface shading and parallax, but projected the geometry orthographically into Canvas paths. The painter's algorithm needed explicit floor/cabinet ordering exceptions. More faces alone would not provide perspective, proper room interiors or character profiles.

**Applied:** R03 renders actual meshes with `WebGLRenderer` and a 48° `PerspectiveCamera`. Standard materials distinguish matte paper/plaster from metal bands. A hemisphere light, warm key and cool fill illuminate the geometry. Cached static shadow maps and small support shadows ground objects. Animated rigs receive lighting but do not cast into the cached map, avoiding frozen hand/prop shadows. The WebGL picture is copied to the existing output canvas, then a smaller editorial header/footer is drawn. This retains existing audio/capture tools without pretending the old path renderer became a 3D renderer.

### Characters are small rigs, not decorated cards

Carrington's `cast/actor.js` and `cast/motion.js` separate root motion, body volumes, head/face and limb targets. The reference's rounded pale head, compact torso, clustered hair and tubular limbs produce a consistent silhouette from changing camera bearings. Its task contacts and distance-derived gait matter more than adding fingers or facial realism.

**Applied:** `PostalClerk` has a round head, hair clusters, cap, attached nose/eyes/mouth, bean torso, tubular limbs and supported shoes. Two-bone analytical IK targets each hand. The physical held envelope is positioned relative to the same task target; the tool follows the mechanic's wrist. Head motion and blinking are absolute-time functions. The clerks stand at the bench rather than playing a fake walking cycle in place. Cart wheel rotation and the simplified horse limb cycle depend on actual travel distance.

This is an economical original cartoon rig, not an exact recreation of Carrington's cast or a claim of physical simulation.

## 2. Worlds must remain spatially plausible

Carrington's `world/architecture.js` constructs room envelopes and openings. A wall should not disappear merely to rescue an unsafe camera. Furnished depth, connected mechanisms and supported props distinguish a usable world from a collection of scene icons.

**Applied:** postal and machinery rooms have a floor, opaque roof, four walls, real doorway/window apertures, wall trim and ceiling fixtures. Work tables have legs and physical tops. Sorting racks have recessed compartments and paper. Carrier benches have saddles, metal bands and inner surfaces. City sections permanently expose the underground gallery; this is an explicit sectional model, not a camera-dependent transparency trick.

The initial browser studies found a roof intersecting the map camera, a camera beyond the pipe-room front wall, and street architecture blocking the intended sightline. R03 changed the room dimensions/shot layout rather than hiding the offending architecture. New tests check room-envelope clearance and building-box occlusion toward the hero anchor.

### Equipment connections are contracts

Carrington repeatedly uses shared endpoint coordinates and geometric support checks. A visually plausible pipe that misses its destination is still wrong.

**Applied:** the small local station graph has exact-endpoint rounded routes. Each hollow carrier is smaller than its pipe's internal bore. The compressor uses an actual slider-crank relation: a 0.32 m crank, 1.35 m connecting rod and linear piston. The rod endpoint meets the slider rather than waving beside a disconnected housing. These dimensions are schematic design choices, not claimed measurements of historical machinery.

## 3. Camera direction is independent of object animation

Carrington's camera direction separately authors eye and attention targets, constrains interpolation and treats large scale transfers deliberately. The useful lesson is not 'orbit everything.' A camera can reveal the side of the clerk, move down toward a carrier, or read an overhead network while letting an action remain clear.

**Applied:** each pneumatic world has independent eye/aim endpoint pairs in metres, with actual height and bearing changes. A single absolute track spans connected shots. The pre-existing **35 tracks / 13 same-world joins** are retained; the camera does not restart its motion at each of the 48 editorial beats. Subject progression in connected shots also uses shared-track time. The travelling carrier adds a bounded subject-following eye/attention offset; new corner-frustum tests check the whole carrier, not merely a fixed scene anchor. Different environments retain intentional cuts; this is not a claimed unbroken 106-second camera take.

For this revision a bounded one-way interpolation is sufficient: `.3u + .7 smoothstep(u)`, with nonzero endpoint speed. I did **not** copy Carrington's planetary clearance solver or logarithmic planet-scale transfers into a metre-scale mail room. The old planar `cx/cy/zoom` keys remain for rollback tools only; `camera3d` and `cameraState` drive the active picture and the player displays the real eye/aim coordinates.

## 4. Performance and determinism are production features

Carrington caches materials/geometries and batches static meshes while leaving actors and moving props independently addressable. It evaluates animation from absolute time, with narration as the master clock.

**Applied:** `three-kit.js` shares basic geometry/materials and merges static opaque meshes by material. Dynamic rig ancestry prevents limbs, lids, wheels and moving carriers from being baked into static scenery. Worlds are cached and only the active world is attached to the scene. Every pose derives from the requested native frame, so arbitrary seeking does not accumulate motion. WebGL context loss produces a visible error rather than silently substituting the old flat picture.

The public project descriptor remains `canvas-2d` solely for compatibility with the existing output-canvas contract and byte-for-byte project lock. The active backend is explicitly reported as `three-webgl-perspective`. The player calls the project-local 3D adapter; it does not install `installCanvasAdapter`. `legacy-canvas-film.js` remains only as an archived fallback export for the earlier shape tests. Both facts are tested explicitly.

## 5. How validation differs from a nice screenshot

Carrington's strongest transferable lesson is to audit production contracts, not merely declare aesthetic success. R03 adds native tests for:

- Coverage of all 23 3D world families and 48 beats;
- Static batching and preservation of dynamic rigs;
- Camera continuity at all 13 connected joins;
- Opaque-room camera clearance;
- Safe hero-anchor frusta and exterior-building sightlines;
- Grounded feet, reachable hand targets and held-letter contact;
- Positive carrier-to-pipe clearance;
- Fixed connecting-rod length and piston endpoint contact;
- Exact station-link endpoints and deterministic arbitrary seeking;
- Byte-identical script, project descriptor, narration configuration and SFX plan.

Browser checks separately inspect all 3,181 frame poses, capture actual WebGL rasters at every shot start/midpoint/end, compare 48 seeked midpoint captures, and exercise the actual narration/SFX player. **An all-frame transform audit is not an all-frame raster inspection or an encoded-film check.** Headless software rendering is not evidence of performance on every viewer's GPU. Initial real-time tests sampled only 26 of 28 short SFX windows at the slow software renderer's visual tick rate; the Web Audio implementation already schedules future sources independently. R03 now records natural source completion separately from sampled window visits instead of conflating the two. Full-playback reports retain both counts. Neither tests nor stills certify intelligibility, word-level alignment, aesthetic approval or historical dimensional accuracy.

## 6. What stays locked / what was not copied

- Exact second supplied script: 34 spoken paragraphs, performance cues unspoken.
- Selected playful voice09, original-to-master retime applied once at 1.10×, player at 1×.
- 106.033125 s narration; 3,181 frames at 30 fps; 540 × 960 portrait.
- 48 beat boundaries; 28 relevant procedural SFX events; no music.
- Historical cautions: local rather than intercity networks; last-mile people still mattered; maps/equipment are schematic; city postal closures did not end modern building pneumatics.
- No Carrington voice, duration, landscape format, 24 fps, solar assets or delivery approvals were transferred.
- No new voice, speech model, ASR model, audio processing or external audio upload.
- R02 source, reports, captures and overview preserved for rollback.
- **No permission to export this pneumatic film has been supplied. Live review remains the next approval step.**

## Code map

| File | Responsibility |
|---|---|
| `three-kit.js` | Shared geometry/materials, labels, shells, routes, carriers, static batching |
| `postal-rig.js` | Rounded clerk, head/face, grounded legs and analytical task IK |
| `three-worlds.js` | 23 story-specific world builders and deterministic mechanism/prop poses |
| `three-preview.js` | Perspective renderer, eye/aim tracks, composite HUD, runtime inspection/capture |
| `three-direction.json` | Per-world and per-shot directional record |
| `three-scene.test.mjs` | New native 3D spatial/continuity/invariance gates |
| `review/revision-02/` | Preserved source and evidence from the prior 2.5D revision |

Final measured results and their source binding are recorded separately in `deliveries/pneumatic-mail/perspective-revision-03-status.json` once the browser checks finish. No prior R02 results should be represented as R03 evidence.
