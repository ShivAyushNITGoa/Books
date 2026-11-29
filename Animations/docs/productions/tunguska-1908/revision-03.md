# Revision 03 — additional detail and current-audio speed-up

## Requested speed, not a replacement speed

The current **1.15×** lossless narration master was processed with pitch-preserving **atempo=1.10**, with **no additional gain**. The effective rate is **1.265× original**, not 1.10× original. Older audio files remain untouched. The new measured PCM duration is **113.856 seconds**, 5,465,088 stereo samples per channel at 48 kHz. The 30 fps timeline is 3,416 frames. The browser plays the preprocessed file at **1×**, avoiding a further accidental speed-up.

`audio-settings.json` selects the active files, hashes, duration and frame count. `set-voice-rate.py` is explicitly based on the current lossless master and refuses unexplained existing outputs. Preparation evidence is `deliveries/tunguska-1908/voice-preparation-current-plus-1.10x.json`. No new speech or model was downloaded or generated.

## Added scene construction

- Forest: additional bark fissures, branch scars and root wedges on larger trees; foreground trunk shading; moss patches, cones, and low ground contours.
- Fallen timber: visible cut-end growth rings and branching grain cracks, with moss and cones surrounding the log field.
- Investigation insert: notebook page-stack edges, measuring-strip ticks, marginal schematic marks and ruled annotations. These are illustrative props, not invented historical records.
- Window insert: board knots, fine wood rings and low-opacity dust moving after the shock, behind the existing readable glass/crack action.
- Standing-tree close-up: deeper vertical bark fissures, a knot and exposed pale wood fibres around the stripped section. Reconstruction remains labelled.
- Airburst explanation: secondary rock facets and fractures; breakup fragments now have individual irregular silhouettes, lit facets and thin hot edges rather than uniform quadrilaterals. A denser-air label supports the mechanism diagram, without implying physical simulation.
- Hypothetical city: small layered street-light silhouettes and restrained amber points. The hypothetical/not-historical labels stay visible.

Everything remains deterministic 2D vector construction; no 3D treatment, no new historical accuracy claims, and no caption wording changes. Maximum scene complexity in the exhaustive geometry test is **445 shapes**, within the existing 500-shape limit.

## Timeline and review

All 27 subsequent shot associations were remapped from the preserved 1.15× editorial plan to nearby quiet intervals observed in the new PCM. The new audio has 49 detected quiet intervals. The existing **120 ms picture lead** is maintained in real seconds, not divided by the speed factor. Frame boundaries are rounded at 30 fps.

The quiet intervals are amplitude measurements; their phrase associations are still editorial estimates. This is **not measured-word alignment or human listening approval**. Changing audio also changes the review binding, so old browser cue drafts cannot silently apply to this revision.

Verified: 16 project tests; toolkit check; 84 actual runtime captures; seek-pixel equality for all 28 shot midpoints; desktop/mobile audio review checks; real MP3 decode; and a full real-time playback through all 28 shots, ending at frame 3415 in 113.992 wall seconds. Maximum observed draw gap was 44.9 ms during that run. Browser clock mapping is not proof of phrase alignment or universal device performance.

Live review remains on port 3336. Open the root and press **Play VO + visuals**. **No video encoding is authorized or started.** Narrated-render, measured-word, factual/rights and ordered human-approval gates remain unchanged.
