# Railroad — full rendered review and source analysis

The main preview plays the **complete exported reconstruction MP4**, not the 1.83-second opening proof and not the original source disguised as a remake. Full-timeline rendering was re-enabled at the user's explicit request after the previous draft was rejected.

**This remains a visual review draft, not an exact or approved recreation.** The opening uses an articulated mesh repair. Later scenes still use approximate graphic character artwork, cameras and staging. See **[RENDER_REVIEW.md](RENDER_REVIEW.md)** for decoded-media verification, 64 source/export frame comparisons and per-beat visual findings. Technical checks do not certify artistic fidelity.

## Open the live preview

```sh
cd editing/railroad-studio
npm ci
npm run dev
```

Open **port 3002** (server binds to `0.0.0.0`):

| Route | What it actually shows |
|---|---|
| `/` | Native player for the full rendered MP4, 64 timestamp buttons, explicit original/rendered comparison, download and verification facts |
| `/render-review` | Eight chronological comparison sheets: original source versus actual exported frames |
| `/reference` | Original-only workbench: all 32 beats, exact-PTS frame stepping, source observations, sampled evidence and production plan |
| `/reconstruction` | Full deterministic Three.js scene editor; slower than the native exported-movie player |
| `/reconstruction?opening=1` | Optional 0–1.83-second articulated opening proof; not the default preview |
| `/reconstruction.mp4` | Completed rendered movie only; missing/partial export returns 404, never a source-video fallback |

The main player has a single `<video>` element. Switching to the original replaces that player's media and explicitly changes its label, preventing doubled audio. Both mobile and desktop preserve 9:16 rather than stretching the picture. The main player does not build/render a WebGL scene during MP4 playback.

## Self-contained GitHub delivery

The requested full movie and its verification/comparison bundle are tracked in **`editing/railroad-studio/delivery/`**. GitHub's release-upload endpoint failed, so this is a deliberate, single-artifact exception to the normal ignored-output rule. All frame datasets, render intermediates and toolchains remain ignored. No unrelated generated movies were added.

After cloning/pulling this branch, `npm ci` and `npm run dev` are enough for full-MP4 playback: no Python, FFmpeg, Chromium or GitHub credentials are needed. At startup, the server verifies the bundled movie and comparison-ZIP hashes and safely restores the eight comparison sheets from that ZIP into ignored output. `publication.json` records the direct GitHub movie link and hashes.

Optional explicit bundle verification/restoration:

```sh
node editing/railroad-studio/fetch_render.mjs
```

The server prefers a locally regenerated completed movie if present; otherwise it serves the tracked bundle. The original reference remains the separately labeled tracked source video, never a fallback for a missing reconstruction.

## Rebuild media / source evidence

From the repository root (Python 3.11+ and Node 20+):

```sh
python3 -m venv .venv
.venv/bin/pip install -r editing/railroad-studio/requirements.txt
.venv/bin/python editing/railroad-studio/prepare_media.py
```

`prepare_media.py` checks the tracked original video hash, extracts AAC **by stream copy**, verifies every packet payload, prepares an ignored FFmpeg executable path, and copies tracked caption timing data into the local evidence workspace. No generated/replacement narration or music is used.

Optional complete original-source analysis (1,955 decoded pictures; 3,916 explicitly sample-held 60-Hz inspection ticks; 17 sequence sheets; 32 beats / 64 review windows):

```sh
.venv/bin/python editing/railroad-studio/analyze_source.py
```

A 30-fps source cannot supply 60 unique pictures each second. Of the 3,916 inspection ticks, 1,961 are explicit holds. `scene-plan.json`, `source-audit.json` and `PLAN.md` preserve the original preproduction baseline; their old “not started” fields are historical. Current state is in `production/status.json`, `publication.json` and the render review.

## Re-render the complete draft

Start the server first, then in another terminal at repository root:

```sh
RENDER_WIDTH=540 node editing/railroad-studio/render_production.mjs
.venv/bin/python editing/railroad-studio/verify_production.py
.venv/bin/python editing/railroad-studio/review_render.py
```

The renderer visits 1,958 deterministic 30-fps frames, captures only new scene imagery plus captions, pipes images directly into H.264 encoding, and stream-copies original AAC. A partial file is renamed to the public filename only after FFmpeg succeeds. Offline software rendering can take many minutes; native playback of the finished MP4 avoids that rendering cost.

The current review export is **540×960**, not the original 720×1280. The verifier decodes every frame, checks dimensions, duration, count, monotonic PTS and nonblank checkpoints, and compares all original AAC packet payload bytes. `review_render.py` then extracts actual source/export frames at all 64 review-window midpoints and writes eight comparison sheets, a JSON manifest and `RENDER_REVIEW.md`. Semantic observations are maintained separately in `review-notes.json`, never inferred from image hashes.

Ignored output files:

- `output/railroad-remake/railroad-reconstruction.mp4`
- `output/railroad-remake/railroad-reconstruction.render.json`
- `output/railroad-remake/railroad-reconstruction.verification.json`
- `output/railroad-remake/railroad-review-sheets.zip`
- `output/railroad-remake/render-review/` — poster, eight source/export comparison sheets and browser checks

## Production architecture and limitations

- `production/art.js`: material, geometry, texture and instancing primitives. Small canvas/random helpers are adapted and attributed to the requested clean upstream `codewithsiddique-04/3d-video-studio`, commit `f26f4d7f38cf2629072e5d93bf4a867d3b57fb75`.
- `production/opening.js`: articulated extruded costume, shallow graphic-faced head, volumetric striped cap, two-bone arm solving, physical saw/grips, rail profile and world-space contact markers.
- `production/characters.js`: later-scene graphic artwork rigs, front/profile/back variants, costumes, eye lines, poses and expressions. These remain visibly different from the source.
- `production/world.js` / `scenery.js`: connected canyon geography, tracks/bridges/cranes, locomotives/coaches, station/interiors, tools/calendar, measurements, newspaper, parasol, S-buckle and effects.
- `production/timeline.js`: 32 source-linked beats and 64 continuous review windows. These are **not a claim of 64 original hard cuts**. Camera coordinates are artistic approximations, not recovered source measurements.
- `production/app.js`: deterministic editor/offline frame API and audio-clock playback. Optional opening mode schedules only its enabled excerpt using Web Audio, so software-render stalls cannot let sound run beyond that excerpt.
- `render-player.*`: lightweight full-MP4 review player, independent of Three.js.

Unresolved: character/pose consistency across the opening-to-later-scene change, exact staging and attention, hand/prop details outside the opening, detailed material matching, source camera/lens solves and dissolve timing. Several scene changes remain hard cuts. No proposed overlay tolerance in `PLAN.md` has been certified.

## Checks

```sh
node --test editing/railroad-studio/tests.mjs
node editing/railroad-studio/check_workbench.mjs
node editing/railroad-studio/check_delivery.mjs
node editing/railroad-studio/check_movie.mjs
```

- Unit/integration tests: original hash, timeline/evidence coverage, reset scope, safe routes and byte ranges.
- Source browser check: original video/audio, exact frame navigation and responsive layout.
- Opening browser check: all 55 opening frames, articulated contacts, finite transforms, optional proof scope, aspect ratio and audio.
- **Movie browser check:** actual MP4 playback, complete duration, 64 review-window seeks, original/rendered separation, aspect ratio, mobile overflow and download/range support.

`RESET.json` records the previous reset. Rejected railroad implementations deleted in that reset have not been restored. No Git credentials are requested or stored in this project.
