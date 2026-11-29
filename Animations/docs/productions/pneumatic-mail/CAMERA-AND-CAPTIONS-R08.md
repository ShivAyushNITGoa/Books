# Pneumatic Mail — camera and captions revision 08

## Requested version

The user requested improved camera direction and a render, then removed all picture text except captions, moved those captions to the lower-middle, and explicitly requested rendering that version. The earlier interrupted render is not a deliverable.

- Existing timed caption wording, horizontally centered around 82% frame height.
- White lettering with dark outline/shadow; no top banner or footer.
- No visible in-world printed signs, dates, station names, map numbers, brands or technical labels. Sign anchors remain non-rendering objects so authored parent transforms remain valid.
- Clean preview centers the picture and transport; director metadata is not shown around it.
- One continuous global camera, one persistent illustrative city. No camera-dependent geometry hiding.
- Narration, exact 34-paragraph script, 48-beat timing and all 28 SFX events unchanged. Battle 09 / voice-09, pitch-preserving 1.10× original applied once, player 1×; no music.

## Camera changes

Permanent history teaching bench and dispatch pressure gauge avoid short explanatory detours to distant machinery. Street traffic and the permanent illustrative motor postal van receive deliberate framing. Planning-table stations fit across their explanation. The ending completes the carrier's existing outbound/return loop and returns to the opening dispatch counter instead of whipping across the entire city after the air plant.

Removed the post-interpolation camera-aim warp that caused abrupt angular pivots. Across all 3,181 frames:

| Geometric measure | R07 | R08 |
|---|---:|---:|
| Largest angular step (degrees/frame) | 33.6900 | 3.6314 |
| Largest eye step (scene units/frame) | 3.8521 | 2.6694 |
| Total eye travel (scene units) | 1316.7868 | 1124.7661 |
| Total angular travel (degrees) | 1425.1237 | 1075.1550 |

These are geometric measurements, not human motion-comfort certification. The city and machinery remain illustrative, not surveyed history or engineering.

## Validation and export

- 53 project tests passed, including caption-only treatment and camera/framing regression tests.
- Current source binding: `616d66321166051552156f36eabc0ab77b7220084e27acbbf685f8caa0124948`.
- Native scene preflight: 3,181 poses, zero warning/failure frames, 240 image samples and 48 pixel-deterministic midpoint seeks.
- Output contract: 540 × 960 portrait, 30 fps, 3,181 frames, 106.033333 seconds; H.264/yuv420p and 48 kHz stereo AAC.
- Unchanged master VO SHA256: `0f8491319ebd60e04a5c68a59843eed1d2860d2ff0794fe0c6745991736b92b6`.
- Review mix peak: 0.601412626; zero clipped samples; narration gain 1, SFX level 0.65. Ten silent samples pad the master to the frame-aligned timeline; no narration time stretch is added.

Render progress and eventual encoded-video evidence are project-local under `projects/pneumatic-mail/output/`. A running job is **not** evidence of a completed MP4. The authoritative completion record is `revision-08-render-report.json`, followed by `rendered-video-browser-check.json`. The render script requires a fresh matching preflight, verifies bound source/media bytes before and after capture, validates all captures, checks encoded stream contracts, decodes every frame and checks for blank decoded frames and unsafe encoded audio peak.

This is an explicitly requested review export, not human-approved production final. No measured word alignment, human listening acceptance or production approval is fabricated; existing engine approval gates are unchanged. Frozen `Animation/` sources remain untouched. Required voice/media are not newly published to Git.

## Completed artifact

- `pneumatic-mail-revision-08-review.mp4` — 35,019,526 bytes, 106.033333 s.
- SHA256: `0a11f2c8dd518546145dfff0b602304cc5a011334910e614bcc9c92e1ccbe77d`.
- Render completed in 1889.54 s. All 3,181 encoded frames decoded successfully; zero blank decoded frames.
- Actual MP4 browser check passed: byte-range requests, audible/unmuted playback advancement, 12 seek samples, normal end and mobile layout without overflow; no browser errors. This is technical playback validation, not a human listening approval.
- [Watch rendered MP4](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/output/index.html).
