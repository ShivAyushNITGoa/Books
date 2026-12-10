# 3D Asset Library

A small, dependency-light library of **reusable 3D assets** for the Arena
Animation engine. Every builder is a pure function of `THREE` plus plain
parameters — no project state, no globals, no imported imagery — so assets can
be composed into any scene and reused across projects.

All modules import Three.js from the shared vendored copy at
`../../engine/vendor/three.module.js` (the same path the project previews use).
For standalone use, point that import at your own Three.js copy.

## Install / use

The library lives at `Animation/3d-assets/`. To use it from a project, import
the barrel:

```js
import {
  box, sphere, rod,        // primitives
  standardMat, flatMat,    // materials
  stone, researcher,       // asset builders
  smooth, mix,             // math helpers
} from '/3d-assets/index.js';
```

(Adjust the leading path to how your preview server exposes `Animation/`.)

## Modules

| Module | Exports | What it provides |
| --- | --- | --- |
| `src/math.js` | `clamp`, `smooth`, `mix`, `ramp` | Smoothstep easing and interpolation helpers used by every project. |
| `src/primitives.js` | `box`, `sphere`, `rod`, `cylinder`, `disk`, `quad`, `sph`, `path` | Thin wrappers that create a geometry, position it, and attach it to a parent group. |
| `src/materials.js` | `standardMat`, `flatMat`, `grain`, `sandMaterial` | Material factories plus the `grain` shader modifier and the procedural playa `sandMaterial`. |
| `src/geometry.js` | `stoneGeometry`, `silhouette`, `poolMesh`, `heroIce`, `hullGeometry` | Procedural `BufferGeometry` generators (no textures, no imports). |
| `src/characters.js` | `researcher`, `tripodCamera` | Stylized articulated figures and prop rigs. |
| `src/scenery.js` | `stone`, `signal`, `storefront`, `city`, `ship`, `anchor` | Larger composed assets for environments. |
| `src/batching.js` | `batchStaticMeshes` | Merges stationary anonymous opaque meshes into one draw call. |
| `src/sky.js` | `createSky` | The sky shader sphere with day/night/overcast/sun/moon/star support. |

## Conventions

- **Y is up.** Ground planes sit near `y = 0`.
- Builders **return the created object** (mesh/group) and add it to the parent
  you pass in, so callers keep control of transforms and the scene graph.
- Materials are created fresh per call unless you pass one in, so assets never
  share mutable material state by accident.
- `batchStaticMeshes` deliberately skips animated, transparent, named,
  instanced, or custom-shader meshes so it never breaks seek behavior.

## Tests

```bash
node tests/library.test.mjs
```

The test verifies every module imports cleanly, each builder returns a valid
`THREE.Object3D`, and the batching helper reduces draw calls without altering
the scene graph for ineligible meshes.
