# R07 native 2K export

The user explicitly requested: **“render this version at 2K”**, referring to the current corrected-boats R07 preview (source commit `53fca10`). Export authorization is revision 7, no longer paused. This authorizes an encoded review/export copy; it does not invent listening approval, recognized words or production-final approval.

## Locked picture and sound

- Native **1440 × 2560**, portrait 9:16, **30 fps**, **5,296 frames**.
- Encoded duration **176.533333 seconds**; unchanged voice duration 176.51608333333334 seconds, padded to the final source-frame boundary.
- Exact 71 paragraphs / 649 words; voice 10, original × 1.45 applied once, player 1×.
- R06 caption track, 252 cues, 2–3 words per cue, lower-middle white outline. Offline captions are composited at the requested source frame, not from a playing worker clock.
- R07 separated boat approaches, alongside berths, gangways and camera corrections.
- The same deterministic procedural 28 SFX events and gain as preview; no music or new narration.
- H.264, CRF 18, yuv420p, stereo AAC 48 kHz at 192 kbps, fast-start MP4. No upscaling.

The picture/motion modules, original/processed audio settings, caption cues, paragraph timeline, script and project duration/resolution were checked byte-for-byte against `53fca10` before starting. Changes in this turn only authorize/version the export workflow, artifact paths and its status/tests/pages. Private voice and generated output remain ignored; none is cleared for Git publication by this export request.

## Execution and completion boundary

Started with the existing local runtime:

```sh
cd Animations
node tools/restricted-runtime.mjs projects/nancy-island/run-render.mjs
```

The workflow first runs the 18 project tests, creates a fresh source/media binding, verifies all 915 visible-boat frames in the actual browser, captures all 71 story beats at native resolution plus 18 deterministic pixel seeks, plays the whole narration and verifies all 252 live-worker caption cues and 28 scheduled SFX, then checks every camera pose. Source hashes must remain locked throughout preflight and rendering.

After passing preflight, it builds a fresh R07 audio mix from the unchanged PCM and actual preview SFX synthesis, renders every source frame at native resolution, encodes and muxes the MP4, verifies streams/counts/duration, fully decodes the result, checks all 5,296 decoded frames for blankness and measures encoded audio true peak. Finally it creates a poster and checks actual MP4 metadata, byte-range serving, real browser playback, multiple seeks, normal ending and mobile layout.

**Starting the workflow is not completion.** Consult the live progress file/status; do not claim a finished video before `revision-07-render-report.json` and `rendered-video-browser-check.json` pass. `productionApproved`, `humanListeningAccepted` and `measuredWordAligned` remain false. Caption semantics remain inferred as described in R06; the user requested this existing version unchanged.

## Workspace outputs

All under `Animations/projects/nancy-island/output/` (ignored/private):

- `render-progress.json` — current stage/frame count, with frame-derived ETA once encoding begins.
- `nancy-island-revision-07-2k-145-review.mp4` — intended final MP4; only renamed into place after encode/decode checks pass.
- `revision-07-render-report.json` — video hash/specs/source locks/decode/audio results.
- `rendered-video-browser-check.json` — final MP4 browser results.
- `revision-07-poster.jpg` and `index.html` — final review player after successful export.
- `revision-07-145-review-mix.json` — narration/SFX provenance and mix hash; temporary mix WAV is removed after a successful render.

The workflow log is `projects/nancy-island/review/r07-2k-render-workflow.log`, also ignored. It is a background process so rendering may continue after an assistant response.

[Live render progress / final player](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/output/index.html) · [unchanged R07 live scene](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/?film=nancy-r07-clear-boarding).

## Render-start checkpoint (historical)

Fresh export binding: `eed5a9c34d2d195b075725c89590621864b6c3bcb6476c708fb756fefc1d64d7`. All 18 scene tests, 915 actual-browser vessel frames, 71 native captures / 18 deterministic pixel seeks, the complete narration playthrough / 71 paragraph seeks / all 252 worker caption cues / 28 SFX, and all 5,296 geometric camera poses passed. The fresh 48 kHz stereo mix has 28 effects, zero clipped samples and no new voice/music. Actual native frame rendering has started (not merely queued): 33 / 5,296 frames at this checkpoint. No final MP4 is available yet.

The sandbox uses software graphics and native 2K rendering is slow; the progress page reports a frame-derived estimate that can vary by scene. The render continues as a background process; it must not be stopped just because this response ends. Completion is reported by the workflow's final machine checks, not this checkpoint.

## Completed and opened

The workflow exited successfully after rendering every native frame and passing all final checks. The session monitor continuously observed the job, then independently streamed and verified the final MP4 SHA-256 before starting the rendered-video preview server. The actual MP4 was also opened in the file viewer.

- **File:** `projects/nancy-island/output/nancy-island-revision-07-2k-145-review.mp4`.
- **Resolution/rate/count:** native 1440 × 2560, portrait 9:16, 30 fps, exactly 5,296 decoded frames; no upscaling.
- **Duration:** 176.533333 s (2:56.53).
- **Size:** 205,888,608 bytes (~205.9 MB).
- **SHA-256:** `639c4a61dc3e26fc97db4f504b403436524be8d9c0113d1679323aaa1fc33e5a`.
- **Source binding:** `eed5a9c34d2d195b075725c89590621864b6c3bcb6476c708fb756fefc1d64d7`. All locked input hashes still match after rendering.
- **Codec:** H.264/yuv420p video and 48 kHz stereo AAC; original voice × 1.45 once, player 1×, 28 original procedural SFX, no music.
- **Full decode:** passed. All 5,296 downsampled decoded frames checked; zero blank frames.
- **Encoded audio measurement:** integrated input loudness −19.34 LUFS, true peak −5.51 dBTP. These are the encoded file's measured input values, not the loudnorm filter's hypothetical normalized output.
- **Browser:** actual MP4 playback advanced, 21 seek samples passed, normal end reached, HTTP byte ranges returned 206 with the expected byte count, no mobile overflow or browser errors.

[Open rendered video preview](https://3343-ioqi76dt2s4hvxhrk0z1b.e2b.app/) · [Download the MP4](https://3343-ioqi76dt2s4hvxhrk0z1b.e2b.app/nancy-island-revision-07-2k-145-review.mp4).

These are technical export results, not human listening/production approval or certified linguistic caption synchronization. Exact source/caption/voice bytes are preserved from the requested current version. The video, poster, mix/QA reports and private voice remain ignored rather than being published to Git.
