import * as T from '../../engine/vendor/three.module.js';
import {buildSky} from './world/sky.js';
import {buildTerrain} from './world/terrain.js';
import {buildBase} from './world/base.js';
import {buildLab} from './world/lab.js';
import {buildWorkshop} from './world/workshop.js';
import {buildCoast} from './world/coast.js';
import {buildCity} from './world/city.js';
import {PEOPLE} from './world/people.js';

/**
 * One continuous world for Project Pigeon (map in world/layout.js):
 * airfield + launch ramp + messenger loft + viewing stand + HQ (west/centre),
 * workshop hangar with the nose-cone mock-up and Skinner's laboratory (east),
 * bombing range, bunker, beach, lighthouse and target ship (far east), and the
 * modern city with its parking lot (south, beyond the highway). Every set is
 * dimensional geometry populated by rigged cartoon characters and pigeons.
 */
export function buildWorld(scene) {
  PEOPLE.length = 0;
  const sky = buildSky(scene);
  const terrain = buildTerrain(scene);
  const base = buildBase(scene);
  const lab = buildLab(scene);
  const workshop = buildWorkshop(scene);
  const coast = buildCoast(scene);
  const city = buildCity(scene);
  const sets = {terrain, base, lab, workshop, coast, city};
  const people = PEOPLE.map(p => ({id: p.id, x: p.x, y: p.y, z: p.z}));
  return {
    sets, people, staticRoots: [terrain.group, base.group, lab.group, workshop.group, coast.group, city.group].filter(Boolean),
    stats: {
      ...terrain.stats, ...base.stats, ...lab.stats, ...workshop.stats, ...coast.stats, ...city.stats,
      cast: PEOPLE.length, worldSets: 6, pigeonCompartments: 3, repeatedOrbitController: false,
    },
    update(state, camera) {
      const t = state.t, dusk = state.env?.dusk || 0;
      for (const p of PEOPLE) p.update(t, camera);  // first: sets read hand positions
      terrain.update(state);
      base.update(t, camera);
      lab.update(t, camera);
      workshop.update(t, camera);
      coast.update(t, camera);
      city.update(t, dusk);
      for (const p of PEOPLE) { const w = people.find(q => q.id === p.id); if (w && p.cx !== undefined) { w.x = p.cx; w.z = p.cz; } }
      return sky.update(camera, state);
    },
  };
}
