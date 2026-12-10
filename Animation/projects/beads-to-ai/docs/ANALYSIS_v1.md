# How the v1 film (`create-computer-history-documentary.zip`) was actually made

Reverse-engineering of the delivered zip, plus what the other repo branches contribute.
This is the evidence base for `docs/MASTER_PROMPT.md` and for the v2 rebuild in this folder.

## 1. What the zip contains

```
index.html              12 lines, single #root + canvas host
package.json            react 19.2.6, three 0.187, vite 7.3.7, tailwind 4, vite-plugin-singlefile
vite.config.ts          react() + tailwindcss() + viteSingleFile()  -> one self-contained HTML
src/App.tsx             415 lines — preview UI, playhead, shot board, audio buses
src/film/engine.ts      210 lines — renderer, bloom, one grade shader, deterministic draw(t)
src/film/director.ts    117 lines — 43 shots, camera keyframes, per-shot FX
src/film/world.ts       180 lines — sky dome shader, IBL presets, dust, light shafts, glow
src/film/assets.ts      801 lines — gears + involute teeth, Antikythera train, abacus, phone, die,
                                    vacuum tube, punch card, neural net, transistor, chip
src/film/chars.ts       703 lines — procedural people (IK arms), hands, sheep, amphorae, baskets,
                                    scrolls, wax tablet, balance, coins, trees
src/film/tex.ts         299 lines — ~20 procedural CanvasTextures (stone, bronze, wood, cloth…)
src/film/worldAgora.ts  715 lines — terrain, harbour, town, stoa, stalls, crowd, livestock
src/film/worldWorkshop.ts 377 lines — stone workshop, Antikythera on a bench, lamp, sky
src/film/worldsTech.ts  573 lines — night study + phone, silicon die macro, timeline corridor
src/film/worldsMisc.ts  688 lines — antique globe study, Aegean sea + seabed
src/film/audio.ts       266 lines — OfflineAudioContext score/SFX synthesis
src/film/overlay.ts     200 lines — captions + HTML-free 2D overlay, project() helper
src/film/words.json     283 word timings (0–90 s of the narration)
src/assets/             earth.jpg, vo-demo.mp3 (90 s trim of the repo vo.wav)
```

## 2. The pipeline it encodes

1. **Frame is a pure function of time.** `Engine.draw(t)` takes film seconds, picks
   `shotAt(t)`, samples a Catmull-Rom camera path, sets fov/near, updates the world with
   `{u, t0, t1, id}`, then renders through `EffectComposer`. No `requestAnimationFrame`
   state, no accumulated physics — so any frame can be reproduced on demand. That is what
   makes both scrubbing and server-side export possible (`window.animations.draw(t)`).
2. **One scene graph per world, one camera.** All 7 worlds are built once at startup and
   stay resident; the shot's `world` id swaps `renderPass.scene`. Cheap "cuts" that are
   still spatially real (parallax, real reflections, real shadows).
3. **Shots are data.** `Shot = {id,t0,t1,world,cam[],ease,exposure,bloom,dof,flashIn,
   whipIn,fadeIn,type,note}`. Each `K(u, pos, look, fov)` is a keyframe; the engine eases
   `u` and interpolates. Transitions are cut edges decorated with a flash, a 16-tap whip
   blur, or a fade — never a teleport disguised as a dissolve.
4. **Narration authors the timeline.** `words.json` supplies per-word `[word, start, end]`;
   shot boundaries sit on the word that changes the subject (e.g. S05 ends at 11.40 =
   "More than 2,000 years ago"). Captions are drawn from the same array, so they can never
   drift from the voice.
5. **Audio is one deterministic offline render.** `OfflineAudioContext` synthesises score +
   SFX with `linearRampToValueAtTime` automation from the shot list; the decoded VO is
   mixed on top with ducking baked in. Same buffer for preview and export → the export has
   exactly what was auditioned. Later revision split VO and score onto separate buses with
   live gains (better for review, identical for export).
6. **Preview = single-file HTML.** `viteSingleFile()` inlines JS/CSS/asset data URIs, so one
   `dist/index.html` is the deliverable preview; the same page exposes
   `window.animations = {config, draw, shots}` for a headless renderer.
7. **Export was gated.** `FILM.renderArmed=false` plus a UI lock; the zip ships source only.

## 3. What it does well (worth keeping)

- Deterministic `draw(t)` and a shot list as data — this is the single most important
  structural decision. It makes frame-by-frame review, resumable rendering and 2K export
  possible without re-authoring anything.
- Real gear geometry: involute-ish teeth generated from module/teeth count and meshed by
  phase offset, so the Antikythera train and the abacus actually *work*, not just rotate.
- Captions, timing and animation share one source of truth.
- Materials via procedural canvas textures: zero binary assets, consistent palette, no
  licence issues.
- Per-shot lens language encoded as data (macro vs wide → different DOF).

## 4. What is weak (what v2 must fix)

| # | Weakness | Concrete evidence | v2 fix |
|---|---|---|---|
| 1 | Only 90 s of 885 s exist | `FILM.duration=90`, 43 shots | Author the full voice-over, ~200 shots |
| 2 | Depth of field is a radial screen-space blur | `uDof` uses `length(c.xy)`, so the frame *edge* is soft, not an out-of-focus background | Two-pass masked DOF on a real CoC derived from the shot's focus distance |
| 3 | Grade is one 40-line shader | no shadow lift, no per-era LUT, no halation | Per-era colour identity + filmic curve + halation |
| 4 | Worlds are rooms with props, not worlds | agora is the only exterior; ENIAC, Jacquard, Babbage, PCs, network, AI don't exist | 8 world families, each with foreground/middle/background layers and moving background life |
| 5 | Characters are blocky | `makePerson` is lathe + spheres, no cloth, no faces beyond dots | Silhouette-first redesign, better faces/hands, clothing layers |
| 6 | Several shots don't read as their narration | the 11.4 s "bronze gear" beat framed a wax tablet | Frame audit per narration line (see `docs/AUDIT.md`) |
| 7 | Light leaks / blowouts | blown window + bloom washed the workshop | Controlled exterior exposure, bloom threshold per shot |
| 8 | Audio mix can't be inspected | ducking baked into one buffer | Separate VO/score/SFX buses in preview, same offline mix for export |
| 9 | No export tooling in the zip | render locked, no renderer | `tools/render.mjs` (headless Chrome, resumable PNG frames + ffmpeg) |

## 5. Other branches of the repo

| Branch | What is there | Used for |
|---|---|---|
| `arena/ee0ab61f-books` | `Animations/projects/beads-to-ai-documentary/`: `audio/vo.wav` (78 MB, 885.29 s mono 44.1 k), `vo.words.json` (2 605 words), `script.json` (268 sentences), 13 VO parts | **the film's voice-over and timing authority** |
| `asset-library/3d-foundation` | `Animation/` engine: `engine/world.js`, `project.schema.json`, `locked/` approved 30 s film with SHA-256 manifest, `story/PRODUCTION_LESSONS.md`, `tools/production` | production *method* only (deterministic project format, lock discipline, carry-forward lessons). Different stack (vanilla r170 + project JSON), so no code is imported |
| `main` | the v1 zip, editing tooling, `build_video.py` (image/Ken-Burns talk-show builder) | v1 zip analysed above; the Python builder is for still-image episodes, not 3D |
| `arena/927251ad-books`, `arena/38062073-books`, `editoring/*` | `editing/MASTER_PROMPT.md`, `IMAGE_PROMPT_FRAMEWORK_v7.txt`, `build_video.py`, `gen_cue_classes.py` | the "master prompt" *format* the user already likes (rules R0–R6, cue:asset:duration, one-command build) |
| `arena/9b3286e3-books`, `ff207b7a`, `07b9fb67`, `5196ed23` | `editing/three-demo/` (timeline.json + render.mjs + full_build.py) | precedent for a headless Three.js frame renderer |
| `arena/21f45312`, `635bbdb1`, `6361edd8`, `941392c8`, `658d17f1`, `b8bd765c`, `cd67ca60` | iterations of `Animation/` incl. `3d-assets/`, aral-sea, alexandria, carrington | asset and camera lessons (`PRODUCTION_LESSONS.md`) |

**Conclusion:** the only assets the repo actually contains for this film are the VO, the
word timings and the transcript. Everything visual has to be built, which is why v1 is a
generator rather than an asset import — and why v2 continues that approach.

## 6. Verified facts used by v2

- VO: 885.292 s, mono, 44 100 Hz, 16-bit, peak-normalised, no internal silence > 0.95 s.
- Word timings: 2 605 entries, `{w,s,e}`, monotonic, last end 885.278 s.
- Transcript: 268 sentence strings; concatenated words match the 2 605 timings 1:1
  (verified by lowercasing and stripping punctuation — zero mismatches).
- At "original speed" the narration is **14 m 45.3 s** long. Any 18 m version therefore has
  to add non-narrated time (see `docs/DECISIONS.md`).
