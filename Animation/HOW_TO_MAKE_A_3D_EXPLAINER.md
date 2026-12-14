# How to Make a Detailed 3D Explainer Video (the Project Pigeon way)

A practical, copy-paste guide for making a narrated, captioned, vertical 3D
explainer at the level of detail of `projects/pigeon-missile/` (Project Pigeon),
`projects/bleed-hole/` and `projects/jacquard-loom/`.

Everything is code: the world, characters, camera, captions, sound and render.
There is no editing timeline, no stock footage and no keyframe GUI.

---

## 0. Read these first (repo references)

| File | Why |
|---|---|
| `Animation/AGENTS.md` | House rules: Dario-style dimensional cartoon characters, camera grammar, what was rejected |
| `Animation/STYLE_GUIDE.md` | Approved visual contract; mandatory camera and blocking review |
| `Animation/references/dario-character-camera/ANALYSIS.md` | **Primary character + camera reference** (every-frame analysis of the Dario video): head/torso/limb proportions, faces, establish → enter → reveal, fast transfer → settle |
| `Animation/story/PRODUCTION_LESSONS.md` | 15 carry-forward lessons from the black-box iterations (geography, intersections, rotation flips, honest QA) |
| `Animation/story/BLUEPRINT.md`, `story/FORMAT.md` | Story-world extension: multiple locations and casts |
| `Animation/PROJECT_FORMAT.md`, `README.md` | Engine / CLI basics (`tools/cli.mjs init`) |

**Example projects to copy from:**

| Project | Copy it for |
|---|---|
| `projects/pigeon-missile/` | **Most complete reference.** Vast continuous world, many sets, people + animals, narration-driven shot list, missile-frame camera, natural-speed VO time map, SFX from picture cues, render gate, aimed pecks, full test suite, `MAKING_OF.md` |
| `projects/bleed-hole/` | Compact 72 s film: welded camera journey, word-triggered beats (`storyboard.json`), checkpointed 2K render, `PRODUCTION.md` log |
| `projects/jacquard-loom/` | Two cities (London/Lyon) in one world, machinery (chain, reader, ribbons), `decoplanar.js` anti-flicker, 30 fps 2K |
| `projects/black-box-journey/` | Large regional geography (forest → coast → seabed), `camera-rig.js` (projected silhouettes, people-overlap checks; pigeon reuses `personBounds`/`overlap`) |
| `projects/lake-nyos/`, `projects/bulbous-bow/` | Same `direction/ environment/ speed.js` layout; restrained camera (bulbous-bow: "don't circle the object") |
| `projects/carrier-launch/` | Review player, revision reports, delivery JSON |
| `projects/character-style-test/` | **Rejected:** flat canvas person. Learn what *not* to do |

---

## 1. The workflow (in order)

```
script → voice audition → beat sheet → world map → sets & props → cast →
shot list + camera → captions → live preview → QA tests → SFX →
(user approval) → 2K render → finish/verify → deliver
```

1. **Script:** put the full text in `projects/<slug>/script.txt`. One
   paragraph per narration take.
2. **Voice:** audition voices side by side and let the user pick. Record one
   take per paragraph. Keep the chosen voice for the whole project.
3. **Align words:** use forced alignment (PocketSphinx,
   `tools/align_words.py`) to get per-word start/end times, then write
   `narration.json` (chapters, captions with per-word times, duration).
4. **Beat sheet:** for every sentence, write WHERE it happens, WHAT
   specific action shows it, and WHICH word it lands on. This becomes
   `story/shots.js`.
5. **World map:** place every beat at a real coordinate on one map
   (`world/layout.js`), so the camera can travel between them.
6. **Build:** sets (`world/*.js`), cast (`people.js`), animals (`pigeon.js`),
   props and vehicles.
7. **Direct:** shot keys, transfers and the camera audit.
8. **Preview live** in the browser, review QA sheets, and fix.
9. **Sound:** generate SFX from picture cues and mix them under the voice.
10. **Render 2K only after explicit approval** (`render-policy.json` gate).

---

## 2. Project skeleton (copy this layout)

```
projects/<slug>/
  index.html            player page (canvas + controls + <audio>)
  film.js               boot: renderer, world, render(t), playback, telemetry, debug hooks
  world.js              buildWorld(scene) → {sets, people, update(state, camera)}
  narration.json        authored clock: duration, fps, chapters, captions[{start,end,text,words[]}]
  speed.js              playback rate / time map helpers (toNarration, toVideoTime)
  script.txt
  story/shots.js        THE DIRECTOR'S SCRIPT: one entry per narration beat
  story/paths.js        moving things: vehicle/missile paths, gusts, peck clocks (pure functions of t)
  direction/
    choreography.js     stateAt(t) → {t, eye, aim, focus, focusKind, settled, env, chapter, viewLabel}
    camera.js           lens, FOCUS_SIZE protected extents, setCamera, projectedEnvelope, audit
    timing.js math.js   DURATION, FPS, CHAPTERS; clamp/ramp/smooth/sample/hash/noise
  world/
    kit.js              T export, cached mat(), mesh/box/ball/rod/slab/fin, batch()
    layout.js           master map: ZONES, SOLIDS, heightAt(), SEA_LEVEL
    terrain.js sky.js   land, sea, roads, vegetation; sky dome, sun, fog, dusk
    <set>.js            one file per location (base.js, lab.js, workshop.js, coast.js, city.js…)
    characters.js       human rig  ·  people.js presets + person()
    <animal>.js         creature rig (pigeon.js)
    vehicles.js build.js textures.js decoplanar.js
  ui/overlay.js         captions + labels on the 2D canvas
  audio/ delivery/      takes, words.json, time map, sfx cues; voiceover, mix.flac, captions.srt
  tools/                prepare_audio, align_words, natural_voice, sfx-cues, add_sfx, render, finish, qa-frames
  tests/                production.test.mjs, browser.mjs, visibility.mjs + project-specific gates
  render-policy.json    {"mode": "preview-only"} until the user authorizes a render
  DIRECTION.md          revision log: every user request → what changed → how it was checked
```

**The golden rule: everything is a pure function of time.**
`world.update(stateAt(t))` must give the identical frame for the same `t`,
whatever order you seek in. No `Date.now()`, no `Math.random()` at runtime
(use `hash(i, seed)`), and no accumulated state between frames.

---

## 3. The world

### 3.1 One continuous, vast map

- Use metres, with +x east, +z south and y up. Write an ASCII map at the top
  of `layout.js`.
- Every story place gets a zone, for example
  `ZONES.lab = {x: 440, z: -46, w: 36, d: 18, h: 9}`.
- Keep the working plain exactly level (y = 0) so buildings, vehicles and
  people are grounded without per-prop fixes. Put relief (hills, coast,
  sea) outside it.
- Distant story events need genuinely distant places (a real sea, a real
  city), not dioramas in a room (lesson 6).
- Make the geography between places continuous: roads, fences, telephone
  lines and tree belts carry the eye during transfers (lessons 7 and 9).
- Export `SOLIDS` (wall boxes) and `heightAt(x, z)` so the camera can be
  checked for collisions and terrain clearance.

### 3.2 Sets: one file per location

Pattern (see `world/lab.js`, `world/base.js`):

```js
export function buildLab(scene) {
  const group = new T.Group(); scene.add(group);
  const statics = new T.Group(); group.add(statics);      // never-moving geometry
  // walls, floor, benches, dressing … built with box/ball/rod
  batch(statics);                                          // merge by material → few draw calls
  const hero = pigeon(group, {cap: true, name: 'hero-trainee'});   // animated parts stay unbatched
  return {
    group, stats: {trainingBoxes: 6},
    focus: {hero: [x, y, z], screen: [x, y, z]},           // named subject points for shots.js
    update(t, camera) { /* pure function of t */ },
  };
}
```

**Detail checklist for each set:**

- [ ] Purpose props for the narration (the screen, the stamp, the hopper)
- [ ] Dressing in layers (foreground / mid / background), real silhouettes
      and varied sizes
- [ ] Signs and labels drawn with procedural canvas textures
      (`textures.js → sign()`)
- [ ] Every side the camera will see is finished: backs, tops, ends
      (lesson 3)
- [ ] Doors and openings wide enough for the camera to fly through
- [ ] Lighting reads in portrait: warm interiors, cool exteriors, soft
      shadows

### 3.3 Objects and props

- **Build from the kit:** `box`, `ball`, `rod`, `slab` (extruded outline),
  `fin`, `lathe` (bodies of revolution, see `missile.js`), `TubeGeometry`
  for pipes and cables.
- **Materials:** `mat(color, roughness, metalness)` is cached and shared.
  **Never mutate it.** Create a fresh `MeshStandardMaterial` for anything
  animated (glowing lamps, flashing partitions).
- **Animated parts get their own pivot `Group`s:** elevators, rudders,
  wheels, needles, wings, heads.
- **Show the mechanism.** Cutaways (missile mock-up: top-near quadrant
  removed, red cut edges) and moving signal pulses along real curves
  (`curve.getPointAt(u)`).
- **Attach things to their parents' scale.** For example, a booster is a
  child of the missile root.
- **Never mix static and animated meshes in one batched group.**

### 3.4 Textures

All textures are procedural canvas (`textures.js`), deterministic and
cached by key:

```js
export const seaPhoto = () => canvasTex('sea', 512, 512, (g, w, h) => { /* draw */ });
export function sign(text, {w, h, bg, ink, font, border, lines}) { … }
```

Use `Caption` / Arial Black for signs. Set the texture colorSpace to sRGB.
Keep signs readable at the portrait size you'll render.

### 3.5 Terrain, sea, sky

- **Terrain:** one heightfield (5.2 km in Project Pigeon), flattened under
  the plain. Add instanced grass tufts and scattered trees (`scatter(n,
  seed, f)`).
- **Sea:** an animated plane with a foam line where it meets the beach. The
  camera's underwater state is returned from `sky.update()`.
- **Sky:** a dome, sun and fog. Drive `env` values (dusk, fog, exposure) from
  `stateAt(t).env`, for example golden hour for the "today" ending.

### 3.6 Flicker (z-fighting)

Keep coplanar layers at least 3 cm apart. Run a `decoplanar(root)` pass
before batching (copy `world/decoplanar.js`). Under a logarithmic depth
buffer, `polygonOffset` doesn't work; only geometry spacing fixes it.

---

## 4. People (characters)

**Style (mandatory):** stylized dimensional cartoons per the Dario
reference. That means:

- a large rounded pale head (about 2/5 of the height) and a small egg/bean
  torso;
- clustered-ball hair that reads from the front, side and back;
- thin dark tube limbs, ball/mitten hands and small rounded shoes;
- simple drawn-looking eyes, brows and mouth that stay attached to the head.

Never use a flat canvas person.

**Rig** (`world/characters.js → character(parent, spec)`):

- **Body:** hip and knee pivots for walking, shoulder and elbow pivots for
  arms; the head is a pivot for look, nod and tilt.
- **Face:** eyes with iris, pupil and deterministic blink (closed about 2
  frames in a 3.4 s cycle), brow variants, mouth variants (smile, open,
  grit, neutral), optional glasses, mustache and cheeks.
- **Wardrobe:** layered clothing (jacket, sleeves, pants, tie, epaulettes,
  medals, lab coat), headgear (garrison cap, officer cap, helmet,
  headphones) and accessories (clipboard, wrench).
- **Batching:** batch only static sub-shells (torso, face shell); never the
  eyes or held props.

**Presets + scripts** (`world/people.js`):

```js
export const PRESETS = {
  skinner: {height: .93, hair: {style: 'crop', color: 0x3a2a20}, glasses: true, labcoat: true,
            outfit: {jacket: 0x4a5560, pants: 0x3a4148, shoes: 0x2a2420, tie: true}},
  general: {headgear: 'officercap', mustache: true, medals: true, mouth: 'grit', /* … */},
};
// person(parent, id, preset, x, z, yaw, script(t) → rig options)
person(group, 'lab-skinner-box', 'skinner', x, z, -2.6, t => ({
  hidden: t < 34.6 || t > 46,
  pose: t > 38.9 && t < 41 ? 'present' : null,
  look: t > 37.3 && t < 38.6 ? 0.3 : 0,
}), {spec: {accessory: 'clipboard'}});
```

**Acting rules:**

- Every visible person has a purpose in the beat: pointing at slides,
  laughing, presenting, stamping.
- Expressions change with the line (laugh plus open mouth on "laughing").
- Props connect to hands: use `handWorld(entry, side)` to put a pigeon on
  Skinner's hand.
- Use visibility windows (`hidden`), and hide people beyond about 240 m for
  speed.
- Allow profile and back views. Don't spin people to face the lens
  (Dario §3).
- Check silhouettes against the subject; the camera audit reports people
  overlapping the focus.

---

## 5. Animals and hero objects (the pigeon pattern)

`world/pigeon.js` is the template for any creature:

- real size (about 0.33 m), dimensional cartoon volumes, palette variants;
- separate pivots for the head, wings and body; costume options (cap,
  harness, canister);
- `update(t, {peck, look, tilt, walk, flap, lean, open, aim})`, all pure
  functions of `t`;
- `peckWave(t, rate, phase)` for periodic actions. For a **varying** rate,
  integrate the phase (`hookPeckPhase`), otherwise the motion aliases and
  jumps.
- **Contact must be real.** If an animal or person touches something, aim
  it there. `update(t, {peck, aim: aimPoint(display, local)})` points the
  beak at the target and lands the tip on it at the strike (a lean solver
  plus a neck segment). Place the bird about one neck-length from the
  display, with its head level with it. `tests/peck-contact.mjs` verifies
  contact to within 0.05 mm.

For hero machines (the missile), drive the visible behaviour from story data:

- the screen image is offset by the real bearing error from
  `hookGuidance(t)`;
- the peck rate follows the error (`hookPeckRate`);
- the fins deflect with the pecked correction.

---

## 6. Direction: the shot list

`story/shots.js`, one entry per narration beat:

```js
{id: 'peck', start: 34.9, end: 37.3, kind: 'training', label: 'Peck the right picture',
 focus: P.peck,                                   // subject point that must stay framed
 keys: K(P.peck, [35.55, 2.1, -32, 14], [37.1, 1.45, -14, 8])},   // [t, dist m, bearing°, elev°, lift]
{id: 'messenger', start: 3.9, end: 6.5, kind: 'messenger', focus: P.loft, settle: [4.95, 6.1],
 via: [[4.25, [47.5, 6.4, 86.5]]],                // eye-only waypoint (thread doors, clear walls)
 keys: K(...)},
{id: 'chase', start: 7.4, end: 12.4, kind: 'missile', focus: 'hook',
 rel: [[10.1, [0.5, 1.02, 0.95], [2.0, 0.44, -0.15]]]},   // keys in a moving object's frame
```

**Rules:**

- **Follow the narration in depth.** Each sentence gets a specific, visible
  action timed to its key word. For example, "pecked at the correct image"
  becomes: the bird pecks the ship photo, the reward flash appears on the
  contact point, and the hopper rises on "food".
- **No parked holds.** Every beat has one motivated move: push-in, slow arc,
  crane-up reveal, or a truck along a row.
- **Composition for 9:16.** The aim sits a little below the subject
  (`lift`), so the subject is upper-middle and clear of the captions. Vary
  left/right and wide/close (lesson 2).
- `kind` selects a protected half-extent in `camera.js → FOCUS_SIZE`. The
  dolly backs off until that slice fits 94% of the frame.

---

## 7. Camera

**Grammar:** establish → enter → reveal; fast transfer → readable settle
(Dario §4).

- **One continuous take:** `stateAt(t)` gives the eye, aim, focus, settled
  flag and env. No cuts, no orbit controller, and no fades to hide
  teleports (lesson 11).
- **Transfers:** fast eased moves between beats. **Swing the lens onto the
  next subject as soon as the transfer starts**, so you never look at empty
  ground. Use `via` waypoints for doorways.
- **Limits learned the hard way:**
  - aim swing ≤ 4.5° per frame, turn rate < 0.8;
  - low transfers step at least 11 m;
  - check the eye against `SOLIDS` and `heightAt`;
  - watch for 180° flips (lesson 10).
- **Moving subjects:** ride in the object's frame (`rel` keys + `frame(d)`),
  blended in and out over about 0.5 s (`ANCHOR`). That is how the 300 m/s
  missile close-up stays locked.
- **Camera audit** (`auditCamera()`, run before every render):
  - is the subject inside the safe frame during each settle?
  - any repeated orbits?
  - any terrain or wall clipping?
  - do people's silhouettes overlap the focus?
  - are all poses finite?

  A failing audit blocks the render.
- **Restraint where asked.** bulbous-bow: "don't circle the object". Not
  every film is an orbit fest.

---

## 8. Captions (`ui/overlay.js`)

The current approved style:

- **2–3 words** per cue, on one line, at least 0.35 s on screen.
- **Large type** (80 px at 720 wide, scaled with resolution), font
  `Caption`.
- **No background:** no band, outline box or halo. Only a thin crisp drop
  shadow.
- **Active word highlighted** in gold `#ffd97a` from per-word times. The cue
  may show slightly before its first word.
- Sits low in the frame; never over faces or the key prop (use `lift`).
- Also write a `delivery/captions.srt` sidecar in **video** time.

Build cues from `words.json`: split each sentence into 2–3 word phrases,
then `start = first word start`, `end = next cue start` (min 0.35 s).

---

## 9. Voice, clocks and timing

- Direct the picture against an **authored narration clock**
  (`narration.json`).
- If the delivered voice differs in speed (for example a natural-speed
  take), **don't re-author the picture**. Build a piecewise-linear time map
  (`tools/natural_voice.py` → `audio/timewarp.json`, `timewarp.js`):
  - inside a take, the map is the inverse of the take's stretch, so words
    stay on their beats;
  - between takes it is 1:1.

  Everything (player, renderer, captions, SFX) goes through
  `toNarration(videoTime)` / `toVideoTime(authoredTime)`.
- Normalize the voice to −16 LUFS, −1.5 dBTP, 48 kHz.

---

## 10. Sound effects

- **Only relevant SFX at controlled volume.** A sound stays only if it
  belongs to something on screen or something the narration describes.
- Derive the cue times **from the picture's own timeline**
  (`tools/sfx-cues.mjs` reads the same paths and windows the world uses).
- Synthesize procedurally with a fixed seed (`tools/add_sfx.py`). Every
  effect sits at least 16 dB under the voice, the bus averages about −27 dB
  relative to speech, and beds duck under speech.
- Output `delivery/mix.flac` on the video clock. If you use any third-party
  sounds, keep their licences in `THIRD_PARTY.md`.

---

## 11. The live player (`index.html` + `film.js`)

```html
<canvas id="film"></canvas>
<button id="play">Play</button>
<input id="seek" type="range" min="0" max="113.17" step="0.01">
<select id="shot"><option value="0">Flag · launch ramp</option>…</select>
<button id="cc">CC</button> <select id="quality">…</select> <span id="clock">0:00</span>
<audio id="vo" src="delivery/mix.flac" preload="auto"></audio>
```

`film.js` essentials:

```js
renderer = new T.WebGLRenderer({canvas: offscreen, logarithmicDepthBuffer: true});
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const camera = new T.PerspectiveCamera(46, W / H, 0.15, 13000);

function render(t) {                      // t = authored narration time
  const state = stateAt(t); setCamera(camera, state);
  world.update(state, camera); renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0, W, H);       // 3D → 2D canvas
  drawOverlay(ctx, W, state, camera, narration, cc);    // captions on top
  window.frameInfo = telemetry(state);                  // for tests
}
function tick() { render(toNarration(audio.currentTime)); requestAnimationFrame(tick); }
window.setT = render; window.__dbg = {scene, camera, renderer, world};   // test hooks
window.auditCamera = auditCamera; window.renderSafe = true;
```

- The audio is the master clock (`playbackRate` 1). The seek bar and clock
  show video time.
- Serve with no-store headers (`tools/server.mjs`). For each revision use a
  new port and a `?rev=` query so browsers never show a stale build.
- Bind to `0.0.0.0` for previews.

---

## 12. Quality control (build these tests)

| Test | What it proves |
|---|---|
| `production.test.mjs` | Script fully covered; caption rules; chapter/shot coverage; `stateAt` env ranges; time map sane; render gate wired; SFX levels |
| `browser.mjs` | Real WebGL render of representative poses + camera audit on **every** frame pose; zero shader/runtime errors |
| `visibility.mjs` | Key features actually visible in pixels (not hidden behind props) |
| Project gates | e.g. `peck-contact.mjs` (contact), `player-clock.mjs` (A/V clock) |
| QA sheets | `tools/qa-frames.mjs` + a tiling script: review **transitions**, not just mid-shot stills (lesson 14) |

Tips: for per-frame logic checks, call `world.update(stateAt(t), camera)` in
the page without rendering; it's hundreds of times faster than `setT`.

**Be honest in reports.** Passing tests isn't user approval, an
every-frame perceptual review, or manual listening (lesson 15).

---

## 13. Rendering and delivery

1. Keep `render-policy.json` at `"preview-only"`. Switch it to
   `"authorized-full-2k"` **only when the user explicitly asks to render**,
   and switch it back afterwards.
2. Render (from `Animation/`):

   ```bash
   FFMPEG_PATH=$(.venv/bin/python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())") \
   CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/lib \
   node projects/<slug>/tools/render.mjs --width 1440 --out output/<slug>/<slug>-clean-2k.mp4
   ```

   This runs headless Chromium (SwiftShader) and the camera audit, then for
   each frame f calls `setT(toNarration(f/fps))` and captures JPEG q 0.96.
   ffmpeg encodes libx264 CRF 18, BT.709, yuv420p, faststart. It also
   writes a camera trace and the audit.
3. **Expect slow renders.** About 2.5–3.5 s per 2K frame on 2 CPUs: 2716
   frames take about 2–2.5 h. bleed-hole took 4 h 20 min with
   depth-of-field. Consider 120-frame checkpoints for very long films.
4. Finish:
   `.venv/bin/python projects/<slug>/tools/finish.py --width 1440`. It
   muxes the AAC mix and verifies the frame count, trace continuity, full
   decode, absence of black frames, picture unchanged by the mux, loudness
   and visibility. Then it writes the final MP4, a contact sheet and a
   manifest.
5. **Inspect stills from the actual MP4**, not only the source preview.
6. Keep `output/` out of Git. Record the delivery in the project log.

---

## 14. Pitfalls we already hit (don't repeat them)

| Area | Pitfall → fix |
|---|---|
| Characters | Flat canvas person → rejected. Use dimensional rigs |
| Camera | Straight conveyor moves, centre-pinned subject → choreograph eye + aim, vary composition |
| Camera | Looking at empty ground during transfers → lead the lens to the next subject |
| Camera | Turn rate ≥ 0.8 or swing > 4.5°/frame fails the angle check |
| Geometry | Coplanar layers flicker → ≥ 3 cm apart + `decoplanar` |
| Geometry | `batch()` drops UVs; never batch animated or textured-UV parts |
| Materials | Mutating a cached `mat()` changes every mesh using it |
| Rendering | SwiftShader `alphaToCoverage` is non-deterministic → use `alphaTest` |
| Motion | `peckWave(t, rate(t))` aliases → integrate the phase |
| Contact | "Pecking" without touching → aim the beak at the target and place the bird within reach |
| Timing | Re-stretching voice to fit picture → use a time map; keep the voice natural |
| Preview | Stale browser cache → no-store server + new port + `?rev=` |
| Tests | Unguarded `waitForFunction` hangs; `setT` per frame is too slow for logic checks |
| Tools | ffmpeg not on PATH → set `FFMPEG_PATH`; system Python lacks PIL → use `.venv` |
| Patching | Silent no-op string replacements → assert the match count when patching |
| Scope | Rendering without permission → the render gate exists for a reason |
| Motion | Named rig poses snap in one frame (arms, walk↔stand swap, cape) → stateless low-pass: blend the script states of the last 0.4 s (`people.js` `blendSamples`) |
| Motion | Walk legs face their own heading from frame 1 → ease yaw out of the previous leg over 0.4 s |
| Visibility | `hidden` windows that end while the object is on screen (guard, dummy) → shrink/slide out first; find them with `tools/pop-scan.mjs` (elevator-doors) |
| Rendering | Sub-pixel beams/wires crawl → clamp the radius to ≥ ~1.3 px at the camera distance |
| Flicker scan | The detector fires on pans and on intended effects → filter `turnDeg < .3`, then inspect frame triplets |

---

## 15. Start-a-new-film checklist

- [ ] Read section 0 references and the latest project's `DIRECTION.md`
      and `MAKING_OF.md`
- [ ] Script in `script.txt`; voice auditioned and chosen; takes aligned →
      `narration.json`
- [ ] Beat sheet: every sentence → place + specific action + key word
- [ ] Map in `layout.js`: every beat at a real location; continuous
      geography between them
- [ ] Sets built with layered dressing; all visible sides finished; static
      geometry batched
- [ ] Cast from presets with purposeful scripts; props in hands;
      Dario-style volumes
- [ ] Animals and machines driven by story data; contacts are real
- [ ] `shots.js` keys: motivated moves, lens-led transfers, `via` through
      doors
- [ ] Camera audit passes; collisions and flips checked
- [ ] Captions: 2–3 words, large, no background, word highlight; SRT
      written
- [ ] SFX: relevant only, at least 16 dB under the voice, from picture cues
- [ ] Live preview reviewed (transitions included), QA sheets inspected,
      all tests green
- [ ] User approves → render 2K → finish → inspect the MP4 → deliver →
      re-lock the gate
- [ ] Log every request and change in `DIRECTION.md`; carry new lessons
      into `story/PRODUCTION_LESSONS.md`
