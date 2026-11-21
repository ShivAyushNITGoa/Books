# Delivered-file review — Carrington landscape film

## Actual file, not a proposed export

`carrington-event-narrated-landscape-720p.mp4`

- **92,257,669 bytes**
- SHA-256: `3dd7488ef63d05e1a5a4475302cbe27f64600e4cdc0b8267957aafa69b27a560`
- Native **1280×720 / 16:9 / 24 fps**, both WebGL scene and caption composition
- **339.625 seconds / 8,151 frames**
- Full user-approved `voice-04` narration, five source takes; 108 English caption cues
- AAC 48 kHz mono, **−16.76 LUFS / −1.78 dBTP**
- 164 quiet original procedural sound events; no music

## Verification actually completed

| Check | Result |
|---|---|
| Complete compressed video/audio decode | PASS |
| Decoded picture frames | 8,151 |
| Encoder duplicated / dropped frames | 0 / 0 |
| Exact adjacent decoded-frame repeats | 0 |
| Project / existing kit tests | 21 / 52 passed |
| Protected originals | 40 bundled; 20/20 original files checked |
| Actual browser states | 256; no errors/issues/warnings |
| Nonsequential seeks | 16, pixel- and telemetry-identical |
| Full-source fingerprint drift during picture export | None |
| Camera samples | 8,151; no sample below .035 units/s |
| Median camera travel | 6.011 units/s, **2.518×** previous 2.3869 |
| All-frame decoded diagnostic | 8,151 frames / 8,150 adjacent pairs |
| Sequential all-frame atlas | 46 pages, 180 thumbnails/page maximum |
| Near-black frames / joint large-change candidates | 0 / 0 under documented thresholds |
| Codec SSIM against CRF18 picture master | **0.988848**, whole frame / whole film |

Camera movement is continuous and variable-speed, not a global playback-speed multiplier. The 2.518× figure measures actual camera-position travel in scene units. It is not a guarantee of exactly 2.518× perceived motion in every human-scale/cosmic-scale frame. The diagnostic's 640×360 environment-flow proxy has a median 3.060 pixels/frame across 7,358 reliable fits; it is not a recovered camera or a directly comparable portrait-footage ratio.

## Visual material actually reviewed

From the **final compressed delivery file**:

- All **51 chapter-interior decoded images**, in six complete contact sheets.
- All **136 duration-spanning overview frames**, every 2.5 seconds, in twelve sheets.
- Native-resolution checks of the observatory/flare (11), orbital-system model (35), and transformer/cast (38).

Before export: all 51 first-pass chapter images, corrected clearance/framing detail sheets, and an actual five-second native-resolution walking-camera benchmark. The 46-page every-frame atlas is machine-generated evidence; this report does **not** claim native-resolution human inspection of each of the 8,151 frames or full manual audio listening.

Ignored evidence: `Animation/output/carrington-event/decoded-review/`, `final-review-*.jpg`, `all-frame-audit/`, browser reports, render/encode logs and full decode/SSIM logs. Compact persistent evidence is in `QA.json` and `FRAME_AUDIT.json`.

## Problems caught and corrected

- Early task tables overlapped torso envelopes. Tops were moved outward while keeping reachable hand contacts.
- The line operator's lateral approach clipped the table. The actor now follows a clear aisle, then approaches the key facing forward; thresholds were not weakened.
- Foreground hospital/bank/water structures crowded the camera. The service buildings were moved behind the front corridor and camera attention lowered.
- Projected flare patches were too small. Their texture and the telescope insert framing were enlarged.
- Fast-gait limb reach was checked and leg segment reach adjusted to keep ankle/shoe joins attached.
- The unconstrained CRF20 publication trial exceeded GitHub's object budget. The native CRF18 picture was retained in ignored output, then a **two-pass 2,000-kbit/s average VBR** delivery was made. Complex shots may use more bits; no low per-scene peak cap or resolution reduction was used.
- The first AAC copy measured **−0.97 dBTP**, narrowly failing the −1 dBTP ceiling. The lossless mix was reduced **0.6 dB before AAC encoding**. The already validated two-pass video was stream-copied, not rerendered or recompressed again. The final remux then passed complete A/V decode, frame checks, source verification, loudness and SSIM checks. No gate was relaxed.

## Remaining production/style limits

- This is an original procedural dimensional cartoon, not an exact clone of the reference's proprietary rig/rendering. Facial/brow performance and hand contacts remain deliberately simple; no finger mechanics or phonetic lip-sync.
- Historical and modern locations share an explicitly explanatory exhibit field. Nearby stages can be visible during travel. This is not literal Redhill-to-Boston-to-space geography.
- The orbital chapter uses a **partially floor-occluded Earth/hemisphere exhibit** for the limb model, not a free-floating full-Earth astronomical shot. Continents, orbit distances, Sun/Earth sizes and field lines are stylised and not to scale.
- Some oversized world-space signs are cropped or partly behind the fixed HUD in oblique passes. Key meaning remains in screen-space chapter labels and captions; not every decorative sign is continuously readable.
- Harbour roofs/palms and large props can briefly cover actors or lower scenery during moving views. Background traffic loops; it is not a city-traffic simulation.
- Pose/table/camera envelopes and deterministic seeks are tested, not all possible triangle-level collisions or every aesthetic framing decision.
- The modern infrastructure impacts are conditional. No calibrated solar MHD, electrical-circuit or power-grid reliability model is claimed.

Completed and technically validated for user review. The approved narration voice and passing checks are **not** user aesthetic approval of the film.
