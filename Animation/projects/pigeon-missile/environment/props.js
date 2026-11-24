import * as T from '../../../engine/vendor/three.module.js';
import {hash, ramp} from '../direction/math.js';
import {heightAt, SETS} from './geography.js';
import {missilePath1, demoPath} from '../direction/choreography.js';

const clamp01 = v => Math.max(0, Math.min(1, v));
/** Fresh material instance — k.material() caches shared instances that must not be mutated. */
const own = (color, opts = {}) => new T.MeshPhongMaterial({color, shininess: 14, specular: '#778d88', ...opts});

/* ---------------------------------------------------------------- helpers */

function conformRect(x, z, w, d, seg = 24, lift = 0.2) {
  const g = new T.PlaneGeometry(w, d, seg, Math.max(4, Math.round(seg * d / w)));
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const wx = x + p.getX(i), wz = z + p.getZ(i);
    p.setY(i, heightAt(wx, wz) + lift);
  }
  g.computeVertexNormals();
  return g;
}

function conformDisc(x, z, r, lift = 0.22) {
  const g = new T.CircleGeometry(r, 40);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const wx = x + p.getX(i), wz = z + p.getZ(i);
    p.setY(i, heightAt(wx, wz) + lift);
  }
  g.computeVertexNormals();
  return g;
}

/** Grey city pigeon; returns {group, head} so callers can animate the peck. */
export function makePigeon(k, scale = 1) {
  const g = new T.Group();
  const body = k.mesh(g, new T.SphereGeometry(1, 12, 10), k.material('#828b9a'), 0, 1.05, 0);
  body.scale.set(0.62, 0.6, 0.95);
  const head = new T.Group();
  head.position.set(0, 1.62, -0.62);
  g.add(head);
  const skull = k.mesh(head, new T.SphereGeometry(0.34, 10, 8), k.material('#767f8e'), 0, 0, 0);
  const beak = k.mesh(head, new T.ConeGeometry(0.1, 0.34, 6), k.material('#e8a865'), 0, -0.04, -0.36);
  beak.rotation.x = -Math.PI / 2;
  for (const sx of [-1, 1]) k.mesh(head, new T.SphereGeometry(0.05, 6, 6), k.material('#20242a'), sx * 0.16, 0.06, -0.24);
  const tail = k.box(g, 0, 1.0, 0.95, 0.5, 0.14, 0.85, k.material('#6d7686'));
  tail.rotation.x = 0.35;
  for (const sx of [-1, 1]) {
    const wing = k.box(g, sx * 0.5, 1.1, 0.05, 0.16, 0.5, 1.1, k.material('#6d7686'));
    wing.rotation.z = sx * 0.18;
  }
  for (const sx of [-1, 1]) k.box(g, sx * 0.2, 0.28, 0, 0.08, 0.55, 0.08, k.material('#c96f4a'));
  g.scale.setScalar(scale);
  return {group: g, head, wings: [g.children[3], g.children[4]]};
}

/** V-1-shaped pilotless missile with a glowing glass nose (a pigeon inside). */
function makeMissile(k) {
  const g = new T.Group();
  const body = k.mesh(g, new T.CapsuleGeometry(1.9, 15, 6, 12), k.material('#5e6a55'), 0, 0, 0);
  body.rotation.z = Math.PI / 2;
  const dome = k.mesh(g, new T.SphereGeometry(2.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), own('#bfe3dd', {transparent: true, opacity: 0.55}), -9.6, 0, 0);
  dome.rotation.z = -Math.PI / 2;
  const glow = k.mesh(g, new T.SphereGeometry(1.1, 10, 8), own('#ffd97a', {emissive: new T.Color('#ffd97a')}), -9.2, 0, 0);
  const bird = makePigeon(k, 0.5); bird.group.position.set(-9.0, -0.7, 0); bird.group.rotation.y = Math.PI / 2;
  g.add(bird.group);
  const wing = k.box(g, 0.5, -0.2, 0, 5.5, 0.35, 13, k.material('#54604b'));
  const finV = k.box(g, 8.4, 1.8, 0, 3.2, 3.4, 0.35, k.material('#54604b'));
  const finH = k.box(g, 8.4, 0, 0, 3.2, 0.35, 5.4, k.material('#54604b'));
  const exhaust = k.mesh(g, new T.SphereGeometry(1.3, 8, 8), own('#e8e2d4', {transparent: true, opacity: 0.7}), 9.6, 0, 0);
  return {group: g, exhaust};
}

/* --------------------------------------------------------------- airfield */

export function buildAirfield(scene, k) {
  const group = new T.Group(); scene.add(group);
  const R = SETS.runway;
  const strip = new T.Mesh(conformRect(R.x, R.z, R.length, R.width, 40, 0.25), k.material('#4d5158'));
  strip.name = 'runway'; group.add(strip);
  for (let i = -8; i <= 8; i++) {
    const x = R.x + i * 32;
    const dash = new T.Mesh(conformRect(x, R.z, 14, 1.6, 4, 0.32), k.material('#e7e3d4'));
    group.add(dash);
  }
  // Hangars
  for (const h of SETS.hangars) {
    const y = heightAt(h.x, h.z);
    if (h.w > 40) {
      const shell = k.mesh(group, new T.CylinderGeometry(h.d / 2, h.d / 2, h.w, 18, 1, false, 0, Math.PI), k.material('#6d7765'), h.x, y, h.z);
      shell.rotation.z = Math.PI / 2;
      shell.material.side = T.DoubleSide;
      k.box(group, h.x, y + 0.1, h.z - h.d / 2 + 0.4, h.w, h.h * 0.4, 0.8, k.material('#59634f'));
    } else {
      k.box(group, h.x, y + h.h / 2, h.z, h.w, h.h, h.d, k.material('#7a8470'));
      const roof = k.mesh(group, new T.ConeGeometry(h.w * 0.72, 5, 4), k.material('#5c6653'), h.x, y + h.h + 2.4, h.z);
      roof.rotation.y = Math.PI / 4;
    }
  }
  // Control tower
  const TWR = SETS.tower, ty = heightAt(TWR.x, TWR.z);
  k.box(group, TWR.x, ty + TWR.h / 2, TWR.z, TWR.w, TWR.h, TWR.d, k.material('#8a8f7c'));
  k.box(group, TWR.x, ty + TWR.h + 3, TWR.z, TWR.w + 5, 6, TWR.d + 5, k.material('#40555c'));
  k.box(group, TWR.x, ty + TWR.h + 3, TWR.z, TWR.w + 5.4, 3.4, TWR.d + 5.4, k.material('#9fd0d4'));
  k.mesh(group, new T.CylinderGeometry(0.15, 0.15, 7, 6), k.material('#c9c4b2'), TWR.x, ty + TWR.h + 10, TWR.z);
  // Parked WWII fighters
  const plane = (x, z, rot) => {
    const y = heightAt(x, z);
    const g = new T.Group(); g.position.set(x, y + 1.6, z); g.rotation.y = rot; group.add(g);
    const fus = k.mesh(g, new T.CapsuleGeometry(1.1, 9, 4, 10), k.material('#5d6b4a'), 0, 0, 0);
    fus.rotation.z = Math.PI / 2;
    k.box(g, 0.5, -0.1, 0, 3.4, 0.3, 12.5, k.material('#566344'));
    k.box(g, -4.6, 1.4, 0, 2.2, 2.6, 0.3, k.material('#566344'));
    k.box(g, -5.6, 0, 0, 0.4, 3.6, 0.4, k.material('#3d4536'));
    for (const sx of [-1, 1]) k.box(g, 0.4, -1.4, sx * 2.2, 1.4, 0.7, 0.7, k.material('#333a2e'));
  };
  plane(-150, 236, 0.12);
  plane(-330, 214, -0.2);
  plane(-400, 232, 0.35);
  // Fuel drums and a truck
  for (let i = 0; i < 5; i++) {
    const x = -460 + hash(i, 21) * 40, z = 196 + hash(i, 22) * 26;
    k.mesh(group, new T.CylinderGeometry(1.1, 1.1, 2.6, 10), k.material(i % 2 ? '#7c5b3a' : '#4e6a53'), x, heightAt(x, z) + 1.3, z);
  }
  const truck = new T.Group(); truck.position.set(-268, heightAt(-268, 288) + 1.5, 288); group.add(truck);
  k.box(truck, 0, 0.6, 0, 7, 2.6, 3, k.material('#57684c'));
  k.box(truck, 2.6, 1.6, 0, 2.6, 2.2, 2.8, k.material('#4a5a42'));
  for (const [wx, wz] of [[-2.2, 1.5], [-2.2, -1.5], [2.2, 1.5], [2.2, -1.5]]) {
    const w = k.mesh(truck, new T.CylinderGeometry(0.8, 0.8, 0.5, 10), k.material('#22262a'), wx, -0.9, wz);
    w.rotation.x = Math.PI / 2;
  }
  return {
    group,
    update(state) {},
  };
}

/* ---------------------------------------------------------- bombing range */

export function buildRange(scene, k) {
  const group = new T.Group(); scene.add(group);
  const R = SETS.range;
  const rings = [[30, '#d8d2c0'], [19, '#c8503c'], [9, '#d8d2c0'], [3.5, '#22262a']];
  for (const [r, color] of rings) {
    const disc = new T.Mesh(conformDisc(R.x, R.z, r, 0.3), k.material(color));
    group.add(disc);
  }
  // Miss markers: craters scattered NE of the bullseye
  const craters = [];
  for (let i = 0; i < 9; i++) {
    const a = -0.7 + hash(i, 31) * 1.7, r = 42 + hash(i, 32) * 70;
    const cx = R.x + Math.cos(a) * r, cz = R.z + Math.sin(a) * r * 0.8;
    const m = new T.Mesh(conformDisc(cx, cz, 4 + hash(i, 33) * 4, 0.34), k.material('#57523c'));
    m.visible = false; group.add(m);
    craters.push({m, at: 15.8 + i * 0.55});
  }
  // Marker flags
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + 0.4, fx = R.x + Math.cos(a) * 36, fz = R.z + Math.sin(a) * 36;
    const fy = heightAt(fx, fz);
    k.mesh(group, new T.CylinderGeometry(0.18, 0.18, 7, 6), k.material('#cfc9b6'), fx, fy + 3.5, fz);
    const flag = k.box(group, fx + 1.4, fy + 6.4, fz, 2.6, 1.6, 0.1, k.material('#e07a3f'));
    flag.rotation.y = hash(i, 34) * 0.6;
  }
  // Falling bombs with dust puffs (the inaccurate bombs beat)
  const bombs = [];
  for (let i = 0; i < 4; i++) {
    const b = k.mesh(group, new T.CapsuleGeometry(0.7, 3.4, 4, 8), k.material('#3f453a'), 0, -50, 0);
    b.rotation.z = Math.PI / 2.6;
    const puff = k.mesh(group, new T.SphereGeometry(1, 10, 8), own('#cbb98f', {transparent: true}), 0, -50, 0);
    const tx = R.x + (hash(i, 41) - 0.35) * 90, tz = R.z + (hash(i, 42) - 0.4) * 80;
    bombs.push({b, puff, tx, tz, t0: 15.6 + i * 1.35});
  }
  return {
    group,
    update(state) {
      const t = state.t;
      for (const c of craters) c.m.visible = t >= c.at;
      for (const bm of bombs) {
        const u = (t - bm.t0) / 1.5;
        if (u < 0) { bm.b.visible = false; bm.puff.visible = false; continue; }
        if (u < 1) {
          bm.b.visible = true; bm.puff.visible = false;
          const y = 130 - 128 * u * u;
          bm.b.position.set(bm.tx + (1 - u) * 26, heightAt(bm.tx, bm.tz) + y, bm.tz - (1 - u) * 18);
          bm.b.rotation.z = Math.PI / 2.6;
        } else {
          bm.b.visible = false;
          const d = u - 1;
          bm.puff.visible = d < 1.1;
          const gy = heightAt(bm.tx, bm.tz);
          bm.puff.position.set(bm.tx, gy + 2 + d * 9, bm.tz);
          bm.puff.scale.setScalar(2 + d * 16);
          bm.puff.material.opacity = Math.max(0, 0.5 - d * 0.55);
        }
      }
    },
  };
}

/* ----------------------------------------------------- Skinner's lab */

export function buildLab(scene, k) {
  const group = new T.Group(); scene.add(group);
  const L = SETS.lab, y = heightAt(L.x, L.z);
  k.box(group, L.x, y + L.h / 2, L.z, L.w, L.h, L.d, k.material('#b9ad8f'));
  const roof = k.mesh(group, new T.ConeGeometry(L.w * 0.62, 6, 4), k.material('#7c6a52'), L.x, y + L.h + 2.8, L.z);
  roof.rotation.y = Math.PI / 4;
  roof.scale.z = L.d / L.w * 1.6;
  // Windows
  for (let i = -2; i <= 2; i++) {
    k.box(group, L.x + i * 9, y + 6, L.z + L.d / 2 + 0.15, 3.4, 3.4, 0.3, k.material('#8fb7bb'));
  }
  // Porch roof on posts, facing north
  const py = heightAt(L.x, L.z + 12);
  k.box(group, L.x, py + 7.4, L.z + 12, L.w - 4, 0.7, 10, k.material('#8d7f63'));
  for (const px of [L.x - 22, L.x, L.x + 22]) {
    k.box(group, px, py + 3.7, L.z + 16.5, 0.8, 7.4, 0.8, k.material('#6f6248'));
  }
  // Three training cages with target cards, perches, pigeons and seed bowls
  const birds = [];
  for (let i = 0; i < 3; i++) {
    const cx = L.x + 2 + (i - 1) * 18, cz = L.z + 12;
    const cy = heightAt(cx, cz) + 0.4;
    const cage = new T.Group(); cage.position.set(cx, cy, cz); group.add(cage);
    // wire frame
    for (const [ox, oz, w, d] of [[-3.4, 0, 0.25, 5], [3.4, 0, 0.25, 5], [0, -2.4, 7, 0.25], [0, 2.4, 7, 0.25]]) {
      k.box(cage, ox, 3, oz, w, 6, d, k.material('#9aa2a6'));
    }
    k.box(cage, 0, 6.1, 0, 7.2, 0.3, 5.2, k.material('#8b9296'));
    // target card at the back of the cage
    k.box(cage, 0, 3.4, -2.2, 3.6, 3.6, 0.2, k.material('#efe8d6'));
    k.mesh(cage, new T.CircleGeometry(1.2, 24), k.material('#c8503c'), 0, 3.4, -2.05);
    k.mesh(cage, new T.CircleGeometry(0.45, 18), k.material('#22262a'), 0, 3.4, -2.0);
    // perch + pigeon + seed bowl
    k.box(cage, 0, 1.1, 0.6, 5, 0.25, 0.3, k.material('#8a6f4c'));
    const p = makePigeon(k, 0.75);
    p.group.position.set(0, 1.2, 0.6);
    p.group.rotation.y = Math.PI; // facing the card
    cage.add(p.group);
    k.mesh(cage, new T.CylinderGeometry(0.7, 0.5, 0.3, 12), k.material('#d9c27a'), 2.2, 0.3, 1.4);
    birds.push({...p, phase: i * 0.24});
  }
  return {
    group,
    update(state) {
      const t = state.t;
      const training = t > 30 && t < 45.6;
      for (const b of birds) {
        if (!training) { b.head.rotation.x = 0; continue; }
        const u = ((t - 30) * 1.35 + b.phase) % 1;
        b.head.rotation.x = u < 0.22 ? (u / 0.22) * 1.15 : u < 0.45 ? (1 - (u - 0.22) / 0.23) * 1.15 : 0;
      }
    },
  };
}

/* ------------------------------------------- exhibition hangar + nose cone */

export function buildHangar(scene, k) {
  const group = new T.Group(); scene.add(group);
  const H = SETS.hangar, y = heightAt(H.x, H.z);
  // Walls: back (south), sides; north face open for the cutaway view
  k.box(group, H.x, y + 5, H.z + H.d / 2, H.w, 10, 1.4, k.material('#87907a'));
  k.box(group, H.x - H.w / 2, y + 5, H.z, 1.4, 10, H.d, k.material('#7d8671'));
  k.box(group, H.x + H.w / 2, y + 5, H.z, 1.4, 10, H.d, k.material('#7d8671'));
  const roof = k.mesh(group, new T.CylinderGeometry(H.d / 2 + 1, H.d / 2 + 1, H.w, 16, 1, false, 0, Math.PI), k.material('#69735f'), H.x, y + 10, H.z);
  roof.rotation.z = Math.PI / 2; roof.material.side = T.DoubleSide;
  // Nose-cone cutaway exhibit (BackSide shell = looks sliced from the north)
  const C = SETS.cone, cy = y + C.y;
  const shellMat = own('#98a19a', {side: T.BackSide});
  const shell = k.mesh(group, new T.ConeGeometry(5.6, 27, 22, 1, true), shellMat, C.x, cy, C.z);
  shell.rotation.z = Math.PI / 2; // tip west
  // interior floor rail
  k.box(group, C.x + 1, cy - 4.4, C.z, 24, 0.5, 6.5, k.material('#5f6a63'));
  // target screen near the tip, glowing
  // The screen faces NORTH toward the camera rail so the cutaway chapter sees
  // its glowing face the whole way through.
  const screen = k.mesh(group, new T.PlaneGeometry(5.4, 4.2), own('#2f8f85', {emissive: new T.Color('#2fd8c0')}), C.x - 8.2, cy + 0.4, C.z);
  screen.rotation.y = Math.PI;
  const frame = k.box(group, C.x - 8.4, cy + 0.4, C.z, 0.4, 5.2, 6.4, k.material('#455049'));
  // three pigeon compartments
  const birds = [];
  for (let i = 0; i < 3; i++) {
    const bx = C.x - 3.5 + i * 5.6;
    k.box(group, bx, cy - 3.9, C.z, 4.6, 0.4, 5.4, k.material('#6a756d'));
    const p = makePigeon(k, 0.85);
    p.group.position.set(bx, cy - 3.7, C.z);
    p.group.rotation.y = Math.PI / 2; // face the screen (west)
    group.add(p.group);
    birds.push({...p, phase: i * 0.3});
  }
  // conduit + tail fins
  k.mesh(group, new T.CylinderGeometry(0.3, 0.3, 22, 8), k.material('#c9b45e'), C.x + 1, cy + 4.6, C.z).rotation.z = Math.PI / 2;
  for (const [fy, fz, h, d] of [[3.6, 0, 5, 0.5], [-3.6, 0, 5, 0.5], [0, 3.4, 0.5, 5], [0, -3.4, 0.5, 5]]) {
    k.box(group, C.x + 13.6, cy + fy * 0.4, C.z + fz * 0.7, 3.6, h === 0.5 ? 0.5 : h, d === 0.5 ? 0.5 : d, k.material('#59634f'));
  }
  // signal dashes: pigeon pecks → tail
  const dashes = [];
  for (let i = 0; i < 3; i++) {
    const d = k.box(group, 0, -60, 0, 1.1, 0.5, 0.5, own('#ffd97a', {emissive: new T.Color('#ffd97a')}));
    d.visible = false;
    dashes.push({m: d, phase: i / 3});
  }
  // engineer's desk, east of the hangar
  const D = SETS.engineerDesk, dy = heightAt(D.x, D.z);
  k.box(group, D.x, dy + 1.5, D.z, 10, 0.5, 5, k.material('#8a6f4c'));
  for (const [ox, oz] of [[-4.4, -2], [4.4, -2], [-4.4, 2], [4.4, 2]]) k.box(group, D.x + ox, dy + 0.7, D.z + oz, 0.5, 1.5, 0.5, k.material('#6f583c'));
  k.box(group, D.x - 2, dy + 2.6, D.z, 3.4, 2.2, 2.4, k.material('#4a5560'));
  k.mesh(group, new T.CylinderGeometry(0.08, 0.08, 4.5, 6), k.material('#c9c4b2'), D.x - 3, dy + 5.4, D.z);
  const deskBird = makePigeon(k, 0.8); deskBird.group.position.set(D.x + 2.6, dy + 1.8, D.z);
  deskBird.group.rotation.y = -Math.PI / 2.4; group.add(deskBird.group);
  return {
    group,
    update(state) {
      const t = state.t;
      const pecking = (t > 47.6 && t < 64.2);
      for (const b of birds) {
        const u = ((t - 47.6) * 1.5 + b.phase) % 1;
        b.head.rotation.x = pecking && u < 0.25 ? (u / 0.25) * 1.1 : 0;
      }
      const lit = t > 47.6 && t < 64.5;
      screen.material.emissiveIntensity = lit ? 0.85 + 0.55 * Math.abs(Math.sin(t * 4.2)) : 0.2;
      const signalling = t > 56.5 && t < 64.2;
      dashes.forEach((d, i) => {
        if (!signalling) { d.m.visible = false; return; }
        const u = ((t - 56.5) * 0.8 + d.phase) % 1;
        d.m.visible = true;
        d.m.position.set(C.x - 5 + u * 19, cy + 4.6, C.z);
        d.m.scale.setScalar(1 - u * 0.3);
      });
      deskBird.head.rotation.x = (t > 76 && ((t * 1.7) % 1) < 0.2) ? 0.9 : 0;
    },
  };
}

/* -------------------------------------------------------- launch pad demo */

export function buildPad(scene, k) {
  const group = new T.Group(); scene.add(group);
  const P = SETS.pad, y = heightAt(P.x, P.z);
  const rampG = k.box(group, P.x, y + 3.4, P.z + 4, 4, 1.4, 16, k.material('#5d6753'));
  rampG.rotation.x = -0.32;
  k.box(group, P.x, y + 1.2, P.z + 9, 6, 2.4, 3, k.material('#4c5546'));
  const missile = makeMissile(k);
  missile.group.visible = false;
  group.add(missile.group);
  // The hook-flight pigeon missile that chases down the runway in chapters 1–2
  const hook = makeMissile(k);
  hook.group.visible = false;
  group.add(hook.group);
  const puffs = [];
  for (let i = 0; i < 5; i++) {
    const p = k.mesh(group, new T.SphereGeometry(1, 8, 8), own('#e8e2d4', {transparent: true}), 0, -60, 0);
    p.visible = false;
    puffs.push(p);
  }
  return {
    group,
    missile,
    update(state) {
      const t = state.t;
      const hookFlying = t < 14;
      hook.group.visible = hookFlying;
      if (hookFlying) {
        const [x, yy, z] = missilePath1(t);
        const [x2, y2, z2] = missilePath1(t + 0.25);
        hook.group.position.set(x, yy, z);
        hook.group.lookAt(x2, y2, z2);
        hook.group.rotateY(-Math.PI / 2);
      }
      const flying = t > 81.4 && t < 94.6;
      missile.group.visible = flying;
      if (flying) {
        const [x, yy, z] = demoPath(t);
        const [x2, y2, z2] = demoPath(t + 0.25);
        missile.group.position.set(x, yy, z);
        missile.group.lookAt(x2, y2, z2);
        missile.group.rotateY(-Math.PI / 2);
      }
      puffs.forEach((p, i) => {
        if (!flying) { p.visible = false; return; }
        const lag = 0.5 + i * 0.55;
        const [x, yy, z] = demoPath(t - lag);
        p.visible = true;
        p.position.set(x, yy - 0.5, z);
        p.scale.setScalar(1.2 + i * 1.1);
        p.material.opacity = Math.max(0, 0.55 - i * 0.11);
      });
    },
  };
}

/* ---------------------------------------------------- cancellation corner */

export function buildCancel(scene, k) {
  const group = new T.Group(); scene.add(group);
  const D = SETS.cancelDesk, y = heightAt(D.x, D.z);
  k.box(group, D.x, y + 1.4, D.z, 8, 0.4, 4.5, k.material('#8a6f4c'));
  for (const [ox, oz] of [[-3.6, -1.8], [3.6, -1.8], [-3.6, 1.8], [3.6, 1.8]]) k.box(group, D.x + ox, y + 0.7, D.z + oz, 0.4, 1.4, 0.4, k.material('#6f583c'));
  // pigeon crate
  const crate = new T.Group(); crate.position.set(D.x - 2.4, y, D.z); group.add(crate);
  for (let i = 0; i < 4; i++) k.box(crate, 0, 0.5 + i * 0.75, 0, 3.6, 0.6, 2.8, k.material(i % 2 ? '#9a7b52' : '#8a6f4c'));
  // the electronics unit that replaced the birds
  k.box(group, D.x + 3.4, y + 1.5, D.z, 3.2, 2.6, 2.4, k.material('#3d4750'));
  k.mesh(group, new T.CylinderGeometry(0.08, 0.08, 5, 6), k.material('#b9b4a4'), D.x + 4.4, y + 5.2, D.z);
  const dial = k.mesh(group, new T.CircleGeometry(0.4, 16), own('#7ee0a8', {emissive: new T.Color('#7ee0a8'), emissiveIntensity: 0.7}), D.x + 3.4, y + 1.8, D.z + 1.25);
  // red cancellation cross over the crate (no words — a stamp mark)
  const x1 = k.box(group, D.x - 2.4, y + 2.1, D.z + 1.5, 4.6, 0.55, 0.3, k.material('#c8402f'));
  const x2 = k.box(group, D.x - 2.4, y + 2.1, D.z + 1.52, 4.6, 0.55, 0.3, k.material('#c8402f'));
  x1.rotation.z = 0.7; x2.rotation.z = -0.7;
  x1.visible = x2.visible = false;
  return {
    group,
    update(state) {
      const u = ramp(96.2, 98.6, state.t);
      x1.visible = x2.visible = u > 0.01;
      x1.scale.setScalar(Math.max(0.01, u));
      x2.scale.setScalar(Math.max(0.01, u));
    },
  };
}

/* ----------------------------------------------------- parking-lot ending */

export function buildLot(scene, k) {
  const group = new T.Group(); scene.add(group);
  const L = SETS.lot, y = heightAt(L.x, L.z);
  // stall stripes
  for (let i = -3; i <= 3; i++) {
    k.box(group, L.x + i * 11, y + 0.3, L.z, 0.5, 0.06, L.d - 8, k.material('#e7e3d4'));
  }
  // cars
  const car = (x, z, rot, body) => {
    const cy = heightAt(x, z);
    const g = new T.Group(); g.position.set(x, cy + 0.4, z); g.rotation.y = rot; group.add(g);
    k.box(g, 0, 0.9, 0, 4.6, 1.3, 2.1, k.material(body));
    k.box(g, -0.3, 1.85, 0, 2.5, 0.9, 1.9, k.material('#2f3a42'));
    for (const [wx, wz] of [[-1.5, 1.05], [-1.5, -1.05], [1.5, 1.05], [1.5, -1.05]]) {
      const w = k.mesh(g, new T.CylinderGeometry(0.5, 0.5, 0.4, 10), k.material('#1d2126'), wx, 0.3, wz);
      w.rotation.x = Math.PI / 2;
    }
  };
  car(L.x - 16, L.z - 14, 0.1, '#a8443a');
  car(L.x + 12, L.z + 12, Math.PI + 0.15, '#3f5f86');
  car(L.x + 26, L.z - 16, 0.05, '#d9d3c2');
  // light pole
  const px = L.x - 32, pz = L.z - 26, py = heightAt(px, pz);
  k.mesh(group, new T.CylinderGeometry(0.3, 0.4, 14, 8), k.material('#8f949b'), px, py + 7, pz);
  const lamp = k.box(group, px + 1.4, py + 14, pz, 2.6, 0.7, 1.4, own('#dfe3e6', {emissive: new T.Color('#ffe9b0')}));
  // hero pigeon + seeds
  const hero = makePigeon(k, 1.5);
  hero.group.position.set(SETS.pigeon.x, y + 0.3, SETS.pigeon.z);
  hero.group.rotation.y = -2.5;
  group.add(hero.group);
  const seeds = [];
  for (let i = 0; i < 22; i++) {
    const a = hash(i, 51) * Math.PI * 2, r = 0.5 + hash(i, 52) * 2.4;
    const sx = SETS.pigeon.x + Math.cos(a) * r, sz = SETS.pigeon.z + Math.sin(a) * r;
    const s = k.mesh(group, new T.SphereGeometry(0.09, 6, 5), k.material('#e8cf7a'), sx, heightAt(sx, sz) + 0.38, sz);
    seeds.push(s);
  }
  return {
    group,
    update(state) {
      const t = state.t;
      lamp.material.emissiveIntensity = 0.15 + 0.85 * (state.env?.dusk || 0);
      const pecking = t > 108;
      const u = ((t - 108) * 0.9) % 1;
      hero.head.rotation.x = pecking && (u < 0.3 || (u > 0.5 && u < 0.62)) ? 1.15 : 0;
      for (let i = 0; i < seeds.length; i++) {
        const twinkle = pecking && u > 0.3 && u < 0.45 && i % 7 === Math.floor(u * 20) % 7;
        seeds[i].scale.setScalar(twinkle ? 1.8 : 1);
      }
    },
  };
}

/* ------------------------------------------------------------- sky flock */

export function buildFlock(scene, k) {
  const group = new T.Group(); scene.add(group);
  const birds = [];
  for (let i = 0; i < 7; i++) {
    const p = makePigeon(k, 1.1 + hash(i, 61) * 0.5);
    group.add(p.group);
    birds.push({g: p.group, wings: p.wings, lane: i, phase: hash(i, 62) * Math.PI * 2});
  }
  return {
    group,
    update(state) {
      const t = state.t;
      const on = t < 28.4;
      group.visible = on;
      if (!on) return;
      for (const b of birds) {
        const a = t * 0.22 + b.phase + b.lane * 0.5;
        const r = 130 + b.lane * 16;
        const x = -240 + Math.cos(a) * r;
        const z = 160 + Math.sin(a) * r * 0.7;
        const y = 52 + b.lane * 4 + Math.sin(t * 1.4 + b.phase) * 4;
        b.g.position.set(x, y, z);
        b.g.rotation.y = -a;
        const flap = Math.sin(t * 9 + b.phase) * 0.5;
        b.wings[0].rotation.z = -0.18 - flap;
        b.wings[1].rotation.z = 0.18 + flap;
      }
    },
  };
}
