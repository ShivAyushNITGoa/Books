# Battle mode: staged status and acceptance gates

This document separates **implemented prototype behavior** from work that is not yet done. The battle arena is separate from the exploration archipelago and its existing guest-room API. Battle currently supports up to **eight**, not ten, players, on one continuously running server; exploration's ten-player ~1.4-second guest updates are a different, non-authoritative system. There are no official PUBG assets or faithful reproductions here.

## 1. Match lifecycle

See [BATTLE_STAGE1_PLAN.md](./BATTLE_STAGE1_PLAN.md) for the proposed Stage 1 implementation order, validation matrix and human-playtest gate.

**Implemented:** explicit per-player readiness, host start, cancellable five-second countdown, solo/duo/squad team limits, eight server-selected diagonal or cardinal aircraft routes with manual/automatic jumping and parachute deployment, steerable descent with a constant server-selected wind drift, a simple freefall pose and ground landing that avoids cover, grounded players and intact vehicles, three room-selected loot presets and region-constrained shuffled supply types at fixed locations (rifles remain fixed), a three-tier capacity-limited backpack with selected pickups and adjustable ammunition and supply drops, rifle grip and extended magazine attachments, two grenade slots, equipment and item/death drops, four server-generated nested zone phases with moving centers, current/next indicators and timed damage, health/armor and a separate ballistic plate slot, weapon knockdowns, interrupted four-second revives, bleedout, team wipe, team placements, player results, a ten-match in-memory room history, teammate-only named spectating and host return to room. An optional Guest test room supports one-person practice or a two-person duel. Zone damage eliminates knocked players immediately; vehicle destruction eliminates its occupant. Revives restore 35 health, and teammates cannot damage one another. The bounded room history survives rematches but disappears when the room expires or the process restarts; it is not an account history. Knocked players see a bleedout or incoming-revive countdown.

**Remaining:** realistic flight, variable wind and gusts, detailed freefall animation, rooftop landing and airborne combat; additional equipment and attachment types; richer loot generation and distribution balancing, more configuration and playtested zone pacing; more spectator options and physical-device validation; persistent cross-room rankings, detailed account result history and a lobby flow for disconnected or departed players. Knockdowns and revives need animation, feedback and balance playtests.

**Gate:** automated full-match tests for every team mode and interrupted or simultaneous transitions; physical-device inventory usability and browser/device tests for spectators; physical-device flight controls and landing tests; balance and exploit testing across multiple match sizes. Deterministic public-interface scenarios now cover both maps, all team modes and 2/4/8-player matches, as well as selected lifecycle and revive paths. They do not cover every interrupted/simultaneous transition or replace human and physical-device testing.

## 2. Combat and movement

**Implemented:** server-authoritative horizontal hitscan, cover, two weapons, ammunition, 1.4/1.9-second reloads, simplified armor, ballistic plates and healing, a third-person camera with basic cover avoidance, on-screen/touch controls, standing/crouching/prone with different speeds and horizontal hit radii, simple posture transitions and a stance-aware camera, a server-timed cosmetic-height ground jump with unchanged 2D collision and damage, a private server-confirmed hit marker, and a simple aim toggle with slower movement, server-calculated horizontal recoil, a recoil-reducing rifle grip, rifle semi/automatic modes and a basic server-simulated explosive grenade with cover-blocked blast damage. Gunfire remains hitscan, not bullet ballistics; there is no latency compensation or weapon animation system.

**Remaining:** more attachments and fire modes, richer aiming and recoil, bullet projectile trajectories, additional throwables, richer stance behavior, physical jumping/vault/climb/lean, animation state and camera/cover edge-case handling, additional audio/visual hit feedback and balance. Each must be server-validated and produce consistent animation without making the client authoritative.

**Gate:** hit, timing and collision tests at all stances; network latency/jitter tests; movement and animation reviews on physical devices; measured balance playtests.

## 3. Multiplayer and security

**Implemented:** a single-process 20 Hz authoritative simulation, ~250 ms HTTP client polling, per-tab reconnect while the same session remains alive (30-second expiry), optional room passwords, token hashing, input validation, basic direct-IP and session limits, coarse visibility filtering, liveness and optional protected aggregate metrics. Reload/navigation sends a zero-movement update; explicit leave clears the per-tab token. Passwords and tokens still need TLS and can be exposed to same-origin scripts or shared-browser users.

**Remaining:** a tested low-latency real-time transport with interpolation, prediction/reconciliation and lag handling; authenticated identity, matchmaking, regions, durable reconnection/session recovery, multi-instance routing/state ownership, moderation/reporting and comprehensive anti-cheat. Doors and weather are not simulated. Direct-IP limits are unsuitable behind an unconfigured shared reverse proxy.

**Gate:** authenticated integration tests, threat modeling and independent security review, latency/packet-loss and distributed failure tests, load/soak tests, regional deployment, observability/alerts and runbooks. An eight-player local HTTP smoke is not an internet-scale load test.

## 4. Maps and environments

**Implemented:** two original 230 m square flat arenas, static rectangular building cover, map-specific solid barricades, decorative trees, roads and a matching cover minimap. Exploration has separate stylized islands, hamlets and interiors; those maps are not battle arenas.

**Remaining:** larger combat-designed terrain, multi-storey playable buildings, roofs, functional doors/windows/stairs/fences, bridges and water crossings, cover and collision audits, landmarks, terrain/map consistency and original authored assets. Current arena buildings are solid boxes and decorative trees do not block bullets or players. Faithful PUBG map reproductions would require reliable references and appropriate rights; they are not claimed here.

**Gate:** collision/navigation tests across every structure and crossing, map-vs-world coordinate checks, spatial/audio sightline reviews, performance budgets and playtests on each original map.

## 5. Vehicles and interactions

**Implemented:** server-controlled one-seat land vehicles with simple movement, fuel consumption and refuelling, damage/destruction and player/vehicle collision blocking with clearance checks for entry and exit; a limited medkit drop. Foot players do not collide with other foot players, wrecks are non-solid, and collisions do not cause impact damage. They are not realistic physics or multi-passenger vehicles.

**Remaining:** multi-seat handling, realistic collision forces and recovery, boats/water physics, synchronized doors/windows/containers and consistent interaction/collision for environmental props.

**Gate:** multi-occupant, collision, exit, disconnect, destruction, refuel and recovery tests under packet loss, plus real-device controls/playtests.

## 6. Visuals, animation and sound

**Implemented:** original stylized geometry, basic animated avatars and an optional low-resolution rendering setting. No third-party official game assets are included.

**Remaining:** authored original models/materials/terrain, physically consistent lighting and weather, water/effects, full character rigs and weapon/vehicle animation, spatial sound, audio mixing, music and accessibility controls.

**Gate:** asset provenance, reproducible visual/audio review and frame-time/memory budgets on representative hardware.

## 7. UI, mobile and accessibility

**Implemented:** HUD, a fixed-slot inventory and nearby-item selector, squad roster, team-only directional pings, minimap/zone and an expanded north-up tactical map with zoom/pan and server-validated team ping placement, touch movement and actions, match messages/results, configurable look sensitivity and render scale stored locally. Directional ping is a server-computed point 30 m ahead; map pings use a selected or typed in-bounds coordinate, share its cooldown and expire after ten seconds.

**Remaining:** a more extensive inventory, richer map marker types and customizable control layout, controller/remapping, subtitles, color/visibility settings, training and onboarding. The current events are text, not a full kill-feed or subtitle system.

**Gate:** keyboard, touch, controller, screen-reader and contrast reviews; physical-device usability testing and accessible defaults.

## 8. Accounts and live operations

**Implemented:** guest rooms and ephemeral, room-scoped match history only.

**Remaining:** secure accounts, consent/privacy and friends, parties, durable stats/history, support, moderation, analytics, tested backups and incident response. Rankings, seasons and cosmetics are optional future product decisions, not implemented.

**Gate:** legal/privacy review, security and abuse review, data retention/deletion and restore tests, support and operations staffing before public launch.

## 9. Performance and production quality

**Implemented:** local unit/integration tests, an eight-player HTTP test, reproducible two-browser desktop/mobile smoke, CI tests/build, basic metrics and visibility filtering. CI runs a hosted browser; it is not a physical device.

**Remaining:** low-end device profiling, streaming and LOD, asset/memory budgets, network and device matrix, soak/security/usability tests, playtesting and production deployment/rollback capacity planning and cost ownership.

**Gate:** measured targets and signed-off testing per deployment region and device class; a build alone is not proof of production readiness. See `BATTLE_OPERATIONS.md` for current deployment constraints.
