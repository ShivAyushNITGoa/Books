# Connected-world film — actual delivery review

## Delivered object

- `carrington-event-narrated-landscape-720p.mp4`
- **271.708333 seconds / 6,521 frames / 24 fps / native 1280×720 / 16:9**
- **90,931,811 bytes**; ordinary GitHub file, not a pointer or benchmark.
- SHA-256 `cd447c370858ecb4ffa425533b8912f4430609eeec6c584624477959f1db9e23`
- Same complete 68-paragraph script; five approved voice-04 takes, **pitch-preserving 1.25× tempo**, 108 caption cues. Original takes were reassembled before applying tempo once; the interrupted 1.5× instruction was not used.
- Full soundtrack includes 164 designed Foley events, no music. Final AAC: **−16.79 LUFS, −1.28 dBTP**, 48 kHz mono. Separate lossless narration and SRT are included.
- CRF18 native picture master, then whole-film two-pass 2,500-kbit/s average VBR publication encode. Codec SSIM against the mezzanine: **0.995020**; this is not an aesthetic score.

## Structural revision represented in this file

One spherical Earth and separated terrestrial locations replace the exhibit strip. Boston and Portland are separate towns, 295.68 horizontal scene units apart, connected by 28 rural telegraph spans. A map gives approximately 160 km real separation and explicitly compressed route scale. A camera journey follows that line before arriving at the second office; these are not adjacent desks in one room.

Camera direction uses 17 individually authored routes and 87 anchors, rather than a repeating pendulum pattern. Local task approaches, moving optical/phone inserts, a rural line-follow, street progression, orbital views and returns to the same waterfront share one coordinate system. The picture remains mathematically moving; astronomical and regional transfers are time-compressed, not real-time travel.

Vehicles have front/back orientation, opposite-lane travel, closed road loops, actual wheel-arch silhouettes, distance-driven wheels, and separate bus door/window/axle details. The phone is a 20 cm solid device in a cradle with a real macro insert, not a person-sized icon board. Four straight satellite LOS paths meet a receiver mathematically identical to that ground device across the space/surface transform. The screen separates GNSS uncertainty from cell-data loss.

Three-phase crossarms are transverse, phase terminals and bushing drops meet their wires, and the grounded neutral and service feeders have explicit endpoints. Historical line/earth return is separate from modern three-phase power; removing the telegraph battery preserves a bypassed line/earth circuit. Illustrative shocks/sparks/fire are labeled representative, not documentation of a fire in that specific office.

The full globe is geographically oriented to the ground frame. Exterior dipole field feet remain outside the surface; the dayside compresses and tail extends. The localized white flare, anchored coronal loops and hollow expanding CME front are distinct. Carrington's projected-disk observation is daylight, without direct solar viewing.

## Executed technical checks

| Check | Actual result |
|---|---|
| Project regression tests | 37 / 37 pass |
| Existing kit tests | 52 / 52 pass |
| Protected-original check | 40 bundled files; 20 / 20 original files unchanged |
| Native browser states | 296, zero errors/issues/warnings |
| Nonsequential deterministic seeks | 16, pixel/telemetry identical |
| Camera sampling | All 6,521 samples finite/moving and outside planet; no generated periodic-offset pattern |
| Full final A/V decode | PASS, all 6,521 frames |
| Encoder dropped / duplicated frames | 0 / 0 |
| Exact adjacent decoded repeats | 0 |
| Near-black decoded frames | 0 |
| All-frame image diagnostics | 6,521 frames, 6,520 pairs at aspect-correct 640×360 |
| Diagnostic atlas | 37 pages; every frame has a thumbnail |
| Final file/source binding | Runtime hashes recorded in `QA.json`, rechecked during encoding |

## Actual assistant visual review

Tool images were inspected; no user visual approval is claimed.

Before the long render: all 51 final-source native chapter samples via six sheets, plus native detail frames, a 98–102 s wire-travel benchmark and a 106–108 s operator-effects benchmark. Earlier rejected samples exposed sign occlusion, floating bases, a ground-view oversized Sun and a lost orbital subject; those prompted source corrections before export. A final coordinate audit co-located the phone/receiver and corrected device scale and Redhill daylight.

**After publication encoding**, inspected from this MP4:

- All **51 decoded chapter samples**, via all six final review sheets.
- All **109 decoded overview frames**, at 2.5 s spacing, via all ten overview sheets.
- All **22 thresholded large-image-change candidates**, with ±1-frame context: **52 distinct frames across six additional sheets**.
- Native decoded detail frames **05 (Boston circuit), 24 (Portland receiver) and 36 (ground phone)**.

Large-change candidates are retained in `FRAME_AUDIT.json`, not discarded to make the audit look clean. Their contexts show rapid travel/scale transitions, terrain/detail switching and close insert approaches. A low feature-flow estimate does not prove a stopped camera, and a high camera-coordinate speed does not prove a good shot.

Large mezzanine, 51 native review PNGs, six review sheets, ten overviews, 37 all-frame atlas pages, per-frame CSV/JSON and candidate-context sheets remain under ignored `Animation/output/carrington-event/`. They can be regenerated using the documented tools; they are not all embedded into Git.

## Visible limitations / not certified

- **Some transfers are visibly abrupt**, particularly between astronomical and tabletop scales. Mathematically continuous camera coordinates do **not** establish uniformly smooth perceived image motion. Short geographic transfers include sparse/empty terrain or sky; the Portland recap transition around **134–135 s** briefly leaves the office and returns. These are known limitations of this delivery, not hidden automated-test passes.
- Some region/detail LOD changes are visible during rapid approach. Stylized coastlines and terrain are sparse, not GIS-accurate survey geometry. Screen labels disclose compressed scale/travel.
- Open office/control-room cutaways and oblique approaches occasionally crop wall signs. Persistent screen-space chapter text/captions remain separate; complete sign visibility on every frame is not certified.
- Simplified cartoon character expression, hands and gait; no finger mechanics or phonetic lip-sync certification. No universal full-mesh/vehicle dynamics collision guarantee.
- Solar/field/grid/GNSS models are explanatory, not calibrated MHD, grid-collapse or operational satellite simulations. Current markers and RF lines are annotations. Modern consequences remain conditional and Earth survives.
- Every frame was decoded and diagnosed, **not every frame manually inspected at native resolution**. No complete continuous manual audio listening is claimed. Caption timing is pause/word weighted, not phonetic forced alignment.
- Passing technical checks and the assistant's sampled review do not establish the user's aesthetic approval.

The earlier 339.625 s film at commit `77be8ff` is a different object; it is preserved in history, not relabeled as this revision.
