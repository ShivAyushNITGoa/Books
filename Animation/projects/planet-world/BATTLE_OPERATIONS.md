# Battle prototype: architecture and production gaps

## What is implemented

- `battle-server.mjs` serves the project and `/api/battle` from one Node process, with a 50 ms simulation tick. `/healthz` returns a basic liveness response. `PORT` changes the listener; `BATTLE_ROOM_LIMIT` bounds simultaneously stored rooms (default 500, allowed 1–5000).
- `server/battle-engine.mjs` is authoritative for movement, cover collision, pickups, armor, hitscan damage, healing, single-driver vehicles, shrinking-zone damage and win conditions. Inputs expire after 800 ms, sessions after 30 seconds, rooms eventually expire, and player actions have basic rate/cooldown limits. Tokens are random and only their hashes are stored in memory.
- `battle/maps.js` is the shared source of original arena layouts, collision geometry, loot and weapon values. `battle/client.js` renders the same cover and sends inputs; it cannot directly set health, position or loot.
- Eight players maximum, with solo or four manually selected squads. No friendly fire, no squad revive. Client updates use HTTP polling; 20 Hz simulation is not a 20 Hz client update rate. A 1-second maximum catch-up limits simulation work after a stall and can slow movement or zone damage under overload.
- `tests/battle.test.mjs` exercises a complete simulated two-player combat match, collisions, loot, teams, vehicle interaction, zone, server-side input validation, credentials and the HTTP handler. The desktop/mobile browser smoke test also joined two sessions, moved, picked up rifles and ended a match by forfeit.

## Safe preview deployment

The existing static Vercel configuration cannot host the ticking in-memory process. For a trusted preview, host `node battle-server.mjs` as a **single long-lived instance**, bind `0.0.0.0`, terminate TLS at a reverse proxy, and route both static pages and `/api/battle` through the same public origin. The browser never calls `localhost`. Set `BATTLE_ALLOWED_ORIGINS` to a comma-separated list of exact HTTPS origins when hosting publicly; when set, requests without an allowed Origin are rejected. Rate limiting uses the direct socket IP, so a proxy may make many users share the same limit; do not trust forwarded IP headers without configuring a trusted proxy. The exploration `/api/world` uses the existing local or configured Redis store independently. Secrets for Redis should be environment variables, never checked in.

## Not production-ready

- There is no authenticated account system, privacy, moderation, anti-cheat, ban system, matchmaking, replay, access control or encryption at rest. Room codes are not passwords. All player positions are included in snapshots, so a modified client can see opponents. Origin filtering and rate limiting do not solve these problems.
- No distributed room ownership, persistent match state, recovery, orchestration, regional fleet, DDoS protection, autoscaling, resource isolation, telemetry or incident response. A process crash loses all sessions; running more than one process without sticky room routing splits matches. `BATTLE_ROOM_LIMIT` is a memory guard, not evidence that the process can safely handle that many rooms.
- Polling, unlagged hitscan, no prediction/reconciliation, very basic movement and vehicle handling, no vehicle damage, loot respawn, anti-automation or spectator tools. Real-device and high-concurrency latency/load testing have not been performed. No promised FPS, concurrency or deployment SLA.
- To move toward release: implement a properly secured authoritative real-time match service with room-to-instance routing, authentication and short-lived tickets, interest management, observability, rate limits at a trusted edge, encrypted transport, threat modeling, moderation, load/soak and penetration tests, and an audited deployment and rollback process. Balance and playtest on actual devices before expanding player counts.
