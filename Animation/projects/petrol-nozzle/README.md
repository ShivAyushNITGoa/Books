# petrol-nozzle — How Petrol Pumps Know Your Tank Is Full

9:16 (1080×1920) 30 fps, 2601 frames / 86.7 s, one continuous take through a
night forecourt and a giant walk-through petrol-nozzle exhibit. Mechanical
Venturi shutoff explainer: air draw → diaphragm → latch → valve. No electronics.

## Layout

- `narration.json` — chapters (5), captions (78, 1–3 words, ≥0.35 s), voiceover hash.
- `script.txt`, `delivery/` — supplied voiceover take + `captions.srt` sidecar.
- `direction/` — timing (T beats), math, choreography (KEYS rail, WINDOWS,
  stateAt), camera (orientation track, focus fit, audit data).
- `story/shots.js` — 26-beat sheet (one per sentence), focus/kind/labels.
- `world/` — kit, layout (map + solids), sky (IBL + fog + moon), station
  (forecourt), exhibit (nozzle cutaway + animated mechanism).
- `ui/overlay.js` — title, chapter/view label, gold word captions, leaders.
- `tests/production.test.mjs` — node gates (no browser). `tests/browser.mjs`
  — playwright gate (needs `CHROMIUM_PATH=/tmp/chromium`).
- `tools/render.mjs` — `--still T` / `--review` (QA, always allowed) and the
  MP4 render (blocked by `render-policy.json` until authorized).
- `DIRECTION.md` — decisions and QA log.

## Run

```sh
# from Animation/
node --test projects/petrol-nozzle/tests/production.test.mjs
CHROMIUM_PATH=/tmp/chromium node projects/petrol-nozzle/tests/browser.mjs
node projects/petrol-nozzle/tools/render.mjs --review   # QA sheet
node projects/petrol-nozzle/tools/render.mjs            # refuses while preview-only
```

Serve a live preview (`tools/server.mjs serve({port:3476})`) and open
`/projects/petrol-nozzle/index.html`.

Assets: voiceover copied from the donor build
`Animations/projects/petrol-nozzle/audio/vo.wav`; caption font
`projects/alexandria/assets/Caption-Heavy.ttf`; three r170 from
`engine/vendor/three.module.js`.
