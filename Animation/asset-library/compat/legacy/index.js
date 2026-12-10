// Reusable 3D asset library for the Arena Animation engine.
// Import from the barrel: `import { box, stone, createSky } from '/3d-assets/index.js'`

export { clamp, smooth, mix, ramp } from './src/math.js';
export { box, sphere, rod, cylinder, disk, quad, sph, path } from './src/primitives.js';
export { standardMat, flatMat, grain, sandMaterial } from './src/materials.js';
export { stoneGeometry, silhouette, poolMesh, heroIce, hullGeometry } from './src/geometry.js';
export { researcher, tripodCamera } from './src/characters.js';
export { stone, makeOcean, ship, anchor, signal, storefront } from './src/scenery.js';
export { batchStaticMeshes } from './src/batching.js';
export { createSky } from './src/sky.js';
