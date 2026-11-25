# Geographic atlas / shoreline provenance

Natural Earth 1:10m historic lakes and lakes, 1:50m river centerlines and modern
country boundaries. **Public domain**.

- Repository: https://github.com/nvkelso/natural-earth-vector
- Terms: https://www.naturalearthdata.com/about/terms-of-use/
- Pinned input Git blob IDs, output SHA256s and sizes: `provenance.json`.
- Reproducible project builder: `tools/build_geography.py` from the project root.

The historic Aral feature is dated **late 1950s**, not a measured 1960 satellite
outline. Its 572 exterior points replace the earlier invented 31-point outline.
Date-labelled later water states are qualitative illustrative reconstructions,
not NASA imagery, historic vector observations, exact area/volume estimates or
hydrodynamic results. The 2014 pattern uses undated Natural Earth remaining-water
shapes to illustrate the dry eastern basin. Contemporary country boundaries are
context only and are not claimed as Soviet-era boundaries. Relief shading is
original procedural illustration, not a DEM. Port/city point locations are
rounded contextual geographic coordinates. No endorsement is implied.

Raw global GeoJSON inputs remain in ignored `Animation/output/aral-sea/geodata`;
only the focused regional dataset and generated 3K atlas are distributed here.
