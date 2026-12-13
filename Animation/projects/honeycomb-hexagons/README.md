# Why Are Honeycombs Made of Perfect Hexagons? 🐝 (YouTube Short)

Vertical 9:16, 24 fps, **87.29 s**. The voice is voice-28 at its original speed, and it is the clock: picture is authored on narration time, with no time map.
On-screen title: "Why Are Honeycombs Hexagons?" Thumbnail: "BEES ARE ENGINEERS?!" (`delivery/thumbnail.jpg`).

**One continuous world.** The film takes place in one summer meadow with one oak branch, the giant comb hanging from it, and a wax boardwalk under the comb. Along the boardwalk are six stations: architect, shape trials, compare board, wax meter, wax lab, and the drafting desk. The camera travels between them in one take (establish → enter → reveal, fast transfer → settle). It ends at golden hour, when the comb cells lift into the Mr. Syn logo.

| Chapter | Seconds | Picture |
|---|---|---|
| hook | 0.45–10.3 | Title over the comb, then Archie the architect bee (glasses + magnifier) studies the cells; a graduation cap POPs onto his head on "school" |
| mystery | 10.3–20.9 | Circles leave gaps, squares and triangles misfit, hexagons click in; the calculator is shoved off the boardwalk |
| reveal | 20.9–40.7 | RED = WASTED GAPS board morphs to hexagons, puzzle pieces snap into the comb, a WAX-SAVING METER compares shapes, a worker eats honey to make wax (energy meter), the pantry fills |
| twist | 40.7–60.1 | "But wait", the ruler bee gets a NOPE; macro on the growing edge: round soft cells, a heat meter, shared walls settle into hexagons; NATURE AT WORK |
| payoff | 60.1–74.7 | Pull back to the giant comb, Archie poses, tiny rooms (napper), the efficient structure, a teamwork swarm, DEBT FREE student-loan statement |
| ending | 74.7–87.3 | Golden-hour wide; 19 comb cells fly off into a honeycomb cluster, which then transforms: the cells spin out into a honeycomb ring and the **Mr. Syn channel logo** (`assets/mr-syn-logo.png`, the user's badge) coin-flips in at the centre. Archie perches on top, with STAY CURIOUS below |

## Pipeline (from `Animation/`)
```
.venv/bin/python projects/honeycomb-hexagons/tools/prepare_audio.py        # takes -> narration.json, voiceover (-16 LUFS), captions
node projects/honeycomb-hexagons/tools/sfx-cues.mjs                        # picture-locked SFX times (same functions as the world)
.venv/bin/python projects/honeycomb-hexagons/tools/add_sfx.py              # procedural SFX -> audio/sfx.flac, delivery/mix.flac
node projects/honeycomb-hexagons/tools/audit.mjs                           # camera audit (2095 poses)
node --test projects/honeycomb-hexagons/tests/production.test.mjs          # pure checks
CHROMIUM_PATH=... node projects/honeycomb-hexagons/tests/browser.mjs       # live page, budget, golden hour, render gate
TIMES="9.5 55.8" node projects/honeycomb-hexagons/tools/qa-frames.mjs      # QA stills -> tools/sheet.py contact sheet
node projects/honeycomb-hexagons/tools/render.mjs --width 1440             # BLOCKED until render-policy.json is authorized
.venv/bin/python projects/honeycomb-hexagons/tools/finish.py --width 1440  # mux + validate
```

**Sound.** The voice sits at −16 LUFS. Every effect is at least 16 dB under the voice (see `audio/sfx.json`), and the effect bus is about −32 dB relative to speech.
- **Beds:** soft colony buzz, teamwork swarm, meadow air, pencil scribble.
- **One-shots:** cap POP, disc tocks, misfit clacks and boing, hexagon clicks and sparkle, puzzle snaps, meter ticks and ding, NOPE stamp and buzzer, wax squishes, the dramatic reveal riser and shimmer at the wax transformation, DEBT FREE stamp, logo tile clicks, ring swirl, logo coin-flip whoosh, brand chime.

**Science scope.** This is a stylised explainer. It follows the current view that bees build roughly round cells and that warm, soft wax and the bees' work settle the shared walls into hexagons. The meters are illustrative, not measurements.
