# Reusable 3D Asset Library

This branch establishes a reusable Three.js asset library extracted by audit from all 17 repository branches (main + 16 arena branches). It is deliberately separate from production projects. The initial deliverable includes a catalog, branch/source audit, extraction rules, and the first reusable procedural terrain modules.

## Goals
- Reuse proven geometry, materials, procedural systems, rigs, and motion patterns instead of rebuilding them per film.
- Preserve the approved stylized dimensional-cartoon look and the engine's existing Three.js conventions.
- Keep every asset deterministic, configurable, documented, and independently testable.
- Track source branch/path and licensing/provenance for every extracted asset.

## Structure
- `catalog.json` — machine-readable index and source map.
- `AUDIT.md` — branch-by-branch findings and reuse ranking.
- `PROVENANCE.md` — licensing and extraction policy.
- `terrain/field.js` — deterministic geographic height/biome field (first extracted module).
- `terrain/mesh.js` — connected terrain mesh builder (first extracted module).
- Planned modules: vegetation, water, roads/bridges, buildings/industrial sites, boats, aircraft, characters, camera rigs, motion helpers, props, and preview scenes.

## Current runtime contract
The first terrain modules target the repository's vendored Three.js module at `Animation/engine/vendor/three.module.js`. Import from a project using:
```js
import { createTerrainField } from '../asset-library/terrain/field.js';
import { buildTerrain } from '../asset-library/terrain/mesh.js';
```
The field module exposes deterministic sampling functions; the mesh builder accepts a field adapter/configuration and returns geometry/mesh/stats. See module docs for API and limitations.

## Extraction status
The audit is complete at the branch/tree level. This is a staged library: terrain is the first executable extraction. Other high-value families are cataloged with source references and are not yet copied wholesale because many are coupled to project-specific engines, timelines, story coordinates, DOM canvas labels, or actor choreography. They must be decoupled and validated before being promoted.

## Quality gate for every new asset
1. No imports from a production project's private `world/`, `cast/`, `direction/`, or local `engine/` unless the dependency is explicitly vendored/adapted in this library.
2. No hard-coded story timing, camera path, narration cue, or location-specific coordinates in generic APIs.
3. Configurable scale, palette/materials, detail level, and deterministic seed where relevant.
4. Explicit origin, units, dimensions, orientation, bounding box, and update/dispose behavior.
5. Browser smoke test + deterministic repeat test + bounding/ground-contact test.
6. Source branch/path and third-party/license provenance recorded in catalog.
7. Preserve approved style guide and avoid silently changing locked/approved productions.

## Source branches
This branch is based on `main`; no source branch or production project was modified. See [AUDIT.md](./AUDIT.md).
