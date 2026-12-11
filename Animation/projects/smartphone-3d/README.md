# The Hidden World Inside Your Smartphone

A narration-locked, browser-native 3D documentary. The supplied transcript is the
master clock: every shot, caption and chapter card is derived from measured word
timings of the generated voice-over, and the film clock is driven by the audio
element (never by `playbackRate`, trimming or resampling).

## Run

```bash
npm install
npm run dev        # preview at http://localhost:5173
npm run build      # single-file dist/index.html (all JS/CSS inlined)
npm run preview    # serve dist/
npm run qa         # contact-sheet capture (needs a browser — see below)
```

Playback starts on tap (browser autoplay policy). The Render button stays locked
until the user explicitly asks to render; nothing is exported by default.

## Structure

| Path | Purpose |
| --- | --- |
| `narration.txt` | Verbatim transcript (≈1,700 words, no headings) |
| `vo/chunks.json` | Sentence ranges per generated chunk (13 chunks) |
| `vo/durations.json`, `vo/word-timings.json` | Measured chunk durations and per-chunk word timings |
| `audio/vo-full.mp3` | Assembled narration (899 s of speech + chapter gaps + outro silence) |
| `public/audio/vo-full.mp3` | Runtime copy served to the player |
| `data/words.json` | Flat word timings `{w, s, e, sentence, chapter}` |
| `data/sentences.json` | Sentence segments driving caption cues |
| `data/chapters.json` | Chapter timeline (`t0`, `voEnd`, `gapStart`, titles, subtitles) |
| `data/shots.json` | Shot definitions: anchor word, POI, camera move, label |
| `src/engine/timeline.js` | Anchor resolution, shot building, caption cues |
| `src/engine/worlds/*.js` | Eleven procedural chapter worlds (intro → outro) |
| `src/engine/camera.js` | Named-POI camera rigs and move vocabulary |
| `src/engine/renderer.js` | WebGL renderer + RenderPass → UnrealBloom → grade |
| `src/engine/overlay.js` | Burned-in captions, chapter cards, lower-thirds |
| `src/engine/audio.js` | Procedural score pads and SFX (ducked under narration) |
| `src/App.jsx` | Transport, seek, shot board, captions, fullscreen |

## Locked audio

`audio/vo-full.mp3` is assembled from the 13 generated chunks and normalised once
per chapter. It is not re-timed, pitch-shifted, trimmed or resampled: the timeline
is rebuilt from its measured durations (`tools/prep.py` → `data/words.json`,
`data/sentences.json`, `data/chapters.json`). Re-running `npm run prep` rewrites
`data/chapters.json`; authored titles live in that file and must be restored if a
prep run is repeated.

## QA status

`npm run build` succeeds and produces a single-file bundle. Structural checks that
run without a GPU/browser: every shot anchor resolves to a word, every shot POI
exists in its chapter world, all 188 shot rigs produce finite camera states, all
eleven worlds construct and animate, and the overlay draws across the full timeline.
Visual QA (blown/black frames, page errors, console warnings) requires the
contact-sheet harness in `tools/qa.mjs`, which needs a Chromium build:

```bash
npx playwright install chromium
npm run qa -- --times 12,64,128,200,400,600,800,1000
```

Until that runs, no claim of a full visual pass or a rendered export is made.
