# Stage 1 completion plan: strengthen the playable prototype

## Purpose and scope

Deliver a more reliable, better-balanced **2–8 player, single-process prototype** across solo, duo and squad modes. This plan covers the five Stage 1 areas: full matches and interrupted transitions; loot, equipment, attachments and backpack capacity; item splitting and spectator/lobby flows; flight and landing; and zone/loot/balance playtesting. It does **not** claim production readiness, durable accounts, rankings, multi-instance recovery, independent security review or physical-device validation. Those remain later-stage work.

All quantities and targets below marked *proposed* are design defaults to validate, not established balance facts. Revisit them after baseline testing. Any change to the approved scope should be recorded with its rationale and tests.

## Implementation status (27 November 2026)

**In progress; Stage 1 is not complete.** The baseline below describes the behavior when this plan was written. Implemented since then: deterministic public-interface match scenarios for both maps, every mode and 2/4/8 players, selected lifecycle and team revive flows; quantity drops and partial pickups for supplies; ground-death drops that preserve inventory even when the manual item pool is full; eight diagonal/cardinal routes and a bounded safety-checked landing search. Tests sweep all routes on both maps with two opposing winds and exercise an injected no-safe-candidate failure. If that finite search finds no candidate, the player is eliminated; airborne eliminations do not drop inventory.

Additional implementation: Guest test rooms allow one-player practice without bots or false wins, or a two-player duel. Three backpack tiers use 20/30/40 units with capacity-aware partial pickups and safe upgrade/drop behavior; the rifle supports a detachable 36-round magazine. Supplies shuffle within east/west regions, and map-grid tests check that all loot anchors are reachable; this is not proof of competitive fairness. Spectators can select living teammates by name, with server validation and fallback. Automated tests cover the new behaviors and selected transition precedence.

Still required: broader lifecycle/simultaneous-transition and retry/conservation coverage, a measured match-timing baseline and the human balance playtests including physical mobile. A reproducible grid-based loot-access survey is recorded in [BATTLE_STAGE1_METRICS.md](./BATTLE_STAGE1_METRICS.md); its 193.4 m worst-case medkit distance requires review rather than an assumed fairness pass. Scope decisions: equipped attachments do not consume backpack units, and the new magazine is the selected attachment increment (a sight is not implemented). Backpack, loot and spectator behavior remains prototype quality. Automated browser emulation is not physical-device or human validation. No balance or Stage 1 completion claim is made.

## Current baseline, verified against the repository

- The match engine (`server/battle-engine.mjs`) is authoritative, ticks at 20 Hz and uses approximately 250 ms client HTTP polling. Inputs expire after 800 ms; sessions expire after more than 30 seconds without activity. A tick catches up at most one second of simulation after a stall, while wall-clock timers continue.
- Rooms support up to eight guests, manual team selection, ready checks and a five-second countdown. A surviving host can return a finished room to its lobby. Explicit leave removes the participant; joining a match already in progress or in the finished state is currently rejected. Reconnect uses the same tab/session and process; a restart loses rooms and the last ten in-memory room results.
- There is an aircraft-to-victory solo engine test, isolated duo/squad transition tests, an eight-player HTTP join/input/forfeit smoke, and desktop/mobile-emulated browser smoke. Many engine fixtures deliberately set positions or state after flight; they are valuable edge-case tests but do not prove an end-to-end duo/squad match or human usability.
- Inventory has fixed pistol/rifle slots, separate reserves capped at 144 rounds per weapon, three medkits, two fuel cans, two grenades, armor, a ballistic plate and one rifle grip. Ammo supports chosen drop quantities; other stackable items drop one at a time. The 128-item manual drop and 256-item death-drop limits bound room state. At the death limit, existing `addLoot` can refuse items while `dropOnDeath` clears inventory: **preservation under saturation needs an explicit fix**, not just new UI.
- Loot shuffles supply types over authored locations; eight rifle/ammo pairs remain fixed. Three presets change ammunition quantities and medkit count. This preserves totals, but does not guarantee equitable reachable supplies or establish balance.
- Four diagonal plane routes last 20 seconds. Flight begins at 120 m; freefall descends at 20 m/s until automatic deployment at 45 m, canopy descends at 9 m/s, and constant server-selected wind causes 1 m/s freefall or 2 m/s canopy drift. Landing searches for clearance; its final fallback is a spawn, which is not a proof of safe placement in every saturated state. Buildings are solid 2D boxes, not playable roofs.
- Four nested zone phases currently hold/close for 45/35, 20/35, 15/30 and 10/25 seconds, reaching the final circle at 215 seconds after aircraft departure. Grounded players take phase damage; airborne players are exempt. These numbers have not been established as fair through human playtests.
- Spectators can follow living teammates only; visibility follows that teammate, with no opponent positions or loot when there is no observer. The tactical map displays friendly markers and permits validated team pings, not enemy/loot plotting.

## Proposed delivery order

### 1. Establish baseline and a deterministic match harness

**Work**

1. Freeze the current behavior with a readable scenario harness using injected clock and random sources. Advance time in normal 50 ms steps and refresh only the sessions that should remain connected; test stalls separately so the one-second catch-up cap is not mistaken for ordinary simulation.
2. Add end-to-end scenarios starting from public join/update/leave operations, without directly teleporting players or changing health/inventory for the principal match paths. Use isolated state fixtures only for otherwise hard-to-reach boundary cases, and label them as such.
3. Exercise both maps and each mode at minimum/representative/full sizes: solo 2/4/8, duo 2/4/8 with at least two opposing teams, and squad 2/4/8 including 4-v-4. Include at least one complete aircraft-to-result-to-rematch scenario per mode and real HTTP coverage of representative flows.
4. Record a baseline for match duration, landing-to-first-loot time, equipment access and zone deaths; measure rather than infer these from constants.

**Transition matrix**

- Host/non-host departure or timeout during lobby, countdown, active match and results; transfer host deterministically and cancel countdown where appropriate.
- Unready/re-ready at countdown boundaries; simultaneous leave/start; player reconnect just before, at and after expiry; explicit leave versus temporary network loss; all players leaving; process restart as an explicitly unrecoverable case.
- Knock, finish, revive success and cancellation by movement, damage, range, line-of-sight, disconnection or team wipe; bleedout versus revive completion at the same boundary. Specify and test the chosen precedence rather than rely accidentally on player iteration order.
- Simultaneous grenades, zone deaths, last-team wipes and draws; death/leave while airborne or driving; reload/throw/death transitions; idempotent result recording, placements, retained departed-player statistics and rematch resets.
- Delayed, duplicated and reordered inventory/action requests, stale credentials and dropped responses. Define which actions are retry-safe; do not assume the current HTTP protocol deduplicates requests. Validate inventory mutations atomically even though an update currently processes movement input before its action.

**Gate:** Automated scenarios pass repeatedly with fixed seeds; each participant has one final result and placement; no duplicate wins, drops or match histories; every time-bound transition has documented precedence. CI continues to run unit/integration, build and browser smoke tests.

### 2. Inventory, stack splitting and death preservation

**Proposed prototype design**

- Keep two weapon slots and separate worn armor/plate slots. Add a server-owned backpack with three capacity tiers, retaining existing per-item caps initially. A *proposed* capacity unit system: base 20, upgraded 30 and 40 units; each ammo type costs one unit per started 12 reserve rounds, medkits and fuel cans two each, grenades and loose attachments one each. Equipped weapons, worn armor/plate and equipped backpack are outside this shared capacity. Starting 48 pistol rounds therefore fit the base backpack. These values require balance review.
- Pickups may take only what fits; the remainder stays on the ground. Capacity upgrades must be server-controlled. Reject a downgrade/drop that would exceed the resulting capacity, with a clear reason; do not silently delete excess. Client snapshots show capacity, per-type limits and the reason an action is unavailable.
- Extend selected-quantity drops to medkits, fuel and grenades (one through current count). Preserve the existing no-quantity behavior for old clients and the existing ammo behavior. The server validates integer quantities, ownership, capacity and action state before mutation. Equipped or uniquely durable items remain individual objects, not a count that loses durability or attachments.
- Define a conservation-safe bounded death-drop design before enabling larger bags. One option is a bounded, server-owned death container reserved per match participant, separate from the manual-drop limit; its entries retain exact quantities, loaded rounds, armor/plate durability and attachments. Pickups consume or partially consume entries transactionally. Bound container count, entry count and lifetime; verify that a full ordinary ground-item pool cannot silently erase death inventory. If a different design is selected, it must provide the same conservation and resource bounds.
- Add a small, explicitly specified equipment/attachment increment, not an open-ended catalog. Candidate: a rifle extended magazine and a selectable sight, each with server-validated compatible slots, pickup, detach, transfer and death behavior. Specify magazine detachment when the loaded count exceeds the smaller capacity: retain rounds without duplication or loss, or reject detachment until legal. A sight must not grant unvalidated accuracy or expose hidden information. Final effects and spawn frequencies are balance decisions, not claims of realistic weapons.
- Update the inventory panel for keyboard/touch quantities, capacity feedback, nearby partial stacks and attachment state. Keep the match running and preserve existing action-state restrictions.

**Gate:** Property/integration tests prove item and quantity conservation across pickups, partial pickups, split/drop, equip/detach, reload, death, disconnection and rematch, including both ground-item limits and full containers. Invalid, stale, forged and competing requests cannot duplicate or silently destroy items. Browser smoke covers desktop and emulated touch; physical-device review remains a separate human gate.

### 3. Loot distribution and configuration

**Work**

1. Define a versioned server-side loot table for both maps and all three presets. Preserve rifle/ammo availability while introducing the selected backpack/equipment/attachment items; document totals and any intended rarity.
2. Replace unconstrained supply shuffling with seeded, bounded placement rules. Use authored legal anchors and path-aware regions to reduce clustering; check clearance and reachable paths, not straight-line distance alone. Do not expose hidden loot or the future seed in client snapshots.
3. Specify fairness as measurable availability from representative reachable landing zones, not a promise of identical gear for every player. Record worst-case and distribution of travel-to-weapon/ammo/healing/backpack, compare maps and presets, and establish thresholds *before* the final balance run.
4. Add deterministic seed sweeps and failure diagnostics for inaccessible or over-clustered layouts, counts, paired ammunition, map coverage, item caps and reset. Verify contested pickup has one winner and cannot duplicate items.
5. Keep host configuration narrowly bounded and validated; retain the room's preset across rematches and regenerate layout per match. Do not present randomized layouts as playtested merely because seed tests pass.

**Gate:** Every generated layout in the agreed seed suite meets documented reachability/count invariants on both maps, and human playtests find no unresolved critical early-loot starvation or consistent map/preset disadvantage.

### 4. Flight, wind and landing

**Work**

1. Expand from four diagonal routes to a bounded catalog, *proposed* at least eight routes including cardinal crossings. Validate entry/end bounds, center/arena coverage, route duration and reproducibility; publish only the current route.
2. Improve server-owned wind/steering with a bounded, deterministic per-match wind profile, including optional gradual changes/gusts. Describe direction and current drift in the HUD. Test frame-step transitions, manual/automatic deployment, stale input, boundary clamping and the documented server-stall catch-up behavior. Do not call this realistic atmospheric physics without evidence.
3. Improve landing choice and feedback: show meaningful route/altitude/wind cues and safe-ground landing; ensure multiple players landing together reserve non-overlapping positions in deterministic order. Define a bounded, explicit failure policy if no safe point exists instead of silently teleporting into an occupied fallback or allowing indefinite airborne immunity.
4. Validate every route/map under both early and late jump, manual and automatic canopy, opposing wind and clustered landings. Measure reachability of representative loot and the remaining time before the first zone closure.
5. **Scope boundary:** Existing buildings are solid 2D boxes. True rooftop landing would also require height-aware collision, cover, shots, grenade interactions, exits and navigation. Do not ship visual-only roof landings that break those rules; schedule that coupled work in the map/combat stages unless this dependency is explicitly brought into Stage 1. Airborne combat is likewise deferred unless separately specified and tested.

**Gate:** No invalid or overlapping ground landing in the agreed route/wind/seed suite; client cannot inject altitude or position; an exhausted safe-space search has a tested non-exploitable outcome. Desktop and emulated touch smoke pass; physical-device flight review and human landing assessment are still required.

### 5. Spectator and lobby flows

**Work**

- Retain team-only live spectating as the default privacy boundary. Add an explicit teammate selector and clear states for target disconnect, knock, death, no living teammates, team wipe and match end; automatically fall back without exposing an opponent viewpoint. Verify snapshots, world objects, minimap and tactical map against the selected observer.
- Provide a clear eliminated-player choice to keep watching, wait for results/rematch or explicitly leave. Label the 30-second same-tab reconnect window, and explain expired sessions, restart loss, host transfer and inability to rejoin an active match. Never treat a room password as authenticated identity.
- Design a safe post-match/lobby path for departed or newly arriving players. A *proposed* approach is admission after match finish or after the host returns to lobby, subject to password, capacity and name/team validation. A post-match entrant must not enter the completed match's result set or be shown a false personal victory. Do not permit mid-match re-entry or enemy/free-camera spectating without an explicit policy and privacy tests.
- Test host leaving at each transition, spectator target changes, reconnect before/after expiry, abandoned rooms, full-room behavior and rematch readiness resets through HTTP and browser UI.

**Gate:** No unauthorized opponent viewpoint or hidden world-state leakage in tested transitions; post-match entrants never alter frozen results; controls give clear outcomes and do not trap users in an expired session.

### 6. Human playtest and balance iteration

**Preparation**

- Use a trusted, single-instance TLS-protected preview and obtain testers' consent. Do not treat room passwords or client filtering as comprehensive security. Avoid collecting tokens, IP addresses, passwords or unnecessary personal data in playtest notes.
- Before sessions, agree on measurable goals and a simple event/observation sheet: mode/map/preset and seed, player count, device/browser, landing and first-loot timing, first engagement, zone phase/deaths, match length, backpack/loot friction, revive outcomes, disconnects, severe defects and perceived fairness. Record limitations and any server stall; distinguish automated simulations from people playing.
- *Proposed minimum exploratory matrix:* at least one human match for each of 2 maps × 3 modes × 3 presets (18 matches), including minimum-size and full 8-player matches, and both desktop and physical mobile participants. This is an exploratory minimum, not statistically sufficient proof of balance; recruit enough people to run valid opposing teams and repeat problematic configurations.

**Review and acceptance**

1. Review actual timing distributions and player feedback against pre-agreed targets; identify outliers by map, player count and route. Compare zone pressure with landing and loot times, not match length alone.
2. Triage crashes, unfair placement, lost/duplicated inventory, privacy leaks and blocked progression as release blockers. Prioritize balance changes by observed impact; record parameter changes and their rationale.
3. Rerun affected automated suites and repeat human matches on changed configurations. Keep before/after results and unresolved issues; do not declare balance validated from bots, browser automation or one session.
4. Stage 1 is complete only when the agreed automated gates pass, the exploratory human/device matrix has actually been run and reviewed, and no critical Stage 1 issue remains open. If people or devices are unavailable, mark implementation **ready for playtest**, not Stage 1 complete.

## Cross-cutting implementation and validation rules

- Maintain server authority over positions, health, equipment, loot, capacity and transitions. Keep opponent/loot visibility and team-only spectator restrictions intact.
- Prefer small increments: tests and lifecycle fixes first; then inventory/death preservation, loot, flight, lobby/spectator, and playtest-driven balancing. Each increment updates `README.md`, `BATTLE_ROADMAP.md` and `BATTLE_OPERATIONS.md` as behavior changes.
- Validate with `npm test`, `npm run build` and the optional Playwright/Chromium `npm run test:browser` in `Animation/projects/planet-world`; run `npm test` and `npm run verify-lock` in `Animation` when relevant. Browser emulation is not a physical-device test.
- Maintain the existing authenticated-session and room-state limitations in documentation. Additional security measures or durability should not be described as a full production account or anti-cheat system.
- Avoid new large generated artifacts or datasets in Git; record compact, anonymized results and reproduction seeds.

## Decisions to confirm before implementing the associated increment

1. Accept or revise the proposed backpack tiers/unit costs and the two example attachment types.
2. Choose the saturation-safe death-container design and a bounded failure policy for impossible landing clearance.
3. Confirm whether post-match entrants may join before the host returns to the lobby, and retain the team-only live spectator policy unless an alternative is deliberately designed.
4. Arrange human testers, physical mobile devices and the trusted preview. Without these, only the automated/implementation portion of Stage 1 can be completed.
