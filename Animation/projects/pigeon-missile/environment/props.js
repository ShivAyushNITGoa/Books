import * as T from '../../../engine/vendor/three.module.js';
import {hash, ramp} from '../direction/math.js';
import {heightAt, SETS} from './geography.js';
import {surface} from './surfaces.js';
import {canvasTexture} from '../assets/drawing.js';
import {missilePath1, demoPath} from '../direction/choreography.js';

const clamp01 = v => Math.max(0, Math.min(1, v));
/** Fresh material instance — k.material() caches shared instances that must not be mutated. */
const own = (color, opts = {}) => new T.MeshPhongMaterial({color, shininess: 14, specular: '#778d88', ...opts});

/* ---------------------------------------------------------------- helpers */

export function conformRect(x, z, w, d, seg = 24, lift = 0.2) {
  const g = new T.PlaneGeometry(w, d, seg, Math.max(4, Math.round(seg * d / w)));
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const wx = x + p.getX(i), wz = z + p.getZ(i);
    p.setXYZ(i, wx, heightAt(wx, wz) + lift, wz);
  }
  g.computeVertexNormals();
  return g;
}

export function conformDisc(x, z, r, lift = 0.22) {
  const g = new T.CircleGeometry(r, 40);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const wx = x + p.getX(i), wz = z + p.getZ(i);
    p.setXYZ(i, wx, heightAt(wx, wz) + lift, wz);
  }
  g.computeVertexNormals();
  return g;
}

/** Grey city pigeon; returns {group, head} so callers can animate the peck. */
export function makePigeon(k, scale = 1) {
  const g = new T.Group(); g.name = 'pigeon';
  const body = k.ball(g, 0, 1.05, 0, .62, .65, .95, k.material('#828b9a'));
  k.ball(g, 0, 1.47, -.4, .38, .55, .4, k.material('#547f7a'));
  k.ball(g, 0, 1.67, -.5, .33, .22, .34, k.material('#726c8d'));
  const head = new T.Group(); head.position.set(0, 1.82, -.62); g.add(head);
  k.mesh(head, new T.SphereGeometry(.34, 20, 14), k.material('#767f8e'));
  const beak = k.mesh(head, new T.ConeGeometry(.09, .4, 10), k.material('#b8aa8d'), 0, -.04, -.36);
  beak.rotation.x = -Math.PI / 2;
  k.ball(head,0,.03,-.32,.1,.06,.13,k.material('#d7d7c7'));
  for (const sx of [-1,1]) {
    k.ball(head,sx*.25,.07,-.15,.08,.08,.05,k.material('#cb8b39'));
    k.ball(head,sx*.284,.07,-.17,.033,.043,.033,k.material('#111a20'));
  }
  const tail=k.box(g,0,.98,1.02,.52,.13,.9,k.material('#536070'));tail.rotation.x=.28;
  const wings=[];
  for(const sx of [-1,1]) {
    const wing=new T.Group();wing.position.set(sx*.48,1.18,.07);g.add(wing);
    const feather=k.ball(wing,0,0,.06,.18,.45,.77,k.material('#9ba4ae'));
    feather.rotation.x=-.22;
    for(const z of [.15,.42])k.box(wing,sx*.13,0,z,.07,.57,.12,k.material('#3e4b5d'));
    wing.rotation.z=sx*.18;wings.push(wing);
    k.rod(g,[sx*.2,.6,.05],[sx*.2,.13,-.06],.045,k.material('#b86858'));
    for(let toe=-1;toe<=1;toe++)k.rod(g,[sx*.2,.12,-.06],[sx*.2+toe*.1,.1,-.34],.025,k.material('#c87861'));
  }
  g.scale.setScalar(scale);
  return {group:g, head, wings};
}

/** V-1-shaped pilotless missile with a glowing glass nose (a pigeon inside). */
function makeMissile(k) {
  const g = new T.Group(); g.name = 'missile';
  const body = k.mesh(g, new T.CapsuleGeometry(1.9, 15, 8, 20), k.material('#5e6a55'), 1, 0, 0);
  body.rotation.z = Math.PI / 2;
  const dome = k.mesh(g, new T.SphereGeometry(2.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), own('#bfe3dd', {transparent: true, opacity: 0.38, depthWrite: false}), -8.2, 0, 0);
  dome.rotation.z = Math.PI / 2;
  const glow = k.mesh(g, new T.SphereGeometry(1.1, 10, 8), own('#ffd97a', {emissive: new T.Color('#ffd97a'), transparent: true, opacity: .12, depthWrite: false}), -9.2, 0, 0);
  const bird = makePigeon(k, 0.9); bird.group.position.set(-9.5, -1.0, 0); bird.group.rotation.y = Math.PI / 2;
  g.add(bird.group);
  for (const x of [-6, 3.5, 7]) {
    const band=k.mesh(g,new T.TorusGeometry(1.92,.045,6,32),k.material('#a3ab98'),x,0,0);
    band.rotation.y=Math.PI/2;
  }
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
  const strip = new T.Mesh(conformRect(R.x, R.z, R.length, R.width, 40, 0.25), surface('asphalt', 36, 3));
  strip.receiveShadow = true;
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
      const shell = k.mesh(group, new T.CylinderGeometry(h.d / 2, h.d / 2, h.w, 24, 1, false, 0, Math.PI), k.material('#6d7765'), h.x, y, h.z);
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
  for (const [index, [r, color]] of rings.entries()) {
    const disc = new T.Mesh(conformDisc(R.x, R.z, r, 0.3 + index * .025), k.material(color));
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
  const porchFloor=new T.Mesh(conformRect(L.x,L.z+12,56,14,30,.24),surface('timber',4,1));
  porchFloor.receiveShadow=true;group.add(porchFloor);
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
    cage.name = 'training-cage';
    // Real open wire construction, not opaque six-metre side panels.
    for(const x of [-3.4,3.4])for(const z of [-2.4,2.4])
      k.rod(cage,[x,.3,z],[x,6,z],.085,k.material('#a5afb0'));
    for(const yy of [.4,3,6]) {
      for(const x of [-3.4,3.4])k.rod(cage,[x,yy,-2.4],[x,yy,2.4],.055,k.material('#a5afb0'));
      for(const z of [-2.4,2.4])k.rod(cage,[-3.4,yy,z],[3.4,yy,z],.055,k.material('#a5afb0'));
    }
    for(let x=-2.8;x<3.3;x+=.7)for(const z of [-2.4,2.4])
      k.rod(cage,[x,.4,z],[x,6,z],.018,k.material('#7d8b8c'));
    k.box(cage,0,.25,0,7.2,.3,5.2,k.material('#68756a'));
    k.box(cage,0,6.1,0,7.2,.18,5.2,k.material('#8b9296'));
    // target card at the back of the cage
    k.box(cage, 0, 3.4, -2.2, 3.6, 3.6, 0.2, k.material('#efe8d6'));
    k.mesh(cage, new T.CircleGeometry(1.2, 24), k.material('#c8503c'), 0, 3.4, -2.05);
    k.mesh(cage, new T.CircleGeometry(0.45, 18), k.material('#22262a'), 0, 3.4, -2.0);
    // perch + pigeon + seed bowl
    k.box(cage, 0, 1.1, 0.6, 5, 0.25, 0.3, k.material('#8a6f4c'));
    const p = makePigeon(k, 1.15);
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
  const apron=new T.Mesh(conformRect(H.x,H.z-5,65,60,32,.24),surface('concrete',3,3));
  apron.receiveShadow=true;group.add(apron);
  // Walls: back (south), sides; north face open for the cutaway view
  k.box(group, H.x, y + 5, H.z + H.d / 2, H.w, 10, 1.4, k.material('#87907a'));
  k.box(group, H.x - H.w / 2, y + 5, H.z, 1.4, 10, H.d, k.material('#7d8671'));
  k.box(group, H.x + H.w / 2, y + 5, H.z, 1.4, 10, H.d, k.material('#7d8671'));
  const roof = k.mesh(group, new T.CylinderGeometry(H.d / 2 + 1, H.d / 2 + 1, H.w, 28, 1, false, 0, Math.PI), k.material('#69735f'), H.x, y + 10, H.z);
  roof.rotation.z = Math.PI / 2; roof.material.side = T.DoubleSide;
  // Nose-cone cutaway exhibit (BackSide shell = looks sliced from the north)
  const C = SETS.cone, cy = y + C.y;
  const shellMat = own('#98a19a', {side: T.BackSide});
  const shell = k.mesh(group, new T.ConeGeometry(5.6, 27, 32, 1, true), shellMat, C.x, cy, C.z);
  shell.rotation.z = Math.PI / 2; // tip west
  // interior floor rail
  k.box(group, C.x + 1, cy - 4.4, C.z, 24, 0.5, 6.5, k.material('#5f6a63'));
  // target screen near the tip, glowing
  // The screen faces NORTH toward the camera rail so the cutaway chapter sees
  // its glowing face the whole way through.
  const screen = k.mesh(group, new T.PlaneGeometry(5.4, 4.2), own('#2f8f85', {emissive: new T.Color('#2fd8c0')}), C.x - 8.2, cy + 0.4, C.z);
  screen.name = 'guidance-screen';
  screen.rotation.y = Math.PI;
  const frame = k.box(group, C.x - 8.2, cy + 0.4, C.z + .3, 6.4, 5.2, 0.4, k.material('#455049'));
  // White target reticle sits just in front of the luminous screen.
  const reticle=k.mesh(group,new T.TorusGeometry(.95,.035,6,40),own('#d9f6e9',{emissive:new T.Color('#b6e8cf')}),C.x-8.2,cy+.4,C.z-.025);
  for(const [dx,dy,w,h] of [[0,0,2.8,.04],[0,0,.04,2.8]])
    k.box(group,C.x-8.2+dx,cy+.4+dy,C.z-.03,w,h,.015,k.material('#d6e6cf'));
  // three pigeon compartments
  const birds = [];
  for (let i = 0; i < 3; i++) {
    const bx = C.x - 3.5 + i * 5.6;
    k.box(group, bx, cy - 3.9, C.z, 4.6, 0.4, 5.4, k.material('#6a756d'));
    const p = makePigeon(k, 1.25);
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
  // Layered, deterministic vapour wake: expands and fades with age. This
  // follows the actual flight trajectory rather than hovering at the launch pad.
  const wake=[];
  for(let i=0;i<16;i++) {
    const p=k.mesh(group,new T.SphereGeometry(1,10,8),own('#dde2d8',{transparent:true,opacity:.1,depthWrite:false}),0,-100,0);
    p.castShadow=false;p.receiveShadow=false;wake.push(p);
  }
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
      wake.forEach((p,i)=>{
        const active=hookFlying||(t>82.2&&t<94.6);p.visible=active;
        if(!active)return;
        const lag=.18+i*.12,at=t-lag;
        const position=hookFlying?missilePath1(at):demoPath(at);
        p.position.set(position[0]+9,position[1]-.3+Math.sin(i*2.4)*i*.09,position[2]+Math.cos(i*1.7)*i*.08);
        p.scale.set(1+i*.15,.65+i*.11,.65+i*.11);
        p.material.opacity=.22*(1-i/16);p.visible=at>(hookFlying?0:81.6);
      });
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
  const group = new T.Group(); group.name='cancellation-office';scene.add(group);
  const D = SETS.cancelDesk, y = heightAt(D.x, D.z);
  const wood=surface('timber',1,1),steel=k.material('#596a64'),dark=k.material('#283633');
  const brass=k.material('#bc9b5f'),paper=k.material('#e5dbc1');
  k.box(group,D.x,y+1.45,D.z,11,.4,5.4,wood);
  for(const ox of [-4.6,4.6])for(const oz of [-2.1,2.1]){
    k.box(group,D.x+ox,y+.7,D.z+oz,.4,1.4,.4,dark);
    k.box(group,D.x+ox,y+.2,D.z+oz,.7,.25,.7,steel);
  }
  k.rod(group,[D.x-4.5,y+.6,D.z],[D.x+4.5,y+.6,D.z],.1,dark);
  // A readable, camera-facing analog guidance cabinet: chassis, dial glass,
  // engraved scales, knobs, ventilation, handles, tubes and physical wiring.
  const unit=new T.Group();unit.name='electronic-guidance-unit';
  unit.position.set(D.x+2.8,y+1.66,D.z);group.add(unit);
  k.box(unit,0,1.4,0,3.8,2.8,2.8,steel);
  k.box(unit,0,1.4,-1.43,3.5,2.5,.12,k.material('#78867b'));
  const needles=[];
  for(const x of [-.82,.82]){
    const bezel=k.mesh(unit,new T.TorusGeometry(.56,.065,8,40),brass,x,1.85,-1.54);
    const face=k.mesh(unit,new T.CircleGeometry(.49,40),paper,x,1.85,-1.56);face.rotation.y=Math.PI;
    for(let i=0;i<13;i++){
      const angle=-Math.PI*.8+i*Math.PI*1.6/12;
      k.rod(unit,[x+Math.sin(angle)*.39,1.85+Math.cos(angle)*.39,-1.58],
        [x+Math.sin(angle)*.46,1.85+Math.cos(angle)*.46,-1.58],.012,dark);
    }
    const needle=new T.Group();needle.position.set(x,1.85,-1.6);unit.add(needle);
    k.rod(needle,[0,0,0],[0,.39,0],.015,k.material('#a74d36'));needles.push(needle);
    k.ball(unit,x,1.85,-1.63,.055,.055,.025,dark);
  }
  for(let i=0;i<5;i++){
    const knob=k.mesh(unit,new T.CylinderGeometry(.17,.17,.23,20),dark,-1.3+i*.65,.55,-1.65);knob.rotation.x=Math.PI/2;
    k.box(unit,-1.3+i*.65,.65,-1.79,.025,.09,.015,paper);
  }
  for(const x of [-1.65,1.65]){
    k.rod(unit,[x,.7,-1.6],[x,2.2,-1.6],.055,brass);
    for(const yy of [.25,2.55])k.ball(unit,x,yy,-1.53,.04,.04,.025,brass);
  }
  // Side vents and valve covers avoid the former featureless rectangular box.
  for(let i=0;i<8;i++)k.box(unit,1.93,.55+i*.23,.1,.035,.075,1.8,dark);
  const valveMat=own('#b9b49b',{transparent:true,opacity:.42,depthWrite:false});
  const warm=own('#efb363',{emissive:new T.Color('#dd8d3f'),emissiveIntensity:.5});
  for(let i=0;i<3;i++){
    k.mesh(unit,new T.CylinderGeometry(.28,.28,.18,20),dark,-1+i*.85,2.94,.5);
    k.mesh(unit,new T.CapsuleGeometry(.23,.65,8,16),valveMat,-1+i*.85,3.4,.5);
    k.mesh(unit,new T.CylinderGeometry(.075,.075,.58,10),warm,-1+i*.85,3.35,.5);
  }
  // The awning's practical task light illuminates the instrument face, not
  // the back of the cabinet. Keep it local so neighbouring chapters are stable.
  const task=new T.SpotLight('#ffe6bd',150,32,Math.PI/3,.8,2);
  task.position.set(D.x+3,y+9,D.z-7);task.target.position.set(D.x+2.8,y+3.1,D.z);
  group.add(task,task.target);
  k.rod(group,[D.x+3,y+8,D.z-5],[D.x+3,y+9,D.z-7],.07,dark);
  k.mesh(group,new T.ConeGeometry(.65,.6,24,1,true),steel,D.x+3,y+9,D.z-7);
  k.ball(group,D.x+3,y+8.8,D.z-7,.23,.12,.23,warm);
  const indicator=k.mesh(unit,new T.CircleGeometry(.11,20),own('#85d2a0',{emissive:new T.Color('#7ebf8d'),emissiveIntensity:.8}),1.25,2.45,-1.55);
  indicator.rotation.y=Math.PI;
  k.rod(unit,[1.2,2.8,1],[1.2,6.3,1],.045,brass);
  for(let i=0;i<2;i++){
    const cable=new T.CatmullRomCurve3([new T.Vector3(1.9,.6,.6+i*.3),new T.Vector3(3,.3,1+i*.3),new T.Vector3(3,-1,1.4+i*.3),new T.Vector3(1,-1.3,2)]);
    k.mesh(unit,new T.TubeGeometry(cable,24,.045,6,false),dark);
  }
  // Open pigeon carrier sits ON the desk. The front faces the north camera,
  // rather than putting the stamp and instrument dial on the hidden back.
  const crate=new T.Group();crate.name='cancel-pigeon-crate';
  crate.position.set(D.x-2.9,y+1.66,D.z);group.add(crate);
  k.box(crate,0,.12,0,3.6,.24,2.8,wood);
  for(const x of [-1.7,1.7])for(const z of [-1.3,1.3])k.box(crate,x,1.5,z,.18,3,.18,wood);
  for(const yy of [.65,1.55,2.5]){
    for(const x of [-1.7,1.7])k.box(crate,x,yy,0,.14,.22,2.8,wood);
    k.box(crate,0,yy,1.3,3.6,.22,.15,wood);
  }
  for(let x=-1.5;x<=1.5;x+=.5)k.box(crate,x,3,0,.32,.18,2.8,wood);
  for(const x of [-1.2,-.6,0,.6,1.2])k.rod(crate,[x,.3,-1.3],[x,2.9,-1.3],.025,steel);
  const bird=makePigeon(k,.85);bird.group.position.set(.3,.26,0);bird.group.rotation.y=-.25;crate.add(bird.group);
  const stamp=new T.Group();stamp.name='cancellation-stamp';stamp.position.set(0,1.5,-1.4);crate.add(stamp);
  for(const angle of [-.65,.65])k.box(stamp,0,0,0,3.3,.32,.08,k.material('#c84f3a')).rotation.z=angle;
  // A small plotted circuit sheet gives the working desk a narrative purpose.
  const diagram=canvasTexture(1024,768,c=>{
    c.fillStyle='#ded6b8';c.fillRect(0,0,1024,768);c.strokeStyle='#697b70';c.lineWidth=3;
    for(let x=90;x<950;x+=170){c.strokeRect(x,190,90,110);c.beginPath();c.moveTo(x+90,245);c.lineTo(x+170,245);c.stroke();}
    c.strokeStyle='#8c9c8f';c.lineWidth=1;for(let x=40;x<1024;x+=40){c.beginPath();c.moveTo(x,390);c.lineTo(x,720);c.stroke();}
    c.strokeStyle='#537362';c.lineWidth=4;c.beginPath();for(let x=50;x<980;x++){const y=540+Math.sin(x*.035)*70*Math.exp(-x/450);if(x===50)c.moveTo(x,y);else c.lineTo(x,y);}c.stroke();
  });
  const sheet=k.mesh(group,new T.PlaneGeometry(2.3,1.7),new T.MeshPhongMaterial({map:diagram,side:T.DoubleSide}),D.x-.1,y+1.67,D.z-1.3);sheet.rotation.x=-Math.PI/2;
  return {
    group,
    update(state) {
      const t=state.t;
      needles.forEach((n,i)=>{n.rotation.z=-.45+i*.5+Math.sin(t*.8+i)*.08;});
      const u=ramp(98.45,99.15,t);stamp.visible=u>.001;stamp.scale.setScalar(Math.max(.001,u));
      bird.head.rotation.x=.12+Math.sin(t*1.7)*.08;
      warm.emissiveIntensity=.5+.15*Math.sin(t*.65);
    },
  };
}

/* ----------------------------------------------------- parking-lot ending */

export function buildLot(scene, k) {
  const group = new T.Group(); scene.add(group);
  const L = SETS.lot, y = heightAt(L.x, L.z);
  const asphalt=new T.Mesh(conformRect(L.x,L.z,L.w+10,L.d+6,40,.25),surface('asphalt',8,6));
  asphalt.receiveShadow=true;group.add(asphalt);
  // stall stripes
  for (let i = -3; i <= 3; i++) {
    group.add(new T.Mesh(conformRect(L.x+i*11,L.z,.5,L.d-8,2,.34),k.material('#e7e3d4')));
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
  for (const [ox, oz, size] of [[-7, 4, .9], [8, -5, 1], [-12, -7, .8], [5, 9, .85]]) {
    const p = makePigeon(k, size);
    p.group.position.set(L.x + ox, heightAt(L.x + ox, L.z + oz) + .3, L.z + oz);
    p.group.rotation.y = ox * .3; group.add(p.group);
  }
  // hero pigeon + seeds
  const hero = makePigeon(k, 1.8);
  hero.group.name = 'hero-pigeon';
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
  for (let i = 0; i < 14; i++) {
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
