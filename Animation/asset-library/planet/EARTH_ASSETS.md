# Earth atlas asset recipe and provenance

The globe renderer in `globe.js` intentionally accepts caller-owned Three.js textures. This directory does not silently bundle or relabel any texture as satellite imagery.

## Source data and credits

- Coastline and lake geometry: Natural Earth 1:50m, public domain: https://github.com/nvkelso/natural-earth-vector and https://www.naturalearthdata.com/about/terms-of-use/
- Surface biome colours, illustrative relief, and cloud field: original procedural illustration from the Carrington Event project. These are not NASA imagery, satellite photography, measured elevation, or a DEM.
- Original source build: `Animation/projects/carrington-event/tools/build_earth_assets.py`.
- Source hashes and output hashes: `Animation/projects/carrington-event/assets/earth/provenance.json`.

## Expected generated maps

| File | Dimensions | Intended use |
|---|---:|---|
| `land-mask.png` | 8192 × 4096 | Land/ocean mask |
| `surface-8k.jpg` | 8192 × 4096 | Illustrative surface colour |
| `relief-8k.jpg` | 8192 × 4096 | Illustrative bump map, not measured elevation |
| `clouds-4k.png` | 4096 × 2048 | Transparent cloud shell |

The original build consumes Natural Earth land/lake GeoJSON inputs kept outside the tracked source tree. Obtain those inputs from the credited source and preserve their source hashes. Do not commit generated maps into this reusable code library unless a consuming project's storage and distribution requirements justify it.

## Use

Load maps with the consuming app's texture loader, then pass the resulting textures to `createGlobe({ surfaceMap, reliefMap, cloudMap })`. The globe module does not own those texture objects; dispose them in the consuming application according to its shared-resource policy.
