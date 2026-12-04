# Revision02 — fix narration synchronization, add scenes, reduce text

## User correction

Fix captions and visuals against narration, increase scene count/pace, and remove
unwanted video-frame text except captions and essential information. The prior
voice21 narration must remain complete and native-speed. Live preview only.

## Timing correction

The previous revision estimated boundaries from speech weights and nearby
silences. Revision02 aligns the exact supplied transcript to the original WAVs
with a local acoustic model (PocketSphinx5.1.1,100Hz). It records346 display word
spans and maps number expansions/part-owner back to the original display text.
All words match the forced transcript; no audio is trimmed or regenerated.
Sentence-start corrections reach1.1825s. Each of136 captions uses2–3words;
the active word uses its own acoustic timestamp. Captions clear over long
pauses rather than lingering into the next sentence.

Full provenance and old/new sentence boundaries: `ALIGNMENT02.json`.
This is model-based forced alignment, not a claim of perfect phonetic precision
or exhaustive manual listening.

## Visual correction

113 word-triggered shots (previously76);21 scene families (previously11).
96 primary word/scene anchors, average shot1.164s. Dedicated inserts distinguish
crews→supplies→weapons→travel, investors→subscription→ownership, and military
force→territorial control→exploitation. Original macro/micro views remain as
supporting detail, but whole-sentence automatic evenly spaced cuts are removed.

Ten new sets: crew deck, cargo hoist/storage, cannon carriage, voyage calendar/
clock, subscription desk with writing action, pooled capital, small-stake ship
model, sale/ledger transfer, coerced labour yard and returning cargo quay.

No sale of a physical bearer certificate is shown. The share-sale insert uses
payment motion and two changing ledger balances. Maps retain orientation and
historical qualifiers remain in the review-page notes.

## Text cleanup

Removed from the film canvas: title branding, shot counter, persistent narrative
slogans, progress bar, corner credits, floating nonessential scene labels and
long routine qualifications. Kept: clean captions without boxes, transient
historical cues, spice names and map names. Production/review controls outside
the canvas are not burned into the film.

## Export status

Render policy revision2, approvedRevisionnull. Full/range/review encodes remain
blocked, including `--approved`. New live preview uses a fresh port5011 and
buildvoc-r02 to avoid displaying a stale first-revision iframe. Previous project
preview is stopped. The carrier film and locked engine are unchanged.
