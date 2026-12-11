# Decisions for v2 (locked unless you overrule)

Short, because these are the four places where the brief had two readings.
Everything else is unambiguous and is being built as asked.

## D1 — "original speed" ⇒ VO length is 14:45, so where do 18 minutes come from?

The narration at original speed is **885.3 s = 14 m 45.3 s** (verified: last word ends at
885.278 s). An 18-minute film therefore needs **≈ 6 minutes that are not narration**.

Chosen: **hold the VO at 100 % speed and add intentional film time**, not slow the voice.
Three mechanisms, all inside the existing timeline (no re-timing of speech):

1. **Breathing space between chapters (≈ 95 s).** Each of the 12 chapters opens and closes on
   a beat of picture with music only — establishing shots, machine reveals, settlement.
   This is where the guide's "major cinematic reveals" live.
2. **Cold open and coda (≈ 60 s).** 20 s of silent opening montage before the first word
   ("Imagine holding a computer in your hand") and 40 s of coda after "still only getting
   started" — the last shot resolves from the AI world back to a hand holding beads.
3. **Machine demonstrations (≈ 150 s).** Where the narration explains a mechanism (Antikythera
   gear train, Pascaline carry, Jacquard loom, Difference Engine, ENIAC plugboard, transistor
   switching, neural-net training), the shot holds past the sentence so the action completes.

Total ≈ 14:45 + 5:00 ≈ **19:45**, cut to **18:30–19:00** by trimming breath between dense
chapters. Final duration is fixed after the shot list is timed, and reported before render.

If you would rather have *exactly* 18:00 with the voice occupying 82 % of it, say so and I
will remove coda material rather than lengthen shots.

## D2 — "vertical video (16:9)"

The last turn asked; this turn says "full video (18min+)" and does not repeat the format.
**16:9 landscape at 2560×1440** stands. If you meant 9:16 (1440×2560), say it and I will
re-frame every shot — that is a shot-list change, not an export flag, and must happen
before the audit.

## D3 — the untouched base

The imported v1 source is `source-render/` (read-only reference for the new engine). The
film itself now lives in `src/film/` with the same module boundaries, so the v1 zip remains
a reproducible fallback.

## D4 — render gate

`FILM.renderArmed = false` stays until you say "render". Export runs
`tools/render.mjs --frames` (resumable 2K PNG sequence) then ffmpeg; it never starts on its own.

## D3 · Preview sound is synthesised live, not rendered offline

**Decision.** The preview player wires the score and sound design directly into
the `AudioContext` that plays the narration (`src/film/mix.ts`), building nodes
from the playhead outward ~40 s ahead in 3.5 ms slices. The offline
`renderScore()`/`mixdown()` path stays for the export.

**Why.** `prepareAudio()` rendered `OfflineAudioContext(2, 1026·44100)` — 90 M
samples, ~360 MB, ~5 000 nodes, seconds of blocking main-thread work — before
the first frame, to produce a stem the preview could not fully use (seeking
restarted one buffer). Live synthesis gives the same voices and cue tables with
no pre-render, a seek that costs the same as arriving there, and per-bus
control (VO / score / SFX) that the offline mix could not offer at all.

**Cost.** The cue sheet is 3 879 cues; the densest 40 s window is 215 cues
(~390 live nodes at worst, measured with a stubbed AudioContext in
`tools/graphtest.ts`). The graph is skipped entirely when the score bus is
muted.

**Verification.** There is no browser runtime in this sandbox, so three Node
harnesses stand in for "open it and watch": `npm run test:mix` (cue sheet size,
window density, duck envelope), `npm run test:graph` (drives `ScoreGraph`
against a stub `AudioContext` across the whole film, checking every scheduled
time is finite, inside the film, and killed on pause) and `npm run test:dom`
(runs `src/player.ts` itself against a stubbed DOM/WebGL — boot, the
decode-then-play handoff, pause mid-flight, seek-while-playing, score mute).
They prove the paths run; they cannot judge pixels or sound.

**Determinism.** The old `burst()`/`click()` called `Math.random()`, so the
"exactly what was auditioned" promise did not hold. Noise variance now comes
from cue time; the cue sheet is deterministic and auditable (`npm run
test:mix`).

**Ducking.** `setTargetAtTime` calls were interleaved with the VO phrase loop
and the chapter swells, so later events silently won. `buildDuckEvents()`
resolves the ducker to one ordered event list, reproducing that behaviour on
purpose rather than by accident.

## D4 · Worlds build on first use, not at boot

All 14 worlds used to be constructed before frame zero; the first 40 s of the
film only visits five. `registry.ts` now builds a world the first frame that
needs it and keeps it (the engine reads `worlds` through a lookup proxy). The
HUD reports the slowest build so the one-off hitch on a cut is attributable
rather than mysterious.

## D5 · The player and the shot board build separately

`index.html` (player) and `lab.html` (shot board) used to share one Rollup
graph, which put a 990 kB `modulepreload` for the shot board into the player's
first load. They are now two builds (`npm run build`, `npm run build:lab`);
they share nothing at runtime, and the player page loads one 999 kB module
(three.js, the worlds, the engine, the player) instead of two. The film's
narration MP3 is 20 MB at 192 kbps mono — audio arrives on demand with the
first play, not with page load.
