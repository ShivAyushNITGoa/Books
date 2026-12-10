# Reusable 3D Asset Library

A staged, reusable Three.js asset library established after auditing all 19 repository refs (main + 16 arena branches + demo/asset-library-40s + asset-library/3d-foundation). It lives separately from film productions so reusable modules can evolve without changing locked deliverables.

## Library contents

- `catalog.json` — machine-readable asset index, provenance, dependencies, API and validation status.
- `AUDIT.md` — branch-by-branch findings and reuse priorities.
- `PROVENANCE.md` — licensing, attribution and extraction rules.
- `terrain/field.js` — deterministic elevation, coast, river and biome sampling.
- `terrain/mesh.js` — connected indexed terrain mesh with biome vertex colours.
- `terrain/delta.js` — branching dry-delta channel relief with raised banks and salt crystals.
- `vegetation/population.js` — seeded biome-aware species placement with caller exclusions.
- `vegetation/instances.js` — caller-supplied species geometry/material batching through Three.js InstancedMesh.
- `water/surfaces.js` — configurable animated ocean shader and continuous river ribbon.
- `infrastructure/routes.js` — route distance, road ribbons/markings, simple bridge geometry and route followers.
- `characters/ik.js` — pure analytic two-bone inverse kinematics.
- `characters/cartoon-humanoid.js` — configurable dimensional-cartoon humanoid rig with direct pose targets.
- `vehicles/turbofan.js` — detailed cutaway turbofan with independently animated fan, compressor and turbine stages.
- `vehicles/aircraft.js` — reusable generic airliner and unarmed naval-fighter builders.
- `vehicles/carrier.js` — parametric carrier hull and flat/ski-jump flight deck.
- `vehicles/boat.js` — wooden sailboat with optional sail and oars.
- `vehicles/motorboat.js` — compact cabin motor launch with configurable hull and propeller animation.
- `architecture/waystation.js` — tower, shelter, cairn and observatory landmark families with reusable approach furniture.
- `vegetation/species.js` — seven reusable low-poly tree species presets.
- `vegetation/chunks.js` — spatial forest chunking and visibility selection.
- `nature/wildlife.js` — stylized bird and dolphin prefabs.
- `nature/megafauna.js` — mammoth, bison, horse, dire wolf, saber-tooth and kelp.
- `nature/wetland.js` — caller-placed reed clusters and animated fish.
- `nature/pigeon.js` — articulated low-poly city pigeon with peck and wing-flap controls.
- `nature/cattle.js` — low-poly cow and seeded grazing herd.
- `nature/wetland-patch.js` — deterministic reed-bed patch with mudflat hummocks and shallow pools.
- `nature/coral.js` — branching coral colonies and animated seagrass.
- `nature/footprints.js` — procedural alternating human or megafauna tracks.
- `architecture/market-stall.js` — fish-market stall with canopy, catch and net.
- `vehicles/shipwreck.js` — broken hull skeleton, anchor and chain.
- `props/textile-workshop.js` — procedural textile surfaces, workshop tools, spools, creels, skeins, winders, furniture and clothing props.
- `props/machinery.js` — handwheel, pump, gear and woven basket.
- `props/traffic-cone.js` — striped road/airfield traffic cone.
- `props/office.js` — mug, books, clock, framed artwork, potted flower and rug.
- `props/laboratory.js` — microscope, sample jars, test-tube rack and specimen tray.
- `industry/factory-line.js` — modular conveyor line, roller animation and pipe-rack factory floor.
- `environment/contrail.js` and `environment/volume-compositor.js` — depth-aware volumetric aircraft contrails and their compositor.
- `effects/particles.js` — seeded dust/snow/bubbles, path particles and campfire.
- `effects/volumetric-plume.js` — configurable ray-marched smoke/plume volume with optional caller-supplied depth occlusion.
- `environment/sea-state.js` — absolute-time vessel heave/pitch/roll and qualitative wave-interference helpers.
- `environment/atmosphere.js` — procedural sky dome, lighting and underwater fog blend.
- `infrastructure/canal.js` — connected canal ribbons and reusable gate handwheel.
- `infrastructure/canal-lock.js` — chamber, miter gates and animated handwheel controls.
- `infrastructure/degassing-pipes.js` — submerged risers, surface manifolds and animated bubble streams.
- `environment/ice.js` — glacial cliff bands, pressure ridges and melt pools.
- `infrastructure/dam.js` — spillway bays, gates, chutes and deterministic instanced riprap.
- `architecture/railroad-kit.js` — modular railway platform, rails, sleepers, canopy and benches.
- `architecture/railway-structures.js` — through-truss railway bridge and gantry crane.
- `architecture/coastal-kit.js` — reusable coastal house, timber pier and low-poly car prefabs.
- `architecture/buildings.js` — parametric cottage, industrial, civic and warehouse shells plus ten design presets.
- `architecture/round-hut.js` — circular dwelling with conical roof, door and windows.
- `architecture/landmarks.js` — windmill, water tower, watchtower, solar array, shipping container and shelter.
- `architecture/interiors.js` — reusable room shell, work table, shelf and framed-map prop.
- `architecture/residential-interior.js` — furnished residential room, kitchen, curtains, lamps and shelves.
- `architecture/ancient.js` — classical temple/columns, pharaonic bust, amphora, date palm, ancient sailboat and wind-deformed cloth.
- `vehicles/utility.js` — jeep and buggy prefabs with wheel animation hooks.
- `vehicles/merchant-sailboat.js` — merchant sailboat hull, deck, framed sails and rigging.
- `vehicles/fishing-boat.js` — rusted or working fishing craft with cabin, rigging and net.
- `vehicles/rescue-boat.js` — search-and-rescue launch with cabin, rails and mast.
- `vehicles/steam-train.js` — steam locomotive with tender/smoke plus standard and luxury passenger carriages.
- `vehicles/heavy-haul.js` — coupled prime mover, multi-axle low-loader and cargo.
- `vehicles/bulbous-bow-hull.js` — continuous integrated bulbous-bow cargo hull geometry.
- `vehicles/bulbous-bow-cargo-ship.js` — full container vessel with deck, cargo stacks, bridge and stern propeller.
- `space/satellite.js` — GNSS-style satellite bus, solar panels and articulated antenna dish.
- `space/solar-effects.js` — procedural sun, analytic dipole magnetosphere and aurora curtains.
- `space/ground-station.js` — tracking dishes, control hut and solar panel array.
- `infrastructure/substation.js` — insulators, switch bays, substation yard details and bundled transmission conductors.
- `infrastructure/electrical-grid.js` — lattice transmission pylon and cutaway distribution transformer prefabs.
- `infrastructure/storage-tank.js` — riveted segmented steel tank with independently hinged panels and caller-controlled roof collapse.
- `infrastructure/waterwheel.js` — timber undershot waterwheel with animated paddles.
- `planet/globe.js` — caller-textured globe, cloud shell, Fresnel atmosphere and lat/lon conversion.
- `planet/earth-textures.js` — explicit-path loader for the documented procedural Earth maps; no image files are bundled.
- `planet/EARTH_ASSETS.md` — Earth atlas dimensions, Natural Earth attribution, procedural-art limits and source provenance.
- `infrastructure/ASSET_NOTES.md` — extraction boundary for spillway dam and irrigation canal subsets.
- `compat/legacy/` — preserved second 3D asset pack from `arena/21f45312-books`, including primitives, material/shader helpers, cargo ship, anchor, traffic signal, storefront, researcher, tripod camera, hero ice, pool and static batching.
- `planet/starfield.js` — deterministic spherical starfield.
- `camera/keyframes.js` — shape-preserving keyframe interpolation, point-segment distance, orbit position and camera framing helpers.
- `examples/landscape-preview.js` — integration example using terrain + vegetation + water.
- `test.mjs` — Node test entry point for pure procedural modules.


### Additional extracted families

- **Characters:** `characters/graphic-figure.js` preserves an alternate flat-shaded outlined 3D rig with three styles and a phone prop.
- **Wetland/agriculture:** `nature/cotton.js` provides cotton plants and deterministic fields; `nature/coral.js`, `nature/wetland.js`, `nature/megafauna.js` and `nature/footprints.js` cover reef, fish, reeds, prehistoric fauna and tracks.
- **Industrial/environmental:** `infrastructure/storage-tank.js`, `infrastructure/waterwheel.js`, `environment/evaporation-pans.js`, `environment/glacial-cave.js`, `environment/ice-sheets.js` and `terrain/delta.js` provide tanks, waterwheels, salt pans, cave/ice barriers and delta channels.
- **Science/interiors/market:** `props/laboratory.js`, `props/office.js` and `architecture/market-stall.js` provide laboratory instruments, domestic/office dressing and fish-market stalls.
- **Maritime/rail/space:** `vehicles/shipwreck.js`, `vehicles/rescue-boat.js`, `vehicles/fishing-boat.js`, `vehicles/merchant-sailboat.js`, `vehicles/steam-train.js`, `vehicles/heavy-haul.js`, `vehicles/bulbous-bow-hull.js`, `vehicles/bulbous-bow-cargo-ship.js`, `space/ground-station.js` and `space/solar-effects.js` add wrecks, rescue/fishing/merchant vessels, rolling stock, heavy transport, container ships, ground stations and solar effects.
- **Ancient/railway architecture:** `architecture/ancient.js`, `architecture/interiors.js`, `architecture/railway-structures.js` and `architecture/market-stall.js` add temples, classical columns, statues, amphorae, palms, room furniture, truss bridges, cranes and market structures.

## Runtime and import examples

The rendering modules target the repository's vendored Three.js r170 module at `Animation/engine/vendor/three.module.js`. From a project under `Animation/projects/<project>/`:

```js
import { createTerrainField } from '../../asset-library/terrain/field.js';
import { buildTerrain } from '../../asset-library/terrain/mesh.js';
import { planVegetation } from '../../asset-library/vegetation/population.js';
import { buildVegetationInstances } from '../../asset-library/vegetation/instances.js';
import { createOcean, createRiver } from '../../asset-library/water/surfaces.js';
import { createRoad, createBridge, createRouteFollower } from '../../asset-library/infrastructure/routes.js';
import { createCartoonCharacter } from '../../asset-library/characters/cartoon-humanoid.js';
import { createAirliner, createNavalFighter } from '../../asset-library/vehicles/aircraft.js';
import { createCarrier } from '../../asset-library/vehicles/carrier.js';
import { createWoodenBoat } from '../../asset-library/vehicles/boat.js';
import { createGlacialSet } from '../../asset-library/environment/ice.js';
import { createSpillwayDam } from '../../asset-library/infrastructure/dam.js';
import { createRailwayPlatform } from '../../asset-library/architecture/railroad-kit.js';
import { createTreeSpecies } from '../../asset-library/vegetation/species.js';
import { createAtmosphere } from '../../asset-library/environment/atmosphere.js';
import { createCanalNetwork, createGateHandwheel } from '../../asset-library/infrastructure/canal.js';
import { createGlobe, latLonToXYZ, xyzToLatLon } from '../../asset-library/planet/globe.js';
import { createStarfield } from '../../asset-library/planet/starfield.js';
import { loadEarthTextures } from '../../asset-library/planet/earth-textures.js';
// Legacy compatibility exports are available from asset-library/compat/legacy/index.js.
import { sampleKeys, fitSphereDistance, orbitPosition } from '../../asset-library/camera/keyframes.js';
import { createCoastalHouse, createTimberPier, createLowPolyCar } from '../../asset-library/architecture/coastal-kit.js';
import { chunkVegetation, visibleVegetationChunks } from '../../asset-library/vegetation/chunks.js';
import { createBird, createDolphin } from '../../asset-library/nature/wildlife.js';
import { createBuilding, BUILDING_DESIGNS } from '../../asset-library/architecture/buildings.js';
import { createAncientTemple, createClassicalColumn, createAmphora, createDatePalm } from '../../asset-library/architecture/ancient.js';
import { createLandmark } from '../../asset-library/architecture/landmarks.js';
import { createUtilityVehicle } from '../../asset-library/vehicles/utility.js';
import { merchantShip } from '../../asset-library/vehicles/merchant-sailboat.js';
import { makeHeavyHaul } from '../../asset-library/vehicles/heavy-haul.js';
import { createSatellite } from '../../asset-library/space/satellite.js';
import { hullGeometry as createBulbousHull } from '../../asset-library/vehicles/bulbous-bow-hull.js';
import { yardDetail, transmissionDetail } from '../../asset-library/infrastructure/substation.js';
import { createPowerPylon, createTransformer } from '../../asset-library/infrastructure/electrical-grid.js';
import { createMegafauna, createKelp } from '../../asset-library/nature/megafauna.js';
import { createReedCluster, createFish } from '../../asset-library/nature/wetland.js';
import { handwheel, pump, gear, basket } from '../../asset-library/props/machinery.js';
import { createParticleField, createPathParticles, createCampfire } from '../../asset-library/effects/particles.js';
```

Pure placement tests can be run from the `Animation/` directory:

```sh
node --test asset-library/test.mjs
```

The preview integration is exposed as `createLandscapePreview(scene, camera, options)`; it returns `update`, `dispose` and statistics. A host project supplies the renderer, camera and lights.

## Extraction status

**Executable generic modules:** all 101 catalog entries marked `extracted`, spanning terrain, vegetation, water, atmosphere, infrastructure, two character styles, wildlife, agriculture, ancient/coastal/industrial/railway architecture, maritime/rail/air/industrial vehicles, science/office props, planetary assets and procedural effects. See `catalog.json` for each module's API and validation notes.

**Remaining reference rows (not missing reusable assets):** the historical character candidate is superseded by the generic humanoid + IK rig; Aral Sea dam/irrigation production scenes point to extracted spillway/canal subsets; the Three.js demo is benchmark tooling. Complete story scenes, app/game systems, shot-specific camera choreography and source map binaries remain production-owned or separately governed. Visual QA and edge-case validation remain.

The original Black Box Journey vegetation and water files depend on story camera corridors, project-specific field functions, road distance, named sites and local engine modules. This library extracts their reusable patterns behind caller-supplied adapters rather than copying the tightly coupled files verbatim.

## API principles

1. Caller owns terrain sampling, biome values, geometry, materials, exclusion zones and scene lifecycle.
2. All procedural population is deterministic for a fixed seed and config.
3. Coordinates use caller-defined world units; the Black Box Journey source uses metres.
4. Every generated scene object has an explicit update/dispose contract where applicable.
5. Generic modules contain no story timing, narration, named locations, camera paths or hidden project imports.
6. Validate geometry, resource disposal, shader compilation and visual quality in the consuming browser renderer before production use.

## Quality gate

- No production project's private `world/`, `cast/`, `direction/` or local `engine/` imports.
- Explicit dimensions, orientation, origin and ground contact.
- Deterministic repeat tests and boundary tests for procedural systems.
- Browser smoke test and visual review for shader/mesh assets.
- Source branch/path and third-party license provenance retained.
- Approved productions remain untouched.


## Follow-on extraction pass

A follow-on review of the aircraft, contrails and Jacquard-loom source modules promoted three reusable families beyond the original extraction: a detailed cutaway turbofan with separate animated fan/compressor/turbine stages; textile-workshop props and deterministic procedural surface textures; and a bounded volumetric twin-stream contrail shader paired with a depth-aware reduced-resolution compositor. Textile texture factories require a browser canvas. Contrail rendering must use the paired compositor for correct opaque-geometry depth occlusion. Story-only cockpit staging, character acting, catapult launch choreography and full film scenes remain excluded.

The `demo/asset-library-40s` branch is an integration tour of existing library modules, not a source of additional standalone models. The newest `main` commit titled “blood falls” adds only a rendered MP4 delivery file.


- `industry/jacquard-card-chain.js` — independently animated punched-card chain and reader prism for textile machinery.

- `nature/skua.js` — low-poly seabird prefab with independently animated wings.

- `vehicles/electromagnetic-catapult.js` — modular electromagnetic launch track with moving shuttle, holdback, brake and flywheel props; illustrative, not engineering scale.

- `props/field-camp.js` — modular research camp shelters, weather mast, instrument tripod, crates and marker flags.
- `camera/framing.js` — perspective-camera fitting for world-space bounds/points plus transformed object bounds.


## Residual component extraction (2026-12-10)

- `systems/residual-kit.js` — pipe manifolds, gate actuator, pump skid, Jacquard reader/heddle frame, aircraft cabin/cockpit/service kit, railway signal/trackside kit, Beringia tundra/ice/kelp props, carrier-deck tie-down/arresting-wire kit, dam inspection platform, harbor props, and damped/follow camera controllers.
- `animation/vehicle-controllers.js` — wheel, rotor, propeller and steering helpers.
- `industry/machine-sequencer.js` — generic machine-state interpolation and joint drivers.
- `environment/weather.js` — deterministic wind and snow/rain state helpers.
- `water/flow-adapters.js` — polyline flow sampling and oriented followers.

These first-pass modules are caller-configurable and omit story choreography. Browser visual QA, geometry lifecycle validation and consuming-scene integration remain outstanding.


## Character and linkage controllers (2026-12-10)

- `characters/motion.js` — deterministic route sampling, stance-preserving gait, generic action lookup, pose-key interpolation, rig application and blink envelope. Derived from the reusable mathematics in the Beringia actor-motion implementation; production actor geometry, named cast and fixed action schedule excluded.
- `industry/linkage-controllers.js` — gear ratio, crank-slider and four-bar kinematics, conveyor phase and generic joint target application. Source production props and scene placement excluded.

## Final cross-branch extraction pass (2026-12-10)

- `architecture/service-buildings.js` — school, hospital, market, library, shop, cafe, factory, workshop and warehouse shells with reusable low-poly interiors.
- `vehicles/horse-cart.js` — generic horse-drawn cart with absolute-distance wheel motion and procedural gait.
- `water/harbor.js` — animated harbor ripple surface and configurable quay bollards, rope coils, fenders and ladders.
- `effects/dense-gas-cloud.js` — seeded, low-lying particle cloud advected over caller-provided terrain.
- `infrastructure/runway.js` — configurable runway pavement, centreline/threshold markings and edge lights.

These were separated from Planet World, Molasses Flood, Carrington Event, Lake Nyos and Pigeon Missile source projects. World coordinates, named locations, actors, mission systems, narration and film timing were not carried into the library.

## Supplemental prop and space-effect extraction (2026-12-10)

- `props/trade-goods.js` — reusable trade ledger, coins, cargo crates and barrels.
- `props/smartphone.js` — generic phone body with configurable signal, GNSS and data indicators.
- `props/effervescent-vessel.js` — animated glass/liquid demonstration vessel with bubbles and optional cap release.
- `space/storm-interaction.js` — schematic bow shock, moving solar-wind markers and polar ovals; explicitly not an MHD simulation.

- `effects/phase-change.js` — seeded water-molecule and ice-lattice visualization with caller-driven phase transitions.
- `props/scientific-instruments.js` — analog thermometer and hygrometer props with caller-controlled readings.

- `infrastructure/dry-dock.js` — modular dry dock with hinged gate, ladders, fenders and mooring bollards.
- `infrastructure/tow-tank.js` — naval model tow tank with guide rails and traversing test carriage.


## Supplemental cross-branch extraction — Railroad Studio (2026-12-10)

Two additional reusable modules were separated from `arena/ff207b7a-books`:

- `environment/arid-landforms.js` — deterministic sandstone mesa/talus and saguaro cactus builders, with a seeded arid scatter helper.
- `infrastructure/railway-track.js` — configurable straight track with sleepers, rail sections, ballast and optional schematic overhead poles/wires.

The same source branch's railway signal/trackside maintenance kit, platform, truss bridge, gantry crane and steam train are already represented by existing library modules. Railroad Studio's named station, rival route, bridge-construction sequence, characters, props and camera/timeline staging remain source-coupled and are not copied as complete scenes.

Catalog reconciliation after this pass: **122 records — 118 extracted, 4 reference-only**. Added focused tests in `railroad-arid.test.mjs`. These modules still require actual Node execution, browser visual QA and license clearance.
