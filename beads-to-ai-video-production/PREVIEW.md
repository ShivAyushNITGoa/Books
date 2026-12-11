# Simple preview player — every layer, switchable, still light

`preview.html` + `src/preview.ts` is a standalone player for reviewing the
film layer by layer: **visuals, GFX overlays, VFX post, VO, Music, SFX,
Master** — each can be toggled and trimmed independently, so any element can
be auditioned alone or in any combination. The full production player
(`index.html` → `src/App.tsx`) is untouched.

**Run it**

```bash
npm run build:preview   # → dist-preview/ (static, deployable as-is)
npm run serve:preview   # → http://localhost:5174/  (also /preview.html)
# or, on the main dev server: http://localhost:5173/preview.html
```

---

## 1. Deep analysis: the film's separable layers

| Layer | Where it lives | How it is produced |
|---|---|---|
| 3D visuals | `film/engine.ts` + 19 world builders | deterministic `Engine.draw(t)`; worlds built lazily, warmed ~12 s ahead, pruned outside ±~25 s |
| GFX overlays | `film/overlay.ts`, `film/overlay2.ts` (2D canvas over the GL) | karaoke captions, title card, chapter cards/chyrons, lower-thirds, end credits |
| VFX post | engine composer | RenderPass (MSAA 4× HalfFloat) → UnrealBloom → grade shader (DOF, grain, vignette, chromatic aberration, saturation/tint, fades) → Output |
| VO | `src/assets/vo-full.mp3` | the repo narration at original speed; the master clock of the whole film |
| Music | `film/score.ts` (+ `film/audio0.ts` intro) | procedural score, era per chapter, **ducked under the VO inside the render** (0.3 under speech, swelling in title gaps/outro) |
| SFX | same renders | sound design derived from the shot list (whips on cuts, loom/census/lab/PC/network textures, chapter impacts) |

Key structural facts the design relies on:

- Inside every score render, **music and SFX already run on separate buses**
  (`music` / `sfx` gains → master). So stems cost no new synthesis code:
  `renderChunk(i, stem)` / `renderScore(stem)` render the identical graph
  with the other bus disconnected (its ducking/level automation untouched).
- The grade shader's effects are independent uniforms (`uDof`, `uGrain`,
  `uVig`, `uChroma`) and bloom is a separate pass — each can be switched
  without touching the others. `Engine.fx = { bloom, dof, grain, vig, chroma }`
  exposes them (all on = the authored cinema grade); the older `fxLight`
  master switch still works.
- `drawOverlay` now takes `gfx?: boolean`: with GFX off it draws *only*
  captions, so "Captions" and "Titles & GFX" are independent toggles.

## 2. Player design

- **Vanilla TypeScript, no framework.** Only `three`, the engine, the two
  overlay passes, the timeline and (for stems) the score renderer are
  imported. React, Tailwind and the production console are tree-shaken out.
- **VO is a plain `<audio>` element and the film clock** (`playbackRate = 1`,
  never stretched). Volume/mute are element properties — no `AudioContext`
  is needed for the VO at all, so the most important stem has the fewest
  failure modes. A silent rAF fallback clock exists only if a browser blocks
  audio before the first click.
- **Stem deck (Music/SFX).** A tiny scheduler around the film clock:
  - the `AudioContext` is created lazily on the first Play (user gesture),
    and only if a stem is on;
  - chunks (90 s intro, then 60 s) are rendered **only for enabled stems**
    and only within an 80 s window around the playhead; buffers behind the
    playhead are dropped (one stereo chunk ≈ 16 MB);
  - **pre-roll, like the original player**: 0.7 s after load (and after any
    paused seek, or when a stem is switched on while paused) the chunk under
    the playhead is synthesised in the background — no `AudioContext`
    needed for that — so pressing Play starts VO + music + SFX together
    from the first second instead of fading the score in late;
  - **renders are serialised deck-wide, earliest chunk first** — one
    offline render at a time across both stems, so peak CPU/RAM stays low
    even on small machines (two concurrent 60 s stereo renders plus WebGL
    can saturate a 2-core box);
  - scheduling re-derives its mapping from `vo.currentTime` for every
    chunk, pause freezes the context clock (`ctx.suspend()`), seeks stop
    and reschedule — stems cannot drift from the words;
  - each stem row shows its live state (`synthesising…` / `playing` /
    failure reason) and has its own volume; Master trims everything
    (VO element included).
- **Draws only when needed.** rAF paints only while playing; seeks,
  scrubs and any layer toggle paint exactly one frame. World warm-up/pruning kept.
- **Resolution matches the display.** The default is *Auto*: the
  framebuffers are sized to the canvas's on-screen size × devicePixelRatio
  (capped at 1920×1080), refitted on resize via `ResizeObserver` — so the
  picture is never upscaled (a fixed 540p buffer stretched over a large
  window was noticeably soft). Fixed 540p/720p/1080p remain available for
  weak machines; at the same size, the only remaining softness is the
  authored depth-of-field at the frame edges, which the VFX row can switch off.
- **Controls:** transport (play/restart/seek/chapter/fullscreen, live
  shot readout), Visuals (resolution, Captions, Titles & GFX),
  VFX (Bloom / Depth of field / Film grain / Vignette / Chroma fringing +
  Cinema/Light presets), Audio stems (VO / Music / SFX on-off + volume,
  Master + mute). Keyboard: Space, ←/→ (Shift = 5 s), M, F.
- The `window.animations` hook (`config`, `draw(t)`, `engine`, `audio()`)
  is preserved for frame-by-frame QA (`?noaudio` = silent stills); the
  audio report now includes per-stem cache/schedule state. The 2K render
  stays locked — there is no render code path in this player.

## 3. Bug found & fixed along the way

Seeking into later chunks made stem renders throw
`Failed to execute 'setValueAtTime' on 'AudioParam'`: the synth helpers in
`score.ts`/`audio0.ts` accepted slightly negative times (e.g. a whip burst
at `shot.t0 − chunk.t0 − 0.07` when a shot starts exactly on a chunk
boundary), which `AudioParam` rejects. The helpers (`tone`, `burst`,
`kick`, `hit`) now clamp to `t ≥ 0`. This also fixes silent music/SFX
drop-outs the full player would have had on those chunks
(`renderChunk(9, "music")` — the failing case — now renders cleanly).

## 4. Measured result

| | Full player | Simple preview |
|---|---|---|
| HTML | 16,261 kB (in `dist/index.html`) | **7.53 kB** (gzip 2.31 kB) |
| JS | (included above) | **981 kB** (gzip 290 kB) — three.js + engine + score synth |
| VO | base64 inside the HTML, blob-fetched before play | **11,204 kB separate asset, streamed** |
| Bytes before first frame | ~9,001 kB gzip | **~292 kB gzip (≈ 31× lighter)** |
| Audio CPU at boot | AudioContext + intro render before play | **zero** — nothing renders until Play, and only for stems that are on |

Verified headlessly on the built player (:5174), zero page errors:
VO metadata 1120.29 s with the film clock tracking it; stems synthesise
and schedule from Play (chunks [0], then ahead), stop/start per toggle,
reschedule on seek; the previously failing chunk renders now succeed for
both stems (`renderChunk` 9/10/14/3 × music/sfx); VFX toggles flip the
engine passes live; GFX-off stills show a clean picture. In the CPU-only
test sandbox (software WebGL), concurrent playback + synthesis is slow —
on any GPU browser a 540p frame is a few ms and offline renders run on
the audio thread, off the main thread.
