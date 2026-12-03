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
