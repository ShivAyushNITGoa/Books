# The fog that killed 12,000 people

## Current scope

New landscape **1280 × 720, 16:9, 30 fps** cinematic 2D live review. Fifty directed shots cover the entire supplied 65-paragraph narration. The prior Lake Karachay export is a separate completed artifact; authorization to render it is not treated as authorization to encode this new project.

Project: `Animations/projects/great-smog-1952/`  
Voice delivery: `Animations/deliveries/great-smog-1952/`  
Live review: **https://3340-ioqi76dt2s4hvxhrk0z1b.e2b.app/**  
Full shot board: **https://3340-ioqi76dt2s4hvxhrk0z1b.e2b.app/direction.html**

## Narration and timing

- Same previously selected synthetic male `voice-03`.
- Five generated clips contain every supplied narration paragraph exactly. The title is visual, and bracketed performance cues are stored separately and never sent to speech generation.
- Original clips are immutable. The original assembly has 0.42-second inter-clip gaps, then **one pitch-preserving `atempo=1.10` pass from that original**. No compound retiming or second speed-up in the player.
- Active master: 246.6814166667 seconds, 48 kHz stereo PCM; MP3 at 192 kbps.
- Timeline: 7,401 frames, 246.7 seconds at 30 fps. The final visual frame covers the final narration samples.
- 112 measured quiet intervals inform ordered, character-weighted paragraph/pause associations within known generated-clip boundaries. These are **editorial estimates**, not recognized words, ASR, measured word alignment or human listening approval.
- No model acquisition, audio upload elsewhere or narration regeneration was used.

## Visual direction

A muted slate/olive city with warm brass lamps and restrained brick red replaces the prior project's vertical composition. This is native widescreen layout, not a crop of a portrait film.

1. **Opening city and danger (01–06):** river reflections, railings, lamps, period-inspired buildings, clock tower, empty streets and a macro particle insert. No bodies or magical fog creature.
2. **Rewind and sources (07–13):** December 5 reset, frosted sash window, coal scuttle, iron grate, flame/ember movement, two-stack industrial silhouette, chimney pots, slate courses and a schematic pressure field.
3. **Atmospheric trap (14–20):** an open-mixing comparison followed by warm-over-cold inversion sections; smoke spreads below the layer. Enlarged droplets explicitly change the scale. Atmospheric layers are explanatory colors, not visible walls or exact measured heights.
4. **Disrupted daily life (21–28):** period-style stationary double-decker and cars, low-visibility pedestrians, doorway/window pathways, furnished interior, branching lung diagram. No post-1952 Routemaster, victim reenactment, clinical diagnosis or simulated medical trace.
5. **Chemistry and health (29–35):** schematic soot/gases, moisture **and oxidation**, a breathing pathway, iron hospital beds and a non-graphic cattle hall. No false balanced reaction of SO2 + water alone to sulphuric acid, nor fabricated distress sound.
6. **Clearing and mortality (36–42):** wind-driven clearing on December 9, quiet aftermath, an initial estimate of around 4,000, then a later estimate of around 12,000, **including subsequent effects**. No invented daily mortality series or instant five-day counter to 12,000.
7. **Policy and reflection (43–50):** 1956 Clean Air Act summary, smoke control and gradual cleaner-fuel transition, then ordinary chimneys and a final city pullback. No claim the Act instantly eliminated all air pollution.

All buildings, people and diagrams are original code-authored illustrative geometry, not archive footage, a surveyed historical street reconstruction, microscopic evidence or fabricated original documents. The film stays below the native 500-shape budget; current maximum is 290.

### Camera continuity

Every composition is evaluated from an absolute source-frame track. C1 shape-preserving Hermite interpolation in pan and **log magnification** avoids repeated ease-to-zero at intermediate keys. Twenty connected same-plate boundaries share the exact same track and keep their absolute atmospheric phase; shot changes never restart the camera there. The other 29 transitions are intentional editorial cuts between different compositions, not a claimed seamless single take. Foreground lamps, railings and rooflines use stronger camera parallax than distant skyline layers.

## Sound design

Seven original locally synthesized assets support 25 restrained events: river air, coal fire, industrial hum, footsteps, period traffic texture, gusts and paper. Each event is anchored to a shot and explicitly bounded to a final relevant shot. Eight-millisecond attack and eighteen-millisecond terminal release match the prior review workflow. The HTML narration element remains the authoritative clock, SFX resume only after a gesture and stop/resync on pause, seek, restart and buffering. Sound effects have a separate toggle/level, with master volume/mute affecting both. No music or historical audio is added.

Default-level PCM diagnostic: sample peak 0.5967886908, effects-only peak 0.0168544632, no clipped samples. This is not true-peak certification, loudness mastering or human sound-design acceptance.

## Evidence and operation

- `scene.test.mjs`: exact script, complete timeline, every native frame, seek determinism, 20 camera joins/non-pulsing velocity, local SFX hashes and active source binding.
- `check-scenes.mjs`: all 7,401 actual browser frames, 150 start/middle/end captures, 50 midpoint geometry/pixel repeat-seeks.
- `check-preview.mjs`: actual MP3 decode, audio-clock play/pause/restart, every shot seek, fixed player rate, mobile layout and 50-card/image board.
- `check-sfx-preview.mjs`: actual decoded effects output, VO-only toggle, independent zero level, master mute and source cleanup.
- `check-playthrough.mjs`: real-time complete narration playback; per-shot and per-SFX-window coverage, audio-clock/Canvas mapping and clean end. Its result is recorded separately in `review/playthrough-check.json`; it is not human listening approval.
- Current report: `Animations/deliveries/great-smog-1952/live-preview-status.json`.
- Research rationale and rights: project `research.json`; no archive media were copied.

Source binding is checked before ordinary player startup. Capture mode uses the same scene and camera renderer without autoplaying or loading narration/SFX. Historical voice generation scripts refuse overwrite. Refresh `prepare-review.py` after changing hashed runtime sources; do not rerun `prepare-voice.py` to update scene timing.

No new encoded export, production approval or measured-word timing file has been created. Review the live version before separately authorizing its export.
