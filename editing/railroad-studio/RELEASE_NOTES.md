# GitHub delivery — full rendered review draft

Complete newly rendered review movie for **Why Perfect Railroads Don't Work**.

- 65.266667 seconds, 540×960 H.264, 30 fps, 1,958 frames.
- All 2,809 original mixed AAC packet payloads are byte-identical; no replacement narration, music or added sound.
- All video frames decoded successfully; 64 review windows tested in the native MP4 player.
- Eight comparison sheets cover all 64 window midpoints using actual exported frames versus the supplied reference.

**This is a review draft, not a faithful or approved final recreation.** Visual analysis identifies significant differences in character rigs, camera/staging, source actions, materials, transitions and the ending. Technical verification does not certify likeness. The original is 720×1280; this review export is 540×960.

Files included under `editing/railroad-studio/delivery/` (release-asset upload failed):
- `railroad-reconstruction.mp4` — complete rendered draft.
- `railroad-reconstruction.verification.json` — decoded-video and original AAC-payload verification.
- `railroad-reconstruction.render.json` — offline render metadata.
- `railroad-review-sheets.zip` — eight labeled source/export comparison sheets, poster and JSON analysis.
- `movie-browser-check.json` — actual full-MP4 playback/seek/viewport checks.

Source, preview setup and full per-beat written review are on branch `arena/ff207b7a-books`, under `editing/railroad-studio/`. Run `npm ci` and `npm run dev` there. The single required delivery bundle is tracked; the server verifies it and restores comparison sheets automatically. All render caches and source frame datasets remain ignored.

MP4 SHA-256: `98dec78ba5144a2b01736c4746987783ced3c3df6f3f428c872c151acf415f22`.
