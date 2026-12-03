# Runway at Sea — final refinement, revision05

## User request and authorization

The user requested removal of caption backgrounds while keeping the rest,
one final visual enhancement pass, then explicitly requested a monitored full
2K render and opening the rendered video. That final render instruction
supersedes the earlier preview-only restriction in the same message.

## Picture changes

- Removed only the narration-caption backing rectangle and its border. Original
  words, timing, font sizing, dark glyph outline, ivory/cyan/gold colour treatment
  and thin gold underline are retained. Essential diagram callout pills remain.
- Applied a restrained opposing cool edge light to all seven scene families:
  carrier/ocean, airborne airflow, cockpit, analogy, runway, catapult mechanism
  and wing section. Material dithering reduces visible tonal banding.
- Finished all fighter instances with gear scissor braces/hydraulic lines and
  underside service seams, including low-angle launch and departure views.
- Added analytic wave-normal/Fresnel highlights and curved attached shoulder
  foam for better ocean/ship separation. Updates remain deterministic in time.
- Preserved all authored camera paths, 49 shots, mechanism action, ski-jump
  distinction, original voice19/native speed and 96 two–three-word cues.

## Verification before encoding

`tests/film.mjs`: 2,176 frame poses, 149 picture probes, 15 framing endpoints,
original audio hashes, 390px layout and native 1440×2560 still passed; no browser
errors or failed resources. `tests/explorer.mjs`: 1,081 cycle checks, 32 view
probes, silent playback and narration restoration passed. `tests/final-polish.mjs`
checks the actual caption painter has no backing rectangle (only the existing
3px underline), unchanged words/outlines and idempotent scene finishing.
`tests/latest-preview.mjs` passed the revision05 root entry, native-rate playback,
top-level controls and pending-render video fallback. Actual system, ramp and
native2K source stills were inspected. These are not encoded-file proof.

## Render and delivery gates

Full native 1440×2560, 24 fps, 2,176 frames. H.264 CRF18, AAC192k, original lossless
voice/SFX mix. Output is ignored at `Animation/output/carrier-launch/`.
`render-status.json` records progress and the live page displays it.
The final-video route stays gated off until the complete encode is decoded and
verified; it must never play an old or partial video while this revision renders.
After encode: whole-file decode, exact dimensions/frame count, encoded signal
probes, audio loudness/peak, actual encoded-frame inspection and native-player
QA with WebGL disabled. Final results will be recorded in `DELIVERY.json` only
when those gates have completed. Locked engine and other films are unchanged.

## Completed delivery

All 2,176 frames encoded and the complete file passed strict decode. Verified
1440×2560/24fps, 90.666667s, 53,476,258 bytes. 39 encoded picture
probes passed; audio is -16.2 LUFS / -1.4 dBFS true peak.
Native-player QA passed with WebGL disabled: 33 frame probes,
unmuted native-rate playback, byte ranges, 390px layout and no browser errors.
Actual encoded frames at26.5/61.4/89.5s and the final root-route player screenshot
were inspected. Source SHA256 independently matches the encoded manifest.
The final preview now opens the complete native video, not the live WebGL film.
See `DELIVERY.json` for exact checksum and recorded checks. No claim of exhaustive
manual frame-by-frame artistic review or new user approval.

## Regeneration and durable-storage correction

The prior MP4 lived only in ignored `Animation/output/` and was not retained
across workspace recovery. The user explicitly authorized regeneration,
continuous monitoring and pushing all. Picture/narration source is unchanged.
The new final MP4 and matching metadata are promoted into Git-backed
`delivery/` after complete-file verification, and the native player now reads
that durable path. `tools/save-delivery.mjs` enforces verified SHA256 and the
GitHub per-file size limit. The default preview chooses the completed video
when available; ignored output remains only a working/QA cache.

### Regenerated delivery completed

New encode finished all 2,176 frames and passed strict whole-file decoding,
39 encoded picture probes and audio checks (-16.2 LUFS,
-1.4 dBFS true peak). Native player passed33 picture probes,
unmuted1× playback, HTTP ranges and390px layout with WebGL disabled and no
browser errors. Encoded frames26.5/61.4/89.5s were inspected again.
The source hash is unchanged from the prior version. Durable MP4 size:
52,138,292 bytes. SHA256: `5524a0b1b1eccc0cc73df6eb7f1c8ac02b435f704bbec750405a5be1d26cee4e`.
The Git-backed `delivery/` MP4—not a disposable output file—is the canonical
preview/download target. `DELIVERY.json` and the adjacent media metadata record
the new verification results and checksum.
