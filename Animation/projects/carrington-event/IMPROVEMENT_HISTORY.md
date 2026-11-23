# Carrington: first version → final native-2K delivery

This is the cumulative improvement inventory requested after delivery. It records implemented changes, rejected approaches, reusable practices and remaining limits. **Delivery and passing tests are not user aesthetic approval.** Do not mistake an intermediate QA report, a preview or an old MP4 for the final film.

## 1. Revision sequence and evidence

Commit IDs refer to this repository's history. The [revision ledger](REVISION.md), [accuracy ledger](ACCURACY.md) and [final-file review](delivery/native-2k/REVIEW.md) supply additional detail.

| Stage | What actually changed | Evidence / outcome |
|---|---|---|
| First authored landscape version | Complete 17-stage English explainer; selected voice-04; dimensional characters, narrative props, camera, captions and browser validation. Locations initially arranged as a connected explanatory exhibit field, not real separated geography. | `c7858fc`; 1280×720 / 24 fps / 339.625 s / 8,151 frames; initial 21 project tests. Inherited corrected character/IK utilities from the prior foundation; not invented anew here. |
| First completed export | Added completed narrated file, final decode, frame diagnostics and actual encoded-file QA. | `77be8ff`; original-tempo 720p delivery. Exhibit-row geography and repetitive camera approach remained problems. |
| Connected-world rebuild | Replaced exhibit arrangement with separated persistent places on one spherical Earth; individually authored routes; rebuilt vehicles, circuits, field/CME and GNSS. Narration rebuilt from original takes at 1.25×. | `dc651f3` → `1879af9`; intermediate 271.708333 s / 6,521 frames. The interrupted 1.5× instruction was superseded, not a final delivery. |
| Cross-scale and performance corrections | Co-located phone and orbital receiver, corrected phone size and real macro inserts, restored daylight observatory, aligned globe geography; batched linework/markers without changing geometry. | `c5eefab`, `5ffd6ee`, `8812948`, `d241077`. |
| Expanded-world / final tempo correction | Latest tempo became **1.2× original**. Added larger varied terrain, detailed ships, a real heavy-haul rig and better scale-aware travel. Repaired grading, sightlines and palm clearance; added spatial culling. | `15d40a3`, `4118738`, `aa134e3` → `675a610`, `50c0b36`; 283.041667 s / 6,793 frames. |
| City / office / 8K-Earth revision | Corrected road/lot collisions and operator seating; expanded cities, offices and grid hardware; introduced cartographic 8K Earth artwork and asset provenance; removed unwanted persistent editorial HUD. | `dd072cd` → `f1746c4`, `8c80c08`; 56 project tests; historical 720p film remains preserved. |
| Enclosed-building / detailed-space / native-2K revision | Full building shells and rooms; actual entrance/exit routes; rounded exact cable terminations; deeper observatory/phone/control/satellite/marine/aurora detail; earlier Earth loading, adaptive clipping, storm-field coupling and new quiet effects mix. | `8595c5e`; 66 project tests, 52 original kit tests, native browser and visual/temporal preflight. |
| Final export, review and delivery | Full native 2560×1440 encode, strict final-file validation, sampled visual inspection, separate current QA and historical QA. Source/delivery records pushed. | `8dc4372`, `17d3389`; 301,930,355-byte final MP4. Release asset upload failed; no permanent public release link is claimed. Later temporary download page added in ignored output, not part of the film. |

## 2. Complete improvement inventory

### A. Script, history and narration

1. Preserved the complete approved story across 17 chapters rather than shortening narration to hide visual/timing problems.
2. Used the approved **voice-04**, not substituted rejected voice auditions.
3. Assembled five unchanged original takes before retiming; avoided applying speed changes to an already-speeded film.
4. Recorded the actual progression: original tempo → intermediate 1.25× → final **1.2× originals-first**. The final film is not the abandoned 1.5× attempt.
5. Preserved pitch and aligned the final duration to the 24-fps frame grid, including the short padding tail.
6. Retimed chapter/action boundaries, amplitude data and all **108 captions** with narration; kept burned-in and sidecar captions.
7. Kept caption alignment claims honest: measured pauses plus word weighting, not phonetic forced alignment.
8. Corrected solar observation to a **projected telescope image**, not dangerous direct or unaided viewing through a telescope.
9. Corrected Sun-to-technology distance wording to millions of kilometres where appropriate; kept thousands for terrestrial telegraph wires.
10. Distinguished actual 1859 history, the separate 1989 Québec reconstruction and conditional modern risks. No claim that modern civilization literally existed in 1859, that all phones explode, or that every hospital instantly loses all backup power.

### B. World layout, geography and scale

11. Replaced adjacent exhibit rows with persistent separated locations: Boston, Portland, Redhill, harbour, Québec, modern city, grid, transformer yard, phone workplace and monitoring centre.
12. Separated Boston and Portland rather than staging two operators a few units apart; connected them with a long multi-span line and rural journey. Disclosed compressed distances.
13. Used one spherical Earth with tangent-frame ground locations instead of a globe prop intersecting a floor.
14. Made local phone/receiver coordinates and the orbital receiver the same world-space point.
15. Aligned globe geographic/texture axes with the regional frame; restored correct daylight for Carrington's observation.
16. Replaced small sparse terrain plates with expanded coastlines, smooth multi-resolution landscape, beaches, hills/ridges, farmland, rocks and settlement dressing.
17. Added mixed woodland with seven tree types and varied distributions, rather than simply repeating one tree silhouette. Expanded-world build records 28,660 trees and 441,900 terrain triangles; these are project measurements, not future quotas.
18. Matched terrain-resolution boundaries; graded buildings/fields/support clearings to natural elevation instead of creating crater-like pads.
19. Moved distant coast/foreground dressing to protect harbour and services sightlines; removed oversized signs and platform-like outdoor staging.
20. Added an **8K coastline-derived Earth atlas**, illustrative biome/relief shading and **4K clouds**, with asset-source/provenance documentation. These are not measured satellite imagery or DEM data.
21. Prewarmed Earth textures before frame zero and enabled regional terrain earlier on descent; blended clouds/local detail with altitude rather than revealing an empty low-detail planet at close range.
22. Used altitude-aware fog and adaptive near clipping to reduce sea/globe depth fighting across astronomical and room-scale shots.

### C. Camera direction and continuity

23. Replaced the repeated pendulum/exhibit-row motion recipe with individually authored eye/aim routes: establishing travel, task approaches, optical inserts, shoreline tracks, satellite detail passes and phone macros.
24. Kept required continuous movement while varying speed for readable explanations; did not treat a global playback-speed increase as sufficient camera improvement.
25. Used bounded interpolation and scale-aware/logarithmic focus travel across local, regional and space distances; removed redundant offshore-return keys.
26. Added explicit climb/descent, exterior approach and doorway anchors rather than sending the camera through ceilings or hiding shells.
27. Extended too-short lab-to-space and phone-departure transfers; corrected Boston roof grazing and control-building rear-roof approach by moving keys, not weakening tests.
28. Measured frame-to-frame view-angle/scale and clearance in addition to position/speed. World-unit cosmic velocities are not a meaningful universal camera-quality score.
29. Added deterministic nonsequential seek checks so animation/state/culling agrees when playback jumps backward or forward.
30. Reviewed chapter samples **and transitions** at native resolution; later reviewed large-change candidates from the final compressed MP4.

### D. Characters, rooms and working objects

31. Continued the rounded dimensional character foundation: pale rounded heads, clustered hair, compact bodies, joined tubular limbs, attached facial features, actual world translation and task interaction. This builds on earlier character work, not a new Carrington-only style.
32. Corrected task approach aisles, torso/table separation and reachable limb/IK envelopes rather than allowing apparent furniture intersections.
33. Added supported operator seating rather than leaving a standing-height character ambiguously hovering beside a decorative chair.
34. Expanded room furnishing: desks, documents, storage, lamps where appropriate, books, racks, practical fixtures and workstation accessories.
35. Replaced open office/lab sets with opaque full-height building envelopes: roofs, side/front/rear walls, glazed apertures, open entrance doors, vestibules, partitions, floor support, beams and exterior trim.
36. Kept those shells physically present; entry uses doors instead of camera-dependent disappearing walls. Camera-envelope tests cover all five working-location shells.
37. Rebuilt Carrington's refractor with an aligned supported tube, recessed objective, focus rack, support/tripod and screen easel.
38. Corrected the projection beam to terminate on the screen; improved flare-patch visibility and lab insert framing; removed an unsupported/conflicting lamp.
39. Gave the phone a real device-sized bevelled body, single-sided inset display, buttons, speaker/camera, cradle and tabletop support; used camera macro inserts rather than enlarging it beside Earth.
40. Expanded the phone's research office with shelves/reference material, server hardware, furnishings and accessories.
41. Found an unexplained office-floor disk by ray casting: a regional bridge pier crossed the building footprint. Rerouted the bridge approach and added a 1,200-sample corridor regression.
42. Expanded the monitoring station into an enclosed furnished operations building with consoles/keyboards, racks, status lights, cable ladder, service equipment, glazed partition, rooftop observatory, HVAC and weather mast.
43. Removed unwanted persistent main-display navigation/data overlays and duplicate opening title while retaining relevant captions, brief chapter cards and in-world monitoring screens.

### E. Historical lines, power grid and transport

44. Defined shared terminal coordinates rather than separately eyeballing wire ends. Office drops, regional telegraph lines and wall feedthroughs meet the same ports.
45. Modeled telegraph line/instrument/key/source/earth-return relationships. Removing the battery leaves the illustrated storm-driven line/earth path intact through a bypass.
46. Replaced overshooting/sharp-corner approaches with exact-endpoint straight runs and rounded quadratic fillets, with insulator plates and service loops.
47. Turned transmission crossarms transverse to their routes and placed conductors at insulator tips; separated phases, jumpers, shield wire and neutral/ground.
48. Connected HV/LV bushings, switch input/output lugs, closed switch blades, grounded vault transitions and regional feeders; removed duplicate central wires and dead-end feeder spurs.
49. Added more detailed substation/transformer hardware and explanatory windings, while labeling educational simplification rather than claiming certified engineering clearances or an electrical solver.
50. Replaced car-as-tractor and detached trailer with a dedicated heavy-haul assembly: matching kingpin/fifth wheel, gooseneck, three tractor/four trailer axles, saddles, shipping caps, tie-downs, cab/chassis/tanks/mirrors/hoses/lights.
51. Made cargo and rig translate together; matched trailer deck/load height and derived wheel motion from travel.

### F. Cities, vehicles and marine environment

52. Introduced a consistent road/lot reservation contract; moved hospital/bank and other footprints off travel lanes and checked road clearance rather than allowing cars through buildings.
53. Put cars/buses on a continuous loop with tangent-aligned heading and genuinely opposite lane directions; animated bus translation and wheel rotation.
54. Added vehicle wheel-arch openings, separately modeled glass/lights/mirrors/hubs and doors clear of wheels.
55. Expanded city density/detail on reserved lots: shopfronts, canopies, coping/hatches/water storage, bins, bollards, cycle stands and corner traffic signals, without adding contradictory roads.
56. Replaced simple ellipsoid/triangle merchant boats with authored station hulls/caps, plank decks, cabin windows/hatches, bulwarks, spars and shaped tessellated sails.
57. Added sail seams/edge ropes, rigging/ratlines, anchors, rudders, fenders, moorings, deck cargo/barrels, belaying details, wheel and a supported tender positioned away from the mast.
58. Added quay bollards/coils/ladders/crates and fixed harbour water appearance with transparency, soft edges and distance fade instead of a visible dark rectangle.
59. Preserved prior ship projects and their accepted integrated-bulb/no-flicker/no-repeated-orbit corrections; Carrington ship work did not overwrite them.

### G. Space, solar storm, aurora and technology mechanisms

60. Distinguished bright electromagnetic flare patches from an independently expanding hollow CME/plasma front; anchored solar-loop feet to the photosphere.
61. Replaced the intersecting cage-like field with exterior dipole-style curves, geographic tilt, sunward compression, antisolar tail and surface-adjacent footpoints; kept sampled geometry outside the opaque Earth.
62. Added dayside bow shock, diverted solar-wind traces, magnetotail and polar emission ovals. Storm approaches the dayside rather than igniting or passing through solid Earth.
63. Rebuilt aurora as finely tessellated folded curtains with a green lower rim, red upper emissions and filament detail. Replaced world-coordinate frequency aliasing with normalized-UV folds.
64. Added spacecraft detail: six articulated array wings / 300 cells, backsheets/braces/hinges, foil seams/fasteners, radiator louvers, parabolic antenna/feed struts, thrusters and tracker; directed a close approach so it is visible.
65. Used four distinct straight satellite-to-one-receiver LOS paths, checked against Earth; represented GNSS as receive-only, not a phone uplink or a ground power circuit.
66. Separated cell-data and GNSS uncertainty states; treated satellite/radio/navigation effects as conditional, not universally destroyed hardware.
67. Preserved backup-generation and protective-action context; monitoring may mitigate impacts but does not stop solar eruptions or guarantee safety. Scientific geometry remains schematic, not MHD/grid/orbit simulation.

### H. Sound, rendering, evidence and delivery

68. Moved sound scheduling to the current chapter timeline instead of leaving effects on obsolete narration times. The final mix contains **122** quiet cues/beds, not a claim that more effects is always better than earlier mixes.
69. Added relevant telegraph key/spark, paper, shore/rigging, traffic, diesel, transformer hum, monitoring alert and device-tap sounds, with deterministic synthesis and no borrowed recordings/music.
70. Added speech sidechain ducking, restrained cue gains, measured loudness and pre-AAC headroom. Labeled two space accents as non-diegetic rather than sound travelling in vacuum.
71. Batched static linework/markers and used deterministic spatial/frustum/distance culling to reduce render cost without changing original transforms or story geometry.
72. Froze hashes for runtime code, production contract, vendor/font assets, Earth artwork, narration, captions and Foley; compared browser, picture and delivery sources and rejected drift/stale soundtracks.
73. Used native **2560×1440** render targets for both 3D and overlay, PNG framebuffer capture at 2K, CRF18 picture and CRF20 delivery. Did not upscale 720p or force a long 2K film under Git's 100 MB object limit.
74. Added temporary outputs/atomic delivery handoff, full-frame camera telemetry, complete A/V decode, frame hashes, SSIM, loudness and all-frame aspect-correct visual diagnostics.
75. Expanded meaningful regression coverage from initial 21 to final **66 project tests**; final preflight also passed 52 original kit tests, strict 40 bundled / 20 original integrity, and 304 browser samples / 16 deterministic seeks with no reported errors/issues/warnings.
76. Performed native preflight: 60 stills / seven sheets and three decoded 24-frame motion clips, six sampled frames per clip. These were previews, not mislabeled complete exports.
77. Completed and monitored the full 6,793-frame export, then reviewed actual compressed-file samples: 51 chapter, 114 overview and 72 extra transition frames.
78. Preserved old approved audio/originals and historical media/QA instead of silently relabeling prior 720p output as the requested new revision.
79. Separated final native-2K QA/review/checksums from historical QA. Reported actual final results: **−16.77 LUFS / −1.70 dBTP**, SSIM **0.995028** against picture master, zero dropped/duplicated/exact-adjacent-repeat/near-black frames.
80. Learned a delivery-platform limitation: GitHub asset upload failed; a workspace `sandbox:` link was not accessible in the user's shown UI; a raw preview URL produced a missing-access-token 403. Added an authenticated-preview fetch-to-Blob download page. This workaround was implemented, but **successful user download was not confirmed**. Never claim a delivery URL works solely because local HEAD/range requests succeed.

## 3. What is reusable now

See the new [reusable production kit](../../tools/production/README.md) and [future-film checklist](../../templates/film-production/ACCEPTANCE.md). These are project-neutral helpers and templates, not changes to the frozen delivered Carrington runtime:

- `engine/production/rounded-route.js`: dependency-injected Three.js exact-endpoint fillets for cables, hoses and conduits.
- `engine/production/timing.js`: originals-first frame-aligned tempo planning, non-mutating original-cue retiming and chapter-relative cue scheduling.
- `tools/production/provenance.mjs`: explicit input snapshots, added/removed/changed detection, fail-on-drift verification and refusal to overwrite a frozen snapshot.
- `templates/film-production/`: production-contract, input-list and acceptance/review templates.
- `tests/production-reuse.test.mjs`: unit and CLI regressions for those shared helpers.
- Existing Carrington tools remain working **reference implementations**, not falsely advertised generic drop-ins: rendering, browser checks, original-take assembly, procedural Foley/ducking, atlas generation, finalization and all-frame diagnostics still need a new film's paths/contracts.

Do not copy Carrington's 1.2× tempo, 24 fps, 2K, 17 chapters, camera coordinates, geographic scales, colors, specific sound cues or test thresholds into every film. Use the next script and latest user instructions as the authority.

## 4. What remains imperfect

The final film still has very rapid compressed transfers, occasional sparse terrain/sky or edge-framed Earth, some cropped in-world labels and brief wall-dominant architectural views, notably around 108.8–109.1 and 255.8–256.3 seconds. Tests are not universal full-mesh collision certification. Scientific/geographic scales are illustrative. Manual inspection was sampled, not every-frame native-resolution approval or complete manual audio listening. A permanent public upload and successful end-user download were not confirmed.

Carry these forward as explicit prevention/review items, not as defects that were magically eliminated by a green test suite.
