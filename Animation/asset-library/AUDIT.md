# Branch-by-branch 3D asset audit

Audited the repository's 19 branch refs (16 arena branches, main, demo/asset-library-40s and asset-library/3d-foundation) and recursively enumerated their file trees. Findings below distinguish branches with substantial 3D source from branches primarily containing editorial/media/narration materials. Project names are grouped by the actual branch tree; a branch with a project folder is not automatically evidence that every file is reusable.

## Main

**3D sources:** Alexandria; Black Box Journey; Black Box Locations/Rebuilt; Black Box; Bulbous Bow; Carrington Event; Character Style Test; Lake Nyos; Molasses Flood/Rebuilt; Pigeon Missile.

**Reusable candidates**
- Black Box Journey: analytic shared geographic field, continuous indexed terrain, biome coloring, deterministic regional vegetation, road/bridge network, ocean/river shader, atmospheric layers, camera rig, direction curves and animation.
- Bulbous Bow: ship/ocean/atmosphere and wave/environment systems.
- Alexandria: architectural set dressing, relief/material treatment, art direction and timeline/film integration.
- Character Style Test and other story projects: visual style/character construction references; promote only generic rig/geometry after dependency review.

**Highest-value reusable system:** Black Box Journey's field/terrain/vegetation/infrastructure/water stack. It shares one analytic field across terrain, roads, water, roots, and clearance logic, avoiding disconnected outdoor floors.

## arena/b8bd765c-books

Contains the same broad project family as main (13 project folders, approximately 1,160 files). This is a near-main snapshot, not an independent asset family. Useful for historical comparison and regression provenance; do not duplicate identical assets.

## arena/cd67ca60-books

**3D source:** Beringia Crossing (one large project family).

**Reusable candidates:** modular prehistoric boat, glacial ice walls/sheets, frozen ground/ridges, snow and dust systems, coastal/fjord/ice-corridor/tundra/kelp environments, mammoth-plains/prehistoric-forest modules, footprints, volumetric cartoon actor and analytic motion/IK.

**Extraction caution:** source imports a project-local `engine/geometry.js`, timeline and actor state. Boat and actor are geometry-rich but require adapter/dependency extraction; ice scene is a full composition with hard-coded shot/story timing and is not a generic prefab yet.

## arena/ee0ab61f-books

**3D source:** Aral Sea plus Beringia and core projects (13 project folders, ~2,509 files).

**Reusable candidates:** dam/spillway with 1,600 instanced riprap stones, gate/handwheel mechanics, connected irrigation canals and branches, canal flow particles, water/flow/dust helpers, village/harbour/boat, basin, orbit, and the shared cartoon actor/IK rig.

**Extraction caution:** dam and irrigation builders use local engine geometry helpers, narrative segment timing and local coordinate assumptions. Separate static geometry construction from story-state update before promotion.

## arena/f575cde5-books

Contains Aral Sea, Beringia and the core project family (13 project folders, ~947 files). This is a related snapshot/variant of the above work. Treat as provenance and revision evidence; compare exact blobs before copying to avoid duplicate or older variants.

## arena/ff207b7a-books

**3D source:** Railroad Studio production modules under `editing/railroad-studio/production/`: characters, scenery, world, art, opening, timeline, app.

**Reusable candidates:** railroad-specific characters, scenery/world construction, scene layout and prop motifs. Keep railroad composition as a source example until modules are separated from its local art/timeline/app conventions.

## arena/07b9fb67-books

Primarily TV12 editorial/rendering pipeline, prompt/image assets and delivery material; no standalone JavaScript 3D production modules found in the tree. Low 3D library priority; preserve prompt and rendering learnings separately from geometry assets.

## arena/9b3286e3-books

Primarily the same TV12/editing/media family as 07b9fb67; no standalone JavaScript 3D production modules surfaced in the tree. Treat as historical editorial snapshot.

## arena/21f45312-books

Contains the expanded Aral Sea/Beringia/core project family (13 project folders, ~1,154 files). Valuable as a historical integration snapshot; compare against ee0ab61f/f575cde5 before choosing the canonical implementation.

## arena/635bbdb1-books

Contains core Black Box Journey assets plus a wider set of behavioral-science productions (absence variants, Quiet Power, Zeigarnik variants). High value for character/prop/style references and motion/storytelling patterns; the branch tree did not reveal a single obvious shared generic 3D package. Do not promote entire project scenes as reusable assets.

## arena/658d17f1-books

Contains Aral Sea/Beringia and core projects (13 project folders, ~971 files). Historical snapshot; useful for cross-checking actor, water, boat and environment revisions.

## arena/735abf51-books

Primarily Hindi voiceover/audio, scripts and media; no standalone JS 3D modules found. Audio/narration assets are outside this 3D library scope.

## arena/5196ed23-books

Primarily TV12 prompt manifests, scene concepts, image prompt text and transcripts; no standalone JS 3D modules found. Prompt craft may inform later art briefs but is not a geometry asset.

## arena/6361edd8-books

**3D source:** carrier launch, contrails, bleed-hole, blood falls, jet thrust, jacquard loom, plus core projects (20 project folders, ~1,489 files).

**Reusable candidates:** carrier hull/deck geometry (flat and ski-jump variants), generic unarmed naval fighter, generic airliner with engines/fans/winglets, aircraft interior/cabin/airflow props, industrial loom/jet thrust props, landscape/airport/sea/vegetation systems.

**Extraction caution:** carrier/fighter source has local geometry helpers and aircraft-specific dimensions; contrails aircraft imports a geometry helper from another project. Preserve the generic unarmed design intent and strip all cross-project import coupling.

## arena/927251ad-books

Large TV7–TV11 editorial/visual-production archive (~1,513 files) with image sets, scripts, prompts, branding, audio and delivery. No Animation/projects tree was identified in the recursive path audit. Useful for visual references and production history, not currently a 3D code source.

## arena/941392c8-books

Contains Aral Sea/Beringia/core projects and Planet World (14 project folders, ~1,175 files). **Reusable candidate:** planet-scale world/orbit/earth presentation and map/texture provenance. Earth/map assets have explicit credits/provenance and must be reviewed before reuse.

## arena/38062073-books

Contains a technical-book audit and Three.js demo under `editing/three-demo/` plus editorial/media archives (~1,261 files). The Three.js demo is a potential render/performance/test harness reference; it is not itself a reusable model library. Technical book source content is out of scope.

## Cross-branch prioritization

| Priority | Asset family | Canonical source candidate | Why |
|---|---|---|---|
| P0 | Terrain/field | main / Black Box Journey | Deterministic analytic field shared by terrain and systems |
| P0 | Water/river/ocean | main / Black Box Journey | Coherent sea/river shader and field integration |
| P0 | Vegetation | main / Black Box Journey | Seeded multi-species population and instancing |
| P1 | Roads/bridges/infrastructure | main / Black Box Journey | Shared route geometry, sampled ribbons, bridge and traffic |
| P1 | Characters/IK | arena/cd67ca60 or ee0ab61f | Repeated volumetric actor design with two-bone IK |
| P1 | Boats/harbours | Beringia + Aral Sea | Several distinct vessel/environment contexts |
| P1 | Aircraft/carrier | arena/6361edd8 | Highly detailed, reusable aircraft and carrier meshes |
| P2 | Dam/canals/industrial props | arena/ee0ab61f | Mechanisms and instanced detail |
| P2 | Railroad scenery | arena/ff207b7a | Useful themed environment/character kit |
| P2 | Planet/orbit | arena/941392c8 | Earth-scale scene, texture provenance required |
| P3 | Art direction/prompt archives | 07b9, 5196, 9272, 3806 | Supporting references, not reusable geometry |

## Important limitation

This audit is a structural and representative-source audit, not a claim that every source file on every branch has been individually executed. Branch trees were enumerated; representative high-value source modules were inspected. Exact blob/revision comparisons are required before selecting canonical variants where multiple snapshots contain the same project family.


## Executable extractions added to this library branch

The first follow-up extraction pass promotes four generic systems from the Black Box Journey family:

- **Terrain field + mesh:** analytic height/normal/biome adapter and connected indexed mesh builder.
- **Vegetation placement:** deterministic seeded population planner with biome density, per-species elevation filters, and caller-supplied exclusion callback.
- **Vegetation instances:** Three.js InstancedMesh batching over caller-provided species geometry/materials, ground-height callback and per-asset origin offset.
- **Water surfaces:** configurable animated ocean shader and arbitrary XZ-centreline river ribbon.

The original forest source contains seven named species and a large regional population (14,821 trees in the documented reviewed build), but its placement also depends on story camera travel, focus lines, named sites, road distance, terrain functions and a local choreography module. The generic placement planner intentionally does **not** hard-code those production exclusions or tree meshes. The caller now supplies biome sampling and exclusions; this makes the same placement engine usable for a new forest, orchard, jungle or park.

The original water shader encoded a project-specific coast function and river path. The extracted ocean instead accepts dimensions, wave height, palette, depth tint and underwater state; the river accepts a caller-owned centreline. Neither silently imports the Black Box Journey field.

A combined integration example is available at `examples/landscape-preview.js`. Pure Node tests are exposed through `node --test asset-library/test.mjs` from the `Animation/` directory. Browser shader compilation and a rendered visual review remain a separate QA gate.


## Third extraction pass: roads, routes and bridges

The Black Box Journey infrastructure source combines reusable road ribbon geometry and a bridge with project-specific node coordinates, roadside signs, landmark buildings, vehicle models, and a local helper bundle. The library now contains `infrastructure/routes.js` with caller-owned XZ route points and terrain-height callbacks, generic ribbon and road builders, a configurable bridge span, route-following updates, and a pure point-to-polyline distance helper. Story landmarks and truck geometry remain in the source production and are intentionally not copied.

The current extracted set is now suitable for composing a basic landscape: shared terrain field + terrain mesh + vegetation population/instances + ocean/river + roads/bridge/routes. The library still requires browser shader compilation and a visual review in a real consuming scene before production approval.


## Fourth extraction pass: character construction and inverse kinematics

The Aral Sea and Beringia branches contain the same actor implementation (same source blob), not two independent character systems. It is a useful, well-developed style reference: large rounded pale head, compact torso, clustered hair, thin dark limbs, rounded extremities, facial marks, direct action posing, and analytic two-bone IK. It also depends on a project-local geometry toolkit, project math module, seat dimensions, actor motion routes and story-specific action states.

The library now includes a new generic `characters/cartoon-humanoid.js` rig and pure `characters/ik.js` solver. The rig exposes configurable skin/clothing/hair palette, hair/hat/glasses options, direct local-space hand/foot targets, head pose, blink and simple expressions. It does not import either production's actor state, timeline, seat constants or geometry helper. The implementation follows the dimensional-cartoon contract in `Animation/STYLE_GUIDE.md`; it does not attempt to reproduce a particular character likeness.

Pure IK tests cover reachable targets, over-reach clamping and coincident root/target stability. Browser review is still needed for silhouette, costume/accessory proportions, pose quality and rendering under the intended lighting.


## Extraction pass: reusable vehicle and environment kit

The first-pass generic modules are now present under `Animation/asset-library/`:

- **Aircraft:** generic twin-engine airliner and generic unarmed naval-fighter builder. The contrails source's cross-project Carrington geometry import is not carried over.
- **Carrier:** parametric hull and continuous flight deck with flat or ski-jump profile; launch catapult timing and shot choreography remain project-specific.
- **Watercraft:** wooden hull, deck/cockpit, mast, optional sail and oars; no Beringia engine imports.
- **Glacial environment:** banded cliff walls, deterministic pressure ridges and melt pools. Snow simulation, actors and timeline state remain outside the prefab.
- **Dam:** configurable spillway bays, gates, chutes and seeded instanced riprap. Aral Sea actors, flow particle choreography and timeline logic remain outside.
- **Railway platform:** generic rails, sleepers, platform, canopy supports and benches. Railroad Studio branded signs, canvas textures and production app dependencies remain excluded.

These are **generic first-pass geometry extractions**, not pixel-identical replacements of their source productions. They are catalogued as extracted and have Node smoke coverage for construction/disposal. Browser visual review, silhouette/scale comparison, material tuning and edge-case validation are still required before production adoption.

## Remaining high-value work

- Extract the seven source vegetation species as optional reusable geometry presets and improve road/bridge adapters.
- Extract the Aral Sea irrigation/canal network and handwheel/gate mechanisms without timeline coupling.
- Review atmosphere/sky/fog, camera rigs, choreography helpers and planet/orbit modules; preserve texture/map provenance.
- Build a browser preview gallery with per-asset dimensions, controls, lighting and screenshot regression.


## Extraction pass: vegetation, irrigation and atmosphere

- **Vegetation species:** all seven audited source types (Scots pine, mountain fir, broadleaf oak, silver birch, coastal acacia, young sapling and weathered snag) now have normalized-height low-poly prefab builders. The existing seeded placement system remains caller-driven and story-camera exclusions are not copied.
- **Canals and gate mechanism:** generic connected canal ribbons, channel beds/water surfaces and a standalone gate handwheel are extracted. The original canal's crops, tanks, terrain, flow particles, actor and timeline references remain production-specific.
- **Atmosphere:** procedural sky gradient, sunlight, cloud noise, lights and underwater fog blend are extracted with a camera-centered update contract.

These modules have smoke tests for construction and disposal. Shader compilation, close-up visual inspection, instancing performance and consuming-project integration still require browser validation.


## Extraction pass: planet, camera and coastal prefab families

- **Planet rendering:** extracted a reusable globe shell with caller-owned surface/relief/cloud maps, optional cloud shell and Fresnel atmosphere; added explicit latitude/longitude conversion helpers. Extracted the seeded spherical starfield. The original atlas textures are not copied into the library: source provenance records Natural Earth 1:50m public-domain coastline/lake data and original procedural biome/relief/cloud illustration, not satellite imagery or measured elevation. A consuming project must preserve the source credits and hashes if it uses those generated files.
- **Camera math:** extracted shape-preserving scalar/vector keyframe sampling, point-to-segment distance, orbit position and perspective sphere-framing distance. Shot-specific orientation smoothing, Black Box Journey sites, focus schedule and recorder silhouette bounds remain project-specific.
- **Coastal architecture:** extracted parameterized low-poly house, timber pier and utility car prefabs from the coastal/island production patterns. These remove fixed island coordinates, gameplay collision, terrain sampling and night/story interactions.
- **Status reconciliation:** the regional forest, road/bridge, and ocean/river catalog families are now marked extracted because their generic placement, instancing/species, route/bridge and water primitives exist in dedicated modules. Full Aral Sea dam/irrigation production scenes remain catalogued because only their reusable geometry subsets are extracted.

Smoke tests now cover globe coordinate round-trips, deterministic stars, camera math and coastal prefab construction/disposal. Texture loading, shader compilation, visual fidelity, and full scene/gameplay systems remain separate QA or extraction tasks.


## Extraction pass: forest streaming and wildlife

- **Forest streaming:** generic square-cell partitioning and distance-based visible-cell selection now handles positive and negative world coordinates without carrying over the source coast's terrain or gameplay rules.
- **Wildlife:** standalone stylized bird and dolphin prefabs now expose caller-owned placement and deterministic phase-driven updates. Island-specific orbital paths, perches, species IDs and narrative timing are intentionally excluded.
- **Coastal construction:** a parameterized coastal house, timber pier and utility car kit have been added from the planet-world coast/town asset family.

The smoke suite now covers these new prefabs, vegetation cell assignment and visibility. The remaining planet-world branch contains substantial game/application systems (quest progression, inventory, missions, UI, island-specific story markers, navigation and settlement layout); these are not reusable 3D assets and are deliberately not copied into this library.


## Extraction pass: settlement buildings, landmarks and utility vehicles

- **Buildings:** extracted the source's ten house-design concepts into a caller-owned parametric shell, plus cottage, industrial, civic and warehouse profiles. Interiors, windows and porches are optional. The original production builder's fixed coordinates, exact collision footprints, text canvas labels, map search IDs and game interaction logic are excluded.
- **Landmarks:** extracted generic windmill, water tower, watchtower, solar array, shipping container and supply shelter props from themed biome-site patterns. No named island/site, terrain height sampler or gameplay objective is retained.
- **Utility vehicles:** extracted jeep and buggy prefabs with caller-controlled colors, scale and wheel spin; source-specific spawn positions, terrain checks, driving/collision/exit rules remain project-owned.

The library now catalogs these as independent assets and adds Node smoke tests for construction and disposal. These are reusable stylized first-pass geometry, not exact production-scene replicas; validate silhouettes, scale and material treatment in the browser before adopting them.


## Extraction pass: Beringia wildlife and reusable effects

- **Prehistoric fauna:** extracted five generic low-poly animal prefabs (mammoth, bison, horse, dire wolf, saber-tooth) and a kelp stalk bundle. Actor IDs, herd routes, terrain coordinates, timeline state and scene composition remain excluded.
- **Atmospheric particles:** extracted seeded dust/snow/bubble fields, arbitrary polyline flow particles and a simple campfire with absolute-time flicker. Beringia's scene-level storm strengths, shot visibility, actor choreography and global water registry are not copied.
- **Validation:** construction/update/disposal tests cover all fauna types, kelp, deterministic particle fields, path particles and campfire.

This covers the most reusable geometry and effects found in Beringia common.js and the scene family without promoting entire narrative environments (mammoth plains, footprints, glacial cave, ice corridor, tundra fog/night/dusk) as fixed-coordinate prefabs. Those scenes remain useful source compositions, not library APIs.


## Final catalog reconciliation: dam, irrigation and Earth atlas

- The remaining Aral Sea dam and irrigation catalog candidates were checked against the library: the reusable spillway/riprap subset is already `infrastructure/dam.js`; the connected canal ribbons and handwheel are already `infrastructure/canal.js`. Their catalog rows now point to those extracted IDs rather than implying the complete story scenes are reusable prefabs. New smoke tests cover multi-bay spillway water-level updates, canal branches and gate-wheel lifecycle.
- The planet-world globe, starfield and geographic coordinate helpers are already extracted. Added `planet/earth-textures.js` to load the separately hosted Carrington Earth maps with correct sRGB/linear colour-space treatment and cleanup on partial failure. The original images remain at their source project path; no large binaries were duplicated.
- Added `planet/EARTH_ASSETS.md` with dimensions, Natural Earth 1:50m public-domain coastline attribution, original-procedural-art clarification and the source provenance manifest. The maps are not satellite imagery or measured terrain.
- The historical Aral Sea character candidate is superseded by the extracted generic cartoon humanoid + IK modules. The Three.js demo branch is a benchmark/tooling reference rather than a 3D asset, so it stays catalogued as reference.

At this point the remaining non-extracted catalog rows are intentionally references, not missing reusable models. Full story scenes, app/game systems, original texture binaries and benchmark tooling are not copied into the reusable asset API. Automated checks and browser visual review still determine production readiness.


## Additional branch discovery: pre-existing 3D asset foundation

A full branch-tree scan found a second standalone reusable library at `arena/21f45312-books:Animation/3d-assets/`, which had not been represented in the first extraction passes. Its API and implementation were reviewed and preserved under `compat/legacy/` with the vendored Three.js path adjusted for the new location.

Newly captured unique families include the articulated researcher and tripod camera prop, cargo ship and lofted hull, anchor with pivoting flukes, three-lamp traffic signal, neighbourhood storefront, hero ice slab/crack detail, irregular pool, primitive builders, shader-grain and procedural sand materials, conservative static mesh batching and legacy sky/ocean. Existing overlap with the focused library is documented in `compat/legacy/ASSET_MAP.md`; new scenes should prefer the focused APIs while old project scenes can keep the compatibility imports.

The legacy pack has its own Node smoke tests and is included in the main asset-library test entry. It is additive and does not replace any of the focused modules.


## Additional branch extraction: maritime, heavy transport and electrical infrastructure

A scan of the Carrington Event branch found reusable production geometry not covered by the earlier branch families:

- **Merchant sailboat:** continuous station-built hull, deck and bulwarks, framed/billowed sails, masts, rigging, stern fittings and attached anchor. The new module removes the source scene's local placement and timeline.
- **Heavy-haul transport:** coupled purpose-built tractor and low-loader, multi-axle wheel assemblies, gooseneck/fifth-wheel connection, timber saddles, cargo, tie-downs and wheel/travel update hook. It no longer depends on the source route or camera progress schedule.
- **Substation hardware:** reusable insulator, three-phase switch bay, yard detail and bundled conductor assemblies. Source storm effects, grid simulation and fixed site coordinates remain excluded.

A small compatibility adapter reuses the existing legacy batching and math utilities while translating the source geometry helpers to caller-owned Three.js groups. Dedicated Node smoke tests cover the ship, transport coupling/update, insulator terminals, switch bays, yard and transmission detail.


## Additional branch extraction: orbital satellite and integrated bulbous-bow hull

- **Satellite:** extracted the Carrington GNSS spacecraft's generic service bus, twin gridded solar wings, dish and antenna mast into a standalone caller-positioned prefab with an articulated dish pivot. Orbit paths, receiver, GNSS signal simulation and narrative timing remain excluded.
- **Bulbous-bow cargo hull:** extracted the advanced continuous indexed hull, fair stem stations, integrated bulbous forefoot and bottom/upper/deck material groups. The original project’s container cargo, accommodation block, vessel naming, shot scale and film staging remain production-specific.

Both assets have focused Node smoke tests. The hull API exposes a miniature geometry mode for lower-cost previews and a no-bulb comparison mode for validation.


- **Electrical grid prefabs:** added a generic lattice transmission pylon with three exposed phase terminals and a utility transformer with HV/LV bushings plus optional cutaway core/windings. These complement the extracted insulators, switch bays, yard and bundled conductors without importing Carrington's full grid simulation or location layout.


## Additional branch extraction: Aral Sea workshop, wetland and fishing assets

- **Interior architecture:** extracted a room shell with real window openings, ceiling and wall framing, plus table, shelf and texture-backed framed map.
- **Mechanical props:** extracted six-spoke handwheel, pump/motor, gear and woven basket. These are not coupled to the lock or irrigation control logic.
- **Fishing craft:** extracted the small working/stranded fishing boat, continuous ring hull, cabin, mast, net, buoys, rudder and propeller as a caller-placed prefab.
- **Wetland life:** extracted deterministic reed clumps with wind sway and a fish prefab with a pivoted swimming tail. The source's full wetland terrain, water, dust and fixed cluster composition remain scene-level systems.

All new modules are covered by construction/animation smoke tests and catalogued with their source branch and commit.


- **Complete bulbous-bow cargo vessel:** extended the extracted integrated hull into a complete ship prefab with shaped deck, configurable container rows/columns, aft accommodation/bridge, rails, mast and stern propeller. The vessel name, camera staging and source film timeline are caller-owned.


## Additional branch extraction: railroad rolling stock

The railroad-studio branch includes a locomotive and two passenger-carriage designs in addition to the already extracted platform/track kit. Added standalone steam locomotive geometry (boiler, smokebox, cab, tender, coal, pilot, wheelsets, connecting rods and absolute-time smoke puffs) and standard/luxury passenger carriage prefabs. The scene's rival train route, station, canyon, animation timeline, actors and production camera are not included. Node tests cover construction, wheel/smoke updates and disposal.


## Additional branch extraction: Alexandria ancient architecture and harbor

The Alexandria branch contained a reusable ancient-world set family. Extracted standalone classical fluted columns and pediments, a compact six-column temple, a stylized monumental pharaonic bust, amphora vessels, date palms, a small ancient merchant sailboat and wind-deforming cloth banners. The original city/palace/lighthouse layout, specific historical narrative, actor cast, seabed wreck field, fixed shot composition and scene timeline remain excluded. All extracted props have construction/update/disposal smoke tests.


- **Underwater ecology:** extracted deterministic branching coral colonies and gently animated seagrass clusters from Alexandria's seabed geometry. These complement the existing fish, kelp, dolphin, bubbles and underwater water-surface assets; the original archaeological seabed scene remains project-specific.


- **Coastal and airport props:** extracted a generic search-and-rescue launch from the coastal site and a striped traffic cone from the airport scene. The existing coastal pier and runway remain scene compositions, not bundled world layouts.


## Additional branch extraction: glacial interiors and track evidence

- **Glacial cave:** extracted a modular ice chamber with side walls, ceiling shell, deterministic icicles, floor patches, optional meltwater pool and a small controllable glow. Narrative actors, skull/prop placement and story fire are not included.
- **Ice barriers:** extracted a layered glacier face with side cliffs and deterministic pressure ridges. The source's fixed route/corridor and weather state are excluded.
- **Footprints:** extracted caller-placed alternating human/megafauna impression trails without the original White Sands terrain, actors, lake or dawn timeline.


- **Railway structures:** added a caller-spanned through-truss bridge with sleeper/rail deck and a gantry crane with moving trolley and hoist. These are geometry subsets from the railroad-studio construction sequence; its canyon, fixed track layout and shot state are excluded.


- **Space effects:** extracted a procedural sun with surface noise/corona loops/flare control, analytic dipole magnetosphere field lines with solar-wind deformation, and additive aurora shader curtains. These are caller-scaled effects; the Carrington geographic frame, satellite orbits, GNSS receiver and narrative solar-event timing are excluded.


## Additional branch extraction: outlined graphic character rig

The quiet-power branch contains a second distinct 3D character style: flat unlit color, inked silhouette shells, articulated limbs, expressive face and a shared phone prop. Preserved it as an alternate rig with a neutral default pose adapter and three style variants. This is intentionally separate from the dimensional-cartoon humanoid; shared palette materials remain cached, while per-figure geometry can be disposed independently.


## Additional branch extraction: industrial storage tank

The Molasses Flood branch includes a segmented cylindrical steel tank whose shell panels are individually hinged. Extracted a generic tank builder with closed curved steel panels, riveted seams, a roof group and caller-controlled collapse progress/roof drop. The source's molasses labels, leak stains, episode timing and exact collapse choreography are excluded.


- **Office and domestic dressing:** extracted reusable mug, book stack, wall clock, framed artwork, potted flower and layered rug props from the quiet-power 3D locations. The seven named room layouts and their fixed character sightlines remain source scene composition.


## Additional branch extraction: Aral Sea ground station, laboratory, agriculture and market

The Aral Sea branch's extended insert library exposed several more independent prop families:

- **Ground station:** two steerable dish antennas, control hut, solar array and support mast.
- **Laboratory:** compound microscope, sample jars, test-tube rack and specimen trays.
- **Salt works:** individual evaporation pans and repeated pan fields with berms and crystal crust.
- **Agriculture:** cotton plant and seeded cotton-field rows with irrigation furrows.
- **Market:** timber fish-market stall with canopy, counter, crates, catch and hanging net.
- **Shipwreck:** broken hull keel/ribs, displaced planks, anchor and chain.

The original inserts' actors, geography, scene-specific terrain, source atlas and timeline are excluded. All modules have dedicated smoke tests.


- **Canal and delta assets:** extracted a standalone timber waterwheel with caller-controlled rotation and a branching dry-delta channel network with raised banks and deterministic salt crystals. The Aral Sea canal-tree set and its source pump/water/terrain layout remain outside the library.

## Additional reusable components from the Aral Sea insert set

A second component-level pass identified four additional independent modules beyond the previously extracted inserts:

- Canal lock chamber with four independently hinged gate leaves and control wheels.
- Industrial conveyor line/factory floor with animated rollers and overhead pipe rack.
- Furnished residential interior with kitchen, dining, curtains, lighting and storage.
- Wetland patch with seeded reed clusters, mudflat hummocks and shallow pools.

The fishing insert's boat and net concepts are already represented by the reusable fishing-boat and wetland modules. The river insert remains scene-coupled: its continuous river ribbon, canal branches, pumps, handwheels, bridges and banks overlap existing generic water, canal, machinery and route/bridge assets. The basin atlas and complete harbour/village/factory scene layouts remain production-owned.


## Follow-on branch and residual-source review (2026-12-10)

The `demo/asset-library-40s` branch is an integration tour built from existing library modules; its scene, timeline, render harness and delivery video are project artifacts, not new reusable model assets. The latest `main` commit titled “blood falls” adds only an MP4 delivery.

A second review of `arena/6361edd8-books` promoted three reusable families: a detailed cutaway turbofan with separately animated rotor stages from `jet-thrust/world/props.js`; textile workshop props and procedural surfaces from `jacquard-loom/world/props.js`, isolated with their helper modules; and a volumetric twin-stream contrail shader from `contrails/world/vapour.js`, paired with a depth-aware compositor. The pilot/cockpit scene, engine-lab storyboard, catapult launch-cycle scene, full Jacquard film set and story choreography remain excluded as coupled scenes or project-specific systems.

## Further component extraction from the Lake Nyos and pigeon studies

- A standalone articulated city pigeon was separated from the pigeon production set; missile, airfield, range and story flight choreography remain excluded.
- A configurable low-poly cow and seeded grazing herd were separated from the Lake Nyos scene; story collapse staging and geography remain excluded.
- A single circular dwelling prefab was extracted from the village layout; seeded village placement remains story-owned.
- A generic submerged degassing riser/manifold array with rising bubbles was extracted; bathymetry and narrative timing remain excluded.

The original projects' scene-level layouts, historical action choreography, camera-specific placements and narration remain outside the reusable library.


## Additional extraction: Jacquard card transport mechanism

A final component-level review of the Jacquard-loom branch identified a reusable mechanism not covered by the textile-workshop set-dressing module: the continuous punched-card chain that loops over a square reader prism. It is now exposed as `industry/jacquard-card-chain.js`, with caller-provided card materials, fractional card-step animation, configurable dimensions and explicit disposal. The existing textile-workshop module already covers bobbins, creels, skeins, winders, gears and procedural surfaces; the pin/hook/cord reader demonstration, loom-specific warp staging, full workshop set, digital-exhibit ribbons and film choreography remain coupled to the source production and are not duplicated.


## Additional extraction: Antarctic seabird prefab

The Blood Falls production's `skua` prop is a distinct seabird silhouette rather than a duplicate of the existing generic bird or city pigeon. Extracted a caller-positioned low-poly skua with paired wing pivots, absolute-time bob and explicit disposal. Antarctic cloud/snow staging, labels, palette-wide stage materials and narrative placements remain project-owned.


## Additional extraction: electromagnetic launch subassembly

A component-level pass over the carrier-launch study isolated its electromagnetic launch track from the surrounding carrier, fighter, electrical-flow explainer and film choreography. The library module provides configurable stator segments, a translating shuttle/launch bar, holdback, brake and optional flywheel props. The source explicitly frames its dimensions and behavior as illustrative; the extraction is not an engineering model or EMALS performance simulator.


## Additional extraction: remote research field-camp kit

A final prop pass over the Blood Falls scene separated its A-frame shelters, weather mast/anemometer, instrument tripod, supply crates and marker flags into a configurable field-camp kit. The scene's Antarctic valley, named crew, science dioramas, labels and camera placement remain excluded.

## Additional extraction: reusable perspective camera framing

The Black Box Journey camera rig includes careful projected-clearance and bounds fitting, but its recorder envelope, choreography imports and travel-orientation smoothing are production-specific. Extracted the generic part as `camera/framing.js`: it fits a perspective camera to a world-space `Box3` or point set while preserving the current viewing direction, and computes transformed world bounds for any `Object3D`. The production camera's fixed envelope, scene state, camera trace and shot choreography remain excluded.


## Residual component extraction pass (2026-12-10)

Promoted independent components from the remaining industrial, Jacquard, aircraft, railway, Beringia, carrier, dam, harbor and camera families. The reusable kit contains pipe manifolds, gate actuator, pump skid, Jacquard reader/heddle frame, aircraft cabin/cockpit/ground-service kit, railway signal/trackside kit, tundra/ice/kelp props, carrier deck fittings, dam inspection access, harbor equipment and camera controllers. Added separate pure utility modules for vehicle articulation, machine sequencing, weather response and water-flow adapters. Existing pumps/gears/handwheels, conveyor line, canals, card chain, carrier hull, railway platform/structures, generic water and glacial assets were retained rather than duplicated. Whole production scenes, branded/story-specific layouts, camera traces and narration remain excluded. Browser visual QA and integration tests remain a release gate.


## Character and industrial linkage extraction follow-up (2026-12-10)

Reviewed the Beringia actor-motion source and Aral Sea machinery source. Added generic route/gait/pose/blink math and gear/crank-slider/four-bar/conveyor kinematics. Named character definitions, project routes, fixed action schedules, prop staging and story timing remain excluded. Alexandria's harbor is already represented by the reusable harbor kit plus ancient architecture and fish-market/ship assets; a second Alexandria-branded quay scene would duplicate existing library scope, so it was not added as a separate asset.


## Final residual-source pass (2026-12-10)

Two distinct reusable systems were still absent from the library after the previous extraction pass:

- **Volumetric plume:** extracted the contrails branch's ray-marched participating-medium shader as `effects/volumetric-plume.js`. Bounds, density, flow speed, detail scale, colors and sampling steps are configurable; opaque-depth occlusion is optional and supplied by the host. The source compositor and aircraft scene remain project-owned.
- **Sea-state response:** extracted absolute-time vessel heave/pitch/roll and the dimensionless hull/bulb wave-interference comparison as `environment/sea-state.js`. The model is explicitly qualitative, not CFD or a resistance predictor; ship dimensions, wave surfaces and film timing remain outside the helper.

The remaining source families inspected in this pass either duplicate existing modules (generic ship hull, camera framing/follow, particle/dust systems, Jacquard card/reader props, and airport/railway dressing) or are story-specific layouts and choreography. The library now catalogs 101 executable extractions and 4 reference-only records. This is a source-tree completion pass, not browser visual QA or external-license clearance.

## Cross-branch final source sweep (2026-12-10)

The final sweep included the broader Planet World, Carrington Event, Lake Nyos, Pigeon Missile, Jet Thrust, VOC Shares, Molasses Flood, Blood Falls and Bleed Hole source families in addition to the previously audited branches.

New independent reusable modules:
- **Service buildings:** nine public/commercial archetypes extracted from Planet World building generation. They use caller dimensions/materials and generic interiors; island IDs, business names, plot positions, colliders and gameplay systems remain excluded.
- **Horse cart:** generic horse/cart geometry with distance-based wheel rotation and procedural gait from Molasses Flood. No episode clock or action staging is retained.
- **Harbor surface and quay fittings:** time-driven ripple surface plus configurable mooring, rope, fender and ladder details from Carrington Event. Existing general harbor props remain complementary.
- **Dense gas cloud:** seeded low-lying particles that follow caller terrain height from Lake Nyos. Named geography, hazard-specific behavior and fixed story timings remain excluded.
- **Runway:** configurable pavement, centreline/threshold markings and edge lights from Pigeon Missile. Airfield layout, hangars, bird/missile staging and terrain remain excluded.

Other inspected source families were not copied because their reusable elements already exist in the library or their code is inseparable from production/gameplay: Jet Thrust airliner/turbofan overlaps vehicles/aircraft.js and vehicles/turbofan.js; Carrington magnetosphere/satellite/substation/heavy-haul overlaps space/solar-effects.js, space/satellite.js, infrastructure/substation.js and vehicles/heavy-haul.js; VOC crates/barrels/people/ship overlap existing prop, character and maritime modules; Blood Falls cloud/skua/field camp overlap current environment/nature/props assets; Bleed Hole airliner/cabin overlaps current aircraft/interior modules; Planet World docks, homes, boats, wildlife and utility vehicles overlap coastal, architecture, maritime, wildlife and vehicle kits. Story-specific stages, camera paths, named maps, quest logic and production timelines remain excluded.

This pass raises the catalog to 110 records: 106 extracted modules/entries and 4 reference-only records. It is a source-tree extraction pass, not browser visual QA, integration approval or external license clearance.

## Supplemental source-family closeout (2026-12-10)

A final pass added the remaining distinct, portable components from VOC Shares, Carrington Event and Lake Nyos:
- Trade ledger, coins, cargo crate and barrel are now independent props; named trade routes, ship scenes and actors remain excluded.
- A configurable smartphone prop includes signal/GNSS/data indicators; Carrington-specific map UI and location state remain excluded.
- An effervescent vessel prop has seeded bubbles and an optional cap-release animation; it does not encode Lake Nyos labels, CO2 hazard assumptions or production timecodes.
- A schematic bow-shock / solar-wind interaction complements the existing dipole magnetosphere and aurora module; it is explicitly not an MHD model.

The audited source families now have a reusable extraction or an explicit duplicate/story-coupled exclusion. This catalog remains a library of reusable modules, not a promise that every scene mesh or every game-system file is independently reusable.


## Final microphysics and instrument component pass (2026-12-10)

A close review of the Contrails microphysics and science-props sources identified two portable components not represented by the existing plume, contrail, laboratory or prop modules:

- **Water phase display:** extracted a seeded molecule/ice-lattice teaching visualization with caller-driven liquid, freezing, solid, sublimating, vapor and condensing states. It is a visual explainer, not a molecular-dynamics or thermodynamic simulation.
- **Scientific instruments:** extracted standalone analog thermometer and hygrometer props with caller-controlled readings. Source timecodes, scene lighting, educational narration and shot composition remain excluded.

The Aral room/table/shelf source is already represented by architecture/interiors.js; the pump, gear, handwheel and basket by props/machinery.js; the fishing net by vehicles/fishing-boat.js and architecture/market-stall.js; and the fish market by architecture/market-stall.js. Beringia fjord, cliff, frozen-earth, river-crossing and tundra-fog files are complete story-set compositions built from already extracted ice, water, wildlife, weather and terrain primitives, so they were not duplicated as new prefabs. The cockpit, engine-lab and Jacquard digital-exhibit sources are character/story or film-installation scenes, not independent assets.

The catalog now contains 116 records (112 extracted and 4 reference-only). This closes the remaining reusable component candidates found in the inspected branch trees; it does not mean every story scene or gameplay system has been copied. Browser shader/visual QA and external license clearance remain separate release gates.


## Ship-research facility extraction (2026-12-10)

The Bulbous Bow research-campus review identified two distinct reusable assemblies not represented by existing harbor fittings, canal lock, railway crane or factory-line modules:
- **Dry dock:** dimensioned excavation, retaining walls, hinged gate, access ladders, fenders and mooring bollards; source site position, labels, terminal cargo and bespoke camera staging excluded.
- **Naval tow tank:** water basin, paired guide rails and traversing carriage; building shell, screens, test model, campus paths and narrative camera excluded.

The source gantry crane is covered by the generic railway crane; wave-interference math is already in environment/sea-state.js; hull and container ship are separate existing assets. Catalog now contains 118 records (114 extracted, 4 reference-only). Browser visual QA and license clearance remain release gates.


## All-branch closure pass (2026-12-10)

A second complete tree inventory covered all 19 refs, including the asset-library branch and the demo branch, while explicitly excluding the Da Vinci Code request. The unique remaining portable 3D components found in Planet World were:
- **Motorboat:** compact cabin launch with tapered hull, glazing, gunwales and propeller; extracted as vehicles/motorboat.js. Mooring coordinates, checkpoint state and sailing/navigation rules remain project-specific.
- **Field waystation:** four generic landmark families (tower, shelter, cairn, observatory) with approach furniture; extracted as architecture/waystation.js. Map placement, terrain sampling, waypoint labels and visibility streaming remain project-specific.

The all-branch overlap check confirmed that the other newly surfaced families are already represented: Quiet Power's outlined figure and office dressing; carrier electromagnetic catapult; Contrails' airliner, contrail/plume and phase-change components; Jacquard loom/textile props and mechanisms; Jet Thrust turbofan; Planet World buildings, settlement landmarks, jeep/buggy, birds, coast/harbour and seeded vegetation; plus VOC trade props and the previously catalogued Aral/Beringia/Blood Falls/Molasses/Lake Nyos/Black Box assets. Absence and Zeigarnik branches contain primarily 2D/editorial or story-specific compositions, not additional standalone reusable 3D prefabs after the graphic-figure extraction.

This closes the remaining portable 3D-prefab candidates found in the 19-ref inventory. Story scenes, game progression, mission logic, authored location maps, animation schedules, VO, camera blocking and production renders remain outside the asset library. Browser visual QA, full Node test execution, consuming-scene integration and license clearance remain outstanding.


## Supplemental closure — Railroad Studio (2026-12-10)

A focused review of `arena/ff207b7a-books` confirmed reusable western/desert and railway components not fully represented by the earlier generic kits:

- Sandstone mesa profiles with weathered sides, talus scatter and saguaro cactus geometry were extracted to `environment/arid-landforms.js`.
- Straight modular railway track with regular sleepers, paired rail sections, ballast and optional overhead wire equipment was extracted to `infrastructure/railway-track.js`.
- Existing `vehicles/steam-train.js`, `architecture/railroad-kit.js`, and `architecture/railway-structures.js` already cover locomotive/carriages, platform, truss bridge and gantry crane. The source railway signal/trackside motifs are represented by the residual reusable kit.
- Railroad Studio's full station, competing routes, named characters, bridge-build story state, bespoke caliper/newspaper props and shot choreography remain scene-specific; no complete scene or timeline is imported.

The repository tree contains **19 refs** at this audit point: 16 arena branches, main, the asset-library demo branch and the asset-library work branch. The Da Vinci Code exclusion is honored; no such project material was searched for or extracted. Other branches previously identified as editorial/media-only remain out of geometry scope. This is a source-coverage audit, not a claim that every production module has passed runtime visual validation.
