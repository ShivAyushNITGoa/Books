# Nancy Island — deeper physical detail and requested export R04

User request: “add more deep details across the video and render then.” This explicitly authorizes an MP4 review export of the new detail pass, not human listening acceptance or production approval.

## Whole-film detail pass

`craft-details.js` adds 23 physical groups to the existing R02 detail and R03 story staging. Its modeled additions total 80,716 triangles, batched into 130 meshes, plus a 100-point ember system. Static details are grouped by material and location; animated reeds remain jointed. No textures, external models, fonts, speech generation or other assets were acquired for this pass.

| Story phase | Added physical detail |
|---|---|
| Hook / schooner / surviving hull | Short repair strakes, paired hull fasteners, keelson scarf plates and timber joint marks, retained on the lower hull |
| Shipbuilding | Small hand tools, mallet context, wood shavings and a work bucket |
| Trade / wartime supply | Deck nailheads, open hatch coaming and cross-grating, companionway steps, scupper openings, dock joinery, pile lashings, braces and mooring lines; a provision handcart with spoke wheels |
| Search / retreat | Leaves, broken twigs and a short footprint trail in the search clearing |
| Bombardment | Gun-carriage restraint lines and eye rings, rammers, sponge heads, buckets and shot supplies |
| Fire / sinking | Deterministic wind-carried ember points, then charred grain and timber fractures; no regenerated upper works in the modern display |
| Boat escape / rediscovery | Spare boat equipment, rope loops and bailers attached to each of the four rowing boats and the discovery boat |
| Mackinac / captures | Gate ironwork and supply stacks; separate prize-deck equipment attached to the two enemy schooners |
| Underwater / sediment | Swaying riverbed stems and stones beside the submerged timbers; source-time sway, not integrated state |
| Island | Surface-following edge vegetation and stones, following the permanent mound geometry |
| Archaeology | String grid, shallow artifact trays, small recovered fragments and work buckets |
| Recovery | Timber footings, pulley-block cheeks, sheaves and iron straps on the existing lifting structure |
| Museum / recap | Roof-post diagonal braces and connection plates, padded cradle shoes, conservation stand, brushes and a small container |

These details are interpretive historical working context, not archival reconstructions of exact hardware or tools. Larger existing actions and subjects remain the emphasis; small details resolve best in close/medium views. No extra text or graphic overlays have been introduced. Only the original lower-middle white outlined captions appear in the film.

## Preserved contracts

- Exact supplied 71 spoken paragraphs / 649 words; all 16 performance cues remain unspoken.
- Same selected voice-10 master, processed original ×1.10 once; playback ×1. No additional voice generation or time stretch.
- Same 6,982 frames at 30 fps, 1440 × 2560 native portrait 2K. Video duration is 232.733333 seconds; narration duration is 232.733021 seconds. The final sub-millisecond difference is silent frame-grid padding, not a narration speed change.
- R03 camera route and paragraph/caption timing unchanged.
- Same 28 original procedural SFX cues and no music. Export calls the actual preview `Soundtrack.prepare()` synthesizer at 48 kHz via an in-memory AudioContext interface, not a separate approximation of its synthesis.
- Export sums the unchanged stereo PCM voice at gain 1 with the same mono procedural cues at gain 0.24. No new normalization, voice processing or limiting is applied. Mix sample peak: 0.497468; zero clipped samples.
- The same surviving lower hull is lifted, traversed onto the island, lowered onto supports and preserved. No complete schooner is left intact underneath the modern island.
- Geographic compression, editorial timing and existing historical caveats remain explicitly documented. No measured word alignment or human listening approval is claimed.

## Validation and rendering

The new detail pass passed 11 project tests at the original preview resolution (including source-frame/seek determinism, real parent attachment and era visibility), all 6,982 camera poses, 71 native image/inspection samples, 18 pixel-deterministic seeks, all 71 paragraph seeks and a complete narration browser playthrough. Selected native samples across the whole story were visually reviewed before rendering. Browser errors and mobile overflow: none.

The updated live preview was linked to the user before the render began. `render-authorization.json` records the exact request and scope. No generic production approval gate was bypassed or marked approved.

The original 540p render was stopped at frame 772 when the user requested “render on 2K”. That interrupted file is not a deliverable. The updated workflow reruns native raster checks at **1440 × 2560** and adds a twelfth test locking the 2K dimensions; its current binding is recorded in `review/inputs.json` and production status. No lower-resolution image upscale is used. Live interactive WebGL remains at a lighter resolution; offline capture explicitly selects the full native 2K render target. Captions are drawn as vectors into the native 2K canvas at the same relative size and position.

`render-review.mjs`:

1. Requires the current authorization, native checks, full narration check and locked voice/format contract.
2. Inspects and captures every source frame at native resolution; checks transforms and capture format.
3. Encodes H.264/yuv420p, then muxes stereo AAC narration + SFX with fast-start metadata.
4. Verifies source hashes again after capture and refuses a changed input or an existing final output.
5. Requires the exact stream dimensions/rate/frame count, performs a full error-on-failure decode, and checks all decoded frames for near-uniform blankness at a reduced resolution.
6. Measures encoded true peak before accepting the candidate.
7. Publishes the MP4 and render report only after those technical checks pass; removes the temporary silent video and WAV mix.

The separate rendered-video browser check verifies metadata, byte-range serving, actual playback advancement, seeks spanning the story, normal ending and mobile layout. These technical checks do not certify every pixel's semantic content, human motion comfort, full film visual acceptance or human listening.

## Reproduce using existing local dependencies

From `Animations/`:

```sh
node projects/nancy-island/serve-preview.mjs
# In a second process, use the end-to-end orchestration:
node tools/restricted-runtime.mjs projects/nancy-island/run-render.mjs
```

The preview server uses port 3342 (`node projects/nancy-island/serve-preview.mjs`). Render/review commands use the repository's existing restricted-runtime helper where required, with no model downloads or audio uploads. Existing private narration files are needed locally and are deliberately not published to Git.

Generated video, audio mix, captures, reports and posters remain under ignored `output/` and `review/` directories. Published source/documentation/status do not imply permission to publish private generated voice assets to Git. Frozen `Animation/` and earlier production exports remain unchanged.

## Superseding 1.20× preview request

After the native 2K sample checks passed, the user requested a 1.20× preview. The prior workflow was stopped during the narration check, before native 2K encoding began. No finished MP4 exists. Current settings are original voice ×1.20 once, 213.361833 seconds and 6,401 frames; old unchanged-timing and 1.10× mix figures above describe only the preceding checkpoint. Camera keys and story coverage remain in the same paragraph-relative order, with fresh editorial timing snapped to quiet windows in the new processed audio. `render-authorization.json` retains the prior authorization but explicitly pauses export until the preview direction is resolved. `run-render.mjs` and the encoder guard reject that paused state. Old speed-specific mixtures use distinct filenames and cannot be reused as the new voice master.

The live preview stays on port 3342. New native 2K exports remain configured but are not running. The source-frame camera audit on the faster timeline has maximum aim step 1.43322°/frame, maximum eye step 1.19260 units/frame; all 6,401 source poses pass the existing bounds.

## Superseding 1.35× original-speed preview

The latest request is 1.35× **of original**, then open preview. The original selected clips were each processed once with pitch-preserving `atempo=1.35`. Current duration is 189.629750 seconds, 5,689 frames, with the exact script and caption pages preserved and editorial timing regenerated for the new audio. No source from an already sped-up master was reused. All 12 tests pass; the all-frame camera audit measures maximum turn 1.84219°/frame, maximum eye step 1.47023 units/frame, minimum focus distance 5.45683 units. The 2K export stays paused; previous speed-specific files remain local rollback records rather than current deliverables.

## Superseding 1.40× original-speed preview

Original voice ×1.40 once, player ×1; no compounded speed processing. Current duration 182.886125 seconds / 5,487 frames, with exact script/caption pages and fresh editorial timing (not measured words). All 12 tests pass. The source-frame camera audit measures max turn 1.91658°/frame, max eye step 1.39980 units/frame, min focus 5.45768 units. Export remains configured at native portrait 2K but paused for the requested live preview.

## Superseding matched 1.45× preview

The original selected clips are each processed once at `atempo=1.45`; player rate is 1×. Current runtime 176.516083 seconds / 5,296 frames. Scene actions, ship trajectories/material transitions, captions and all 28 SFX offsets follow the revised paragraph timeline. Exact supplied script and captions remain intact. Caption/paragraph timings are editorial estimates against audio quiet windows, not measured word alignment.

The first faster-route check exposed a 1.53374-unit/frame camera step after the captures. The limit was not relaxed: the post-capture pullback was shortened (paragraph 47 eye 26,14,100), lowering the all-frame maximum to 1.36515. Starting the discovery approach nearer the target (paragraph 57 eye 10,8,22, aim 1,0,3) lowers max turn from 1.98624° to 1.58448°/frame. The wood-party hold releases at 20.55 instead of 20.65 to give the following reveal more travel time. Twelve project tests and all-frame camera bounds pass; thirteen native samples include the captures and discovery transition. The separate browser reports distinguish limited sample/seek playback from a full narration playthrough. Human listening/production approval remains false. 2K export is still paused.
