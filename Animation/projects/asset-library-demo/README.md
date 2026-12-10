# Asset Library demo (40 seconds)

A silent, 40-second tour of the reusable 3D asset library in `Animation/asset-library/`. Every object in the film comes from a library module. The project adds only a timeline, a camera path and on-screen captions.

| Time | Shot | Modules shown |
| --- | --- | --- |
| 0–7.4 s | Orbit, then a dive through cloud | `planet/globe`, `planet/starfield`, `space/satellite` |
| 7.4–15.5 s | Flight over forest and river | `terrain/field`, `terrain/mesh`, `vegetation/population`, `vegetation/instances`, `water/surfaces`, `environment/atmosphere` |
| 15.5–24 s | The coast | `architecture/coastal-kit`, `vehicles/boat`, `vehicles/carrier`, `vehicles/aircraft`, `nature/wildlife` |
| 24–31 s | Village orbit | `architecture/buildings`, `architecture/landmarks`, `infrastructure/electrical-grid`, `vehicles/utility`, `characters/cartoon-humanoid`, `effects/particles` |
| 31–40 s | Pull-back and title card | `camera/keyframes` |

## Run it

From `Animation/`:

```sh
npm ci
node tools/cli.mjs serve                      # or: npm run preview
# then open http://localhost:3333/projects/asset-library-demo/index.html and use the play and timeline controls

node projects/asset-library-demo/render.mjs --stills        # 12 review stills in output/asset-library-demo/
node projects/asset-library-demo/render.mjs --range 6 9     # 3-second smoke test
node projects/asset-library-demo/render.mjs                 # full render to delivery/
```

Set `CHROMIUM_PATH` to point at a Chromium build if Playwright's own browser is not installed. Output is 1280x720, 30 fps, H.264, no audio.

## How it stays reusable

- `window.setT(seconds)` draws one frame. All motion is a pure function of that time value, so frames can be rendered or sought in any order. The render script checks this by seeking out of order and comparing pixels.
- The terrain, forest and ocean are built from fixed seeds, so every run produces the same world.
- Positions, shot timings and captions sit in plain arrays near the top and bottom of `scene.js`. To make a different tour, change `posKeys`, `tgtKeys` and `CAPS`.
- The village pad is a thin wrapper around the library's terrain field that flattens the ground under the buildings. This follows the library rule that the caller owns terrain sampling.

## Known limits

- The sky dome in `environment/atmosphere.js` draws faint vertical streaks just above the horizon when the camera looks level. This comes from the library shader, not this project, and it is visible in several of the level-camera shots on the coast and in the village.
- The Earth texture is generated procedurally in `scene.js` from the library's `fbm` noise. It is a stylised planet, not real geography.
- Characters, vehicles and buildings are low-poly prefabs viewed from 60 m or more, so close-ups were not designed for.
