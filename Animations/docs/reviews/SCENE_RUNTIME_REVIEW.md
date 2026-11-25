# Third-pass review: scene construction and runtime invariants

Reviewed 2026-11-25 on `arena/ee0ab61f-books`, against source commit `653206fdd3e351fd42a7bbf4c3fe1ea4567dd848`.

This extends [REPOSITORY_ANALYSIS.md](REPOSITORY_ANALYSIS.md) and [CODE_REVIEW.md](CODE_REVIEW.md). It concentrates on previously less-examined scene builders, absolute-time updates, camera implementation, visual state and QA boundaries. **No production code, locked originals, media or historical QA records were changed.**

## Executive result

Six additional findings are substantiated below. They are different from the earlier caption-range, map-frustum, detached breathing, editor and exporter defects:

| ID | Priority | Finding | Evidence |
| --- | --- | --- | --- |
| S01 | Medium | Six Beringia predators collapse into two exactly overlapping poses | Actual production scene graph at an authored shot midpoint |
| S02 | Medium | Beringia kelp is disconnected from its seabed; most bubbles are outside the floor footprint | Actual mesh/group positions and particle attributes |
| S03 | Medium | Bering Strait floe drift puts ice outside its water and inside the shore cliff | Actual production update at an authored shot midpoint |
| S04 | Medium | Aral's purported miter gates neither meet nor attach to the chamber walls | Actual gate bounds and update control flow |
| S05 | Low | Carrington wheel rotation jumps at a closed-route wrap | Actual wheel quaternions immediately before/after wrap |
| S06 | Low | Beringia ground textures submit invalid CSS color strings | Captured generated strings and direct source comparison |

Priority reflects the demonstrated construction/runtime defect, not a claim about its pixel prominence in an existing export. Camera framing, occlusion and final-raster impact still require browser inspection. In particular, S05 is a small detail even though its angular discontinuity is measurable.

The principal lesson is that **object counts, finite transforms and continuous root positions do not prove coherent scenes**. Distinct objects can share one pose; a floor and its plants can use different height datums; a closed path can still reset wheel phase.

## Evidence program

```sh
node analysis/review-scenes.mjs
```

The [read-only diagnostic](analysis/review-scenes.mjs) imports the production builders and bundled Three.js without downloading packages. It builds scene graphs and executes their updates. A minimal `document`/Canvas stub supports procedural texture creation only. **It does not rasterize textures, validate Canvas rendering, compile shaders, decode audio/video or execute a browser.** CSS strings are captured rather than accepted as proof of valid styling.

The script prints its observations. Exit success means the diagnostic completed, **not** that the defects have been fixed. It also includes two negative controls that ruled out suspected boat issues.

## S01 — Predator placement is overwritten with one position per species

**Medium · reproduced.**

Files: [mammoth plains](../../sources/books/Animation/projects/beringia-crossing/world/mammoth-plains.js), lines 19–20 and 33–34; [animal factories](../../sources/books/Animation/projects/beringia-crossing/world/common.js).

Construction gives four wolves X coordinates `15, 18, 21, 24`, all at `z=18`. Two cats start at `x=-18,-13`, both at `z=20`. The runtime then assigns every wolf `x=15+sin(t*.25)*3`, and every cat `x=-18+sin(t*.2+1)*3`.

At the first mammoth-plains shot midpoint, **26.583333 s**:

- All four wolves have position `[16.064254, 0, 18]`, with identical orientation and scale.
- Both cats have position `[-17.899575, 0, 20]`, with identical orientation and scale.
- Six predators therefore have **two unique root transforms**, while telemetry reports `predators: 6`.

The same-species factory geometry is identical too. This is exact superposition, not animals merely walking close together. It is separate from the earlier detached-breathing problem: correcting breathing alone will not recover individual placement.

**Correction direction:** retain each animal's immutable base position and add absolute-time motion to that base, optionally with per-animal phase. Test transform separation after `update`, not just constructor counts. Preserve direct-seek determinism.

## S02 — The underwater scene has inconsistent vertical and spatial datums

**Medium · reproduced for grounding/particle extent; secondary sway concern measured.**

Files: [kelp forest](../../sources/books/Animation/projects/beringia-crossing/world/kelp-forest.js), lines 8–24; [kelp, rock and bone helpers](../../sources/books/Animation/projects/beringia-crossing/world/common.js), especially `kelp`, `boulder`, and `bone`.

The modeled seabed is a `120 × 60` plane at **y=-4**. The kelp bed is at y=0, and its strand helper starts each stem at its own local y=0. At the first forest shot midpoint, **254.666667 s**, the first plant root is `[-50,0,-22]`: **four units above the seabed**. Rocks and bones are similarly created relative to y=0/.2 rather than the seabed. The nominal water sheet is at y=-1; the plants start above that sheet as well.

Bubble placement reuses a twelve-column layout for 220 particles but never wraps its row index. `z=-22+floor(i/12)*10` extends through z=158, whereas the floor ends at z=30. At that authored midpoint, **148/220 bubbles are outside the floor's XZ footprint**. They can still be legitimate water particles outside a finite floor, but this is inconsistent with the compact modeled forest and wastes most of its nominal local particle population.

The kelp helper also rotates each complete cylinder around its center while moving the tip ball independently. For a ten-unit strand at t=1:

- Bottom center moves to approximately `[.074560, .000556, 0]` instead of staying at its root.
- Top center is `[-.074560, 9.999444, 0]`.
- Tip ball center is `[.055922, 10, 0]`, a **.130484-unit center-to-endpoint offset**.

That offset does not establish a visible gap—the ball's radius overlaps it—but it proves the two parts do not follow one anchored deformation. Grounding is the substantive defect, not an unsupported claim that the cap detaches visibly.

**Correction direction:** establish a shared seabed height, offset the whole local ecology consistently, distribute particles within explicit scene bounds, and bend stems from an anchored base with a shared computed tip. Assert world-space root-to-floor contact.

## S03 — Strait floes drift through the shore reservation

**Medium · reproduced.**

File: [Bering Strait](../../sources/books/Animation/projects/beringia-crossing/world/bering-strait.js), especially the floe update expression.

The drift formula is:

```js
-30 + ((i % 6) * 10 + t * .5 + i) % 90 - 45
```

For nonnegative film times its mathematical range is **[-75,15)**, not the water sheet's **[-45,45]**. It is shifted left by thirty units. That range also intersects the left cliff occupying x approximately `[-60,-30]`, z `[-10,10]`.

At the first strait-shot midpoint, **415.4375 s**:

- One floe center is outside the water footprint at x=-47.28125.
- Two second-row floe centers are inside the left cliff footprint: `[-41.28125, -.035640, -3]` and `[-30.28125, -.048765, -3]`.
- The cliff's lowest box extends through those heights, so this is more than a harmless overlap in a top-down drawing.

The scene also starts from an uncut 180-unit snow-terrain plane below its water. That is an art-direction/bathymetry limitation, not evidence that the shallow sheet is invisible: the water is higher and the shader may obscure it.

**Correction direction:** derive drift bounds from the navigable water channel and exclude the shore solids, including each floe's radius. If looping is intentional, put the seam outside the shot or fade/recycle the object; modulo position alone creates a discontinuous teleport. Test authored shot times as well as t=0.

## S04 — The lock gates do not close the lock

**Medium · reproduced.**

File: [Aral lock insert](../../sources/books/Animation/projects/aral-sea/world/inserts/lock.js), gate construction and returned `update`.

The comment promises “angled leaves that meet at the chamber center.” The builder instead places two **unrotated** 2.6-unit-wide leaves at x=-2.4 and x=2.4. Actual bounds are:

| Component | X interval |
| --- | --- |
| Left leaf | [-3.7,-1.1] |
| Right leaf | [1.1,3.7] |
| Chamber wall inner faces | -6.2 and 6.2 |

This leaves a **2.2-unit opening at the center**, plus **2.5 units between each leaf and its adjacent wall**. The update animates wheels, gears, particles and the keeper, but never moves or rotates the gate leaves. The two panels are not a connected miter gate in either an open or closed animation.

Telemetry still reports `lockChamber:true, gates:2`; those values count panels but do not validate their relationships. This is an explanatory scene, not a fluid solver, so the finding is specifically a model/contact contradiction—not a demand for CFD.

**Correction direction:** place hinge pivots at the wall interfaces, derive leaf length and angle from the chamber half-width/miter offset, and test both wall-hinge and center-seam closure in the closed pose. If showing an open gate instead, model leaves hinged to the walls and label/animate the intended state.

## S05 — Route wrapping resets wheel phase

**Low · reproduced.**

File: [Carrington vehicles](../../sources/books/Animation/projects/carrington-event/world/vehicles.js), lines 47 and 53–59.

Traffic computes wrapped path distance `d=(t*3.6+offset)%length`, then also passes `d` to the wheel spin `rotation.z=-distance/radius`. Wrapped distance is correct for sampling a closed route, but wheel rotation needs **unwrapped traveled distance**.

The actual route is approximately **305.520116 units**, or **84.866699 s per lap**. Sampling one hundred-thousandth of a second before and after each selected vehicle's first wrap gives:

| Vehicle | Wrap time | Root displacement | Wheel orientation change |
| --- | ---: | ---: | ---: |
| First car | 84.866699 s | .00006963 units | 5.320838° |
| Bus, fleet index 3 | 48.495257 s | .00006963 units | **108.768927°** |

The root is continuous while the wheels jump. The finite-angle result is from actual wheel quaternions, not simply a large Euler number crossing 2π. Existing traffic-route continuity checks do not imply wheel-phase continuity. The bus's wheel has repeated spoke geometry, so these numerical angles should not be equated directly with the viewer's apparent jump; final framing may also hide it.

**Correction direction:** compute `distance=t*speed+offset` once; wrap only the route parameter and pass the unwrapped distance to wheel updates. Test wheel quaternion deltas across a seam for every tire radius.

## S06 — Procedural ground detail uses invalid `rgba` syntax

**Low · source-confirmed; generated strings captured.**

File: [Beringia common world helpers](../../sources/books/Animation/projects/beringia-crossing/world/common.js), line 11. Compare the valid RGB-channel construction in [Aral common helpers](../../sources/books/Animation/projects/aral-sea/world/common.js), line 9.

Beringia inserts a hex string into `rgba(...)`, producing values such as:

```text
rgba(#5c6a3e,0.07775466291233897)
```

That is not a valid CSS color. A real Canvas context ignores an invalid `fillStyle` assignment and retains the previous style; the intended tinted, translucent 18,000-speckle pass therefore cannot work as written. For grass/sand/ice/tundra there is no intervening valid style assignment inside that pass, so it repeatedly paints with its previously selected base color. Snow has an additional separate valid white pass.

The diagnostic observes **54,000 invalid assignments across three generated texture kinds**, consistent with 18,000 per texture. Its stub does not implement CSS parsing; the finding follows from the actual captured strings and CSS color syntax, not from that stub rendering an image.

**Correction direction:** use numeric RGB components with alpha, a valid modern color syntax, or valid hex colors with `globalAlpha`. Restore alpha explicitly. Validate the real texture in a browser instead of testing only that a `CanvasTexture` object exists.

## Additional source-only concerns and ruled-out suspicions

### Alexandria shadow caching depends on render history

[Alexandria film](../../sources/books/Animation/projects/alexandria/film.js), lines 107 and 123, disables automatic shadow-map updates and requests an update only on a shot-index change, except for continuously updated collapse shot index 7. Other shadow-casting actors move or change orientation within a shot. Consequently, a cached shadow can represent the first evaluated time in the shot rather than the current actor pose. Direct seek and sequential rendering can populate that cache at different times.

This is a **source-confirmed invalidation risk**, not a raster-reproduced shadow mismatch in this review. Do not declare the delivered film nondeterministic without the corresponding browser comparison. A useful regression is same-shot `A → B → A` and fresh-render `B` comparisons with shadows on, using both final pixels and shadow-map update telemetry. Dynamic casters need a matching invalidation policy; explicitly excluded non-casters should remain excluded.

### Two Aral boat suspicions were rejected

The diagnostic deliberately retains these negative controls:

- **Deck orientation is not reversed.** Actual post-batch deck and hull both span z=[-4,3]. A +π/2 X rotation maps the shape's second coordinate into positive world Z; the initial mental sign assumption was wrong.
- **The fisher is not below the deck.** Route entries are `[time,x,z,y]`; the final `1.5` is the fisher's vertical offset within the vessel. At t=280 the deck is y=1.214305 and foot-group origins are y=1.314305. The shoe's .095-unit vertical radius places its bottom approximately .005 units above the deck, consistent with the intended support.

The small seated-torso/shoulder offset in the shared actor was also inspected. This review does **not** establish a detached seated arm, so it is not promoted to a finding.

## What the additional source pass established

- **Story Canvas engine:** read the full compact renderer, including prop dispatch, projection, depth ordering, actor animation, captions, timeline sampling, media setup and playback. It is an oblique Canvas renderer, not the later Three.js film renderer. Do not attribute its capabilities or deterministic browser tests to later projects. The earlier zero-scale validation inconsistency remains in CODE_REVIEW rather than being counted again here.
- **Carrington camera/world:** traced continuous camera sampling, scale-aware interpolation, planet clearance, tangent-space placement, terrestrial/space detail selection, forest instancing and per-tree frustum compaction. These are substantial safeguards. The wheel seam defect is outside the route-position guarantees those tests establish.
- **Bulbous-bow direction/environment:** inspected timing/math/motion, camera quaternion smoothing, focus-envelope backward fitting, local ocean patch/discard logic and explanatory wave panels. The overlapping patch margins appear deliberate; no new ocean seam defect is asserted. Camera fitting and shader validity still need their real-browser checks.
- **Beringia environment:** followed ice, strait, kelp, coast and plains builders together with their state drivers and lenses. State telemetry often names an intended semantic condition without proving the corresponding geometry changed. Counts should be interpreted as construction metadata, not scene acceptance.
- **Aral inserts:** inspected fishing, boats, river, spillway, dam, cotton, delta, lock and resident-home construction/update patterns. These are authored explanatory sets, not calibrated physical simulations. Gate connectivity is a concrete invariant that can be enforced without demanding simulation.
- **Rebuilt molasses:** inspected geography/episode-time mapping, retained flood-height field, debris updates and connected-world assembly. The surface is explicitly art-directed and the code says so; it should not be criticized as pretending to be calibrated CFD. No new numerical flood defect is established here.
- **Caption layout:** read the additional Canvas wrapping/sizing paths. This pass did not load native fonts or obtain final pixel bounds, so it makes no new caption-overflow claim. Earlier exact token-contract findings remain valid independently of font metrics.

This is a focused third review, **not a claim that every possible runtime behavior in every historical copy has now been executed**.

## Verification and next steps

Re-executed during this pass:

- **227/227** dependency-free Node tests passed; zero failures, cancellations or skips.
- Lock verification passed: **40 bundled files; 20/20 original files**. A final strict check also compares the locked release against the session base commit.
- `node --check analysis/review-scenes.mjs` passed; the diagnostic ran successfully against current production builders.
- Production source remains unchanged; only analysis/report files were added across the review work.

Not executed: browser/WebGL tests, native-font layout, media decode/listening, full export, final-raster inspection or an end-to-end editing build. Existing tests passing is compatible with every issue above because they do not assert these specific runtime relationships.

Recommended continuation, after the earlier high-priority timing/caption/editor issues:

1. Define shared terrain/water/seabed datums and contact invariants for every set.
2. Keep immutable instance bases separate from animated offsets and unwrapped motion phase.
3. Test relationships after updates: unique animal placement, stem-to-floor, leaf-to-hinge/seam, floe-to-water and wheel-to-root continuity.
4. Use actual authored shot times and direct-seek order permutations, not only constructor/t=0 tests.
5. Add a small representative browser capture suite with procedural-texture checks and shadow-cache invalidation tests.
6. Inspect short final-resolution ranges before accepting or regenerating full deliveries. None of these recommendations has been implemented in production in this review.
