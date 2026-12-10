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
