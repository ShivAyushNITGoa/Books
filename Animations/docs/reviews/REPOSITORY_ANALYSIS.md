# Books repository: source verification and production architecture

Reviewed: 2026-11-25. This is a source/code and saved-evidence review, not a new full-film visual or listening approval.

## 1. Requested source and import outcome

- Requested directory: `Animation/` on GitHub branch `arena/f575cde5-books`.
- `git ls-remote` resolved that branch to `653206fdd3e351fd42a7bbf4c3fe1ea4567dd848`, which is already the starting commit of the current working branch, `arena/ee0ab61f-books`.
- There was therefore nothing missing to pull. No branch switch, merge, reset, dependency installation or additional media download was needed.
- Enumerated the requested commit with `git ls-tree -rz` and compared every selected working-tree file with its source Git blob using `git hash-object --no-filters`.
- Result: **521/521 non-audio/video/image files present and byte-identical; zero missing or changed files.** This includes code, scripts, JSON, SRT, CSV, Markdown, license notices, package metadata and bundled font dependencies.
- The source has **745 tracked files under `Animation/`**, including **224 audio/video/image files**. Existing media was already in the supplied checkout and was neither downloaded again nor removed. Removing it would break historical deliveries, runtime resources and frozen integrity checks.
- The original checkout had 947 tracked files overall. This report is the only intentional addition from this review; production source and protected archives are unchanged.

Media classification for the comparison excluded common audio, video and image suffixes, including MP3, MP4, WAV, FLAC, OGG, M4A, AAC, Opus, MOV, WebM, MKV, JPEG, PNG, GIF, WebP and SVG. Fonts were retained as runtime dependencies. This is verification of an existing checkout, **not** a claim that the workspace is now media-free.

## 2. What this repository actually is

This is a collection of authored video-production pipelines and episode archives, not one application or a universal text-to-video model. There are four main systems:

| Area | Purpose | Main entry points |
|---|---|---|
| Root `build_video.py` | Older TV6 image/SRT/voiceover assembly | Fixed episode-oriented Python/FFmpeg builder |
| `editing/` | Portable Talk2Society per-episode image editing kit | `build_video.py`, `gen_cue_classes.py`, `split_parts.py`, `verify_parts.py` |
| `psychology-of-human-attraction/` | Original Next.js studio and several browser-animation experiments | `src/app/studio.tsx`, `public/studio/`, `public/classroom-v2/`, `render/render.mjs` |
| `Animation/` | Protected approved reference, reusable engines, custom authored films and production QA | `AGENTS.md`, `engine/`, `story/`, `projects/`, `tools/` |

Root audio files, the Dario reference video and the ZIP are input/archive resources rather than executable application layers. `downloads/prompt-and-plugin/` contains an image-prompt reference, not a plugin service. Vendored Three.js/postprocessing code is third-party infrastructure, not bespoke project logic.

### How the older image-editing pipeline works

`editing/` uses SRT cue windows as the editorial authority: one image per cue, with a master voiceover. Its advanced builder adds class/energy-driven motion, saliency-based framing, within-cue punch-ins, grades, grain, light sweeps and transitions while preserving cue ownership. `gen_cue_classes.py` derives chapter/host/word/soft/punch/story classes and voice-energy hints. `split_parts.py` and `verify_parts.py` handle delivery-size parts and checks.

This remains image-based editing, distinct from moving characters through a depth-tested Three.js scene. The editing kit's raw-VO/no-music/no-burned-caption rules belong to that workflow; later animation films have their own approved narration, effects and caption contracts. Do not apply either set of rules indiscriminately to the other.

The root TV6 builder is older and more fixed-path than the portable `editing/` implementation. It should not be mistaken for the entry point for current animated films.

### How the original Next.js studio works

The app page mounts `Studio`, which previews browser scenes and uses relative `/api/render` endpoints. A POST starts a detached Node renderer; metadata and progress live in filesystem JSON files under `renders/`. GET lists/polls jobs, and `/api/render/[id]/file` serves finished MP4/SRT downloads with streaming/range support. The job helper checks whether the renderer PID is still alive.

Although the package retains PostgreSQL/Drizzle dependencies and configuration, the current database schema exports no tables. Render jobs are **filesystem/PID based**, not a database-backed durable queue. There is a Python Playwright exporter as well as the Node exporter.

## 3. Animation architecture: separate generations, not one interchangeable engine

Read [Animation/AGENTS.md](../../sources/books/Animation/AGENTS.md), [README](../../sources/books/Animation/README.md), [PROJECT_FORMAT](../../sources/books/Animation/PROJECT_FORMAT.md) and [STYLE_GUIDE](../../sources/books/Animation/STYLE_GUIDE.md) before editing.

### A. Protected approved reference: `Animation/locked/`

This preserves the approved Refined Edition sourced from commit `4f52b6d`. `locked/manifest.json` records bytes and SHA-256 hashes, including original paths under `psychology-of-human-attraction/`. `tools/verify-lock.mjs` checks bundled files and originals; `--base` also detects changes to the locked directory relative to a Git commit.

**Never fix a lock failure by changing its manifest or silently restyling the original.** New productions belong outside the archive. This is a byte-integrity mechanism, not proof of GitHub branch protection or aesthetic approval.

### B. Reusable classroom engine: `Animation/engine/`

- `project.js`: dependency-free validation, timing/interpolation and caption/SRT helpers shared between browser and Node.
- `project.schema.json`: editor schema; runtime checks additionally enforce cross-field/time/prop constraints.
- `world.js`: Three.js dimensional classroom, illustrative characters, poses, narration-driven mouth envelope, native output canvas and captions.
- `project-v1`: one/two actors, a small explicit action vocabulary, camera keys, captions, optional local media and Foley.
- `tools/project-builder.mjs`: script-to-starter-plan conversion. Speaker markers and word weights create approximate timing, not semantic story understanding or speech recognition.
- `tools/cli.mjs`: `init`, `prepare`, `validate`, `serve`, `render`; protects existing projects and restricted output locations.

The room persists. It has no general collision solver or automatic choreography. The importer generates a starting point, not a finished custom movie.

### C. Generic story-world prototype: `Animation/story/`

This is a separate `story-v1` format, not classroom JSON. It allows casts, multiple scenes, world foundations, props and simple actions. Its renderer is Canvas 2.5D with an oblique projection and object-level painter sorting, not the later films' full z-buffered Three.js architecture.

`story/tools/prepare.mjs` prepares narration, measured scene boundaries, mix/envelope and estimated phrase captions. `story/tools/tts.py` uses pinned local eSpeak NG as a baseline; it is not the source of the later user-selected production voices. Existing scene audio can also be supplied.

The railway and space-garden demos demonstrate an executable workflow. Documentation explicitly does **not** establish them as accepted visual-quality benchmarks. New complex mechanisms require actual new painter/rig/validation code, not just prose in JSON.

### D. Bespoke film productions: `Animation/projects/<slug>/`

The later films are authored modules with their own world, cast, direction, audio and QA contracts. Most do not run through the generic story schema. A common structure is:

```text
index.html                 preview shell, controls and local fonts
film.js                    scene/camera/light setup, absolute-time render, playback/export API
direction/                 semantic beats, shots, eye/aim routes and action timing
world/ or environment/     geography, persistent sets, machinery, water and atmosphere
cast/                      character geometry, route sampling, gait, IK and interaction
ui/                        captions, labels and overlays
narration.json             measured narration/chapter timings and source identity
audio/                     original takes, envelopes, effects and attribution
tools/                     preparation, preview checks, rendering and finishing
tests/                     project-specific contracts (where present)
delivery/                  selected published files and historical QA/provenance
```

Older films combine these responsibilities in fewer large files. Repeated filenames do not imply drop-in compatibility between projects.

## 4. How a custom film is built end to end

### Timing and editorial authority

The supplied script/SRT and selected voice take precedence. Later workflows assemble approved original takes, apply a single approved pitch-preserving tempo transformation, then derive captions, chapters, actions and narration envelopes. Frame-aligned duration avoids fractional final picture frames. Caption methods differ by project: exact supplied SRT, pause/word-weight estimates, or acoustic forced alignment. These must not be described as equally precise.

### World and mechanisms

Geometry is largely procedurally authored from primitives, custom meshes, textures and shaders. Detailed infrastructure is built explicitly: roads, coasts, buildings, boats, valves, cables, spacecraft and prop connections. Shared physical coordinates and named ports prevent independently modeled endpoints from floating apart. Static geometry is batched/instanced where appropriate; dynamic pivots stay independent.

### Cast and motion

Later `cast/actor.js` implementations use rounded bodies/heads, face parts attached to the head, limb segments and analytic two-bone IK. `cast/motion.js` samples world-space routes, accumulates traveled distance and derives gait from distance/speed rather than just oscillating limbs while the root stands still. Stationary routes should stop walking. Prop contact, grounding, gaze, facing and silhouettes need both checks and rendered inspection.

### Camera and state

The common design is **absolute-time deterministic evaluation**: `window.setT(t)` produces a frame without replaying all earlier frames. Water, particles, pose and world state should agree after forward/backward seeks.

Camera eye and attention are separately authored. Depending on the film, direction uses continuous Hermite/bounded curves and quaternion transport, or explicit cuts between short corridors. Continuous position is not enough: angular flips, bank, terrain/wall penetration, bad scale changes and occluded subjects need independent checks. A no-cut black-box film and a fast-cut Beringia film intentionally have different camera contracts.

### Browser playback and export

`film.js` generally renders WebGL picture into a native-size 2D composition canvas, then draws captions/overlays. Preview playback follows `audio.currentTime`; offline export calls `setT(start + frame/fps)`. Readiness flags such as `renderSafe` prevent capture before runtime assets are loaded.

`tools/server.mjs` serves local assets on `0.0.0.0`, supports GET/HEAD/ranges and cache revalidation, and checks resolved paths. Browser-facing assets use same-origin URLs. Loopback URLs inside a headless renderer are internal capture connections, not browser-facing API configuration mistakes.

Playwright captures frames; FFmpeg encodes H.264/yuv420p and, where requested, AAC. The more mature project exporters include backpressure, failure propagation, temporary outputs, per-frame telemetry and source fingerprints. Some newer experimental scripts use disk image sequences instead; that has a different disk/capture tradeoff and does not automatically inherit the mature pipeline's safeguards.

### QA and delivery

Validation has separate layers: pure timing/math tests; real-browser asset/WebGL/seek checks; visual/temporal preflight; source freeze; full capture; encoded-file decode/frame/audio checks; sampled compressed-picture/listening review; recipient-access verification. Technical passes are not user approval, and source previews are not proof of a completed encode.

Large final renders belong in ignored output/artifact storage, not forced into Git or severely compressed merely to fit a Git object limit.

## 5. Project evolution and what each project teaches

Statuses below follow the repository's recorded review history. Completed delivery does not imply artistic acceptance.

| Project | Construction and significant lesson | Recorded status / boundary |
|---|---|---|
| `alexandria` | Bespoke ancient harbour, continuous subsidence/underwater ruins, cutout cast, 15 authored four-second shots; `art.js`, `set.js`, `timeline.js`, `batch.js`, `film.js` | 60 s portrait; original silent clean/captioned editions, then separately requested narration. Keep these editions distinct. |
| `black-box` | First continuous-camera recorder explainer | Rejected: overly linear/one-sided, centre-pinned, apparent intersections. Historical source/voice resources, not a benchmark. |
| `black-box-rebuilt` | Better all-side framing, camera fitting, recorder/character envelope and silhouette checks | Also rejected as a geographic solution: a pavilion is not multiple real locations. |
| `black-box-locations` | Separate factory, forest, seabed, harbour and airport; actual factory-door exit | Partial improvement, not full approval. Small forest and disconnected terrain plates remained weak. |
| `black-box-journey` | Shared 8.5 × 8.4 km land/bathymetry field, mixed regional forest, winding coast/river, connected roads and quaternion-aware continuous camera | 65.041667 s portrait using unchanged script/voice. Better reference for continuous geography; travel is explicitly time-compressed. |
| `bulbous-bow` | Detailed ship, sea/wave explanation, pond, basin, lab and cargo terminal | 205.25 s portrait. Latest project direction prefers calmer one-sided ship views, not repeated circling. Wave interaction is illustrative, not CFD. |
| `molasses-flood` | First narrated historical district production; separate accuracy ledger | Rejected first delivery. Keep the historical corrections, not the failed staging. |
| `molasses-flood-rebuilt` | One connected district, persistent inundation, actual root travel, distance gait/IK and moving continuous eye/aim | 222.666667 s. Stronger reference for persistent state, physical continuity and motion regression gates, not proof of full reference parity. |
| `carrington-event` | Expanded spherical-Earth/ground world, enclosed rooms/doorway paths, detailed machinery/spacecraft, original-take retime, routes, audio and mature native export/finalization | Current contract 2560×1440, 24 fps, 6,793 frames, 283.041667 s, voice-04 at 1.2×. Native-2K QA/review is retained; oversized final render was untracked. The tracked 720p film is an earlier revision. |
| `aral-sea` | 37 semantic beats, 151 shots across 23 used setups; real geographic base, dated illustrative retreat states, acoustic word captions, licensed external effects | 310.791667 s / 7,459 frames. Current executable camera uses 56-frame ceiling, scale .4 and smoothstep. Revision documents are inconsistent; no new full-export completion is established by this review. |
| `beringia-crossing` | Ten Ice Age/migration setups, 23 narration segments, 319 short shots, inherited actor/water/caption infrastructure | Source timeline uses 40-frame ceiling, scale .9, smoothstep and declared 1.15× voice-05 narration. Missing handoff/production records and reproduction issues need attention before final production. |
| `character-style-test` | Five-second flat Canvas engineer test | Explicitly rejected. Do not extend it as the desired visual template. |

Important historical reading: [black-box production lessons](../../sources/books/Animation/story/PRODUCTION_LESSONS.md), [journey analysis](../../sources/books/Animation/projects/black-box-journey/ANALYSIS.md), [molasses correction ledger](../../sources/books/Animation/projects/molasses-flood-rebuilt/ANALYSIS_AND_FIXES.md), and [Carrington improvement history](../../sources/books/Animation/projects/carrington-event/IMPROVEMENT_HISTORY.md).

## 6. Latest visual direction overrides older defaults

[AGENTS.md](../../sources/books/Animation/AGENTS.md) and the latest section of [STYLE_GUIDE.md](../../sources/books/Animation/STYLE_GUIDE.md) prioritize the supplied **Dario character AND camera reference** for new reference-led work:

- Rounded pale dimensional heads, small bean torsos, clustered hair, thin tubular limbs, rounded hands/shoes and simple head-attached facial marks.
- Coherent front/three-quarter/profile/rear identity; no whole-character flat billboard or realistic-human anatomy.
- Perspective/parallax, purposeful task interactions, motivated short arcs/height changes/prop inserts, and **quick transfer → readable settle → action** pacing.
- Warm dimensional sets, soft shading/occlusion and restrained contours rather than thick flat-vector treatment everywhere.

The reference analysis and frame-atlas evidence already exist under `Animation/references/dario-character-camera/`. I reviewed the written analysis, not a new frame-by-frame viewing of that media. Existing volumetric actor code is useful material, but is not evidence that a new Dario-style sample has been approved. Neither the rejected engineer nor arbitrary older camera defaults should be reused without this distinction. Protected originals remain unchanged.

## 7. Reusable pieces versus project-specific code

**Ready to reuse with tests and a new brief:**

- `engine/production/rounded-route.js`: bounded rounded routes with exact endpoints; caller supplies Three.js and connection geometry.
- `engine/production/timing.js`: originals-first tempo/frame planning, cue retiming and chapter-relative effects scheduling.
- `tools/production/provenance.mjs`: explicit SHA-256 input snapshots, verify/diff and path/overwrite safeguards.
- `templates/film-production/`: brief/input/production/acceptance templates; these are not already-passed reports.
- Shared server, local media utilities, validation/SRT helpers and lock guard.

**Adapt deliberately, do not blindly execute:** Carrington render/finalize/audio tools, black-box geographic/camera code, molasses cast/gait, and Aral/Beringia shot/caption systems. They contain story IDs, scale assumptions, source lists, output locations and test thresholds. Some are copy-derived and have drifted. The repo has no single stable plugin interface making every film interchangeable.

## 8. Concrete findings and maintenance risks

### High priority: Beringia narration timing is not reproducibly assembled as documented

`projects/beringia-crossing/tools/assemble_narration.py` declares inter-segment `PAD = 0.25`, but its concat list contains **only MP3 segment files** and FFmpeg stream-copies them directly. It does not insert the declared silence. Nevertheless, metadata advances `cursor` by `PAD / SPEED` after every segment, including the last, and derives final duration from that cursor rather than the measured encoded voice duration.

That means the rebuild algorithm assigns time for pauses it does not add. This is a source-level reproduction bug; this review did not decode/listen to the existing MP3 to certify its current audible offset. Before rebuilding, measure/decode original takes, insert actual sample-counted silence if intended, apply tempo once, align the final master to frames, and regenerate downstream timing/captions/mix from that verified master.

The existing declared duration is `514.304348` seconds while `12343 / 24` is `514.2916667` seconds: approximately 12.68 ms discrepancy. This is separate from the potentially cumulative pause issue.

### High priority: Beringia is not yet a portable, fully documented production handoff

- Assembly, effects mixing and caption alignment hard-code an encoder beneath `Animation/output/install-check/node_modules/ffmpeg-static/ffmpeg`; that ignored path is absent here.
- `README.md`, `DIRECTION.md`, standalone `script.txt` and `production.json` are absent. The transcript does exist in `narration-segments.json` and `narration.json`; absence of a separate script file does not mean the words are lost.
- `index.html` links a nonexistent `DIRECTION.md`.
- `audio/external/CREDITS.md` still uses Aral-specific language and points to local full-license filenames that are absent in that Beringia folder. Copies exist in the Aral project, but this folder is not self-contained as its credits imply.
- The word aligner can fall back to uniform word distribution. Do not represent every resulting word boundary as a successful acoustic alignment; add per-segment method/fallback reporting before relying on it.
- There is no dedicated Beringia unit-test file in the tested suites. Existing browser-check scripts are not a substitute for a recorded successful current run.

### Medium priority: Aral metadata/documentation drift

`SOURCE_GUIDE.md` identifies revision 8 but mixes obsolete 40-frame/constant-velocity statements with the current 56-frame setup. `production.json` still labels revision 7 and 176 corridors; the executable `direction/timeline.js` exports `MAX_SHOT_FRAMES=56`, `SPEED_SCALE=.4` and evaluates smoothstep. Tests retain some older revision names. Current computed output is 151 shots, 23 used scenes, maximum 56 frames, contiguous through frame 7,459.

Use executable code plus matching source-hashed evidence to resolve current behavior, then synchronize the documents in a separately authorized maintenance change. Do not infer a new finished full export from an exporter file or an old preview clip. The stored production metadata explicitly gates full rendering on preview/user direction.

### Medium priority: current CI does not cover all the project tests

`.github/workflows/animation.yml` runs the top-level Animation suite and lock guard. Its browser job covers the story prototypes, Alexandria and black-box variants. It does **not** run all `projects/*/tests/*.test.mjs`, nor browser checks for every later film. Carrington, molasses rebuild and bulbous-bow have valuable additional unit tests that must be run explicitly or added to a future CI maintenance change.

### Additional operational risks

- The original Next.js app has no tracked npm lockfile, unlike `Animation/`. Reproducibility is weaker there; no app build/typecheck was performed in this review.
- Its filesystem/PID job manager is suitable as a local tool, not automatically a production multi-user queue. Admission control is not atomic, status is host/process dependent, and deployments need separate authentication/resource/isolation design.
- Many source files are densely compressed into long lines, and project tools/rigs are duplicated. This raises review and divergence risk. Extract shared functionality only with behavior-preserving regressions and without rewriting historical releases.
- Old documents contain session-specific `/tmp` browser/library paths. Those binaries are not bundled and were not present here. Use explicit configured tools rather than assuming old sandbox state survives.
- `editing/COMMANDS.md` includes an old `git reset --hard` recovery recipe against another branch. It is historical documentation, **not** a safe instruction for this session. It was not executed.
- A naive import scan flags imports inside `page.evaluate` in the rebuilt-molasses browser checker as missing relative to the Node script. Those imports execute in the project page context and are not confirmed missing modules; do not “fix” them on that false-positive basis.
- Saved delivery QA describes historical runs. It must not be relabeled as freshly reproduced validation. Current media exclusion also means no new native render was acquired.

## 9. Verification actually performed in this review

| Check | Result |
|---|---|
| Remote source branch identity | Matches starting commit `653206fdd3e351fd42a7bbf4c3fe1ea4567dd848` |
| Non-audio/video/image source blob comparison under `Animation/` | 521 checked, zero missing, zero changed |
| `npm --prefix Animation test` | **95 passed**, zero failures/skips |
| `node --test Animation/projects/*/tests/*.test.mjs` | **132 passed**, zero failures/skips |
| `node Animation/tools/verify-lock.mjs --strict-originals --base 653206fdd3e351fd42a7bbf4c3fe1ea4567dd848` | **Pass**, 40 bundled entries and all 20 originals checked |
| Python syntax compilation without executing production scripts | 46 files passed |
| `node --check` on non-vendor JS/MJS source | 252 files passed |
| Aral/Beringia shot-plan evaluation | 151/319 shots respectively, no integer-frame gaps |

Environment: Node `v22.22.3`, Python `3.11.2`. No system FFmpeg or Chromium/Chrome executable was found on PATH. No dependencies, browser binaries or media were downloaded. Consequently **no new browser/WebGL test, encode, full-file decode, audio loudness check or manual full-film viewing/listening is claimed**. These passing source checks do not resolve the Beringia reproduction findings above.

## 10. Practical guidance for the next project

1. Lock the new script, selected narration/original takes, latest approved tempo, aspect/resolution, camera requirements and explicit rejects. Never assume a prior project's settings are universal.
2. Choose the correct architecture: classroom for a classroom brief; custom Three.js world for a serious new authored film; image editor only for an explicitly image-led episode.
3. Build persistent story geography and meaningful mechanisms. Carry forward grounding, distance-driven gait, named-port connections, correct facing and world-state continuity.
4. For a new character/camera sample, follow the Dario override and demonstrate depth, multiple views, prop contact and motivated transfer/settle pacing before a long render.
5. Derive time from actual audio samples/frame boundaries. Preserve originals, apply approved tempo once, report caption alignment method and verify the final master hash.
6. Review difficult stills and short motion clips at native size. Add story-specific geometry/camera/state checks rather than copying arbitrary numerical thresholds.
7. Run both test suites and strict integrity verification. Run real-browser checks once required tools exist; freeze all actual runtime/audio/font/texture/config inputs.
8. Capture and finish only after the relevant user gate is satisfied. Review actual compressed picture/sound and preserve versioned QA/provenance.
9. Deliver the real artifact through an accessible route; distinguish historical files, clips, technical passes and user approval precisely.

No repairs or restyling were made during this analysis, because the request was to obtain the existing non-media source and understand how prior projects were built.
