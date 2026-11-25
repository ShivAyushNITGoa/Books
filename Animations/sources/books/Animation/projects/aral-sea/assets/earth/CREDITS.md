# Earth atlas provenance

Geographic coastline/lake outlines: **Natural Earth 1:50m**, public domain.
https://github.com/nvkelso/natural-earth-vector
https://www.naturalearthdata.com/about/terms-of-use/

Source Git blobs and all generated-file hashes are in `provenance.json`.
`tools/build_earth_assets.py` creates the 8K geographic atlas, 8K illustrative relief and 4K cloud texture. Its GeoJSON inputs live under ignored `Animation/output/carrington-event/` (fetch the recorded blobs with GitHub's Git blobs API). The process is seeded and deterministic within its Pillow/NumPy environment.

Biome/relief shading and clouds are original procedural illustration, not NASA imagery, satellite photography or measured terrain. The film's regional/city geography remains interpretive/compressed and does not purport to trace these planetary coastlines at a consistent metric scale. No administrative borders or geopolitical claims are included.


## Aral Sea reuse

This project copies the standalone surface, relief and cloud atlas assets from
`Animation/projects/carrington-event/assets/earth/` without changing that frozen
project. The original builder is
`Animation/projects/carrington-event/tools/build_earth_assets.py`. The supplied
provenance record describes that original atlas suite; its `land-mask.png` is a
build intermediate not needed/bundled by this film. Planetary coastlines use
Natural Earth; local historical basin polygons are separately authored,
generalized reconstructions, not sampled from this atlas or historical imagery.
