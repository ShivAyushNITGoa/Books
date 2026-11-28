# Planet World

Planet World is a browser-based, installable 3D exploration prototype with a playable archipelago, an orbital atlas and a solar-system view. It is not a full planet simulator or a photorealistic game.

## The playable archipelago

The main **coast.html** surface is a finite **13 × 13 km** world. Thirteen separately laid-out islands sit in one connected ocean. Each has its own terrain palette, central landmark, neighbourhood homes, two satellite settlements, denser regional vegetation and a southern pier. Each island now also has two named residential hamlets, with eight additional furnished, enterable homes apiece, walking lanes, gardens, market shelters and local-themed details. Terrain is gently graded around these neighbourhoods. Small rocks, shrubs, barrels, market shelters and other decorative props are non-solid. The forest-detail setting controls the draw distance for both trees and these landscape details. The islands are original, scaled-down interpretations inspired by:

- PUBG: BATTLEGROUNDS' Erangel, Miramar, Sanhok, Vikendi, Karakin, Paramo, Taego, Deston and Rondo, plus the retired Haven;
- PUBG Mobile's Livik and Nusa, plus the Livik-based Aftermath variant.

These are **not the official PUBG maps**: the geography, scale, structures and object placements are fictional, simplified and not faithful reproductions. Event modes, Metro Royale, Arena and other non-battle-royale maps are not included. The world remains stylised and procedural. Homes have enterable, furnished single-storey interiors, with regional variants and collision around walls and major furnishings. Some decorative props and landmark structures have no collision. Snow, jungle, desert, urban, garden, industrial, resort and volcanic areas have distinct visual treatments, but this is not a photorealistic reconstruction or a combat game.

Two civic districts on Erangel and Deston add a city square, homes, and enterable schools, hospitals, markets and libraries. Each island also has two new named, explorable themed sites, from Erangel’s windmill and orchard to Miramar’s solar station, Sanhok’s shrine, Vikendi’s snow station, Taego’s rice garden, Rondo’s tea garden, Deston’s substation, Paramo’s monitoring camp, Karakin’s well, Haven’s freight yard, Livik’s sawmill, Nusa’s market and Aftermath’s relief station. They are original fictional scenery, not official map recreations or simulated services; nearby Field notes describe them. Choose a destination by island, landmark, outpost, hamlet, themed site, pier or civic place, or enter coordinates. The civic buildings are exploratory scenery, not simulated services. **Walk / sail there** plans a physical route: it walks to the source pier, boards the boat there, sails through the shared sea, docks at the destination pier and walks onward. The boat must actually be at the source pier; **Boat recovery** is an explicitly instant shortcut for moving it there. The guide can also walk/swim locally; routes up to 3 km are supported and may be blocked by terrain or objects. An island shortcut explicitly teleports the player; normal guided movement does not. Manual boarding requires proximity, sailing requires deep water, and a nearby pier can be reached with assisted docking. Leaving a boat allows swimming. Player and boat positions reset on reload.

**Fly camera there** flies above the terrain, then hovers at the destination; Land camera returns to clear ground. Free flight is constrained to the square world and an altitude ceiling. Fast movement samples the terrain along its path, but neither the flight camera nor the third-person camera avoids roofs, trees or other scenery. The map point and coordinate actions may select water, where landing is not allowed.

The expanded **1024 × 1024 world map** is a top-down rendering of the same generated terrain, island structures and vegetation, not a satellite photograph. Drag to pan, pinch or use the zoom buttons, and tap a marker or open coordinate; the place selector and My position shortcut make navigation easier on smaller screens. Civic, hamlet and themed-site markers and labels appear at closer zoom levels. Choose travel after selecting a destination. Land is also streamed at higher resolution around the player, so close-up terrain detail can differ slightly from the map's full-world terrain mesh. The smaller map follows the player or shows the whole archipelago. The world, labels and selectable positions use the same X/Z coordinates. User-placed objects are visible on the expanded map after it refreshes. Weather, sky and time of day are local to each browser.

The previous 400 × 400 km connected landscape and its 1,070 sites remain separately available at **legacy-coast.html** (linked in the landing-page footer), so old coastal and river objects and old saved places can still be accessed. Its geometry and saved coordinates are not migrated into the new world. The standalone river view, orbital atlas and solar system also remain separate pages.

## Controls, editing and storage

- Drag the scene to look. Use WASD or arrows to move; hold Shift to move faster. On foot the movement stick moves forward on up and backward on down. Its horizontal default intentionally remains reversed: right moves left and left moves right. The optional directional pad and keyboard directions are not reversed. No RUN button is present.
- Quick on-screen buttons toggle view, flight, boat boarding, camera level, turning and stopping guided travel. Flight and boarding obey the same restrictions as their menu actions.
- Customize stick placement, size, dead zone, look sensitivity, axis reversal and visibility under **World menu → Controls**; choices persist locally. The directional pad has turn controls. During flight, R/F or the touch UP/DOWN controls change altitude.
- Place, move, rotate, remove, export and import up to 120 palms, rocks, benches or lanterns under **World settings**. Placement checks land, the player, trees, central building collision footprints and other placed objects. Imported objects are validated but not checked against one another or other scenery. Edits are local, not shared online. Existing saved objects and places retain their coordinates after world updates; newly added scenery can overlap them, so move an object or choose a nearby point if needed.
- Save up to 100 named archipelago locations in the navigation panel. Archipelago objects and places have **new, separate localStorage keys**; old-world datasets are not overwritten. Avatar style, controls and sky settings are shared with the older surface. Browser storage can be unavailable or cleared; export backups.
- The atlas **Export world** backup includes the atlas, legacy river/coast objects and settings, old saved places, and the archipelago objects and saved places. Import validates before replacing data. Older backups that lack archipelago fields leave current archipelago data untouched. The archipelago object editor also has its own import/export. Avatar, controls, live player/boat position and online rooms are not included. Close other tabs before restoring a backup.

## Explorer and online rooms

Use **Explorer** to customize the avatar or enable third-person view. In **Online world**, enter a 3–20 character guest username and a room name of up to 19 lowercase letters, numbers or hyphens, then join the same room as your friends. Rooms support up to ten active explorers, with position, avatar, wave and temporary text chat updated approximately every 1.4 seconds; players become visible within 500 m and expired sessions leave after roughly 25 seconds. The player list can select another person's last position as a destination. The new client prefixes room names internally to distinguish the new world from ordinary legacy rooms. Shared edits, boat state, weather and saved places are not synchronized.

**Guest usernames are not authentication.** Names are unique only among active users in a room and can be impersonated when free or in another room. Positions are client-reported; rooms are not private passwords. There is no password account, moderation, anti-cheat, voice chat or rate limiting. Use only with trusted people; do not share sensitive information. An unmoderated public deployment needs additional security. Polling may incur Redis request charges.

## Install and offline use

Use the browser's Install/Add to Home Screen option (on iPhone/iPad, Safari Share → Add to Home Screen). Fullscreen can be requested with the HUD button where supported; browser and OS chrome vary. After the app has loaded online once and its service worker has cached the public assets, the world, map and atlas can load offline. Online rooms still require a network connection and configured server. API traffic is never cached.

## Run locally

From `Animation/`:

```sh
node projects/planet-world/serve.mjs
```

Open the displayed URL or the Arena preview. Without Redis environment variables this server uses a temporary, single-process in-memory room store suitable for multiple tabs on that server, not for multiple instances. All runtime Three.js, font and Earth artwork assets are local; a WebGL-capable modern browser is required.

## Vercel deployment

1. Set the Vercel **Root Directory** to `Animation/projects/planet-world`. The included `vercel.json` pins the framework to Other (`framework: null`), runs `node vercel-build.mjs`, publishes `output/`, and bundles `/api/world` as a separate Node function. Assets and their notices are included in the project root.
2. For online rooms, configure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` as Vercel environment variables, then redeploy. Never commit or share the token. The API returns a configuration error if either is missing; function memory is not used as a shared store. Redis Lua enforces room capacity and expiration atomically.
3. After deployment, open the site in two independent sessions and join the same room. The single-player world works without Redis. A Git push does not itself prove a deployment is live; check Vercel's deployment status and logs if necessary.

## Assets and scope

The atlas and solar views reuse Carrington's illustrative Natural Earth-derived/procedural Earth artwork, not photographic imagery or measured elevation; see `../carrington-event/assets/earth/CREDITS.md` and `provenance.json`. The archipelago uses original procedural terrain and simple Three.js geometry. The landing-page hero is an AI-generated concept illustration, not a gameplay screenshot; the destination cards show app views. No official PUBG map files or textures are included. The old standalone `archipelago/preview.html` remains an optional, non-playable design study; the main surface is `coast.html`.

## Tests

From `Animation/`:

```sh
node --test projects/planet-world/tests/*.test.mjs
npm test
npm run verify-lock
# Optional, after npm ci and installing Chromium or setting CHROMIUM_PATH:
npm --prefix projects/planet-world run test:browser
```

## Experimental battle prototype

`battle.html` is a **separate**, small-player battle prototype, not a PUBG recreation and not part of the exploration saves. It uses two original flat **230 m × 230 m** arenas with solid cover. Two to eight people join a room; the first player chooses the arena, solo/duo/squad mode and an optional 8–64 character shared room password. The first player is the host. Share the room code and password privately and use TLS when connecting remotely. In duos and squads, choose team numbers before joining (at most two or four people per team). Every player must ready up; the host starts a five-second countdown when there are at least two opposing teams. Leaving or unreadying during the countdown cancels it. After the match, the host can return everyone still connected to the same room and ready up again; anyone may leave. There is no solo bot.

The dedicated match process simulates movement at 20 Hz and clients send inputs/poll approximately four times per second. The server owns positions, collision, loot, ammunition, hits, health, vehicles, zone damage and the winning team. Players start aboard an aircraft with a pistol. Press J or the on-screen button to jump and press it again to deploy the parachute; steer with the same movement controls. The canopy deploys automatically at 45 m, and remaining passengers jump automatically at the end of the 20-second fixed diagonal route. Landing avoids solid cover. After landing, find a rifle, ammunition, armor, medkits or fuel cans, and use the single-seat vehicles. Each rifle spawn has a separate ammo stack; press E to collect one eligible nearby item or open inventory to choose exactly what to pick up. Fuel is consumed while moving; carry a can and refuel while driving. Vehicles have health; destroying an occupied vehicle eliminates its driver. Teammates cannot damage one another’s occupied vehicles. The server chooses four nested safe circles per match. After aircraft departure, each phase holds then closes: 45/35, 20/35, 15/30 and 10/25 seconds (hold/close), reaching radii of 115, 75, 40 and 18 m. The center can move; pale marks the current circle and gold marks the next. The HUD shows the stage and time remaining. Outside the current circle, grounded players take 2, 4, 6 or 10 health per second by phase, then 12 per second in the final circle; airborne players are exempt. Fire is a simplified horizontal hitscan; cover blocks shots and squadmates cannot damage one another. Reloads take 1.4 seconds for the pistol and 1.9 for the rifle; healing is immediate. In duo/squad matches, a player with a standing teammate is knocked rather than immediately eliminated by a weapon hit. A nearby teammate can use interact to begin a four-second revive; movement, damage, separation or loss of either player interrupts it. Knocked players bleed out after 20 seconds; an enemy can finish them, and a team with no standing member is eliminated. The result screen shows match-only placement, survival time, damage, eliminations, shots and revives. The aircraft and parachute are deliberately simplified: there is no airborne combat, fall damage, wind, rooftop landing or real flight physics. The inventory has fixed pistol and rifle slots, individual ammunition reserves, armor, medkits and fuel cans—not a general-purpose backpack, attachment or crafting system. There is no spectating, ballistics, audio or progression. Models and visuals remain stylized. Small decorative grass and trees are visual only; cover blocks movement and shots.

**Run battle locally** from `Animation/projects/planet-world`:

```sh
node battle-server.mjs
# Open http://localhost:3480/battle.html on two browsers/devices.
# Set PORT to choose a different port.
```

The same server also serves the exploration pages. In Arena, use its live preview URL, not `localhost` on a separate device. Desktop: WASD to move, drag the scene to turn, click or Space to fire, E to pick up/enter/exit, R to reload, H to heal, Q to switch, F to refuel while driving, G to drop a medkit, P to ping 30 m ahead for your team, J to jump or deploy your parachute, and I to open inventory. On touch devices, drag the stick to move, drag the scene to aim, and use the on-screen actions. Use works near loot, an unoccupied vehicle or a knocked teammate. Inventory lists each carried slot and reachable item; equip or drop weapons, drop up to 24 reserve rounds at a time, use or drop a medkit, and drop fuel or armor. Armor must be dropped before another vest can be equipped. Ammunition, medkits and fuel have per-type limits; a partially collected ammo stack remains on the ground. Weapons retain their loaded rounds when dropped, and an empty weapon can still be equipped. Dropping both weapons leaves you unarmed. Ground eliminations drop the player’s carried items; an airborne disconnect does not. The match continues while inventory is open. Team pings appear on the minimap for ten seconds. Players initially face toward the center; steer during descent and after landing. The join screen has look sensitivity and low-resolution options, saved on the device.

**Deployment and limitations:** the battle mode requires this continuously running Node process and does **not** work on the existing Vercel serverless deployment; `/api/battle` deliberately returns 503 there. The existing Vercel exploration experience is unchanged. The battle server stores rooms only in process memory: a restart loses matches, and multiple instances cannot share rooms. Guest names are unverified, room codes alone are not private, and session credentials are kept in per-tab session storage to reconnect that tab for up to 30 seconds. Explicitly leave to clear them; do not use a shared/untrusted browser. Opponent locations are filtered by distance and cover, but visible opponents, squad locations, roster and match events still reach clients; this is not comprehensive anti-cheat. Server checks, basic rate limits and hashed session tokens are not comprehensive anti-cheat or security. Use with trusted testers only; do not expose it as a public production service. HTTP polling is a prototype transport and not competitive-grade networking. See `BATTLE_OPERATIONS.md` for the production gaps and deployment guidance. The static battle shell may cache offline, but a match always needs the dedicated server.

**Inventory limits:** each ammo reserve holds up to 144 rounds, with up to three medkits and two fuel cans. Generic ammo supplies the equipped weapon (or pistol ammo when unarmed). Items require line of sight and must be less than 4 m away. Inventory manipulation is disabled while airborne, knocked down, in a vehicle or reviving. To prevent unlimited room growth, manual ground drops stop at 128 live items; picked-up items are removed, and death drops have a separate higher cap. All items and counts reset on rematch and are not persisted.
