# The Ocean That Suddenly Started Disappearing

Separate Aral Sea project. **Current deliverable: revised narration audio only.**
World, characters, satellite transformations, camera design, SFX/VFX, and the film
preview are not finished. No full video render has started. Keep the user's gate:
open the completed live film preview **before** full video rendering.

## Revised narration

- `script-tagged.txt`: the user's revised title, complete transcript and delivery tags.
- `script.txt`: identical spoken words, without direction tags. Title is not narrated.
- `audio/directed-original-01.mp3` … `07.mp3`: new original voice-04 synthesis takes.
- `audio/takes.json`: selected input files, original wording, actual punctuation-guided synthesis text.
- `audio/direction.json`: every paragraph's delivery direction and explicit pause edits.
- `delivery/aral-sea-directed-voice04-1.2x.mp3`: listening/download copy, 192 kbps, **5:10.792**.
- `delivery/voiceover.flac`: lossless 48 kHz mono master for the future film.
- `delivery/captions.srt`, `narration.json`, `audio/amplitude.json`: rebuilt final-tempo timing and amplitude envelope.
- `delivery/audio-report.json`, `delivery/audio-qa.json`: hashes, processing provenance, full-decode and level checks.

**Important limitation:** this speech interface accepts no emotion/style parameter
and explicitly prohibits bracketed tags in synthesis text. The tags are saved as
direction, never spoken. New synthesis uses punctuation to suggest emphasis and
suspense. Assembly adds ten editorial pauses, including **1.6 seconds before
“Until one day…”** at final tempo. This is an approximation, not a claim that the
synthesizer interpreted SHOCKED, LOWER VOICE, FAST, or other performance tags.
No per-emotion pitch or speed effects were applied. The standing overall **1.2×**
request remains in effect.

The seven selected originals are decoded and assembled first, pause boundaries
are estimated from measured silence with paragraph weights, and silence is
inserted without discarding any source audio. One pitch-preserving `atempo=1.2`
is then applied to that assembly; final padding is exactly 7,459 frames at 24 fps.
Both delivered files decode to **14,918,000 samples**. MP3 measured **−16.5 LUFS**,
**−0.9 dBTP**; no clipping. Paragraph/caption estimates are not forced phonetic
alignment and may need fine adjustment during visual direction. Technical checks
are not a claim of full-length human listening or exact emotional delivery.

Earlier untagged `audio/original-*.mp3` and `audio/earlier-takes.json` are preserved
but not selected by the new assembly. Carrington and its frozen delivery are
unchanged.

## Rebuild and test

From repository root, with Python 3 and FFmpeg installed (or the repository's
`Animation/node_modules/ffmpeg-static/ffmpeg`):

```sh
python3 Animation/projects/aral-sea/tools/assemble_directed_audio.py
node --test Animation/tests/aral-audio.test.mjs
cd Animation && npm test
```

`tools/retime_audio.py` delegates to the same current assembly to prevent an old
entry point bypassing tagged pause edits. Intermediate PCM/FLAC files and logs
live in ignored `Animation/output/aral-sea/`. Do not retime the delivered master
again. Do not use browser playbackRate to implement the requested narration pace.

## Remaining film direction requirements

The satellite-view transformation remains the backbone: identical coastline
viewpoint at **1960, 1975, 1989, 2000, 2014**, connected to the harbour, canals,
cotton, dust-storm and northern dam scenes. Abundant relevant SFX/VFX must sit
beneath intelligible narration. Deep planning, detailed dimensional characters,
coherent connected geography and motivated non-pendulum camera direction remain
required. A 2014 eastern South Aral drying view must not imply the entire lake
vanished permanently; later intermittent eastern water and partial North Aral
recovery need accurate treatment. Preview gate remains outstanding.
