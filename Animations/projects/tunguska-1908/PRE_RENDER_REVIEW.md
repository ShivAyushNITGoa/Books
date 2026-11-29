# Tunguska — live review before rendering

**User instruction: alert with the live preview before any video rendering. Rendering is on hold.**

## Revision 04: sound-effects live review is ready

18 original, restrained sound events now accompany the fireball, airburst, forest shockwave, glass and investigation inserts. **Sound effects** toggles VO-only comparison; **SFX level** adjusts effects separately. No music or historical recordings. The narration and visual timeline below are unchanged. See `../../docs/productions/tunguska-1908/revision-04.md`. All 22 project tests and the sound-output browser checks passed; a complete real-time playback finished normally. No video export was started.

## Revision 03: current visual/audio-speed baseline

The **current 1.15× narration has been sped up by another 1.10×**, preserving pitch and existing gain: effective **1.265× original**, **113.856 seconds**, **3,416 frames**. All 28 shots have been retimed to the new PCM pauses, retaining a 120 ms visual lead. Additional bark, log rings, moss/cones, glass/board detail, notebook markings, rock facets and breakup fragment detail are implemented. See `../../docs/productions/tunguska-1908/revision-03.md`.

Run the existing supported server and open its root URL:

```sh
node Animations/tools/animations.mjs serve projects/tunguska-1908 --port 3336
```

The root redirects to `timing-review.html`. Press **Play VO + visuals** to hear the actual selected male VO, already retimed to effective 1.265× original (additional 1.10× current audio), while viewing the current 28-shot Canvas blocking. Playback does not begin automatically. The player rate remains 1× because the audio file was already sped up; it prevents an accidental second speed-up.

`index.html?visual=1` retains the older visual-only frame controls. `index.html?capture=1` retains the strict root capture/inspection entrypoint. No renderer gates were modified.

## What to review

1. Hear each phrase and compare it to the intended shot. **Initial cue times are estimated**, not aligned words. Matching total duration does not prove phrase synchronization.
2. Use the shot queue / selector to jump. For timing adjustments choose a shot, listen, pause at its desired start, then **Set start at playhead**. The first cue is fixed at zero; starts cannot cross neighbours.
3. Adjust numeric time if needed. Undo and Reset cues are available. Drafts persist only in that browser, keyed to exact audio and scene hashes.
4. **Download cue draft** to retain/share shot-boundary proposals. The export is explicitly `shot-cue-listening-draft`, with `measuredWordAligned:false`, `humanApproved:false`, `renderAuthorized:false`. It is not a word-timing file or approval. Imports reject mismatched sources and fabricated alignment/approval flags.
5. Check the final phrase/tail, transitions, tree contacts, explanatory diagrams and hypothetical-city label. Review the source qualifications (especially distant windows, bark detail, size/altitude), readability and final caption-safe composition separately.

The waveform is measured peak amplitude in 2,400-sample / 50 ms windows from the newly sped-up 48 kHz stereo listening-master PCM. It does not detect words. HTML audio's current playback time drives the existing Canvas scene through provisional cue mapping. Changing a review cue changes the browser mapping only; it does not overwrite `project.json`, `shot-plan.js`, narration or measured words.

## Preparation / verification

```sh
# Existing local audio is required. No TTS/model/package/network acquisition:
python3 Animations/projects/tunguska-1908/prepare-review.py
node --test Animations/projects/tunguska-1908/cue-review.test.mjs Animations/projects/tunguska-1908/direction-runtime.test.mjs
node Animations/tools/restricted-runtime.mjs Animations/projects/tunguska-1908/check-timing-review.mjs
# Runs the actual 114-second VO once at rate 1×; does not encode media:
node Animations/tools/restricted-runtime.mjs Animations/projects/tunguska-1908/check-review-playthrough.mjs
```

The preparation script verifies both active listening-master hashes, makes an identical MP3 copy in ignored `review/timing/`, and extracts waveform data. The browser verifies source and audio hashes before playback. No private narration is committed or pushed. There are no remote uploads, model downloads, automatic approvals, production timeline writes, mix changes or video encoding.

Current technical evidence:

- 16 project-specific tests passed; the full toolkit check passed again.
- 84 updated runtime captures; all 28 midpoint seek-pixel comparisons passed.
- Desktop/mobile browser checks passed, including actual MP3 decode, new audio hash and effective rate, no autoplay, player at 1×, cue persistence/import/export, terminal frame and no mobile overflow.
- Full real-time playback: 113.992 wall seconds, all 28 shots, frame 3415, normal audio end; no browser errors. 3,416 total scene paints, 3,418 duplicate paints avoided, 44.9 ms maximum observed draw gap. This is clock mapping/performance evidence, not phrase synchronization or human listening acceptance.
- Older audio files are preserved. No video export was created.

Current reports: `review/timing/browser-check.json`, `playthrough-check.json`; delivery summary: `Animations/deliveries/tunguska-1908/pre-render-review-status.json`. Previous revision-02 evidence is historical, not a claim about the new files.

## Still required before production rendering

The live review is ready; **the film is not declared complete**. Corrected measured word evidence/manual listening corrections, final factual/rights and caption review, and fresh ordered human approvals are still pending under the existing pipeline. The manifest's `voice` / `words` remain null rather than pretending these requirements were met. A shot-cue draft alone does not satisfy word-level evidence.

Notify the user that the preview is ready and wait before rendering. A future “render” request still requires the actual narration/timing/approval gates; never bypass them or fabricate a measured word file. No encoded preview, final MP4 or silent replacement is authorized by this review page.
