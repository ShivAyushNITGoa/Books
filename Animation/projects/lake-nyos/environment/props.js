import * as T from '../../../engine/vendor/three.module.js';
import {SECTION, SECTION_BANDS, BOTTLE, PIPES, VILLAGE_SW, VILLAGE_NE, heightAt} from './geography.js';
import {hash, ramp, clamp} from '../direction/math.js';

/** Explanatory cross-section wall standing on the south outer slope. */
export function buildSection(scene, k) {
  const group = new T.Group();
  group.position.set(SECTION.x, 0, SECTION.z);
  scene.add(group);
  const face = SECTION.depth / 2; // south face, world z = 623
  k.box(group, 0, SECTION.base + SECTION.height / 2, 0,
    SECTION.width, SECTION.height, SECTION.depth, k.M.dark);
  for (const band of SECTION_BANDS) {
    const h = band.y1 - band.y0;
    k.box(group, 0, (band.y0 + band.y1) / 2, face + 0.3,
      SECTION.width - 6, h - 0.4, 0.6, k.material(band.color, 6));
  }
  // Dissolved CO₂ speckle in the deep band, pulsing gently with pressure.
  const dots = [];
  for (let i = 0; i < 160; i++) {
    const x = (hash(i, 11) - 0.5) * (SECTION.width - 30);
    const y = SECTION.base + 7 + hash(i, 12) * 29;
    const s = 0.45 + hash(i, 13) * 0.75;
    const dot = k.ball(group, x, y, face + 1.1, s, s, s, k.material('#9fe0c8', 40));
    dots.push({dot, phase: hash(i, 14) * 6.28});
  }
  // Slow leaks rising from the bed while the story builds.
  const leaks = [];
  for (let i = 0; i < 36; i++) {
    const x = (hash(i, 21) - 0.5) * (SECTION.width - 60);
    const bub = k.ball(group, x, SECTION.base + 5, face + 1.4, 0.5, 0.5, 0.5, k.material('#cfeee2', 50));
    leaks.push({bub, off: hash(i, 22)});
  }
  k.label(group, 'SURFACE', 0, SECTION.base + 67, face + 1.6, 88, 7);
  k.label(group, 'DEEP WATER · HIGH PRESSURE', 0, SECTION.base + 52, face + 1.6, 110, 9);
  k.label(group, 'CO₂ DISSOLVED · NOT YET FREE', 0, SECTION.base + 16, face + 1.6, 110, 8);
  return {
    group, dots, leaks,
    update(state) {
      const t = state.t;
      for (const d of dots) d.dot.scale.setScalar(1 + 0.14 * Math.sin(t * 2.1 + d.phase));
      const active = t > 25 && t < 56;
      const rate = 0.05 + 0.09 * ramp(28, 42, t);
      for (const L of leaks) {
        L.bub.visible = active;
        if (!active) continue;
        const u = (L.off + t * rate) % 1;
        L.bub.position.y = SECTION.base + 5 + u * 31;
        L.bub.scale.setScalar(0.55 + u * 0.9);
      }
    },
  };
}

/** The sealed fizzy-drink bottle: the story's central analogy. */
export function buildBottle(scene, k) {
  const group = new T.Group();
  group.position.set(BOTTLE.x, BOTTLE.base, BOTTLE.z);
  scene.add(group);
  const glass = new T.MeshPhongMaterial({color: '#cfe9ee', shininess: 90, specular: '#ffffff', transparent: true, opacity: 0.34, side: T.DoubleSide});
  const liquidMat = new T.MeshPhongMaterial({color: '#d9a441', shininess: 46, specular: '#f4e3b0'});
  k.mesh(group, new T.CylinderGeometry(BOTTLE.r, BOTTLE.r * 1.03, 22, 26), glass, 0, 11, 0);
  k.mesh(group, new T.CylinderGeometry(BOTTLE.r * 0.9, BOTTLE.r, 15, 26), liquidMat, 0, 7.9, 0);
  k.mesh(group, new T.CylinderGeometry(2.5, BOTTLE.r, 5, 26), glass, 0, 24.4, 0);
  k.mesh(group, new T.CylinderGeometry(2.2, 2.5, 5, 22), glass, 0, 29.3, 0);
  k.box(group, 0, 11, 0, BOTTLE.r * 2.04, 5.4, 0.2, k.M.cream);
  const cap = k.mesh(group, new T.CylinderGeometry(2.7, 2.7, 1.9, 22), k.M.red, 0, 32.5, 0);
  const bubbles = [];
  for (let i = 0; i < 26; i++) {
    const b = k.ball(group, 0, 2, 0, 0.28, 0.28, 0.28, k.material('#fdf3d0', 70));
    bubbles.push({b, off: hash(i, 51), a: hash(i, 52) * 6.28, r: hash(i, 53)});
  }
  const mist = [];
  for (let i = 0; i < 24; i++) {
    const m = k.mesh(group, new T.SphereGeometry(1, 8, 6),
      new T.MeshBasicMaterial({color: '#eef4ee', transparent: true, opacity: 0, depthWrite: false}));
    mist.push({m, dir: [(hash(i, 61) - 0.5) * 2, 0.6 + hash(i, 62), (hash(i, 63) - 0.5) * 2], r: 1.4 + hash(i, 64) * 2});
  }
  return {
    group, cap,
    update(state) {
      const t = state.t;
      for (const p of bubbles) {
        const u = (p.off + t * (0.16 + p.r * 0.12)) % 1;
        p.b.position.set(Math.cos(p.a) * p.r * 4.6, 1.4 + u * 13.4, Math.sin(p.a) * p.r * 4.6);
        p.b.scale.setScalar(0.6 + p.r * 0.7);
      }
      const tau = t - 53;
      if (tau < 0) {
        cap.position.set(0, 32.5, 0); cap.rotation.set(0, 0, 0);
        for (const m of mist) m.m.material.opacity = 0;
      } else {
        cap.position.set(tau * 2.6, 32.5 + 15 * tau - 6.4 * tau * tau, tau * 1.2);
        cap.rotation.set(tau * 5, 0, tau * 7);
        cap.visible = tau < 3.2;
        for (const m of mist) {
          const u = clamp(tau / 2.6);
          m.m.position.set(m.dir[0] * u * 26, 33 + m.dir[1] * u * 20, m.dir[2] * u * 26);
          m.m.scale.setScalar(m.r * (1 + u * 4.5));
          m.m.material.opacity = (1 - u) * 0.42 * (tau < 3 ? 1 : 0);
        }
      }
    },
  };
}

/** Degassing pipes: the real engineering fix, revealed in chapter nine. */
export function buildPipes(scene, k) {
  const group = new T.Group();
  scene.add(group);
  const tops = [];
  for (let i = 0; i < 3; i++) {
    const px = PIPES.x + (i - 1) * 15, pz = PIPES.z + (i % 2 ? 9 : -7);
    k.rod(group, [px, -54, pz], [px, 5.4, pz], 1.05, k.M.steel);
    k.box(group, px, 5.6, pz, 7.5, 1.3, 5.5, k.M.orange);
    k.rod(group, [px, 6.2, pz], [px + 5.5, 7.4, pz + 2], 0.55, k.M.dark);
    tops.push([px, 6, pz]);
  }
  const bubbles = [];
  for (let i = 0; i < 72; i++) {
    const b = k.ball(group, 0, -50, 0, 0.5, 0.5, 0.5, k.material('#eaf7f3', 60));
    bubbles.push({b, top: tops[i % 3], off: hash(i, 71), dx: (hash(i, 72) - 0.5) * 5, dz: (hash(i, 73) - 0.5) * 5, speed: 0.09 + hash(i, 74) * 0.08});
  }
  return {
    group, tops,
    update(state) {
      const t = state.t;
      group.visible = t > 96.5;
      if (!group.visible) return;
      for (const p of bubbles) {
        const u = (p.off + t * p.speed) % 1;
        p.b.position.set(p.top[0] + p.dx * u, -52 + u * 57, p.top[2] + p.dz * u);
        p.b.scale.setScalar(0.5 + u * 1.1);
      }
    },
  };
}

/** Round huts with night-lit windows, placed on real terrain. */
export function buildVillage(scene, k, spec, seed) {
  const group = new T.Group();
  scene.add(group);
  const windowMat = new T.MeshPhongMaterial({color: '#7a6a45', emissive: '#000000', shininess: 8});
  const huts = 14;
  for (let i = 0; i < huts; i++) {
    const a = hash(seed, i) * Math.PI * 2, r = 14 + hash(seed + 1, i) * 70;
    const hx = spec.x + Math.cos(a) * r, hz = spec.z + Math.sin(a) * r * 1.05;
    const hy = heightAt(hx, hz);
    const hut = new T.Group();
    hut.position.set(hx, hy, hz);
    hut.rotation.y = hash(seed + 2, i) * Math.PI;
    group.add(hut);
    k.box(hut, 0, 1.7, 0, 5.4, 3.4, 6.4, k.material(['#c9b98a', '#b5a077', '#d3c69b'][i % 3]));
    const roof = k.mesh(hut, new T.ConeGeometry(4.7, 2.9, 4), k.material(i % 2 ? '#8d5b46' : '#5d7250'), 0, 4.9, 0);
    roof.rotation.y = Math.PI / 4;
    k.box(hut, 0, 1.1, 3.3, 1.5, 2.3, 0.3, k.M.wood);
    k.mesh(hut, new T.BoxGeometry(1.2, 1.1, 0.2), windowMat, -1.6, 2.2, 3.3);
    for (let f = 0; f < 6; f++) k.box(hut, -4.2 + f * 1.7, 0.6, -5.6, 0.18, 1.2, 0.18, k.M.wood);
  }
  return {
    group, windowMat, huts,
    update(state) {
      const n = state.env.night;
      windowMat.emissive.setRGB(0.85 * n, 0.66 * n, 0.28 * n);
    },
  };
}

/** The herd: upright by day, lying down in the morning-after shot. */
export function buildCattle(scene, k, spec, seed) {
  const herd = [];
  for (let i = 0; i < 5; i++) {
    const cx = spec.x + (hash(seed, i) - 0.5) * 80, cz = spec.z + (hash(seed + 1, i) - 0.5) * 80;
    const cy = heightAt(cx, cz);
    const g = new T.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = hash(seed + 2, i) * 6.28;
    scene.add(g);
    k.box(g, 0, 1.3, 0, 2.5, 1.2, 1.0, k.material(i % 2 ? '#6b5a48' : '#c9bda4'));
    k.box(g, 0, 1.55, 1.5, 0.8, 0.75, 1.0, k.material('#54463a'));
    for (const [lx, lz] of [[-0.8, 0.35], [0.8, 0.35], [-0.8, -0.35], [0.8, -0.35]]) {
      k.box(g, lx, 0.5, lz, 0.2, 1.0, 0.2, k.material('#4a3f34'));
    }
    herd.push({g, baseY: cy, lies: i < 3});
  }
  return {
    herd,
    update(state) {
      const u = ramp(81.5, 83.5, state.t);
      for (const h of herd) {
        if (!h.lies) continue;
        h.g.rotation.z = u * Math.PI * 0.48;
        h.g.position.y = h.baseY + u * 0.5;
      }
    },
  };
}

/** A small flock crossing the morning sky (chapter 8). */
export function buildBirds(scene, k) {
  const group = new T.Group(); scene.add(group);
  const mat = k.material('#2c3a33');
  const birds = [];
  for (let i = 0; i < 6; i++) {
    const g = new T.Group();
    const wl = k.box(g, -0.9, 0, 0, 1.7, 0.12, 0.3, mat); wl.rotation.z = 0.5;
    const wr = k.box(g, 0.9, 0, 0, 1.7, 0.12, 0.3, mat); wr.rotation.z = -0.5;
    g.scale.setScalar(1.6 + hash(i, 11) * 0.9);
    group.add(g);
    birds.push({g, lane: i, phase: hash(i, 13) * 6.28});
  }
  return {
    group,
    update(state) {
      const t = state.t;
      const on = t > 80.3 && t < 97.8;
      group.visible = on;
      if (!on) return;
      const u = (t - 80.3) / 17.5;
      for (const b of birds) {
        const x = -520 + u * 900 + b.lane * 26;
        const z = -260 - b.lane * 46 + Math.sin(u * 5 + b.phase) * 30;
        const y = 165 + b.lane * 9 + Math.sin(u * 8 + b.phase) * 7;
        b.g.position.set(x, y, z);
        b.g.rotation.y = -0.45;
        const flap = Math.sin(t * 7 + b.phase) * 0.45;
        b.g.children[0].rotation.z = 0.5 + flap;
        b.g.children[1].rotation.z = -0.5 - flap;
      }
    },
  };
}
