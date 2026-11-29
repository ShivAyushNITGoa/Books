# R06 — farther apart, more detailed locations

User request: “make each locations far and more detailed.”

## Real spatial separation, not enlarged props

The persistent city now extends from x = −65 to +95 (160 scene units). Named anchors are centralized in `district-layout.js`:

| Location | World anchor (x, y, z) |
|---|---|
| Western dispatch office | −24, 0, −4 |
| Eastern receiving/sorting office | +24, 0, −4 |
| Planning courtyard | 0, 0, −12 |
| History pavilion | +50, 0, −4 |
| Communications pavilion | +65, 0, −3.6 |
| Modern comparison pavilion | +82, 0, −3.8 |
| Western air plant | −48, −3.8, 0 |
| Central repair bay | 0, −3.8, +1.7 |

The offices are **48 units apart rather than 6** (8× separation). The air plant is 48 horizontal units from the repair bay; history and modern comparison are 32 units apart. Distinct aboveground location anchors are at least 15 units apart. These are animation coordinates, not surveyed historical distances or literal map scale.

Clerks, counters, paper, carrier, phone and machinery retain their original unit scales. Connecting street, service gallery, air feeder and outbound/return tube centerlines grow to match the new geography. Carrier path geometry and transport still use the same centerline data and exact station endpoints.

## Distinct, permanent locations

The two offices no longer share a single hall. Dispatch, receiving, history, communications and modern comparison each have a separate permanent pavilion, with a roof, opaque back/side walls, real open front, beams, lighting, windows, sills, clock, radiator, cornice and district sign.

The planning table occupies a separate open courtyard, with paved seams, benches and supported route boards. The air plant and repair bay are remote from each other within the connected underground gallery. The expanded street has more than 30 detailed neighborhood blocks, with shopfronts, balconies, roofs/chimneys, downpipes, drains, mailboxes, telegraph poles and wires. Six postal carts occupy different parts of the street rather than three carts clustered around one hall.

## Location-specific detail

`district-details.js` adds spatially batched, persistent furnishing:

- **Dispatch / receiving:** numbered pigeonholes, supported weighing scale and pans, stamp/bell, mail crates with slats/bands, labeled sacks, terminal identifiers and side furniture; existing tray, ledger, pen/ink and paper/lid IK remain.
- **Planning courtyard:** separate paved base, seating, framed network boards, schematic linework and the existing raised six-station/nine-route miniature.
- **Air plant:** brick piers, overhead beam, auxiliary cylinders/valves, workbench and spanners, railings, safety/service plaques; connected flywheel, crank, fixed rod, slider and reservoir remain.
- **Repair bay:** supported spare-parts rack, loose seals/tools, service cylinder and labeled storage, alongside the mechanic deck, wrench/valve, visible release cable and hinged gate.
- **History:** archive crates/storage, detailed separate-city models and dated cards, within its own clocked pavilion.
- **Communications:** its own pavilion, stacked paper, sorting table, labeled crates and keyboard/roller apparatus.
- **Modern comparison:** dedicated pavilion, seating, planter/foliage, phone stand, old carrier specimen and explicit separate-era labeling.

Street sections and buildings are batched in spatial chunks so one visible road section does not force the full 160-unit road into every camera view.

## Camera and timing

One absolute-frame C1 eye/attention path remains. No world root replacement, camera-triggered geometry hiding or per-shot camera reset is introduced. Underground travel anchors are sampled from the longer real carrier routes; wide city views establish the distances, followed by closer district views. The camera travels faster during some inter-district transfers to retain the locked 106.033125-second narration. This is cinematic animation, not a claim of historical carrier or camera speed.

The camera far plane and fog range cover the expanded city. Collision tests use the new pavilion structure and ground, rather than obsolete shared-hall bounds. A front-side transit anchor prevents the planning-to-tunnel move from crossing the solid street slab.

## Preserved and qualified

Exact second script/34 paragraphs, voice09 bytes, once-applied pitch-preserving 1.10× audio rate, player 1×, all 48 beat boundaries, 3181-frame/30-fps timeline, 9:16 framing and 28 SFX remain unchanged. No music, voice regeneration, ASR, model/package acquisition or external audio upload.

This is one illustrative city with exhibits comparing separate London/Paris/New York local systems—not pipes connecting those cities. The modern phone belongs to its own present-day comparison pavilion. City systems varied; human last-mile handling remained; modern building pneumatics survive. Closed bends/risers and passing architecture can naturally occlude subjects. No rigid-body elbow simulation, all-pixel inspection, surveyed geography, word-level alignment or human listening/aesthetic approval is claimed.

## Validation

The active continuous-world suite now has **11 tests**, including two new gates for measured district separation, unchanged prop scales, longer connected routes, permanent pavilions and distinct furnished districts. The camera/carrier per-frame movement budgets reflect actual longer distances in the unchanged timeline; C1 derivative checks, exact endpoint/route tests, all-frame spatial audits, identity/visibility checks, seek determinism, key-pose framing and positive closed-gate clearance remain active. Total project suite: **40 tests** (11 active world tests plus 29 existing/explicitly archived component and production tests).

Fresh browser evidence samples five native frames per beat (240 captures), all 3181 pose audits, 48 pixel-deterministic seeks, player/mobile controls, native pause/capture dimensions, SFX behavior and full narration playback. This is not encoded-video QA or device-independent frame-rate certification. Software Auto remains 270×480 during playback and 540×960 when paused/captured.

R05 sources and reports are snapshotted in `projects/pneumatic-mail/review/revision-05/`; its contact overview and README have separate revision-05 copies. Fresh results belong to `deliveries/pneumatic-mail/expanded-districts-revision-06-status.json`.

**Live preview only; no encoded video or export authorization.**
