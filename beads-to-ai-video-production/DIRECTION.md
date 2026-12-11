# Direction, world-detail & logic pass

A full review of camera direction, world dressing and cross-film logic. The rule throughout:
**the narration leads, the camera follows.**

## Camera — slower, narration-led
- `rig.ts`: every POI move travels less far. Push/pull now cover ~⅓ of the old distance,
  orbits sweep 0.38 rad instead of 1.2, tracking width halved, crane/fall/reveal/macro/dolly
  all compressed; `whipTo` is now a gentle dolly settle, not a whip.
- `director.ts`: one phrase = one calm move. The split limit for long phrases rose from
  7.2 s to 11.5 s, and continuation segments no longer jump to a new angle — they continue
  as a near-imperceptible `drift` from the same framing (azimuth step 0.55 → 0.08 rad).
  All whip transitions are converted to short 0.3 s fade settles; world changes fade gently.
- `director0.ts`: the hand-authored opening was compressed where it raced — the Agora title
  crane/descent/dolly, colonnade track, crowd glide and market pull-back, and the Aegean
  skim/plunge now travel roughly half as far; the corridor fly-through sways less.
- `engine.ts`: smootherstep easing on every non-tracking shot (the camera settles in and out
  of each phrase instead of arriving at a cut at full speed), handheld shake reduced
  (0.35 → 0.14, slower noise), whip-blur residue capped at 0.025.
- Measured result: generated-shot camera speeds fell from a 15.9 u/s peak to ≤ 6.2 u/s
  (most shots < 3 u/s); whip transitions went from 38 to 0; 343 shots, no gaps/overlaps.

## Logic fixes
- **Corridor (worldsTech)**: exhibits bobbed with `position.y += …` per draw call — a
  frame-rate-dependent drift. Now deterministic (`baseY + sin`), spin slowed ×0.35, and the
  flight compressed (LEN 74 → 52) with the portal/floor/dust moved to match.
- **Data centre (worldNet)**: a loop created 17 identical cable-tray boxes at one position
  (z-fighting). They now run down the aisle. Recap museum exhibits rotated at 0.35–0.5 rad/s;
  slowed to 0.08–0.16 rad/s.
- **Neural network (worldAI)**: the BACKPROPAGATION label/wave could appear before the
  narration introduces it. The backward wave now only starts at the backpropagation phrase;
  GPU fan speed reduced.
- **Overlay**: removed a stray “TO BE CONTINUED / PART 2” card at ~90 s (the film continues
  into the Antikythera chapter); globe place-chips now land on the spoken list beat.
- **Abacus**: the SET / +356 / −248 operations re-timed to the spoken add/subtract beats
  (also drives the bead-click SFX, which keys off the same segments).
- **Framing**: Pascal/Leibniz portrait POIs tightened (r 2.0 → 1.55) and the mechanical
  hall's exposure eased (0.95 → 0.90) to stop the window blow-out.
- All 16 world state-machine phrase anchors (`T(...)`) verified against the VO word timing;
  all shot anchors resolve, with no missing POIs.

## World detail (per world)
- **modern**: sticky notes by the window, pen cup with pens on the desk.
- **silicon**: gold bond wires fanning from die to package pads.
- **corridor**: every exhibit grounded on a museum plinth — post, glowing era ring and a
  name plate (ABACUS, GEARS, PUNCHED CARDS, …).
- **workshop**: woven floor rug, cut bronze discs leaning by the bench.
- **agora**: barrels and a crate stack by the hero stall, amphora shards on the square;
  abacus beads re-materialled from candy-red gloss to terracotta-wood.
- **study**: bound volumes and a brass compass beside the globe.
- **sea**: a broken bronze gear ring half-buried by the lump (first hint of the machine),
  sediment mound, encrustation and shells.
- **mech**: gear blanks on the inventor desks (plus the framing fix above).
- **loom**: ink pot, quill and brass rule on the printed-tables desk.
- **ada**: ribbon-tied stack of Babbage's letters on Ada Lovelace's desk.
- **census**: sorted-card trays and tally sheets beside the tabulator.
- **turing**: chalk and eraser on the board ledge, working papers on the floor.
- **labs**: crates of spare valves and a fitter's tool cart by the ENIAC wall.
- **semi**: slotted wafer cassette and solvent jars in the cleanroom.
- **pc**: the garage's three bare shelves now hold manuals, parts boxes and a radio.
- **net**: the web globe's landmass now reads (emissive earth texture); kelp in the deep world.
- **ai**: a cable trunk runs along the floor linking the era stations.
- **recap**: exhibits turn at a museum pace (see logic fixes).

## Deep audit pass (frame-by-frame sweep of all 1,118 s)
A 28-frame sweep at 40 s intervals plus a 12-frame people pass turned up eight more
defects, all fixed and re-shot:
- **Blank frame (ai · genChat)**: the macro framed the one empty patch of the chat
  screen mid-typing. POI retargeted to the prompt/reply boundary and pulled back;
  the generative spot's glare halved.
- **Dead phone screen**: `makePhone`'s screen texture was drawn pure black and never
  updated. It now draws a full phone UI (clock, app grid, dock) — fixes the hero
  phone in the net world and the recap exhibit. The phone orbit also swung to the
  phone's edge; azimuth corrected so the screen faces camera.
- **Blown fingertip hand (semi)**: the giant hand holding the 4004 was lit by a
  300-intensity spot plus a 380 softbox. Spot 300 → 55, CPU softbox 380 → 200,
  deeper skin tone.
- **Dartmouth papers**: aimed off the desk, then blown white by a 46-intensity room
  point. POI moved onto the proposal sheets, camera pulled back, points halved —
  the proposal text is now readable.
- **Clipped labels (semi compare)**: "VACUUM TUBE / INTEGRATED CIRCUIT" rode out of
  frame. Labels narrowed/lowered, low-angle camera stepped back.
- **Winter machine**: the "No new grants" calendar was clipped or covered by the
  snow cap across three attempts; final framing fits machine + calendar, and the
  look centre shifted so the year reads. Untextured snow Points also rendered as
  square artifacts — all untextured Points systems (snow, perceptron pulses, net
  pulses, sea bubbles, electrons) now use the round glow sprite map.
- **Mech windows**: glass intensity 1.9 → 1.15 and the window POI lowered, so the
  transitional window shot is daylight, not a white void.
- **Recap opening / IBM office**: recap s0 push-in given more room; PC exposure
  trimmed 1.0 → 0.94 for the pale office.

## QA
- `npx tsc --noEmit`, `npm run build:preview` and `npm run build` all pass.
- Headless-Chromium frame sweeps at 26/60/95/120/180/183/260/322/390/460/560/646/720/760/
  830/880/920/960/1005/1080 s: zero page errors.
- The preview's QA hook now exposes the shot list (`window.animations.shots`).

## Lighting / VO-speed / bug pass (2026-12-11)
- VO plays at original speed, enforced: `defaultPlaybackRate = 1` plus a `ratechange`
  snap-back guard in both the player (`playerAudio.ts`) and the preview deck; the film
  clock is the VO `<audio>` element, so picture cannot drift off the words
  (browser-verified: duration 1120.29 s, rate 1, tamper to 1.7 reverts to 1).
- Lighting trimmed where highlights clipped: electronics-lab spots/ceiling/neon drive,
  semiconductor softbox, brushed (non-mirror) transistor can, dimmer mercury lines,
  workshop sun, devices spot, office ceiling panels; dark shots lifted (Mac user fill
  light + lighter outfit, home lamp). ENIAC panel material made matte so close-ups read.
- Bugs fixed: hobbyist's reach target was 1.2 m from his shoulder (arm max 0.59 m) —
  he now works a PCB on the bench within reach; the IBM screen close-up camera sat
  inside the office clerk (pure-black frames) and now uses a three-quarter angle.
- Verified: typecheck, both builds, 343-shot audit clean, QA sweeps error-free.

## Continuous cut (2026-12-11)
- Chapter gaps removed: the nine 12–14 s silent title-card interludes (120 s total)
  are cut from the VO master (1.0 s natural pause kept at each join), `words.json`
  and `chapters.json` re-timed (gaps 0, duration 1118 → 1007, VO end 894.278), and
  the director drops the now-empty `@C` title beats. Chapters open straight on
  their first narration beat; the overlay chapter chip still announces each title.
  The 112 s outro/credits flight is unchanged. Film clock is still the VO element
  at playbackRate 1 (verified: 1009.29 s, joins silent-detect clean).

## Carrington direction pass (2026-12-11)
Full analysis and adoption table: `CARRINGTON.md`. Reference is this repo's own
`Animation/projects/carrington-event/` (continuous authored camera route, quiet
arrival titles, phrase captions, premise card, narration-first sound).
Adopted: opening premise card (replacing the mid-film title card and C1 chyron),
Carrington arrival chapter titles (title only, cream, 3.1 s, corner scrim, long
titles step down), clean phrase captions (no karaoke highlight), all HUD/readout
graphics removed (keywords, abacus HUD, place chips, question card, numeral
swirl), constant vignette, camera motion floor for drift/hold, optical (log)
re-timing of large scale changes plus cut-on-motion easing, descending `fall`
arrivals at each chapter's first shot, hard cuts instead of world-change fades,
music duck 0.30 → 0.22 with quiet arrival punctuation in the score.
Not copied (documented in CARRINGTON.md): the single continuous take and the
no-music rule — our worlds/narration/score make their grammar, not their form,
the transferable part.

## User revision to the Carrington pass (2026-12-11)
- Restored verbatim: CALCULATE/STORE/PROCESS keyword cards, abacus value HUD,
  globe place chips, "ONE INVENTOR? ONE PLACE?" card, numeral swirl (plus the
  Aegean sea card). In-world labels and dated lower-thirds untouched.
- Removed: all chapter titles (the Carrington arrival titles), then also the
  opening premise card and every UI chapter label (preview-deck dropdown and
  main-app chapter buttons are now timestamps only) — no title cards anywhere.
- Kept from the Carrington pass: vignette,
  camera motion floor, optical clock + cut-on-motion, fall arrivals, hard cuts,
  score ducking/arrival punctuation.

## Caption style finalised by user (2026-12-11)
Karaoke captions: cream words, spoken word amber (#ffd27a), no background box
(soft shadow only), wrapped within 79% of frame. This supersedes both the
Carrington clean-phrase captions and the original boxed karaoke.
