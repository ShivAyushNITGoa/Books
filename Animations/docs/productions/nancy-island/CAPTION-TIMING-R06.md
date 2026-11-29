# Nancy R06 — caption timing and live-display correction

## Request and preserved scope

The user reported that captions did not match the narration, then asked the agent to fix them without supplying timed captions. The earlier restrictions remain: no speech-model acquisition, installation retries or audio uploads. This revision uses only the existing local PCM, NumPy, browser and source files. It does not change the voice, script, camera direction, scene start/end frames, SFX, selected speed or original/private media.

- Voice 10, original × 1.45 once; player 1×.
- 176.51608333333334 seconds; 5,296 source frames at 30 fps.
- 71 exact spoken paragraphs / 649 words; 16 performance cues remain unspoken.
- 252 caption cues, exactly 2–3 words each; one white outlined lower-middle caption.
- Native export remains 1440 × 2560. Rendering is paused; no MP4 was generated.

## Why the previous track could disagree

The R05 player selected cues from the audio clock, but the cue times themselves were inferred inside editorial paragraph intervals. Those intervals had been created using duration weights and nearby quiet windows. Using the right clock cannot repair wrong cue boundaries. The old successful tests established exact text, cue length and playback, **not linguistic correspondence to speech**. The user's reported mismatch invalidates treating those tests as sync acceptance.

There was also a display-cadence problem: captions were painted only after the main-thread Three.js render. A slow software renderer can hold an old caption for hundreds of milliseconds. Merely rereading `HTMLMediaElement.currentTime` after synchronous rendering is insufficient: media time can remain stable during a JavaScript task. A deliberate-stall test exposed that limitation. A DOM animation experiment was also rejected because its sampled document timeline could lag under the same conditions; it is not part of the delivered implementation.

## Timing changes

`prepare-captions.py` now ignores the visual timeline when calculating caption times. It:

1. Verifies and reads the selected immutable 48 kHz PCM master.
2. Measures 10 ms RMS speech activity and quiet spans of at least 120 ms.
3. Splits the exact transcript into 115 punctuation clauses, without splitting the initials in C. J. H. Snider.
4. Uses a whole-clip monotone dynamic program to associate clauses with measured speech spans, separately inside each exact original-clip boundary. Incidental pauses may be crossed; punctuation does not require a one-to-one pause match. Insufficient acoustic boundaries cause an error, not a silent fallback to the old paragraph estimates.
5. Trims measured quiet at phrase edges, then infers word durations only within those shorter acoustic clauses. Pronounced year weights replace the old one-syllable treatment of year tokens. Silence contributes zero speech mass.
6. Packs the unchanged words into 2/3-word cues. It does not delay a cue to enforce the previous 300 ms reading-time target. Actual minimum cue duration in this build is 7 frames (233 ms); the fail-closed minimum is 6 frames.

Compared with the rejected R05 track, the displayed start time assigned to a word changes by a median absolute **1.033 s**, ranging from **2.867 s earlier to 2.400 s later**. These are differences between tracks, **not measured synchronization errors**. For example, the inferred acoustic start of paragraph 2 moves to 2.55 s rather than inheriting the scene's 3.30 s start; paragraph 8 maps to 15.01 s rather than 17.467 s. Scene/camera timing is intentionally unchanged in this caption-only revision.

### Evidence boundary — do not remove

**The pauses are measured; the correspondence of text to those pauses and the within-phrase word boundaries remain inferred.** This is not ASR, phoneme forced alignment, a recognized-word transcript, word-perfect synchronization certification or human listening approval. `measuredWordAligned` and `humanListeningAccepted` remain false. No listening claim should be inferred from a screenshot, RMS test, worker clock test or full browser playback. Exact semantic timing has not been established under the existing no-model/no-upload constraints.

## Independent live caption display

`live-captions.js` creates an OffscreenCanvas overlay and the module worker `caption-worker.js`. The main thread sends the cue JSON and a fresh media-clock/wall-clock anchor before rendering. No audio is sent to the worker or outside the page. The worker advances its own monotonic clock and checks cues every 16 ms, painting only when cue text changes. Its timer does not depend on Three.js, main-thread animation-frame callbacks or the document animation timeline.

Pause, seek, waiting, play, seek completion and ending refresh the worker clock. Full-playback regression checks also exposed the existing SFX pump being tied to slow graphics callbacks (25/28 and 26/28 effects scheduled in two runs despite all 252 worker captions being observed). The existing look-ahead scheduler is now also pumped by a 25 ms timer rather than only by graphics RAF. A subsequent run still skipped one SFX because a >1 s graphics hitch was mistaken for a forward seek. That heuristic is removed: real player seeks already explicitly stop/reset the soundtrack. Due, unscheduled events are now retained across continuous-play hitches; the source test includes a 2.7 s callback gap. Effect content and event times are unchanged. Late callbacks can still delay unscheduled effects; no sample-perfect SFX certification is claimed. The original canvas remains the deterministic caption surface for native screenshots and offline export, using the same cue data. Unsupported worker/OffscreenCanvas/font environments fall back to the main canvas; that fallback compensates the measured synchronous render interval but cannot promise independent display cadence.

The worker loads the existing local Poppins font, uses the same 540 × 960 logical coordinates, baseline, outline, shadow and width clamp as the export caption, and scales with the preview. No duplicate live caption is painted: the main caption canvas is hidden only after the worker initializes successfully. It remains usable for native captures and encoding.

## Checks and reproduction

From repository root:

```sh
Animations/.venv/bin/python Animations/projects/nancy-island/prepare-captions.py
Animations/.venv/bin/python Animations/projects/nancy-island/caption_timing_test.py
node --test Animations/projects/nancy-island/scene.test.mjs
Animations/.venv/bin/python Animations/projects/nancy-island/prepare-review.py
cd Animations
node tools/restricted-runtime.mjs projects/nancy-island/check-caption-clock.mjs
node tools/restricted-runtime.mjs projects/nancy-island/check-player.mjs
npm run check
```

The seven Python tests cover actual speech/quiet endpoints, global incidental-pause matching, initials, spoken-number weights, fail-closed behavior, deterministic rebuild and preservation of scene timing/audio. The 16 project tests cover the whole exact wordstream, every-frame caption lookup, acoustic-anchor provenance, source-clock fallback and prior scene/hull/camera contracts.

The live clock test checks 11 nonsequential caption-boundary seeks and deliberately stalls the main rendering thread for 180 ms. It requires the worker to continue producing multiple independent caption-clock samples during that blocked interval. The full playthrough additionally requires all 252 caption IDs to have been painted by the independent worker, with no wrong cue intervals. These are playback/implementation tests, not linguistic accuracy tests.

Generated audio, screenshots, per-frame worker traces and QA reports remain ignored/private. The current `production-status.json` records the results and source binding of the completed checks. Earlier R05 water/native-scene raster reports are historical evidence, not relabeled as fresh R06 raster QA.

[Open R06 live preview](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/?film=nancy-r06-caption-timing).

## Completed R06 technical checks

Source binding: `3377b8a56ac02324be6982f4cb037b56b13afaed5e0060f2bb487217ffe42a37`. Seven caption Python tests, 16 project scene/caption/SFX tests, and the toolkit's 110 JavaScript / 54 Python tests pass. The deliberate 180 ms graphics stall contains **4 independent worker samples**; all 11 caption-boundary seek checks pass. The final full 176.516083 s narration run ends normally at paragraph 71/frame 5295, with **all 252 caption IDs painted**, 5340 worker samples, zero wrong cue-interval selections, all 28 SFX scheduled and no active SFX at ending. All 71 visual paragraph seeks pass, no browser errors occur and the mobile layout has no overflow. The live worker caption placement/font was inspected in a browser screenshot. Voice/master/preview hashes and visual start/end frames are unchanged.

These checks establish implementation behavior, **not linguistic word-timing accuracy**. The within-clause estimates still require semantic/listening review; no such acceptance is recorded. The final technical report supersedes the earlier failed SFX-callback regressions described above. R05 native hull/scene raster reports remain scoped to that revision. No native MP4 render or private-media publication was performed.
