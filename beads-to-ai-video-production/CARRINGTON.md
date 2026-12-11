# Carrington direction — deep analysis and what we adopted

Reference: `Animation/projects/carrington-event/` in this repository (283.04 s,
2560×1440, 24 fps, 17 stages, 114 individually authored camera keys, one
continuous camera route, five VO takes, 122 procedural Foley cues, no music).
Sources read: its `DIRECTION.md`, `direction/{camera,shots,timeline}.js`,
`direction/stages.json`, `ui/overlay.js`, `film.js`, plus `Animation/STYLE_GUIDE.md`
and its delivery QA/review documents.

## The Carrington direction DNA

1. **Cold open on the event, premise card, then story.** The film opens on the
   solar flash and the Sun–Earth relationship (0–7 s) — the most dramatic image
   first — descends to the historical surface, and only then starts the story.
   A small factual context card sits in the corner for the first 4.2 s
   ("1859: a historical storm. Modern effects are conditional."). The editorial
   spine is hook → human impact → *what if today?* → backstory → mechanism →
   consequences → recap → **return to the opening place** (same waterfront;
   beauty and risk; Earth survives).
2. **One continuous authored camera journey.** All 114 keys form a single
   Hermite route across every stage — there are no cuts at all. Tangents are
   clamped to *both* neighbouring segment speeds so fast transfers never drag
   slow inserts across the frame. Large scale changes are re-parameterised by
   a logarithmic "optical" clock (`opticalParameter`: eye *and* attention share
   it), so a Sun–Earth transfer spends its time near the subject instead of
   crossing the last kilometre in one frame. Transfers climb up over terrain,
   then descend to work ("climb and arrival beats"). The camera **never stops**:
   the audit rejects any frame slower than 0.035 u/s. Routes are motivated —
   follow the long wires, arrive at Portland, insert on the instrument — never
   periodic orbits, sine drifts or reused pendulum patterns, and never fades.
3. **Quiet graphics, nothing between viewer and picture.** A chapter title
   appears only on arrival: title alone (no ordinal, no kicker), warm cream,
   top-left, gone in 3.1 s. Captions are clean sentence phrases in a dark
   rounded box (cream text, centred, ≤79% of frame width). A constant subtle
   vignette. Explicitly *no* timeline, ordinal, navigation map, persistent
   footer, scale readout or HUD over the action.
4. **Narration-first sound.** Quiet procedural Foley (telegraph keys, sparks,
   paper, harbour, traffic, transformer hum), chapter-relative, sidechain-ducked
   beneath speech. No music at all; chapter arrivals are punctuated, not scored.
5. **Deterministic and honestly reviewed.** Authored keys, per-frame camera
   audits (speed/clearance/finiteness), deterministic seeks, and written limits
   (compressed geography, schematic physics) shipped with the film.

## What we adopted in Beads to AI (this pass)

| Carrington element | Our adaptation |
|---|---|
| Premise card, first seconds | Corner context card 0.4–5.0 s over the phone opening: "FROM BEADS TO AI / Five thousand years of computing — from counting beads to generative AI." The old mid-film full-screen title card (29–32 s) and the old C1 chyron are removed — the corridor now flies clean. |
| Arrival-only chapter titles | *Removed again at the user's request:* the film now carries no chapter titles at all — chapters are announced by narration, lower-thirds and place cards only. (The system was built, verified in frames, then taken out; the opening premise card was subsequently removed too, as were the UI chapter labels — the film now carries no title cards at all.) |
| Phrase captions | *Superseded by the user (same day):* karaoke restored — cream words with the spoken word in amber `#ffd27a`, no background box (soft shadow only), still wrapped within 79% width as sentence chunks (≤12 words). |
| No HUD over the action | *Superseded by the user (same day):* the keyword cards, abacus value HUD, place chips, question card and numeral swirl were restored verbatim; in-world labels and dated lower-thirds stay. Only the chapter titles were then removed entirely (below). |
| Vignette | Carrington's radial `rgba(3,12,24,0→.32)` vignette every frame. |
| Camera never stops | `drift`/`hold` rigs now travel (0.10 rad azimuth sweep, gentle closing) instead of near-stillness; macros keep their push. |
| Optical (log) clock | Ported `opticalParameter` into the engine: shots whose camera-to-subject distance changes by ≥2.2× are re-timed logarithmically. Ease through cuts is blended 65% smootherstep + 35% linear so the camera is still travelling at cut points (cut on motion) instead of settling to a stop at every phrase. |
| Climb-and-arrive grammar | The first narration shot of every chapter (POI radius ≥ 1.2, non-macro) is re-rigged as a `fall` — a descending arrival into the new place. Hard cuts replace the automatic 0.38 s world-change fades (Carrington never fades; transitions ride on motion). |
| Narration-front audio | Music duck under speech deepened 0.30 → 0.22; chapter arrivals re-punctuated with the score's quiet kick/burst/tone (previously keyed to the deleted title gaps); per-world Foley bus unchanged. |

## What we deliberately did not copy (and why)

- **A single continuous take.** Carrington's stages share one spherical-Earth
  geography built for travelling; our eleven worlds are separate scenes and the
  (locked, original-speed) narration runs 3.5× longer. Rebuilding one unified
  world is a new production, not a direction pass. We adopted its *grammar*
  (motion floor, arrivals, optical time, cut-on-motion) inside our edited film.
- **No music.** Our era score is part of this film's identity and the user has
  never asked to remove it; we adopted Carrington's *ethic* (narration front,
  music ducked hard, punctuation at arrivals rather than swells) instead.
- **Logarithmic geography / scale annotation.** No unified map exists to
  annotate; chapter title cards carry place/date context instead.

Verification for this pass: typecheck, 316-shot timeline audit (no
gaps/overlaps), word anchors 15/15, headless frame captures at the opening,
chapter arrivals and endings with zero page errors. See `DIRECTION.md`.
