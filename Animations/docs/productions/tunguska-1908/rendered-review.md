# Current version rendered — revision 04 review MP4

The user explicitly requested rendering this sound-design version, continuous monitoring to completion, and opening the encoded result in live preview. Rendering completed successfully with process exit code 0 after 344.55 seconds. Progress was logged throughout frame capture, H.264 encoding, narration/SFX mux, stream validation and full decode.

## Artifact

- `Animations/projects/tunguska-1908/output/tunguska-revision-04-review.mp4`
- 540 × 960, 9:16, H.264 / yuv420p, 30 fps, 3,416 frames.
- Duration: 113.866667 seconds. Existing narration lasts 113.856 seconds, followed by approximately 11 ms of silence to the final frame boundary.
- Stereo 48 kHz AAC at 192 kbps. Current narration rate remains effective 1.265× original; all 18 original sound events are included.
- Preview-default mix levels are preserved: narration 0.85; SFX bus 0.65, scaled by narration volume. No new narration, additional speed-up, normalization or limiting pass.
- 9,933,546 bytes.
- SHA-256: `f897326057f09a7fcc580ad3cf287fe75ec1f92da9f09ab05f566113cbe7fa68`.

## Render and validation

`render-review-audio.py` mixes the existing verified lossless narration with the verified procedural effects, resampled locally with FFmpeg. `render-review.mjs` uses the existing native Canvas capture and inspection contracts for every frame, encodes H.264, adds the stereo mix, checks bound sources before publishing, probes all encoded frames, fully decodes the resulting audio/video and measures encoded audio loudness. No per-frame inspection warnings occurred. Encoded audio measured -17.49 LUFS integrated and -2.66 dBTP true peak. Loudnorm was used for measurement only; its hypothetical normalized output was not written to the delivered video.

Actual browser checks passed: MP4 metadata, unmuted real playback advancement, HTTP byte ranges, seeks into three scenes with nonblank decoded video frames, normal playback end, and 390 px mobile layout without overflow. Detailed reports reside beside the ignored output. Current delivery summary is `Animations/deliveries/tunguska-1908/rendered-review-status.json`.

## Open the rendered video

```sh
node Animations/projects/tunguska-1908/serve-rendered-video.mjs
```

The server binds `0.0.0.0:3337` and serves a player whose video source is the actual MP4, not the live Canvas. The page has native video controls, a play button, a poster and a download link. It does not autoplay. The editable live scene review remains separately available on port 3336.

## Scope and unchanged production gates

This is a **user-requested encoded review of the current editorial version**, not a claim of approved production delivery. The standard final/narrated pipeline still lacks measured word timing and ordered production approvals. No words, approvals, human listening acceptance or reviewer identity were fabricated. The existing final-render gates were not changed or marked satisfied. The project manifest's `voice` / `words` remain null.

Generated video, mix and review assets follow the repository's existing ignored output/media conventions; no video or private narration was pushed to Git.
