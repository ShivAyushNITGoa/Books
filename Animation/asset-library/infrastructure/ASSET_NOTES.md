# Infrastructure extraction notes

- `dam.js` is a generic spillway/riprap subset, not the Aral Sea production dam scene. It is parameterized by width, bay count, colours and water level.
- `canal.js` builds open channel ribbons from caller-supplied XZ polylines and includes a gate handwheel. It is not the original crop irrigation/tank simulation.
- Both modules intentionally omit source terrain, site coordinates, actors, production camera timing, narration and water-flow choreography.
- Run `npm test` from `Animation/` to include the library's smoke tests. Browser silhouette, material and scale review is still needed.
