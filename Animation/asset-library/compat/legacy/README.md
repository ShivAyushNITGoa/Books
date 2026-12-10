# Legacy procedural 3D asset pack

This is a compatibility-preserving extraction of the earlier `Animation/3d-assets/` library found on branch `arena/21f45312-books`. The source was a separate reusable asset library and contained additional generic building blocks not yet represented in the newer focused modules.

## Import

```js
import {
  box, sphere, rod, cylinder, disk, quad, sph, path,
  standardMat, flatMat, grain, sandMaterial,
  stoneGeometry, silhouette, poolMesh, heroIce, hullGeometry,
  researcher, tripodCamera,
  stone, makeOcean, ship, anchor, signal, storefront,
  batchStaticMeshes, createSky
} from './compat/legacy/index.js';
```

## Included families

- Primitive mesh builders and vector interpolation helpers.
- Standard/unlit materials, shader grain and procedural sand.
- Weathered stones, distant mountain silhouettes, irregular pools, hero ice slabs and lofted cargo-ship hull geometry.
- Researcher character with animated arm pivots and a tripod-mounted camera prop.
- Weathered rock, procedural ocean, cargo ship, stockless anchor, traffic signal and neighbourhood storefront.
- Static opaque mesh batching and day/night/overcast sky dome.

## Compatibility and boundaries

- This pack intentionally preserves the source API; new work should prefer the focused modules in the parent asset library where an equivalent exists.
- It shares the repository's vendored Three.js r170 and is not a separate engine copy.
- Several builders attach to a parent or scene directly; check the source function docs. Material/geometry disposal remains the consuming scene's responsibility for legacy builders that do not return a disposer.
- Some helpers overlap newer modules (ocean, sky, stone, ship hull). This pack is retained for backward compatibility and for unique assets such as the cargo ship, anchor, traffic signal, storefront, researcher and hero ice.
- Source: `arena/21f45312-books`, `Animation/3d-assets/`. Project-authored code; confirm rights before external redistribution.
