# From Beads to AI — Visual Bible

**Volume 2 · Chips → AI (worlds E–H + finale montage)** · 2560×1440 · 30 fps · 410.167 s · voice-16
Volume 1 (A–D) shares the same sets, camera language and typography; the seam is frame 14,254 and the finale montage cycles worlds A–H.

## 1. Format & delivery contract

- 16:9 2560×1440, 30 fps, single master concat at delivery (two volumes, no re-render).
- Narration: one voice (voice-16), atempo-locked to the picture master; word-level alignment mandatory (±0.25 s).
- Burned captions: 2–3 word chunks, sentence-aware, 76 px (min 44 px) white with black outline, active word `#ffd34e`, centred at y = 71 % (inside the 66–76 % caption band).
- Chapter cards: white caps, 8 px letter-spacing, 3.6 s (in 0.5 / out 0.7), y = 30 %; main title only over the pre-title opening.
- Music is ducked under VO (−18 LUFS bed), loudness target −14 LUFS integrated, true peak ≤ −0.8 dB.

## 2. World palette (shared sets A–H)

| # | World | Palette & material | Hero mechanism | Practicals |
|---|-------|--------------------|----------------|-----------|
| A | Ancient courtyard | adobe `#d9b98a`, sand ground, terracotta, palm, linen; day sun | standing abacus | hanging oil lamp (flicker) |
| B | Napier/Babbage workshop | plaster `#e6d4b2`, wood bench, ivory rods, brass clock | Napier bones + difference engine | pendant lamp |
| C | Loom & pattern room | warm tan walls, warp threads, punch cards, Jacquard cards | hand loom | — |
| D | Electronic hall | concrete `#9aa2a8`, grey racks, orange tube glow | column of relays / Colossus | tube panel, LEDs |
| E | Chip lab | clean white `#dfe8ee`, anti-static grey, die greens | wafer under probe | cleanroom strip |
| F | Home microcomputers | cream walls, wood grain, beige plastic, corkboard | Altair/Mac-style machines | desk lamp |
| G | Night network yard | asphalt `#23272e`, fiber cyan, city silhouette | fiber globe | beacon, LEDs, moon |
| H | AI hall | near-black `#1c2130`, blue/cyan glow | neural lattice + chat | LED bands, fill glows |

Every world carries three depth planes: **front parallax dressing** (short props at the frame edges, off the hero sightline), **hero plane**, **wall/horizon treatment** (plates, posters, distant silhouettes above walls) so dolly and orbit motion always shows parallax.

## 3. Camera voice

- **Per-world voice** (`WORLD_CAM`): pitch / thirds / drop — D and H rise into a low-angle look (hero towers), E looks down onto the bench, A sits slightly high in the courtyard; thirds biases keep the hero off-centre by ~5–10 % in the wide worlds.
- **Move grammar**: arcing dolly-ins with sinusoidal reframe sweeps, push-ins with counter-sweep, elliptical orbits (unclamped x = safe in tight rooms), crane descents/rises with lateral arcs, tracking trucks with lead-look, pan/tilt with `min(1, d/6.5)` range scaling, macro pushes for close mechanism work.
- **Motion contract**: every 1.0 s window ≥ 2.5 % apparent frame shift at subject depth (gate `slow-camera`), snap ≤ 45 px/frame, no mark occluded > 10 % of frame (`covered-frame`), hero never leaves the safe frame (`off-frame`), deterministic seeks (inspect `pixelDeterministic`).
- **Breath**: every camera carries ±0.10 m vertical breath at 1.3 rad/s so no window is ever still.

## 4. Light & mood

`MOODS` per world — day / dusk / night / rain: key temperature, hemisphere fill, fog density, practical gain. Practical micro-motion (lamp flicker, LED blink, beacon pulse, gauges) runs from `anim(t)`; shadows always on for heroes.

## 5. QA gates (release contract)

validate + check + inspect must all pass: voice-pace, text ≥ 6 % width, slow-camera ≥ 2.5 %/s, snap WARN > 45 px/f, audio ±0.25 s, no `estimated: true`, LUFS −14/−1.5, deterministic inspect frames with `failures: []`.
