# Tunguska — director’s treatment

> PROPOSED DESIGN: 28 shots / 12 sequences. These are original composition studies, not implemented runtime frames, measured synchronization, or an approved film.

Something Exploded Above Siberia and Flattened an Entire Forest

## Directorial thesis

Move from sensation → missing evidence → investigation → an explanation above the ground → a reversal of scale. The camera is curious before the reveal and explanatory afterwards. Silence in the image—locked frames, empty evidence brackets, a held sky—matters as much as motion.

The existing male VO remains 125.2509167 seconds at 1.15×. Cue fragments below reference the original script; they are not new narration. Local progress `u` is a normalized design parameter, not seconds or measured word timing. No durations have been assigned to the new shots.

## Visual and camera system

- Full-bleed authored scenes replace repeated central cards; diagrams appear when they explain a mechanism.
- Use a consistent midnight/teal/amber/warm-white palette; no unmotivated style switches.
- One event: fireball → illumination → pressure propagation → tree response → persistent damage.
- Foreground objects stay rooted to defined support lines; fallen trees do not reset after a seek.
- Use phrase anchors to plan emphasis. Decide actual frame boundaries only after authorized timing/manual review.
- No model downloads, new TTS, edits to the 1.15x VO, fabricated measured words or approval records in this task.

- **type**: 2D composition camera / multiplane parallax, not physical 3D lens simulation
- **plateCoordinates**: Nominal frame x/y are 0..1; author overscan at least -0.25..1.25 in each direction. Each sequence has its own plate; not one global map.
- **projection**: screenX=540+(worldX-cx)*1080*zoom; screenY=960+(worldY-cy)*1920*zoom. Apply the negative roll angle around the viewport centre. Type/captions remain screen-space unless intentionally in-world.
- **keyTime**: u is normalized local subshot progress 0..1, NOT seconds, frames, measured words or a VO timestamp.
- **parallaxFactors**: {"foreground": 1, "middle": 0.65, "farForest": 0.3, "sky": 0.08}
- **easing**: Use clamped smoothstep between keys; derive pose solely from absolute time. Expose C1-continuous tangent tuning before a final render; no hand-held history integrator.
- **roll**: Zero by default; the single ground-vibration insert allows only a small damped roll.
- **rule**: One dominant attention move per subshot. Stops and near-locked views are intentional contrasts. No perpetual orbit, generic zoom pulse or looped shockwaves.

## Safe layout at 1080 × 1920

- Critical subjects/type: x86–918, y160–1630. Caption lane: x96–918, y1350–1580. These are design targets, not platform certification.
- Essential body labels at least 48 px; headings 72–104 px. Never shrink qualifiers to fit. Wrap or remove secondary text.
- Guides are visible on the HTML board by toggle. Recompose any important subject under the caption reserve during implementation.

## Camera implementation contract

- Camera keys are per-shot, not a continuous global coordinate system. Reframe on cuts; carry motion direction, not an accidental numerical pose.
- Plate size must cover the full swept view, parallax and roll, not just camera-key endpoints. Minimum overscan is a starting envelope, not a proof.
- Smoothstep each absolute-time segment: s = t²(3−2t). Interpolate cx, cy, zoom and roll with clamped t. Hold pose after the final key.
- Let foreground camera displacement be ×1; middle ×0.65; far forest ×0.3; sky ×0.08 around a stable plate anchor. Do not scale positions about the origin independently.
- Screen-lock captions/type. In-world tracked labels need minimum projected size and collision handling. Transform all geometry consistently; do not fake a camera by scaling type.
- Plant tree pivots on actual terrain. Tree rotation starts when the front reaches its position; artistic easing is not a validated physical blast simulation.
- Use a single dominant motion. Preserve explicit holds. Avoid lateral pan, zoom, shake and typography all competing at once.

## Shot-by-shot direction


## 01 / The hook: a living forest becomes a question

**Purpose** — Shock first, but preserve the mystery of the missing crater.

**Composition** — Full-bleed portrait forest. Horizon at 62% height; upper 55% is clear sky. Main event travels upper-left to upper-right above the canopy. No permanent headline banner.

**Art direction** — Three evergreen planes with different silhouettes, uneven ridges and an identifiable forked foreground trunk. Small warm body, long tapered trail; no giant cartoon planet.

**Lighting** — Cold blue dawn with one amber source above the trees. The fireball briefly rim-lights canopy edges; the forest is not already burning.

**Continuity** — Establish the forked trunk and distant ridge for the witness, pressure-wave and centre-survey scenes. Preserve left-to-right screen travel.

**Science / taste** — Opening is an illustrative teaser, not a second impact. Do not show a rock hitting soil, a nuclear mushroom cloud or a full-frame white strobe.

### Shot 01A — Wide canopy-level reveal; sky dominates.

**VO anchors:** “One morning” → “above Siberia”. Original script paragraphs: 1.

Start with still air, a dark foreground branch and a connected forest behind it. Reveal the fireball as a small moving source; trees remain upright until the event reaches the next beat.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.48 | 0.53 | 1.03 | 0 |
| 0.7 | 0.53 | 0.48 | 1.1 | 0 |
| 1 | 0.55 | 0.47 | 1.12 | 0 |

**Action beats**

- u=0: Read the calm forest silhouette.
- u=0.22: A warm streak enters from upper left.
- u=0.65: Track the bright head; foreground branches slide faster than the ridge.
- u=1: The head exits the tracked composition; hold the direction of travel.

**Transition:** Cut on the growing light, not on an arbitrary musical beat.

**On-screen text:** SIBERIA — brief locator only.

**Optional sound, not mixed:** Optional restrained high-air hiss; no music or effect is added without a separate mix decision.

**Acceptance**

- Fireball stays above the horizon.
- The first readable frame communicates forest, not a title slide.
- No premature tree fall before the visible pressure/light event.

### Shot 01B — Ground-near medium view, same axis.

**VO anchors:** “so violently” → “knocked flat.”. Original script paragraphs: 1.

The forked trunk gives scale. Let a broad illumination edge sweep across the canopy, followed by one collective outward fall. A fine dust veil exposes negative space where crowns stood.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.5 | 0.58 | 1.14 | 0 |
| 0.28 | 0.5 | 0.58 | 1.14 | 0 |
| 0.72 | 0.52 | 0.59 | 1.2 | 0 |
| 1 | 0.52 | 0.59 | 1.2 | 0 |

**Action beats**

- u=0: Keep the foreground trunk stable and recognizable.
- u=0.25: Light reaches the canopy before the mechanical tree response.
- u=0.5: One pressure front passes; pivots stay at ground contact.
- u=0.82: Camera settles; no repeating blast loop.

**Transition:** Hard cut to the quiet, intact ground evidence in 02A.

**On-screen text:** No extra headline over the action.

**Optional sound, not mixed:** Optional single low thump, kept below speech; no repeated explosions.

**Acceptance**

- At most one restrained impact shake, decaying rather than looping.
- Felled trees rotate around planted bases and settle, not rubber-bend.
- Illustrative motion is not labeled a blast simulation.


## 02 / The absence: crater, debris, object

**Purpose** — Turn spectacle into a concrete investigative question.

**Composition** — Negative space is the hero: intact ground line in the lower half, empty space above. Only evidence labels appear, one at a time.

**Art direction** — A reusable ground cross-section, close silhouettes of fallen branches and a restrained survey bracket. Replace the floating magnifying-glass icon as the dominant visual.

**Lighting** — Remove amber bloom; use cool overcast teal and quiet warm-white evidence labels.

**Continuity** — Ground plane and ridge match the opening location. The gap is evidence, not a magical vanishing effect.

**Science / taste** — No giant crater drawn even as a thumbnail. Missing giant rock does not mean literally no trace particles were ever recovered.

### Shot 02A — Level ground survey, medium to wide.

**VO anchors:** “But here's the strange part.” → “There was no giant crater.”. Original script paragraphs: 2, 3.

Reveal an unbroken surface beneath fallen trunks. A dashed expected-impact outline may appear briefly as a clearly labeled question, then clear away; the actual ground never changes.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.48 | 0.61 | 1.3 | 0 |
| 0.65 | 0.53 | 0.61 | 1.16 | 0 |
| 1 | 0.53 | 0.61 | 1.16 | 0 |

**Action beats**

- u=0: Land quietly on ground-level evidence.
- u=0.35: Track across intact soil under the fallen trunks.
- u=0.7: Settle on empty ground with one short label.
- u=1: Hold long enough to understand the absence.

**Transition:** A matched lateral cut continues the same survey direction.

**On-screen text:** NO LARGE CRATER

**Optional sound, not mixed:** Optional near-silence; do not fill the mystery pause with a riser.

**Acceptance**

- Label is screen-locked and does not cover the soil line.
- An illustrative expectation outline, if used, is not mistaken for an actual crater.

### Shot 02B — Tighter evidence detail, then a restrained widen.

**VO anchors:** “No mountain of debris.” → “the object that caused it.”. Original script paragraphs: 4, 5.

Pass fallen branches and ordinary stones without discovering a giant foreign boulder. End on an empty survey rectangle rather than an animated object teleport.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.46 | 0.6 | 1.25 | 0 |
| 0.7 | 0.57 | 0.6 | 1.25 | 0 |
| 1 | 0.57 | 0.59 | 1.19 | 0 |

**Action beats**

- u=0: Continue the search over normal ground material.
- u=0.45: A survey bracket frames the empty expected location.
- u=0.8: The movement stops without a find.
- u=1: Leave visual breathing room around the absence.

**Transition:** Hold the empty composition into the next line; no decorative wipe.

**On-screen text:** NO GIANT ROCK FOUND

**Optional sound, not mixed:** Optional faint paper/field-work texture, if later mixed.

**Acceptance**

- Never claim all possible meteoritic material is absent.
- The ground is still in the same place and orientation.

### Shot 02C — Slow pullback over the disturbed canopy.

**VO anchors:** “It was as if something had punched the Earth” → “and then disappeared.”. Original script paragraphs: 6.

Pull back to show the unsettling contrast: a vast disturbed forest without an obvious hole. Use no literal fist, crime cartoon or supernatural portal.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.52 | 0.59 | 1.26 | 0 |
| 0.8 | 0.5 | 0.53 | 1.02 | 0 |
| 1 | 0.5 | 0.53 | 1.02 | 0 |

**Action beats**

- u=0: Read a single fallen trunk.
- u=0.4: Widen into the surrounding damage.
- u=0.78: Preserve an empty patch of sky above the forest.
- u=1: Let the spoken pause complete before the date reveal.

**Transition:** The empty sky becomes the pale field of a map/date card.

**On-screen text:** None; let the VO carry the metaphor.

**Optional sound, not mixed:** No added cue during the dramatic pause.

**Acceptance**

- No literal punch or magical disappearance.
- A pause in speech is not automatically a blank or frozen video.


## 03 / A precise time, a readable location

**Purpose** — Orient the viewer before returning to the event.

**Composition** — North-up locator inset and one clear date. Locator in upper-middle; Siberia label away from the marker.

**Art direction** — Use a verified simplified Asia/Russia outline before final rendering, or an explicitly schematic regional grid. Do not pass the current generic polygon off as accurate cartography.

**Lighting** — Neutral paper-white date, muted teal land and one small amber locator.

**Continuity** — Follow the marker into the same ridge/forest palette. The geographical zoom is an editorial transition, not a physical continuous camera flight.

**Science / taste** — Any coordinates or place outlines need source review. Do not invent an exact entry trajectory or explosion coordinates from the camera path.

### Shot 03A — Clean map/date orientation; one decisive move.

**VO anchors:** “It happened on June 30, 1908.” → “1908.”. Original script paragraphs: 7.

Place the date, then reveal a location marker. A small regional crop grows into the frame and resolves to the forest horizon; avoid a spinning globe.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.5 | 0.5 | 1.0 | 0 |
| 0.35 | 0.5 | 0.5 | 1.0 | 0 |
| 0.85 | 0.6 | 0.43 | 1.26 | 0 |
| 1 | 0.6 | 0.43 | 1.26 | 0 |

**Action beats**

- u=0: Display 30 JUNE 1908 at readable size.
- u=0.3: Introduce a single regional marker and SIBERIA label.
- u=0.7: Enlarge the regional crop, not the type.
- u=1: Match the locator position to the fireball reveal position.

**Transition:** Match dissolve from locator terrain to the dawn ridge; keep the date briefly screen-locked.

**On-screen text:** 30 JUNE 1908 / SIBERIA

**Optional sound, not mixed:** Optional low paper-to-air texture; no mandatory map beep.

**Acceptance**

- Date reads without pausing playback.
- Map provenance is clear and the north-up orientation is stable.


## 04 / What witnesses saw

**Purpose** — Make the fireball, extreme light and explosion feel distinct.

**Composition** — Alternate a wide sky-track and a ground-near observational view. No repeated central diagram composition.

**Art direction** — Connected taiga ridge, foreground treetops and a restrained side-lit observation silhouette only if needed; avoid identifiable invented historical persons.

**Lighting** — Dawn ambience, warm traveling head, then a single soft exposure bloom. The bloom is localized and ramps rather than strobing.

**Continuity** — The body continues the established left-to-right direction. Revisit the same forked trunk to ground the viewpoint.

**Science / taste** — Reconstruction, not archival evidence. A brighter-than-Sun witness description is not a measured light calibration.

### Shot 04A — Wide, lateral tracking shot above the ridge.

**VO anchors:** “People in a remote part of Siberia saw” → “racing across the sky.”. Original script paragraphs: 8.

Track the luminous head with lead room to the right. Let the ridge drift slowly and foreground treetops drift faster, creating 2D multiplane depth.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.43 | 0.46 | 1.08 | 0 |
| 0.75 | 0.58 | 0.43 | 1.13 | 0 |
| 1 | 0.6 | 0.43 | 1.13 | 0 |

**Action beats**

- u=0: Hold a calm horizon.
- u=0.18: Fireball enters with long tapered trail.
- u=0.6: Camera catches up but never overtakes the head.
- u=1: Let the head approach the edge with lead room remaining.

**Transition:** Cut to the ground observer angle without reversing travel.

**On-screen text:** WITNESS RECONSTRUCTION — small, temporary.

**Optional sound, not mixed:** Optional thin wind; retain VO intelligibility.

**Acceptance**

- The trail tapers opposite the travel direction.
- No meteor shower or multiple incoming bodies.

### Shot 04B — Ground-near upward view, mostly locked.

**VO anchors:** “Some witnesses described” → “brighter than the Sun.”. Original script paragraphs: 9.

Show reflected light catching trunk edges before the sky warms. Use one localized cream bloom, not an all-white screen or a series of flashes.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.5 | 0.47 | 1.16 | 0 |
| 0.55 | 0.5 | 0.44 | 1.18 | 0 |
| 1 | 0.5 | 0.44 | 1.18 | 0 |

**Action beats**

- u=0: Observe the same foreground trunk.
- u=0.35: Warm rim light reaches the bark.
- u=0.62: A single soft sky bloom peaks, leaving dark edges visible.
- u=1: Exposure begins to recover; hold the observational angle.

**Transition:** The light tail carries into 04C; do not insert a second flash.

**On-screen text:** None beyond a short witness-source qualifier if needed.

**Optional sound, not mixed:** Optional short upper-air swell, never a piercing transient.

**Acceptance**

- No repeated rapid high-contrast flashes.
- Keep silhouette edges visible during the peak.

### Shot 04C — Very wide held view, upper sky dominant.

**VO anchors:** “Then came” → “an enormous explosion.”. Original script paragraphs: 10.

Show the distant bright source expanding once above the horizon; cut before the full causal cross-section. The detailed explanation remains a later reveal.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.5 | 0.46 | 1.0 | 0 |
| 0.75 | 0.5 | 0.46 | 1.03 | 0 |
| 1 | 0.5 | 0.46 | 1.03 | 0 |

**Action beats**

- u=0: Hold direction and horizon.
- u=0.3: One luminous expansion above the forest.
- u=0.7: Light spreads while the lower trees have not yet completed their mechanical response.
- u=1: Return focus to the ground for the shockwave sequence.

**Transition:** Cut low to ground vibration; picture establishes cause before response.

**On-screen text:** None.

**Optional sound, not mixed:** Optional one restrained blast cue later; it must not obscure explosion in the VO.

**Acceptance**

- Source remains aloft.
- Do not reveal an impact pit or nuclear cloud.


## 05 / Pressure becomes visible

**Purpose** — Show three consequences without making them one geographically impossible view.

**Composition** — Ground detail, remote-window insert, then forest-side pressure propagation. Distinct compositions but consistent event order.

**Art direction** — Rooted ground debris; a simple empty window interior; a forest plane wide enough for front-to-back propagation.

**Lighting** — Warm event light decays into cool dust; window glass catches a single highlight.

**Continuity** — Remote window is a labeled location insert, not a cabin proven to be at the epicentre. Pressure reaches successive trees rather than making all trees move together.

**Science / taste** — Window distance in the supplied script needs historical source confirmation. No invented injured people; no glass toward camera as spectacle.

### Shot 05A — Low close-up of roots and loose soil.

**VO anchors:** “The ground shook.” → “The ground shook.”. Original script paragraphs: 11.

A pebble and pine needles jitter subtly while the planted trunk stays attached to the ground. Camera displacement is short and damped, not handheld chaos.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.49 | 0.64 | 1.3 | 0 |
| 0.25 | 0.492 | 0.641 | 1.3 | 0.12 |
| 0.5 | 0.49 | 0.64 | 1.3 | -0.08 |
| 1 | 0.49 | 0.64 | 1.3 | 0 |

**Action beats**

- u=0: Read soil texture and a fixed root.
- u=0.28: Loose material reacts once.
- u=0.55: A tiny damped camera response reinforces vibration.
- u=1: Settle fully before cutting.

**Transition:** Hard cut to the remote-window consequence.

**On-screen text:** None.

**Optional sound, not mixed:** Optional low rumble; no extra bass masking consonants.

**Acceptance**

- Root remains fixed.
- Roll displacement is bounded and settles to zero.

### Shot 05B — Locked medium insert, perpendicular to the window.

**VO anchors:** “Windows shattered” → “hundreds of kilometres away,”. Original script paragraphs: 11.

One diagonal crack branches into a few large panes; shards fall downward into an empty interior. Label this as a remote consequence, not the centre of the blast.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.5 | 0.5 | 1.1 | 0 |
| 1 | 0.5 | 0.5 | 1.1 | 0 |

**Action beats**

- u=0: Clean window silhouette establishes the object.
- u=0.35: A single visible pressure response starts the crack.
- u=0.65: A few panes separate and fall with gravity.
- u=1: Leave the opening readable; avoid a cloud of small shards.

**Transition:** Match the pressure direction through the window to the next forest plane.

**On-screen text:** REMOTE LOCATION / ILLUSTRATIVE

**Optional sound, not mixed:** Optional restrained glass sound, below VO and only if approved.

**Acceptance**

- No people in the glass path.
- Distance qualifier stays provisional until source review.

### Shot 05C — Side tracking view at the forest edge.

**VO anchors:** “and a powerful shockwave” → “through the forest.”. Original script paragraphs: 11.

A single translucent pressure front crosses the ground. Each tree starts to rotate only as the front reaches it; crowns collide/overlap plausibly and settle into a directional mat.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.43 | 0.57 | 1.08 | 0 |
| 0.8 | 0.58 | 0.57 | 1.08 | 0 |
| 1 | 0.58 | 0.57 | 1.08 | 0 |

**Action beats**

- u=0: Front enters from the established source side.
- u=0.3: Near trees respond first; far trees remain upright.
- u=0.65: The front reaches the middle distance.
- u=1: Front exits; fallen trees remain down rather than resetting.

**Transition:** Match cut a fallen trunk diagonal into an expedition survey line.

**On-screen text:** PRESSURE WAVE — one short label only.

**Optional sound, not mixed:** Optional broad rushing air, not three repeating booms.

**Acceptance**

- Only one front passes per shot.
- No periodic resetting of trees or shockwave radius.


## 06 / An investigator reads the scale

**Purpose** — Convert an enormous number into a spatially understandable area.

**Composition** — Low survey detail rises to an overhead damage map. Give the number its own readable hold after the landscape is understood.

**Art direction** — A notebook/compass edge in foreground, fallen trunks radiating through an irregular footprint. Sparse survey markers are editorial aids, not claimed original field records.

**Lighting** — Cool daylight with amber evidence strokes; no lingering fantasy firestorm.

**Continuity** — Continue the fallen-tree direction from 05C into an overhead field. Orientation changes are signaled by an explicit diagram transition, not a hidden camera flip.

**Science / taste** — The area is approximate. Use a butterfly-like irregular schematic, not a precisely simulated circle; avoid unsupported comparisons to named cities.

### Shot 06A — Low survey view that rises slowly.

**VO anchors:** “When scientists eventually reached the region,” → “something unbelievable.”. Original script paragraphs: 12.

Follow a fallen trunk into a large field of downed trees. A notebook edge can establish investigation without inventing a named historical person or a claimed dated expedition scene.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.48 | 0.66 | 1.24 | 0 |
| 0.7 | 0.52 | 0.53 | 1.09 | 0 |
| 1 | 0.52 | 0.51 | 1.06 | 0 |

**Action beats**

- u=0: Start on one readable trunk.
- u=0.35: The trunk leads the eye into repeated fallen crowns.
- u=0.7: Raise the view to reveal the extent.
- u=1: Begin simplifying terrain into a diagram.

**Transition:** Graphic morph into the explicitly overhead footprint.

**On-screen text:** LATER INVESTIGATION

**Optional sound, not mixed:** Optional restrained field ambience; no added dialogue.

**Acceptance**

- The expedition date is not invented on screen.
- Grounded scale survives the move into abstraction.

### Shot 06B — Overhead survey diagram with a held final frame.

**VO anchors:** “Trees had been knocked down” → “many major cities.”. Original script paragraphs: 13, 14.

Reveal an irregular amber footprint with radial trunk marks, then bring in ~2,000 km². If a comparison is required, use an explicitly equivalent-area grid, not a named city skyline masquerading as a scale map.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.5 | 0.5 | 1.22 | 0 |
| 0.65 | 0.5 | 0.5 | 1.0 | 0 |
| 1 | 0.5 | 0.5 | 1.0 | 0 |

**Action beats**

- u=0: See directional tree fall before the number.
- u=0.32: Trace the approximate footprint once.
- u=0.6: Reveal the area label and simple reference grid.
- u=1: Hold number and footprint together for reading.

**Transition:** Dive only into the highlighted centre region, not a random spot.

**On-screen text:** ~2,000 km² / APPROXIMATE DEVASTATED AREA

**Optional sound, not mixed:** Optional light surveying tick; no counting-machine cliché.

**Acceptance**

- Footprint is labeled schematic.
- Do not visually suggest that one 50–100 m body is 2,000 km wide.


## 07 / The strange survivors

**Purpose** — Use stillness and vertical forms to contrast the fallen forest.

**Composition** — Narrow, vertical trunk compositions with significant gaps; avoid another centered circle.

**Art direction** — Bare trunks, broken branch stubs and fallen canopy behind. One distinct forked trunk links the wide view to the close detail.

**Lighting** — Side-raking warm-white light through cool haze; localized scorched edges only.

**Continuity** — The centre region highlighted in 06B is the location of this cut. Keep the selected trunk identifiable through the detail move.

**Science / taste** — Do not imply every tree or every patch of bark had the same outcome. The exact bark-stripping detail needs source review before final factual approval.

### Shot 07A — Slow lateral reveal through close foreground trunks.

**VO anchors:** “And near the centre,” → “Some trees were still standing...”. Original script paragraphs: 15, 16.

Track past an occluding trunk to uncover several bare vertical survivors amid fallen crowns. Slow the motion near the ellipsis rather than cutting immediately.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.44 | 0.52 | 1.14 | 0 |
| 0.7 | 0.54 | 0.52 | 1.14 | 0 |
| 1 | 0.55 | 0.52 | 1.14 | 0 |

**Action beats**

- u=0: Foreground occlusion briefly hides the centre.
- u=0.35: Reveal intact vertical trunks without leafy crowns.
- u=0.72: Camera decelerates as the contrast becomes clear.
- u=1: Hold the unexplained vertical silhouette through the pause.

**Transition:** Cut in on a recognizable branch stub of the selected trunk.

**On-screen text:** NEAR THE CENTRE

**Optional sound, not mixed:** Optional almost-silent wind; keep the pause uncluttered.

**Acceptance**

- The selected trunk does not change shape between angles.
- Standing trees are contrasted with genuinely fallen background forms.

### Shot 07B — Tight, slow vertical detail move.

**VO anchors:** “But their branches and bark” → “stripped away.”. Original script paragraphs: 17.

Inspect broken branch stubs and a localized exposed surface. Use a small diagram inset or restrained highlight, not a replay of bark explosively peeling from every tree.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.52 | 0.58 | 1.34 | 0 |
| 0.8 | 0.52 | 0.43 | 1.34 | 0 |
| 1 | 0.52 | 0.43 | 1.34 | 0 |

**Action beats**

- u=0: Anchor the same trunk and branch junction.
- u=0.35: Track upward across the missing-crown evidence.
- u=0.7: A localized highlight identifies the detail being discussed.
- u=1: Hold a clean silhouette for the investigative question.

**Transition:** Trunk texture match-cuts into a field notebook line.

**On-screen text:** BROKEN CROWNS / DETAIL RECONSTRUCTION

**Optional sound, not mixed:** Optional faint texture only; no fabricated cracking replay.

**Acceptance**

- No universal bark-stripping claim in additional text.
- No trunk, highlight or caption overlaps the reserved reading area.


## 08 / The investigation: two negative findings

**Purpose** — Allow playful curiosity without turning a real hazard into slapstick.

**Composition** — An investigative desk/field layout, two deliberate empty-result compositions, then a reveal through upward attention.

**Art direction** — Notebook marks, a ground survey bracket and the same forest location. Eliminate oversized question marks and a floating magnifier as repeated main imagery.

**Lighting** — Cream evidence marks on cool ground; a restrained amber question cue.

**Continuity** — Both empty findings refer to the same investigation. Do not reset the landscape as if two independent Tunguska explosions occurred.

**Science / taste** — Absence of a giant rock/crater is not proof of literally zero trace material. Do not introduce aliens, Tesla or unsourced alternative theories for comic effect.

### Shot 08A — Medium notebook-to-landscape focus handoff.

**VO anchors:** “So naturally, the first question was:” → “Where was the meteorite?”. Original script paragraphs: 18, 19.

A simple sketch of an expected incoming rock leads to the real empty ground beyond it. The sketch is visibly an investigative expectation, not a recovered artifact.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.5 | 0.61 | 1.18 | 0 |
| 0.7 | 0.5 | 0.53 | 1.1 | 0 |
| 1 | 0.5 | 0.53 | 1.1 | 0 |

**Action beats**

- u=0: Introduce one concise investigative question.
- u=0.35: Let the sketch and ground be compared.
- u=0.7: Remove the sketch emphasis; actual terrain becomes dominant.
- u=1: Set up the two negative findings.

**Transition:** Straight cut; do not use a spinning magnifier wipe.

**On-screen text:** WHERE WAS IT?

**Optional sound, not mixed:** Optional dry paper sound; no comic sting unless later requested.

**Acceptance**

- The question is asked once on screen, not in multiple giant labels.
- Expectation and evidence have visibly different graphic styles.

### Shot 08B — Locked wide evidence composition with a clean negative beat.

**VO anchors:** “Scientists searched for a massive impact crater.” → “Nothing.”. Original script paragraphs: 20, 21.

A survey line sweeps over the intact ground once. At Nothing, stop the survey movement and leave the empty ground visible. No big red cross or slapstick bounce.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.48 | 0.59 | 1.1 | 0 |
| 0.75 | 0.51 | 0.59 | 1.1 | 0 |
| 1 | 0.51 | 0.59 | 1.1 | 0 |

**Action beats**

- u=0: A single scan begins.
- u=0.6: The scan completes without a pit.
- u=0.8: Nothing lands on a restrained near-still composition.
- u=1: Hold the absence, preserving subtle ambient motion.

**Transition:** Hard cut to a different detail scale for the second negative beat.

**On-screen text:** NO LARGE CRATER

**Optional sound, not mixed:** Optional sound drops away on Nothing.

**Acceptance**

- The landscape remains intact under the scan.
- Near-still is a designed reading beat, not a whole frozen sequence.

### Shot 08C — Medium ground detail into a very slight upward drift.

**VO anchors:** “They searched for the giant rock.” → “the perfect crime.”. Original script paragraphs: 22, 23, 24.

End the second search on ordinary ground material. An empty evidence bracket closes with no object inside; the camera then gives the sky a little more space, preparing the reveal without a literal criminal character.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.5 | 0.62 | 1.22 | 0 |
| 0.45 | 0.5 | 0.62 | 1.22 | 0 |
| 1 | 0.5 | 0.53 | 1.16 | 0 |

**Action beats**

- u=0: One search detail, not a repeat of the wide crater scan.
- u=0.38: Nothing: allow the empty bracket to register.
- u=0.65: A dry, restrained pause carries the crime metaphor.
- u=1: Begin lifting attention away from the soil.

**Transition:** Motivated upward tilt continues directly into 09A.

**On-screen text:** NO GIANT ROCK FOUND

**Optional sound, not mixed:** Optional sparse field ambience; no police siren or comedy prop.

**Acceptance**

- No invented recovered giant meteorite.
- The perfect-crime metaphor stays in the narration, not a misleading visual character.


## 09 / The reveal: energy released in the air

**Purpose** — Explain the cause clearly enough that the missing crater makes sense.

**Composition** — Transition from the same forest into an explicit side-on atmospheric cross-section; then into an overhead damage view. Ground reference stays visible while height is introduced.

**Art direction** — Oversized diagram plate with atmosphere, one incoming body, directional ram-pressure arrow, fragmented cloud, one pressure envelope, planted ground and forest. Distinguish thin inference guides from solid illustrated objects.

**Lighting** — Orange encodes hot body/fragments, pale amber pressure front, teal ground. Labels stay neutral white; orange does not mean the entire forest catches fire.

**Continuity** — Keep the ground line at a stable elevation within the mechanism shot. Incoming motion stays upper-left to lower-right; airburst remains visibly separated from ground.

**Science / taste** — Several-kilometre altitude and diameter are reconstructed estimates, not measured exact values in this illustration. Do not show a crater, a volcanic plume, intact boulder reaching soil, outward reset rings or a continuous jet firing at the forest.

### Shot 09A — Motivated upward tilt, then a held empty-sky reveal.

**VO anchors:** “But the explanation” → “above their heads.”. Original script paragraphs: 25.

Continue the previous ground-to-sky attention shift. The top of the frame opens and a small highlighted altitude region appears above the same forest; do not reveal a second incoming asteroid.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.5 | 0.61 | 1.15 | 0 |
| 0.72 | 0.5 | 0.4 | 1.08 | 0 |
| 1 | 0.5 | 0.4 | 1.08 | 0 |

**Action beats**

- u=0: The ground is still the previous evidence scene.
- u=0.35: Camera follows attention up the bare trunk line.
- u=0.7: The empty region above ground becomes the explanatory space.
- u=1: Hold the revealed space before introducing the schematic body.

**Transition:** The live illustration resolves into a clean side-view diagram; a visible graphic transition signals the abstraction.

**On-screen text:** ABOVE THE GROUND

**Optional sound, not mixed:** Optional restrained tonal reveal, never an impact replay.

**Acceptance**

- No unexplained teleport to space.
- Viewer retains a ground reference throughout the reveal.

### Shot 09B — Side-on atmosphere diagram, gentle descent tracking.

**VO anchors:** “Scientists now believe a space rock, probably an asteroid,” → “above the ground.”. Original script paragraphs: 26.

Show the body entering denser atmospheric layers. A short guide labels the leading explanation and a height bracket labels several kilometres above ground. Keep the bracket qualitative until sourced values are intentionally selected.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.46 | 0.38 | 1.06 | 0 |
| 0.7 | 0.54 | 0.45 | 1.13 | 0 |
| 1 | 0.54 | 0.45 | 1.13 | 0 |

**Action beats**

- u=0: Introduce the small body and its downward-right path.
- u=0.3: Air ahead of it brightens and the pressure cue grows.
- u=0.68: Stop the body visibly above the forest.
- u=1: Leave space around the body for breakup explanation.

**Transition:** Continue within the same diagram into 09C.

**On-screen text:** LIKELY ASTEROID / SEVERAL km ABOVE GROUND

**Optional sound, not mixed:** Optional thin air texture only.

**Acceptance**

- Altitude bracket does not imply an exact certified burst height.
- Body stays far smaller than the ground footprint; schematic size is labeled.

### Shot 09C — Medium close explanatory view; small controlled push-in.

**VO anchors:** “The intense pressure and heat” → “before reaching the surface.”. Original script paragraphs: 27.

Compress the illustrated air ahead of the body, then split it into a small set of fragments and a dissipating hot cloud. The large intact silhouette disappears aloft; do not simply dissolve a rock without showing the mechanism.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.52 | 0.44 | 1.14 | 0 |
| 0.65 | 0.52 | 0.44 | 1.3 | 0 |
| 1 | 0.52 | 0.44 | 1.3 | 0 |

**Action beats**

- u=0: Intact body and leading compressed-air region are readable.
- u=0.3: A fracture network develops as the pressure cue intensifies.
- u=0.6: Breakup produces separated fragments and an expanding hot region.
- u=1: The coherent body is gone before any surface contact.

**Transition:** Pull back within the same plate, not a dissolve to an unrelated blast icon.

**On-screen text:** BREAKUP IN THE ATMOSPHERE

**Optional sound, not mixed:** Optional short brittle breakup texture, not a huge ground explosion.

**Acceptance**

- No large fragment is shown striking the surface.
- Distinguish entry/ram pressure from a generic friction-only explanation.

### Shot 09D — Pullback to a side-view cause/effect, then an explicit overhead diagram cut.

**VO anchors:** “The explosion released an enormous shockwave” → “flattened the forest below.”. Original script paragraphs: 28.

Show one pressure envelope leaving the aloft source and reaching the forest. Trees respond in spatial order. The resulting overhead footprint shows radial fall and a nuanced central region, not a crater.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.52 | 0.44 | 1.28 | 0 |
| 0.6 | 0.5 | 0.52 | 1.0 | 0 |
| 1 | 0.5 | 0.52 | 1.0 | 0 |

**Action beats**

- u=0: Pressure envelope begins at the breakup region.
- u=0.3: Envelope expands through air toward the ground.
- u=0.62: Trees respond once as the front arrives; they remain fallen.
- u=1: Overhead diagram locks the causal pattern for the title reveal.

**Transition:** Match the source point/footprint into the Tunguska title lockup.

**On-screen text:** AIRBURST → PRESSURE WAVE → TREE FALL

**Optional sound, not mixed:** Optional one broad pressure whoosh if sound design is approved.

**Acceptance**

- No periodic wave loops or repeated falling-tree resets.
- The final ground remains uncratered.


## 10 / Name the solved pattern

**Purpose** — Give recognition and a brief mental reset after the explanation.

**Composition** — Title is integrated with the already-established footprint, not a new unrelated central orb.

**Art direction** — Use the footprint/locator mark from 09D behind a quiet title lockup; add the date as secondary type.

**Lighting** — Warm-white title, low-contrast teal footprint and a tiny amber source marker.

**Continuity** — Preserve the footprint orientation and source position into the name reveal.

**Science / taste** — Do not present a title card as new evidence or as another explosive event.

### Shot 10A — Nearly locked hero composition with a minimal push.

**VO anchors:** “This became known as” → “the Tunguska Event.”. Original script paragraphs: 29.

Resolve the overhead pattern into a readable Tunguska Event title. Let the title settle while a few diagram marks fade, leaving the cause/pattern recognizable.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.5 | 0.5 | 1.0 | 0 |
| 0.7 | 0.5 | 0.5 | 1.035 | 0 |
| 1 | 0.5 | 0.5 | 1.035 | 0 |

**Action beats**

- u=0: Retain the already understood footprint.
- u=0.25: TUNGUSKA EVENT appears without a bounce.
- u=0.65: Secondary marks quiet down.
- u=1: Leave a clean title hold, not a long static intermission.

**Transition:** Match the small source marker into a close scale view of the object.

**On-screen text:** TUNGUSKA EVENT / 1908

**Optional sound, not mixed:** Optional restrained resolution tone; no new boom.

**Acceptance**

- Full name reads at phone size.
- No giant decorative circle replaces the meaningful damage geometry.


## 11 / The size reversal

**Purpose** — Make the body small in relation to the consequences without a false comparison.

**Composition** — A dimensioned object first, then a clear two-scale comparison. Keep diameter and damage area in separate labeled spaces.

**Art direction** — A modest irregular rock silhouette, a 100 m reference strip and a labeled approximate diameter range. Later compare against the existing footprint, separated by a visible scale-break divider.

**Lighting** — Subdued rocky teal with amber dimension line; body has slight asymmetric shading, not a glowing Sun treatment.

**Continuity** — Match the source marker from 10A to the body centre. Preserve the same silhouette/entry coloration when recalling the airburst.

**Science / taste** — 50–100 m is an estimate range. Never equate diameter with footprint width or draw a single shared scale for object and damage. No unsourced building-height/bus comparison.

### Shot 11A — Slow approach followed by a pullback to a readable size bracket.

**VO anchors:** “And the most terrifying part?” → “50 to 100 metres wide.”. Original script paragraphs: 30, 31.

Reveal a small irregular body, then a 100 m reference strip and the estimated 50–100 m diameter label. Avoid inflating the rock to planet scale for drama.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.5 | 0.48 | 1.18 | 0 |
| 0.45 | 0.5 | 0.48 | 1.3 | 0 |
| 1 | 0.5 | 0.5 | 1.0 | 0 |

**Action beats**

- u=0: Ask the question over a restrained object view.
- u=0.4: Briefly inspect its irregular edge.
- u=0.7: Pull back to bring in the dimension bracket.
- u=1: Hold the complete range label beside the body.

**Transition:** Keep the dimension bracket while introducing a visibly separate damage-scale panel.

**On-screen text:** ESTIMATED DIAMETER / 50–100 m

**Optional sound, not mixed:** Optional low held tone; preserve the pause in narration.

**Acceptance**

- Range remains approximate in both label and voice context.
- Reference strip is a dimension aid, not a scale claim about an unmeasured tree/building.

### Shot 11B — Two-scale composition; purposeful widening, not an endless zoom.

**VO anchors:** “Imagine something that small” → “an entire forest.”. Original script paragraphs: 32.

Shrink the object into a labeled left/top inset. Reveal the broad forest footprint in a larger panel with an explicit different-scale divider. Let the visual contrast, not a numerical counter, carry the consequence.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.5 | 0.5 | 1.1 | 0 |
| 0.7 | 0.5 | 0.52 | 1.0 | 0 |
| 1 | 0.5 | 0.52 | 1.0 | 0 |

**Action beats**

- u=0: Read the small object and retained diameter reference.
- u=0.35: Reveal the different-scale separator.
- u=0.65: Bring back the approximate damage footprint.
- u=1: Hold both labels without suggesting a shared ruler.

**Transition:** Dissolve the forest canopy silhouette into an imagined city roofline with a visible hypothetical qualifier.

**On-screen text:** OBJECT DIAMETER / DAMAGED AREA — DIFFERENT SCALES

**Optional sound, not mixed:** Optional music thins rather than accelerating the VO.

**Acceptance**

- Scale break is explicit and readable.
- No fake exact blast-radius or casualty calculation.


## 12 / The unresolved future: an explicitly hypothetical city

**Purpose** — Leave the viewer uneasy, not misinformed about what happened in 1908.

**Composition** — Forest-to-rooftop shape match, then a slow wider view with large sky negative space. A small overhead source is enough; avoid disaster spectacle.

**Art direction** — Generic invented skyline with no real-city landmarks, no crowds and no deaths. Maintain the same horizon/source placement as the forest for a strong visual comparison.

**Lighting** — Cool urban silhouettes and one warm source above; no new neon palette or orange wall of fire.

**Continuity** — Match canopy peaks to roof peaks. The imagined source is a counterfactual echo of the Tunguska geometry, not a second historical claim.

**Science / taste** — Show HYPOTHETICAL clearly. Do not imply an actual 1908 city strike or invent casualties. End on uncertainty and scale rather than graphic destruction.

### Shot 12A — Matched forest/city composition, near-locked.

**VO anchors:** “And if it had exploded above a major city” → “instead of remote Siberia...”. Original script paragraphs: 33.

A restrained silhouette dissolve changes canopy peaks into generic rooflines. Keep the light source aloft and add HYPOTHETICAL as soon as the city appears.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.5 | 0.53 | 1.06 | 0 |
| 0.75 | 0.5 | 0.53 | 1.06 | 0 |
| 1 | 0.5 | 0.53 | 1.06 | 0 |

**Action beats**

- u=0: Retain the forest silhouette from the prior beat.
- u=0.25: The hypothetical qualifier appears before the urban image becomes dominant.
- u=0.6: Rooftops replace canopy peaks without a camera teleport.
- u=1: Hold the clear separation between history and counterfactual.

**Transition:** Continue the same slow pullback into 12B.

**On-screen text:** HYPOTHETICAL SCENARIO

**Optional sound, not mixed:** Optional ambience fades toward near-silence; no ambulance/crowd effects.

**Acceptance**

- No named city or recognizable landmark.
- Qualifier remains on screen throughout the counterfactual.

### Shot 12B — Slow pullback; tiny sky source over a readable skyline.

**VO anchors:** “This story could have been” → “very different.”. Original script paragraphs: 34.

Widen gently to make the city feel exposed under a large sky. Do not stage another ground explosion. End with the source and skyline still legible; reserve room for a brief factual/source end note if desired.

**Camera (normalized local progress, not seconds)**

| u | cx | cy | zoom | roll° |
|---|---|---|---|---|
| 0 | 0.5 | 0.53 | 1.06 | 0 |
| 0.85 | 0.5 | 0.49 | 0.96 | 0 |
| 1 | 0.5 | 0.49 | 0.96 | 0 |

**Action beats**

- u=0: Begin from the established hypothetical skyline.
- u=0.45: Widen just enough to increase sky and vulnerability.
- u=0.8: Motion eases into a deliberate terminal composition.
- u=1: Let the last consonant and audio tail finish; no abrupt narration cut.

**Transition:** Only after speech/tail ends: a gentle fade to the dark palette, not a premature black screen.

**On-screen text:** HYPOTHETICAL / optional final line: A DIFFERENT OUTCOME

**Optional sound, not mixed:** No new sting by default; retain the requested VO ending.

**Acceptance**

- Final held frame is intentionally authored, not an accidental freeze.
- Do not cut or stretch the existing 1.15x audio to fit picture; this is not a listening-acceptance or approval claim.

## Implementation handoff / remaining work

- Existing film.js still renders earlier 12 concept cards and estimated intervals. It does not implement these 28 subshots or numeric camera tracks.
- Full-bleed overscan plates, camera transform, layer parallax, window insert, refined tree propagation and breakup mechanism need implementation.
- Verified map geometry, historical qualifications, text/caption placement, actual timing and human look/motion review remain pending.

### Source and fact review

Preserve the exact narration; flag rather than silently rewrite disputed details. Before publication, review the witness-brightness wording, distant-window claim, stripped-bark detail, size range, historical reconstruction and any map geometry. “No giant rock found” is not a claim that no microscopic or disputed material exists. Airburst height and footprint are illustrative, not a trajectory reconstruction. No named city, casualty model, nuclear equivalence, or invented archival material is proposed.

### Build / validation

`python3 Animations/docs/productions/tunguska-1908/build-direction-board.py` regenerates this treatment, the HTML board, SVG panels and design validation from `direction-plan.json`. The validator checks coverage and bounded numeric camera keys; it does not render the proposed camera or approve imagery.
