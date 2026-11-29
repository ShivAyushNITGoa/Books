# Pneumatic mail — visual corrections and added detail, R04

## Scope and preserved material

This revision addresses the user's request to fix visual errors and limitations throughout the current film and add detail. It changes staging, geometry, task animation, camera framing and browser presentation. It does **not** change the selected voice09, the exact second supplied script, its 34 spoken paragraphs, the once-applied 1.10× audio rate, 48 beat boundaries, 3,181-frame timeline, or the 28-event SFX plan. No speech/audio model was acquired and no video was encoded.

R03 source and evidence are retained under `projects/pneumatic-mail/review/revision-03/`, with its delivery status and overview retained separately. Carrington's reference files under `Animation/` remain untouched.

## Corrected visual errors

| Issue in R03 | R04 correction | New check |
|---|---|---|
| Letter lowered beside the carrier but never actually entered its bore | A shared `postalAction` path first aligns the paper outside the left mouth, then slides it axially inside; extraction reverses that physical route | Loaded letter cross-section fits the inner bore; exact hand grip through every pose |
| Lid moved separately from the clerk's hand, and could cross nearby props | Left hand and lid share a grip target; cap path and smaller sorting-tray position clear the clerk's torso and tray | All-frame lid/hand contact and actual world-bounds tray/torso clearance |
| Sorting/onward changed prop state at a beat boundary | Receive/open/sort/reload now uses the entire connected set's absolute time | Subject-matrix continuity at all 13 same-world joins, not just camera continuity |
| Mechanic's hands/tool were largely hidden behind the pipe | Worker stands on a modeled two-step platform; raised service bolt, orange-handled wrench and handrail make the action visible | Feet match the real deck height; tool follows its IK hand; full head/tool bounds stay inside the picture |
| Flywheel and crank pin moved in opposite angular directions | The crank arm is attached to the wheel and rotates with its pin; a fixed-length rod drives the slider | Crank-arm/pin gap, rod length and piston endpoint tests |
| Alternatives shots showed the street but hid the tube behind a slab | A permanent section exposes the gallery, its supports and travelling carrier below the street | Carrier bounds fit the portrait lens; no camera-dependent wall disappearance |
| Phone intersected the desktop and was cropped in the comparison | Corrected phone height, actual base/stand, and a wider comparison camera | Whole phone and carrier bounds, plus desktop/mobile overlay alignment |
| City islands appeared unsupported and the third island could be cropped | Sectional masonry bases and a common floor; wider authored eye/aim track | Complete city-model content bounds |
| Map edges/stations were too close to frame edges | Higher bounded camera inside a larger opaque room, complete selected-station composition | All-frame station-model content bounds and room-envelope clearance |
| Air plant was too tightly framed | Wider lens position inside an expanded enclosed plant room | Main compressor/reservoir content bounds, with articulated linkage checks |
| Large wall signs remained half offscreen | Smaller signs placed in the visible wall region, rather than in arbitrary room-centre coordinates | Native raster studies at five points in every shot; background text is not the primary subject |

These checks cover the named mechanisms and key subjects. They are not a claim of a general collision solver for every decorative surface or of perfect visual quality in every possible browser.

## Detail that contributes to the story

- **Postal bench:** letter trays and paper stacks, ruled ledger, stamp and pad, ink pot, pencil, terminal flanges and fasteners. Props are supported by the table and kept clear of the lid path.
- **Repairs:** actual step platform, support rail, service riser/bolt, spare circular cover, gasket, nuts and toolbox. The wrench turns about the bolt while the hand follows the same task geometry.
- **Air plant:** crank arm, bolted cylinder flanges, cooling ribs, reservoir feet and fasteners, supported pressure gauge and connected air lines.
- **Street:** vehicle-mounted post bags, wheel spokes, harnesses and better-grounded wheels/hooves. Bag labels move with the carts, not independently.
- **City sections:** level labels, visible pipe supports, separated street/gallery construction and architectural bases.
- **Station model:** a schematic river strip and bridge slabs, selected-station qualification and complete framing. This is not an invented surveyed Paris map.
- **Modern/historical comparison:** supported phone stand, calendar easels, service-sign post and typewriter roller; the paper feed has a small deterministic motion.

## Playback limitation: what actually changed

R03 rendered WebGL offscreen and copied the full picture into Canvas on every visual tick. On headless SwiftShader this was very slow, despite relatively small JavaScript submission times.

R04 presents the **WebGL canvas directly**, with a separate transparent Canvas HUD. Live drawing does not call `drawImage` to read the GPU picture back. Explicit capture calls still create native 540 × 960 composites, and capture-mode raster QA uses antialiasing. The output descriptor remains `canvas-2d` only for compatibility with the frozen project/timeline container; scene geometry is still real perspective WebGL.

The quality selector is explicit:

- **Auto, hardware GPU:** native 540 × 960 picture with antialiasing.
- **Auto, detected software GPU:** 270 × 480 while playing, returning to native 540 × 960 when paused. This is a preview-quality tradeoff, not a claim that low-resolution playback became native output.
- **Native:** user-forced native live dimensions; slower software devices may stutter.
- **Lightweight:** lower live dimensions even while paused, at the user's choice.
- **Review/capture mode:** always native 540 × 960, independent of the live selector.

World geometry is prebuilt before playback to remove procedural construction from the middle of the narration. Desktop/mobile tests verify the live GPU picture and HUD occupy the same rectangle at every quality setting. A simulated WebGL loss must stop narration/SFX and show an error, rather than silently substituting the archived flat renderer.

The full-playthrough report records actual submissions and draw gaps. **There is still no device-independent guarantee of smooth 30 fps**, and submission counts are not measured GPU-presented frames. Headless software results must not be generalized to all viewers' hardware. This revision fixes the avoidable readback bottleneck and supplies a transparent lower-cost preview path; it does not turn a software rasterizer into a hardware GPU.

## Validation and review boundary

- Native tests cover the old fallback plus active 3D geometry, exact invariants, physical task contacts, supported feet, clear lid paths and subject/camera continuity.
- Browser spatial inspection covers all **3,181** native frame poses.
- Native WebGL raster captures sample **five points per shot: 240 captures** across all 48 beats, plus **48** deterministic midpoint pixel comparisons.
- Player checks exercise full narration, 28 scheduled SFX completions, seeking, pause/restart, mobile layout, source verification and the direction board.
- Dedicated presentation checks exercise zero live readback copies, quality selection, native paused/capture dimensions, GPU/HUD alignment and graceful context-loss handling.

Final source-bound measurements are recorded in `deliveries/pneumatic-mail/detail-revision-04-status.json` after the validation run completes. An all-frame spatial audit plus sampled rasters is **not** an encoded-video QA run, word-level speech alignment, human listening acceptance or aesthetic approval. No export is authorized by this request; the next user-facing deliverable remains the live preview.
