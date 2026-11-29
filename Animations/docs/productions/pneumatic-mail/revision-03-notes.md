# The cities that delivered mail through underground tubes — perspective 3D, R03

[**Open the latest 3D live preview**](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/?visual=perspective-r3) · [48-shot direction board](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/direction.html)

**540 × 960 · portrait 9:16 · 30 fps timeline · 106.033125-second narration · 3,181 frames.**

## What changed

The user requested a deep study of the Carrington Event production in `Animation/`, followed by a substantive improvement to this project. The fetched reference branch was already up to date. [Detailed architectural analysis and implementation decisions](CARRINGTON-3D-ANALYSIS.md) explain what was studied, what transferred, and what deliberately did not.

R03 replaces the active 2.5D path renderer with **actual Three.js perspective WebGL**, rebuilding all **23 world families / 48 beats**:

- **Rounded task rigs:** pale heads, clustered hair, attached facial features, caps, bean torsos, thin jointed limbs, grounded feet and IK-targeted hands holding letters/tools.
- **Spatial postal rooms:** opaque roof and four walls, real window/door openings, racks of mail, legged benches, incoming/outgoing terminals, carrier saddles and queue rails.
- **Mechanisms with connections:** hollow carriers and inner pipe walls, exact-endpoint bent routes, pipe-bore clearance, pressure arrows and a flywheel driving a fixed-length slider-crank/piston linkage.
- **City and network geography:** permanent sectional street/gallery worlds, local—not intercity—networks, separate London/Paris/New York islands and raised schematic station models.
- **Directed perspective cameras:** independent eye/attention paths, bearing and height changes, subject-following carrier dollies, 35 absolute tracks and 13 uninterrupted same-world joins. Cuts between different locations remain intentional.
- **Production engineering:** shared geometry/materials, static batching, cached static shadows, ACES/sRGB color, deterministic frame poses and explicit WebGL-loss errors. The player reports the real eye/aim, not the old flat camera keys.

The project-local WebGL renderer composites into the existing `#out` canvas. `project.json` remains byte-identical with its `canvas-2d` container descriptor so existing timeline/capture tooling still works. **The active picture backend is `three-webgl-perspective`, not the native Canvas shape adapter.** Archived Canvas scene exports are retained only for rollback and baseline tests.

## What remains locked

- Exact second supplied script: **34 paragraphs**, title and stage directions unspoken.
- Explicitly selected playful **voice09**, unchanged original clips/master/MP3 bytes.
- **1.10× original audio**, applied once; player stays at **1×**.
- All 48 beat boundaries, 3,181 native timeline frames, seven original SFX assets and **28 SFX events**, no music.
- No new speech/model download, ASR, external audio upload or invented word alignment.

[Historical qualifications and sources](research.json) remain in force: city-local routes, differing system designs, London tubes distinguished from Mail Rail, people handling sorting/last mile, no literal instantaneous delivery, and continuing modern building pneumatics.

## Evidence and limitations

Native tests cover both the archived R02 fallback and the active R03 spatial worlds. New gates include arm reach/hand contact, feet and counter clearance, exact route endpoints, fixed rod length, camera room bounds, building sightlines and **the moving carrier's full bounding-box corners** in portrait safe areas.

Browser validation audits all 3,181 poses and separately samples real WebGL rasters at every shot start/midpoint/end (144 captures), checks 48 deterministic pixel seeks, and exercises the mobile player, complete narration and SFX controls. This is **not** a claim of an all-frame encoded/rendered video. See `deliveries/pneumatic-mail/perspective-revision-03-status.json` for the finalized outcomes and source binding.

SFX scheduling is independent of the visual frame loop. The full-playback report distinguishes naturally completed audio sources from sampled visual-tick visits to short sound windows; the latter can be missed by a slow headless software renderer. Automated playback is not human listening approval, frame-rate certification on all devices, word-level synchronization proof or aesthetic approval.

R02 sources, reports and captures are preserved under `review/revision-02/`, with its delivery status and overview retained separately. [R02 notes](revision-02-notes.md) and [R01 notes](revision-01-notes.md) are historical, not evidence for R03.

**No encoded video export is authorized or started. Review this 3D preview first.**

## Completed R03 checks

Source binding: `a2a7d8f68ab3455d0876efbab625d30446a7497684e63e4d4a8d44368ece8f5d`. Native **22/22** and toolkit **110 Node tests / complete npm check** passed. All **3,181** spatial audits passed with zero warnings/failures; **144** actual shot rasters and **48** deterministic pixel-seek checks passed. Mobile/player/board/SFX controls passed without browser errors. Full narration ended normally in **108.177 s**, visiting all 48 shots; all **28** scheduled audio sources completed. Default-level PCM diagnostic peak **0.601413**, no clipped samples.

**Performance qualification:** software-only SwiftShader submitted **493** pictures during that run (about **4.56 fps**, with stalls). This does not pass a native 30 fps smoothness claim. Review in a GPU-accelerated browser. Source completion and sampled sound-window visits are separately reported; no human listening or art approval is implied. No video was encoded.
