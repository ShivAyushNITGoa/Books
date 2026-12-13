// buildWorld(scene) -> {update(state, camera), stats}: the meadow, the oak, comb A
// (+B, C), the boardwalk stations and the cast — one continuous world.
import {buildMeadow} from './world/meadow.js';
import {buildComb} from './world/comb.js';
import {buildStations} from './world/stations.js';

export function buildWorld(scene) {
  const meadow = buildMeadow(scene);
  const comb = buildComb(scene);
  const stations = buildStations(scene, comb);
  return {
    meadow, comb, stations,
    stats: {...meadow.stats, ...comb.stats, ...stations.stats, worldSets: 3, continuousWorld: true},
    update(state) {
      const t = state.t;
      meadow.update(state);
      comb.update(t);
      stations.update(t);
    },
  };
}
