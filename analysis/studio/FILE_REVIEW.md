# Studio: every-file review ledger

Pinned upstream commit: `f26f4d7f38cf2629072e5d93bf4a867d3b57fb75`.

**64 non-media files reviewed, 1 JPEG excluded.** Each entry records semantic purpose, contracts and adjudication, not merely syntax. This ledger is an audit record, not machine proof of human understanding or complete runtime/visual validation. Profile number arrays were structurally checked and selected summaries recomputed rather than eyeballing every scalar. The excluded image was never fetched or examined.

Source bytes and exact set membership are independently checked by `verify-studio.py`. For findings, tests and limits see [STUDIO_ANALYSIS.md](../../STUDIO_ANALYSIS.md).

## `.gitattributes`

[Verified source](../../external/3d-video-studio/.gitattributes) · 8 lines · 165 bytes

LF normalization protects SKILL frontmatter; selected media/font/archive suffixes are binary. This is Git metadata, not a comprehensive media-fetch filter.

## `.gitignore`

[Verified source](../../external/3d-video-studio/.gitignore) · 12 lines · 144 bytes

Excludes dependencies, generated renders/reviews/checks, WAV/MP4, Python bytecode, kit venv/models and locks except engine lock. No source code executes here; review snapshot deliberately has no generated source-side dependencies.

## `README.md`

[Verified source](../../external/3d-video-studio/README.md) · 124 lines · 6163 bytes

Installation and skill entrypoint, local free renderer plus user-provided Cartesia voice, staged approval/review loop. Public examples are analysis notes/profiles, not complete movie sources; private reference frames must be supplied separately. No root LICENSE file accompanies the first-party code.

## `SKILL.md`

[Verified source](../../external/3d-video-studio/SKILL.md) · 278 lines · 21942 bytes

Nine human approval gates from reference/topic through script, visual bible, look sheet, storyboard, preview, voice/timing, full build and final delivery. Requires reference honesty, continuity/carry checks and voice before final render. These are agent instructions, not a state machine enforced by film.mjs; detail target 0.7 and universal pace rule require judgement against cashier's slower measured reference.

## `engine/API.md`

[Verified source](../../external/3d-video-studio/engine/API.md) · 384 lines · 36152 bytes

Cross-checked shot/update purity, marks/text registration, motion/face/dissolve/voice QA, material/layer contracts, sets/cast, cue/mix API and timing helpers against implementation. Most QA depends on author-supplied metadata. Referenced completed cars_watching_the_road project is absent. Automatic numeric look scoring cannot certify legibility or visual taste.

## `engine/audio/LICENSE-third-party.txt`

[Verified source](../../external/3d-video-studio/engine/audio/LICENSE-third-party.txt) · 19 lines · 1362 bytes

MIT notice for inherited DSP/instrument/SFX code, with original author/year. Distinguishes new mix/score/SFX library. Other copied/adapted tools point to this notice too; it does not explicitly license all first-party studio code.

## `engine/audio/dsp.py`

[Verified source](../../external/3d-video-studio/engine/audio/dsp.py) · 351 lines · 11551 bytes

48 kHz sample/time helpers, filtering, seeded noise, envelopes, STFT shaping, modal synthesis, panning/widening, loudness/true-peak/LRA and WAV I/O. integrated returns -inf for silence. Helpers assume valid lengths/frequencies; numeric tests cover downstream registered sounds and limiter, not a listening evaluation or full standards certification.

## `engine/audio/instruments.py`

[Verified source](../../external/3d-video-studio/engine/audio/instruments.py) · 292 lines · 13205 bytes

Additive/modal percussion, glock/vibes/music box, breath/flute and whistle control tracks, pluck and detuned stereo pads. Whistle sorts nonempty notes and interpolates pitch through rests; pad expects nonempty pitches and sufficiently long envelope. Score path tested in three moods; unused inherited instrument branches are source-reviewed, not all executed.

## `engine/audio/mix.py`

[Verified source](../../external/3d-video-studio/engine/audio/mix.py) · 130 lines · 7155 bytes

Loads/resamples/downmixes/pads or truncates voice, derives ducking from words, levels beds/events relative to voice, synthesizes score, applies master gain and oversampled limiter, writes mix/stems/report. Unknown names skipped rather than rejected; no finite/silent master preflight or voice-duration guard. Stems are intentionally before shared limiter. Three synthetic peak controls are essentially at -1.5 dBTP, not evidence of a gross limiter failure.

## `engine/audio/score.py`

[Verified source](../../external/3d-video-studio/engine/audio/score.py) · 89 lines · 5096 bytes

Seeded D-minor comedy motif and mood-based instrument arrangement; stops mute around turns and final tag changes harmony. Places/crops voices on exact output sample grid. Day/night/rain synthetic 4 s scores all finite; composed quality and actual voice balance remain unlistened.

## `engine/audio/sfx_core.py`

[Verified source](../../external/3d-video-studio/engine/audio/sfx_core.py) · 571 lines · 25782 bytes

Inherited stick-slip/creak, modal metal/wood, water bubbles/flow, additive source-formant voices/crowds, birds/crickets/breeze and park effects. stick_slip docstring says tuple but actually returns impulse array, consistent with creak callers. Registered downstream sounds pass; bridge-specific inherited effects not all runtime-tested.

## `engine/audio/sfx_lib.py`

[Verified source](../../external/3d-video-studio/engine/audio/sfx_lib.py) · 440 lines · 19654 bytes

Registry of 35 events and 9 beds including none, wrapping procedural car/office/body/comedy/rain generators. render dispatch signatures differ for beds/events; options are trusted. All 44 names rendered to finite stereo arrays with seed 42 and 3 s beds. This tests synthesis arithmetic without writing/playing media.

## `engine/cast.mjs`

[Verified source](../../external/3d-video-studio/engine/cast.mjs) · 56 lines · 4090 bytes

new/show/reroll/register CLI stores cast in project and recent signatures in engine registry. Defaults seeded from project/time; register mutates shared registry, no dedupe/locking. Unknown reroll keys exit 1, malformed/missing CLI data otherwise throw. Did not execute a mutating registration in the source snapshot.

## `engine/film.mjs`

[Verified source](../../external/3d-video-studio/engine/film.mjs) · 174 lines · 13415 bytes

Local HTTP to Playwright to Canvas JPEG; still/sheet/render/check/cues/lookcheck/eval modes. H264 output is silent pending separate mix/mux. Confirmed serve root escape and uncaught URIError with isolated request handler; empty QA ranges succeed, low look scores advisory. Browser startup outside finally and unhandled child/pipe errors are source-traced reliability risks. Independent segment rounding can drift.

## `engine/package-lock.json`

[Verified source](../../external/3d-video-studio/engine/package-lock.json) · 29 lines · 926 bytes

Lock v3 has root plus only Poppins 5.3.0 and Three 0.187.0 packages; dependency versions match manifest, npm URLs and SRI present, MIT/OFL metadata. Reviewed as data, not npm-vulnerability audit or verification of every downloaded dependency source.

## `engine/package.json`

[Verified source](../../external/3d-video-studio/engine/package.json) · 10 lines · 276 bytes

Private ES-module engine with exact Three 0.187.0 and Poppins 5.3.0. No test/build/lint scripts. Isolated probe uses matching Three math/geometry; no engine npm install or source change.

## `engine/registry.json`

[Verified source](../../external/3d-video-studio/engine/registry.json) · 31 lines · 607 bytes

Single prior video record with date, ocean palette and 20 role/hair-or-car/hue signatures. This provides look-avoidance hints, not full projects, provenance proof, or persistent approval state.

## `engine/src/captions.js`

[Verified source](../../external/3d-video-studio/engine/src/captions.js) · 46 lines · 2732 bytes

Groups word times into short caption cards, derives sentence/word timing and creates estimateWords preview fallback. Caption text held between cards including gaps and first card starts at zero intentionally. Depends on sorted valid words/punctuation; malformed ASR output can propagate into cuts/captions. No actual font-width/OCR QA here.

## `engine/src/cars.js`

[Verified source](../../external/3d-video-studio/engine/src/cars.js) · 652 lines · 62651 bytes

Profile-spec geometry split into open lower cabin and greenhouse, window holes/glass layer, crowned roof, wheel/trim/light detail, steer-hand anchors, modern/old interiors and 8 generated silhouettes plus skins. All 24 type/interior combinations with combined skins finite under real Three; finite vertices do not prove no intersections, correct normals, all anchor contacts or interior visibility.

## `engine/src/chars.js`

[Verified source](../../external/3d-video-studio/engine/src/chars.js) · 871 lines · 78893 bytes

Canvas head shape/hair/accessories, view-dependent face, ink/stencil masks, shader cloth and layered garments, rebuilt tube limbs, expression/blink/pop/word-vowel flaps and stand/sit/sitOn poses. 84 hair/build combinations and 19 outfits finite. Not a skeletal/finger rig; no pixel-level head clipping, shader compilation or font correctness established by stub Canvas.

## `engine/src/core.js`

[Verified source](../../external/3d-video-studio/engine/src/core.js) · 700 lines · 54422 bytes

Renderer and post-process targets/shaders, time tables/Hermite camera, depth/ID ink/paint/AO/bloom/DOF, world/character/glass layering, caption compositing, shot+dissolve/motion-blur dispatch, cue export and geometric QA. Subsamples constrained to current shot span. QA depends on marks/readables and valid ranges; reversed/outside/NaN checks reproduced empty. GPU pixels and shader paths not exercised.

## `engine/src/fx.js`

[Verified source](../../external/3d-video-studio/engine/src/fx.js) · 55 lines · 3822 bytes

Reusable puff pool, deterministic time-sampled tyre smoke/skids and seeded ballistic debris, with material helpers. Pools assume caller begin/add/end discipline/capacity and correct analytic motion. Source/control flow traced; no rendered plume/particle coverage assessment.

## `engine/src/lookcheck.js`

[Verified source](../../external/3d-video-studio/engine/src/lookcheck.js) · 80 lines · 5729 bytes

Scene half of house-look heuristic: draw at time, infer indoor/studio, raycast solids/depth regions, inspect coat/ink/light/DOF and projected heads. Visibility/depth sampling approximates what matters, not semantic set classification or readable text. Consumed by film and pixel scorer; source-reviewed without pixel scoring on source media.

## `engine/src/materials.js`

[Verified source](../../external/3d-video-studio/engine/src/materials.js) · 108 lines · 8579 bytes

Shared material palette, rounded boxes and canvas texture generators; lacquer upgrades eligible standard materials to clear-coated physical materials with matte/cutout/glow exceptions and floor treatment. Ground generators are procedural. Shared material/resource behavior and shader-driven look require real visual validation; builders exercise construction only.

## `engine/src/props.js`

[Verified source](../../external/3d-video-studio/engine/src/props.js) · 288 lines · 24512 bytes

32 registered props plus pendant/readable/draw helpers; measured label sizing, panels/screens, furniture surface anchors, cash instancing and outdoor/story pieces. All registered builders finite when supplied required text/panel dimensions. Labels only checked when registered; procedural portraits are schematic, not exact character renderings. Geometry/texture drawing contracts traced.

## `engine/src/scenery.js`

[Verified source](../../external/3d-video-studio/engine/src/scenery.js) · 175 lines · 14794 bytes

Seeded lumpy tree variants cached by kind, merged/instanced forest/bush/grass/house rows, guardrails/power poles/wires and single-tree/bush wrappers. Forest retries avoid zones with bounded skip; grass scales excluded instances to zero. Default house/highway use these in scene probes. Not every count/range/seed invalid-input branch tested.

## `engine/src/sets/highway.js`

[Verified source](../../external/3d-video-studio/engine/src/sets/highway.js) · 61 lines · 5029 bytes

Road lanes/asphalt/shoulder, optional noise wall, foliage/house/rails/tufts/power-line dressing with configurable extent and wet lighting. Coordinate contract lanes along x, shoulder +z. Reduced-dressing highway finite in probe; full environmental pixel density and low-angle rail occlusion require rendered review.

## `engine/src/sets/house.js`

[Verified source](../../external/3d-video-studio/engine/src/sets/house.js) · 142 lines · 12809 bytes

Parametric facade, roof variants, garage/porch/windows/lights, lawn/road/driveway, returned world anchors and optional surroundings. All four roof variants finite including default surrounds. Solid house body is not a traversable interior; anchors and dimensions are authored staging aids, not automatic physical contact constraints.

## `engine/src/sets/room.js`

[Verified source](../../external/3d-video-studio/engine/src/sets/room.js) · 112 lines · 10557 bytes

Window-cut shell, procedural outside view, floor/ceiling, seeded colours, five dressing kinds and world-space at/items anchors. Tested office/kitchen/living/shop/empty finite. Actual default ceiling true contradicts header comment saying no ceiling; explicit office kind gets carpet, omitted kind defaults office but chooses wood before spread. Low-priority default/documentation drift.

## `engine/src/stage.js`

[Verified source](../../external/3d-video-studio/engine/src/stage.js) · 130 lines · 9831 bytes

Day/dusk/night/rain palettes, procedural clouds/wisps/stars/sky/environment, sun/hemi/shadow setup, follow/frame hooks and practical lamp helper. Integrates world paint and character tint. Template construction executed with renderer/PMREM stub; atmosphere/shadow/GPU lighting not validated.

## `engine/src/transitions.js`

[Verified source](../../external/3d-video-studio/engine/src/transitions.js) · 78 lines · 4840 bytes

Canvas cash/paper artwork and seeded screen-space bursts rendered in their own Three scene; cover/scatter animation masks shot switch. Pure progress-driven transforms support seeking. Artistic complete-cover assumptions need pixels, and cue metadata does not validate all in-world transition coverage.

## `engine/src/variety.js`

[Verified source](../../external/3d-video-studio/engine/src/variety.js) · 97 lines · 9533 bytes

Palette/role/build/hair/outfit/car selection, hue signatures and recent shape avoidance. Deterministic for fixed seed and inputs; bounded retry search can relax shape avoidance and ultimately accept repeats. This is best-effort diversity, not a uniqueness guarantee. Invalid palette is not proactively validated.

## `engine/template/index.html`

[Verified source](../../external/3d-video-studio/engine/template/index.html) · 16 lines · 604 bytes

Video Canvas and import map routes engine/Three/addons to local film server, loads video module and Poppins font. Structural HTML/import-map parse checked; module path depends on served project copy, not opening file directly.

## `engine/template/lookdev.html`

[Verified source](../../external/3d-video-studio/engine/template/lookdev.html) · 16 lines · 606 bytes

Look-sheet bootstrap mirrors video import map/fonts and selects lookdev module. Intended CLI --page lookdev.html; structural parse only, no browser screenshot or font fetch run.

## `engine/template/lookdev.js`

[Verified source](../../external/3d-video-studio/engine/template/lookdev.js) · 110 lines · 8973 bytes

Reads cast or generated fallback, shows lineup/lead expression cards, hero set wide/medium/prop close and hero car in independent timed shots. Imports shared sets for approval reuse. No final story required; source tracing plus shared builder execution, not full cast-sheet visual acceptance.

## `engine/template/sets.js`

[Verified source](../../external/3d-video-studio/engine/template/sets.js) · 105 lines · 11746 bytes

LOOK/withLook mood override and heroSet worked lobby: layered walls/sign/portraits/pegboard/poster/clock, terrazzo/emblem/ceiling, furniture/pendants and lacquer. Shares set definition between lookdev and video by contract; current video template is highway, not a completed lobby narrative.

## `engine/template/video.js`

[Verified source](../../external/3d-video-studio/engine/template/video.js) · 140 lines · 10524 bytes

Five-second analytic brake-check opener, cars/drivers/traffic/highway, precomputed motion/camera keys and effects. Real production module executed under VM doubles. Returning from post-impact t=4.5 to t=1 restores bumper yaw; suspected state leak disproved because Euler.set resets all axes. Not a full 60 s finished movie or approved real voice production.

## `kit/package.json`

[Verified source](../../external/3d-video-studio/kit/package.json) · 8 lines · 217 bytes

Private kit pins Playwright 1.49.1, no committed kit lock and no scripts. Browser download is setup responsibility; source snapshot carries neither browser nor installed dependencies.

## `kit/words.py`

[Verified source](../../external/3d-video-studio/kit/words.py) · 128 lines · 5060 bytes

FFmpeg decode to mono 16 kHz, Parakeet chunking at quiet positions, subword assembly, normalized SequenceMatcher alignment and JSON writer. One matching word suffices; unmatched boundary words extrapolate without bounds. Actual main writer under mocked decode/ASR reproduced out-of-audio and reversed end/start intervals. No model/media run.

## `look/setup-types.md`

[Verified source](../../external/3d-video-studio/look/setup-types.md) · 58 lines · 5114 bytes

Reference-derived per-shot framing, camera speed/detail inventory, effect timing, expressions and colour-act targets. Supports tailored staging instead of universal aesthetic claims. Source metrics have fixed-30-fps assumptions and human measurements differ from automatic setup segmentation; use profile-only review warning when frames absent.

## `look/style-guide.md`

[Verified source](../../external/3d-video-studio/look/style-guide.md) · 130 lines · 8073 bytes

Specifies gloss, warm ink, visible practical lights, depth, layered dense dressing, complementary colour and matte characters. Maps to LOOK, lacquer, DOF and numeric look score but explicitly still requires eye review. Pixel proxies do not enforce every descriptive demand.

## `look/targets.json`

[Verified source](../../external/3d-video-studio/look/targets.json) · 86 lines · 1253 bytes

Scoring interval/span data for indoor, outdoor and studio plus mood overrides, provenance notes. Indoor ranges measured from few frames, outdoor estimated; studio only head metric. Vignette exists as measured metric but not directly in pixel score mapping; light score partly handled in film scene half.

## `look/visual-bible.md`

[Verified source](../../external/3d-video-studio/look/visual-bible.md) · 71 lines · 4186 bytes

Pre-build approval template lists concrete cast palette/expressions, every set/interior, exact gag text and timed prop usage, graphics and asset cost/source. Not executable/schema-enforced; useful design handoff, no generated project bible tracked.

## `setup.sh`

[Verified source](../../external/3d-video-studio/setup.sh) · 42 lines · 2132 bytes

Checks ffmpeg/npm/Python, installs engine and pinned Playwright/browser, unpinned Python stack and large model. bash syntax checked, not executed. Model directory existence can mistake partial extraction for complete install, download has no checksum, no actual Node-major check despite wording. npm install rather than ci and no Python lock reduce reproducibility.

## `story/examples/cashier.md`

[Verified source](../../external/3d-video-studio/story/examples/cashier.md) · 74 lines · 8527 bytes

Human reference breakdown: 57.7 s/200 words/3.46 wps, 23 automatically measured setups versus 19 narrative table rows, continuous moves/dissolves, 4 colour acts, 3 lip-sync lines and procedure reveal. Explicit departures from original 12-beat invention formula; note slower pace conflicts with universal 3.5 lower gate. Private frames absent intentionally.

## `story/examples/cashier/profile.json`

[Verified source](../../external/3d-video-studio/story/examples/cashier/profile.json) · 1 lines · 127613 bytes

All 1732-frame x10 per-frame arrays and 23 contiguous raw setups checked, summary recomputed for saved acts (duration/setup count/still seconds/frame-diff checks match). JSON structural data deeply checked; numeric arrays are measurements, not viewable evidence of scene content. Contains author-local source path and references to omitted frame files.

## `story/examples/dashcam.md`

[Verified source](../../external/3d-video-studio/story/examples/dashcam.md) · 111 lines · 12031 bytes

Human reference breakdown: 62.2 s/238 words/17 sentences, 19 narrative setups/7 hard cuts, framing/prop/expression/edit rules. Intro corrected 7-10f dissolves and 16f reveal coexist with older table's 15/22/26f values; use measured profile plus explicit reconciliation, not both as authoritative truth. Private frames intentionally missing.

## `story/examples/dashcam/profile.json`

[Verified source](../../external/3d-video-studio/story/examples/dashcam/profile.json) · 1 lines · 132803 bytes

All 1867-frame x10 per-frame arrays and 20 contiguous raw setups checked; selected saved summary fields exactly recompute. Automatic setup count 20 differs from narrative 19, not corrupt arrays. Segmentation may count camera changes differently. Media paths/source path are metadata, not downloaded assets.

## `story/formula.md`

[Verified source](../../external/3d-video-studio/story/formula.md) · 89 lines · 7076 bytes

Twelve-beat fake comic origin framework inferred from dashcam, with word/time allocation, loophole rise/downfall, two turns, silent winner and tag. Explicitly hypothesis from one reference, not law; cashier documents alternate structure. Some rigid prose/reference-count claims lag newer examples.

## `story/hook-rules.md`

[Verified source](../../external/3d-video-studio/story/hook-rules.md) · 39 lines · 2689 bytes

First-five-second action/result/no-invention hook checklist and six alternative openings. Manual script/camera constraints; examples include hands-led starts and role-led text, so evaluate intent rather than literal face/He rule. Not automatically validated by rig checker.

## `story/rig-check.md`

[Verified source](../../external/3d-video-studio/story/rig-check.md) · 80 lines · 6440 bytes

Can/cannot rig inventory, substitution table, per-row staging validation and story-object versus gag-prop carry/reset reasoning. Correctly explains lack of finger/contact/inverted-body rig. Distinguishes continuous continuity from plausible off-screen time-jump changes; lint only flags language, humans decide staging.

## `story/script-check.md`

[Verified source](../../external/3d-video-studio/story/script-check.md) · 31 lines · 2063 bytes

11-point draft score (rewrite below 10), hard rejection rules, 225-245 words/16-19 sentences and manual rig adjudication. No scorer implementation beyond trigger lint; real examples differ in structure/length. Fiction framing and non-instructional treatment are explicit creative constraints.

## `story/script-template.md`

[Verified source](../../external/3d-video-studio/story/script-template.md) · 33 lines · 2573 bytes

Sentence-level fill-in template for 12 beats, target word counts and deadpan reveal/tag wording. JSON output expected as array of sentences; wording rules and story quality remain human duties. Template is a reusable pattern, not a supplied complete project script.

## `story/title-formula.md`

[Verified source](../../external/3d-video-studio/story/title-formula.md) · 18 lines · 1034 bytes

Behaviour-question title patterns conceal invention until tag, with a 4-7-word preference and no question mark/emoji/clickbait. Manual editorial guidance, not a programmatic schema. Connects title to reveal picture and answer.

## `story/topic-bank.md`

[Verified source](../../external/3d-video-studio/story/topic-bank.md) · 35 lines · 3155 bytes

Four-part everyday-countermeasure/reveal/escalation test, fictional-origin caveat and 12 ideas with reference/idea status. No checked/scripted/made implementations besides one reference designation; not evidence those projects exist.

## `story/voice-cartesia.md`

[Verified source](../../external/3d-video-studio/story/voice-cartesia.md) · 91 lines · 4777 bytes

User-generated emotion-block voice handoff, external Cartesia syntax guidance, numbered-file concat/gap example, word timing and pace workflow. Not a Cartesia integration/client and third-party support claims not internet-validated here. Shell concat assumes filenames without quotes and suitable silence format; needs user-supplied real voice.

## `tools/analyze_ref.py`

[Verified source](../../external/3d-video-studio/tools/analyze_ref.py) · 175 lines · 8943 bytes

Independent quick reference analysis: ffprobe/duration, 10fps frame scan, 30fps transitions, levels/silence, captions, quiet-chunk ASR and summary/sheets. Different metrics/sampling from vidmetrics explain some narrative drift. Model/browser/media not run; all external tools/decode return checks and timebase assumptions source-traced.

## `tools/compare_video.py`

[Verified source](../../external/3d-video-studio/tools/compare_video.py) · 230 lines · 13263 bytes

Build/load profiles, summarize whole or ranged comparisons, judge thresholds and proportional-runtime pair sheets. Actual FAIL exits nonzero, unlike video_qa. Source plus data-only judge probe confirms missing dissolves produce no row, missing captions only WARN. 0.5/0.7 detail fail/warn split differs from workflow requirement to reach 0.7; no semantic beat matching.

## `tools/look_score.py`

[Verified source](../../external/3d-video-studio/tools/look_score.py) · 127 lines · 7083 bytes

Image metrics at 1080w (saturation, dark line pixels, empty tiles, highlight proxy, vignette, optional sharp/blur regions and head percentiles), interval scores and CLI. Missing metrics omitted, not fail-closed; measured vignette not directly scored. Only source-review/parse, no source image measurement due media exclusion.

## `tools/ref_profile.py`

[Verified source](../../external/3d-video-studio/tools/ref_profile.py) · 41 lines · 2276 bytes

CLI wraps vidmetrics.build_profile with optional words/acts and prints stored metric summary. Produces frames/transitions/beats and packed profile; no range/fps/act-order validation in wrapper. Profile integrity checked from JSON without re-decoding reference media.

## `tools/rig_check.py`

[Verified source](../../external/3d-video-studio/tools/rig_check.py) · 42 lines · 2711 bytes

Eight regex groups flag limb attire, pockets, fine-hand actions, floor/inverted moves, contact, costume and hair/makeup. Correctly exits 1 on any hit and 2 on no args. Approximate English lint with false positives/negatives; no note-aware exemptions or semantic understanding. Not the full 11-point script scorer.

## `tools/sbs_sheet.py`

[Verified source](../../external/3d-video-studio/tools/sbs_sheet.py) · 33 lines · 1215 bytes

Top-level CLI lays out ours/reference rows at equal height with gaps and saves JPEG. Assumes supplied rows, valid --h and flag ordering; unrecognized/missing options can throw. Straight PIL assembly source reviewed, no actual input media opened.

## `tools/video_qa.py`

[Verified source](../../external/3d-video-studio/tools/video_qa.py) · 98 lines · 6501 bytes

Top-level FFprobe/FFmpeg small-frame QA, planned-event masks, luma/sat/diff/pop/freeze/black/white/blend analysis, reports/npz/sheets. In-memory full CLI probe with mocked codecs confirms FAIL text exits 0, no-audio specs line reduces to NONE, all-black terminal freeze not flushed. Raw decode assumes 30fps and captures all frames in RAM; no OCR.

## `tools/vidmetrics.py`

[Verified source](../../external/3d-video-studio/tools/vidmetrics.py) · 816 lines · 38230 bytes

Shared measurement core: decode/probe, FFT patch similarity camera estimation, cut/blend/dissolve/gradual segmentation, captions/sharpness, per-act/shot summaries, profile serialization and sheet helpers. Real JSON profile summaries and synthetic cut tested. Constant FPS=30 used despite preserving input fps and not resampling; 60 frames at 60fps summarized as 2 s. Heuristics not ground-truth camera tracking/OCR.

## Explicitly excluded

`look/example_look_sheet.jpg` — media, 230138 bytes upstream. Not downloaded; no visual conclusions drawn from it.
