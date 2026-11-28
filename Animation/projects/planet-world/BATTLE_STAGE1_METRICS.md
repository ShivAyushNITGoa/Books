# Stage 1 loot-access survey

This is an automated geometry baseline, **not a human playtest or balance approval**. Run `node scripts/battle-loot-survey.mjs` from this directory to reproduce it. It checks both maps, all three presets and seeds 1–40. Starting points are the eight authored spawn areas, not measured airborne landing positions. A cardinal 2 m grid flood fill checks the player footprint and step midpoint; a pickup is reachable from a grid point within 4 m with line of sight. Distances include rounding the start onto the grid and are approximate path lengths, not elapsed time. Vehicles, player congestion, timing, encounter risk and live route/wind variation are excluded. A coarse grid can overestimate a shorter walk.

Observed minimum–maximum nearest-item distances across the surveyed starts, seeds and presets (metres):

| Map | Rifle / rifle ammo | Medkit | Armor | Upgraded backpack |
| --- | ---: | ---: | ---: | ---: |
| Meadow | 5–13.4 | 31–191.4 | 31–191.4 | 21–87.4 |
| Mesa | 5–13.4 | 31–193.4 | 31–193.4 | 21–87.4 |

Every tested category was reachable from each sampled start. The unit test uses a deliberately broad 250 m regression ceiling to detect inaccessible or grossly displaced loot; **it is not a fairness target**. The 193.4 m medkit worst case deserves human investigation before accepting Stage 1 balance. The generated supply layout is bounded and east/west-balanced in item counts, with each medkit and armor pair also split north/south, not guaranteed equitable for every landing point. Match duration, landing-to-first-loot time, zone deaths and physical-device usability still require observed human matches.

Before north/south repair, the same survey measured worst cases of 237 m to a medkit and 235 m to armor on both maps. The repair reduced these path proxies, but it does not establish acceptable gameplay timing.
