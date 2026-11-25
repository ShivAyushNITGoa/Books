# Aral Sea: production direction and acceptance plan

**Revision 8 supersedes the pacing/map implementation below.** See
[REVISION_2.md](REVISION_2.md), [REVISION_4.md](REVISION_4.md),
[REVISION_5.md](REVISION_5.md), [REVISION_6.md](REVISION_6.md),
[REVISION_7.md](REVISION_7.md),
[REVISION_8.md](REVISION_8.md) and
[SOURCE_GUIDE.md](SOURCE_GUIDE.md): 151 shots,
23 setups, no shot longer than 2.33 seconds, every scene with a genuinely unique
camera direction (no two scenes share the same movement-type and primary motion
axis; each scene's eight corridors explore distinct heights, radii and framings),
map shown without camera rotation, animated shader sea, rich detail, 176 camera
corridors, real Natural Earth geographic context. The following original direction/checklist
and its 201-state completion note are retained as revision-1 production history.
Current evidence lives in `delivery/revision-2/`. Captions use exact-transcript acoustic
word alignment and highlight the currently spoken word; narration is unchanged.

## Editorial spine

Use the revised 76-paragraph voice-04 narration unchanged at the delivered 1.2×
pace (310.791667 seconds). Every shot and sound cue is keyed to its final audio
paragraph, not to old timings. No full video rendering before the live preview.

The recurring north-up, satellite-style basin view is a **reconstructed,
illustrative visualization**, not historical satellite imagery or a survey.
Return to exactly the same camera, framing and 1960 reference outline at 1960,
1975, 1989, 2000 and summer 2014. Only water contours, saltbed exposure, flowing
river tracers and date change. Stable registration makes the loss visible.
1960 is a reconstruction (predates Landsat). No invented percentage or exact
area measurements from these generalized contours. Eastern southern drying in
2014 is not a claim that the entire sea permanently disappeared.

## Film language and shot progression

1. Rusted bow and anchored ribs, low desert tracking reveal; widen to ship field.
2. Basin reveal, fixed 1960 reference. Blue water contrasts with warm desert.
3. Busy harbour: same hero boat afloat, ropes, net, crates, quay piles, crane,
   fish-processing shed. Fisher and dock worker are dimensional, attached rigs.
4. Cotton reveal: move across deliberately separated field rows to canal headgate;
   engineer operates its handwheel from a supported service platform.
5. River diversion: luminous current tracers physically follow river/channel
   centerlines into irrigation branches; a sluice visibly rises, water enters
   the fields. Then basin water-budget evaporation and 1975 map return.
6. Same harbour geography, progressively exposed berth; hero ship settles on
   the bed, fisher walks to the abandoned quay then looks toward retreating water.
7. 1989 registered basin split, followed by the occupied settlement.
8. Ground-level salt crust, wind lifts fine dust; a moving storm crosses the
   houses and field margin. One resident braces, one walks toward shelter.
9. Scientific observation: detailed satellite and solar arrays above Earth limb,
   then a fixed 2000 basin and eastern South Aral 2014 reveal.
10. Hope restrained: northern embankment with riprap, service road, spillway,
    upstream water distinct from low downstream bed; rise retained in North,
    not a miraculous south-basin refill. Fishing and nets return locally.
11. Reprise basin and diverted canals; final same rusted boat, camera recedes,
    ambient sound falls away under “a sea became a memory.”

Camera: authored one-way dollies, cranes and lateral tracks, varying shot scale,
not a repeated orbital/pendulum formula. Cuts masked with a short restrained
film dip where needed; no physical flight through roofs/walls. Map camera stays
fixed intentionally for comparison. Foreground props frame, never hide the
narration's main action. No exhibit-row geography. Roads and buildings occupy
separate zones; no cars are necessary.

## Art bible

Palette: oxidized vermilion hulls, faded teal cabins, indigo water, ivory salt,
warm ochre terrain, sage cotton leaves, white cotton, muted olive machinery.
Warm sunlight and cool fill; rounded pale heads, bean-like clothed torsos,
attached facial features/hair, tubular connected limbs with distance-driven
walking IK. Characters are illustrative composites, not historical portraits.
Recurring fisher: blue jacket and sailor cap; dock worker: rust waistcoat;
engineer: ochre jacket; resident: muted teal. Boats have joined hull geometry,
curved bow, deck, superstructure, window frames, mast, ropes, rails, propeller,
ribs and rust marks. No floating disconnected silhouettes.

Environment: layered dunes and low distant relief, sparse desert scrub, cracked
bed texture, weathered quays, occupied streets/yard, detailed irrigation
infrastructure. Mesh/static geometry batching and deterministic instancing
keep preview viable. Consistent random seeds permit arbitrary seek inspection.

## VFX/SFX brief

Visuals: animated current particles, water glints, shoreline retreat, dust
sheets and granular particles, salt crystals, gentle heat shimmer impression,
cotton movement, satellite scan and telemetry glow, fish movement, falling
spillway streams, wake ripples, drifting desert grit. Avoid fake explosions or
asteroid events when narration explicitly rules them out.

External sounds: licensed real water lapping/rowing/waterfall and light wind
from Oculus Audio Pack 01 (CC BY 4.0, acquired from Meta-open-sound), plus
Wyzowl SFX Kit (CC0) mechanical ratchets, wood, fabric, splash, digital scan,
light transition whooshes. Full attribution and source SHA256s recorded.
Crop, loop, fade, filter, gain and narration-driven ducking are disclosed.
No music, no unrelated notification barrage, no raw loud cinematic hits.
Keep the approved narration master untouched. Deliver a separate mixed MP3
for preview; optionally switch to narration-only while reviewing. All cue times
must fit final-duration bounds and be seek-stable (one preassembled audio file).

## Accuracy ledger

- NASA, The Shrinking Aral Sea: fourth-largest lake, ~60,000 fishing jobs,
  late-1970s catch collapse and early-1980s commercial collapse, dust/climate:
  https://science.nasa.gov/earth/earth-observatory/the-shrinking-aral-sea-1396/
- NASA, World of Change: diversion, 1960 reference line, 2000 split already
  present, 2014 eastern-lobe disappearance, yearly fluctuations:
  https://science.nasa.gov/earth/earth-observatory/world-of-change/aral-sea/
- NASA, New Water in the Aral Sea: eastern water returned intermittently after
  2014; 2005 Kok-Aral and North recovery, not full restoration:
  https://science.nasa.gov/earth/earth-observatory/new-water-in-the-aral-sea-90857/

## Pre-preview acceptance

- [x] Full film loads, uses native 16:9 raster, all scene assets local.
- [x] Every paragraph assigned a shot; caption text unchanged, safe and readable.
- [x] All five map dates share exact camera/registration; persistent 1960 outline.
- [x] Visible support under people/boats/platforms; deterministic walking travel.
- [x] No road/building overlap; camera avoids interior mesh bounds.
- [x] Seek forward/back yields identical pose, water, dust and frame.
- [x] External audio attribution, licenses, hashes, cue bounds, full decode.
- [x] Narration remains 1.2× originals-first; no stacked tempo in mixed track.
- [x] Representative frames and motion inspected; report scope honestly.
- [x] Open live preview only after build/checks; full render remains blocked.


### Recorded preview gate result

The full timeline was built before starting the user-facing preview server on
`0.0.0.0:3455`. Automated preflight: 201 states, 10 pixel-identical return seeks,
three 12-frame native motion samples, no browser/runtime issues, all five map
years registered identically, audio-source/CC controls, native 2560×1440 frame.
Visual review used detailed representative stills and reduced contact/motion
sheets; it was not an every-frame human review. Mixed soundtrack full decode:
14,918,000 samples at 48 kHz, −16.5 LUFS, −0.9 dBTP. Shared test suite: 83 PASS.
See `delivery/preview-qa.json` for exact scope and interpretive limitations.
The live preview is running; recipient playback/approval is not yet confirmed.
**No full video export/render has started.** Await the user's preview feedback.
