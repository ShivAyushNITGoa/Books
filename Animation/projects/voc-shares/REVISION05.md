# VOC R05 — visual stability repairs and authorized native2K delivery

## Authorization and preserved content

The user explicitly requested deep visual improvement, glitch/flicker fixes,
then a complete2K render monitored until completion and the rendered video in
preview. `render-policy.json` authorizes revision05. That is permission to
render, not a claim of user artistic approval.

The complete script, selected voice21 at native1×, acoustic word alignment,
136 transparent two–three-word captions,93 primary visual word anchors,
110 visual beats,73 continuous scene runs,21 expanded environments and four
chapter dissolves are preserved. No narration replacement or speed-up.

## Concrete repairs

1. **Overlapping coin faces:**68 static coins across the modern, ledger,
   subscription and archive sets now form physically separated horizontal
   stacks. The earlier closely overlapping upright circles shared face planes,
   inviting depth fights. New tests check inter-stack clearance. Moving
   explanatory/payment tokens remain upright.
2. **Payment/ledger intersections:**the capital-register and subscription
   payment paths now clear the book surface by their full coin radius, rather
   than sinking the bottom of the token through the pages.
3. **Duplicate ownership tile:**remove the grid tile behind the extracted
   highlight and align the highlight to its slot. It no longer slides through
   a second solid tile as it separates.
4. **Calendar popping:**replace24 discrete cell teleports with smooth traversal
   of a serpentine route through the same24 cells. Row ends no longer jump
   diagonally back across the full calendar.
5. **Clock pivot:**the hand is parented to the clock-centre pivot. It no longer
   spins around its own mid-shaft.
6. **Rain reset:**180 streaks wrap independently through the22-unit rain volume
   instead of shifting the entire rain sheet three units every.3s. Both
   endpoints wrap together, so no long segment spans a wrap boundary.
7. **Quill orientation:**preserve its initial shaft orientation while applying
   small motion; raise the tip to the ledger surface instead of overwriting the
   base rod rotation and intersecting the page.
8. **Depth precision:**camera near/far planes move from.12/350 to.3/220,
   improving useful depth precision by roughly4× while retaining the tested
   subject framing.
9. **Shadows:**increase the fixed soft-shadow map from512 to1024. The light and
   shadow projection remain world-fixed, avoiding a camera-following shadow
   frustum. No frame-dependent randomness or temporal re-seeding.

## Render pipeline

`tools/render.mjs` captures the picture directly at1440×2560/24fps, including
native-size caption paint and both sides of chapter dissolves. Lossless PNG
frames go to H.264 CRF18; the original selected-voice FLAC is muxed as AAC192k at
48kHz, without speech time-stretch. There is no540px intermediate or upscale.

The process saves120-frame/five-second silent video checkpoints, then
concatenates them without re-encoding and muxes the original narration once.
Checkpoints have source fingerprints and per-frame native-picture diagnostics.
Only a matching fingerprint can be resumed. Progress reports include frame,
phase, elapsed time and estimated time remaining. A successful encode is then
fully decoded before being marked ready for encoded visual/player QA.

The .5s narration tail is retained. The131.540083s source timeline occupies
3157 output frames, or131.541667s at24fps; the sub-frame difference is padding,
not a narration retime.

## Verification and delivery

- `tests/stability.mjs`:68 coin placements and clearances, smooth calendar
  microsteps, centred clock pivot,180 rain segments, consistent depth/shadow
  settings and deterministic native2K pictures for seven affected sets.
- `tests/film.mjs`:all3157 poses,110 actual midpoint pictures,93 narration scene
  anchors, complete captions/script, audio hashes,73 deterministic run seeks,
  four dissolves, native-speed playback,390px layout and a native2K still.
- A48-frame native2K smoke range covers cargo/cannon/calendar. Its complete
  encode was decoded, and an actual encoded calendar still was inspected.
- The full render measures pixel variation on every captured native frame.
- `tools/verify-encoded.py` fully decodes every MP4 frame at native resolution,
  checks dimensions/PTS/frame count, measures thumbnail continuity, compares
  decoded audio to the original master in four separated windows and saves
  decoded stills/contact sheets for visual review.
- `tests/player.mjs` checks the actual HTML video element: metadata, ranged
  HTTP206, seek pictures, native video decoding, muxed-audio playback and mobile
  layout. The final preview uses the MP4, not WebGL with a separate audio file.
- Shared tests and immutable-engine verification remain required.

Final measured results and the durable file fingerprint belong in
`delivery/production.json` and `REVIEW05.json`. Render caches, partial files,
all-frame thumbnails and detailed logs remain under ignored
`Animation/output/voc-shares/` rather than bloating source control.

Numerical passes, thumbnails and selected larger-image review are not a manual
full-resolution inspection of every frame, complete manual audio listening,
a guarantee against every possible perceptual artifact or user artistic
approval. The historical settings remain stylized reconstructions.
