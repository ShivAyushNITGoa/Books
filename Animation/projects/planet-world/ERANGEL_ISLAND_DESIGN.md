# Erangel: detailed solo-island design

**Status: partially implemented.** Erangel now also includes eleven navigable natural landmarks: Pinecrest Ridge, Birchwater Pond, Westwind Headland, Northstone Arch, Chalkstone Bluff, Goldenflower Meadow, Fernwood Grove, Ravenpeak Mountain, Tidewater River, Shellwind Beach and Granite Sentinels. The river is a tidal sea-level channel and the beached rowboats are scenery, not vehicles. They have scenery and nearby field notes but are not part of a persistent discovery system. The main roads now connect the village, civic area, outposts, hamlets, themed sites and pier; two drivable land vehicles and a small fleet of boats offer optional manual travel. The main pier boat now sits clear of the deck and boards facing seaward. Ten distinct furnished homes are now distributed across the village, outposts and hamlets; they are navigable scenery rather than a residential simulation. The village exchange, western seed ledger, school map exhibit, eastern water model, Creekside garden plan, Meadow seed trays and windmill dials are playable as a first slice; the island-wide guide, discovery system, badge, other locations and residential redesign remain proposals. The current seven-story save stores completed IDs only, not the proposed discovery set. Erangel is the first island in the [island uniqueness plan](./ISLAND_UNIQUENESS_PLAN.md). This document designs its existing destinations as a coherent place while keeping the current world, activities and saves intact. Names such as “Field Edge” below are proposed display subtitles; existing destination IDs and selectable names remain stable. The island remains an original, compact fictional interpretation, not a reproduction of any official map. Review naming and distribution rights before release.

## 1. Island identity

**Fantasy:** a working coastal island where a small community grows food, keeps records and shares what it produces. The player is a travelling observer and helper, not a soldier, mayor or shop customer. Nothing requires an NPC or a simulated economy.

**Landscape story:** fields rise behind the southern landing, cottages sit around the central village, a mill and seed store anchor the west, an orchard and water-themed outpost anchor the east, and the civic district records the community's history. The two hamlets are residential, not duplicate markets. The visual narrative is *seed → field → mill/orchard → community table → coast*, but the player can visit in any order.

**Art direction**

- Silhouettes: a tall mill and drying racks to the west; softer fruit-tree shapes and a low waterwheel model to the east; a blue-topped village landmark at the centre; the orderly civic avenue beyond; a low timber pier on the south coast.
- Palette: weathered cream walls, warm red-brown roofs, dark timber, muted green fields, straw-gold harvest details and pale coastal stone. Blue is a small civic/wayfinding accent, not the colour of every interactable. Props have shape and text cues in addition to colour.
- Surface detail: worn planks, seed packets, woven baskets, illustrated boards, hedges, hand tools and field-marker posts. Use clear clusters around destinations rather than covering every metre with objects.
- Sound is **not** required for any puzzle; optional ambience would require a separate audio design, volume/mute controls and licensed local assets. No new background audio is assumed here.
- Preserve the stylised, lightweight Three.js style. Reuse materials and mesh geometry, but compose each scene differently; interaction props need not be fully simulated machinery.

## 2. Existing-world baseline and protected anchors

These values are derived from the current source and are a starting inventory, not pre-approved placement coordinates for new objects. World X grows east and Z grows south; distances are in world metres. The selectable point at a site can differ from the centre of its scenery.

| Existing destination ID | Current selectable approach X, Z | Design role |
|---|---:|---|
| `island:erangel` | −3000, −2895 | Hilltop village and player start |
| `west:erangel` | −3400, −3075 | Field Edge outpost |
| `east:erangel` | −2600, −2835 | Creek outpost |
| `hamlet:erangel:0` | −3250, −2780 | Meadow hamlet |
| `hamlet:erangel:1` | −2750, −2780 | Creekside homes |
| `site:erangel:0` | −3400, −3213 | Windmill fields; scenery centre is −3400, −3190 |
| `site:erangel:1` | −2600, −2973 | Orchard garden; scenery centre is −2600, −2950 |
| `dock:erangel` | −3000, −2206 | Land approach to the southern pier |
| `city:erangel` | −2740, −3200 | Harbour City civic square |
| `school:erangel` | −2805, −3292 | School entrance approach |
| `hospital:erangel` | −2675, −3292 | Hospital entrance approach |
| `market:erangel` | −2805, −3203 | Market entrance approach |
| `library:erangel` | −2675, −3203 | Library entrance approach |

The pier currently runs from land around Z −2202 to its seaward end around Z −2168; its fishing interaction is at −3000, −2174. The existing start is −3000, −2895. These are generated by the current terrain/dock logic: re-derive and test them if terrain changes rather than hard-coding them into gameplay.

**Protected existing activities and anchors**

- **Village:** Homestead Trail begins at the central destination; the field quest asks for “Hilltop village.” The Lost Lantern assembly camp is at −2990, −2885. Preserve the question's answer, the camp and their approach areas.
- **Windmill fields:** Homestead Trail stop; Lost Lantern lens at −3385, −3213; meadow bird at −3372, −3221 with a 30 m observation range. Keep the lens discoverable and maintain bird observation, facing and assisted sighting. Avoid masking either with new controls or scenery.
- **Orchard:** existing planting project, six-bed garden at −2575, −2973, camp kitchen at −2555, −2958 and delivery pickup at −2623, −2981. Preserve their positions, interaction ranges, progress and visible objects.
- **Pier:** existing catch-and-release fishing, boarding and docking. Preserve the complete walking deck, landing, mooring space and boat path—not just the `dock:erangel` destination point.
- **Civic buildings and homes:** existing open entrances, interiors and collision. The city is a group of actual buildings, not a service simulation.
- **World-wide:** saved places and editor objects use world coordinates; trail, quest, garden, delivery, wildlife, lantern and backup data already exist. Do not silently move, reset or repurpose them.

Existing visual details include a central blue-topped structure, a west outpost windmill-like prop, a separate windmill-field tower, and shared housing patterns. Keep the two western landmarks legible as different places: the outpost is a *seed store* and the themed site is the *working mill field*. They are roughly 138 m apart by selectable points, so signage and sightlines must make that separation clear.

## 3. Spatial layout and wayfinding

```text
                         NORTH (−Z)
  Field Edge W ─ Windmill fields       Harbour City: school / hospital
       │                                  square / market / library
       │                                 │
  Meadow hamlet ───── Hilltop village ─── Orchard garden
                           │                 │
                    Creekside homes ─── Creek outpost E
                           │
                     Southern pier → sea
                         SOUTH (+Z)
```

This diagram describes relationships, not exact bearings or a route map; in particular the west outpost is south of the windmill fields, and orchard is north of the east outpost. Actual walking routes are determined by terrain and colliders. Preserve all current coordinates and use the existing map, destination search and navigation controls. Candidate board/prop locations must be surveyed in-scene and passed through `canWalk`/route tests before implementation; never assume a sketch proves reachability.

**Wayfinding language:** timber post + distinct etched symbol + readable name at each cluster: sheaf (village), packet (Field Edge), waterwheel (Creek outpost), flower (Meadow), jar (Creekside), mill (Windmill fields), fruit (Orchard), boat (pier), mosaic (square), book/lesson/care/market icons (civic buildings). Map and text list labels mirror the world names. Symbols supplement, not replace, text.

**Approaches and safety:** place new workstations off main walking lanes and existing arrival points. A proposed workstation has an on-foot interaction point within a tested 8 m radius; world mesh and actual trigger should be co-located and reachable. Keep the existing 30 m bird and 7 m lantern mechanics unchanged. Do not reserve a universally claimed clearance distance until measured with the actual colliders and player controller; at minimum test both walking routes and unobstructed interaction positions. Avoid covering doors, existing marker objects, fields of view, trail stamps, the deck and boat approach. Decorations that intersect a saved editor object must be repairable by the player; never delete their object.

## 4. Player experience and progression

### Entry and optional objective

On first entering the redesigned island, show a dismissible **Island stories** card: “Explore Erangel's working coast. Visit places in any order, inspect their objects, and complete optional activities. Existing trails and activities still work.” Include **Open island guide** and **Not now**. It can be reopened from the World menu. Do not force a tutorial, change a saved objective or auto-start a trail.

The guide lists the 13 existing destinations above, grouped as **Village & fields (7)**, **Pier (1)** and **Harbour City (5)**. Each has three distinct states:

1. **Not discovered** — listed by name with a plan-journey action; no hidden-location grind.
2. **Discovered** — approach on foot within the existing destination's 45 m discovery threshold *for this new guide only*, then use an explicit **Record visit** action. Not automatically granted merely by flying, sailing or selecting a destination. Existing journal/trail rules do not change.
3. **Story complete** — interact with that location's authored object and complete its task or, where explicitly specified, read its exhibit. Completing a story also records that location as discovered. Revisits and replay remain possible.

Flight, boats, assisted navigation and instant island shortcuts are permitted for travel. The player must be on foot and not swimming for visit recording or a workstation action. A location's **Plan journey** selects the current stable destination; an in-world **Nearby: [name]** button opens the same interaction as tapping the visible object. If multiple old and new prompts are in range, show each labelled action in an expandable nearby list rather than replacing or silently prioritising an existing action. Maintain a text/menu path when the object cannot be tapped precisely. This requires a deliberate HUD design change and regression testing across *all* current activities.

**Proposed reward:** completing all 13 stories earns the local **Keeper of the Coast** journal badge and an illustrated island postcard in the guide. No world areas, existing rewards or essential tools are locked behind it. Previously discovered islands and earned badges remain untouched. “Discovery” here is a new local collection, not a claim that the existing journal records each of these locations.

**Time target, not a measured claim:** aim for a first visit to take a few minutes and for the full island to support several short sessions. Each new activity should have a meaningful completion without a timer, and a player can stop after any one.

## 5. Interaction conventions

Use three reusable UI families with different authored content: **arrange** (select an item, then select a labelled slot), **sequence** (press named controls in an order deduced from a visible note) and **inspect** (read a short exhibit and explicitly record it). Do not require drag-and-drop, colour recognition, precise aiming, sound, rapid input or memorising a sequence after the clue disappears. Buttons are keyboard reachable and at least 44 CSS pixels in their touch dimension; support visible focus and announce action results in a restrained live region. Check actual layout at narrow portrait widths and with zoomed text.

Every activity panel contains: location name; one-sentence premise; current state/slots in text; labelled controls; **Hint**, **Reset attempt**, **Close** and an explicit **Complete** action where appropriate. Wrong placements can be moved or cleared; no loss of earned notes. If a sequence is wrong, explain the error and reset the temporary attempt. Hide no necessary instructions behind a visual cue. Opening a panel stops neither other progress nor the player’s world state unless the existing menu already does so. Focus returns to the invoking control after close. Reopening shows the earned note; a new replay starts a fresh temporary attempt.

Intermediate attempts are session-only in this proposal. Only a recorded visit, successful completion and permanent reward are persisted. On reload, unfinished work restarts with a clear message; completed displays remain visible. This limits writes and avoids partial-state migrations, while existing activity saves remain independent.

## 6. Location designs and exact activity rules

All props and text below are proposals. Solving reveals a short fictional island note; examples should be edited for final tone and checked for accurate labels during implementation. Each location gets a visible, place-specific change on completion, plus equivalent text. An already earned display stays earned during replay.

### 6.1 Hilltop village — community grain exchange

**Destination:** `island:erangel`. **Scene:** retain the blue-topped central landmark and houses; add a low stone-edged exchange board, shallow baskets and one restrained vane near, but not on, the arrival/camp space. Village feels public and open, not like another field store.

**Activity: Seasonal display** — arrange three labelled cards in the board's three slots. The always-visible caption reads “Seeds are sown, crops are gathered, and food is shared.” Cards are **Sow**, **Harvest**, **Share**. Choose card then slot; users can replace or remove any card. **Complete** checks the order: Sow → Harvest → Share. Incorrect arrangements are retained with “Check the caption and try again”; hint highlights the first step in text. Success fills the scene's three illustrated panels and records: “The village exchange links the fields to the community table.”

**Protection:** keep the start point and Lost Lantern assembly trigger open; do not rename the field-quest landmark. Do not create a new physical obstacle on the Homestead Trail stamp point.

### 6.2 Field Edge western outpost — seed store

**Destination:** `west:erangel`. **Scene:** compact seed barn facade, drying racks and a ledger stand around the existing outpost, while preserving its two homes and distinguishing its smaller mill-like structure from the main windmill.

**Activity: Seed ledger** — three labelled packets **Flower**, **Herb**, **Vegetable** and three labelled ledger rows. Place each packet beside its matching written word; shape marks are supporting cues only. **Complete** validates all three. Hint: “Read the words on the packets and rows.” Reward: a packed seed shelf and note, “The store keeps the island's planting supplies organised.” This is a matching activity, not a source of garden inventory.

### 6.3 Creek eastern outpost — water model

**Destination:** `east:erangel`. **Scene:** a low, dry illustrated streambed, a footbridge-like decorative element only if an unobstructed route remains, and a stationary tabletop waterwheel model. There is no authored flowing creek here today; don't imply real water simulation or add a blocking water channel.

**Activity: Water route** — arrange three picture cards labelled **Spring**, **Channel**, **Wheel**. The diagram caption says “Water moves from spring, along a channel, to the wheel.” Correct sequence is Spring → Channel → Wheel. On success rotate the small wheel visually and record “The model shows how moving water can turn a wheel.” The animation is cosmetic and can be static under reduced-motion settings.

### 6.4 Meadow hamlet — seed sorting

**Destination:** `hamlet:erangel:0`. **Scene:** flower-lined porches, seed trays and a shared outdoor sorting table; keep existing homes, entrance lanes and their residential character.

**Activity: Seed shapes** — the board describes “round, long, notched.” Place the labelled **Round**, **Long**, **Notched** seed cards into identically labelled slots. Players can inspect text descriptions as well as shapes. Success displays three filled trays and records “Neighbours share seed stock for the next planting.” This distinct table does not change garden inventory.

### 6.5 Creekside homes — garden plan

**Destination:** `hamlet:erangel:1`. **Scene:** timber planters, water jars and a laundry court with a small neighbourhood board; avoid introducing a navigable body of water where none exists.

**Activity: Shared garden plan** — three slots labelled **Sunny bed**, **Herb box**, **Flower border**; three cards labelled **Vegetables**, **Herbs**, **Flowers**. The note on the board reads “Vegetables grow in the sunny bed, herbs in the box, flowers along the border.” Place cards accordingly and press **Complete**. Success reveals a small plan on the board and a note: “The neighbours plan together before they plant.” It does not alter the existing orchard garden.

### 6.6 Windmill fields — mill mechanism

**Destination:** `site:erangel:0`. **Scene:** keep the existing tower, fields and sightlines; add a clearly separate handwheel/workbench with three illustrated gear marks. Do not obstruct the lens or bird.

**Activity: Align the mill** — three named controls **Left**, **Centre**, **Right**, each cycles through **Seed**, **Grain**, **Flour**. A permanent label reads “Left: seed; centre: grain; right: flour.” Initial state is Flour / Seed / Grain. The player presses the controls until Seed / Grain / Flour, then selects **Complete**; no timing. Hint restates the target. Success lights the three labelled symbols and shows a slowly turning decorative vane, with a static alternative for reduced motion. Note: “The mill display follows grain from seed to flour.” This is separate from the existing three-control device puzzles.

### 6.7 Orchard garden — orchard labels and existing work

**Destination:** `site:erangel:1`. **Scene:** add labelled trellis plaques as low decorative signs, carefully separated from the project, garden, kitchen and delivery points.

**Activity: Orchard varieties** — an **Inspect** panel explains that the fictional orchard grows apples, pears and plums, and points players to the existing garden and kitchen as optional activities. Select **Record orchard note** to complete this location. Visible result: a small label on the guide board; note “The orchard shares its harvest locally and across the sea.” The orchard's story is intentionally readable without planting, consuming pantry items or making an inter-island delivery. Existing harvest/project/delivery progress is neither a prerequisite nor retroactively changed.

### 6.8 Southern pier — coastal harbour log

**Destination:** `dock:erangel`. **Scene:** a small land-side harbour log and stacked crates *outside* the navigable deck and boat approach. The journal board must remain reachable even when the boat is absent; fishing continues at its original location.

**Activity: Harbour log** — inspect three brief entries: “A fishing line is cast and the fish released”; “A boat can travel between island piers”; “A produce crate leaves for Sanhok.” A single **Record pier note** completes it; the note calls these game activities, not real services. Do not require the player to catch a fish, deliver cargo, own the boat or travel offline. Completion adds a small illustrated boat marker to the log.

### 6.9 Harbour City civic square — community mosaic

**Destination:** `city:erangel`. **Scene:** preserve the square and fountain; add a low mosaic stand at a tested clear point beside, not in, the avenue. Mosaic imagery combines field, home and coast.

**Activity: Island mosaic** — cards **Field**, **Home**, **Pier** into slots **Grow**, **Gather**, **Travel**, respectively. The caption states the pairings. Success reveals the three mosaic panels and note: “The square brings stories from fields, homes and coast together.”

### 6.10 School — map-reading display

**Destination:** `school:erangel`. **Scene:** add a classroom wall map and a labelled table display inside the existing school; leave the doorway and a route through furniture clear.

**Activity: Read the map** — show an accessible text diagram: “Village at centre, windmill to the west, pier to the south.” Ask which place is west of the village; choices **Windmill fields**, **Orchard garden**, **Pier**. A wrong answer leaves the task open and gives “Read the map note and try again.” Correct answer reveals a map marker and note: “A map helps visitors understand the island's layout.” No camera direction or map-gesture skill required.

### 6.11 Hospital — care history exhibit

**Destination:** `hospital:erangel`. **Scene:** labelled display shelf with a folded cloth, illustrated first-aid case and a book. Keep the existing beds, entrances and routes; no simulated patients, treatment or claim of medical advice.

**Activity: Care exhibit** — inspect a short fictional note about community care, then select **Record care note**. Completion adds an exhibit label and journal note: “The community kept supplies and shared knowledge.” The exhibit is historical scenery, not first-aid instruction.

### 6.12 Market — produce display

**Destination:** `market:erangel`. **Scene:** use the current market interior and shelves; introduce one clearly identified display tray while keeping walking paths clear. It is an exhibit, not a functioning shop.

**Activity: Market shelf** — sort labelled cards **Apple**, **Bread**, **Herbs** into labelled categories **Fruit**, **Baked goods**, **Plants**. A visible note supplies the mappings. Success fills the decorative tray and records “The market is a place to share the island's produce.” It neither sells items nor consumes pantry crops.

### 6.13 Library — island archive

**Destination:** `library:erangel`. **Scene:** preserve existing bookshelves and table; add a local archive book on a reachable table edge.

**Activity: Island archive** — read three individually selectable short pages: **Fields**, **Homes**, **Coast**. State the number read in text; pages may be read in any order within one session. After all three, **Record archive note** completes the activity. Reopening a completed archive grants access to all pages. Suggested text: “Fields: seeds and grain are kept for the seasons”; “Homes: neighbours care for gardens together”; “Coast: the pier connects this island with others.” Completion adds an open-book marker and note: “The library keeps the island's stories together.”

## 7. Residential and civic interiors

The current cottage builder uses a shared arrangement and collision footprints. Design variations must not relocate a house or shrink its existing traversable door. Implement deterministic per-house variant selection from stable placement information; do not use random values that change on reload. Candidate sets:

| Area | Exterior language | Interior identity | Personal-detail examples |
|---|---|---|---|
| Village centre | cream plaster, red roofs, stone path | kitchen, dining shelf, community board | bread board, folded tablecloth |
| Field Edge | timber barn details, seed drying racks | compact tool/seed alcove | packet labels, field sketch |
| Meadow hamlet | small front flower beds, light fencing | flower pressing and seed cupboard | framed leaf, woven basket |
| Creekside homes | timber garden edges, water jars | practical storage and garden-plan shelf | watering can, plant drawing |
| Civic residential | cleaner masonry and street-facing doors | books, everyday table, street notice | city map, locally themed print |

Offer at least three distinguishable arrangements that fit existing footprint sizes; only introduce or move solid furniture after checking doorway-to-interior paths for every generated house. Vary personal details and exterior accents separately so different houses do not all show the same kit. Some props remain decorative/non-solid, consistent with current world rules. These are fictional lived-in spaces; do not imply that simulated residents exist.

Civic buildings retain their existing separate school/hospital/market/library styles. Add one themed exhibit each; interior interactions must not turn the buildings into functional services. Test access from their existing destination approach and with existing furniture colliders, especially in small viewports and third-person view.

## 8. Proposed data and engineering contract

- Content catalog: 13 authored definitions keyed by existing destination ID, each with symbol, visual spec, field-note text, interaction kind and reward text. A separate stable activity ID prevents reusing an existing destination ID for a different meaning. This document's display subtitles are optional; IDs are not.
- New independent save, e.g. `planet-world-erangel-stories-v1`, with `{version: 1, discovered: [locationId...], completed: [locationId...]}`. Validate known IDs, array lengths, uniqueness, `completed ⊆ discovered`, and reject malformed or future versions. Badge derives from all 13 completed IDs; no duplicate badge counter.
- No save is created merely by reading. Record discovery only after the explicit action; complete in one validated update that records discovery and completion together. Attempt state is transient. Completion is idempotent; replay never erases an earned story or badge.
- Use the existing guarded-storage pattern: if loading fails, data is malformed or another tab changes it, do not overwrite it; indicate that further changes are session-only and advise reload or restore. Guarding localStorage is best-effort, not an atomic cross-tab transaction. Full-world exports read durable storage, not session-only changes.
- Extend `backup.js` with validation and backwards-compatible import: a backup missing this optional new dataset preserves current saved stories; invalid story data rejects the entire restore before writes; a failed multi-key restore rolls back as far as storage permits. Do not mutate any existing activity save to award the new badge.
- Ship code and any licensed local assets in the service-worker release manifest and bump/cache-test the version. Initial online installation is still needed; no new network request or account is required for offline play. Consider cache failure and update transitions explicitly.
- Keep placements as authored local offsets only after geometry, terrain, saved-object and activity-range checks pass. Avoid directly tying new props to existing trigger points. For a new interactable, verify that at least one on-foot reachable point is inside its radius, that its world object and menu action target the same activity, and that neighboring prompts remain distinguishable.

## 9. Acceptance and test plan

**Content review**
- Compare all 13 destinations from their approaches and within the scenes: each must be recognisable by composition and role, not only a sign or colour swap. Confirm all new text is fictional and the care/market exhibits do not imply services.
- Compare Meadow and Creekside, Field Edge and Windmill fields, orchard and east outpost, and civic market and orchard: each pair must look and play differently. Audit every generated home for varied details and clear interiors.
- Review actual prop positions against the protected list in §2. Walk to every existing and new interaction, through all 13 destination approaches, and from start to pier; check entrances, routes, dock, boarding and mooring. Inspect bird facing and assisted observation with the new scenery present.

**Automated unit/integration tests**
- Catalog has exactly 13 unique stable IDs linked to existing destinations; each task's target can be solved and invalid input rejected. Test every wrong answer, reset, completion, replay and reduced-motion state where applicable. Validate discovery/completion constraints and no accidental inventory or existing save mutations.
- Terrain/collision checks cover each new workstation and route, including inside all four civic buildings and the pier. Exercise actual destination and entry points, not only scene centres. Test any new solid home furnishing against all affected generated layouts.
- Test fresh saves, reload, idempotent completion, corruption, unavailable storage, future versions and two-tab conflicts. Test old-backup preservation, full round-trip, invalid import and restore failure/rollback. Test that existing Erangel trail, quest, garden, pantry, delivery, wildlife, lantern and fishing data survive unchanged.
- Update offline manifest tests and verify first install, readiness and offline reload after a successful online install; no claims about offline availability after cache eviction.

**Browser and human checks**
- Automated desktop and mobile-emulated browser journeys: dismiss/reopen guide; reach a board by nearby action and world target; complete each interaction family; trigger a wrong answer and retry; interact inside civic buildings; complete all 13 and reload for badge; verify existing garden, bird, lantern, fishing and trail prompts in overlapping areas; back up/restore and repeat offline.
- Separate manual checks on representative phones/desktops for touch, keyboard, screen-reader focus and announcements, zoom, contrast, reduced motion, startup/frame time and memory. Profiling and feedback are prerequisites for polish, not claims made by this document. Test real devices and user experience before calling the design accessible or performant.

## 10. Delivery sequence and open decisions

1. **Survey and prototype:** document current colliders/entrances and interaction overlap, then prototype the village seasonal display and one civic interior, with save/backup and nearby-action design. Validate on desktop and touch before adding the remaining interactions.
2. **Landscape and home variants:** build west/east contrast, hamlet variants and wayfinding, preserving all existing anchors. Measure performance and fix movement/visibility issues.
3. **Complete the collection:** add the other activities and island guide, reward, migrations and offline tests. Cross-check the existing activities and whole-island routes.
4. **Review:** compare against this document, run regression suites, collect actual player and device feedback, and revise. No other island redesign is implied by this phase.

Decisions to confirm before implementation: whether the proposed badge/postcard is the desired reward; whether reading an exhibit should count toward full completion alongside puzzles; and whether display subtitles should be added to navigation labels. Default recommendation: yes to the local cosmetic/journal reward, yes to readable exhibits, and retain existing destination names with subtitles only in the guide so saved selections remain clear.
