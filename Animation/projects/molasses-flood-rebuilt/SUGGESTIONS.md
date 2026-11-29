# Suggestions — review of the rebuilt Molasses Flood film

Feedback from a full read of the project (runtime, tools, tests, CI, delivery) plus
live measurement in the Preview Studio. Nothing here is required for the delivered
MP4 to stand; these are improvements ranked by value. Items marked **[done]** were
implemented alongside this review in the preview change.

## What is already strong

- **Deterministic, dependency-free runtime.** `film.js` + pure modules, no build
  step, no external API calls, shared narration asset (no duplicated 19 MB FLAC).
- **Genuine pre-render gates.** `cameraAudit()` and `browser-check.mjs` run before
  any frames are captured; `finalize.py` re-verifies every source hash.
- **Honest delivery records.** `QA.json`, `FRAME_AUDIT.json`, `REVIEW.md` and the
  ten-point `ANALYSIS_AND_FIXES.md` ledger document limits instead of hiding them.
- **40 focused tests** (route continuity, geometry math, motion scheduling) that
  run headlessly in <2 s.

## High value

1. **The fast camera stretches deserve one more smoothing pass.** The audit passes
   (`minSpeed 0.085 u/s`, ratio 187) but the timeline sparkline shows six hot runs
   (>9 u/s), listed in the studio's Audit tab: 41.67–43.58 (peak 11.2),
   145.00–145.83 (9.8), 170.46–171.63 (11.5), 178.79–179.04 (9.1),
   **195.83–197.88 (15.8)** and **202.04–203.54 (13.4)** — the last two are the
   cleanup-to-accountability transfer the ledger already flags (s38/s39). Adding
   one intermediate position key inside each of those two windows would cut the
   peaks to ~9 u/s without touching beat timing. `direction/camera.js` is a hashed
   input, so this needs a re-export cycle — worth it only if a v2 is planned.

2. **CI never runs this project's tests.** `.github/workflows/animation.yml` runs
   the kit suite (`npm --prefix Animation test` = 52 tests) and the story/other
   project browser smokes, but not `projects/molasses-flood-rebuilt/tests/*.test.mjs`.
   `finalize.py` demands them locally, so a green CI can still mask a broken
   project suite (and vice versa). Suggested step, ~5 s, no dependencies:

   ```yaml
   - name: Rebuilt molasses project unit tests
     run: node --test Animation/projects/molasses-flood-rebuilt/tests/*.test.mjs
   ```

3. **`render.mjs`'s default `--out` disagrees with `finalize.py`.** A bare
   `render.mjs` writes `molasses-flood-clean-720p.mp4`, but the finalizer asserts
   `output/molasses-picture.mp4` and fails with "Render picture and mix audio
   before finalizing". Either default to `molasses-picture.mp4` or have `finalize.py`
   accept the clean name — one line in one of the two files removes a footgun.

4. **`voiceoverSha256` was never verified by a test.** The hash sits in
   `narration.json` but nothing compared it to the shared FLAC, so silent drift in
   `../molasses-flood/delivery/voiceover.flac` would only surface as a failed mux.
   **[done]** — `tests/preview.test.mjs` now re-hashes the file and asserts the match.

5. **`server.mjs` did not know `.flac`.** The shared static server's MIME map had
   `.mp4/.mp3/.wav` but not `.flac`, so the voiceover was served as
   `application/octet-stream` (browsers tolerated it; stricter clients would not).
   **[done]** — added `'.flac':'audio/flac'`.

## Medium value

6. **No live preview before committing to a render.** Reviewing meant either
   opening `index.html` with devtools or running Playwright/`--review` (minutes,
   needs Chromium + ffmpeg). **[done]** — `preview.html` now provides the full
   pre-render studio: frame/beat stepping, scrub timeline with waveform + camera
   sparkline, live telemetry, in-browser `cameraAudit()`/`inspectWorld()`, still +
   41-frame contact sheet (same sample times as `render --review`), exact
   `render.mjs` command builder, and A/B against the delivered MP4.
   `serve.mjs` now prints the studio URL first.

7. **`serve.mjs` printed one URL for two entry points.** The source player and any
   future tooling page were indistinguishable in the terminal. **[done]** — it now
   prints both (`Preview Studio:` / `Source player:`).

8. **`index.html` has no link back to the studio.** One-way linking (studio →
   player) was chosen deliberately: `index.html` is a hashed render input, so
   adding a link would change its `sourceSha256` and force a re-export. If a
   re-export ever happens anyway, add `<a href="preview.html">Preview Studio</a>`
   next to the CC button for symmetry.

9. **The dry-run gap is only partly closed.** `render.mjs --dry-run` still does
   not exist (the README documents this limitation). The studio's Audit tab now
   covers the two things a dry run would check — camera audit + world inspection —
   in-browser, but a true `--dry-run` flag that runs `browser-check.mjs` and exits
   before spawning ffmpeg would still help unattended pipelines.

10. **Contact sheets required a full render pipeline.** `--review` needs Playwright
    *and* ffmpeg installed just to look at 41 PNGs. **[done]** — the studio's
    Capture tab produces the identical sheet in-browser (same `sampleReviewTime`
    formula, now unit-tested against `render.mjs`'s expression for all 41 beats).

## Low value / observations

11. **`amplitude.json` had no consumer.** The prior project's RMS data sat unused;
    the studio now fetches it directly for the timeline waveform (a test confirms
    no other file references it). If the waveform proves useful, consider promoting
    a shared `waveform.json` into the kit.

12. **`finalize.py` asserts the exact string `'# pass 52'`** for the repository
    suite. Adding any kit test breaks the finalizer even when everything passes.
    Prefer `'# fail 0'` plus a parsed count ≥ 52 (the project-suite assertion
    already does the loose form).

13. **Default range render name.** `render.mjs` without `--out` produces
    `molasses-flood-clean-720p.mp4` (see item 3). The studio's planner always
    emits an explicit `--out`, which sidesteps it for new commands.

14. **The41-beat table duplicates data already in `beats.json`.** Fine for a
    static page, but if beats ever move mid-project, the table is rebuilt from
    `getShots()` at runtime — no second source of truth was added.

15. **Repo weight.** The checkout is ~1.4 GB largely from locked originals, the
    75.8 MB delivery MP4, and sibling-project media. All required by the lock and
    QA chain, so this is informational: Git LFS or a release-asset mirror would
    shrink clones if that ever matters.

## Applied after review (user-directed revision)

The user then directed a concrete revision; these items from the list above
(and new findings from the deep object pass) are implemented in this change:

1. **Navigation HUD removed, captions kept** *(was: studio addition)* —
   `ui/overlay.js` now draws subtitles + vignette only. The geography
   minimap, title/phase banner, progress bar, disclaimer strip and the
   "BEFORE THE FAILURE" title card are gone from the main display.
2. **1.2× delivery** *(new)* — `speed.js` is the single constant. `film.js`
   plays the shared FLAC at 1.2× (visuals follow automatically because they
   are keyed to `audio.currentTime`), `render.mjs` samples narration time
   `f·1.2/24` per frame (4453 frames), and `finalize.py` muxes the lossless
   mix with `atempo=1.2`, scales the SRT sidecar, poster seek and review
   frame indices. All authored timelines stay in narration time, so sync is
   exact. Unit-tested end to end.
3. **Camera floor raised** *(from suggestion 1, partial)* — the six
   near-stationary stretches were re-keyed into continuous sweeps: minimum
   speed 0.085 → 0.377 u/s (0.45+ at 1.2×), zero frames below 0.3, max step
   0.66 < 0.75, speed ratio 42. Peaks (15.8 u/s) kept. Plus a **speed-reactive
   FOV** (41°–53.5°) in `film.js` for perceived pace without breaking the
   audit. Remaining suggestion-1 work (cutting the >9 u/s peaks near s38/s39)
   still needs a re-export cycle if desired.
4. **Paint reveal fixed** *(mismatch)* — the brown-paint stripes used to pop
   in fully at t=70 while the roller sat at one spot; the roller now sweeps
   the stripe span over 70–76 s and each stripe appears under it, matching
   the review ledger's "paint following the tank skin".
5. **Demonstration pour fixed** *(mismatch)* — the water stream never showed,
   the molasses drops never showed (wrong gate + water-colored beads), and
   the spoons hovered in mid-air all film. Now: spoons rest in their cups,
   lift and pour both liquids with correctly colored droplets only during
   the narrated viscosity demo (121.75–132.5 s).
6. **Horse actually flees** *(incomplete visual)* — it idled in the molasses
   through the cold open and the inundation. `horseTravel()` (shared with the
   escape-lane regression test) now has it bolt up the street after the
   rupture, already escaped during the cold open, and glide back smoothly
   during the explicit rewind.
7. **Rupture rubble** *(enhancement)* — twelve deterministic steel fragments
   burst outward with the tank and persist on the ground (including the cold
   open) as failure evidence.
8. **Telegraph line** *(enhancement)* — poles, crossarms, insulators and
   sagging double wires along the west sidewalk add period silhouette and
   foreground parallax; camera flyovers were clearance-checked.
9. **`voiceoverSha256` verified** *(suggestion 4, done earlier)* —
   `tests/preview.test.mjs` re-hashes the shared FLAC.
10. **CI gap still open** *(suggestion 2)* — `.github/workflows/animation.yml`
    still does not run this project's test suite; the proposed step is above.

## How to verify the preview change

```sh
node --test Animation/projects/molasses-flood-rebuilt/tests/*.test.mjs   # 51 pass
node --test Animation/tests/*.test.mjs                                   # 52 pass
node --test Animation/projects/molasses-flood/tests/*.test.mjs           # 7 pass
node Animation/projects/molasses-flood-rebuilt/tools/serve.mjs           # open printed URL
```

The studio adds only untracked-by-the-manifest files (`preview.html`,
`preview.js`, `tests/preview.test.mjs`, this document) — `source-manifest.mjs`
fingerprints and `delivery/QA.json`'s 19 `sourceSha256` entries are unchanged,
and a test asserts exactly that (19 keys, no `preview.*`).
