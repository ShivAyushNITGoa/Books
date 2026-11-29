import * as T from '../../../engine/vendor/three.module.js';
import {heightAt} from './geography.js';
import {hash, clamp, ramp, mix} from '../direction/math.js';

const N = 120;
/** The invisible killer: a deterministic CO₂ cloud — plume, roll, residue. */
export function buildCloud(scene) {
  const puffs = [];
  for (let i = 0; i < N; i++) {
    const material = new T.MeshBasicMaterial({color: '#dfe6e0', transparent: true, opacity: 0, depthWrite: false});
    const m = new T.Mesh(new T.SphereGeometry(1, 10, 8), material);
    m.visible = false;
    scene.add(m);
    puffs.push({m, i, lane: hash(i, 41) - 0.5, rise: hash(i, 42), r: 6 + hash(i, 43) * 9});
  }
  const dir = [Math.cos(3.93), Math.sin(3.93)]; // south-west valley heading

  function plumePos(p, t) {
    const age = clamp((t - 54.5 - p.rise * 3) / 13);
    const ang = p.i * 2.399;
    const spread = age * 165 * (0.35 + (p.lane + 0.5) * 0.9);
    return [
      Math.cos(ang) * spread,
      2 + age * 98 * (0.45 + p.rise * 0.95) * (1 - age * 0.32),
      Math.sin(ang) * spread * 1.05,
    ];
  }
  function valleyPos(p, t) {
    const s = clamp((t - 69.5 - p.rise * 2.2) / 9.5);
    const dist = 250 + s * 530;
    const lateral = p.lane * 190 * (0.35 + s);
    const x = dir[0] * dist - dir[1] * lateral;
    const z = dir[1] * dist + dir[0] * lateral;
    const y = heightAt(x, z) + 3 + (1 - s) * 34 * (0.3 + p.rise) + p.rise * 9;
    return [x, y, z];
  }

  return {
    puffs,
    update(state) {
      const t = state.t;
      for (const p of puffs) {
        if (t < 54.5 || t >= 99) { p.m.visible = false; continue; }
        let pos, op;
        if (t < 71.5) {
          pos = plumePos(p, t);
          op = ramp(54.5, 56.5, t) * 0.5;
          if (t >= 69.5) {
            const v = valleyPos(p, t), u = ramp(69.5, 71.5, t);
            pos = pos.map((a, i) => mix(a, v[i], u));
          }
        } else {
          pos = valleyPos(p, t);
          op = t < 81 ? 0.55
            : mix(0.55, 0.1, ramp(81, 93, t)) * (1 - ramp(93.5, 99, t));
        }
        p.m.visible = op > 0.01;
        if (!p.m.visible) continue;
        p.m.position.set(pos[0], pos[1], pos[2]);
        const sc = p.r * (t < 70 ? 0.45 + ramp(54.5, 61, t) * 0.85 : 1);
        p.m.scale.set(sc, sc * 0.7, sc);
        p.m.material.opacity = op;
      }
    },
  };
}
