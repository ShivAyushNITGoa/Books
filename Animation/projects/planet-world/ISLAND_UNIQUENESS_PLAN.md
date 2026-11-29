# Plan: unique locations on every island

**Status: historical proposal with a playable Erangel slice.** Only Erangel, Miramar, Sanhok, Vikendi and Taego remain in the active archipelago; sections describing the other eight islands are archived concepts, not playable content. This is a design and implementation plan, not a description of features already built. The goal is a recognisable identity for every existing named location in the playable archipelago, with varied, optional single-player interactions—not a replica of another game's maps. Existing island names are used as current in-game labels; naming and distribution rights should be reviewed before release.

## Scope and design rules

Each island currently has a central destination (`island:<id>`), western and eastern outposts (`west:<id>`, `east:<id>`), two hamlets (`hamlet:<id>:0/1`), two themed sites (`site:<id>:0/1`) and a southern pier (`dock:<id>`). Erangel and Deston also have civic squares, schools, hospitals, markets and libraries. The sections below cover all of these destination types for the original 13 islands. Existing locations keep their stable IDs and coordinates. The themed-site and hamlet names below are existing names; descriptive names for outposts, piers and new features are proposed, not new destinations yet.

- Every location gets a distinct silhouette, function, colour/material story, a short field note and at least one place-specific object to examine or use. Listed activities are concepts to prototype, not promises that they already work.
- Outposts, hamlets and piers should have different roles on the same island; do not simply recolour a shared set. Family resemblances and reusable technical systems are fine, but scene compositions, props and interaction outcomes must be identifiable without reading a label.
- Homes are included: use island-specific architecture plus several locally appropriate room layouts and furnishing sets. Give individual homes deterministic combinations and personal details tied to their neighbourhood; avoid promising a handcrafted unique model for every building. Keep existing entrances, usable interiors and collider clearances. Civic interiors get their own public purpose and exhibits rather than residential dressing.
- All proposed activities are non-combat and optional, with clear feedback, retries, text labels, hints and keyboard/touch alternatives. No required timers, accounts, online services, NPC intelligence or daily login. Keep shortcuts usable.
- Preserve gardens, kitchens, fishing, delivery jobs, birds, puzzles, projects, Lost Lantern, trails, journal, editor, checkpoint, atlas, solar view and backups. Add to existing activities where they already fit rather than placing a competing prop over them.
- Do not silently move an existing destination, dock, trail stop, saved place or player object. Validate exact placements against terrain, walkable routes, boat approaches, props, collision, saved checkpoints and existing interaction radii before building. Where player-placed objects overlap new scenery, provide a documented recovery path.
- New assets must be local and licensed; prefer lightweight shared geometry/materials with distinct compositions. Measure on representative devices before setting budgets; no frame-rate claims without profiling.

## Location-by-location concepts

In each list, **C** = central landmark, **W/E** = outposts, **H0/H1** = existing hamlets, **S0/S1** = existing themed sites, and **P** = pier. Descriptions after the dash are proposed additions; existing interactions explicitly noted as such remain in place.

### Erangel — working coast and community

Detailed first-island design: [Erangel: detailed solo-island design](./ERANGEL_ISLAND_DESIGN.md). The village exchange, western seed ledger, school map exhibit, eastern water model, Creekside garden plan, Meadow seed trays and windmill dials have been implemented as a first slice; the other concepts remain proposals.

- **C · Hilltop village:** a hilltop grain exchange with a turning wind vane and stone terrace; arrange a illustrated seasonal harvest display.
- **W · Field edge outpost:** a seed barn with drying racks and a farm ledger; match seed packets to field signs.
- **E · Creek outpost:** a small footbridge, waterwheel and baskets; trace the water route on a tabletop map.
- **H0 · Meadow hamlet:** flower-lined porches and a communal seed-sorting table; sort three seed shapes into labelled trays.
- **H1 · Creekside homes:** timber gardens and a laundry court; arrange an illustrated garden plan on a noticeboard.
- **S0 · Windmill fields:** working mill silhouette and grain sacks; turn a handwheel to align the illustrated mill gears.
- **S1 · Orchard garden:** fruit trellises and produce stand; retain the existing project, garden, camp kitchen and delivery pickup, adding orchard-variety labels without blocking them.
- **P · Farm coast pier:** timber crates and a tide board; retain catch-and-release fishing and add a readable harbour log.
- **Harbour City civic square:** a community notice mosaic; assemble three local story tiles. **School:** map-reading display. **Hospital:** first-aid history exhibit, not a medical service. **Market:** seasonal produce exhibit. **Library:** local history shelf with illustrated notes. Each keeps its existing building and destination.
- **Homes:** farm kitchens, seed cupboards, wicker and woven textiles; creek homes emphasise water jars and timber shelves, meadow homes flower pressing and seed storage.

### Miramar — solar, stone and scarce water

- **C · Desert mission:** shaded ochre courtyard and a bell frame; arrange ceramic tiles into a sun motif.
- **W · Mesa overlook:** stepped stone lookout and geological strata board; order coloured layers by the illustrated cross-section.
- **E · Caravan outpost:** canvas shade, saddlebags and a route table; trace an old trade route on a board.
- **H0 · Sunstone village:** enclosed courtyards and pottery shelves; assemble a broken pot as a non-destructive tabletop puzzle.
- **H1 · Mesa homes:** roof shades and wind scoops; rotate a model scoop toward the drawn arrow.
- **S0 · Desert solar station:** retain the existing solar relay and instrument delivery pickup; add a visible panel-orientation exhibit without altering that puzzle.
- **S1 · Desert water stop:** water tank, trough and shaded collection basin; route a symbolic water channel by placing three illustrated sections.
- **P · Desert coast pier:** pale sails and an evaporation pan; retain fishing and add a salt-crystal observation card.
- **Homes:** earthen plaster, courtyard shade, pottery, woven rugs and water-storage niches; vary roofline and door details from Karakin's cliff dwellings.

### Sanhok — forest canopy and stone craft

- **C · Jungle ruins:** mossy sanctuary and stepped stone court; reassemble a leaf-pattern relief from picture tiles.
- **W · Canopy lookout:** elevated observation platform with vine-wrapped posts; compare leaf silhouettes on a field board.
- **E · Bamboo craft outpost:** bamboo frames and woven screens; weave a three-strip tabletop pattern.
- **H0 · Jungle hamlet:** stilt-inspired walkways and basket sheds; sort woven baskets by pictured use.
- **H1 · Canopy village:** open-sided homes and shaded gathering deck; arrange a canopy-to-ground forest diagram.
- **S0 · Jungle shrine:** retain the existing jungle bird and field-quest/trail use; add a quiet rubbing station for its stone motifs.
- **S1 · Jungle growers:** retain garden beds and harvesting; add a visible labelled trellis exhibit beside the existing interaction.
- **P · Jungle landing:** narrow timber jetty, rope coils and river-stone marker; match three cargo knots to their illustrated shapes.
- **Homes:** raised timber forms, bamboo screens, woven baskets and leaf-pattern decor, distinct from Nusa's bright seaside cottages.

### Vikendi — snow, shelter and observation

- **C · Mountain station:** steep-roofed snow station with a marked viewing deck; assemble a snow-safety information board.
- **W · Frost survey outpost:** red-and-white stakes and an instrument shelter; match weather symbols to readings on an illustrated card.
- **E · Pine shelter outpost:** a timber warming shelter and stacked firewood; arrange supplies in a labelled emergency kit.
- **H0 · Snowfield hamlet:** low snow walls and sled storage; restore a painted trail-marker panel.
- **H1 · Pine village:** conifer-lined cabins and a shared wood store; sort timber lengths against a measuring template.
- **S0 · Snow watch station:** retain the existing weather-signal project and bird; add a static snow-depth ruler exhibit.
- **S1 · Winter supply camp:** retain delivery drop-off; use a supply manifest to arrange crate labels.
- **P · Snow coast pier:** sheltered landing with orange rescue ring; examine a historical winter-route chart.
- **Homes:** insulated timber interiors, wool, boots and snow tools; varied cabin layouts with clear entrances.

### Taego — harvest and heritage craft

- **C · Heritage village:** tiled courtyard and harvest pavilion; arrange a set of local craft motifs in an exhibit.
- **W · Irrigation outpost:** field channels and a sluice model; rotate three channel tiles to connect a drawn path.
- **E · Granary outpost:** raised grain store and threshing tools; sort grain sacks by the symbols in a ledger.
- **H0 · Harvest village:** shared threshing yard and drying frames; place illustrated produce on the correct rack.
- **H1 · Ricefield homes:** paddy-edge footpaths and small water jars; complete a paddy-season picture sequence.
- **S0 · Rice garden:** preserve the garden trail; add a manual waterwheel model and a field note about the fictional landscape.
- **S1 · Farm threshing yard:** place tools on a silhouette board to restore a display.
- **P · Grain landing:** covered grain pallets and a shallow-draft boat display; arrange a cargo manifest by crate symbol.
- **Homes:** tiled roofs, timber joinery, floor mats and drying racks; vary by farming, craft and household use.

### Rondo — gardens, stone and quiet observation

- **C · Garden pavilion:** layered terraces, curved path and framed view; arrange a miniature rock-garden composition.
- **W · Hillside stone outpost:** sculpted stone stacks and a quarry board; match rock shapes to carved niches.
- **E · Garden water outpost:** bamboo spouts and a shallow basin; arrange a decorative channel sequence.
- **H0 · Garden village:** covered planting benches and clipped hedges; compose a labelled flower display.
- **H1 · Hillside homes:** stone steps and terrace planters; reconstruct a small landscape sketch.
- **S0 · Tea garden:** preserve existing trail use; add a tea-leaf sorting exhibit, distinct from existing cooking.
- **S1 · Moon gate garden:** retain the existing pattern-stone console; add an exhibit explaining its garden symbols without changing its solution.
- **P · Pavilion landing:** lantern posts and a sheltered bench; match a shoreline view to a framed sketch.
- **Homes:** dark timber, paper-like screens, tea shelves and stone garden views; different from Taego's working farm interiors.

### Deston — waterfront city and infrastructure

- **C · Waterfront district:** urban promenade and transit canopy; assemble a simplified waterfront route diagram.
- **W · Pump outpost:** pipes, gauges and a pump-house facade; align three labelled valve icons in a maintenance display.
- **E · Container outpost:** colour-coded cargo bays and loading signs; match destination symbols to cargo labels.
- **H0 · West residential:** brick courtyards and urban planters; assemble a community mural from picture panels.
- **H1 · South residential:** roof gardens and bike stands; organise a neighbourhood noticeboard.
- **S0 · Power substation:** guarded transformer shapes and a circuit diagram; connect a simplified, safe illustrated circuit on a tabletop.
- **S1 · Container yard:** crane frame and stacked containers; sort cargo by manifest rather than physically simulating a crane.
- **P · City pier:** transit shelter and mooring bollards; examine a harbour route timetable that does not imply live services.
- **Deston Central civic square:** waterfront planning model. **School:** city transport map. **Hospital:** public-health history exhibit, not a medical service. **Market:** harbour produce display. **Library:** city archive. Each retains its existing entrance and ID.
- **Homes:** brick/metal apartments, compact kitchens, transit posters and roof-plant details; vary room layouts and personal objects.

### Paramo — volcano research and field geology

- **C · Volcanic caldera:** dark crater-view terrace and measurement mast; assemble a diagram of a fictional volcano's layers.
- **W · Lava-rock outpost:** basalt columns and sample trays; match rock samples to labelled silhouettes.
- **E · Ash survey outpost:** marked stakes and ash-collection screens; order survey cards into a sample record.
- **H0 · Ridge camp:** compact field tents and weathered equipment; prepare a labelled field kit.
- **H1 · Research village:** instrument repair benches and specimen shelves; organise a research notebook.
- **S0 · Volcano monitoring:** retain the survey compass and existing supply delivery drop-off; add an illustrative seismogram board.
- **S1 · Geology camp:** sample crates and map table; classify three fictitious samples by visible markings.
- **P · Basalt landing:** dark-stone pierhead and buoy markers; examine a diagram of coastal rock formation.
- **Homes:** research cabins with specimen boxes, notebooks and protective shutters; volcanic effects remain decorative, not a hazard system.

### Karakin — cliff settlement and oasis stewardship

- **C · Cliff fort:** sandstone ramparts and wind-facing lookout; reassemble a fort-plan tile display.
- **W · Cliff signal outpost:** stacked stone cairns and a signal flag; align a visible sequence of flag shapes.
- **E · Oasis approach:** shaded walking shelter and jar stands; order illustrated water-carrying steps.
- **H0 · Sandstone hamlet:** rock-built courtyards and textile frames; arrange a woven geometric motif.
- **H1 · Oasis homes:** garden walls and shaded water jars; match plant drawings to their labelled pots.
- **S0 · Cliff watch post:** overlook and sightline markers; compare landmarks against a landscape sketch.
- **S1 · Oasis well:** retain the existing pattern stones; add a well-maintenance exhibit without implying real water simulation.
- **P · Cliff landing:** compact rock jetty and rope pulley display; fit rope sections into a drawn pulley path.
- **Homes:** rugged sandstone, small windows, patterned textiles and cliff storage; visually separate from Miramar's mission courtyards.

### Haven — industrial harbour and repair

- **C · Harbour works:** crane silhouette, gantry and quay; assemble a harbour operations diagram.
- **W · Workshop outpost:** hand tools and a painted workbench; match tools to silhouette slots.
- **E · Warehouse outpost:** labelled shelves and pallet stacks; sort inventory labels by symbol.
- **H0 · Dockworkers’ homes:** compact brick houses and communal repair table; reassemble an illustrated lantern housing.
- **H1 · Harbour residential:** brick lanes and laundry frames; sort neighbourhood notice cards into categories.
- **S0 · Freight loading yard:** preserve existing trail use; arrange cargo flags on a loading plan.
- **S1 · Fuel depot:** retain tanks as scenery; align coloured pipe segments on a non-hazardous diagram, not a real fuel operation.
- **P · Working harbour pier:** heavy bollards, hazard stripes and a dock log; match mooring lines to a diagram.
- **Homes:** utilitarian brick, tool racks, metal lamps and small shared courtyards; differ from Deston's modern apartments.

### Livik — woodland craft and northern water

- **C · Nordic falls:** waterfall overlook and timber shelter; order illustrated stages of a river's journey.
- **W · Forest survey outpost:** pine sample rack and woodland map; match cones to labelled tree silhouettes.
- **E · Mill stream outpost:** wooden trough and sluice model; arrange a waterwheel diagram.
- **H0 · Northwood hamlet:** log cabins and sheltered wood piles; fit a simple timber-joint diagram together.
- **H1 · Valley cottages:** wildflower plots and carved porch rails; arrange a valley landscape postcard.
- **S0 · Fishing camp:** preserve existing trail use; sort net floats and tools in a static exhibit.
- **S1 · Woodland sawmill:** retain timber delivery pickup; order illustrated milling steps at a workbench.
- **P · Northern landing:** timber jetty, net racks and a weathered buoy; examine a local boat-building display.
- **Homes:** log construction, carved details, textiles and woodcraft; greener and more river-oriented than Vikendi's snow shelters.

### Nusa — tropical market and nursery

- **C · Seaside resort:** colourful waterfront and wheel silhouette; arrange a resort postcard scene.
- **W · Reef overlook:** shade canopy and reef-colour board; match illustrated reef species without claiming a living reef simulation.
- **E · Palm craft outpost:** palm-fibre screens and craft table; assemble a woven fan pattern.
- **H0 · Palm village:** shaded verandas and shared weaving table; sort leaf shapes into a craft display.
- **H1 · Resort homes:** bright porches and courtyard seating; arrange illustrated visitor postcards.
- **S0 · Island market:** retain orchard delivery drop-off and existing trail use; organise a produce stall by illustrated labels.
- **S1 · Palm nursery:** retain the existing project, garden and kitchen; add a seedling identification board outside their interaction areas.
- **P · Tropical pier:** painted timber, canopy and shell display; retain fishing and add a local coastal field note.
- **Homes:** bright painted timber, airy porches, baskets and palm-fibre decor; avoid copying Sanhok's jungle shrine aesthetic.

### Aftermath — recovery, reuse and memory

- **C · Ruined station:** stabilised station shell, repair scaffolding and a remembrance display; assemble a before/after photo-style illustration from tiles.
- **W · Salvage outpost:** sorted metal stacks and labelled bins; classify reusable materials by symbol.
- **E · Rebuilding outpost:** repair bench and braced wall; place structural pieces into a diagram, without pretending to simulate construction.
- **H0 · Recovery village:** patched roofs and shared resource table; organise a recovery supply board.
- **H1 · Shelter homes:** temporary shelters alongside repaired homes; arrange a neighbourhood rebuilding timeline.
- **S0 · Relief station:** preserve trail use; sort labelled relief-kit items in an exhibit, not a simulated aid service.
- **S1 · Salvage yard:** crane frame and materials racks; match recovered parts to a repair plan.
- **P · Recovery landing:** repaired planks, supply stacks and safety markings; check off a fictional delivery manifest.
- **Homes:** repaired timber and masonry, visible patches, recovered furniture and hopeful plantings; not merely damaged versions of Livik cabins.

## Shared progression and content structure

1. Give each location an authored `locationId`, title, brief note, scene recipe, interaction descriptor and optional reward identifier. Keep IDs of existing locations unchanged; generate new sub-object IDs separately. Describe every interaction in text and expose it through a nearby accessible button as well as any world target.
2. Prototype a few distinct interaction families (e.g. arrangement, matching, sequence and observation) with different authored rules and outcomes, rather than building 100 unrelated engines or repeating one proximity stamp. The individual concepts above may change after testing. Only award a location note after a meaningful completion; allow retry, reset or read-only revisit.
3. Add an optional island collection page showing which locations have been explored and what remains; distinguish discovering a place from completing its interaction. Consider one island-specific cosmetic or journal reward for completing the location set. No completion should gate existing travel or delete prior rewards.
4. Save new state locally with a versioned schema, stable IDs, validation, migration, guarded writes and backup import/export support. Old backups lacking the new field preserve current progress; damaged or future-version saves must not be silently replaced. Offline caching must include all shipped modules and assets after initial online installation.
5. For homes and decorative unnamed areas, use deterministic authored variants per neighbourhood and preserve their present coordinates and interiors. Audit every generated home and repeated prop cluster; distinctness is a visual and functional review, not a claim that every generated house has a wholly bespoke quest.

## Rollout and checks

- **Phase 0 — audit:** inventory every destination, current activity, collider, route, home variant, saved-data dependency and available space. Create a stable location matrix and measure current startup, rendering and memory on representative target devices. Review rights/naming before distribution.
- **Phase 1 — vertical slice:** implement and review Erangel end-to-end, including all eight standard destinations, its five civic places, several home variants, field notes, one or two interaction families, local save/backup and offline launch. Check existing orchard, fishing, trails, city interiors, delivery and lantern flows. Adjust based on actual feedback before scaling.
- **Phase 2 — contrast slice:** implement Miramar and Sanhok to test desert and jungle identity and reuse of the interaction systems. Review landmark silhouettes, approach paths, accessibility and performance before the remaining islands.
- **Phase 3 — remaining islands:** roll out Vikendi, Taego, Rondo, Deston, Paramo, Karakin, Haven, Livik, Nusa and Aftermath in small independently testable batches. Track each destination against its specific concept; do not mark an island complete merely because its palette changed.
- **Phase 4 — final world audit:** compare the original 13 islands side by side, check that no two named locations rely solely on a colour change, and review homes, piers, civic interiors and unnamed areas for repetition. Resolve prop overlaps and validate all routes before release.

**Acceptance for every island:** all eight standard IDs still select reachable places; all existing activities and saves still work; every location has its own recognisable scene and field note, plus an understandable interaction or explicitly documented existing activity; residential variants remain enterable; piers remain usable by boat; completions survive reload, backup and offline launch. Erangel and Deston additionally cover every civic destination. Automated tests should cover stable IDs, walking and dock routes, collision clearances, migration, backup, offline cache, desktop/mobile-emulated interaction and storage failure. Manual real-device and player testing, accessibility review and measured performance remain separate required work, not something the plan assumes is complete.
