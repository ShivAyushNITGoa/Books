# Simple preview player — visuals + VO only

`preview.html` + `src/preview.ts` is a standalone, lightweight player for
reviewing the film: the same 3D picture and the same voice-over, nothing else.
The full production player (`index.html` → `src/App.tsx`) is untouched.

**Run it**

```bash
npm run build:preview   # → dist-preview/ (static, deployable as-is)
npm run serve:preview   # → http://localhost:5174/  (also /preview.html)
# or, on the main dev server: http://localhost:5173/preview.html
```

---

## 1. Deep analysis: what the full player costs

Measured on the production build (`npm run build`):

| Cost | Full player | Why |
|---|---|---|
| Page weight | **16,261 kB single HTML (9,001 kB gzip)** | `vite-plugin-singlefile` inlines everything; the 11.2 MB VO becomes ~14.9 MB of base64 inside the HTML |
| Time to playable | whole VO download **+** first score render | `prepareAudio()` fetches the entire MP3 into a blob, and only resolves after the 90 s intro score chunk is synthesised |
| Audio CPU | continuous | `PreviewAudio` runs an `AudioContext` graph and offline-renders stereo 32 kHz score/SFX chunks (`score.ts` + `audio0.ts`, ~390 lines, 90 s + 60 s chunks) just ahead of the playhead, with a cache/scheduler |
| UI CPU/DOM | React 19 tree re-rendered ~16×/s | production console: ~300-button shot board, shot strip, chapter chips, 3-slider mixer, render-gate panel, master-prompt modal (with `MASTER_PROMPT.md` embedded) |
| GPU | 4-pass composer at up to 1080p | RenderPass (MSAA 4× HalfFloat) → UnrealBloom → grade shader (10-tap DOF, grain, chromatic aberration) → Output, `preserveDrawingBuffer: true` |

None of that is needed to judge the picture against the narration. The parts
that *are* the film are cleanly separable:

- `film/engine.ts` — deterministic `Engine.draw(t)`, lazily-built worlds,
  warm-ahead + prune memory strategy;
- `film/director.ts` / `beats.ts` / `pois.ts` / `rig.ts` — phrase-anchored shots;
- `film/overlay.ts` + `overlay2.ts` — the film's own burned-in captions,
  lower-thirds, chapter cards and credits (part of the picture);
- `film/timeline.ts` — chapters/word timings;
- one `<audio>` element — the VO at `playbackRate = 1`, which is already the
  master clock in the full player.

## 2. Design of the simple player

- **Vanilla TypeScript, no framework.** `src/preview.ts` (~230 lines) imports
  only `three`, the engine, the overlays and the timeline. React, Tailwind,
  `playerAudio.ts`, `score.ts`, `audio0.ts` and `App.tsx` are never imported,
  so they are tree-shaken out of the bundle entirely.
- **Separate build config** (`vite.preview.config.ts`): no singlefile plugin,
  no React/Tailwind plugins, `assetsInlineLimit` left at the default so the VO
  is emitted as its own file and **streamed** by the browser (range requests),
  never base64-inlined and never blob-fetched.
- **No AudioContext at all.** Volume/mute are `<audio>` element properties.
  The film clock is `vo.currentTime` while playing; a silent rAF fallback
  clock exists only so the picture still moves if a browser blocks audio
  before the first click. `playbackRate` is pinned to `1` — the narration is
  never time-stretched.
- **Draws only when needed.** The rAF loop paints only while playing; seeks,
  scrubs, caption/quality/FX changes paint exactly one frame. A hidden tab
  stops rAF automatically. World warm-up (t + 12 s) and pruning (±~25 s
  window) are kept, so memory stays bounded over the 18:38 runtime.
- **540p by default** (0.52 MPix — a quarter of 1080p's pixels), 720p/1080p
  selectable. **FX: Light** sets the new `Engine.fxLight` flag (default off,
  so the full player is unaffected): the bloom pass is disabled and the
  depth-of-field term in the grade shader is zeroed — the two most expensive
  passes on weak GPUs — while framing, grade and overlays stay identical.
- **Controls (one bar):** play/pause, restart, seek, chapter select,
  captions toggle, resolution, FX mode, mute + volume, fullscreen.
  Keyboard: Space, ←/→ (Shift = 5 s), M, F.
- The `window.animations` hook (`config`, `draw(t)`, `engine`, `audio()`)
  is preserved, so the frame-by-frame QA shooter works against this player
  unchanged (`?noaudio` for silent stills). The 2K render stays locked —
  there is no render code path in this player at all.

## 3. Measured result

| | Full player | Simple preview | |
|---|---|---|---|
| HTML | 16,261 kB (in `dist/index.html`) | **4.85 kB** (gzip 1.81 kB) | |
| JS | (included above) | **964 kB** (gzip 284 kB) — three.js + film engine only | |
| VO | base64 inside the HTML, blob-fetched before play | **11,204 kB separate asset, streamed** | |
| Bytes before first frame | ~9,001 kB gzip | **~285 kB gzip** | **≈ 31× lighter** |
| Audio stack | AudioContext + offline score synth | one `<audio>` element | |

Verified headlessly against the built player on :5174: zero page errors;
VO metadata 1120.29 s (the full 18:40.29 master), film clock tracking the
audio element after Play (t = 2.92 s after 3 s); chapter seek, 1080p and
FX-Light toggles all live; frames at 5 / 92 / 406 / 676 / 814 / 995 / 1050 s
match the full player's fixed reference frames (Turing tape, DOS screen,
Turing-test Q&A screen, recap transistor, credits) with no blown whites.
