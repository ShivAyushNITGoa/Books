# Enclosed buildings / physical connections / detailed space / native 2K

## Latest 15-point request

The user requested closed buildings and rooms rather than open offices/lab, repaired telegraph and transformer/grid connections, deeply corrected Carrington equipment, detailed phone workplace and satellites, improved camera travel/cities/aurora/ships/Earth descent, relevant controlled effects, a richer monitoring station and solar-wind/field interaction, and a 2K export.

The current source implements the changes described in README.md. Native target: **2560×1440 / 24 fps / 6,793 frames**, unchanged approved complete voice-04 at originals-first 1.2×. A new chapter-relative 122-event/bed effects mix ducks under the narration. The previous completed 720p video remains unchanged and clearly historical.

### Actual source-level checks so far

- 66 project tests pass, including every-frame camera-envelope clearance across all five enclosed rooms.
- Preflight caught a too-short observatory-to-space transfer and a too-fast phone departure. Their timings were extended, not thresholds weakened.
- Every-frame architectural tests caught the battery-free departure grazing Boston's roof and the modern-city arrival clipping the control building's rear roof. Added explicit exterior climb/approach anchors; no building shell is hidden to pass the camera through it.
- A cable bound assertion exposed floating-point roundoff of 4e-16 at an exact boundary; the numerical test uses 1e-12 tolerance, preserving no-overshoot semantics.
- Full-size review found repeating aurora zigzags from world-coordinate vertex frequencies on a wide curtain. Normalized UV-driven folds replace that aliasing. The new harbour ripple patch now has soft spatial and view-distance fade instead of a visible black rectangle.
- A ray cast identified the unexplained disk in the phone-office floor as an old regional bridge pier. The bridge now approaches outside the building footprint, with a 1,200-sample corridor regression.
- Adaptive camera near clipping removes kilometre-distance sea/globe depth fighting; overview fog scales with altitude, and local terrain blends in earlier. A left-side observatory view exposes telescope, support and easel together.
- All 60 frozen-source native 2560×1440 stills / seven sheets were inspected. Frozen-source native 2K browser checks passed **304 samples / 16 deterministic seeks / no errors, issues or warnings**. No-undef checks passed for all scene, engine, actor and direction modules; 52 kit tests and strict 40-file / 20-original integrity passed.
- Three native 2K temporal clips (24 frames each) decoded successfully; six sampled frames from each were inspected.
- **Full native-2K export now complete:** 301,930,355 bytes, 2560×1440 / 24 fps / 6,793 frames / 283.041667 s. Strict full A/V decode, all-frame diagnostics and loudness checks passed: no dropped/duplicated/exact-repeat/near-black frames; final −16.77 LUFS / −1.70 dBTP. SSIM against picture mezzanine: 0.995028.
- Final compressed-file review inspected six chapter sheets (51 frames), ten overview sheets (114 frames) and nine candidate-transition sheets (72 frames). Rapid transfers and brief wall-dominant/sparse views remain disclosed, not hidden behind test passes. See [current final-file review](delivery/native-2k/REVIEW.md).
- Post-render rerun: 66 project tests, 52 kit tests and strict 40 bundled / 20 original integrity passed. New [2K video](https://github.com/ShivAyushNITGoa/Books/releases/download/carrington-enclosed-native-2k-8595c5e/carrington-event-narrated-landscape-2k.mp4), [QA](delivery/native-2k/QA.json), [frame audit](delivery/native-2k/FRAME_AUDIT.json). Root delivery/720p and its QA remain the unchanged predecessor.

Large 2K media stays ignored and is distributed as a full-quality file / release asset, not compressed into Git's per-object size limit. Source hashes, final decoded native dimensions and matching audio/QA gate publication.

---

## Historical revision ledger (not the current delivery)

# City / office / high-resolution Earth revision

The latest requested eight-point improvement round supersedes the preceding delivery. See the project README for implemented changes. Road collisions were traced to hospital/bank footprints crossing the 8-unit traffic road, plus contradictory cross-streets. Road reservations and lots now have a single shared contract. Seated support is a character/chair contract, not just a chair prop placed behind a standing rig.

Approved original audio remains **1.2× / 6,793 frames / 283.041667 seconds**. New source has **56 project tests**. Native still/temporal preflight and final browser checks passed (304 states / 16 seeks / no errors or detected issues). The full film is exported, decoded and audited: 94,689,849 bytes / all 6,793 frames. Final compressed-file manual review scope is recorded in `delivery/REVIEW.md`. The previous complete 1.2× video remains in history at `50c0b36`; do not label it as the new delivery.

---

## Earlier revision history (superseded)

# Expanded-landscape / 1.2× revision

## Latest user instruction takes precedence

1. **1.2× of the original created VO**, not a compounded speedup of the previous film.
2. Repair place-to-place camera motion.
3. Correct the transformer transport vehicle.
4. More detailed ships.
5. Larger, substantially more detailed high-resolution land, trees and landscapes, not small sparse plates.

### Executed audio-first step

Reassembled all five original approved voice-04 takes before a single `atempo=1.2`. Baseline 339.625 s → **283.041667 s / 6,793 frames at 24 fps**; 0.020833 s rounding tail. All 68 paragraphs and 108 captions retained; Foley retimed separately. Previous 1.25× film/QA archived under ignored output and preserved at `1879af9`.

### Root causes found / source changes

- **Camera:** Cartesian position continuity did not prevent massive last-frame scale changes. A redundant final battery-free key sent the camera offshore before returning to Portland. Removed that key; eye and aim now share logarithmic visual-scale reparameterization. Added geographical climb/arrival and orbital descent anchors, plus terrain clearance. New tests measure frame-to-frame view-angle and log-focus change, not only world speed. Cinematic travel is still compressed, not real-time.
- **Transformer transport:** the old tractor was literally the passenger-car factory, with a disconnected low-detail trailer. New dedicated heavy-haul assembly has coincident kingpin/fifth wheel, a raised gooseneck, four trailer axles, three tractor axles, load saddles, shipping caps, tie-down lugs/chains, actual cab/chassis/tanks/mirrors/hoses/lights. Cargo/tractor/trailer translate as one unit; wheel angles derive from travel.
- **Ships:** ellipsoid hulls and single flat triangles replaced with original indexed station hulls/caps, decks and plank lines, cabin/window/hatch details, bulwarks, spars, tessellated shaped sails with edge ropes/seams, attached rigging/ratlines, anchor/rudder/fenders and moorings. No modification of frozen ship projects.
- **World:** small coarse flat polygons replaced by four expanded smooth coastlines and a deterministic multi-resolution height field (441,900 triangles / 571 tiles), near cells 5 units, 4K tiled grain/ground texture, biome and height variation, beaches, hills/ridges, graded support clearings, 28,660 trees / seven tree types, dense woodland groves, field agriculture, rocks, settlement and harbour dressing. Resolution boundaries share heights to prevent holes. This is original stylized compressed geography, not measured GIS.

### Actual preflight-driven fixes

The first 51-image expanded-world review found new foreground buildings blocking service-story views and inappropriate broad crosswalks in non-road yards. Removed dressing from grid/control/transformer sites and restricted street dressing to the actual city/Québec roads; crosswalks now occupy plausible widths. Moved the far mainland coast back from the harbour sightline, reduced ocean specular burn, and placed the aurora at sky distance rather than as a curtain in front of new distant hills. A frame-angle regression caught the Redhill departure brushing a hill; an explicit climb anchor repairs it. Farm grading was corrected to retain each plot’s natural elevation, avoiding artificial deep craters. Camera/frond proximity found by the browser was resolved by moving and raising the harbour palm row. View-frustum instance compaction removes only off-screen trees, preserving original transforms for deterministic seeks; distant tessellation is reduced only for tiny crowns.

### Current state

Audio and revised source built; **46 project tests / 52 kit tests / strict originals integrity pass**. Final actual browser preflight passed **304 samples / 16 deterministic seeks, zero errors/issues/warnings**. All six sheets from 51 native stills and 6-fps decoded samples of the orbital-descent and heavy-hauler short clips were inspected. The new 6,793-frame full export and final-file QA are complete: 94,688,400 bytes; all A/V decoded, 6793 all-frame diagnostics, no near-black frames. Final compressed-file manual review scope is documented separately in `delivery/REVIEW.md`; automated checks do not establish user aesthetic approval.

---

# Earlier connected-world revision history (1.25×; superseded)

# Connected-world revision — response to film review

## Request and timing authority

The user's final instruction is **1.25× voice speed**, superseding the interrupted 1.5× instruction. Same five approved voice-04 recordings; no new voice, omissions or pitch shift. `tools/retime_audio.py` recreates the original assembly and pause-constrained alignment before applying `atempo=1.25` once. It cannot accidentally compound a previous speed change.

- Baseline: 339.625 seconds / 8,151 frames.
- New timeline: **271.708333 seconds / 6,521 frames / 24 fps**.
- 0.008333-second frame-rounding tail beyond 339.625 / 1.25.
- All 68 paragraphs and 108 captions retained. Foley starts retimed separately; clicks are not treated as speech or used to drive mouths.

## Root-cause audit and structural changes

| Rejected behavior / actual source cause | Revision |
|---|---|
| All chapters placed at `x = ordinal * 95` on an exhibit strip | Persistent surface geography on one spherical Earth; separate towns, rural coastline, ocean, islands, England, Québec and modern districts. No duplicated harbour for the ending. |
| Boston and Portland desks only 8.6 units apart in one room | Two offices in two towns **295.68 horizontal units apart**, with 28 consecutive line spans and a substantial rural journey. Inset map explains approximately 160 km real separation and compressed regional scale. |
| Repeating left/right camera pattern every ~4 seconds | Replaced the pattern generator entirely with individually authored world-space shot anchors: task approach, optical insert, line-following flight, waterfront track, urban street progression, satellite-to-receiver push and pull-away. Bounded Hermite tangents stop long transfers dragging room inserts through props. |
| Vehicles all moving +X, including the opposite lane; static bus; doors intersect wheels | One continuous closed road loop. Orientation follows travel tangent; opposite lanes genuinely travel opposite directions. Wheels rotate by traveled distance / radius. Extruded body silhouettes have real wheel-arch openings; bus door moved ahead of front wheel. Front/rear glass, side windows, lights, mirrors and hubs are modeled separately. |
| Smartphone was a flat rectangular icon board; incomplete physical support | Device-sized 20 cm bevelled solid phone with separate inset, single-sided screen, speaker/camera, side buttons and cradle; actual macro camera inserts, not a person-height board on the table. Legible navigation screen: map, route, location marker, uncertainty circle, separate GNSS and cell-data status. |
| Curved GPS paths ending at arbitrary ocean points; floating phone beside globe | Four straight satellite-to-one-receiver LOS paths, checked against the opaque sphere. Receiver stays outside the surface. No phone beside the planet: camera descends to the actual ground device for the uncertainty result. GPS is receive-only, not a ground power circuit or phone uplink. |
| Field was an oval cage, including paths through Earth | Analytic `r = L sin²θ` exterior dipole curves with surface footpoints, 11° tilt, sunward compression and antisolar elongation. Direction arrows follow external terrestrial field toward the geographic-north magnetic region. All sampled points remain outside 1.025 Earth radii. Geometry is a schematic, not MHD/reconnection simulation. |
| Earth intersected the floor / looked like a hemisphere prop | One full 3D globe, radius 20,000 world units. Ground locations are positioned on its surface with tangent-frame orientation. No platform beneath the astronomical planet; whole-Earth and ground shots use the same persistent sphere. |
| Solar loops had floating feet; flare and CME looked like the same wire sphere | Active-region loops have both feet reprojected onto the photosphere; localized bright patches are separate from a hollow, expanding angular CME front and plasma markers. Front approaches the dayside field from the Sun, not from behind Earth. No burning/exploding Earth. |
| Power crossarms ran along the line; phase conductors did not meet insulators | Crossarms now transverse to line direction, three distinct phase terminal positions, sagging phase spans at insulator tips, connected bushing drops. Grounded neutral originates at its own bushing, not tank center. Underground feeder route begins/ends at modeled substation and service ports. |
| Telegraph incoming drops did not meet the regional route; battery removal ambiguous | Regional line endpoints use the same tangent transform as office drops. Distinct cell electrodes/series jumper, line→instrument→key→source→earth wiring; removed source is bypassed while line and earth-return remain connected. Regional signal wires are not modern three-phase power wires. |

## Review-driven corrections during this revision

The first actual native chapter review was not accepted as a final export. It exposed a large harbour sign blocking the camera, road/flat-base intersections, a ground-view oversized Sun, and a transfer that lost Earth. Changes removed the floating editorial signs and local exhibit platforms, aligned ground roots to the sphere, placed the harbour camera on the waterfront side of its buildings, restricted exaggerated solar-diagram annotation to the space view, and retained the planet as the transfer subject longer.

The second full chapter review confirmed Boston and Portland as separate physical offices connected by a long line; phone, vehicles, Earth and field were readable. Follow-up camera keys keep the orbital subject visible longer and preserve the historical office during the historical recap before entering the explicitly modern comparison room. Browser collision evidence was upgraded to use original primitive bounds within batched meshes, and an exact sphere-distance check instead of treating the Earth's empty bounding-box corners as solid.

A final coordinate audit also aligned the globe's texture/geographic axis with the Boston tangent frame and made the orbital receiver **the exact same world-space point as the ground phone**. Four satellite positions were moved to that receiver's visible hemisphere; tests verify all four LOS paths and the cross-scale coordinate equality. Redhill's projected-image observation is shown in daylight, not under the aurora-night lighting used for the later American accounts.

## Scope limits, not hidden promises

This remains an original stylized film. Ground geography is compressed and Earth/Sun/orbit sizes and distances are not a single calibrated metric scale. Town facades, coastlines and the modern representative city are interpretive, not a GIS survey. Québec is a separate historical reconstruction; modern districts are an explanatory hypothetical location. The long-distance camera moves are compressed cinematic journeys, not real-time travel. Space annotation layers are enabled for their explanation; this is not physical disappearance of magnetic fields or RF hardware.

The field/CME/electrical/GNSS models explain mechanisms; no exact solar-plasma, full circuit, grid-failure or satellite-orbit simulation is claimed. Four-satellite visibility is checked for this authored short shot, not an operational GNSS constellation. Captions remain pause/word weighted rather than phonetically forced aligned. A passing automated audit is not user aesthetic approval.

## Prior delivery state — historical only

The **previous revised narrated MP4** was included in the historical `delivery/`: 271.708333 seconds, 6,521 native 1280×720 frames, 24 fps, 90,931,811 bytes. Approved voice-04 uses 1.25× pitch-preserving tempo. All A/V fully decoded; no dropped/duplicated/exact-adjacent-repeat or near-black frames. Final audio: −16.79 LUFS, −1.28 dBTP. 37 project tests, 52 kit tests, strict originals check, 296 browser states and 16 deterministic seeks pass.

All six final chapter-review sheets, all ten 2.5-second overview sheets and six candidate-transition sheets were inspected from the actual compressed delivery. **Review is sampled, not user approval.** Rapid compressed transfers and occasional sparse/empty transition views are still visible (notably around 134–135 s); short scale transitions can feel abrupt. Some oblique wall signs crop. These are disclosed in `delivery/REVIEW.md`, not hidden behind the automated camera tests. The old MP4/QA belong to `77be8ff`, not this revision.
