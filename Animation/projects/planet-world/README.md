# Planet World

Planet World is a browser-based, installable 3D exploration prototype with a playable archipelago, an orbital atlas and a solar-system view. It is not a full planet simulator or a photorealistic game.

## The playable archipelago

The main **coast.html** surface is a finite **13 × 13 km** world. Five separately laid-out islands sit in one connected ocean. Each has its own terrain palette, central landmark, neighbourhood homes, two satellite settlements, denser regional vegetation and a southern pier. Each island now also has two named residential hamlets, with eight additional furnished, enterable homes apiece, walking lanes, gardens, market shelters and local-themed details. Terrain is gently graded around these neighbourhoods. Ground-level rocks, barrels, walls, poles, market counters and other substantial structures have walking collision. Flowers, reeds, crops and ferns remain non-solid; larger landscape shrubs are solid. The forest-detail setting controls the draw distance for both trees and these landscape details. The islands are original, scaled-down interpretations inspired by PUBG: BATTLEGROUNDS' Erangel, Miramar, Sanhok, Vikendi and Taego. These are not official maps or faithful reproductions; geography, structures and placements are fictional. The world is stylised and non-combat.

Erangel's Harbour City civic district includes a square and enterable school, hospital, market and library. Each island has two named themed sites, including Erangel's windmill and orchard, Miramar's solar station and water stop, Sanhok's shrine and growers, Vikendi's snow station and winter camp, and Taego's rice garden and threshing yard. These are fictional scenery, not simulated services; nearby Field notes describe them. Choose a destination by island, landmark, outpost, hamlet, themed site, pier or civic place, or enter coordinates. The civic buildings are exploratory scenery, not simulated services. **Walk / sail there** plans a physical route: it walks to the source pier, boards the boat there, sails through the shared sea, docks at the destination pier and walks onward. The boat must actually be at the source pier; **Boat recovery** is an explicitly instant shortcut for moving it there. The guide can also walk/swim locally; routes up to 3 km are supported and may be blocked by terrain or objects. An island shortcut explicitly teleports the player; normal guided movement does not. Manual boarding requires proximity, sailing requires deep water, and a nearby pier can be reached with assisted docking. Leaving a boat allows swimming. The archipelago saves a local checkpoint periodically and on page exit. It restores walking, swimming, flight or boat state when safe; an obstructed on-foot checkpoint first moves to a nearby clear position when possible, otherwise it falls back to the starting village with a notice. Damaged checkpoints are left untouched until you explicitly replace them in Navigate or restore a backup. The separate legacy world still resets its position on reload.

**Fly camera there** flies above the terrain, then hovers at the destination; Land camera returns to clear ground. Free flight is constrained to the square world and an altitude ceiling. Fast movement samples the terrain along its path, but flight can pass through scenery. On foot, the third-person camera pulls in before a ground-level obstacle, though overhead geometry is not collision-tested. The map point and coordinate actions may select water, where landing is not allowed.

The expanded **1024 × 1024 world map** is a top-down rendering of the same generated terrain, island structures and vegetation, not a satellite photograph. Drag to pan, pinch or use the zoom buttons, and tap a marker or open coordinate; the place selector and My position shortcut make navigation easier on smaller screens. Civic, hamlet and themed-site markers and labels appear at closer zoom levels. Choose travel after selecting a destination. Land is also streamed at higher resolution around the player, so close-up terrain detail can differ slightly from the map's full-world terrain mesh. The smaller map follows the player or shows the whole archipelago; a teal diamond marks the active trail stop when it is in view (also shown on the expanded map). The world, labels and selectable positions use the same X/Z coordinates. User-placed objects are visible on the expanded map after it refreshes. Weather, sky and time of day are local to each browser.

The previous 400 × 400 km connected landscape and its 1,070 sites remain separately available at **legacy-coast.html** (linked in the landing-page footer), so old coastal and river objects and old saved places can still be accessed. Its geometry and saved coordinates are not migrated into the new world. The standalone river view, orbital atlas and solar system also remain separate pages.

## Five-island transition and older saves

The playable archipelago now contains Erangel, Miramar, Sanhok, Vikendi and Taego. The other eight former islands are no longer playable. Existing journal visits and retired trail-stop IDs remain in saved data and backups; the journal count shows only the five playable islands. Trails now use reachable stops on the remaining islands, while earned badges and old stop IDs are retained. Activities formerly located on removed islands have been relocated, including garden beds, kitchen displays, fishing, puzzles, deliveries, the field quest and lantern frame; their existing progress and earned rewards carry over. Active courier cargo continues toward the revised destination. A checkpoint on a removed island or with a boat moored there falls back to a safe Erangel position. Existing placed objects at removed-island coordinates remain in storage and backups but are no longer accessible as land objects; export a backup before updating if you want to keep an independent copy of the older world data. Saved places retain their coordinates, even where land has been removed.

## Controls, editing and storage

- Drag the scene to look. Use WASD or arrows to move; hold Shift to move faster. On foot the movement stick moves forward on up and backward on down. Its horizontal default intentionally remains reversed: right moves left and left moves right. The optional directional pad and keyboard directions are not reversed. No RUN button is present.
- Quick on-screen buttons toggle view, flight, boat boarding, camera level, turning and stopping guided travel. Flight and boarding obey the same restrictions as their menu actions.
- Customize stick placement, size, dead zone, look sensitivity, axis reversal and visibility under **World menu → Controls**; choices persist locally. The directional pad has turn controls. During flight, R/F or the touch UP/DOWN controls change altitude.
- Place, move, rotate, remove, export and import up to 120 palms, rocks, benches or lanterns under **World settings**. Placement checks land, the player, trees, central building collision footprints and other placed objects. Imported objects are validated but not checked against one another or other scenery. Edits are local to this browser. Existing saved objects and places retain their coordinates after world updates; newly added scenery can overlap them, so move an object or choose a nearby point if needed.
- Save up to 100 named archipelago locations in the navigation panel. Archipelago objects and places have **new, separate localStorage keys**; old-world datasets are not overwritten. Avatar style, controls and sky settings are shared with the older surface. Browser storage can be unavailable or cleared; export backups.
- The atlas **Export world** backup includes the atlas, legacy river/coast objects and settings, old saved places, and the archipelago objects, saved places, island journal, trail progress, field quest, island projects, device puzzles, lost lantern progress, fish journal, gardens and kitchen pantry, deliveries, wildlife field guide, Erangel stories, checkpoint, avatar and controls. Import validates before replacing data. Older backups that lack newer archipelago fields leave those current datasets untouched. The archipelago object editor also has its own import/export. If another tab changes objects, this tab stops saving its edits and offers a session-only export; if saved places change elsewhere, this tab refuses stale edits. Close other tabs before editing or importing: these checks are best-effort, not atomic synchronization. The archipelago checkpoint, avatar and controls are included; the legacy world position is not. Close other tabs before restoring a backup.

## Your explorer and island journal

Use **Explorer** to customize the avatar or enable third-person view. The archipelago's **Island journal** records each island when you explore its land on foot; instant island shortcuts count, but flying over or sailing past does not. Open the journal in the World menu to see visited islands or select one as a destination. It is stored only in this browser and is included in full-world backups. If local storage fails, new discoveries remain available for the current session only. The previous connected landscape retains its own saved data; its interface does not include this archipelago journal.

## Explorer trails

In the archipelago, open **World menu → Trails** for five optional solo adventures: Homestead, Garden, Frontier, Northern Shores and Resilient Islands. Each has three ordered stops and an enduring badge. Select the next stop to open the navigation tools, then walk, sail or fly there. Land and approach within 40 metres on foot to stamp it; swimming, flying or being aboard cannot stamp. Island teleport shortcuts and assisted travel are allowed. Finish a trail for its badge, switch between trails at any time, or restart one while keeping its badge. No timer, account, combat, multiplayer or internet connection is required once offline assets have been installed. Trail progress is local to this browser and included in full-world backups; close other tabs before importing a backup. If browser storage is damaged or unavailable, the game warns you and changes last only for that session.

## Field quest

Open **World menu → Field quest** for three observation questions. Read nearby field notes, find each place on foot and select an answer; hints and destination selection are available. Incorrect answers can be retried, and completing all three earns an Observer badge. Progress is local and included in full-world backups. The game also shows the active trail, a camera-relative straight-line direction and an available stamp button outside the menu. Use **Plan next stop** to select the objective and open navigation. Direction is not a computed route; obstacles and water may lie between you and the stop. Navigation and the expanded map explain the current travel and boat-recovery constraints before choosing a mode. The Navigate tab contains a reopenable getting-started guide.

## Island projects

Open **World menu → Projects** to plan a journey to one of three glowing workstations: plant a sapling at Erangel's orchard, assemble a weather signal at Vikendi's snow station, or care for a sapling at Taego's farm nursery. Within 12 metres on foot, a nearby-work button opens the project; choose actions in sequence, ask for hints and retry mistakes. The workstation changes as you progress, and completing a project adds a field note to the collection. These are simple illustrative activities, not simulated gardening or weather services. There are no timers: assisted travel and unlocked-island shortcuts remain available.

Each step is saved locally, including in full-world exports; older backups leave existing project progress alone. A corrupt, unavailable or externally changed save is not overwritten: the interface warns that new progress is session-only. A full-world backup reads saved storage, not unsaved session-only progress. Avoid editing in multiple tabs, and export regularly.

## Erangel's expanded geography

Erangel's northwestern coast extends beyond the original settlements. Across the island, explore **Pinecrest Ridge**, **Birchwater Pond**, **Westwind Headland**, **Northstone Arch**, **Chalkstone Bluff**, **Goldenflower Meadow**, **Fernwood Grove**, **Ravenpeak Mountain**, **Tidewater River**, **Shellwind Beach** and **Granite Sentinels** for distinct woodland, meadow, mountain, river, shore and rocky coastal scenery. Find them in the destination search or the zoomed world map, plan a walk or flight, and open Field notes nearby. The pond is an enclosed basin; Tidewater River is a short sea-level tidal channel connected to the ocean. Both use the same water rendering and swimming rules as the ocean, not a freshwater or flowing-water simulation. The rowboats on the sand are solid scenery, not usable boats; usable boats are moored in the water. These places do not add new saved objectives; existing progress is unchanged.

## Motion and atmosphere

Manual walking and swimming accelerate and brake smoothly, slide along obstacles and check movement along the whole segment rather than only at its endpoint. Uphill walking slows on steep ground; guided journeys retain their existing routing and speeds. Jeeps and boats accelerate and brake, steer in reverse, and check their path against obstacles or shallow water. These are lightweight kinematic controls, not a rigid-body simulation: there is no damage, jumping, suspension solver or simulated cargo. Opening the map or menu stops manual momentum. Walking follows the same detailed terrain triangles visible underfoot; terrain tile edges now share lighting normals.

The sea has layered animated swell and highlights, with visual boat bobbing; waves do not change water collision, dock height or saved positions. Vehicles tilt to match the terrain and their wheels turn while driving. The sky has a moving sun, atmospheric glow and clouds, with weather and time-of-day lighting. The sea, boat bobbing and cloud drift respect reduced-motion preferences. These effects are stylised and procedural rather than real weather or water simulation; shadows and reflections are not physically simulated. Flight can pass through scenery; the walking third-person camera avoids ground-level obstacle footprints but not overhead scenery.

## Commercial streets

Each island has a small commercial street north of its central settlement: a factory, a supply shop, and a bakery, cafe, repair workshop or warehouse. The 15 named buildings have open doors and furnished, decorative interiors; factories and businesses do not yet manufacture or sell items. Find them in destination search or the world map, walk to their entrances, and use Field notes nearby to learn about each place. Erangel’s street meets the existing village roads. Buildings, furniture, activity workstations, displays and raised garden beds are solid; the central entrances and activity approaches stay clear. Existing saves and island progress are retained, though a saved position inside a newly solid object may be moved to a nearby clear place or, if needed, the safe start.

## Erangel roads and vehicles

Erangel's village roads have smoother, terrain-following edges and a simpler connected layout. They join the civic avenue, both outposts, both hamlets, the windmill, the orchard and the existing pier path. The surface follows the shared terrain; guided walking still uses obstacle-aware navigation rather than following painted road lines, and player-placed objects can obstruct a route.

A **Field jeep** and **Coastal buggy** start parked by the village. Approach within 6 metres and choose **Drive**; use W/S and A/D or the touch controls to move and steer, then choose **Park** to leave. They stay on clear, dry Erangel ground. Parked cars and boat hulls block walkers; when leaving, the player is placed at a clear side or stern. If there is no safe exit, move to an open spot first. Vehicles are local-session scenery and reset to their starting spots on reload; a checkpoint made while driving resumes the explorer on foot. Park before flying, guided navigation or on-foot activities.

Four additional usable boats start by the Erangel pier, the tidal river and Shellwind Beach. Get within six metres of a boat and choose **Boat** to board the nearest one; docked boats face seaward and their hulls sit clear of the pier. The active boat uses the existing saved checkpoint, while the other boats reset to their starting positions on reload. The two rowboats on the sand are solid scenery rather than usable boats. Four batched Erangel forest types—oak, pine, birch and autumn-toned trees—including larger specimens add varied branching and layered canopies without changing the forest-detail control.

## Erangel home designs

Ten additional furnished, enterable houses are spread across Erangel's village, outposts and two hamlets: Blue Gable Cottage, Timber Frame House, Brick Chimney House, Sun Porch Cottage, Garden Farmhouse, Glasshouse Cottage, Harbour Blue House, Artisan Rose House, Stone Tower House and Moss Roof Cottage. They have distinct roof shapes, colours and facade details. Search by name or choose their markers in the zoomed world map to plan a visit; nearby Field notes identify each home. They are scenery, not player-owned property or a separate saved activity.

The village-to-pier paths now use a continuous mesh following the terrain instead of separate flat sections. The path surface is decorative; walking and navigation still use the shared terrain and collision rules.

## Erangel stories: first island slice

Open **World menu → Erangel stories** to find seven optional exhibits: arrange the seasonal display at the village exchange, sort seeds at the western outpost, answer a school map question, arrange a waterwheel model at the eastern outpost, plan the garden at Creekside homes, sort seeds in Meadow hamlet, and align the dials at the windmill fields. Approach on foot to use the nearby button or tap the exhibit; plan a journey to each location from the menu. Clues and hints are always available, wrong answers can be retried, and no timer or ingredients are required. Collected stories change the display and add field notes. Attempts reset on reload, but completed stories persist locally and are included in full-world backups; older backups without stories preserve current progress. Damaged, unavailable or externally changed storage is not overwritten, and a warning explains when progress is session-only. This is the first seven-exhibit slice, not the complete island redesign; see [Erangel design](./ERANGEL_ISLAND_DESIGN.md) for the remaining proposals.

## Island devices

In **World menu → Devices**, plan a visit to Miramar's solar relay, Taego's survey compass, or the pattern stones at Sanhok's shrine and Miramar's water stop. Approach the glowing console on foot and use its nearby button. Flip linked switches to light all three relay lamps, or rotate three compass pointers to their indicated directions. At each pattern-stone console, press left, centre and right in the order described; a wrong press clears the current sequence. Progress lights show correct steps (the stones do not play audio). Each press changes the console in the 3D world and has a text description, so colour and precise pointing are not required. Hints and a reset are available; there is no timer. Restore each device to earn its field note and collect all four for the Island Tinkerer badge, then replay without losing notes. Travel and shortcuts are available on unlocked islands.

Existing two-device saves migrate without losing progress. Puzzle moves and notes save locally and are included in full-world backups. Older backups leave existing device progress alone. If storage is damaged, unavailable or changed in another tab, a warning explains that new moves are session-only; full-world export reads stored data, not unsaved session progress. Close other tabs before importing a backup.

## The Lost Lantern

Open **World menu → Lost lantern** and start the optional scavenger hunt. Search three island sites for a lens, wick and frame in any order; glowing objects can be tapped, or collected with the nearby button when on foot within 7 metres. Clues lead to each area, with optional hints and an exact-location navigation aid. Bring all three parts to the camp near Erangel village and assemble the lantern to unlock a portable light. Toggle it in the Lost lantern panel. The light switch starts off on each load; the reward remains unlocked. There is no timer, and instant shortcuts and guided travel are allowed.

Progress is local and included in full-world backups. Older backups leave existing lantern progress unchanged. If storage is damaged, unavailable or changed elsewhere, the game warns that changes are session-only; a backup reads saved storage, not unsaved session changes. The light is illustrative, not a survival mechanic.

## Pier fishing

Visit **World menu → Fishing** to plan a trip to the fishing signs on the piers at Erangel, Miramar and Sanhok. Approach the end of the pier on foot and tap the sign or the nearby button. Cast, then reel the fish closer; each reel raises line tension by two. Ease lowers tension by one, and tension above three loses the fish. There is no timer, so you can plan each move and retry freely. Each fish is automatically released; this is an illustrative minigame, not a realistic fishing simulation. Catch each pier's fish to fill the journal and earn the Waterside Explorer badge. Catches can be repeated.

The fish journal and badge are local and included in full-world backups; older backups preserve existing catches. An unfinished cast is intentionally released when you leave the spot or reload. If storage is damaged, unavailable or changed in another tab, the game warns that new catches are session-only; world export reads saved data, not unsaved session changes.

## Island gardens

Choose **World menu → Gardens** to visit six editable beds at each of three gardens: the Erangel orchard, Sanhok growers and Taego nursery. Stand within 12 metres on foot and tap a bed, or use the nearby button and labelled bed selector. Plant unlimited wildflowers, herbs or vegetables; water once for immediate growth, then leave plants as decoration, harvest them, or clear a bed. Harvest all three crops to earn the Island Gardener badge. There are no timers, and shortcuts are allowed.

Your beds and harvest collection are saved locally and included in full-world backups. Older backups preserve current gardens. If storage is damaged, unavailable or changed in another tab, new changes are session-only; world export reads saved storage, not unsaved session changes.

## Island deliveries

Open **World menu → Deliveries** to accept one of three optional courier jobs, or approach and tap a pickup post. Pick up the crate on foot, then carry it to the destination on another island. The active objective and nearby action appear outside the menu; tap a post or use the button to pick up and deliver. Choose **Plan current stop** for navigation. Walking, boats, flight and instant shortcuts are all allowed, but pickup and delivery require being on foot. There is no timer. Completed jobs can be replayed; completing all three earns the Community Courier badge. Abandoning a job keeps earned records.

The active job, carried cargo and completed record are saved locally and included in full-world backups; older backups leave delivery progress unchanged. If storage is damaged, unavailable or changed in another tab, the interface warns that changes last only for the current session. Full-world export reads stored data, not unsaved session changes.

## Wildlife field guide

Open **World menu → Wildlife** and track one of three stylised birds on Erangel, Vikendi or Sanhok. Plan its location, approach within 30 metres on foot and face towards it to record a sighting, using the nearby button or tapping the bird. The test uses horizontal camera direction only; it does not check vertical aim, obstacles or create a photograph. The **assisted sighting** button in the menu records nearby birds without camera aiming. Record all three to earn the Wildlife Observer badge. The birds stay on their perches and have a small idle animation, reduced when the browser requests reduced motion.

Your sightings and active tracking save locally and are included in full-world backups; older backups leave them unchanged. If storage is damaged, unavailable or changed in another tab, the game warns that changes are session-only; world export reads saved storage, not unsaved session changes.

## Camp kitchens

Harvested garden crops now go into a shared pantry (up to 99 of each). Visit a camp kitchen near the Erangel orchard or Taego nursery, then use **World menu → Gardens → Camp kitchens** to prepare herb tea, garden soup or a decorative wildflower bouquet. Recipes use the listed ingredients and display the latest creation at that kitchen; preparing all three earns the Camp Cook badge. There are no timers. These are fictional game interactions, not food or foraging advice.

Pantry, recipe book and kitchen displays share the garden save and full-world backup, so ingredient consumption and recipe progress are saved together. Existing version 1 gardens migrate without losing beds or harvest badges; past harvests do not create pantry items retroactively. Damaged, unavailable or externally changed data is not overwritten, and the interface warns when changes are session-only.

## Erangel beacon trail

Four old signal beacons stand near Tidewater River, Birchwater Pond, Shellwind Beach and Goldenflower Meadow. Open **World menu → Beacon trail** to plan a journey, or tap a beacon or the nearby action on foot. Clear its debris, fit a lens, align its direction vane using the site clue, then light the signal. Work through the four sites in any order; wrong directions can be retried and there is no timer. Restored beacons shine and unlock local field notes; restore all four for the **Erangel Signal Keeper** badge. The beacons are solid, with walkable approaches.

Progress is saved on this device and included in full-world backups. An older backup that lacks beacon progress leaves current progress intact. If storage is damaged, unavailable or changed in another tab, the game warns that progress is session-only. The glowing signals are visual indicators, not simulated navigation lights.

## Island levels and unlocks

Planet World starts at **Level 1: Erangel**. Open **World menu → Levels** or use the level objective HUD. For a new level, complete three exploration objectives in order: check in at the village, answer a landmark observation (hints and retries available), and visit its second landmark. Use **Plan objective** to select a destination, then travel there and interact on foot within 40 metres. The HUD shows a straight-line direction; a gold, non-solid floating beacon and a triangle on the maps mark the current level stop. These are guidance only, not collision or a guaranteed route. The fourth objective asks you to finish **either** that island’s three-stop mission **or** assemble its expedition map. Open either activity from the level panel, then return to **Levels → Finish level**. A mission or map you already completed on that island counts automatically. Completing a level unlocks the next island: Erangel → Miramar → Sanhok → Vikendi → Taego. All islands remain open after completing the five levels. Other activities are optional; activities on locked islands become reachable as you advance.

Walking, swimming, driving, boats and flight cannot enter a locked island or pier, including flight overhead. Guided journeys and map or coordinate destinations respect the same gates. Instant shortcuts work only for unlocked islands; boat recovery uses an unlocked pier. Level progress is stored locally and included in full backups, and older backups without level data leave current progress intact. Existing activity saves remain unchanged. Completed islands never relock. A player with an older level save finishes their current island under the original three-objective rules, and the four-objective challenge applies from their next island; no active objective is reset. Players without level progress begin on Erangel, even if an earlier save visited other islands. If a saved position or boat is on a locked island, it is preserved rather than overwritten; the session starts safely on Erangel. Use **Replace saved position** in the navigation panel only if you want to replace that preserved checkpoint. Unreadable or externally changed level storage is not overwritten; a warning indicates session-only progress, and a valid backup can be restored.

### Island missions and rewards

In **World menu → Levels**, the current-level checklist and next-unlock message show what remains. Each completed level awards an Explorer badge and field note, including levels completed before this update; completing all five earns the Archipelago Explorer badge. These rewards are collectible records, not items or gameplay upgrades.

Below the level rewards, choose one of five **island missions**. Each is a three-stop journey: collect an item or notebook, solve a themed sequence or observation at the first landmark, then deliver or share it at the second. Select **Plan mission stop** to choose the next destination, and interact on foot within 30 metres; the nearby mission button opens the activity. **Track mission** follows its current stop in the HUD, with a teal floating beacon and square map marker. Tracking follows completed stages and is cleared when the mission finishes, tracking stops, or the page reloads; it does not change progress. Choosing the mission from a level challenge starts tracking automatically. Hints and unlimited retries are available. A wrong sequence action resets that sequence, and an unfinished sequence resets on reload or when switching missions; completed stops remain saved. The objects and deliveries are narrative interactions rather than inventory items. Each completed mission earns a badge and field note; completing all five earns the Island Mission Champion badge. Completed missions can be replayed without losing earned badges or level unlocks; replay stop progress is saved alongside the permanent award. For new levels, the island mission is one of two ways to satisfy the level challenge; the expedition map is the alternative. Missions can be completed in any order on unlocked islands, including after the main levels are finished.

Mission progress is stored separately on this device and included in full backups. Existing mission saves migrate with their completed badges intact. Older backups without mission data preserve current mission progress. If mission storage is damaged, unavailable or changed by another tab, it is not overwritten and the menu warns that new progress is session-only. Level progress and other activity saves are unchanged.

### Island expeditions

Open **World menu → Expeditions** for five shard hunts, one per island. Each island has three floating, non-solid map shards near its village and two landmarks. Find them in any order on foot; choose a shard for its clue and optional hint, use **Track shard direction** for an on-screen bearing, or **Reveal and plan shard** for an exact waypoint. Tracking is optional and lasts until the shard is collected, stopped, or the page reloads. Tap a nearby shard or use the nearby action to open the expedition panel, then collect it within 15 metres. Once all three are found, return to the village on foot and assemble a keepsake map within 30 metres. Each map adds a collectible note; assembling all five earns the Master Mapmaker title. Keepsakes are records, not navigation upgrades or actual map data.

For new levels, completing an expedition map is one of two ways to satisfy the island level challenge; the island mission is the alternative. Locked islands stay inaccessible until their levels are unlocked; earlier islands can be revisited at any time. Shards and completed maps save independently on this device, work offline after the shell is cached, and are included in full backups. Older backups without expeditions preserve current expedition progress. Damaged, unavailable or externally changed storage is not overwritten, and a warning indicates session-only progress.

## Install and offline use

Use the browser's Install/Add to Home Screen option (on iPhone/iPad, Safari Share → Add to Home Screen). Fullscreen can be requested with the HUD button where supported; browser and OS chrome vary. First open the app online on a secure origin (HTTPS or localhost) and leave it open until the install dialog or the Trails panel reports that offline assets are ready. Close older game tabs if an update is waiting. After that, the world, trails, projects, devices, scavenger hunt, fishing, gardens, kitchens, deliveries, wildlife, Erangel stories, beacon trail, island missions, expeditions, map, atlas and solar system can load offline on that same device and browser. Offline availability depends on browser cache/storage and may be lost if site data is cleared or evicted; no cloud sync is provided. Online and offline play use the same single-player game; there is no online room service or cloud account.

## Run locally

From `Animation/`:

```sh
node projects/planet-world/serve.mjs
```

Open the displayed URL or the Arena preview. All runtime Three.js, font and Earth artwork assets are local; a WebGL-capable modern browser is required.

## Vercel deployment

Import this repository in Vercel with the **Root Directory** left at the repository root. The root `vercel.json` builds and publishes the standalone Planet World site; no install command, backend, environment variables or Redis configuration is needed. Alternatively, an existing Vercel project can use `Animation/projects/planet-world` as its Root Directory; its local `vercel.json` builds the same site. Both configurations disable caching of the service worker so updates can be discovered. A Git push does not itself prove a deployment is live; check Vercel's deployment status and logs.

## Assets and scope

The atlas and solar views reuse Carrington's illustrative Natural Earth-derived/procedural Earth artwork, not photographic imagery or measured elevation; see `../carrington-event/assets/earth/CREDITS.md` and `provenance.json`. The archipelago uses original procedural terrain and simple Three.js geometry. The landing-page hero is an AI-generated concept illustration, not a gameplay screenshot; the destination cards show app views. No official PUBG map files or textures are included. The old standalone `archipelago/preview.html` remains an optional, non-playable design study; the main surface is `coast.html`.

## World roadmap

See [WORLD_TODO.md](WORLD_TODO.md) for the current world analysis, prioritized solo-game improvements and verification criteria.

## Tests

From `Animation/`:

```sh
node --test projects/planet-world/tests/*.test.mjs
npm test
npm run verify-lock
# Optional, after npm ci and installing Chromium or setting CHROMIUM_PATH:
npm --prefix projects/planet-world run test:browser
```

Visible lantern search crates, delivery posts and crates, fishing posts and wildlife perches have collision footprints. The related actions work from nearby, and their planned stops use clear approaches. If a newly visible quest object overlaps the player, the player is moved to nearby clear ground when possible.
