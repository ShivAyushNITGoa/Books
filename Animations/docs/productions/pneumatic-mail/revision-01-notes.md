# Historical revision 01 — flat 2D preview

**New vertical live preview** · 540 × 960 · 9:16 · 30 fps

[Open narrated preview](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/) · [48-shot direction board](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/direction.html)

## Script and voice choice

Uses the **second revised script** supplied by the user, beginning “Imagine dropping a letter into a pipe…” and ending “And a very determined letter.” All **34 paragraphs** are preserved exactly. The title, markdown emphasis and six bracketed performance cues are not spoken. The earlier first draft is superseded, not combined with this script.

The user requested a different playful male voice repeatedly, then **selected voice-09 in audition battle 09**. Battles 04–08 were skipped and automatically assigned; those assignments are not recorded as choices. The three earlier voice-03 takes are retained separately and are **not active**.

Three fresh voice-09 clips were generated, decoded and assembled at their native **44.1 kHz mono PCM** with 0.42-second original-rate joins. One pitch-preserving **atempo=1.10** pass from that original assembly produced the current 48 kHz stereo master and MP3. No alternative Rubber Band processing, repeated speed-up, EQ, denoise, normalization or compression was added. Loudness was measured, not normalized. Playback speed remains 1×. Active VO duration **106.033125 seconds**; timeline **3,181 frames / 106.0333 seconds**. No speech model was downloaded.

## Visual direction

**48 exact-text story beats** across the entire script, each tied to implemented geometric actions:

- Envelope → open carrier → sealed carrier → air-powered pipe launch.
- Street-level versus underground cutaways, destination receiving basket, worker and terminal.
- Separate London / Paris / New York architectural vignettes, not a transatlantic pipe.
- Physical carrier section, pressure-difference arrows, piston/flywheel/reservoir schematic.
- Growing city, crawling carts, urgent letter and engineer’s graph-paper route.
- Paris local network with physical station nodes and a visibly schematic Seine ribbon.
- Arrival → opening → human pigeonhole sorting → new carrier → onward connection.
- Modern Wi-Fi/screen comparison, stalled carrier, service hatch, flange and tool repair.
- Calendar decades, van, sorted trays, telephone/fax alternatives, staged local network closure.
- Modern unbranded phone tap, historical comparison, pipes + air + final delivered letter.

Paper, navy, teal, brass and rust palette; portrait-safe fixed typography. Camera uses **35 absolute-frame tracks / 13 connected same-plate joins**, with monotone log-zoom and no per-shot zoom restarts. Plate changes retain motivated cuts. Beat estimates include an action/reading floor where possible; shortest shot **28 frames / 0.933 seconds**. This is cinematic planar reconstruction, not live footage, a surveyed network map or an engineering simulation.

## Sound and review boundary

**Seven original procedural assets / 28 scene-linked events**: paper, air whoosh, latch, blower, period street/carts, service tool and phone tap. Default SFX level 0.65; narration gain 1. No music or claimed historical recordings. Separate enable/level controls and master mute follow the narration clock. No autoplay.

Quiet intervals are measured amplitude only. Text associations are **editorial estimates** fitted inside known generated clip boundaries, not ASR, measured word alignment or listening approval. The supplied script was sent exactly to speech generation; no transcript-based accuracy claim is made.

See `research.json` for source notes, qualifications and copyright boundaries; `direction-plan.json` for all actions/cameras; project `timing-provenance.json` for inferred timing and actual amplitude intervals. Current technical results: `deliveries/pneumatic-mail/live-preview-status.json`.

**No encoded video has been rendered.** Review this new voice and visual treatment first. Authorization for the earlier Great Smog export does not authorize this project’s export. No human approval or perceptual voice-quality acceptance is fabricated.

## Completed technical validation

- **9 project tests passed**, including all **3,181 native frames**, all 48 exact-text beat bindings, selected new-voice hashes, deterministic seeking and continuous camera joins.
- Actual browser inspection: **3,181 frames / zero warnings / zero failures**, **144 runtime captures**, **48 deterministic pixel-seek checks**.
- Narration decoded correctly; all **48 shot seeks**, play/pause/restart, rate guard, 48 direction-board images, mobile layout and SFX controls passed. No external requests or browser errors in the player check.
- Full **106.261-second wall-clock playback** reached normal end, visited **48 shots and 28 effect windows**, with zero sampled audio-clock-to-frame mapping error. This is not a listening-quality certification.
- Diagnostic default mix peak **0.601413**, zero clipped samples. No mix file or encoded video was produced.
- Full toolkit **`npm run check` passed** (Node/Python tests, immutable sources, curated assets and research-ledger checks). Project tests above run separately from root tests.

Active binding: `93d45199127d718dbc6c2a691d58467f603987d12c0b81b96b38494e416e2742`.
