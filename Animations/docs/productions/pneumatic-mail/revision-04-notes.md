# Pneumatic mail — detailed 3D correction, R04

[**Open the latest live preview**](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/?visual=detail-r4) · [48-shot direction board](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/direction.html)

**540 × 960 native capture · portrait 9:16 · 30 fps timeline · 106.033125-second narration · 3,181 frames.**

## Fixed and improved

- **Actual letter loading:** paper aligns with the open left mouth and slides into the bore. Paper and lid use the same coordinates as their IK hand grips; the lid clears both torso and sorting tray.
- **Readable repair work:** mechanic on a modeled step platform, with a handrail, visible turning wrench, raised service bolt, spare cover, gasket, nuts and toolbox.
- **Correct mechanism:** wheel and crank arm rotate together; crank pin, fixed-length rod and sliding piston stay connected. Extra flanges, fasteners, cooling ribs and tank supports explain the machine.
- **Corrected framing:** complete primary phone/carrier comparison, all three city models, selected station network, clerk heads and task props. The alternatives sequence now visibly exposes the tube beneath the street.
- **More useful detail:** postal ledger, ink pot, stamp pad and paper trays; vehicle post bags and better-grounded wheels/hooves; city/gallery labels, model bases, schematic river/bridges, phone stand, calendar supports and typewriter roller/feed.
- **Less live overhead:** WebGL presents the picture directly beneath a transparent HUD, rather than copying it into Canvas every frame. Captures remain native composites.

See [the full issue-by-issue correction record](VISUAL-FIXES-R04.md), [Carrington architectural analysis](CARRINGTON-3D-ANALYSIS.md), and [historical sources/qualifications](research.json).

## Quality and performance

The player has **Auto / Native / Lightweight** quality controls. Auto uses native 540 × 960 on a hardware GPU; detected software GPUs use a 270 × 480 live picture while playing and return to native dimensions when paused. The HUD stays native-resolution. Explicit raster review/capture mode remains **540 × 960 with antialiasing**.

This is a transparent preview tradeoff, not a claim of full-resolution software playback at 30 fps. The final report records observed submission counts and draw gaps. Native paused pictures and deterministic captures do not certify GPU-presented frame rate on every device.

## Unchanged

The second supplied script, all 34 spoken paragraphs, unspoken performance cues, selected playful **voice09**, original/master/MP3 bytes, once-applied **1.10×** audio rate, player **1×**, all 48 beat boundaries and **28 SFX events** remain unchanged. No music, new speech/model download, ASR or external audio upload.

These are illustrative city-local networks, not intercity routes or surveyed maps. People still sorted mail and handled the last mile. London tubes are not electric Mail Rail; station transit is not literal instant door-to-door delivery. Modern building pneumatics continue.

## Validation

R04 adds tests for physical paper/lid contacts, actual platform support, clear lid paths, full primary-content bounds, subject continuity and direct-GPU presentation. The native suite contains **29 tests**. Browser checks inspect every one of the **3,181** frame poses and sample native WebGL pixels at five points in every shot (**240 captures**), with **48** deterministic midpoint seek comparisons.

Desktop/mobile controls, native pause/capture dimensions, quality switching, HUD alignment, no per-frame live copies, simulated context loss, full narration playback and scheduled SFX completions are checked separately. Final source-bound results are in `deliveries/pneumatic-mail/detail-revision-04-status.json` after the run finishes. This is not an all-frame encoded-video QA run, word-level alignment, human listening acceptance or aesthetic approval.

R03 sources, reports and captures remain in `review/revision-03/`; [R03 notes](revision-03-notes.md), [R02 notes](revision-02-notes.md) and [R01 notes](revision-01-notes.md) are historical, not substituted for fresh R04 evidence.

**No encoded video export is authorized or started. Review the updated live picture first.**

## Completed R04 results

Source binding: `c21d7f414baf3ebb57b0bf5beb9cc5ea659fef2efe269d8ddec85c0987dad018`. **29/29 project tests**, toolkit **110 Node tests / complete npm check**, all **3,181 spatial audits** (zero warnings/failures), **240 native captures** and **48 deterministic pixel seeks** passed. Player, board, mobile, quality controls, native paused/capture dimensions, zero live picture copies and simulated context loss passed without browser errors.

The full narration completed in **106.748 s**, visiting all 48 shots and all 28 sampled sound windows; **28/28** scheduled SFX sources completed with no resync. Software Auto submitted **1609** pictures (**15.07/s**, versus **4.56/s** for R03; approximately **3.31×**). This is a lower-resolution software-preview path, **not** a same-resolution benchmark or a native 30 fps certification. Actual GPU-presented frame rate and hardware-GPU performance are not measured. No encoded video or human approval is claimed.
