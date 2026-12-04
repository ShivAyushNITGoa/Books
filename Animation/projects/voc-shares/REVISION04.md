# VOC R04 — expanded, narration-specific worlds

## Deliverable and boundaries

Updated live preview, **LIVE R04 / voc-r04**, port5013. R03 preview stopped.
No video export authorized or encoded. Full original script, voice21 audio,
136 two–three-word transparent captions and native1× timing preserved.

The edit still contains 110 visual beats in 73 continuous runs, with 93 primary
spoken-word scene anchors, 21 scene families and four short chapter dissolves.
This revision expands the actual three-dimensional sets, not the cut count or
speech rate. R03's continuous cameras and deterministic action timing remain.

## World design

A new project-local `world/environment.js` adds foreground context, a clear
subject/action lane, midground workplace and background depth to **every** set.
Supporting activity uses absolute time and remains outside the batched static
architecture. No random state, new billboard text or added caption boxes.

| Set | Narration and expanded world |
| --- | --- |
| Modern | Present-day ownership/buying stock: glazed architectural studio, city forms, timber flooring, working desk and planted side edges around the oversized interface. The phone is a metaphor, not a giant historical object. |
| Harbour | Amsterdam/VOC/company scale: a longer loading quay with masonry edge, bollards, mooring lines, rope coils, handcart, sacks and receiving activity; layered warehouses/rooflines and a smaller distant ship give depth. |
| Shipyard | Ships were expensive to outfit: timber slipway, supports, carpentry bench/tools, stored spars, fitting-out buildings, rope, sail material and a cart. The vessel remains fixed on its supports, not bobbing through them. |
| Storm | Voyage risk/loss: open sea rather than a misleading safe coast, low distant cloud banks, foreground surface detail, rain, restrained spray and a small distant vessel. The existing sinking action remains tied to the loss sentence. |
| Ledger | Raising capital/future profits: a counting room with framed wall panels, account shelves, bound registers, candles, a secure chest and secondary clerk desk. The main ledger/payment stays unobstructed. |
| Ownership | Many people part-owning a company: a deliberately schematic civic-gallery display, radial floor, supported ownership board, benches and connected architectural frame. Tiles are not claims about historical share denominations. |
| Market | Selling shares/Amsterdam exchange: individually laid courtyard paving, covered arcade, lanterns, benches, side counting tables/registers, secondary merchants, distant houses and a canal-side edge. The central ownership-recording action remains dominant. |
| Spice | Profitable pepper/nutmeg/clove trade: provision sacks, sample bench, stock shelves and jars, storage edges and a merchant around the existing samples and balance. No invented price charts. |
| Routes | Worldwide commercial reach: a physical chart table with hardwood frame, tick marks, surrounding planking, a compass, rolled charts and dividers. Natural Earth geography and the schematic route are unchanged; no added misleading place labels. |
| Fort | Coercion/controlled territories/power: a fortified compound with barred gate, storage shelters, palm/crop layers and village roofs beyond the perimeter. Muted treatment; no celebratory military activity. |
| Archive | Historical record/legacy: an expanded records room with pigeonholes, bound accounts, rolled papers, storage chest and secondary work surface. The receipt remains a reconstruction on a table, never exchanged as bearer ownership. |
| Crew | Crews required: deck planking, grated hatch, capstan, connected shrouds/ratlines, companionway steps, rigging and rope coils. The sailors remain the narrated focus. |
| Cargo | Supplies/goods: warehouse loading bay with pallet planks, sacks, shelves, structural beams, handcart and receiving worker. The moving hoist remains attached to its hook and support. |
| Cannon | Weapons/military force: planked gun deck, braced bulwark, breeching rope, blocks/tackle, rammer and secured stores around the existing carriage/muzzle. No firing or triumphal animation. |
| Voyage | Months at sea: a navigator's cabin, framed porthole, chart shelves, rolls, compass, chest, lantern and floor around the existing calendar/clock time-compression metaphor. |
| Subscription | New investment: registration-office drawers, account shelves, sealing/ink tools, waiting bench and a waiting investor. Not reused for a resale sentence. |
| Pool | Collective capital: a model-company teaching court with radial paving, low gallery framing and participants. The coin paths remain visible and schematic. |
| Stake | A tiny ownership interest: supported miniature ship/ownership diagram in a display workshop, with model cradle, workbench and drafting rolls. Does not depict physical pieces being cut from a ship. |
| Transfer | Reselling/recording ownership: a transaction office with record cabinet, additional register, secondary clerk station and supporting tools. The main payment/register remains the ownership-transfer explanation. |
| Labour | Exploited people: non-graphic work yard, packed ground/work lanes, storage shelters, sacks, weighing station, crops and controlled exit context. People are not hidden by decorative foreground clutter. |
| Returns | Some voyages returned with fortunes: working unloading quay, stone edge, bollards/rope, cart, stock, receiving worker and a second warehouse frontage across the water. Ship and returning cargo stay together through the sentence. |

## Lighting, depth and performance

Soft directional shadows ground the existing people and props. A bounded512px
shadow map keeps the expanded scenery affordable; static environment geometry
is merged by material, separately from animated objects. The new environment
layer uses 2–21 material draw calls per set in the measured source checks, not
hundreds of extra separate decorative draw calls. Measurements are diagnostic,
not a guarantee of frame rate on a user's device. Camera-facing walls are left
open as deliberate theatrical cutaways so expansions do not block the subjects.

The environments are stylized, plausible illustrations, **not surveyed
reconstructions of specific historical buildings or sites**. Existing historical
nuance, map attribution and colonial-coercion caveats remain in `PRODUCTION.md`.

## Review procedure

- `tests/environment.mjs`: all21 expanded sets, finite geometry, material/draw
  budgets, design-purpose metadata with every narration phrase using each set,
  actual540×960 world pictures, R04 badge, native voice/speed and no extra text.
- `tests/film.mjs`: all3157 frame poses,110 actual midpoint pictures,93 word/scene
  anchors, complete captions/script, stored audio hashes,73 deterministic run
  seeks, four dissolve tests, native-speed playback,390px layout and native2K
  still. Render export stays blocked.
- `tests/frame-audit.mjs`: all3157 planned24fps frames rasterized at360×640;
  pixel/framing/continuity/hoist diagnostics, plus330 entry/mid/exit stills.
- `tools/frame-atlases.py`: all-frame thumbnail sheets and shot composition
  sheets for visual review. Selected individual540×960 pictures and a native2K
  still supplement these sheets.
- Shared tests and locked-engine verification must pass before handover.

Durable results: `REVIEW04.json`, `ENVIRONMENTS04.json`. Detailed ignored stills
and logs: `Animation/output/voc-shares/review04/`.

Thumbnail checks and numerical passes do not constitute full-resolution manual
inspection of every frame, a final encoded-file check, a complete manual audio
listen or user artistic approval. Acoustic alignment remains model-based.
