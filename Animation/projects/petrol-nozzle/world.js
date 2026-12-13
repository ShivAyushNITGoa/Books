/** Builds the whole continuous world and dispatches pure per-time updates. */
import {buildSky} from './world/sky.js';
import {buildStation} from './world/station.js';
import {buildExhibit} from './world/exhibit.js';

export function buildWorld(scene, renderer) {
  const sky = buildSky(scene, renderer);
  const station = buildStation(scene);
  const exhibit = buildExhibit(scene);
  let meshes = 0;
  scene.traverse(o => { if (o.isMesh) meshes++; });
  return {
    stats: {
      ...station.stats, ...exhibit.stats,
      meshes, continuousMap: true, teleports: 0, cuts: 0,
    },
    staticRoots: [station.group, exhibit.group],
    update(state) {
      station.update(state);
      exhibit.update(state);
      sky.update(state);
    },
  };
}
