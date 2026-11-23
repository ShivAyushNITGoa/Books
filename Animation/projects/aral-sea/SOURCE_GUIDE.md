# Revision 8 source guide

This is an executable scene/camera/geographic rebuild. Revision 8 goes deeper than the per-scene movement types: every scene now has a genuinely unique camera direction — a distinct consistent primary motion axis combined with a distinct movement type, so no two scenes share the same (movement-type, axis) signature. Each scene's eight corridors explore different heights, radii, sides and framings rather than repeating one shot. The map is shown with a fixed aim so the camera never rotates while viewing it. It keeps the slow, smooth eased motion, the animated shader sea, the grounded laboratory objects and the rich detail.
The audio files and browser playback rate are unchanged.

## 1. Editorial model and camera depth

| File | Responsibility |
|---|---|
| `direction/beats.js` | 37 semantic narration beats, linked to the original 76 paragraphs |
| `direction/timeline.js` | Deterministic 151-shot editor, integer-frame coverage, 56-frame (2.33 s) ceiling, `SPEED_SCALE=0.4` corridor shrink, setup alternation, smooth eased (smoothstep) camera, semantic water/date state |
| `direction/lenses.js` | 176 scene-specific camera corridors across 22 moving scene types, each with a distinct movement (truck/arc/dolly/crane/follow); map-detail and regional use a fixed aim so the map is shown without camera rotation |
| `delivery/revision-2/shot-plan.json` | Inspectable generated plan: exact start/end frame, beat, site, lens and comparison flag for every shot |

For a beat of `F` frames, the editor makes `ceil(F / 40)` shots and partitions
its integer frame interval evenly. No 40-frame shot can exceed 1.666667 seconds
at 24 fps. Beat boundaries are rounded once to the existing final narration's
frame grid; coverage is contiguous from frame 0 through frame 7,459. There are
no gaps/overlaps and no browser playbackRate trick.

Motion within each shot is constant-velocity (`v(u) = u`), so the eye and aim
travel at one steady speed with no slow zoom settle or pendulum reversal. The
smallest average moving camera travel is 2.77 scene units/sec; median is 6.83,
versus the prior build's 3.69. Scene units/scale differ, so this is a path-travel
metric, not a promise of a particular perceived optical-speed multiplier.
Small visit-index corridor offsets add viewpoints without random state. Clean
cuts replace repeated dark dips. Interior corridors stay inside full room shells.

Five short map comparison shots intentionally hold the same north-up camera at
1960, 1975, 1989, 2000 and 2014. They are the only fixed cameras. Dynamic basin
and regional-map views supply the other map coverage. Separate setups can depict
the same place from a different scale; 17 setups does not mean 17 unique cities.

## 2. Actual geographic maps, not decorative invented coastlines

| File | Responsibility |
|---|---|
| `tools/build_geography.py` | Fetch four pinned Natural Earth Git blobs, select/clip regional geometry, create historical reconstructions and 3K atlas |
| `tools/requirements-geography.txt` | Explicit NumPy/Pillow/Shapely build dependencies |
| `assets/maps/geography.json` | 572-point late-1950s shoreline, 13 river features, 12 country contexts, port/city coordinates, water-state polygons and dating caveat |
| `assets/maps/central-asia-atlas-3k.jpg` | 3072×2048 local atlas with real hydrography, modern boundaries, graticule and illustrative shading |
| `assets/maps/provenance.json` | Natural Earth public-domain source blobs, build output sizes and SHA256s |
| `maps/geography.js` | Shared geographic projection/inverse, data/texture loading, true polygon holes |
| `maps/annotations.js` | Camera-projected labels with viewport/legend/caption collision exclusion; no fake north arrow on oblique views |
| `ui/word-captions.js` | Exact word lookup, phrase lookup, cached line layout and gold current-word highlight drawing |
| `delivery/captions-word-timed.json` | 893 transcript tokens / 144 phrases aligned to the final clean narration waveform |
| `tools/align_caption_words.py` | PocketSphinx per-take forced alignment, hash-checked against the narration master |
| `tools/requirements-captions.txt` | Explicit caption-alignment dependency |
| `world/basin.js` | Same geographic data drives registered basin, moving detail and regional setups, with stable water states and flow particles |

Projection is local equirectangular, origin 60°E / 45.2°N, longitude scaled by
cos(45.2°), 6.4 scene units per latitude degree. It is consistently used for every
shore vertex, river, city marker, label and atlas plane. It is not an equal-area
map and no lake area/volume/discharge is computed from it.

The real historic Natural Earth feature is dated **late 1950s**, used as the
approximate 1960 comparison reference. The 1975 and 1989 extents use erosion/
clipping of the historic shoreline; 2000 blends reconstructed eastern extent
with remaining-water geography; 2014 is a qualitative eastern-dry pattern using
undated Natural Earth remaining-water polygons. These are **not exact dated
satellite observations**. Modern administrative boundaries are contextual, not
Soviet-era boundaries. Procedural shading is not measured elevation or a DEM.
Source date and limitations are visible in the film and preserved in the data.

Rebuild from repository root (raw global datasets stay in ignored output):

```sh
python3 -m pip install -r Animation/projects/aral-sea/tools/requirements-geography.txt
python3 Animation/projects/aral-sea/tools/build_geography.py
```

`gh` is used only to acquire pinned public blobs when the ignored cache is absent.
The final preview itself loads only bundled same-origin files, with no APIs.

## 3. Scene graph and deeper modeled inserts

`world/index.js` explicitly creates all 17 setups. All updates are functions of
absolute film time and semantic beat: arbitrary forward/back seeking cannot
accumulate water, pose, conveyor or particle state.

| New file in `world/inserts/` | Actual modeled content |
|---|---|
| `wreck.js` | Open twelve-rib hull section, joined keel/stringers, stranded hull, anchor/18 chain links, discarded planks and grit |
| `factory.js` | Full building interior, 31 conveyor rollers, fish moving along the belt, supported operator, packing tables/crates, storage and pipework; empty/idle during collapse |
| `river.js` | 61-point meandering channel ribbon, connected branch channels, bridge/piles/rails, two detailed pumps, surveyor and moving current |
| `cotton.js` | 140 modeled plants with branched stems, leaves and multi-lobed bolls, five watered furrows, supported path, picker and woven baskets |
| `delta.js` | Five branching dry-channel reliefs, exposed outlet/pump, salt crystals, dead reeds and drifting dust |
| `laboratory.js` | Enclosed room, real atlas wall map, sample storage, microscope foot/arm/stage/objective/eyepiece, jars/tray/crystals and researcher |
| `resident-home.js` | Full room, windows/curtains, floor boards, tableware, kettle/cupboard, supported furniture, resident and dust |
| `fishing.js` | Working boat/deck-supported fisher, 31-thread suspended net with float/weight lines, attached rigging and fish movement |
| `spillway.js` | Retaining water, joined piers/platform, twelve-tooth drive gear, handwheel/stem, lifting gate, sloped chute/current and supported keeper |

`world/details/architecture.js` supplies complete floor/wall/ceiling/window
shells, framed atlases, shelves and leg-supported work surfaces.
`world/details/machinery.js` supplies built-up pumps, cooling fins, multi-spoke
handwheels, gear teeth and woven baskets. `world/common.js` adds barrels,
windmills, fences and the animated shader `water()` surface (layered sine waves,
fresnel, specular, advanced per frame by `updateAllWater`) reused across scenes
for extra depth. These are reusable physical assemblies,
not screen-space icons. Existing harbour, cotton/canal complex, settlement,
dam and orbital models remain and are intercut with these inserts.

## 4. Runtime, validation and preserved evidence

- `film.js`: loads all geographic/planet assets before exposing `renderSafe`,
  switches explicit scene roots, evaluates absolute-time camera/world state and
  composites native 16:9 picture/captions. No change to narration tempo or SFX.
- `ui/overlay.js`: short beat-level headings, word-highlight narration captions,
  map date/reference notes and projected geographic labels.
- `ui/word-captions.js`: absolute-audio-time word lookup, phrase lookup, stable
  wrapping and gold highlight. It highlights only the active acoustic word and clears
  it during pauses. `delivery/captions-word-timed.json` is loaded only after its
  SHA256 matches the narration master.
- `tools/align_caption_words.py`: aligns the exact transcript tokens to the final
  clean narration independently per take; it is an acoustic estimate, not a claim of
  frame-perfect human word timing.
- `tests/aral-film.test.mjs` (under `Animation/tests/`): duration ceiling,
  alternation, camera movement, geographic projection/provenance, preserved
  sound hashes, real module resolution and scene-scoped checker regressions.
- `tools/browser-check.mjs`: start/middle/end of all shots plus regular samples,
  seek identity, short temporal samples, controls, native 2K and map registration.
- `tools/validate-preview-report.mjs`: reusable validation of captured runtime
  states. Revision-1's harbour-only `remoteDesert` property must not be required
  on new wreck/delta builders; its correction is explicitly recorded, not hidden.
- `tools/smoke-v2.mjs`: one real browser state and native still for every setup.
- `delivery/revision-2/`: current named evidence and source snapshot. Existing
  `delivery/preview-qa.json`, `browser-report.json`, `preview-source.json` and
  original review sheets remain revision-1 evidence, not current pass claims.

## Limits / next gate

Models and extents remain educational reconstructions, not historical portraits,
photogrammetry or hydraulic simulation. Fast cuts are deliberately much quicker
than revision 1. Captions use acoustic word timings. Human review samples
native frames and reduced contact/motion sheets, not every native frame or a
full-length audio approval. No full video export has started. Review the updated
live preview before deciding whether the new pace should be rendered.
