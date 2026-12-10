# MASTER PROMPT — "Cinematic 3D documentary from a voice-over"

Paste this whole file into a new chat, then attach (or point to) the voice-over and the
transcript. It is written to be followed literally by a coding agent that has a shell, a
browser and a Git repo — not by a chat that can only write text.

**If any input is missing, ask for it. Do not invent narration, and do not re-time speech.**

---

## 0. What you are making

A premium, fast-paced, cinematic 3D animated documentary in the vein of a high-end science
explainer: real worlds, real machines, real people for scale — a continuous expedition
through history, not a slideshow and not "an object spinning in a void".

Deliverables, in this order:

1. A **playable browser preview** (single-file HTML) with voice-over, score and sound design,
   scrubbable to any frame, with a shot board.
2. A **shot-list document** (`.md` + data file) with one row per shot: time, world,
   subject, action, camera move, duration, narration line it answers.
3. A **frame audit** (`docs/AUDIT.md`): every shot sampled as a still, checked against its
   narration, with fixes listed.
4. On explicit approval only: the **final render** at the requested raster (default
   2560×1440 / 2K, 30 fps) muxed with the audio mix.

## 1. Inputs

| Input | Required | Where it goes | Notes |
|---|---|---|---|
| Voice-over audio | yes | `audio/vo.wav` (or `.mp3`) | Never re-generate, never time-stretch unless told |
| Word-level timings | yes | `audio/words.json` | `[{w,s,e}]`, seconds. If absent, see §2 |
| Transcript | yes | `audio/script.json` | array of sentences, in order |
| Target duration | yes | `src/film/util.ts` → `FILM` | may exceed the VO length; see §4 |
| Raster / aspect / fps | yes | `FILM.width/height/fps` | default 2560×1440, 16:9, 30 |
| Render go-ahead | no | `FILM.renderArmed` | stays `false` until the user says "render" |
| Reusable asset kit | optional | see §9 | only if it is the same stack |

## 2. If you only have audio (no word timings)

Do not guess timings by eyeballing. Generate them:

```bash
python3 -m venv .venv && ./.venv/bin/pip install -q faster-whisper
./.venv/bin/python - <<'PY'
from faster_whisper import WhisperModel
import json
m = WhisperModel("small.en", device="cpu", compute_type="int8")
segs, _ = m.transcribe("audio/vo.wav", word_timestamps=True, vad_filter=False)
words, sents = [], []
for s in segs:
    sents.append(s.text.strip())
    for w in s.words:
        words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)})
json.dump(words, open("audio/words.json", "w"))
json.dump(sents, open("audio/script.json", "w"), indent=1)
PY
```

Then **verify** that the concatenated transcript words equal the timing words 1:1
(strip case and punctuation). If they differ, fix the transcript — every shot boundary and
every caption depends on this alignment.

## 3. Install (nothing else is needed)

```bash
# app
npm i                                    # react, three, vite, tailwind, vite-plugin-singlefile
# headless rendering (Chrome for canvas + WebGL)
npx puppeteer browsers install chrome
# ffmpeg without root
python3 -m venv .venv && ./.venv/bin/pip install -q imageio-ffmpeg
FF=$(./.venv/bin/python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
```

Headless Chrome on a bare container may need system libs; if `chrome` exits with
`error while loading shared libraries`, extract the `.deb`s into a prefix and point
`LD_LIBRARY_PATH` at it (`apt-get download` + `dpkg -x` works without root):

```bash
mkdir -p /tmp/libs && cd /tmp/libs
apt-get download $(apt-cache depends --recurse --no-recommends --no-suggests \
  --no-conflicts --no-breaks --no-replaces --no-enhances libnss3 libatk1.0-0 \
  libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 \
  libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 libasound2 2>/dev/null \
  | grep '^\w' | sort -u)
for d in *.deb; do dpkg -x "$d" .; done
export LD_LIBRARY_PATH=/tmp/libs/usr/lib/x86_64-linux-gnu:$LD_LIBRARY_PATH
```

Use **software GL** (`--use-gl=swiftshader`, `--enable-unsafe-swiftshader`) for correctness
checks on a CPU-only box; it is slow, so audit stills at 1280×720 and render finals on a GPU.
Rough budget on 2 slow cores: 1–3 s per 720p software frame, 0.2–0.5 s per 720p GPU frame.
Never promise a 2K export without measuring; see §12.

## 4. Timing authority: narration first, film time second

1. **Build a beat map before writing a single shot.** From `words.json`, derive per-sentence
   `{s,e}` and print `start | duration | text`. This is your screenplay.
2. **Chapter boundaries go on real pauses**, not on k×total/13. Search for gaps > 0.45 s and
   snap each boundary to the nearest natural pause; record the delta.
3. **Shot boundaries go on the word that changes the subject.** If the narration says
   "In 1801, … Jacquard", the cut to the loom lands on "Jacquard" (±0.1 s), never 2 s later.
4. **Keep the voice at its recorded speed.** If the target duration exceeds the VO length,
   add film time — cold open, inter-chapter holds, machine demonstrations that complete
   after the sentence ends, coda — and say so in `docs/DECISIONS.md`. Reserve ~6 % of runtime
   for silence; wall-to-wall narration is not cinematic.

```js
// boundaries on the changing word
const at = (re) => words.find(w => re.test(w.w));   // e.g. at(/^Antikythera$/)
```

## 5. Architecture that makes this tractable

Keep these six modules. Do not merge them.

```
src/film/util.ts      FILM config, easing, noise, CamKey sampler, material helpers
src/film/tex.ts       ~20 procedural CanvasTextures (stone, bronze, wood, cloth, silicon…)
src/film/assets.ts    reusable mechanisms: gears, gear trains, abacus, die, tube, chip, card
src/film/chars.ts     people (IK arms), hands, animals, props
src/film/world*.ts    ONE module per world family; each exports buildX(): World
src/film/director.ts  the shot list as data — no logic beyond easing
src/film/engine.ts    deterministic draw(t), post-processing chain
src/film/audio.ts     offline score/SFX synthesis
src/film/overlay.ts   captions + labels, projected from the live camera
```

```ts
export interface World {
  scene: THREE.Scene;
  update(t: number, cam: THREE.PerspectiveCamera, ctx: ShotCtx): void; // ctx={u,t0,t1,id}
}
```

**Rule: the frame is a pure function of `t`.** No integration, no `requestAnimationFrame`
state, no random calls without a seed. `draw(t)` must produce identical pixels for the same
`t` in the preview and in the renderer. Everything animated derives from `t`.

**Rule: worlds are resident.** Build all scenes once; swap `renderPass.scene` per shot.
Cuts are then free, and every world keeps its own lights, fog and populating crowd.

**Rule: shots are data.**

```ts
interface Shot {
  id: string; t0: number; t1: number;
  world: WorldId; type: string;        // "Macro · tracking", used by DOF + the shot board
  note: string;                        // what this shot must communicate
  cam: CamKey[];                       // [u, px,py,pz, lx,ly,lz, fov]
  ease?: "io" | "lin" | "out" | "soft";
  exposure?: number; bloom?: number; bloomThr?: number;
  dof?: [amount, sharpRadius, blurRadius]; vig?: number; sat?: number;
  tint?: [number, number, number]; flashIn?: number; whipIn?: number; fadeIn?: number;
}
```

## 6. Worlds, not props

Every world family needs, at minimum: **foreground layer** (something close and out of focus
that gives depth), **middle ground** (the subject and its supports), **background layer**
(architecture/town/sky that continues past frame), **moving background life** (people
walking, cloth, dust, machinery, weather), **motivated lighting** (the era's real light
sources), and **a person for scale** wherever the thing is supposed to be enormous.

Floor plates, coplanar decals, and objects floating in black are automatic rejection.
Model every side the camera can see; if the camera will orbit, finish the back.

## 7. Camera language

- Plan **eye path, aim path and subject action independently** — a subject that rotates while
  the camera arcs is a different shot from a camera that orbits a static object.
- Vary composition: left/right thirds, low angles, overheads, extreme wides, macro inserts.
  Never reuse the same framing two shots in a row.
- Duration by content: 1–2 s inserts, 2–4 s action, 4–6 s demonstrations, 6–9 s mechanisms,
  8–12 s reveals. Not every shot equally short.
- Transitions: match-cut on shape, whip pan, push-through a hole, light flash on a hard cut.
  A cut is allowed; a fade that hides a teleport is not.
- **Check apparent intersections**: hands, tools, cloth and camera clearance, in world space,
  with the actual fov. Verify projected silhouettes, not just object centres.

## 8. Look

- Physically based materials, real shadows, real reflections; ACES tone mapping; IBL per era.
- **Depth of field must be depth-based, not a radial edge blur.** Render a depth pass, build a
  circle of confusion from the shot's focus distance, and composite bokeh only in the
  out-of-focus regions (two-pass: bright-pass bokeh + masked blend).
- Per-era colour identity (warm bronze, brass-and-soot, tobacco-and-teal tube glow, glass
  cyan, CRT phosphor, fibre-optic white, GPU green), one consistent filmic curve on top.
- Halation on practicals, grain, vignette, chromatic aberration at 1×10⁻³ — all subtle.
- **Nothing unmotivated glows.** A glowing thing must be a lamp, a tube, a screen or a chip.

## 9. Reusable asset library

Build assets, not shots. Every world imports from the same kit: gears (generated from
module + tooth count so they mesh and turn correctly), shafts, frames, punched cards,
vacuum tubes, transistors, chips, circuit boards, CRTs and keyboards, racks and cables,
abaci and counting boards, workbenches, people and clothing sets, animals, amphorae.
Add `userData.spin` or an `update(t)` to any moving part so the director can cue it.
When importing an existing kit, check the stack first: three.js r1xx ES modules are not
compatible with a r170 vanilla engine; take the *method*, not the bytes.

## 10. Audio

Synthesise the score and Foley with `OfflineAudioContext` so the export contains exactly what
was auditioned. Three buses — **VO / score / SFX** — with the VO dominant and ducking on the
music at speech onset. Era-appropriate palette: ancient percussion and drone → clockwork
ticks → industrial pulse → electrical hum → warm synth → wide orchestration. Cue every
mechanical click, card insertion, relay clack and network whoosh from the shot list so sound
and picture share one timeline. **Never** process the supplied narration (no loudness
normalisation, no TTS, no re-record).

## 11. Verification loop (the part that people skip)

1. `npx tsc --noEmit` — must be clean before any render.
2. **Capture stills by seeking, not by waiting.** In headless Chrome call
   `window.animations.draw(t)` at a *paused* playhead, then read the canvas. Reading while the
   film runs gives you the wrong frame and makes you "fix" non-bugs.
3. Look at **every shot** — at least one frame mid-shot, plus frames at cut edges. Check:
   does it read as its narration line? Is the hero object identifiable in 1 second? Is
   anything blown out, clipped, empty, floating, or clipped by the near plane?
4. Build a contact sheet (`ffmpeg -filter_complex tile` or a canvas grid) for the whole film;
   scan it for repeated framing, flat lighting and accidental empty shots.
5. Re-audit after every fix, and record what was actually looked at in `docs/AUDIT.md` —
   "tests pass" is not "it looks right".

## 12. Export (only after approval)

```bash
# per-frame, resumable, deterministic
node tools/render.mjs --w 2560 --h 1440 --fps 30 --from 0 --to 53729 --out frames/
# encode
$FF -y -framerate 30 -i frames/%06d.png -i audio/mix.wav \
    -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -profile:v high \
    -c:a aac -b:a 320k -movflags +faststart out/film-2k.mp4
```

Frame count = `round(duration * fps)`; never let the audio and video clocks diverge (derive
the length from the audio buffer). Measure real frame cost before promising a duration.
Keep frames out of Git (`.gitignore`), commit the source, the shot list and the audit.

## 13. Working method with the user

- **Commit and push after each stage** — work can be wiped.
- Ask before changing anything the user stated (raster, aspect, duration, VO speed, text
  on screen). If two instructions contradict, build the one that matches the newest message,
  and say in one line what you chose and why.
- Never claim you watched motion if you only sampled stills; say which it was.
- Do not deliver a render while the gate is closed.

## 14. Definition of done

- [ ] 150–250 shots, 10–12 chapters, no static filler, no repeated framing.
- [ ] Every shot lands on the narration word that motivates it; captions match exactly.
- [ ] Every world has foreground/middle/background depth and moving life.
- [ ] Machines visibly do their job (beads move, carries propagate, cards lift threads,
      tubes switch, signals travel).
- [ ] Frame audit complete, with the fixes listed and re-checked.
- [ ] Audio: VO dominant, score ducked, SFX cued to picture, no narration processing.
- [ ] Final render at the approved raster, verified by decoding it back and sampling frames.
