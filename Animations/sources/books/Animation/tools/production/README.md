# Reusable film-production kit — lessons extracted from Carrington

Read the [first-to-final Carrington inventory](../../projects/carrington-event/IMPROVEMENT_HISTORY.md) for the 80-item history and [standing production lessons](../../story/PRODUCTION_LESSONS.md) for earlier films. This kit is for **future projects according to their own scripts**, not a command to rebuild protected originals or alter the completed Carrington export.

## What is immediately reusable

### 1. Exact-endpoint rounded routes

`engine/production/rounded-route.js` accepts the caller's Three.js namespace; it imports no project scene, palette or material. Geometry remains inside the control polygon's coordinate bounds. Neighboring segment lengths bound the fillet trim so a large requested radius cannot overshoot short segments.

```js
import * as THREE from '../../engine/vendor/three.module.js';
import {roundedRoute} from '../../engine/production/rounded-route.js';

// Both the device model and the route must use the SAME named ports.
const ports = {outlet: [0, 1, 0], inlet: [3, 2, 4]};
const curve = roundedRoute(THREE, [
  ports.outlet, [0, 2, 0], [3, 2, 0], ports.inlet
], {bend: .25});
const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, .025, 6, false), material);
parent.add(mesh);
```

Imports above assume the module lives at `Animation/projects/<new-film>/`. `material` and `parent` are caller-owned. Set terminal approach segments deliberately: filleting does not discover the correct inlet direction, avoid obstacles, determine conductor sag or certify engineering clearances. Make terminal equality, routing envelopes and actual rendered connection views separate checks. Also reuse the **port contract** for trailer hitches, projection beam/screen hits, receiver positions and other joined mechanisms; don't independently eyeball both ends.

### 2. Originals-first timing and effects scheduling

`engine/production/timing.js` contains pure planning helpers, not an audio encoder:

```js
import {originalsFirstTiming, retimeCuesFromOriginal, chapterRelativeCues}
  from '../../engine/production/timing.js';

const plan = originalsFirstTiming(120, 1.1, 30); // values come from the new brief
const captions = retimeCuesFromOriginal(originalCaptions, plan.factor);
const effects = chapterRelativeCues(currentChapters, [
  {chapter: 'workshop', fraction: .4, duration: .12, gain: .008, kind: 'tap'}
]);
```

- Assemble and hash approved **unchanged original takes** before using `plan.filter` once in FFmpeg. The helper cannot inspect whether you supplied a retimed recording: provenance and the caller's input ledger must enforce that requirement.
- The helper deliberately supports one `atempo` factor in `[0.5, 2]`; unsupported values fail instead of silently composing tempo transformations.
- Frame-align the final duration. Rebuild chapter/action/amplitude timings from originals too; `retimeCuesFromOriginal` only changes `start`/`end`, preserves other cue fields and does not mutate inputs.
- Define chapter-relative effects **after final narration timing is selected**. Fractions choose start times; effect duration is in seconds and is not speed-converted again. Overrunning events, unknown chapters and invalid gains fail.
- Quiet gain values alone do not establish a good mix. Use scene-relevant effects, duck under speech, measure encoded-file loudness/true peak, and listen to representative dense sections. Preserve no-music/approved-voice requirements when applicable.

### 3. Frozen explicit input manifests

`tools/production/provenance.mjs` is a project-neutral Node CLI and importable library. From repository root:

```sh
# Copy/edit the example into the new project's root first.
node Animation/tools/production/provenance.mjs snapshot \
  Animation/projects/my-film/production-inputs.json \
  Animation/output/my-film/render-source.json

# Verify before rendering, after rendering, before finalization and before delivery.
node Animation/tools/production/provenance.mjs verify \
  Animation/projects/my-film/production-inputs.json \
  Animation/output/my-film/render-source.json
```

Create the output directory first. `root` is resolved **relative to the config file**, not shell cwd. Paths are explicit, forward-slash, root-relative files; no globs, `..`, absolute paths, duplicate entries or escaping symlinks. If the film shares engine/font/vendor assets, choose a common ancestor root and list the required files beneath it. Config omissions are not automatically discovered: audit the list against actual imports/assets, including dynamically loaded dependencies.

Snapshots sort keys, hash file bytes with SHA-256 and fail if an input is missing. Verification rejects added, removed or changed entries, not just changed common files. Snapshot creation refuses an existing destination or overwriting a listed input/config. After intentional source changes, keep the old evidence and create a **new** named manifest/preflight, never silently overwrite a frozen pass.

For an exporter, import `snapshotFiles` and `assertManifest` to capture inputs at process start/end; a CLI check run hours before export alone does not guard in-render drift. Associate browser, picture and final QA with the same manifest. Include hashes for audio originals/assembly, captions, fonts, textures, production spec, effects and actual runtime modules. Do not include temporary outputs or credentials.

### 4. Planning and acceptance templates

Copy and fill [`templates/film-production/`](../../templates/film-production/). A template is **not a pass report**. Resolve current-user decisions before a long render. Keep camera, physical, visual, audio, reproducibility and delivery checks separate. New defaults must not silently override the next brief.

## Reusable workflow, in production order

1. **Brief lock:** script/accuracy notes, selected voice and original takes, latest tempo, aspect/resolution, camera restraint, explicit rejects and protected archives.
2. **Story and world:** locate the story beats in persistent geography; build coherent roads/coasts/terrain; give rooms real shells and supported props; share connection coordinates.
3. **Directed camera:** author eye/aim/action independently; use motivated approaches, scale changes and exits, not repeating orbits. Travel can be quick, but arrivals and explanations must read.
4. **Representative preflight:** native-size stills and short temporal clips for the hardest room/space/vehicle transitions. Inspect them; tests alone miss occlusion, aliasing and ugly framing.
5. **Regression and source freeze:** project-specific whole-timeline envelopes, rotation/scale/terrain checks, deterministic seeks, browser errors/assets and original integrity. Freeze all actual inputs.
6. **Render:** native framebuffer and overlay; lossless capture when required; separate picture and sound; temporary outputs, encoder backpressure/error propagation and graceful cleanup. Monitor to completion; don't start duplicate renders or modify frozen inputs.
7. **Finalize actual bytes:** stream dimensions/frame count, full A/V decode, dropped/duplicate/identical-adjacent-frame checks, loudness/peak and optional codec-fidelity metric. A green SSIM score says nothing about correctness or appeal.
8. **Inspect the compressed film:** chapter samples, regular timeline overviews and dense candidates around image changes. Add full-size details and temporal playback/listening where needed. Record visible shortcomings and review coverage.
9. **Delivery:** hash/name the actual final file; keep matching QA/captions/review; preserve historical versions. Use release assets/external artifact delivery for large files, not starvation to satisfy a Git object limit.
10. **Verify recipient access:** local HTTP 200 is not a browser-accessible download. Check the authenticated preview/download route or published asset from the recipient's access context. Do not expose or ask for traffic tokens. Say if public hosting/upload or successful receipt is unconfirmed.

## Existing project-specific implementations to adapt, not blindly execute

| Capability | Carrington reference | Adaptation required |
|---|---|---|
| Native browser render; still/review/clip/full modes; encoder backpressure | `projects/carrington-event/tools/render.mjs` | Entry URL, timeline/capture API, source list, output spec and camera audit |
| Browser runtime checks / deterministic seeks | `tools/browser-check.mjs` in that project | Actual actor/room/terrain contracts, sample times and thresholds |
| Approved take assembly / retime | `tools/prepare_audio.py`, `retime_audio.py` | New original-take provenance, selected voice, pauses, timeline and tempo |
| Procedural Foley / sidechain / loudness | `tools/mix_audio.py` | New chapter IDs, relevant sounds, cue gains and audio contract |
| All-frame image diagnostics / overview sheets | `tools/audit_landscape.py` | Film paths, mask and meaningful thresholds; aspect-aware resolution |
| Full decode / SSIM / stream checks / atomic publication | `tools/finalize.py`, `finish_job.py` | Remove Carrington IDs, fixed frame counts/test counts/native dimensions/paths |
| Large-world / doors / named ports / road reservations | Project world/direction modules | New world scale, terrain, story mechanisms, entrances and shot paths |
| 8K cartographic asset generation | `tools/build_earth_assets.py`, `assets/earth/` | Needed only for appropriate scripts; keep license/provenance and illustrative-data disclosures |

No scene renderer, physical solver, atlas generator or Python pipeline is claimed to have become generic merely by documenting it. The shared executable pieces above are separately tested; the existing delivered film remains on its frozen source.

## Tests

```sh
node --test Animation/tests/production-reuse.test.mjs
node --test Animation/tests/*.test.mjs
```

No new npm dependency, downloaded media, generated dataset or large render is needed for these tests. The Carrington native-2K QA retains its historical 52-kit-test result; additions to the shared suite do not retroactively change that delivery's evidence.
