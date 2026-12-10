# Legacy asset map

| Export | Purpose | Preferred focused equivalent |
|---|---|---|
| `box/sphere/rod/cylinder/disk/quad/sph/path` | Primitive geometry | Use directly for compatibility |
| `standardMat/flatMat/grain/sandMaterial` | Materials and procedural shading | Use directly |
| `stoneGeometry/stone` | Stylized stone | `terrain`/nature modules as applicable |
| `silhouette` | Distant mountain ridge | `environment/atmosphere.js` |
| `poolMesh` | Irregular flat pool | Use directly |
| `heroIce` | Hero ice slab with cracks | Use directly |
| `hullGeometry/ship` | Cargo ship hull and superstructure | `vehicles/boats.js` for sailboat; cargo ship is unique |
| `researcher` | Articulated researcher with arm pivots | `characters/cartoon-humanoid.js` for general characters |
| `tripodCamera` | Camera prop | Use directly |
| `anchor` | Stockless ship anchor with pivot flukes | Use directly |
| `signal` | Three-lamp traffic signal | Use directly |
| `storefront` | Low-rise neighbourhood shopfront | `architecture/buildings.js` for generic building shells |
| `makeOcean/createSky` | Legacy water and sky shaders | Prefer `water/surfaces.js` and `environment/systems.js` |
| `batchStaticMeshes` | Conservative opaque static mesh batching | Use directly; verify same-material and animation boundaries |

The compatibility pack is additive: it does not overwrite or replace the focused modules.
