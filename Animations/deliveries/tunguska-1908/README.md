# Tunguska — generated VO and cinematic 2D concept package

## Latest — revision 02

The live preview now uses earlier pause-fitted editorial cuts (largest advancement ~3.67 s), a more detailed scene treatment and cached/deduplicated playback work. Refresh the preview to load the revision. The existing 1.15× VO is unchanged, and no video export has started. Phrase alignment remains provisional.

See `revision-02-status.json`, `timing-revision-02.json` and `../../docs/productions/tunguska-1908/revision-02.md`. The `implemented-28-shot/` contact sheets and main inspection/evidence files now describe this revision; earlier inspection/evidence JSON is retained with `-r1` names. Current checks: 16 project tests, 110 JS / 54 Python toolkit tests, 3,758 actual-browser frames with zero warnings and a full real-time VO playthrough.

## Current visual implementation

The project now implements **28 shots** with the designed camera keys, multiplane parallax, staged tree falls, window insert, atmospheric breakup and hypothetical city transition. Use `implemented-28-shot/runtime-28-shot-key.jpg` for actual Canvas keyframes, `runtime-28-shot-boundaries.jpg` for start/end comparisons and `capture-report.json` for all 84 captures. These are not the earlier SVG design studies.

All 3,758 updated frames passed browser inspection with **zero failures and zero clipping warnings**. Geometry/pixel seeks passed, including an additional midpoint check for every shot. Sixteen project tests and the full toolkit check (110 JS / 54 Python tests plus repository verifiers) passed. `implemented-28-shot/implementation-evidence.json` binds these results to the actual rendering-source hashes and confirms the VO hashes are unchanged.

**Latest: the default live page is now a pre-render listening / cue-review workspace**, with the unchanged 1.15× VO, an actual PCM-amplitude waveform, audio-clock-driven Canvas playback and source-bound local shot-cue drafts. The old visual-only controls remain at `index.html?visual=1`. No encoded video has been created; rendering is on hold per the user’s instruction to review the live preview first. Initial shot timing remains estimated, and cue drafts are not measured words or approvals. See `../../projects/tunguska-1908/PRE_RENDER_REVIEW.md`, `pre-render-review-status.json` and `../../docs/productions/tunguska-1908/implementation-status.md` for scope, fresh evidence and remaining review.

## Earlier materials, retained for comparison

- **tunguska-VO-1.15x.mp3** — listening copy of the selected masculine synthetic narrator, approximately 2:05.251.
- **tunguska-VO-1.15x-master.wav** — 48 kHz stereo PCM working master, same sample duration.
- **tunguska-storyboard.jpg** — 12 original vertical 9:16 vector concept frames, not a finished film.
- `voice-preparation.json` — actual source/sample/hash/retime/decode/loudness evidence.
- `storyboard-capture.json`, `concept-inspection.json` — actual browser keyframe/geometry/seek diagnostics, not human acceptance or encoded video QA.

## Actual processing

1. User chose masculine audition **voice-03**, vertical format and cinematic 2D diagrams.
2. Four actual speech clips were synthesized in order, preserving supplied narrative text. The headline and bracketed direction labels were not included in synthesis input. Exact acting/pauses/pronunciation still need listening review.
3. Original 24 kHz mono clips are preserved as `voice-original-01.wav` … `04.wav`.
4. `tunguska-voice-original-assembled.wav` is a 144.04-second decoded-PCM assembly with 0.28 seconds of silence at each of the three joins.
5. FFmpeg **atempo=1.15** was applied **once to that original-tempo assembly**, preserving pitch. Result: 125.2509167 seconds (about 1.3 milliseconds shorter than mathematical duration division, due to the tempo algorithm).
6. A subsequent **+3 dB gain only**, with no additional tempo processing, produced the listening/working master. Actual measured loudness: **-16.07 LUFS**, true peak **-1.48 dBTP**. WAV/MP3 and all source files fully decoded without reported errors.

Raw retimed files are also retained. No provider/model identity beyond the tool-issued voice ID is invented. Numerical audio QA is not proof of intelligibility, pronunciation, exact text coverage or human approval.

## Explicitly pending

The user declined a PocketSphinx/model download. No ASR/aligner/model was installed or downloaded; no suitable local aligner was present in the toolkit environment. **No measured word file has been created, and no narrated video has been rendered or delivered.**

The original 12-card implementation has been superseded by the 28-shot implementation in `Animations/projects/tunguska-1908/`. Its shot intervals remain explicitly estimated editorial blocking, not measured word alignment. Project `voice`/`words` remain null rather than fabricating evidence to pass root narration gates. The chosen VO is retained for use once timing/approval requirements can actually be met. Do not turn the estimated storyboard times into a measured words file.

For the **earlier 12-card concept only**, all 3,758 planning frames passed technical scene inspection and sampled same-browser seek state/pixel equality. Its 49 frames with intentional expanding shockwave-ring edge-cropping warnings (49 warning occurrences) remain in the historical concept record. The new 28-shot inspection is a separate fresh result with zero warnings, as reported above. No encoded artifact QA, human creative/listening acceptance or final approvals exist. The contact sheet was visually inspected as concept artwork only.

## Fact/illustration cautions

The provided narration has been preserved, not silently rewritten. The disappearance/missing-object language is dramatic shorthand: absence of a large crater/giant recovered rock should not be presented as proof of literally zero meteoritic trace material. Object diameter, composition and burst altitude are reconstructed estimates. Standing-trunk detail, window-damage distance and the exact scope of bark stripping should be source-checked before a historical final cut. Keep the imagined city strike clearly counterfactual.

A Britannica search excerpt supported the broad date, approximately 2,000 km² footprint, several-kilometre airburst and estimated 50–100 m scale: https://www.britannica.com/event/Tunguska-event (search metadata/excerpt inspected, not a complete source audit). NASA's history article was located in search references, not fully fetched/read in this turn: https://www.nasa.gov/history/115-years-ago-the-tunguska-asteroid-impact-event/ . Maps, forest footprints and pressure rings here are original schematic vector reconstructions, not archival imagery, accurate cartography or hydrodynamic simulations.

## Continuation

Review the actual 1.15× narration and concept treatment. Actual word alignment/manual correction and human decisions remain required for the existing narrated preview/final pipeline. No model download will occur without a revised instruction, and no approval records will be invented. Originals, working masters and disposable concept captures remain local rather than being silently published into Git or the portable bundle.
