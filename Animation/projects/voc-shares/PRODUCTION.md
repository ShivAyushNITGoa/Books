# Pieces of an Empire — VOC, revision01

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
- **76 shots**, average1.731s, 11 independently staged scene families.
-128 captions, each2–3words, ivory/cyan/gold text with dark glyph outlines.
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
Sentence cues are estimated by proportional speech weights and nearby measured
silence boundaries. Short caption groups subdivide those cues. This is **not
forced word alignment** or a claim of exhaustive manual listening. Review the
live narration-to-action timing before artistic approval or final rendering.

## Reproduction

From repository root with installed Animation dependencies and Chromium:

```sh
Animation/.venv/bin/python Animation/projects/voc-shares/tools/prepare-audio.py
python3 Animation/projects/voc-shares/tools/storyboard.py
PORT=5010 node Animation/projects/voc-shares/tools/preview.mjs
PREVIEW_URL=http://127.0.0.1:5010 LD_LIBRARY_PATH=/tmp/lib node Animation/projects/voc-shares/tests/film.mjs
```

`CHROMIUM_PATH` may override `/tmp/chromium`. Python needs `imageio-ffmpeg`.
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
`Animation/output/voc-shares/review01/`.
