# Final native-2K export — sampled review

## Exact delivery

The completed 2560×1440 MP4 is supplied through the Arena file viewer. Local artifact: `Animation/output/carrington-event/delivery/carrington-event-narrated-landscape-2k.mp4`. GitHub release asset upload failed at the upload endpoint; the empty draft was removed, and no release-download link is claimed.

- Picture source: `8595c5e`; frozen runtime manifest is embedded in `QA.json`.
- File: `carrington-event-narrated-landscape-2k.mp4` — **301,930,355 bytes**.
- SHA-256: `a8b58cd9c450af246316b0133c9d47d2a0461071f40dca19b977e7b2560a8bf6`.
- **2560×1440**, native 16:9, 24 fps, **6,793 frames / 283.041667 seconds**. Native PNG framebuffer capture → CRF18 picture → CRF20 H.264 delivery; no upscaling or bitrate budget.
- Approved original voice-04, originals assembled before one pitch-preserving **1.2×** conversion. Complete script retained. 108 captions, 122 procedural sound cues/beds, no music.
- AAC mono / 48 kHz; measured **−16.77 LUFS / −1.70 dBTP** after delivery encoding.

This export supersedes the preserved 720p predecessor. Its metadata lives separately here so the historical film and historical QA remain paired and unchanged. The 302 MB video is a file-viewer artifact, not a size-starved Git object.

## Automated checks completed on this file

- Full audio/video decode with strict error detection: PASS; all 6,793 frames.
- Zero encoder dropped/duplicated frames and zero exact adjacent decoded repeats.
- All-frame 640×360 aspect-correct diagnostics: all 6,793 frames; **zero near-black frames**; 38 atlas pages, 114 overview samples.
- Fourteen large-change candidates were prompts for further sampled visual review, not automatically certified cuts/errors.
- Full-frame SSIM against the CRF18 picture: **0.995028**. This measures codec fidelity, not aesthetic quality.
- Every-frame source camera telemetry: no reported issues, no periodic offset patterns.
- Frozen-source browser preflight: 304 samples, 16 deterministic seeks, no errors/issues/warnings at native 2K.
- Post-render rerun: **66/66 project tests**, **52/52 kit tests**, strict **40 bundled / 20 original files** integrity PASS.
- Source, browser, picture and finalizer manifest checks passed; soundtrack/voice/Foley hashes matched.

## Actual manual sampled visual-review scope

Before the full render: all 60 native-2K source stills / seven sheets, plus full-size problem views; three decoded native-2K clips, six sampled motion frames per clip.

After compression, from this exact final MP4:

- All six chapter contact sheets: **51 sampled frames**.
- All ten 2.5-second overview sheets: **114 sampled frames**.
- All nine additional transition sheets: **72 sampled frames**, around all fourteen automated image-change candidates. These cover opening scale changes, office arrival/departure, the line-to-office arrival, orbital phone-room arrival, phone-to-grid transfer and monitoring-station departure.

Evidence remains under ignored `Animation/output/carrington-event/`: `final-review-*.jpg`, `all-frame-audit/overview-*.jpg`, `final-transition-review/frames.json` and its sheets, native preflight and temporal clips. The tracked `QA.json` and `FRAME_AUDIT.json` identify the compressed file by its matching hash.

## Visible limits and non-claims

- Regional/astronomical transfers are highly time-compressed. Opening Earth descent (~5.3–5.9 s), office return (~108.8–109.1 s), phone-to-grid transfer (~211.3–211.7 s) and station departure (~255.8–256.3 s) can still feel abrupt; brief wall-dominant/close architectural views occur around the office return and station departure. Automated envelope clearance is not universal full-mesh collision certification.
- Some wider transfers have sparse terrain/sky or the planet near a frame edge. Some oblique in-world labels crop. The review does not claim these compositions are uniformly ideal.
- Towns, buildings, ships and terrain remain authored stylized reconstructions. Earth uses public-domain coastline-derived illustrative cartography, not measured satellite imagery or DEM data. Local geography and space scales are compressed.
- Solar-wind, field, electrical and GNSS mechanisms are educational schematic geometry, not calibrated physical simulations.
- Inspection is sampled, **not every-frame native-resolution human approval**. Full automated audio decode/loudness validation is not complete manual listening. No user aesthetic approval is claimed.

Protected original files and earlier projects remain unchanged.
