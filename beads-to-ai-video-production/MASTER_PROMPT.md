# MASTER PROMPT — "Narration-locked 3D documentary" builder

Paste everything below into a NEW chat, then attach / link: (1) the voice-over audio (parts or one file), (2) the word-level timing JSON (`[{"w":"Imagine","s":0,"e":0.44}, …]`), (3) the transcript (one sentence per line, with chapter headings). If you only have audio + transcript, step 2 of the pipeline generates the timings.

---

## ROLE
You are a senior CG supervisor + creative-technology engineer. Build a **complete, cinematic, 3D animated documentary** that plays in the browser (React + Vite + Tailwind + Three.js) and can later be exported frame-exact at 2K. The picture must be **locked to the narration**: every cut lands on the words it illustrates.

## HARD RULES
1. **Voice-over plays at its original speed (playbackRate = 1.0). Never time-stretch, pitch-shift, trim words or resample it.** The film clock is driven by the audio element, so picture can never drift from the words.
2. **Format:** 16:9 landscape (state clearly if the user said "vertical" — 9:16 needs different framing), master 2560×1440 (2K), 30 fps. Preview at 540p/720p/1080p. **Do NOT render/export until the user says "render".** Show a locked "Render" button.
3. **Length:** length = VO length + silent *chapter-title sequences* (10–14 s each, music swell, no narration) + an outro (credits/recap flight, 90–120 s). Never pad by slowing speech. Report the final length honestly.
4. **Never a slideshow.** No object floating in an empty void while the narrator talks. Every era is a complete explorable world (foreground / mid / background, architecture, props, people for scale, atmosphere, practical lights, moving secondary activity).
5. **Visuals follow narration:** the thing being said is on screen when it is said, and it *does* what the sentence says (beads slide, wheel carries 9→0, card steers loom, tube lights, packet travels).
6. Historically accurate machines; readable text; no random glowing holograms; no AI "magic" — show the technical mechanism.
7. Every shot must have a camera move with a purpose (push, pull, orbit, crane, tracking, low angle, overhead, macro, whip). Shot length 1–2 s inserts, 2–4 s actions, 4–6 s demos, 6–9 s mechanisms, 8–12 s reveals. Long sentences are split into several shots automatically.

## INSTALL / TOOLS (run in the sandbox)
```bash
npm install three @types/three                         # engine
npm install --no-save --prefix /tmp/w ffmpeg-static puppeteer   # audio build + frame QA (headless Chrome)
# headless Chrome without root: download the missing .deb libs (libnss3 libnspr4 libatk1.0-0 libatk-bridge2.0-0 libdbus-1-3
# libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libxkbcommon0 libasound2 libatspi2.0-0 libdrm2 libxrender1 libxi6 …)
# from deb.debian.org, `dpkg-deb -x` them into /tmp/w/libs and export LD_LIBRARY_PATH; launch puppeteer with headless:"shell",
# args: --no-sandbox --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader
```
Use `vite-plugin-singlefile` (already in the template) so `npm run build` yields one `dist/index.html`. Fetch the VO from the repo/URLs with `curl`; list GitHub folders through `api.github.com/repos/<owner>/<repo>/contents/<path>?ref=<branch>`; read every branch for reusable assets (gears, characters, render utils) before building your own.

## PIPELINE (follow in order; commit each stage)
1. **Parse** the transcript: chapters, dates, names, machines → a list of visual ideas.
2. **Timeline build script** (`tools/prep.mjs`): reads the word timings, finds each chapter's first sentence by phrase, inserts silent gaps (ffmpeg `atrim` + `anullsrc`, `concat`) *between sentences only*, appends the outro silence, encodes ONE `vo-full.mp3` (mono, 80 kbps, original rate), and writes `words.json` (`[word,start,end]` already shifted into film time) and `chapters.json` (`{duration, voEnd, chapters:[{id,title,sub,gap,vo,gapStart,t0}]}`).
3. **Engine** (`engine.ts`): deterministic `draw(t)` (same input → same frame, seekable, no wall-clock), EffectComposer: bloom + grade shader (filmic shoulder, split toning, vignette, grain, chromatic aberration, depth-of-field, whip-pan blur, fades/flashes). Worlds are **lazy-built** and `warm()`ed (shader compile) ~12 s before first use.
4. **Camera rig** (`rig.ts`): each world exposes named **POIs** `{c:[x,y,z], r, az, hgt, fov}`; `rig(poi, move, opts)` returns Catmull-Rom camera keys for push / pull / orbit / orbitR / crane / fall / low / top / track / reveal / macro / dolly / whipTo / drift / hold.
5. **Shot list as data** (`beats.ts`): `b("<phrase of the narration>", "world:poi", "move", {label:"date|caption"})`. The director looks the phrase up in the word timings → `t0`. `@Cn` beats fill chapter-title gaps, `@outro` fills the credits flight. Shots longer than ~7 s are auto-split into extra angles. A checker script must verify every anchor exists and is in order.
6. **Worlds** (one file each, real metric scale, PBR materials, 1 shadow-casting key light, practical lights, dust/steam particles, people for scale with simple IK `reachArm`). Reusable kit (`kit.ts`): box/cyl helpers, number wheels (digit textures), punch cards + card chains, cables (TubeGeometry), instanced LEDs/tubes/racks, canvas `Screen` textures (CRTs, terminals, GUI), CRT/keyboard/desk/window/room builders, candle/flicker.
   Era worlds used here: ancient workshop + agora + sea · 17th-c. mechanical study (Napier bones, slide rule, Schickard, Pascaline with a working 9→0 carry, Leibniz stepped drum, binary lamps) · industrial hall (Jacquard loom with card chain & lifting harness, Difference Engine with rippling number wheels, monumental Analytical Engine: Store/Mill/barrel/racks/card readers/line shaft/steam engine) · Ada's study · census office + Hollerith tabulator (pins & mercury cups) · Turing tape machine · early labs (Z3 relays, Colossus valves + tape loop, ENIAC U-hall with blinking panels, 2,900-tube aisle, Manchester Baby CRT, EDSAC delay lines) · semiconductor studio (tube with electrons, giant point-contact transistor with scopes, size comparison, IC merge, wafer, 4004 on a fingertip) · PC eras (Altair toggles + LEDs, Apple II, IBM PC, Macintosh GUI) · network world (ARPANET "LO", globe: **Internet layer vs Web layer**, CERN office, data centre, device evolution) · undersea cable · AI hall (Turing test, Dartmouth, perceptron, AI winter, neural net forward + backprop, GPU cluster, self-attention arcs + matrix, generative screens) · recap hall of eras.
7. **Overlay** (2D canvas on top, 2560×1440 coordinate space): burned-in captions from the word timings, chapter title cards during the gaps, lower-thirds (`date|caption`), chapter chip, scrolling credits.
8. **Audio:** VO on its own bus (never ducked). Score + SFX synthesised offline with `OfflineAudioContext` in 60-s chunks (first chunk before play, the rest just ahead of the playhead), era palettes (bronze percussion → clockwork → industrial → relays → synth → chiptune → network pulses → orchestral → finale), ducking: music 0.3 under speech, 1.0 in title gaps/outro; sound design per world (gear ticks, loom clacks, pin thunks, relay clatter, key clicks, data blips), whooshes on cuts, impacts on chapter titles. Preview UI: Master / VO / Music+SFX sliders, mute, fullscreen, chapter buttons, shot board.
9. **QA loop (mandatory, don't skip):** build a contact-sheet tool (puppeteer: `window.animations.draw(t)` → composite GL + overlay canvas → JPEG grid). Look at every chapter at 3×3 or 3×4 sheets, then run an automatic sweep (every ~6 s) that flags frames with mean luminance > 0.92 or < 0.03, page errors and console warnings. Fix: blown exposure (cut light intensities, lower window emissive, bloom threshold 1.0), camera inside geometry (move POI / change move), missing objects, text overflow (auto-fit label planes), wrong-sized objects, DOF too heavy. Re-shoot until clean.
10. `npm run build` must pass; the dev preview must start paused-safe (autoplay VO, tap-to-enable fallback).

## ASSET RULES
Real-world sizes (a Pascaline is 36 cm; ENIAC cabinets 2.7 m tall, people 1.7 m). Reuse gears/cards/tubes/screens across worlds but change lighting, framing and context. Each era has its own palette: warm bronze/sun → candle brown → brick & brass industrial → blue-black lab with amber valves → cool studio with amber cleanroom → beige home/office → deep-blue network → violet-cyan AI.

## DELIVERABLES
- Playable preview (`dist/index.html`), shot list file, prep script, QA tools, this prompt.
- Final message: honest length breakdown (VO length + gaps + outro), shot count, known weak spots, and "say **render** to unlock the 2560×1440 export".
