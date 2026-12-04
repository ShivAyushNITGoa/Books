# Pieces of an Empire — VOC, revision04

A new standalone portrait film for **The World's First Major Publicly Traded
Company**. Previous films and the locked engine are unchanged.

## Current deliverable

**Live preview only. No video encoded.** `render-policy.json` blocks all video
export modes until the user explicitly requests rendering. Diagnostic stills
are allowed for actual picture inspection. Future target: native1440×2560/24fps.

- Full supplied narration:33 sentence/paragraph cues, no omitted script words.
- Selected **voice21**, native1.0×. The original request was voice19, but the old
  generation identity was unavailable. After rejecting the first replacement
  audition, the user selected voice21 in the next audition. Do not describe
  this as an exact reuse of voice19. Four original new WAV takes are retained.
- Measured duration131.540083s, including .22s joins and a .5s final tail.
- **110 visual beats in 73 continuous scene runs**, 21 independently staged scene families.
-136 captions, each2–3words, ivory/cyan/gold text with dark glyph outlines.
  **No caption background rectangles.** No extra caption underline was added.
- No speed-up, missing script sections, substitute narration or music.

## Dense narrative construction

| Story | Visual actions / environments |
|---|---|
| Modern ownership hook | Dimensional trading screen, generic schematic chart, investor, coin stacks; no real ticker, return promise or investment recommendation |
| Seventeenth-century reveal | Integral planked hull, raised stern, cannon ports, three rigged masts, curved cloth sails, ropes, bowsprit, flag; Amsterdam gabled waterfront, quays and cargo |
| Expensive ships | Dry support cradles, dockyard hoists, barrels, cargo crates and crew; cutaways to provisions and route map |
| Uncertain voyages | Separate storm ocean, moving rain, dark cloud bank, pitching vessel; loss insert rather than guaranteed return |
| Funding together | Merchant room, capital ledger, quill, inkwell, money moving toward subscription records; schematic many-owner company diagram |
| Tradable ownership | Amsterdam trading crowd, merchant exchange, payment motion and **stationary transfer request beside the ledger**, not a moving bearer share certificate |
| Trade network | Natural Earth land geometry and illustrative route around the Cape toward Banda, tiny moving ship, orientation-preserving overview |
| Spices | Modelled peppercorns, nutmeg, clove stems and crowns, balance scales, storage barrels/crates; no exaggerated prices or invented returns |
| Colonial power | Separate tropical fort/guarded cargo yard, cannon, soldiers, labourers and controlled access. Non-graphic but not a triumphalist empire montage |
| Historical legacy | Reconstructed1606-style payment receipt beside the company register, then modern screen; no assertion that VOC created every stock-market feature |

Every shot has an independently selected eye/aim preset with a small forward
push/lateral track, then a readable settle. Cuts follow narration clauses and
supporting detail beats. No arbitrary continuous orbit. Actor feet, table legs,
cradles and cargo are grounded; heads are rounded pale/brown volumes with
surface eyes, compact coat torsos and tubular limbs. Colonial characters are
illustrative people, not identified historical individuals or demographic data.

## Historical accuracy decisions and sources

1. **Lodewijk Petram, University of Amsterdam, 2011, chapter1**, *The world's
   first stock exchange*. Consulted for1602 subscription, six chambers,
   Amsterdam trading and share transfers recorded by the company bookkeeper.
   It distinguishes account balances from negotiable bearer certificates and
   notes that share denominations were not standardized.
   https://pure.uva.nl/ws/files/1427403/85967_06.pdf
2. **Westfries Museum, PALA — Nutmeg Tales of Banda**, Tristan Mostert with
   Wim Manuhutu, “1621: violence and depopulation on and around Banda”. Consulted
   for the relationship between commerce, monopoly, forts, military coercion
   and exploitation. The film uses no casualty figures, reenacted executions
   or claims that the illustrative fort is a measured reconstruction.
   https://pala.westfriesmuseum.nl/1621-2/1621-article/?lang=en
3. **Guinness World Records, oldest share certificate.** Search excerpt notes
   that the1606 document records a final payment and is really a quittance.
   The accessible fetched page was mostly cookie text, so it was not treated
   as a fully reviewed archival source. This is why the film explicitly calls
   its paper prop a reconstructed payment receipt, not a bearer share.
   https://www.guinnessworldrecords.com/world-records/oldest-share-certificate
4. **Natural Earth, 1:110m land**, public-domain cartographic data. Retrieved
   through the public GitHub repository; rounded to three decimal places for
   the local `assets/land.json`. No modern political boundaries are shown.
   https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson
   https://www.naturalearthdata.com/about/terms-of-use/

“First” is qualified onscreen and on the review page: among the earliest major
transferable-share companies. Earlier joint-stock enterprises existed. The
ownership-block visualization is explicitly schematic—not equal nominal share
denominations, a literal1602 issue design or a measured number of investors.
The route is time-compressed and schematic, not a single recorded voyage.
The generic VOC vessel is not represented as the named Pieter and Paul.

The three user-supplied image-reference titles informed the requested subject
matter (ship, receipt and Amsterdam market). Their image URLs were not fetched
or reproduced. No claim of having inspected those particular reference images,
copied painting rights or museum-image licenses is made. Ships, props,
characters, buildings and documents are original procedural illustrations.

## Audio and timing limits

WAV hashes and measured durations are in `narration.json`. Original speech is
not shortened or tempo-processed; loudness normalization adjusts level only.
Revision02 uses transcript-constrained **PocketSphinx5.1.1 acoustic word alignment**
on each original16kHz analysis copy, at100Hz time resolution. It normalizes
1600s→sixteen hundreds,1602→sixteen oh two,400→four hundred and part-owner→part
owner for alignment, while preserving the original display words. The VOC
pronunciation is explicitly provided.346 display words map to the complete
aligned word sequence. No WAV/master/MP3 bytes were changed.

All33 phrase boundaries now come from actual aligned word spans.136 captions
contain2–3 original display words; they start at the first word onset and end
at the last word plus at most90ms, never across the next word. Active highlights
use individual word start/end timestamps instead of dividing cue time evenly.
This corrects sentence-start shifts of up to1.1825s in the prior proportional
estimates. `ALIGNMENT02.json` records the per-sentence changes and provenance.

Acoustic forced alignment remains model-based: it does not guarantee perfect
phonetic boundaries, and decoder scores are not treated as timing certainty.
This is not a claim of exhaustive manual listening or new user approval.


## Reproduction

From repository root with installed Animation dependencies and Chromium:

```sh
Animation/.venv/bin/python Animation/projects/voc-shares/tools/prepare-audio.py
python3 Animation/projects/voc-shares/tools/storyboard.py
PORT=5013 node Animation/projects/voc-shares/tools/preview.mjs
PREVIEW_URL=http://127.0.0.1:5013 LD_LIBRARY_PATH=/tmp/lib node Animation/projects/voc-shares/tests/film.mjs
```

`CHROMIUM_PATH` may override `/tmp/chromium`. Python needs `imageio-ffmpeg` and `pocketsphinx==5.1.1`.
Shared JS dependencies are restored with `npm ci --ignore-scripts --prefix Animation`.
`tools/render.mjs --approved` intentionally fails while approval is null;
`--approved` is not permission to override the user's preview-first policy.
A future final MP4 must be verified and retained durably under `delivery/` or
an explicitly chosen permanent asset store, not only ignored `output/`.

## Review limits

`tests/film.mjs` checks all3157 planned frame poses, every shot's actual pixels,
caption word conservation/counts, audio hashes, coverage, deterministic seeks,
native-speed audio-clock playback, chapter buttons,390px layout and a native2K
still. These are source checks, not final encoded-file proof, exhaustive artistic
inspection or user approval. Actual selected scene stills are inspected in
addition to the numerical report; detailed ignored QA lives in
`Animation/output/voc-shares/review04/`.

## Revision02 — timing, fast pace and clean frame

-113 shots,96 primary spoken-word anchors,21 scene sets. Faster edits average
1.164s, with readable longer holds for loss and colonial coercion. Supporting
cuts also snap to word onsets, not equal subdivisions of a sentence.
-10 new separate insert sets: crew deck, provisions/loading, cannon, voyage
calendar/clock, subscription desk, pooled investors, small-stake diagram,
recorded share sale, coerced labour and returning cargo. These are new scenery
and actions, not just more zooms on the original wide views.
-Removed persistent film branding, shot number, top slogans, corner labels,
progress line, routine disclaimers and most floating scene text from the
**film canvas**. Historical/illustration caveats remain on this review page.
-Only captions, brief essential cues (VOC/1602/Amsterdam/400+years/uncertain
profits), map names and spice identifiers remain. No caption background.
-`tests/picture.mjs` exercises every actual caption word highlight and checks
that an otherwise empty frame draws no branding, counter, footer, background
or progress graphics. `tests/film.mjs` verifies96 narration/scene anchors,
all3157 frame poses,113 actual shot probes, all caption words, unchanged audio
hashes, deterministic seeks, mobile390px and a native2K diagnostic still.

Historical revision01 sources and review results remain in `REVIEW01.json`.
Historical revision02 results are in `REVIEW02.json`. Historical revision03 results are in `REVIEW03.json`. Active results are in `REVIEW04.json`. No new video is encoded.


## Revision03 — continuity, semantic direction and frame audit

See `REVISION03.md` for the scene-by-scene change log and honest review limits.
110 visual beats now form 73 continuous scene runs: an internal beat marker is
not an extra cut. Camera positions, velocities and action progress no longer
restart at same-set boundaries. Long moves are length-capped, quintic-eased,
and framed with explicit important-prop bounds rather than blind preset crops.
The shortest complete scene run is at least .5s. Four .18s chapter dissolves
use two scene renders and one current-time caption pass; other set changes are
intentional word-onset hard cuts, not simulated travel between unrelated sets.

`tests/frame-audit.mjs` rasterizes every planned 24fps frame (3157 at 360×640),
checks pixel variation, complete focus bounds, same-run camera/action continuity,
and cargo hoist attachments, then saves entry/mid/exit stills for every beat.
`tools/frame-atlases.py` builds all-frame thumbnail sheets. These are ignored
stills, not a video encode. All-frame thumbnails were inspected, plus selected
540×960 details and a native1440×2560 still. Tiny thumbnails cannot establish
full-resolution visual correctness or replace user artistic approval.

```sh
PREVIEW_URL=http://127.0.0.1:5013 LD_LIBRARY_PATH=/tmp/lib node Animation/projects/voc-shares/tests/frame-audit.mjs
Animation/.venv/bin/python Animation/projects/voc-shares/tools/frame-atlases.py
node Animation/projects/voc-shares/tests/picture.mjs
```


## Revision04 — expanded narration-specific environments

All21 world families now have actual additional architecture, grounded props,
workplace context, foreground/midground/background layers and restrained soft
shadows. New project-local `world/environment.js` batches static decoration
separately from deterministic moving layers. No new text clutter or caption
backgrounds. R03 cameras, edit pace, all93 word-onset scene anchors and the
byte-identical complete original audio remain intact.

See `REVISION04.md` for the full21-set design log and review limits;
`ENVIRONMENTS04.json` records each environment's narrative purpose, design,
measured geometry budgets and the narration phrases in which it appears.
The buildings/sets are schematic period illustrations, not surveyed historical
sites. Ownership/stake/pool remain explicit teaching models, not literal share
denominations or bearer certificates.

```sh
PORT=5013 node Animation/projects/voc-shares/tools/preview.mjs
PREVIEW_URL=http://127.0.0.1:5013 LD_LIBRARY_PATH=/tmp/lib node Animation/projects/voc-shares/tests/environment.mjs
```

The preview visibly identifies **LIVE R04**. All earlier review JSON files are
historical; `REVIEW04.json` is the current summary.

## Revision05 — visual stability repairs and the authorized native 2K master

The user requested deep visual analysis, glitch/flicker repairs and a complete
monitored 2K render. `render-policy.json` records that authorization for
revision05. Repairs:68 coins flattened into separated stacks, payment tokens
raised off the book, duplicate tile removed,24-cell calendar teleports replaced
by a continuous serpentine path, clock hand re-pivoted at the clock centre,
rain rebuilt as180 independently wrapped streaks, quill orientation preserved,
camera near/far tightened to.3/220 and shadow maps raised to1024.
`REVISION05.md` details each repair; `tests/stability.mjs` enforces them.

`tools/render.mjs` captured the picture natively at1440×2560/24fps (no
intermediate scale), saved120-frame resumable checkpoints, concatenated without
re-encoding and muxed the original selected narration (voice21, native speed)
once. The complete3157-frame master is
`delivery/pieces-of-an-empire-2k.mp4`
(SHA256 `59c89b0c64ec75724c1405e3a10a343d81b989973e5db782749b1fd442f6fa3d`,
66MB), distributed via GitHub release like the earlier 2K masters; the git
tree keeps only small delivery metadata.

Encoded QA (`tools/verify-encoded.py`) fully decoded all3157 frames at native
resolution: exact PTS, zero blank frames, zero unexpected jumps, audio
correlation>.9999 against the master in four windows. Player QA
(`tests/player.mjs` + `tools/player.mjs`, port5015) confirmed the MP4 itself
plays in the browser at1× with zero dropped frames, working HTTP range seeks
and decoded audio. `REVIEW05.json` is the current measured summary. Automated
checks are not user artistic approval.

```sh
node Animation/projects/voc-shares/tools/player.mjs
PREVIEW_URL=http://127.0.0.1:5015 LD_LIBRARY_PATH=/tmp/lib node Animation/projects/voc-shares/tests/player.mjs
Animation/.venv/bin/python Animation/projects/voc-shares/tools/verify-encoded.py Animation/projects/voc-shares/delivery/pieces-of-an-empire-2k.mp4
```
