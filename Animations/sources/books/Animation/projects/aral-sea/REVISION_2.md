# Revision 2/3 — rapid multi-view edit, geographic rebuild and dynamic cameras

User request: faster camera, continuous varied viewpoints, no scene held longer
than three seconds, more scenes, better/detailed maps, deeper design in code.

## Concrete implementation contract

- Frame-quantized edit, maximum **64 frames / 2.666667 seconds** per shot at 24 fps.
  No adjacent shot uses the same physical scene root. No long lingering room/map
  disguised by renaming its shot. Each shot has a genuinely different viewpoint
  or a separately built relevant insert. Whole 310.791667-second narration covered.
- Preserve final narration and existing external-SFX audio byte-for-byte.
- Non-map views have faster positive one-way camera travel; vary eye, aim, height,
  lens and scale. No repeated orbit, pendulum, wall crossings or sped-up browser
  playback. Use clean cuts instead of a dark dip on every fast edit.
- Keep five brief, identically registered basin-comparison anchors for 1960,
  1975, 1989, 2000 and 2014. Use additional dynamic basin-detail and regional-map
  inserts between them; the fixed comparison is now the exception, not the
  entire map sequence.
- Real public-domain Natural Earth 1:10m late-1950s historic Aral shoreline
  replaces the 31-point invented outline. Real river centerlines, contemporary
  regional boundaries and place coordinates supply geographic context.
  Historical intermediate water extents remain clearly marked **illustrative
  reconstruction**, not satellite measurements. Modern borders are context,
  never implied to be Soviet-era boundaries. Approximate rivers are cartographic
  centerlines, not discharge or irrigation measurements.
- Add dedicated wreck/rib detail, working fish factory, river diversion, cotton
  harvesting, dry delta, salt-sample laboratory, resident interior, northern
  fishing/net and spillway machinery sets. Maintain connected local geography,
  enclosed interiors, supported actors and detailed actual mesh mechanisms.
- Modular source: geographic acquisition/build tooling, checked-in regional
  dataset and atlas, map scene/labels, shot grammar and lens catalog, dedicated
  new environment files and regression tests. Not source padding.

## Verification / delivery gate

Test every shot duration, full timeline coverage, scene alternation, camera
travel, actual map vertex/data provenance, source-file import existence and
unchanged narration/SFX hashes. Sample all shot starts/middles/ends in browser,
check seek determinism and camera containment, inspect native representatives
and short motion samples. Preserve revision-1 QA as historical evidence and
write new named revision-2 reports/snapshot. Refresh the running live preview
when checked. Full video export remains unstarted.

## Completion record

Implemented **133 shots** (revision 2), later expanded in revision 3 to **206
shots**, **23 setups**, **176 camera corridors**, maximum **40 frames /
1.666667 seconds**, zero adjacent identical setup IDs. Geographic
assets: 572 historic shoreline vertices, 13 river features, 12 contemporary
country contexts, 3072×2048 atlas and explicit reconstruction/date disclosures.
Nine new environment/insert modules plus shared architecture/machinery files;
see `SOURCE_GUIDE.md` and `delivery/revision-2/shot-plan.json`.

Verification: **95 tests PASS**, **708 sampled browser states** (all shot starts,
midpoints and ends plus regular samples), **10 pixel-identical return seeks**,
**36 temporal frames**, real native **2560×1440** map frame, audio/CC controls,
and a fresh **17-setup smoke test**. Initial harbour-only QA heuristic was fixed
for new remote inserts and all recorded states revalidated; details retained in
the new report. Representative native stills and reduced overview/motion strips
were inspected, not every native frame or full-length human audio listening.
Narration and external-SFX mix hashes remain unchanged. Carrington's delivered
runtime manifest and strict original-source checks pass unchanged.

Current evidence and a new named runtime snapshot are in `delivery/revision-2/`;
revision-1 and prior camera/map revision-2 evidence are preserved.

## Revision 3 — dynamic multi-angle cameras, more scenes and more detail

User request: shots are still too long and too zoom-heavy; make the whole film
dynamic with fast multi-angle camera capture, add more scenes and add more detail
in each scene.

- **Shorter shots:** maximum shot ceiling lowered from 64 frames / 2.667 s to
  **40 frames / 1.667 s**. Shots grew from 133 to **206**.
- **Faster multi-angle cameras:** the corridor catalog expanded from 42 to
  **176** authored tracks across 22 moving scene types. Motion is now
  **constant-velocity** (no slow zoom settle), with varied angles, heights and
  lens scales; median path travel rose from 3.69 to **6.83** units/sec.
- **More scenes:** six new physically modeled setups — canal **lock**, salt
  **pan**, satellite **ground-station**, **fish-market**, **reed-bed** and
  **canal-tree** — bring the total from 17 to **23**.
- **More detail:** every existing builder gained extra real geometry (harbour
  barrels/windmill, factory pipework/lamps, cotton bales, delta crust pans,
  laboratory beakers/terminal, home lamps/clock, fishing buoys/net, spillway
  valves, dam carts, irrigation tank/pipe, village barrels/cart, wreck debris,
  river revetment), plus shared barrel/windmill/fence helpers.

## Word-highlight caption update

The exact transcript was acoustically aligned to the unchanged final clean narration
with PocketSphinx 5.1.1, independently per directed take. This produced **893 word
timings** and **144 phrase cues** with 10 ms frame precision. Runtime captions now
draw the currently spoken word in gold and clear the highlight during speech pauses.
The alignment file is hash-checked against the unchanged narration master before boot.
Browser QA additionally verified highlighted pixels in the active word, absence of a
stale highlight in pauses, exact transcript coverage, deterministic seeks and the full
revision-2 camera/map checks. Full video export remains unstarted.
Recipient playback/approval is not yet confirmed. **No full video export started.**
