// The modern city south of the highway — the same map, eighty years later.
// It rises out of the fields in a time-lapse as the camera crosses the
// highway at dusk (per-building grow attribute in the vertex shader), then
// stays: street grid, towers and apartment blocks with lit windows,
// streetlights, street trees, traffic, the supermarket and its parking lot
// with parked cars, light poles, a planted island with the pay station, a
// museum poster for Project Pigeon, a bench, a kid with seeds — and the hero
// pigeon plus its flock.
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';
import {ZONES} from './layout.js';
import {signPlane, table} from './build.js';
import {car} from './vehicles.js';
import {pigeon, peckWave, aimPoint} from './pigeon.js';
import {person, handWorld} from './people.js';
import {facade, lotMarkings, poster, sign, asphalt} from './textures.js';
import {ramp, clamp, hash} from '../direction/math.js';

export const CITY_TIME = {show: 100.15, grow0: 100.25, grow1: 101.7};
const XS = [-720, -480, -230, -60, 130, 290], ZS = [445, 640, 840, 1040];

/** Merge boxes (with metre-scaled UVs and plain roofs) into one geometry carrying a grow delay. */
function mergedBlocks(list) {
  const pos = [], nor = [], uv = [], rise = [], idx = []; let base = 0;
  for (const {x, z, w, d, h, delay} of list) {
    const g = new T.BoxGeometry(w, h, d); g.translate(x, h / 2, z);
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); rise.push(delay);
      const face = Math.floor(i / 4);
      if (face === 2 || face === 3) uv.push(0.02, 0.995);
      else { const span = face < 2 ? d : w; uv.push(U.getX(i) * span / 16, U.getY(i) * h / 40); }
    }
    for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + base);
    base += P.count; g.dispose();
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aRise', new T.Float32BufferAttribute(rise, 1)); g.setIndex(idx);
  g.computeBoundingSphere(); return g;
}
function growMaterial(map, grow) {
  map.wrapS = map.wrapT = T.RepeatWrapping;
  const m = new T.MeshStandardMaterial({map, roughness: .6, metalness: .1, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0});
  m.onBeforeCompile = s => {
    s.uniforms.uGrow = grow;
    s.vertexShader = 'attribute float aRise;\nuniform float uGrow;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y *= clamp((uGrow - aRise) * 2.5, 0.002, 1.0);');
  };
  return m;
}

export function buildCity(scene) {
  const group = new T.Group(); group.name = 'modern-city'; scene.add(group);
  const C = ZONES.city, LOT = ZONES.lot, grow = {value: 0};
  // Streets.
  const asp = asphalt(); asp.wrapS = asp.wrapT = T.RepeatWrapping;
  const road = new T.MeshStandardMaterial({map: asp, roughness: .9}), walk = mat(0xbdb6a8, .9), line = mat(0xe9e4d6, .7);
  const strip = (x, z, w, d, m, y) => { const o = mesh(group, new T.PlaneGeometry(w, d), m, [x, y, z]); o.rotation.x = -Math.PI / 2; o.receiveShadow = true; return o; };
  for (const z of ZS) { strip((C.x0 + C.x1) / 2, z, C.x1 - C.x0 + 40, 26, walk, 0.04); strip((C.x0 + C.x1) / 2, z, C.x1 - C.x0 + 40, 16, road, 0.08); for (let x = C.x0; x < C.x1; x += 14) strip(x, z, 6, 0.3, line, 0.11); }
  for (const x of XS) { strip(x, (C.z0 + C.z1) / 2 - 10, 26, C.z1 - C.z0 - 10, walk, 0.05); strip(x, (C.z0 + C.z1) / 2 - 10, 16, C.z1 - C.z0 - 10, road, 0.09); }
  strip(-20, 412, 16, 70, road, 0.07);
  // Buildings per block (lot block keeps the supermarket + lot).
  const lists = [[], [], [], [], []];
  for (let bx = 0; bx < XS.length - 1; bx++) for (let bz = 0; bz < ZS.length - 1; bz++) {
    const xa = XS[bx] + 16, xb = XS[bx + 1] - 16, za = ZS[bz] + 16, zb = ZS[bz + 1] - 16;
    const isLot = XS[bx] === -230 && ZS[bz] === 445;
    for (let x = xa; x < xb - 8; x += 0) {
      const w = Math.min(xb - x, 22 + hash(x, bz) * 30);
      for (let z = za; z < zb - 8; z += 0) {
        const d = Math.min(zb - z, 20 + hash(z, bx) * 26);
        const cx = x + w / 2, cz = z + d / 2;
        if (!(isLot || (cx > LOT.x - 70 && cx < LOT.x + 70 && cz < 640))) {
          const center = Math.hypot(cx + 300, cz - 860), tall = Math.max(0, 1 - center / 520);
          const h = 9 + hash(cx, cz) * 22 + tall * tall * (40 + hash(cz, cx) * 70);
          const delay = Math.hypot(cx - LOT.x, cz - LOT.z) / 900;
          lists[Math.floor(hash(cx * 3, cz) * 5)].push({x: cx, z: cz, w: w - 3, d: d - 3, h, delay});
        }
        z += d;
      }
      x += w;
    }
  }
  const buildings = lists.map((l, i) => { const o = mesh(group, mergedBlocks(l), growMaterial(facade(i), grow)); o.castShadow = o.receiveShadow = true; o.userData.keepShadow = true; return o; });
  const nBuildings = lists.reduce((s, l) => s + l.length, 0);
  // Supermarket south of the lot: glass front, canopy, lit sign.
  const mk = new T.Group(); group.add(mk);
  const MZ = LOT.z + LOT.d / 2 + 30;
  box(mk, mat(0xd9d2c4, .8), [LOT.x, 5, MZ], [96, 10, 34]);
  box(mk, mat(0x2a3a48, .1, .5), [LOT.x, 2.6, MZ - 17.05], [70, 4.6, 0.1]);
  box(mk, mat(0xc0392b, .6), [LOT.x, 5.6, MZ - 18.5], [80, 0.6, 3.2]);
  for (let i = -4; i <= 4; i++) rod(mk, mat(0xd9d2c4), [LOT.x + i * 9, 0, MZ - 19.8], [LOT.x + i * 9, 5.4, MZ - 19.8], 0.15);
  batch(mk);
  const mSign = signPlane(group, 'FRESH MARKET', [LOT.x, 8, MZ - 17.1], [26, 3.2], 0, {w: 1024, h: 128, bg: '#c0392b', ink: '#fff6dc', font: 'bold 96px Caption, Arial Black, sans-serif'});
  mSign.material.emissive = new T.Color(0xffffff); mSign.material.emissiveMap = mSign.material.map; mSign.material.emissiveIntensity = 0.0;
  // Parking lot.
  const lot = mesh(group, new T.PlaneGeometry(LOT.w, LOT.d), new T.MeshStandardMaterial({map: lotMarkings(LOT.w, LOT.d), roughness: .85}), [LOT.x, 0.12, LOT.z]);
  lot.rotation.x = -Math.PI / 2; lot.receiveShadow = true; lot.name = 'parking-lot';
  const curb = mat(0xcfc8b8, .85);
  box(group, curb, [LOT.x, 0.1, LOT.z - LOT.d / 2], [LOT.w, 0.2, 0.4]); box(group, curb, [LOT.x, 0.1, LOT.z + LOT.d / 2], [LOT.w, 0.2, 0.4]);
  box(group, curb, [LOT.x - LOT.w / 2, 0.1, LOT.z], [0.4, 0.2, LOT.d]); box(group, curb, [LOT.x + LOT.w / 2, 0.1, LOT.z], [0.4, 0.2, LOT.d]);
  // Central island: planter, poster stand, pay station, bench.
  const IZ = LOT.z + 0.8, island = new T.Group(); group.add(island);
  box(island, curb, [LOT.x, 0.08, IZ], [14, 0.16, 3.6]);
  box(island, mat(0x7f9a55, .95), [LOT.x - 5, 0.17, IZ], [3.4, 0.04, 3.0]);
  rod(island, mat(0x6b4f36, .9), [LOT.x - 5.3, 0.17, IZ], [LOT.x - 5.3, 2.6, IZ], 0.14);
  ball(island, mat(0x4f7a3c, .85), [LOT.x - 5.3, 3.6, IZ], [1.7, 1.5, 1.7]); ball(island, mat(0x5f8a44, .85), [LOT.x - 4.8, 4.4, IZ + 0.4], [1.2, 1.0, 1.2]);
  // Poster stand.
  box(island, mat(0x2a2e33, .5, .5), [LOT.x - 3.2, 1.2, IZ + 0.1], [1.5, 2.1, 0.2]);
  rod(island, mat(0x2a2e33), [LOT.x - 3.2, 0.16, IZ + 0.1], [LOT.x - 3.2, 0.3, IZ + 0.1], 0.2);
  // Pay station.
  box(island, mat(0x3a5a7a, .4, .5), [LOT.x + 2.5, 0.85, IZ - 0.1], [0.8, 1.4, 0.55]);
  box(island, mat(0x2a2e33, .4, .5), [LOT.x + 2.5, 1.62, IZ - 0.08], [0.9, 0.14, 0.62]);
  box(island, mat(0x9aa4a8, .3, .7), [LOT.x + 2.5, 1.0, IZ + 0.29], [0.66, 0.06, 0.22]);
  // Bench.
  box(island, mat(0x8a6a44, .8), [LOT.x + 5.0, 0.6, IZ + 0.2], [1.8, 0.06, 0.5]);
  box(island, mat(0x8a6a44, .8), [LOT.x + 5.0, 0.9, IZ - 0.05], [1.8, 0.4, 0.05]);
  for (const s of [-0.8, 0.8]) box(island, mat(0x2a2e33, .5, .5), [LOT.x + 5.0 + s, 0.38, IZ + 0.1], [0.06, 0.45, 0.5]);
  batch(island);
  const post = mesh(group, new T.PlaneGeometry(1.3, 1.9), new T.MeshStandardMaterial({map: poster(), roughness: .6, emissive: 0xffffff, emissiveMap: poster(), emissiveIntensity: 0.25}), [LOT.x - 3.2, 1.2, IZ + 0.21]);
  post.name = 'museum-poster';
  const payScreen = mesh(group, new T.PlaneGeometry(0.5, 0.36), new T.MeshBasicMaterial({map: sign('PAY HERE', {w: 256, h: 180, bg: '#1d4a6a', ink: '#ffffff', font: 'bold 50px Caption, Arial Black, sans-serif', lines: ['PAY', 'HERE ◎']}), toneMapped: false}), [LOT.x + 2.5, 1.32, IZ + 0.185]);
  payScreen.name = 'pay-screen';
  const payFlash = mesh(group, new T.RingGeometry(0.03, 0.05, 20), new T.MeshBasicMaterial({color: 0xffe08a, toneMapped: false}), [LOT.x + 2.635, 1.22, IZ + 0.19]);  // on the ◎ pay button
  const payAim = new T.Vector3();
  // Parked cars.
  const cars = [];
  const bay = LOT.w / 13;
  for (let i = 0; i < 13; i++) {
    const x = LOT.x - LOT.w / 2 + bay * (i + 0.5);
    if (hash(i, 61) > 0.25) cars.push(car(group, {x, z: LOT.z - LOT.d / 2 + 5.2, yaw: 0, color: i, kind: i % 3}));
    if (hash(i, 62) > 0.35 && Math.abs(x - LOT.x) > 4) cars.push(car(group, {x, z: LOT.z + LOT.d / 2 - 5.2, yaw: Math.PI, color: i + 3, kind: (i + 1) % 3}));
  }
  const mover = car(group, {x: LOT.x + 30, z: LOT.z - 9, yaw: -Math.PI / 2, color: 1, kind: 1});
  const heads = [-0.6, 0.6].map(s => mesh(mover.root, new T.SphereGeometry(0.16, 10, 8), new T.MeshBasicMaterial({color: 0xfff6dc, toneMapped: false}), [s, 0.75, mover.length / 2 + 0.05]));
  // Light poles in the lot and along the streets (instanced).
  const poles = [];
  for (const [dx, dz] of [[-28, -14], [0, -14], [28, -14], [-28, 15], [28, 15]]) poles.push([LOT.x + dx, LOT.z + dz, 9]);
  for (const z of ZS) for (let x = C.x0; x < C.x1; x += 34) { poles.push([x, z - 10, 7]); poles.push([x + 17, z + 10, 7]); }
  for (const x of XS) for (let z = C.z0; z < C.z1; z += 34) poles.push([x + 10, z, 7]);
  const poleGeo = new T.CylinderGeometry(0.1, 0.13, 1, 8); poleGeo.translate(0, 0.5, 0);
  const headGeo = new T.BoxGeometry(0.9, 0.18, 0.4);
  const poleIM = new T.InstancedMesh(poleGeo, mat(0x4a5258, .5, .6), poles.length);
  const headIM = new T.InstancedMesh(headGeo, new T.MeshBasicMaterial({color: 0x6a6a60, toneMapped: false}), poles.length);
  const m4 = new T.Matrix4();
  poles.forEach(([x, z, h], i) => { poleIM.setMatrixAt(i, m4.compose(new T.Vector3(x, 0, z), new T.Quaternion(), new T.Vector3(1, h, 1))); headIM.setMatrixAt(i, m4.makeTranslation(x, h + 0.05, z)); });
  group.add(poleIM, headIM);
  // Street trees (instanced).
  const st = [];
  for (const z of ZS) for (let x = C.x0 + 8; x < C.x1; x += 22) if (!(x > LOT.x - 45 && x < LOT.x + 45 && z === 445)) { st.push([x, z - 11.5]); st.push([x + 11, z + 11.5]); }
  const tTrunk = new T.CylinderGeometry(0.15, 0.2, 2.6, 6); tTrunk.translate(0, 1.3, 0);
  const tCrown = new T.IcosahedronGeometry(1.8, 1); tCrown.translate(0, 3.6, 0);
  const trIM = new T.InstancedMesh(tTrunk, mat(0x6b4f36, .9), st.length), crIM = new T.InstancedMesh(tCrown, mat(0x5a8a44, .85), st.length);
  st.forEach(([x, z], i) => { const s = 0.8 + hash(x, z) * 0.5; m4.compose(new T.Vector3(x, 0, z), new T.Quaternion(), new T.Vector3(s, s, s)); trIM.setMatrixAt(i, m4); crIM.setMatrixAt(i, m4); });
  group.add(trIM, crIM);
  // Traffic on the highway and streets (modern era only).
  const traffic = Array.from({length: 16}, (_, i) => ({c: car(group, {color: i + 2, kind: i % 3}), lane: i, speed: 13 + hash(i, 5) * 6}));
  // Pigeons: hero + flock; seeds.
  const hero = pigeon(group, {scale: 1.15, name: 'hero-pigeon'});
  const flock = Array.from({length: 7}, (_, i) => { const p = pigeon(group, {scale: 1, palette: ['rock', 'dark', 'pale', 'checker'][i % 4], phase: i * 0.6, name: `lot-pigeon-${i}`}); return p; });
  const flockHome = flock.map((_, i) => [LOT.x - 1 + (hash(i, 31) - 0.5) * 12, LOT.z + 4 + hash(i, 32) * 6, hash(i, 33) * 6.28]);
  const seeds = Array.from({length: 30}, (_, i) => ball(group, mat(0xe0b55a, .7), [0, -10, 0], 0.025));
  const cast = [];
  const kid = person(group, 'lot-kid', 'kid', LOT.x + 5.9, IZ + 1.1, -1.9, t => ({arms: t > 111.9 && t < 112.6 ? [null, -1.6 + 1.2 * Math.sin(clamp((t - 111.9) / 0.7) * Math.PI), null, -0.2] : null, mouth: t > 112.3, look: t > 112.4 ? 0.3 : 0}), {y: 0.16});
  cast.push(kid);
  cast.push(person(group, 'lot-shopper', 'shopper', LOT.x - 20, LOT.z + 12, Math.PI / 2, t => ({walk: true, dx: ((t - 100) * 1.3) % 40, hidden: t < CITY_TIME.show}), {walks: true}));
  cast.push(person(group, 'lot-commuter', 'commuter', LOT.x + 14, LOT.z - 22, Math.PI, t => ({walk: true, dz: ((t - 100) * 1.2) % 30, hidden: t < CITY_TIME.show}), {walks: true}));
  cast.push(person(group, 'lot-shopper-2', 'assistant2', LOT.x - 30, LOT.z - 18, 0.3, t => ({hidden: t < CITY_TIME.show, look: Math.sin(t) * 0.4})));
  return {
    group, cast, hero,
    focus: {island: [LOT.x, 0.6, IZ], hero: [LOT.x - 0.5, 0.35, IZ + 1], poster: [LOT.x - 3.2, 1.3, IZ + 0.2], pay: [LOT.x + 2.5, 1.2, IZ + 0.3], lot: [LOT.x, 1, LOT.z]},
    stats: {cityBuildings: nBuildings, lotCars: cars.length + 1, streetlights: poles.length, streetTrees: st.length},
    update(t, dusk) {
      group.visible = t >= CITY_TIME.show;
      if (!group.visible) return;
      grow.value = 1.5 * clamp((t - CITY_TIME.grow0) / (CITY_TIME.grow1 - CITY_TIME.grow0));
      const lights = clamp(dusk * 1.4 - 0.4);
      for (const b of buildings) b.material.emissiveIntensity = 0.55 * lights;
      headIM.material.color.setRGB(0.4 + 0.6 * lights, 0.4 + 0.55 * lights, 0.35 + 0.4 * lights);
      mSign.material.emissiveIntensity = 0.7 * lights;
      // Traffic loops.
      traffic.forEach((v, i) => {
        const L = 1000, s = ((t - 100) * v.speed + i * 137) % L;
        if (i < 6) { v.c.root.position.set(C.x0 - 100 + (i % 2 ? L - s : s), 0, 380 + (i % 2 ? -5 : 5)); v.c.root.rotation.y = i % 2 ? -Math.PI / 2 : Math.PI / 2; }
        else { const z = ZS[1 + (i % 3)]; v.c.root.position.set(C.x0 + (i % 2 ? L - s : s), 0.08, z + (i % 2 ? -4 : 4)); v.c.root.rotation.y = i % 2 ? -Math.PI / 2 : Math.PI / 2; }
      });
      mover.root.position.x = LOT.x + 30 - clamp((t - 102.2) / 7) * 60;
      // Hero pigeon.
      const hopUp = clamp((t - 110.3) / 0.45), hopDown = clamp((t - 112.6) / 0.45);
      const A = [LOT.x - 0.6, 0.165, IZ + 1.0], B = [LOT.x + 2.6, 1.03, IZ + 0.365], Cc = [LOT.x + 1.1, 0.165, IZ + 1.25];
      let p = A, yaw = 0, o = {look: 0};
      if (t < 110.3) {
        const stroll = clamp((t - 101.4) / 2.2);
        p = [A[0] - 0.5 + stroll * 0.5, A[1], A[2]]; yaw = stroll < 1 ? Math.PI / 2 : 0;
        o = {walk: stroll > 0 && stroll < 1 ? 2.4 : 0, look: t > 105.9 && t < 109.8 ? -1.15 : t > 104.9 ? 0 : 0.4 * Math.sin(t * 1.3), tilt: t > 104.9 && t < 105.9 ? -0.25 : 0, peck: t > 102.6 && t < 104.6 ? peckWave(t, 1.4) * 0.8 : 0};
      } else if (t < 112.6) {
        const u = hopUp; p = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u + Math.sin(u * Math.PI) * 0.5, A[2] + (B[2] - A[2]) * u];
        yaw = Math.PI * (u > 0.5 ? 1 : u * 2) ; o = {flap: u < 1 ? 0.8 : 0, peck: t > 110.85 ? peckWave(t, 2.6) : 0};
        // On the ledge: beak on the PAY HERE screen, each strike landing on the flash point.
        if (t > 110.75) o.aim = aimPoint(payFlash, [0, 0, 0], 0.002, payAim);
      } else {
        const u = hopDown; p = [B[0] + (Cc[0] - B[0]) * u, B[1] + (Cc[1] - B[1]) * u + Math.sin(u * Math.PI) * 0.4, B[2] + (Cc[2] - B[2]) * u];
        yaw = Math.PI * (1 - u); o = {flap: u < 1 ? 0.8 : 0, peck: u >= 1 ? peckWave(t, 2.8) : 0};
      }
      hero.root.position.set(...p); hero.root.rotation.y = yaw; hero.update(t, o);
      payFlash.visible = t > 110.85 && t < 112.5 && peckWave(t, 2.6) > 0.8;
      // Seeds: tossed from the kid's hand at 112.2, scattered on the island.
      seeds.forEach((s, i) => {
        const land = [LOT.x + 1.1 + (hash(i, 41) - 0.5) * 1.6, 0.18, IZ + 1.25 + (hash(i, 42) - 0.5) * 0.9];
        const u = clamp((t - 112.15) / 0.6);
        s.visible = t > 112.15 && (i > (t - 112.9) * 5);
        if (!s.visible) return;
        const h = handWorld(kid, 1, 0.1);
        s.position.set(h.x + (land[0] - h.x) * u, h.y + (land[1] - h.y) * u + Math.sin(u * Math.PI) * 0.6, h.z + (land[2] - h.z) * u);
      });
      flock.forEach((b, i) => {
        const [hx, hz, a] = flockHome[i], rush = clamp((t - 112.8 - i * 0.1) / 1.2);
        const tx = LOT.x + 1.1 + Math.cos(i) * 0.8, tz = IZ + 1.9 + Math.sin(i) * 0.5;
        const x = hx + (tx - hx) * rush, z = hz + (tz - hz) * rush;
        b.root.position.set(x + Math.sin(t * 0.3 + i) * 0.4 * (1 - rush), Math.abs(z - IZ) < 1.8 && Math.abs(x - LOT.x) < 7 ? 0.165 : 0.12, z);
        b.root.rotation.y = rush > 0 && rush < 1 ? Math.atan2(tx - hx, tz - hz) : a + Math.sin(t * 0.2 + i);
        b.update(t, {peck: peckWave(t, 1.3 + i * 0.1, i * 0.2) * 0.9, walk: rush > 0 && rush < 1 ? 2.6 : 0});
      });
    },
  };
}
