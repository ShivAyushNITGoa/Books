// The land itself: one 5.2 km heightfield (level base and city, farm fields
// and foothills outside, beach into the sea), the animated sea with a foam
// line, the road network, the base perimeter fence, telephone lines, shelter
// belts, scattered farm trees and instanced grass tufts.
import {T, mat, mesh, box, rod} from './kit.js';
import {heightAt, shoreX, SEA_LEVEL, ZONES} from './layout.js';
import {hash} from '../direction/math.js';
import {asphalt, concrete} from './textures.js';

const GRASS = new T.Color('#7f9a55'), GRASS2 = new T.Color('#6f8c4a'), WHEAT = new T.Color('#c2b26a'), FALLOW = new T.Color('#9a8458');
const DRY = new T.Color('#a39a64'), ROCK = new T.Color('#8a8070'), SAND = new T.Color('#dccb9a'), WET = new T.Color('#b5a57c');

export const ROADS = [
  // [x1, z1, x2, z2, width, kind]
  [-760, 0, 860, 0, 10, 'asphalt'],          // base main road
  [-20, 0, -20, 380, 10, 'asphalt'],         // gate road to the highway
  [40, 0, 40, 118, 8, 'asphalt'],            // to ramp + stand
  [-90, 0, -90, -36, 9, 'concrete'],         // HQ forecourt
  [300, 0, 300, -36, 14, 'concrete'],        // workshop apron
  [440, 0, 440, -36, 10, 'concrete'],        // lab forecourt
  [-250, 0, -250, 166, 9, 'asphalt'],        // to the tower / flight line
  [-2200, 380, 960, 380, 22, 'asphalt'],     // highway
  [860, 0, 700, 128, 6, 'dirt'],             // range track to the bunker
];

/** True when (x, z) lies on a road or a built footprint (no trees/grass). */
export function occupied(x, z, pad = 4) {
  for (const [x1, z1, x2, z2, w] of ROADS) {
    const dx = x2 - x1, dz = z2 - z1, L2 = dx * dx + dz * dz;
    const u = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / L2));
    if (Math.hypot(x - x1 - u * dx, z - z1 - u * dz) < w / 2 + pad) return true;
  }
  const R = ZONES.runway;
  if (Math.abs(x - R.x) < R.length / 2 + 30 && Math.abs(z - R.z) < R.width / 2 + 40) return true;
  if (z > -110 && z < 40 && x > -180 && x < 500) return true;       // building row + aprons
  if (Math.hypot(x - ZONES.range.x, z - ZONES.range.z) < 190) return true;
  if (Math.hypot(x - ZONES.ramp.x, z - ZONES.ramp.z) < 80) return true;
  if (x > -720 && x < -200 && z > -10 && z < 150) return true;       // hangars, barracks, fuel
  const C = ZONES.city;
  if (x > C.x0 - 20 && x < C.x1 + 20 && z > 395 && z < C.z1 + 20) return true;
  if (x > shoreX(z) - 70) return true;
  return false;
}

function ribbon(x1, z1, x2, z2, w, y) {
  const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz);
  const g = new T.PlaneGeometry(w, L, 1, Math.max(1, Math.round(L / 40)));
  g.rotateX(-Math.PI / 2);
  // UVs in metres so textures tile.
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 12, uv.getY(i) * L / 12);
  const m = new T.Matrix4().makeRotationY(Math.atan2(dx, dz)); g.applyMatrix4(m);
  g.translate((x1 + x2) / 2, y, (z1 + z2) / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, Math.max(heightAt(p.getX(i), p.getZ(i)), 0) + y);
  g.computeVertexNormals();
  return g;
}

export function buildTerrain(scene) {
  const group = new T.Group(); group.name = 'terrain'; scene.add(group);
  // Ground.
  const S = 5200, N = 260, cx = 300, cz = 300;
  const geo = new T.PlaneGeometry(S, S, N, N); geo.rotateX(-Math.PI / 2); geo.translate(cx, 0, cz);
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = heightAt(x, z);
    pos.setY(i, h - 0.02);
    const inside = x > -830 && x < 910 && z > -430 && z < 1130;
    const field = hash(Math.floor((x + 37) / 140), Math.floor((z - 11) / 110));
    c.copy(inside ? (hash(Math.round(x / 50), Math.round(z / 50)) > .5 ? GRASS : GRASS2) : field > .7 ? WHEAT : field > .45 ? GRASS2 : field > .25 ? FALLOW : GRASS);
    c.lerp(DRY, Math.max(0, Math.min(1, (h - 25) / 60))).lerp(ROCK, Math.max(0, Math.min(1, (h - 95) / 70)));
    const d = x - shoreX(z);
    if (d > -70) c.lerp(SAND, Math.max(0, Math.min(1, (d + 70) / 40)));
    if (d > 20) c.lerp(WET, Math.max(0, Math.min(1, (d - 20) / 40)));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const turfC = document.createElement('canvas'); turfC.width = turfC.height = 256;
  const tg = turfC.getContext('2d'), img = tg.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const v = 214 + (hash(x, y) - .5) * 36 + Math.sin(x * .2) * Math.sin(y * .13) * 8; const k = (y * 256 + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = v; img.data[k + 3] = 255; }
  tg.putImageData(img, 0, 0);
  const turf = new T.CanvasTexture(turfC); turf.wrapS = turf.wrapT = T.RepeatWrapping; turf.repeat.set(700, 700); turf.anisotropy = 4;
  const ground = new T.Mesh(geo, new T.MeshStandardMaterial({vertexColors: true, map: turf, roughness: .95}));
  ground.name = 'ground'; ground.receiveShadow = true; group.add(ground);

  // Sea with scrolling ripple normals and a foam line on the beach.
  const nC = document.createElement('canvas'); nC.width = nC.height = 256;
  const ng = nC.getContext('2d'), nimg = ng.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const a = Math.sin(x / 256 * Math.PI * 8 + Math.sin(y / 256 * Math.PI * 6) * 1.5), b = Math.cos(y / 256 * Math.PI * 10 + Math.sin(x / 256 * Math.PI * 4));
    const k = (y * 256 + x) * 4; nimg.data[k] = 128 + a * 40; nimg.data[k + 1] = 128 + b * 40; nimg.data[k + 2] = 235; nimg.data[k + 3] = 255;
  }
  ng.putImageData(nimg, 0, 0);
  const ripple = new T.CanvasTexture(nC); ripple.wrapS = ripple.wrapT = T.RepeatWrapping; ripple.repeat.set(160, 160);
  const sea = mesh(group, new T.PlaneGeometry(6000, 6000, 1, 1), new T.MeshStandardMaterial({color: 0x2f7590, roughness: .18, metalness: .15, normalMap: ripple, normalScale: new T.Vector2(.5, .5)}), [3200, SEA_LEVEL, 300]);
  sea.rotation.x = -Math.PI / 2; sea.receiveShadow = true; sea.name = 'sea';
  const foamPts = [], foamIdx = [];
  for (let i = 0; i <= 220; i++) {
    const z = -1700 + i * 18, x0 = shoreX(z);
    let d = 0; while (heightAt(x0 + d, z) > SEA_LEVEL && d < 400) d += 2;
    foamPts.push(x0 + d - 3, SEA_LEVEL + 0.05, z, x0 + d + 4, SEA_LEVEL + 0.05, z);
    if (i) { const k = i * 2; foamIdx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
  }
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(foamPts, 3)); fg.setIndex(foamIdx); fg.computeVertexNormals();
  const foam = mesh(group, fg, new T.MeshBasicMaterial({color: 0xf4f6f2, transparent: true, opacity: .7, depthWrite: false, side: T.DoubleSide}));

  // Roads with textures.
  const asp = asphalt(), con = concrete();
  const roadMat = {asphalt: new T.MeshStandardMaterial({map: asp, roughness: .9}), concrete: new T.MeshStandardMaterial({map: con, roughness: .85}), dirt: mat(0x9c8a62, .95, 0)};
  for (const [x1, z1, x2, z2, w, kind] of ROADS) {
    const r = mesh(group, ribbon(x1, z1, x2, z2, w, kind === 'concrete' ? 0.06 : 0.04), roadMat[kind]); r.receiveShadow = true;
  }
  // Highway lane dashes + edge lines.
  const lineM = mat(0xece7d8, .7);
  for (let x = -2100; x < 940; x += 18) mesh(group, ribbon(x, 380, x + 8, 380, 0.4, 0.08), lineM);
  for (const z of [370, 390]) mesh(group, ribbon(-2200, z, 960, z, 0.35, 0.08), lineM);
  for (let x = -740; x < 840; x += 14) mesh(group, ribbon(x, 0, x + 6, 0, 0.3, 0.08), mat(0xe8c64a, .7));

  // Base perimeter fence (instanced posts + three wire strands per side).
  const fence = [[-830, -430], [910, -430], [910, 300], [-830, 300]];
  const postGeo = new T.CylinderGeometry(0.07, 0.07, 2.2, 6); postGeo.translate(0, 1.1, 0);
  const posts = [];
  for (let s = 0; s < 4; s++) {
    const [ax, az] = fence[s], [bx, bz] = fence[(s + 1) % 4], L = Math.hypot(bx - ax, bz - az);
    for (let d = 0; d < L; d += 6) { const x = ax + (bx - ax) * d / L, z = az + (bz - az) * d / L; if (Math.abs(x + 20) < 8 && z > 290) continue; posts.push([x, Math.max(0, heightAt(x, z)), z]); }
    for (const y of [0.7, 1.35, 2.0]) rod(group, mat(0x6f6a62, .6, .5), [ax, y, az], [bx, y, bz], 0.012);
  }
  const postIM = new T.InstancedMesh(postGeo, mat(0x7a6a52, .9), posts.length);
  const m4 = new T.Matrix4(); posts.forEach((p, i) => postIM.setMatrixAt(i, m4.makeTranslation(...p)));
  group.add(postIM);
  // Gate with booth.
  for (const s of [-1, 1]) box(group, mat(0xe9e4d6), [-20 + s * 7, 1.6, 300], [0.5, 3.2, 0.5]);
  const bar = box(group, mat(0xd0473a), [-20, 2.4, 300], [13, 0.18, 0.18]); bar.rotation.z = 0.0;
  box(group, mat(0xd9d2bf, .8), [-30, 1.4, 296], [3, 2.8, 3]); box(group, mat(0x5a4a3a), [-30, 2.95, 296], [3.6, 0.2, 3.6]);

  // Telephone line along the main road.
  const poleGeo = new T.CylinderGeometry(0.13, 0.16, 9, 6); poleGeo.translate(0, 4.5, 0);
  const armGeo = new T.BoxGeometry(2.2, 0.14, 0.14); armGeo.translate(0, 8.3, 0);
  const polePos = []; for (let x = -740; x <= 840; x += 45) polePos.push([x, 0, 8]);
  for (let z = 20; z <= 370; z += 45) polePos.push([-28, 0, z]);
  const poleIM = new T.InstancedMesh(poleGeo, mat(0x6a523a, .9), polePos.length), armIM = new T.InstancedMesh(armGeo, mat(0x5a4632, .9), polePos.length);
  polePos.forEach((p, i) => { poleIM.setMatrixAt(i, m4.makeTranslation(...p)); armIM.setMatrixAt(i, m4.makeTranslation(...p)); });
  group.add(poleIM, armIM);
  for (const dz of [-0.9, 0.9]) rod(group, mat(0x2a2a2a), [-740, 8.25, 8 + dz], [840, 8.25, 8 + dz], 0.02);

  // Trees: farm scatter, foothill woods, shelter belts along fence and highway.
  const trees = [];
  for (let i = 0; i < 2600 && trees.length < 1500; i++) {
    const x = -2100 + hash(i, 71) * 3300, z = -1700 + hash(i, 72) * 3800;
    if (occupied(x, z, 6)) continue;
    const inside = x > -830 && x < 910 && z > -430 && z < 300;
    if (inside && hash(i, 75) > 0.25) continue;
    if (heightAt(x, z) > 150) continue;
    trees.push([x, z, 0.8 + hash(i, 73) * 0.7, hash(i, 74)]);
  }
  for (let x = -800; x < 880; x += 15) { trees.push([x, 312 + hash(x, 1) * 6, 0.9 + hash(x, 2) * .4, hash(x, 3)]); trees.push([x + 7, -446 - hash(x, 4) * 8, 0.9 + hash(x, 5) * .4, hash(x, 6)]); }
  for (let x = -2000; x < 880; x += 24) if (!occupied(x, 404, 2)) trees.push([x, 404 + hash(x, 7) * 5, 0.8 + hash(x, 8) * .3, hash(x, 9)]);
  const trunkGeo = new T.CylinderGeometry(0.22, 0.32, 3.4, 6); trunkGeo.translate(0, 1.7, 0);
  const crownGeo = new T.IcosahedronGeometry(2.6, 1); crownGeo.translate(0, 5.0, 0);
  const crown2 = new T.IcosahedronGeometry(1.9, 1); crown2.translate(0.9, 6.6, 0.4);
  const trunkIM = new T.InstancedMesh(trunkGeo, mat(0x6b4f36, .9), trees.length);
  const crownIM = new T.InstancedMesh(crownGeo, mat(0xffffff, .85), trees.length);
  const crown2IM = new T.InstancedMesh(crown2, mat(0xffffff, .85), trees.length);
  const greens = [0x4f7a3c, 0x5f8a44, 0x3f6a38, 0x6f9248, 0x557f3a].map(h => new T.Color(h));
  const q = new T.Quaternion(), sc = new T.Vector3(), p3 = new T.Vector3();
  trees.forEach(([x, z, s, v], i) => {
    p3.set(x, heightAt(x, z) - 0.1, z); q.setFromAxisAngle(new T.Vector3(0, 1, 0), v * 6.28); sc.set(s, s * (0.9 + v * 0.3), s);
    m4.compose(p3, q, sc); trunkIM.setMatrixAt(i, m4); crownIM.setMatrixAt(i, m4); crown2IM.setMatrixAt(i, m4);
    crownIM.setColorAt(i, greens[Math.floor(v * 5) % 5]); crown2IM.setColorAt(i, greens[Math.floor(v * 7 + 2) % 5]);
  });
  for (const im of [trunkIM, crownIM, crown2IM]) { im.castShadow = true; im.receiveShadow = true; group.add(im); }

  // Grass tufts: dense near the story beats, sparse elsewhere.
  const tufts = [];
  const hot = [[ZONES.ramp.x, ZONES.ramp.z + 20, 120], [ZONES.lab.x, ZONES.lab.z + 30, 120], [ZONES.workshop.x, ZONES.workshop.z + 30, 120], [ZONES.hq.x, ZONES.hq.z + 30, 110], [ZONES.range.x, ZONES.range.z, 230], [ZONES.flag.x, ZONES.flag.z, 60]];
  for (let i = 0; i < 26000 && tufts.length < 9000; i++) {
    const [hx, hz, hr] = hot[i % hot.length];
    const a = hash(i, 81) * 6.283, r = Math.sqrt(hash(i, 82)) * hr, x = hx + Math.cos(a) * r, z = hz + Math.sin(a) * r;
    if (occupied(x, z, 1.5) && Math.hypot(x - ZONES.range.x, z - ZONES.range.z) > 190 || x > shoreX(z) - 70) continue;
    if (Math.hypot(x - ZONES.range.x, z - ZONES.range.z) < 40) continue;
    tufts.push([x, z, hash(i, 83)]);
  }
  const tuftGeo = new T.ConeGeometry(0.22, 0.7, 5, 1); tuftGeo.translate(0, 0.33, 0);
  const tuftIM = new T.InstancedMesh(tuftGeo, mat(0xffffff, .9), tufts.length);
  const tg2 = [0x6f8e42, 0x86a050, 0x5d7c3a, 0x9aa25a].map(h => new T.Color(h));
  tufts.forEach(([x, z, v], i) => { p3.set(x, heightAt(x, z), z); q.setFromAxisAngle(new T.Vector3(0, 1, 0), v * 6); sc.set(0.7 + v, 0.6 + v * 0.9, 0.7 + v); m4.compose(p3, q, sc); tuftIM.setMatrixAt(i, m4); tuftIM.setColorAt(i, tg2[Math.floor(v * 4) % 4]); });
  tuftIM.receiveShadow = true; group.add(tuftIM);

  return {
    group, stats: {groundCells: N * N, trees: trees.length, grassTufts: tufts.length, fencePosts: posts.length, roads: ROADS.length},
    update(state) {
      ripple.offset.set(state.t * 0.012, state.t * 0.007);
      foam.material.opacity = 0.5 + 0.25 * Math.sin(state.t * 1.3);
    },
  };
}
