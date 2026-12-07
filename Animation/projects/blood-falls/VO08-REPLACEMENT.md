# VO08 — voice replacement for the user-supplied revision-08 master

Source video: `blood-falls-revision-08-2k.mp4` (user-pushed to repo root on
`main`, commit b53f04b; copied to `source/`). 131.76 s, 1440×2560@24 fps,
H.264 + AAC 48 kHz stereo. Its burned-in captions and chapter headers
(00 / THE BLEEDING · 02 / THE WATER BELOW · 04 / THE HIDDEN WORLD) identify
it as an earlier "revision 08" Blood Falls film. The video stream is used
**unchanged** (stream copy) — only the audio track is replaced.

## Recovering the original script

No script shipped with the file, so the transcript was recovered with
PocketSphinx free-form decoding of the extracted mono audio (372 tokens,
0.17 → 129.6 s, wall-to-wall narration). Decode garbles were corrected from
context and the established Blood Falls science: "is bizarre places cold
blood falls it lies in antarctica is much more dry valleys with a tailor
glacier" → "This is Blood Falls. It lies in Antarctica's McMurdo Dry
Valleys, where the Taylor Glacier meets the frozen landscape"; "reached in
on" → "rich in iron"; "sea water was flooded the smelly" → "seawater
flooded the valley"; "window into it didn't ecosystem" → "a window into a
hidden ecosystem". Restored script: `script-vo08.txt`.

## Replacement track

Nine voice-24 takes (same freshly generated voice as R03), placed at the
original narration's own beat times so the new VO lands on the film's
burned-in captions. Placement (`assets/narration-vo08.flac`, 131.76 s,
loudnorm I=-16 TP=-2):

| take | starts | covers original beat | verified against burned caption |
|---|---|---|---|
| g1 | 0.17 | opening: the glacier is bleeding | — |
| g2 | 18.87 | Blood Falls / Dry Valleys / 1911 | — |
| g3 | 38.76 | salty iron reservoir, ancient sea | — |
| g4 | 59.99 | salt lowers freezing point | "The answer" @60 s ✓ |
| g5 | 76.29 | rust particles stain the ice | — |
| g6 | 90.84 | microbes, iron + sulfur chemistry | — |
| g7 | 103.50 | isolated world / window | — |
| g8 | 115.33 | ancient water + chemistry + life | "life have" @120 s ✓ |
| g9 | 124.30 | hidden underneath (closer) | — |

All takes fit their slots (g6 trimmed once: 15.22 → 10.79 s vs slot 12.66 s).
Mix assembly: sample-exact placement, no overlap, 1.2 s fade-out.

## Deliverable

- `delivery/blood-falls-revision-08-2k-voice24.mp4` — 21.2 MB, 2:11.75,
  video stream-copied (bit-identical picture), AAC 160k mono replacement VO,
  faststart for web streaming. Serveable at
  `/projects/blood-falls/delivery/blood-falls-revision-08-2k-voice24.mp4`.
- Takes: `assets/voice/vo08-g1..g9.wav`; mix: `assets/narration-vo08.flac`.
- The in-repo R03 live film (port 5019) is untouched. Our render policy
  gate does not apply: this mp4 was not produced by `tools/render.mjs`.
