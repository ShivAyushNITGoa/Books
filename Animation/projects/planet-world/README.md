# Planet World — orbital atlas, connected surface and solar system

An interactive world-building prototype, separate from Carrington's scripted film. It is not a full planet simulator or photorealistic world.

## Stages 1–79 currently prototyped

1. **Orbital atlas:** orbit an Earth-like globe; add, edit and remove location markers. Export/import atlas JSON. Markers are plans, not generated surface regions.
2. **River basin:** a bounded 600 × 600 metre Amazon-inspired landscape with river, forest and adjustable forest density and sunlight.
3. **Connected banks:** walk across the wooden bridge to the opposite bank. The terrain, river, bridge and village share one local coordinate system. In the original standalone view the river cannot otherwise be crossed or swum; the connected surface later adds swimming.
4. **Village:** four simple exterior buildings, a graded clearing and path. Their doors are decorative; there are no interiors. The **Visit the village** button is an explicit shortcut; the bridge is also walkable.
5. **Life:** two simple people and two capybara-like animals follow looping routes with basic leg animation. This is not ecological simulation, autonomous AI, interaction or pathfinding. They do not avoid user-placed objects.
6. **Object editing:** select a tree, rock or bench and click **Place**, then click open ground; use **Remove** in the list. Placement avoids the river, bridge, building footprints, visible forest trees and player. Up to 150 user objects are supported. Export/import object JSON separately from the atlas. Imports validate type, coordinates and reserved areas, but do not check overlap against existing vegetation or between imported objects. Objects are not individually resizable or movable; remove and replace them instead.
7. **Solar system:** from the atlas select **Explore the solar system**. Orbit the overview, select the Sun or any of eight planets, and toggle orbital motion. Select Earth to return to the atlas. Distances, sizes and speeds are deliberately compressed; other than the illustrative Earth texture, bodies use simple colours. This is not an astronomical simulation and the planets have no surface regions.
8. **Coastal terrain:** originally a second, separate 1 × 1 km procedural region with beach, shallow animated ocean, forest and mountain backdrop. The connected surface later extends this region and adds swimming.
9. **Harbour town:** a small town with simple building exteriors, streets, pavement, streetlights and a walkable pier. A regional map and Beach / Harbour / Town / Hills buttons offer explicit instant shortcuts. They are not continuous travel. Except for the community house added in stage 18, doors are decorative and buildings have no interiors.
10. **Coastal activity:** boats, cars and pedestrians follow simple scripted loops. The cars and pedestrians jump back to the other end of their path; there is no traffic or crowd simulation, pathfinding, car boarding or dynamic collision avoidance.
11. **Coastal object editing:** place and remove palms, rocks, benches or lanterns on open ground, and export/import a separate coastal object JSON file (up to 120 objects). Placement checks water, roads, pier, buildings, vegetation and the player. Import validates coordinates and reserved areas but does not check overlap between imported objects or with vegetation. The river and coastal inventories are independent.
12. **Coastal time of day:** adjust the time slider or enable the accelerated day–night cycle, with changing sky, light and emissive windows/streetlamps. The ocean uses a simple animated shader, not fluid physics. Settings are saved locally; lamps do not cast actual pools of light.
13. **Offshore island:** a small wooded island is part of the same coastal heightfield and water as the town. It is not an automatically generated atlas location.
14. **Pilotable boat:** use W/S (or up/down) to move forward/back, A/D (or left/right) to steer, and drag to turn the view (without changing the heading). A third-person camera follows the boat. Stages 28–31 replace the original boarding and landing jumps with gangways and assisted local docking. Boats stop at shallow water, jetties and the region edge. The map shows the island and your position. Player position and boat/mooring state reset on reload.
15. **Island outpost and wildlife:** a walkable island jetty leads to a simple exterior hut. Animated birds and dolphin-like animals follow fixed decorative loops; no interiors, interactions, wildlife AI or collision avoidance are provided.
16. **Coastal weather:** choose clear, mist or rain under Sky & Light. These change sky, fog and ambient light; rain is a visual particle effect around the camera. Weather is local to the coast and saved with its time-of-day settings; no precipitation physics or weather simulation is implemented.
17. **Full-world backup:** the atlas now offers Export world / Import world JSON in addition to the separate atlas and region object files. It includes the atlas, both regions’ objects and settings, including coastal weather. Import validates the complete file, asks for confirmation, then replaces all six current datasets and reloads. Failed writes attempt rollback. Close other world tabs first so they cannot overwrite restored data. It does not include player or boat position, asset meshes or generated terrain (which is deterministic source code).


18. **Community house:** the coastal town has one simple furnished, walkable interior. Use the Community house waypoint as an instant shortcut or walk to the east-facing open doorway. Walls, table and bookcase block walking; other coastal buildings and the island hut remain exteriors only.
19. **Meet Mira:** a stationary guide stands outside the community house. Approach and press E or use **Talk to Mira** to cycle through three preset lines. This is a proximity interaction, not open-ended conversation or character AI.
20. **More flexible coastal editing:** use Move on a listed object, then click a clear destination, or Cancel move to leave it in place; rotate in 45-degree increments using the rotate button. Existing v1 coastal files load with zero rotation; imports and full-world backups retain rotation. Placement and move checks reject blocked ground before changing the object. Editing is disabled while aboard, except removal and import. Objects cannot be scaled; imported objects still are not checked for overlap with one another or trees.
21. **Island beacon:** a small rotating beacon sits on the outpost roof; its lamp brightens at night with the coastal time setting. It is a decorative navigation aid, not a simulated maritime navigation system.
22. **Forest draw distance:** coastal trees are grouped into spatial instance batches, with near / balanced / far draw-distance settings under Sky & Light. Distant cells can disappear abruptly; collision still applies to all trees. This reduces rendered forest work, This setting applies to the original coastal forest; later stages stream surrounding terrain, which is still finite. The setting is saved locally and included in full-world backups.


23. **Connected terrain:** the former river basin and coast now coexist in the same rendered scene and coordinate system. A 200 m graded pass blends the heightfields, with transitional forest. Their existing villages, inhabitants, harbour and island remain present; walking across the seams does not load a page or teleport the player. This authored core is approximately 1.8 km east–west; later stages surround it with streamed terrain, not a complete spherical planet.
24. **River to ocean:** the river continues through the pass and a newly cut channel through the coast to meet the sea. The channel changes the formerly landlocked coastal terrain near z = −288 m. Old coastal objects in this area are preserved, but may now stand in water or on changed ground; move them if needed. Later stages add swimming and allow the boat to move through sufficiently deep connected water; the water is still a visual approximation.
25. **Walkable route:** a riverside footpath and signposts link the river bridge to the town road through the mountain pass. The bridge connects the village bank to the path. Procedural trees are kept off the path, although imported or user-placed objects can obstruct it. Trail waypoint buttons are optional instant shortcuts, not necessary for the journey. Movement follows terrain height without slope or climbing physics.
26. **Shared scene editing:** the connected landscape loads the existing river and coastal objects together and provides separate editing sections in the same sidebar. River objects retain their original local coordinates and editor capabilities; coastal objects retain their move/rotate controls. Existing localStorage keys, individual imports/exports and full-world backup remain compatible. River density is read from the original river setting when this scene loads; the shared scene uses the coastal sky, light and weather. The standalone river page remains available for its legacy settings and editing.
27. **Connected navigation:** the map now shows the river, pass, town and island, and the atlas links can start the same connected scene at either the river or coast. Location shortcut buttons are optional and explicitly instant. The orbital atlas and solar-system overview still use separate pages; there is no continuous orbit-to-ground flight or planetary-scale simulation yet.


28. **Walkable gangways:** both harbour and island jetties now extend to the mooring positions. Walk down a graded gangway to the nearby boat; it is no longer necessary to jump from the mainland to the boat. The boat must be at the same dock.
29. **Local boarding and docking:** board only within two metres of the moored boat; the player aligns by at most two metres and the camera change is eased. When near either dock, Disembark guides the boat to the mooring and places the walker at the same mooring point on the gangway. This is assisted docking, not a detailed boat physics simulation. The optional recovery control moves the empty boat instantly to the nearest dock if it has been stranded.
30. **Destination navigator:** choose any listed bridge, village, trail, hills, town, community house, harbour, beach or island location and press **Walk / sail there**. A collision-aware search plans a walking route; the player moves along it in real time, following the same terrain and obstacles as manual movement. Moving, steering, dragging the view or Stop cancels guidance. Editing an object also stops the journey so it can be replanned. Routes can fail when objects obstruct the way.
31. **Connected island journeys:** guidance automatically walks to the boat, boards locally, sails to the opposite dock, disembarks onto the gangway and continues walking. If the boat is at the other dock, the navigator can plan a swimming route instead, or you can use the labelled recovery shortcut. Each leg shows its remaining distance; the full trip can take several minutes. Routes are calculated in this bounded scene, not across the orbital atlas.
32. **Navigable map and shortcuts:** select a destination from the accessible list or click a map marker, then start a journey. The map shows the selected place, your position and the current route leg. Instant location jumps remain optional under **Instant location shortcuts**; they are not needed to travel between the river, town and island.


33. **Free camera:** Take off from any walkable point and move through the same connected 3D scene without a page load. WASD or arrow keys move horizontally relative to the view; drag to look. The camera moves with the explorer, rather than leaving a separate body behind.
34. **Altitude and touch:** R/F rise and descend, or use the on-screen UP/DOWN controls on touch devices; mouse wheel also changes altitude while flying. The speed slider applies to manual and guided flight. Altitude is displayed above sea level. Flight remains within the extended finite world and below a 650 m ceiling; it stops at terrain or the world edge.
35. **Fly to any built location:** select a location from the same list or map, then choose **Fly camera there**. The camera rises to a safe cruise altitude, crosses the connected landscape, then hovers above the destination facing it. The map shows the active flight leg. Stop, keyboard/touch movement, mouse-wheel altitude or dragging takes over without a location jump. Later stages add map points, coordinates and saved surface places; atlas planning markers still do not automatically generate destinations.
36. **Return to the ground:** **Land camera** descends at the current coordinates and returns to walking only on clear walkable ground; it refuses water, building footprints or obstructed ground. You can also descend and steer manually. Flight and object placement cannot be active together; dock and disembark before taking off from a boat. Object imports or removal can still be used and cancel a guided flight if they change the world.
37. **One-scene camera journeys:** flight and walking navigation share the map, the same terrain, locations and local saves. Optional instant shortcuts remain explicitly labelled. The flight camera has terrain and water clearance, but does not collide with building roofs or tree canopies; it can pass through those meshes. This is a bounded aerial camera, not continuous flight to the orbital atlas or other planets.


38. **Expanded world:** the original river, coast and island remain in one scene, now surrounded by continuously evaluated terrain. The former local boundaries are no longer movement barriers. At that stage a finite numerical safety boundary remained at ±50 km on each surface axis (later expanded); it is not an infinite or spherical planet.
39. **Streamed terrain:** nearby procedural chunks are loaded and removed as the explorer moves. The extension uses the existing height functions at the seams and is deterministic rather than authored geography. Chunks can visibly pop in; editing objects is still limited to the original river and coast inventories.
40. **Distant landscape and vegetation:** a lower-detail terrain ring fills the distant view and procedural trees grow in streamed chunks. Nearby generated trees have collision, while distant terrain is approximate and has no individual distant-tree collision.
41. **Swimming:** manual movement can cross river and ocean water at reduced speed and return to land without a page change. This is surface movement, not a swimming animation, diving or water physics.
42. **Connected water:** a camera-following water surface covers both the river and ocean, and the pilotable boat can sail wherever there is sufficient procedural water depth, including beyond the original coast. It remains a simple visual shader, not simulated water.
43. **Leave and reboard:** use **Leave boat and swim** in clear water to enter the water at the boat’s position; return within two metres to board. Docking via gangways remains available. There is no shipboard walking or complex vessel physics.
44. **Directional pad:** a visible pad supports hold-to-move and camera turn buttons with mouse, touch or keyboard. It is available on desktop and mobile, and can be hidden or shown from the camera controls. Flight adds UP/DOWN buttons.
45. **Walking and running:** manual walking is slower, with Shift or the pad’s RUN toggle for a faster pace. Camera height eases over terrain and into water. It is first-person navigation; there is no detailed human-body or slope physics.
46. **Following map:** the map switches to a local view and follows the explorer outside the original area. It approximates terrain, includes the player, destinations and active route, and allows map selection.
47. **Navigate anywhere on the map:** click empty map space or enter X/Z coordinates under **Navigate to coordinates**, then walk/swim or fly there. The destination must be inside the finite world. A ground route is limited to 5 km between endpoints and can fail or stop if streamed or user objects block it; fly closer and retry.
48. **Guided swimming:** ground navigation can start in water and use swim segments. If the boat is not at the needed dock, a route may swim instead. The route is recalculated only on request, not continuously replanned around changing objects.
49. **Saved places:** save the current position or the selected destination by name, then choose it from the destination list or map. Up to 100 saved places persist in this browser; they are separate from atlas planning markers and store surface X/Z, not altitude.
50. **Saved-place backups:** full-world backups now include saved places alongside the five existing datasets. Older version-one backups still import; because they have no saved-place data, restoring one replaces current saved places with an empty list. Export a fresh backup first and close other world tabs before restoring.

51. **Broader procedural geography:** beyond the original river/coast, a smoothly blended deterministic heightfield creates a varied landscape with lowlands, hills and water. The original authored terrain and a surrounding buffer are unchanged. The surface remains one finite, streamed scene; at that stage neither the actual area nor the ±50 km limit had increased; stage 56 increases it. Existing remote saved coordinates remain valid, but their terrain or water may have changed.
52. **Regional climate styling:** the procedural extension varies its ground colours and tree density by terrain and simple deterministic moisture and warmth fields. These are illustrative, not simulated biomes, and the trees remain simplified geometry.
53. **Fifty survey destinations:** the destination list includes 50 named procedural survey points spread across the wider landscape. They are coordinates, not 50 authored settlements or new stages. Select a point and fly there in the same scene; some are over water, and walking/swimming routing remains limited to 5 km and may be blocked. Long flights take time and may stop if terrain blocks the flight path.
54. **Dual analog sticks (later revised):** at this stage the left stick provided 360-degree proportional movement, with a small central dead zone; a right stick provided proportional continuous yaw and pitch; it is removed in stage 76. Separate pointers allow two-finger use. Releasing a stick, hiding controls, losing focus or leaving the page stops its input. Use **Use directional pad** for the previous accessible hold buttons, and **Hide movement controls** to hide either layout. Keyboard and scene drag continue to work. Flight UP/DOWN buttons appear beneath the movement stick.
55. **Independent boat view:** the left stick steers and controls boat speed, while looking around does not steer the boat. Stage 76 replaces the right stick with scene dragging. Touching a stick takes over and cancels an active guided journey. Surface swimming and flight use the same proportional movement input.

56. **Four times the surface area:** extend the connected numerical surface from ±50 km to ±100 km on each axis, a 200 × 200 km square at that stage (later extended again). The existing heightfield continues unchanged across the former boundary. It is still finite, planar procedural terrain, not a spherical planet.
57. **Expanded coordinates and saves:** coordinate entry, flight, walking, swimming, sailing, saved places and full-world backup validation now share the larger boundary. Previous coordinates and datasets still load. A backup containing places beyond ±50 km requires this newer version of the project.
58. **Connected landmarks:** twenty individually named waystations were distributed across the surface at that stage, including four beyond the old boundary; four more were added later. They are small, stylised landmarks, not twenty towns or fifty stages. They use the existing terrain and are rendered in the same scene.
59. **Lookout towers:** timber-framed towers and roofs mark selected waystations.
60. **Trail shelters:** simple covered shelters with seating mark several resting places. They are visual props, not simulated accommodation.
61. **Stone rings:** cairns and stone circles provide a different sort of waypoint in the wild.
62. **Field observatories:** small domed structures mark survey points. These are exterior props rather than furnished interiors.
63. **Landmark clearings:** generated vegetation avoids a radius around each landmark; their centre footprints block walking, while the nearby destination is clear and walkable. All sites use deterministic terrain positions.
64. **Landmark navigation:** choose a named landmark in the destination menu; the map marks it and guided flight approaches nearby without teleporting. A proximity message identifies the place. The existing walking route limit and obstacle caveats still apply.
65. **Map scales:** switch between the local following map, a wider region and an approximate whole-surface map; selection still uses the shared world coordinates. The map is sampled rather than a detailed survey.
66. **Longer-distance flight:** the speed control now reaches 800 m/s, and the selected destination shows straight-line distance and approximate cruise time, excluding climb and any delays. Guided flight may still stop at terrain, and flight can pass through roofs and trees.
67. **Safer flight and arrival:** fast movement checks intermediate terrain samples rather than only its endpoint. Guided arrival now converges to its hover view and finishes correctly, after which the camera can land on clear ground.

68. **Larger connected surface:** expand the boundary again to ±200 km on each surface axis, producing a 400 × 400 km square. Existing heights remain unchanged on both sides of the former ±100 km boundary; no page change is needed to cross it. The world remains finite and planar.
69. **Four remote landmarks:** four additional named waystations sit beyond the former boundary and are selectable for guided flight. Earlier saved coordinates remain valid. Backups containing places beyond ±100 km require this version or later.
70. **More varied forests:** streamed trees include both conifer and broadleaf silhouettes, with simple climate/elevation variation. They are still stylised, instanced geometry rather than realistic trees.
71. **Ground detail:** deterministic scattered plants and small rocks appear on suitable streamed terrain. They are decorative, do not block movement and avoid landmark centres.
72. **Streaming cleanup:** instanced vegetation buffers are disposed when old chunks unload, limiting retained resources during long travel.
73. **Landmark signs:** each waystation has a readable sign with its name and local biome.
74. **Waystation furnishings:** simple benches, lanterns, supplies and extra details add context around the landmarks. These small props are decorative and do not individually block the player.
75. **Field notes:** approach a landmark and choose **Read nearby field notes** to see a short description, biome, elevation and coordinates. The text is preset, not a simulated ecology or historical account.
76. **One analog stick:** remove the right stick as requested. The left stick retains proportional 360-degree movement; drag the scene to look around. The optional directional pad and keyboard remain available.
77. **Reliable run toggle:** RUN shows ON/OFF and can be tapped with a second finger while the left stick is held; it is also keyboard accessible and synchronised with the directional pad.
78. **Faster walking and swimming:** maximum manual speed is now 4 m/s walking or 9 m/s running, and 2/3.5 m/s swimming. Partial stick tilt remains proportionally slower; Shift is an alternative to RUN on land or in water.
79. **Boat and flight boost:** RUN also increases manual boat speed from 22 to 32 m/s and multiplies manual flight speed by 1.5. Guided journeys also respond to RUN; turn it off to return to normal travel speed.

## Twenty designed connected places

The destination menu groups the newest additions under **Latest detailed locations**, with the previous ten under **Earlier detailed locations**. Each place has a distinct arrangement of simple, stylised 3D objects, an approach path, signage and local field notes. Choose a destination and use **Fly camera there**, or walk/swim if close enough; travel remains in the same surface scene. On arrival, land on clear ground, then use **Read nearby field notes**. The existing 5 km ground-route limit still applies. The terrain itself and the finite ±200 km boundary are unchanged by this update.

- **Terrace Farm:** barn, crop rows, fences, windmill and trough.
- **Meadow Botanical Garden:** flower beds, fountain, pergola and seating.
- **Riverstone Ruins:** stone columns, archways and scattered masonry.
- **Woodland Camp:** tents, fire ring, benches, trees and supplies.
- **Skywatch Observatory:** domed station, telescope and field equipment.
- **Windward Energy Field:** three animated turbines and a maintenance building.
- **Orchard Commons:** fruit trees, farm stand, shelter and crates.
- **Stonecutters Quarry:** cut stone, timber hoist and work yard.
- **Wetland Research Station:** field building, platform and sampling equipment.
- **Lantern Garden:** pavilion, gate, planted beds, lanterns and benches.

The ten latest additions are:

- **Mosswood Market:** market stalls, produce, storehouse and fountain.
- **Willow Watermill:** turning wheel, decorative water channel, flour and a mill near water.
- **Golden Vineyards:** trellised vines, pressing shed and barrels.
- **Heritage Railway Yard:** a static locomotive and carriages, rails and platform.
- **Stargazer Amphitheatre:** tiered stone seats, stage, columns and lamps.
- **Potters Courtyard:** workshop, kilns, pots and drying shelves.
- **Glasshouse Conservatory:** glass panels, seedling beds and water troughs.
- **Marsh Birdwatch Hide:** raised viewing shelter and boardwalk details near water.
- **Ridge Weather Station:** instrument tower, turning vane and a control hut.
- **Sunstone Plaza:** fountain, colonnades, paving and planted borders.

Central structures have simple collision footprints. Smaller furnishings, fences, plants, paths and secondary props are decorative and can be walked through; buildings do not have functional interiors. These are composed environments, not photorealistic or fully simulated settlements.

## Controls and storage

- **Atlas:** drag to orbit; scroll or use +/− to zoom. Click Add a location, then the globe. On touch, drag and use the zoom buttons.
- **Surface:** drag to look; WASD or arrow keys to walk. Touch devices have directional buttons. Click the landscape after using a control to return keyboard focus to walking. Reset returns to the starting point, adjusted if occupied. Tree trunks, user objects, buildings, water and the region boundary constrain movement; the bridge is an allowed crossing. Sliders adjust forest density and sunlight.
- **Connected surface:** walk and look as in the river basin. Follow the north-bank trail west from the town road to reach the river bridge; cross it to reach the village. The map shows your world position. Select a destination or map point and choose walking/swimming/sailing or a guided camera flight; use the map scale selector for the wider landscape, or use the optional instant shortcuts. Drag the single left analog stick to move and drag the scene to look; tilt farther for faster input. Up moves forward and down moves back. As requested, horizontal behavior is unchanged from the previous build: right moves left and left moves right. Keyboard and directional-pad directions are not reversed. Tap RUN ON/OFF even while holding the stick to toggle faster movement (4/9 m/s on land, 2/3.5 m/s swimming). The readout below the button shows actual horizontal speed, so an obstacle or partial tilt can reduce it. RUN also boosts boat, flight and guided-journey speeds. Switch to the on-screen directional pad if preferred; its curved arrows turn the view, and RUN or Shift moves faster on land. Take off for free camera movement; R/F or the touch UP/DOWN buttons change altitude, and Land camera descends onto clear ground. The sidebar also controls the boat, weather, time of day, cycle and object placement. Optional waypoint shortcuts exit the boat, leave it at its last position and move you instantly to land. Normal boarding requires you to walk to the boat. Object placement, moving and rotation are disabled while aboard. Press E near Mira or use the Talk button for preset dialogue. On a small screen the sidebar scrolls. Click the scene after using controls to restore keyboard focus.
- **Solar system:** drag to orbit, scroll or use +/− to zoom. Pick a body from the list or its label; use the home button for an overview.

The atlas, river-basin settings and objects, coastal settings and objects, and saved surface places are stored in **separate localStorage entries** in the current browser. Export atlas JSON from the atlas, river objects from the river surface, and coastal objects from the coast to back up those three datasets independently; surface settings are not included in those individual files. Alternatively export a full-world backup from the atlas to include all six datasets. Import replaces the corresponding dataset after validation; a full-world import replaces all six after confirmation. Restoring an older backup without saved places clears those places. Storage can be cleared or unavailable, so keep backups. The river, pass, coast, island and streamed surroundings share one finite surface scene. The atlas and solar overview remain separate page views, not continuous scale-aware transitions.

## Scope and visual limits

The connected surface is conceptual procedural geography, **not** mapped Amazon geography or a photorealistic landscape. Trees, buildings, people and animals are simplified geometry, and the blended terrain, river and coast use approximations. The river region is inspired by the starter Amazon marker, but remains accessible if that marker is changed or deleted; changing marker coordinates does not move or reshape the region. The coastal region is fictional; its ocean, town, inhabitants and traffic are simplified. The island and mainland are connected within the scene by the controllable boat and walkable gangways; boarding uses a small local alignment and landing uses assisted docking. The orbital atlas, solar system and legacy river-only view are separate pages; free camera flight remains within the bounded connected surface. Apart from the single community house, buildings have no interiors. There is no spherical planet-wide traversal, continuous orbit-to-surface flight, terrain sculpting, large city, diving, fluid physics, multiplayer, or autonomous life. The surrounding landscape is procedural and streamed, with a finite ±200 km boundary and simplified detail. The twenty-four waystations are simple exterior props and share four visual designs; they are not towns or inhabited communities. The twenty additional designed locations also use simplified geometry, with only their central structures collidable. Survey points are generated coordinates, not individually built attractions, and changing the extended terrain can affect the surroundings of previously saved remote coordinates. Further art and technical work is required to approach the requested realistic planet-scale world.

## Run

From `Animation/`:

```sh
node projects/planet-world/serve.mjs
```

Open the displayed address or the Arena preview. The project uses the existing local Three.js module and Carrington Earth assets; no CDN or npm install is needed. A modern WebGL browser is required.

## Relationship to Carrington

Carrington constructs a scripted Three.js world from separate world/cast modules, samples world and camera at a film timeline time, and renders frames with narration. Its atlas, relief and clouds are reused for the orbital view; the Earth texture is also reused in the solar system. The timed camera, soundtrack, staged worlds and video export are not reused. The Earth artwork is illustrative Natural Earth-derived/procedural art, **not** photographic imagery or measured elevation. See `../carrington-event/assets/earth/CREDITS.md` and `provenance.json`. The protected reference and Carrington files remain unchanged.

## Tests

```sh
node --test projects/planet-world/tests/*.test.mjs
npm test
npm run verify-lock
```
