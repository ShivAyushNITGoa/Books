# VOC R03 — narration-led continuity and picture review

## Delivered

Live preview on port 5012, build `voc-r03`. R02's preview is stopped. The visible header/build badge, module cache key and no-store response headers identify the updated picture. No video encoded; render approval remains null. The complete original voice21 narration and script are unchanged at native 1× speed.

## Findings and fixes

| Area | Finding | Revision |
| --- | --- | --- |
| Adjacent beats in the same set | R02 had 29 instantaneous eye-position jumps, up to 20.42 world units. Actions also restarted at a beat boundary. | Compile adjacent same-scene beats into continuous runs. Eye/aim and action progress are evaluated over the whole run. The final plan has 110 beats in 73 runs, including 37 internal boundaries with no cut/reset. |
| Camera movement | Repeated independent pushes and variant changes produced abrupt perspective changes rather than directed movement. | Capped, quintic-eased travel with zero endpoint velocity/acceleration, a restrained push, fixed purposeful aim and explicit complete-important-prop framing. No orbit or forced interpolation through unrelated sets. |
| Flash edits | Five R02 beats under .5s sometimes introduced an unrelated set. | Remove or consolidate the inappropriate inserts. All complete scene runs now last at least .5s; some shorter beat markers remain inside continuous pictures. |
| Opening / historical introduction | The company-introduction insert briefly jumped to the archive; a date cue could precede the spoken date. | Stay with the harbour for the VOC introduction. Stage the founding sentence at the ledger. Schedule the 1602 cue using its actual aligned word onset. |
| Ships, supplies, travel, fortunes | Rigging and framing had disconnected or incomplete details; returned fortunes jumped from returning cargo to a separate still life. | Keep returning cargo through that sentence. Attach the moving hoist rope to its actual hook, align the support beam, fit the entire rig, ground shipyard supports and the porter load. Preserve the crew/supplies/weapons/months word-triggered inserts. |
| Pooled investment / future profits | A very short ownership insert interrupted the many-investors idea; cargo returning illustrated future profits too literally. | Keep the pooled-investor staging and use ledger/profit imagery for the ownership-benefit sentence. |
| Selling shares / Amsterdam market | A new-investor subscription desk appeared during resale. Repeated market angles jumped despite staying in the same square. | Continue the recorded transfer for the sale, then hold the marketplace continuously across its related narration. The ledger records ownership; no bearer certificates are exchanged. |
| Colonial coercion | A camera bound included background wall instead of foreground subjects; closer props and people needed breathing space. | Use a people-inclusive focus volume for the wider fort views and retain non-graphic labour/coercion imagery. No celebratory transition treatment here. |
| Modern ending | Period transaction imagery appeared inside a present-day stock-buying explanation. | Keep the modern board through the modern brokerage/financial-system sentence. Return to period settings only when the narration explicitly looks back. |
| Props on tables | Ledger covers, coin rows, pens, ink and a receipt had inconsistent surface heights. | Adjust those attachments rather than conceal them with tighter crops. |
| Chapter transitions | Everything used an abrupt cut, even larger narrative turns. | Four .18s picture-only dissolves at chapter boundaries. The captions are painted exactly once from current audio time, preventing doubled/ghosted text. Other set changes remain intentional narration-onset cuts to retain pace. |

## Verification

- Every one of the **3157 planned 24fps frames actually rasterized at 360×640**, not just a camera metadata sweep.
- All-frame pixel variation, important-prop frustum safety, within-run motion/action monotonicity and cargo hook/rope attachment checks passed. No browser errors.
- 37 same-scene boundaries: maximum camera discrepancy at a one-microsecond boundary probe **0.000000762 world units**, rather than the old multi-unit jumps.
- Maximum continuous frame camera step .05192 world units; maximum angular step .001288 radians at 24fps. These numerical limits support continuity, not artistic approval.
- Saved **330 entry/mid/exit stills** at 540×960, 13 all-frame thumbnail atlases and six shot overview sheets. Inspected all-frame sheets and shot overview compositions, selected larger hoist/shipyard/resale/fort/returning-cargo details and a native1440×2560 ledger still. Larger stills prompted the final framing and modern-ending corrections.
- All 73 scene runs seek deterministically, including dissolve samples after unrelated seeks; four dissolve endpoints/midpoints verified.
- 93 primary spoken-word scene anchors, 346 aligned display words, 136 two–three-word captions, all caption highlights, delayed cue onset, complete script conservation and stored audio hashes pass.
- Native-speed audio-clock playback, 390px mobile layout, chapter controls, 110 shot midpoint picture probes and native2K still pass.
- Shared tests: 52 pass. Locked engine verification: 40 bundled files / 20 original files unchanged.

### Limits

All-frame raster diagnostics and miniature contact-sheet inspection are **not a manual full-resolution inspection of every frame**. Framing bounds cover the important prop/action, not every decorative background extra. The source retains stylized, schematic historical reconstructions. Acoustic word alignment is model-based and not a guarantee of perfect phonetic boundaries. No final encoded-file verification, exhaustive manual audio listen or user artistic approval is claimed.

Detailed reproducible ignored diagnostics: `Animation/output/voc-shares/review03/`. Durable summary: `REVIEW03.json`. Original film sources, other films and the locked engine remain untouched.
