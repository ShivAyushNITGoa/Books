import * as T from '../../../engine/vendor/three.module.js';
import {WATER_RADIUS} from './geography.js';
import {hash} from '../direction/math.js';

/** The lake surface: a gently breathing disc, never an ocean swell. */
export function buildWater(scene) {
  const geometry = new T.CircleGeometry(WATER_RADIUS + 1.5, 72, 0, Math.PI * 2);
  geometry.rotateX(-Math.PI / 2);
  const base = Float32Array.from(geometry.attributes.position.array);
  const material = new T.MeshPhongMaterial({
    color: '#2e6f7d', shininess: 96, specular: '#bfe6e4', transparent: true, opacity: 0.94,
    side: T.DoubleSide,
  });
  const water = new T.Mesh(geometry, material);
  water.position.y = 0;
  water.name = 'Lake Nyos water surface';
  scene.add(water);
  const sparkle = [];
  for (let i = 0; i < 90; i++) {
    const a = hash(i, 3) * Math.PI * 2, r = Math.sqrt(hash(i, 5)) * (WATER_RADIUS - 14);
    sparkle.push({x: Math.cos(a) * r, z: Math.sin(a) * r * 1.06, phase: hash(i, 7) * 6.28});
  }
  return {
    water,
    stats: {waterRadiusMeters: WATER_RADIUS, swellAmplitudeMeters: 0.14},
    update(state) {
      const t = state.t, p = geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = base[i * 3], z = base[i * 3 + 2];
        const d = Math.hypot(x, z);
        const fall = Math.max(0, 1 - d / (WATER_RADIUS + 2));
        p.setY(i, 0.14 * Math.sin(x * 0.055 + t * 1.15) * Math.cos(z * 0.05 - t * 0.9) * fall
          + 0.05 * Math.sin(d * 0.12 - t * 1.6) * fall);
      }
      p.needsUpdate = true;
      geometry.computeVertexNormals();
      const night = state.env?.night || 0, dawn = state.env?.dawn || 0, dusk = state.env?.dusk || 0;
      const dark = Math.max(night, dusk * 0.7);
      material.color.setRGB(
        0.18 * (1 - dark) + 0.05 * dark,
        0.435 * (1 - dark) + 0.17 * dark,
        0.49 * (1 - dark) + 0.2 * dark);
      material.opacity = 0.94 - 0.06 * dark + 0.04 * dawn;
    },
  };
}
