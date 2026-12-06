# Blood Falls — The Glacier That Bleeds (R02 · photo-documentary)

A portrait explainer built **entirely from authentic pulled visuals**: the open
repository `github.com/hdugan/MCM_2018BloodFallsEvent` (Doran, Siegfried,
Dugan, Hubbard & Lawrence, 2018; **CC BY-NC 4.0**) — 61 daily field-camera
stills of the September–October 2018 Blood Falls event plus the study's
figures — narrated by a freshly generated voice (voice-24, native speed).

## What the film is

In September 2018 the glacier surface sank ~15 mm and Blood Falls surged for
six weeks while lake thermistors recorded cold, salty brine sliding into West
Lake Bonney's deep layer. The film walks that event: valley → study map →
the falls → September 9 (stain ignites) → six-week time-lapse → the GPS and
thermistor data → the ancient-seawater source → closing credit card.

## Sources (`tools/prep-photos.py` → `photos.json`)

- `assets/photos/stills/2018-09-01..2018-10-31.jpg` — 61 stills, resized to
  720px progressive JPEG. Camera: Campbell Scientific CC5MPX, daily 12:01 PM
  (+13 UTC), Taylor Glacier terminus at Lake Bonney (77.72 S, 162.27 E).
- `assets/photos/figures/` — `map.jpg` (Figure 1, Sentinel-2 study map),
  `sensor.jpg` split into panels `sensorA/B/C.jpg` (Figure 2: GPS elevation +
  velocity / zoom / thermistor anomaly depths), `event.jpg` split into dated
  cells `eventA..D.jpg` (Figure 3: Sep 9 / Sep 10 / Sep 20 / Oct 6 crops).
- 71 media files, ~5.7 MB total; manifest with credit in `photos.json`.
- Photographs are reframed (cover-fit Ken Burns) but never altered; on-screen
  date stamps (`2018-09-16 · 12:01 PM`) and figure tags; closing credit card
  holds from 89 s to the end.

## Player (`film.js` + `ui/picture.js`)

- Pure 2D canvas photo engine (`direction-lite.js` keeps only `shotAt`; the
  3D world/camera of R01 is retired). Per-shot mapping table keyed
  `phrase:variant` → [photo, Ken Burns params]; time-lapse phrases 8/9/10/24
  cycle the ACTUAL daily stills in date order, focus biased to the terminus.
- Painter exposes `paint.photoFile(t,shot)`, `paint.kb(t,shot)` (exact mapping)
  and `paint.warm(files)`; film.js warms the painter's own cache before
  `ready` — first paint of any shot never races an image load (a lazy-cache
  regression caught by the suite and fixed with `paint.warm`).
- Short dissolves: 0.34 s continuous, 0.5 s chapter, none on matched cuts;
  last-good fallback holds a photo if any decode ever lags.

## Audio pipeline (`tools/`)

`prepare-audio.py` (voice-24 takes 01-place/02-event/03-signal/04-meaning,
silence-aware clause cues) → `align-narration.py` (PocketSphinx 100 Hz;
respellings: thermistors→therm·is·stores; non-letter tokens skipped) →
`storyboard.py` (word-trigger beats, dissolve phrases 6/12/19, science cues
STRONGEST EVENT / GLACIER SURFACE DROPS 15 MM / COLD SALTY PULSES INTO THE
LAKE / ANCIENT SEAWATER BENEATH THE ICE / HIDDEN RESERVOIR 3 KM UPSTREAM /
IRON RUSTS ON CONTACT WITH AIR).

## Rev 2 record

- Duration 92.3796 s · 2218 frames @24fps · 74 shots · 26 phrases · 233 words ·
  96 captions · 50 anchors · 7 scene families (open/map/falls/event/
  timelapse/sensor/close).
- Suite GREEN (`tests/film.mjs`): policy gate (preview-only, pictureRevision 2),
  all 71 photos fetch 200, 74 non-trivial picture probes, time-lapse cycles
  51 distinct stills, exact photo-mapping guard (painted frame == reference
  draw of the mapped photo at painter's KB params), title + credits verified,
  deterministic re-renders, playback synced, mobile-390, native-2K still.
- `tests/frames.mjs`: 71 photos decode, timelapse shots ≥2 distinct stills,
  222 detail stills, 2218 frames captured; atlases rebuilt (9 all-frame +
  8 shot sheets under `output/blood-falls/review01/`).
- QA: `LD_LIBRARY_PATH=/tmp/lib PREVIEW_URL=http://127.0.0.1:5019 node
  Animation/projects/blood-falls/tests/film.mjs`; recapture `CAPTURE_FRAMES=1
  … tests/frames.mjs`; atlases `Animation/.venv/bin/python tools/frame-atlases.py`.

## Policy

`render-policy.json` rev 2: preview-only, per-film authorization unchanged;
2K render (`tools/render.mjs`) blocked until the user explicitly authorizes
it for this film. Source provenance recorded in the policy file.
