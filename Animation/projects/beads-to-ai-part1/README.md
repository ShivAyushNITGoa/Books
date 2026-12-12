# From Beads to AI: part 1 (demo, 90 s)

16:9 landscape, **2560x1440 at 30 fps**, 2700 frames. Narration is the first 87.2 s of the supplied VO
(`audio/vo-part1.mp3`), followed by a 2.8 s silent teaser into the next chapter (Antikythera seabed).

**Not rendered.** Only half-scale review stills exist. The render is gated and refuses to start without `--confirm-render`.

```
node projects/beads-to-ai-part1/render.mjs --stills           # 38 half-scale stills, one per shot
node projects/beads-to-ai-part1/render.mjs --range 10 12      # 2K smoke test (output/ only)
node projects/beads-to-ai-part1/render.mjs --confirm-render   # full 2K render + VO mux
```

Open `index.html` through the repo server for a live player. Query params: `?t=`, `?shot=ID&u=0..1`, `?scale=`, `?cam=x,y,z,tx,ty,tz,fov`.

Layout: `main.js` engine and HUD (subtitles, title and chapter cards), `shots.js` timeline, `narration.js` sentence timings,
`kit.js` shared props (gear solver, abacus), `sets/` worlds (workshop, tech, market, sea, seabed).
Reuses `asset-library/` for the character rig, particles and camera keyframes. Story content stays in this project.

Sound: `audio/make-mix.py` builds `audio/mix-part1.mp3` (VO, a procedural music bed, and effects synced to `shots.js`:
transition whooshes, gear ticks, bead clicks on the add and subtract beats, globe pings, title boom), with music ducked under the voice.
It is generated, not hand-composed, so treat it as a working temp mix.

Known limits:
- Sound design is procedural and basic; there is no composed music or recorded foley.
- No depth of field or bloom, because the bundled three.js build has no post-processing.
- Characters use the simple cartoon rig, so the abacus close-ups show the merchant's hand as a plain ball.
- Two `asset-library` tests already failed on this branch before this project was added: `vegetation/population.test.mjs` and
  `vehicles/bulbous-bow-hull.test.mjs`. Those modules were not touched here.
