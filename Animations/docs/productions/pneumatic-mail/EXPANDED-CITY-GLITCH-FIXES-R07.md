# R07 — expand the world, fix glitches

## Scope

User: “expand the world, fix gliches.” R07 keeps the separated R06 districts and one persistent world, expanding the city into depth rather than stretching human-scale props again. It also addresses specific geometry, camera and playback-lifecycle problems found in review.

## Expanded city

`city-expansion.js` defines a **224 × 122 scene-unit envelope** (x −96…128, z −78…44), versus R06's 160-unit-wide, shallow main street strip. These are animation coordinates, not surveyed historical distances.

- Three rear neighborhood rows: 36 blocks containing 72 additional low-rise buildings, with doors, windows/sills, roofs/chimneys and trees.
- Three rear streets and eight cross-street connections to the original road.
- Physical extensions at both ends of the main road.
- An eight-unit-wide canal, embankments and promenade.
- Three permanently modeled bridges spanning both the canal and the fixed inspection corridor, with decks, railings, piers and collision bounds.
- Riverfront park with trees, seating and grass.
- A local freight yard with crate stacks, rail/sleeper detail and an explicit no-intercity-tube-link sign.
- A modeled service-viewing trench floor, preserving the permanent section opening required to see the underground story.

The western/eastern postal offices remain 48 units apart, the air plant stays remote, and planning/history/communications/modern comparison retain their separate districts. People, carrier, letter, counters and machinery retain their original scales. Nothing appears/disappears in response to the camera.

The expansion is statically batched by spatial region. There is no hard camera-distance LOD switch or wall fading to conceal clipping.

## Concrete glitch fixes

### Coplanar soil/floor flicker

The old soil top and service-gallery floor top were both y = −3.8. R07 lowers the soil top to −3.96 and leaves the walking surface at −3.8. The new trench floor starts at the old floor's z = 3.7 edge instead of overlapping it. This removes the identified coplanar surfaces rather than hiding them with a depth bias.

### Foreground utility-pole obstruction

The old 12-unit pole grid put posts directly in front of both ±24 postal counters and the central inspection specimen. The grid is shifted six units, retaining connected wires while clearing those principal views. Poles now have explicit collision bounds. Postboxes no longer sit directly in the history display's central sightline.

### Empty panorama / lost travelling subject

The wide city camera now looks obliquely through multiple rows, cross streets, bridges and canal instead of showing a thin street strip inside mostly blank portrait sky. Tunnel eye/attention anchors are denser and sampled from the actual outgoing/return carrier paths. The final air-plant view holds long enough to show machinery before the continuous move to the receiving counter.

New tests check the complete hero bounds at every frame across four exposed tunnel ranges, not just selected midpoint poses. Existing all-frame camera obstacle, transform/contact, endpoint and seek checks remain.

### Intermittent final-whoosh cutoff

R06 used the same immediate `stop()` for manual pauses and natural narration completion. HTMLMediaElement and AudioContext clocks can differ slightly, so end-of-VO cleanup sometimes cancelled the last scheduled whoosh before its existing fade ended. The R06 failed observation remains in the rollback record; a later successful repeat was not treated as proof of a fix.

R07 separates these lifecycles:

- **Manual pause, seek, restart, context loss, page hide or close:** stop and disconnect sources immediately.
- **Natural VO end:** idempotent `finish()` retains only an already-started source whose scheduled end is at most **160 ms** away. It is allowed to reach its original scheduled fade end. Future and longer sources are cancelled.
- No new sound is started at end, no buffer is extended, no audio is regenerated, and a cancelled source is not falsely marked complete.
- Natural completion still comes from the node's completion callback or an already elapsed scheduled AudioContext end.
- A manual action during this bounded drain cancels it immediately.

The player handles both natural `pause` and `ended` events without subsequently applying the old unconditional stop. The full-playback checker waits for sources to reach zero with a bounded timeout; it still requires all 28 effects to be completed and does not bypass the count gate.

`audio-tail.test.mjs` provides five deterministic lifecycle tests. `check-audio-tail.mjs` runs six fresh-player near-end trials; every trial starts with an empty completion Set, so a previous success cannot hide a later failure. This remains browser behavior evidence, not human listening acceptance or proof for every device.

## Locked production and qualifications

The exact second supplied script, 34 paragraphs, selected playful male voice09 and all original/master/MP3 bytes remain unchanged. The voice is still pitch-preserved 1.10× original, applied once, with player 1×. Narration duration is 106.033125 s; all 48 beat boundaries, 3181 frames, 30-fps timeline, 9:16 framing and 28-event SFX plan remain unchanged. The bounded natural SFX drain can continue for up to 160 ms after the VO ends; it does not extend the narration or visual timeline.

No music, ASR, speech regeneration, package/model download or external audio upload. The city, machinery, map and new freight/canal scenery are illustrative. Separate London/Paris/New York systems are exhibits, not intercity pneumatic connections; human last-mile workers remained; the phone is explicitly modern comparison. No survey accuracy, exact historical engineering or speed claim is made.

## Validation and limits

Project suite: **47 tests** — 13 active persistent-world tests, five audio-tail lifecycle tests and the 29 existing/explicitly archived component/production tests. Fresh browser gates cover six near-end audio trials, 3181 spatial poses, 240 native raster samples, 48 pixel-deterministic seeks, desktop/mobile controls, quality switching, HUD alignment, context loss, narration/SFX decode and full playback.

This is not full all-frame pixel/encoded-video QA, full rigid-body carrier/elbow collision simulation, word-level alignment or human aesthetic/listening approval. Closed architecture and elbows can naturally occlude subjects. Detected software GPUs retain a lighter 270×480 playing picture, with 540×960 paused/captured views; native 30-fps or hardware-GPU presentation is not certified.

Final fresh evidence belongs to `deliveries/pneumatic-mail/expanded-city-revision-07-status.json`. R06 sources/reports/overview and notes have separate revision-06 rollback copies.

**Live preview only. No encoded video or video-export authorization.**
