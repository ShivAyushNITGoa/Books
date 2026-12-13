// From Beads to AI to Cyrus the Great — the nine historical worlds.
// One builder per world; each returns { group, at, items, anim(t) } with a hero
// anchor for the camera rig, front/horizon depth dressing, and lacquer().
import { THREE, V3, rng, canvas, ctex } from 'engine/core.js';
import { addRoom } from 'engine/sets/room.js';
import { flat, box, lacquer, noiseTex, M } from 'engine/materials.js';
import { panel, frame, desk, table, chair, plant, shelf, screen, deskPlate, counterUnit, pendant, rug, deskPhone, tv } from 'engine/props.js';
import { MOODS } from 'engine/stage.js';

// ------------------------------------------------------------------ helpers
const cyl = (rt, rb, h, mat, seg = 20) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.castShadow = m.receiveShadow = true; return m; };
const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const sph = (r, mat, seg = 16) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2)), mat); m.castShadow = m.receiveShadow = true; return m; };
const led = (color, s = 0.05) => new THREE.Mesh(new THREE.BoxGeometry(s, s, s * 0.5),
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.4, toneMapped: false }));
const emissive = (color, i = 1.4) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: i, toneMapped: false });

function gear(r, teeth, mat, th = 0.07) {
  const g = new THREE.Group();
  const disc = cyl(r, r, th, mat, 24); disc.rotation.x = Math.PI / 2; g.add(disc);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const t = box(r * 0.24, r * 0.17, th, mat);
    t.position.set(Math.cos(a) * (r + r * 0.1), Math.sin(a) * (r + r * 0.1), 0);
    t.rotation.z = a; g.add(t);
  }
  const hub = cyl(r * 0.2, r * 0.2, th * 1.7, flat(0x3c4148, 0.4), 12); hub.rotation.x = Math.PI / 2; g.add(hub);
  return g;
}

function plate(w, h, draw, glow = false) { return panel(w, h, { px: 512, glow, draw }); }

const digitStrip = (w, h, rows, cols, seed = 5) => plate(w, h, (g, W, H) => {
  const r = rng(seed);
  g.fillStyle = '#f2e7cf'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#2b2620'; g.font = `700 ${Math.round(H / (rows + 1.4))}px Cap, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++)
    g.fillText(String(Math.floor(r() * 10)), (j + 0.5) * W / cols, (i + 0.62) * H / (rows + 0.4));
  g.strokeStyle = '#b9a67f'; g.lineWidth = 3;
  for (let j = 1; j < cols; j++) { g.beginPath(); g.moveTo(j * W / cols, 0); g.lineTo(j * W / cols, H); g.stroke(); }
});

function groundTex(base, flecks, seed, size = 1024) {
  const c = canvas(size, size), g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < 4200; i++) { g.fillStyle = flecks[Math.floor(r() * flecks.length)]; g.globalAlpha = 0.2 + r() * 0.5;
    const s = 1 + r() * 3; g.fillRect(r() * size, r() * size, s, s); }
  g.globalAlpha = 1; return ctex(c, [3, 3]);
}

function groundPlane(w, d, tex) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}

// cuneiform tablet texture: rows of wedge marks on clay
function cuneiformTex(seed = 3, w = 512, h = 320) {
  const c = canvas(w, h), g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = '#c9a06a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#b98f5c'; for (let i = 0; i < 900; i++) g.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3);
  g.fillStyle = '#6b4a28';
  for (let row = 0; row < 9; row++) for (let col = 0; col < 14; col++) {
    const x = 24 + col * 34 + (r() - 0.5) * 6, y = 30 + row * 32;
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      const a = r() * Math.PI * 2;
      g.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8);
      g.lineTo(x, y); g.lineWidth = 3 + r() * 2; g.strokeStyle = '#6b4a28'; g.stroke();
    }
  }
  return ctex(c, [3, 3]);
}

// ============================================================= WORLD T — temple / cylinder study
function buildT(scene) {
  const room = addRoom(scene, { kind: 'empty', w: 7.2, d: 5.6, h: 3.6, wall: 0xc9b393, floor: 'stone', window: false, light: false, seed: 6 });
  const G = room.group, at0 = { ...room.at }, items = { ...room.items };
  // HERO: the clay cylinder on a low table
  const tableT = table({ w: 2.0, d: 1.1, color: 0x6f4a2b });
  tableT.position.set(0, 0, -3.6); G.add(tableT);
  const cylTex = cuneiformTex(7);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.62, 28, 1, false),
    new THREE.MeshStandardMaterial({ map: cylTex, roughness: 0.85 }));
  drum.rotation.z = Math.PI / 2; drum.castShadow = true;
  const hero = new THREE.Group(); hero.add(drum);
  hero.position.set(0, 1.02, -3.6); hero.rotation.y = 0.3; G.add(hero);
  items.cylinder = hero;
  // stylus + spare tablet
  G.add(at(cyl(0.02, 0.02, 0.5, flat(0x8a5a33, 0.6), 8), 0.7, 1.0, -3.3));
  const tablet = box(0.5, 0.06, 0.34, new THREE.MeshStandardMaterial({ map: cuneiformTex(11, 256, 160), roughness: 0.9 }));
  tablet.position.set(-0.7, 0.96, -3.5); tablet.rotation.y = -0.2; G.add(tablet);
  // hanging oil lamp (practical + flicker)
  const lamp = new THREE.Group();
  lamp.add(at(cyl(0.16, 0.1, 0.14, flat(0x8a6a45, 0.7), 14), 0, 0, 0));
  lamp.add(at(sph(0.07, emissive(0xffb45a, 2.2), 10), 0, 0.1, 0));
  lamp.add(at(cyl(0.012, 0.012, 1.1, flat(0x4a4038, 0.6), 6), 0, 0.6, 0));
  lamp.position.set(1.4, 2.6, -3.0); G.add(lamp);
  const lampLight = new THREE.PointLight(0xffb45a, 14, 9, 1.6); lampLight.position.set(1.4, 2.5, -3.0); G.add(lampLight);
  // shelf of tablets + wall niche
  const shelfT = box(1.6, 0.08, 0.4, flat(0x7a5c3a, 0.8)); shelfT.position.set(-2.4, 1.5, -5.2); G.add(shelfT);
  for (let i = 0; i < 5; i++) G.add(at(box(0.24, 0.3, 0.16, flat(0xc9a06a, 0.9)), -3.0 + i * 0.32, 1.7, -5.2));
  // front parallax: basket + stool (off the hero ray)
  G.add(at(cyl(0.3, 0.24, 0.42, flat(0xb99153, 0.9), 14), -3.0, 0.21, -1.1));
  G.add(at(cyl(0.24, 0.24, 0.06, flat(0x9a7448, 0.8), 14), 3.0, 0.44, -1.0));
  // detail: second lamp, offering jars, wall tablet panel, rug
  G.add(at(cyl(0.14, 0.09, 0.12, flat(0x8a6a45, 0.7), 12), -1.5, 2.6, -3.2));
  G.add(at(cyl(0.012, 0.012, 1.0, flat(0x4a4038, 0.6), 6), -1.5, 3.1, -3.2));
  const lampL2 = new THREE.PointLight(0xffb45a, 7, 7, 1.8); lampL2.position.set(-1.5, 2.5, -3.2); G.add(lampL2);
  for (let i = 0; i < 3; i++) G.add(at(cyl(0.12, 0.16, 0.34, flat(0xb99153, 0.85), 10), 1.5 + i * 0.38, 0.17, -4.7));
  const rugT = box(2.4, 0.03, 1.5, flat(0x8a3c3c, 0.95)); rugT.position.set(0, 0.02, -2.1); G.add(rugT);
  const wpT = plate(1.4, 0.8, (g, W, H) => {
    g.fillStyle = '#c9b393'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#6b4a28'; g.lineWidth = 5;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
      const x = 30 + c * 56, y = 40 + r * 60;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16, y - 8); g.moveTo(x, y); g.lineTo(x + 16, y + 8); g.stroke();
    }
  });
  wpT.position.set(2.3, 2.3, -5.35); G.add(wpT);
  lacquer(G);
  at0.hero = V3(0, 1.05, -3.6);
  return { group: G, at: at0, items, anim(t) {
    lampLight.intensity = 13 + Math.sin(t * 7.3) * 1.4 + Math.sin(t * 13.7) * 0.8;
  } };
}

// ============================================================= WORLD P — Persian highlands
function buildP(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(34, 34, groundTex('#b99a6e', ['#c9ab7e', '#a88a5e', '#d3b98d'], 21)));
  // horizon: layered mountain silhouettes
  const mt = flat(0x9a8468, 1);
  G.add(at(box(20, 7, 2, mt), -9, 3.0, -16));
  G.add(at(box(16, 9, 2, flat(0x8a7660, 1)), 8, 4.0, -18));
  G.add(at(box(12, 5, 2, flat(0xa8927a, 1)), 0, 2.2, -14));
  // HERO: fire altar with flame
  const altar = new THREE.Group();
  altar.add(at(cyl(0.5, 0.6, 0.9, flat(0xb5a48c, 0.9), 16), 0, 0.45, 0));
  altar.add(at(cyl(0.56, 0.5, 0.16, flat(0x8f8068, 0.9), 16), 0, 0.98, 0));
  const flame = new THREE.Group();
  flame.add(at(sph(0.2, emissive(0xff8a3c, 2.6), 12), 0, 0, 0));
  flame.add(at(sph(0.12, emissive(0xffd34e, 3.0), 10), 0, 0.1, 0));
  flame.position.set(0, 1.2, 0); altar.add(flame);
  altar.position.set(-0.4, 0, -4.0); G.add(altar);
  const fireL = new THREE.PointLight(0xff9a4c, 16, 10, 1.7); fireL.position.set(-0.4, 1.5, -4.0); G.add(fireL);
  // Persian standard (golden hawk on spear)
  const std = new THREE.Group();
  std.add(at(cyl(0.035, 0.045, 2.6, flat(0x6a5a40, 0.6), 8), 0, 1.3, 0));
  const bird = new THREE.Group();
  bird.add(box(0.5, 0.1, 0.14, flat(0xd8a83e, 0.4), 0, 0, 0));
  bird.add(box(0.16, 0.16, 0.1, flat(0xd8a83e, 0.4), 0.26, 0.05, 0));
  bird.position.set(0, 2.5, 0); std.add(bird);
  std.position.set(2.6, 0, -4.6); G.add(std);
  // tent + flock stones (depth)
  const tent = new THREE.Group();
  tent.add(at(new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.6, 4), flat(0x8a5a4a, 0.95)), 0, 0.8, 0));
  tent.position.set(-5.4, 0, -6.4); tent.rotation.y = 0.5; G.add(tent);
  for (let i = 0; i < 6; i++) {
    const sheep = sph(0.22 + (i % 3) * 0.05, flat(0xe8e0d0, 0.95), 10);
    sheep.position.set(-3.6 + i * 0.9, 0.2, -8.6 + (i % 2) * 0.7); G.add(sheep);
  }
  // front parallax: amphorae + cart wheel
  G.add(at(cyl(0.2, 0.3, 0.7, flat(0xc08a55, 0.85), 14), 4.6, 0.35, 0.8));
  G.add(at(cyl(0.16, 0.24, 0.55, flat(0xa8743f, 0.9), 14), 5.2, 0.28, 1.2));
  const wheel = new THREE.Group();
  const wd = cyl(0.6, 0.6, 0.08, flat(0x7a5230, 0.8), 20); wd.rotation.x = Math.PI / 2; wheel.add(wd);
  for (let i = 0; i < 6; i++) { const sp = at(box(0.07, 1.06, 0.07, flat(0x8a5a33, 0.8)), 0, 0, 0); sp.rotation.z = i * Math.PI / 3; wheel.add(sp); }
  wheel.position.set(-5.0, 0.6, 1.0); wheel.rotation.y = 0.4; G.add(wheel);
  // detail: standing stones, hill village, path, second tent
  for (const [x, z, r] of [[-2.2, -9.8, 0.5], [2.8, -10.6, 0.62], [6.2, -9.2, 0.44]]) {
    const st = box(0.5, 1.6 * r, 0.3, flat(0x9a8a74, 0.95));
    st.position.set(x, 0.8 * r, z); st.rotation.y = r; G.add(st);
  }
  for (let i = 0; i < 3; i++) G.add(at(box(1.2, 0.9, 1.0, flat(0xb9a488, 0.95)), -10 + i * 2.4, 0.45, -13.5 - (i % 2)));
  for (let i = 0; i < 8; i++) G.add(at(box(0.3, 0.08, 0.24, flat(0xa89478, 0.9)), -2 + i * 0.7, 0.04, -2.3 + i * 0.34));
  G.add(at(new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.1, 4), flat(0x7a4a3a, 0.95)), 5.8, 0.55, -8.8));
  lacquer(G);
  return { group: G, at: { hero: V3(-0.4, 1.1, -4.0), standard: V3(2.6, 2.0, -4.6), tent: V3(-5.4, 1.0, -6.4) }, items: { flame }, anim(t) {
    flame.scale.setScalar(1 + Math.sin(t * 9.1) * 0.12);
    fireL.intensity = 15 + Math.sin(t * 11.3) * 2.2;
    bird.rotation.y = Math.sin(t * 0.7) * 0.1;
  } };
}

// ============================================================= WORLD M — Ecbatana / Median hall
function buildM(scene) {
  const room = addRoom(scene, { kind: 'empty', w: 10.4, d: 6.6, h: 5.4, wall: 0xb9a88e, floor: 'stone', window: true, light: true, seed: 9 });
  const G = room.group, at0 = { ...room.at }, items = { ...room.items };
  // HERO: Median horse standard + drawn sword
  const mount = new THREE.Group();
  mount.add(at(cyl(0.4, 0.5, 1.1, flat(0x6a5a48, 0.85), 16), 0, 0.55, 0));
  const horse = new THREE.Group();
  horse.add(at(box(0.9, 0.4, 0.24, flat(0x5a4636, 0.8)), 0, 0, 0));
  horse.add(at(box(0.3, 0.34, 0.2, flat(0x5a4636, 0.8)), 0.5, 0.2, 0));
  horse.add(at(box(0.1, 0.3, 0.14, flat(0x5a4636, 0.8)), 0.62, 0.4, 0));
  horse.position.set(0, 1.4, 0); mount.add(horse);
  mount.position.set(0.4, 0, -4.4); G.add(mount);
  // royal standards along the wall
  const stdCols = [0xc9a24e, 0x8a3c3c, 0x3c5a8a];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Group();
    s.add(at(cyl(0.03, 0.04, 3.2, flat(0x6a5a40, 0.6), 8), 0, 1.6, 0));
    s.add(at(box(0.5, 0.34, 0.03, flat(stdCols[i % 3], 0.85)), 0.1, 2.9, 0));
    s.position.set(-4.2 + i * 2.6, 0, -5.6); G.add(s);
  }
  // patterned wall frieze
  const frieze = plate(6.4, 0.7, (g, W, H) => {
    g.fillStyle = '#8a5a4a'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e8dcc0';
    for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(20 + i * 32, H * 0.2); g.lineTo(36 + i * 32, H * 0.5); g.lineTo(20 + i * 32, H * 0.8); g.fill(); }
  });
  frieze.position.set(0, 4.2, -6.2); G.add(frieze);
  // front parallax: shields + crate
  const sh = cyl(0.44, 0.44, 0.07, flat(0x8a6a45, 0.7), 18); sh.rotation.x = Math.PI / 2;
  sh.position.set(-4.6, 0.9, -1.2); G.add(sh);
  G.add(at(box(0.8, 0.5, 0.6, flat(0x7a5c3a, 0.9)), 4.6, 0.25, -1.1));
  // detail: ceiling beams, runner rug, brazier pair, side relief
  for (const x of [-3.4, 3.4]) G.add(at(box(0.3, 0.24, 6.2, flat(0x6a5a48, 0.9)), x, 5.0, -3.0));
  const runnerM = box(2.0, 0.03, 4.2, flat(0x8a3c3c, 0.95)); runnerM.position.set(0.4, 0.02, -3.0); G.add(runnerM);
  const brazM = [];
  for (const x of [-2.6, 3.6]) {
    G.add(at(cyl(0.26, 0.18, 0.5, flat(0x8a6a45, 0.8), 12), x, 0.25, -4.9));
    G.add(at(sph(0.12, emissive(0xffa050, 2.2), 10), x, 0.56, -4.9));
    const bl = new THREE.PointLight(0xffa050, 6, 6, 1.8); bl.position.set(x, 0.7, -4.9); G.add(bl); brazM.push(bl);
  }
  const reliefM = plate(2.0, 1.2, (g, W, H) => {
    g.fillStyle = '#a89478'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#7a6a50';
    for (let i = 0; i < 4; i++) {
      const x = 40 + i * 110;
      g.fillRect(x, H * 0.3, 26, H * 0.44);
      g.beginPath(); g.arc(x + 13, H * 0.22, 13, 0, 6.29); g.fill();
    }
  });
  reliefM.position.set(-4.9, 2.4, -3.2); reliefM.rotation.y = Math.PI / 2; G.add(reliefM);
  lacquer(G);
  at0.hero = V3(0.4, 1.3, -4.4);
  return { group: G, at: at0, items, anim(t) {
    horse.rotation.y = Math.sin(t * 0.5) * 0.06;
    brazM.forEach((L, i) => { L.intensity = 5.5 + Math.sin(t * 9.1 + i * 2.0) * 1.2; });
  } };
}

// ============================================================= WORLD L — Lydia / Sardis
function buildL(scene) {
  const room = addRoom(scene, { kind: 'empty', w: 9.4, d: 6.2, h: 5.0, wall: 0xd9c9a3, floor: 'stone', window: true, light: true, seed: 12 });
  const G = room.group, at0 = { ...room.at }, items = { ...room.items };
  // HERO: electrum coin stack + scale
  const chest = new THREE.Group();
  chest.add(at(box(1.2, 0.7, 0.8, flat(0x7a5230, 0.85)), 0, 0.35, 0));
  chest.add(at(box(1.26, 0.1, 0.86, flat(0x6a4526, 0.85)), 0, 0.74, 0));
  chest.position.set(-0.6, 0, -4.0); G.add(chest);
  const coins = new THREE.Group();
  for (let i = 0; i < 5; i++) coins.add(at(cyl(0.14, 0.14, 0.03, flat(0xd8a83e, 0.35), 16), (i % 3) * 0.2 - 0.2, 0.02 + Math.floor(i / 3) * 0.05, (i % 2) * 0.16 - 0.08));
  coins.position.set(-0.6, 0.79, -4.0); G.add(coins);
  const beam = new THREE.Group();
  beam.add(at(cyl(0.03, 0.03, 1.1, flat(0x8a9099, 0.5), 8), 0, 0.9, 0));
  const armB = at(box(1.0, 0.04, 0.04, flat(0x8a9099, 0.5)), 0, 1.4, 0); beam.add(armB);
  beam.add(at(cyl(0.2, 0.2, 0.02, flat(0xd8a83e, 0.4), 14), -0.45, 1.2, 0));
  beam.position.set(1.0, 0, -4.1); G.add(beam);
  // lion frieze panel (Lydia's emblem)
  const lion = plate(2.2, 1.2, (g, W, H) => {
    g.fillStyle = '#c9b393'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#8a6a45';
    g.beginPath(); g.ellipse(W * 0.45, H * 0.55, W * 0.24, H * 0.16, 0, 0, 6.29); g.fill();
    g.beginPath(); g.arc(W * 0.68, H * 0.4, H * 0.12, 0, 6.29); g.fill();
    g.fillRect(W * 0.2, H * 0.6, W * 0.1, H * 0.25);
  });
  lion.position.set(-3.6, 2.6, -6.0); G.add(lion);
  // gold ingots on shelf
  const shelfL = box(1.8, 0.08, 0.4, flat(0x7a5c3a, 0.8)); shelfL.position.set(3.2, 1.7, -5.9); G.add(shelfL);
  for (let i = 0; i < 4; i++) G.add(at(box(0.3, 0.14, 0.2, flat(0xd8a83e, 0.4)), 2.6 + i * 0.4, 1.81, -5.9));
  // front parallax: amphora + wool bales
  G.add(at(cyl(0.22, 0.32, 0.8, flat(0xc08a55, 0.85), 14), 4.2, 0.4, -1.0));
  G.add(at(box(0.7, 0.5, 0.6, flat(0xd9c9a3, 0.95)), -4.2, 0.25, -1.2));
  // detail: amphora shelf, counting table with tablets, rug, chest vessels
  for (let i = 0; i < 3; i++) G.add(at(cyl(0.14, 0.2, 0.44, flat(0xc08a55, 0.85), 12), 2.5 + i * 0.5, 1.98, -5.9));
  const cnt = table({ w: 1.2, d: 0.7, color: 0x6f4a2b }); cnt.position.set(-3.0, 0, -4.4); G.add(cnt);
  for (let i = 0; i < 3; i++) G.add(at(box(0.3, 0.05, 0.22, flat(0xc9a06a, 0.9)), -3.34 + i * 0.34, 0.99, -4.35));
  const rugL = box(2.6, 0.03, 1.7, flat(0x3c5a8a, 0.95)); rugL.position.set(-0.4, 0.02, -2.3); G.add(rugL);
  for (let i = 0; i < 2; i++) G.add(at(cyl(0.1, 0.14, 0.3, flat(0xd8a83e, 0.4), 12), -1.1 + i * 0.44, 0.94, -4.15));
  lacquer(G);
  at0.hero = V3(-0.6, 0.95, -4.0);
  return { group: G, at: at0, items, anim(t) {
    armB.rotation.z = Math.sin(t * 1.4) * 0.05;
    coins.children.forEach((c, i) => { c.rotation.y = t * 0.4 + i; });
  } };
}

// ============================================================= WORLD B — Babylon
function buildB(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(40, 40, groundTex('#a89478', ['#b8a488', '#98846a', '#c4b094'], 31)));
  // Ishtar-gate backdrop (blue glazed wall with animal bands)
  const gateWall = box(15, 7.5, 1.2, flat(0x1c4f8a, 0.55));
  gateWall.position.set(0, 3.75, -9.0); G.add(gateWall);
  const gateTex = plate(7.0, 5.6, (g, W, H) => {
    g.fillStyle = '#1c4f8a'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#2f6fbe'; for (let i = 0; i < 400; i++) g.fillRect((i * 97) % W, (i * 61) % H, 8, 4);
    g.fillStyle = '#d8a83e';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
      const x = 40 + c * 66, y = 60 + r * 130;
      g.beginPath(); g.ellipse(x, y, 22, 12, 0, 0, 6.29); g.fill();
      g.fillRect(x + 16, y - 14, 14, 8);
    }
    g.strokeStyle = '#0e3564'; g.lineWidth = 6;
    for (let c = 0; c <= 7; c++) { g.beginPath(); g.moveTo(c * 66 + 10, 0); g.lineTo(c * 66 + 10, H); g.stroke(); }
  });
  gateTex.position.set(0, 3.9, -8.35); G.add(gateTex);
  // arched opening
  const arch = box(3.4, 5.0, 0.5, flat(0x0e2f56, 0.6)); arch.position.set(0, 2.5, -8.6); G.add(arch);
  const dark = box(2.4, 4.2, 0.4, flat(0x0a1a30, 0.9)); dark.position.set(0, 2.1, -8.5); G.add(dark);
  // HERO: procession lion statue on plinth
  const plinth = new THREE.Group();
  plinth.add(at(box(1.4, 0.8, 1.0, flat(0xc9b393, 0.9)), 0, 0.4, 0));
  const lionB = new THREE.Group();
  lionB.add(at(box(1.1, 0.44, 0.36, flat(0xd8a83e, 0.6)), 0, 0, 0));
  lionB.add(at(box(0.34, 0.34, 0.3, flat(0xd8a83e, 0.6)), 0.6, 0.2, 0));
  lionB.add(at(box(0.14, 0.3, 0.14, flat(0xd8a83e, 0.6)), -0.4, -0.3, 0.1));
  lionB.add(at(box(0.14, 0.3, 0.14, flat(0xd8a83e, 0.6)), 0.4, -0.3, -0.1));
  lionB.position.set(0, 1.15, 0); plinth.add(lionB);
  plinth.position.set(-1.6, 0, -5.4); plinth.rotation.y = 0.5; G.add(plinth);
  // torch pylons (practicals)
  const torches = [];
  for (const x of [-4.4, 4.4]) {
    const p = new THREE.Group();
    p.add(at(cyl(0.12, 0.18, 2.4, flat(0x8a6a45, 0.8), 10), 0, 1.2, 0));
    p.add(at(sph(0.14, emissive(0xffb45a, 2.4), 10), 0, 2.5, 0));
    p.position.set(x, 0, -5.8); G.add(p);
    const L = new THREE.PointLight(0xffa050, 12, 9, 1.7); L.position.set(x, 2.6, -5.8); G.add(L);
    torches.push(L);
  }
  // processional way stripe + front parallax
  G.add(at(box(3.0, 0.05, 9.0, flat(0x2f6fbe, 0.7)), 0, 0.03, -3.0));
  G.add(at(cyl(0.3, 0.4, 0.9, flat(0xc9a06a, 0.85), 14), 6.4, 0.45, 0.6));
  G.add(at(box(0.9, 0.6, 0.7, flat(0xb99153, 0.9)), -6.6, 0.3, 0.8));
  // detail: crenellations, side walls, ziggurat, palms, paving, extra torch
  for (let i = 0; i < 9; i++) G.add(at(box(0.7, 0.5, 0.6, flat(0x1c4f8a, 0.6)), -6.4 + i * 1.6, 7.7, -9.0));
  G.add(at(box(9, 5.5, 1.2, flat(0x1a4578, 0.6)), -12.5, 2.75, -7.6));
  G.add(at(box(9, 5.5, 1.2, flat(0x1a4578, 0.6)), 12.5, 2.75, -7.6));
  for (let i = 0; i < 4; i++) G.add(at(box(7 - i * 1.4, 1.6, 7 - i * 1.4, flat(0xa89478, 1)), -15, 0.8 + i * 1.6, -22));
  for (const x of [8.5, -8.8]) {
    G.add(at(cyl(0.14, 0.2, 3.2, flat(0x7a5c3a, 0.9), 8), x, 1.6, -6.0));
    for (let k = 0; k < 5; k++) {
      const fr = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.6, 5), flat(0x3f6e3a, 0.9));
      fr.position.set(x, 3.3, -6.0); fr.rotation.z = (k - 2) * 0.5; fr.rotation.x = 0.4; G.add(fr);
    }
  }
  for (let i = 0; i < 6; i++) G.add(at(box(1.0, 0.04, 1.0, flat(0x3f7fc0, 0.7)), 0, 0.06, -6.6 + i * 1.4));
  lacquer(G);
  return { group: G, at: { hero: V3(-1.6, 1.2, -5.4), gate: V3(0, 3.5, -8.5), lion: V3(-1.6, 1.2, -5.4) }, items: { torches }, anim(t) {
    lionB.position.y = 1.15 + Math.sin(t * 0.9) * 0.02;
    torches.forEach((L, i) => { L.intensity = 11 + Math.sin(t * 8.7 + i * 2.1) * 1.8; });
  } };
}

// ============================================================= WORLD E — empire road / satrapy
function buildE(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(36, 36, groundTex('#b3a488', ['#c0b194', '#a4957a', '#ccb99c'], 41)));
  // horizon: distant city wall
  G.add(at(box(22, 4.5, 1.6, flat(0xc9b393, 1)), 0, 2.0, -17));
  G.add(at(box(6, 6.5, 1.8, flat(0xbfa888, 1)), -12, 3.0, -16));
  // HERO: waystation with royal seal stele
  const post = new THREE.Group();
  post.add(at(box(2.6, 2.4, 2.0, flat(0xd9c9a3, 0.92)), 0, 1.2, 0));
  post.add(at(box(3.0, 0.3, 2.4, flat(0x8a6a45, 0.85)), 0, 2.55, 0));
  const seal = plate(1.1, 1.4, (g, W, H) => {
    g.fillStyle = '#c9a06a'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#6b4a28'; g.lineWidth = 8;
    g.beginPath(); g.arc(W / 2, H * 0.42, W * 0.28, 0, 6.29); g.stroke();
    g.fillStyle = '#6b4a28';
    g.beginPath(); g.moveTo(W / 2, H * 0.24); g.lineTo(W * 0.62, H * 0.5); g.lineTo(W / 2, H * 0.6); g.lineTo(W * 0.38, H * 0.5); g.fill();
    g.font = '700 44px Cap, sans-serif'; g.textAlign = 'center'; g.fillText('XŠ', W / 2, H * 0.85);
  });
  seal.position.set(0, 1.4, 1.05); post.add(seal);
  post.position.set(0, 0, -4.6); G.add(post);
  // relay horses tethered + courier gear
  const horse1 = new THREE.Group();
  horse1.add(at(box(1.5, 0.6, 0.4, flat(0x8a6a45, 0.85)), 0, 1.0, 0));
  horse1.add(at(box(0.5, 0.5, 0.34, flat(0x8a6a45, 0.85)), 0.8, 1.4, 0));
  horse1.add(at(cyl(0.09, 0.09, 1.0, flat(0x7a5c3a, 0.85), 8), -0.5, 0.5, 0.14));
  horse1.add(at(cyl(0.09, 0.09, 1.0, flat(0x7a5c3a, 0.85), 8), 0.5, 0.5, -0.14));
  horse1.position.set(3.4, 0, -5.6); horse1.rotation.y = -0.4; G.add(horse1);
  // road strip + milestones
  G.add(at(box(4.0, 0.05, 20.0, flat(0xc4b094, 0.95)), 1.5, 0.03, -2.0));
  G.add(at(cyl(0.24, 0.3, 1.1, flat(0xa89478, 0.9), 10), -3.4, 0.55, -2.4));
  G.add(at(cyl(0.24, 0.3, 1.1, flat(0xa89478, 0.9), 10), 5.0, 0.55, -8.4));
  // Aramaic dispatch chest (front parallax)
  G.add(at(box(0.9, 0.5, 0.6, flat(0x7a5230, 0.9)), -4.8, 0.25, -0.9));
  G.add(at(cyl(0.2, 0.26, 0.6, flat(0xb99153, 0.9), 12), 5.4, 0.3, -0.6));
  // detail: second horse, supply cart, wayflags, jar cluster
  const horse2 = horse1.clone(); horse2.position.set(4.8, 0, -4.2); horse2.rotation.y = 0.35; G.add(horse2);
  const cart = new THREE.Group();
  cart.add(at(box(1.6, 0.5, 1.0, flat(0x7a5230, 0.9)), 0, 0.7, 0));
  for (const sx of [-0.7, 0.7]) { const wh = cyl(0.4, 0.4, 0.08, flat(0x5a4028, 0.85), 16); wh.rotation.z = Math.PI / 2; wh.position.set(sx, 0.4, 0); cart.add(wh); }
  cart.add(at(box(1.2, 0.4, 0.8, flat(0xc9a06a, 0.9)), 0, 1.12, 0));
  cart.position.set(-3.8, 0, -6.4); cart.rotation.y = 0.5; G.add(cart);
  for (const x of [-5.0, 5.8]) {
    G.add(at(cyl(0.04, 0.05, 2.2, flat(0x6a5a40, 0.7), 6), x, 1.1, -3.4));
    G.add(at(box(0.5, 0.3, 0.02, flat(0x8a3c3c, 0.9)), x + 0.28, 2.0, -3.4));
  }
  for (let i = 0; i < 4; i++) G.add(at(cyl(0.14, 0.2, 0.4, flat(0xb99153, 0.9), 10), -5.6 + (i % 2) * 0.42, 0.2, -1.7 + Math.floor(i / 2) * 0.44));
  lacquer(G);
  return { group: G, at: { hero: V3(0, 1.3, -4.6), horse: V3(3.4, 1.1, -5.6), seal: V3(0, 1.4, -3.55) }, items: {}, anim(t) {
    horse1.rotation.y = -0.4 + Math.sin(t * 0.8) * 0.05;
  } };
}

// ============================================================= WORLD G — Pasargadae / paradise
function buildG(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(40, 40, groundTex('#8fae6a', ['#9dbd78', '#7f9e5c', '#aac68a'], 51)));
  // horizon hills
  G.add(at(box(24, 5, 2, flat(0x7f9e6a, 1)), -8, 2.2, -18));
  G.add(at(box(18, 7, 2, flat(0x6f8e5c, 1)), 10, 3.0, -19));
  // HERO: tomb of Cyrus (six steps + gabled chamber)
  const tomb = new THREE.Group();
  for (let i = 0; i < 6; i++) tomb.add(at(box(4.4 - i * 0.55, 0.42, 5.2 - i * 0.6, flat(0xd9d2c4, 0.92)), 0, 0.21 + i * 0.42, 0));
  const cham = box(2.3, 1.9, 2.9, flat(0xe4ddd0, 0.9)); cham.position.set(0, 3.5, 0); tomb.add(cham);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1.75, 1.1, 4), flat(0xcfc7b8, 0.9));
  roof.rotation.y = Math.PI / 4; roof.position.set(0, 4.95, 0); tomb.add(roof);
  tomb.position.set(0, 0, -9.0); G.add(tomb);
  // columned hall fragments (paired-bull capitals)
  for (const x of [-4.6, 4.6]) {
    const col = new THREE.Group();
    col.add(at(cyl(0.3, 0.36, 4.4, flat(0xe4ddd0, 0.88), 16), 0, 2.2, 0));
    col.add(at(box(1.1, 0.4, 0.5, flat(0xd9d2c4, 0.88)), 0, 4.6, 0));
    col.add(at(box(0.4, 0.36, 0.9, flat(0xd9d2c4, 0.88)), -0.3, 4.9, 0));
    col.add(at(box(0.4, 0.36, 0.9, flat(0xd9d2c4, 0.88)), 0.3, 4.9, 0));
    col.position.set(x, 0, -7.4); G.add(col);
  }
  // garden channels with water + cypress rows
  const water = new THREE.MeshStandardMaterial({ color: 0x4a90c4, roughness: 0.2, metalness: 0.1 });
  for (const x of [-2.8, 2.8]) G.add(at(box(0.7, 0.06, 14.0, water), x, 0.04, -1.5));
  for (let i = 0; i < 5; i++) {
    const cy = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.6, 8), flat(0x3f6e3a, 0.9));
    cy.position.set(-7.2 + (i % 2) * 14.4, 1.3, -10 + i * 3.4); G.add(cy);
  }
  // front parallax: stone fragments
  G.add(at(box(0.8, 0.5, 0.7, flat(0xd9d2c4, 0.9)), -5.2, 0.25, 0.6));
  G.add(at(cyl(0.3, 0.3, 1.4, flat(0xe4ddd0, 0.9), 14), 5.6, 0.7, 0.9));
  // detail: flower beds, bench, basin, broken column row, snowcaps
  const bedC = [0xc96a8a, 0xd8a83e, 0x8a5ac9];
  for (let i = 0; i < 3; i++) { const bed = box(1.6, 0.12, 0.8, flat(bedC[i], 0.95)); bed.position.set(-6 + i * 6, 0.06, -3.4 - (i % 2)); G.add(bed); }
  G.add(at(box(1.6, 0.3, 0.5, flat(0xd9d2c4, 0.9)), 5.4, 0.15, -4.6));
  const basin = cyl(0.7, 0.7, 0.25, flat(0xcfc7b8, 0.9), 16); basin.position.set(0, 0.12, -3.0); G.add(basin);
  const bwater = cyl(0.6, 0.6, 0.06, water, 16); bwater.position.set(0, 0.26, -3.0); G.add(bwater);
  for (let i = 0; i < 3; i++) { const bc = cyl(0.24, 0.28, 1.2 + i * 0.5, flat(0xe4ddd0, 0.9), 12); bc.position.set(6.4, 0.6 + i * 0.25, -7.6 + i * 1.2); G.add(bc); }
  G.add(at(box(4, 1.2, 2, flat(0xf2f4f8, 1)), -8, 5.2, -17.9));
  G.add(at(box(3, 1.0, 2, flat(0xeef1f5, 1)), 10, 6.6, -18.9));
  lacquer(G);
  return { group: G, at: { hero: V3(0, 2.6, -9.0), tomb: V3(0, 2.6, -9.0), column: V3(-4.6, 3.0, -7.4) }, items: {}, anim(t) {
    water.roughness = 0.18 + Math.sin(t * 2.1) * 0.06;
  } };
}

// ============================================================= WORLD S — the steppe
function buildS(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(60, 60, groundTex('#7f9e5c', ['#8fae6a', '#6f8e5c', '#9dbd78'], 61)));
  // big sky distance: cloud bars + far ridge
  G.add(at(box(40, 3, 2, flat(0x6f8e5c, 1)), 0, 1.2, -26));
  const cloudM = new THREE.MeshBasicMaterial({ color: 0xf2f4f8, toneMapped: false });
  for (let i = 0; i < 5; i++) G.add(at(box(6 + (i % 3) * 3, 0.5, 1, cloudM), -14 + i * 7, 9 + (i % 2) * 1.6, -30));
  // HERO: ger (felt tent) with smoke hole
  const ger = new THREE.Group();
  ger.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 1.5, 18), flat(0xe8e0d0, 0.95)), 0, 0.75, 0));
  ger.add(at(new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.1, 18), flat(0xd9d0c0, 0.95)), 0, 2.0, 0));
  ger.add(at(cyl(0.3, 0.3, 0.3, flat(0x8a7a64, 0.9), 10), 0, 2.6, 0));
  ger.add(at(box(0.7, 1.1, 0.1, flat(0x8a5a4a, 0.9)), 0, 0.6, 1.86));
  ger.position.set(-1.2, 0, -5.2); G.add(ger);
  const smoke = sph(0.4, new THREE.MeshBasicMaterial({ color: 0xcfd4da, transparent: true, opacity: 0.4, toneMapped: false }), 10);
  smoke.position.set(-1.2, 3.4, -5.2); G.add(smoke);
  // mounted rider silhouette + tethered horses
  const rider = new THREE.Group();
  rider.add(at(box(1.6, 0.66, 0.4, flat(0x5a4636, 0.85)), 0, 1.0, 0));
  rider.add(at(box(0.5, 0.5, 0.34, flat(0x5a4636, 0.85)), 0.9, 1.4, 0));
  rider.add(at(cyl(0.16, 0.2, 0.7, flat(0x8a3c3c, 0.85), 10), -0.1, 1.8, 0));
  rider.add(at(sph(0.13, flat(0xc9a06a, 0.8), 10), -0.1, 2.25, 0));
  rider.add(at(cyl(0.02, 0.02, 2.2, flat(0x6a5a40, 0.6), 6), -0.3, 2.6, 0));
  rider.position.set(4.6, 0, -7.6); rider.rotation.y = -0.5; G.add(rider);
  // wine camp: jars near a fire ring (the trap)
  const jars = new THREE.Group();
  for (let i = 0; i < 4; i++) jars.add(at(cyl(0.2, 0.3, 0.6, flat(0xa8743f, 0.9), 12), (i % 2) * 0.6 - 0.3, 0.3, Math.floor(i / 2) * 0.6 - 0.3));
  jars.position.set(3.4, 0, -3.0); G.add(jars);
  // front parallax: grass tufts + tether post
  for (let i = 0; i < 7; i++) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.7, 5), flat(0x6f8e5c, 0.95));
    tuft.position.set(-6.5 + i * 2.1, 0.35, 1.4 + (i % 3) * 0.5); G.add(tuft);
  }
  G.add(at(cyl(0.06, 0.08, 1.4, flat(0x7a5c3a, 0.8), 8), -5.4, 0.7, -0.6));
  // detail: second ger, wine fire ring, tethered horses, mounds, river
  const ger2 = ger.clone(); ger2.position.set(-6.2, 0, -9.4); ger2.scale.setScalar(0.8); G.add(ger2);
  const ring = new THREE.Group();
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; ring.add(at(sph(0.14, flat(0x8a7a64, 0.9), 8), Math.cos(a) * 0.6, 0.1, Math.sin(a) * 0.6)); }
  ring.add(at(sph(0.2, emissive(0xff8a3c, 2.0), 10), 0, 0.14, 0));
  ring.position.set(2.2, 0, -4.4); G.add(ring);
  const fireS = new THREE.PointLight(0xff9a4c, 7, 6, 1.8); fireS.position.set(2.2, 0.5, -4.4); G.add(fireS);
  const teth = [];
  for (let i = 0; i < 2; i++) {
    const h = new THREE.Group();
    h.add(at(box(1.4, 0.56, 0.38, flat(0x6a5040, 0.85)), 0, 0.98, 0));
    h.add(at(box(0.46, 0.46, 0.32, flat(0x6a5040, 0.85)), 0.76, 1.34, 0));
    h.add(at(cyl(0.08, 0.08, 0.94, flat(0x5a4636, 0.85), 7), -0.48, 0.47, 0.13));
    h.add(at(cyl(0.08, 0.08, 0.94, flat(0x5a4636, 0.85), 7), 0.48, 0.47, -0.13));
    h.position.set(-4.2 + i * 1.7, 0, -4.6 - i * 0.8); h.rotation.y = 0.4 - i * 0.7; G.add(h); teth.push(h);
  }
  for (let i = 0; i < 3; i++) { const mnd = sph(1.1 + i * 0.3, flat(0x8fae6a, 0.95), 12); mnd.position.set(-10 + i * 9, 0.1, -18 - (i % 2) * 2); mnd.scale.y = 0.5; G.add(mnd); }
  const river = box(3.5, 0.05, 26, new THREE.MeshStandardMaterial({ color: 0x4a90c4, roughness: 0.25 }));
  river.position.set(9.5, 0.03, -4); river.rotation.y = 0.15; G.add(river);
  lacquer(G);
  return { group: G, at: { hero: V3(-1.2, 1.2, -5.2), rider: V3(4.6, 1.6, -7.6), jars: V3(3.4, 0.5, -3.0) }, items: { smoke }, anim(t) {
    smoke.position.y = 3.4 + (t * 0.3 % 1.4);
    smoke.material.opacity = 0.45 - (t * 0.3 % 1.4) * 0.25;
    rider.rotation.y = -0.5 + Math.sin(t * 0.6) * 0.05;
    fireS.intensity = 6.5 + Math.sin(t * 10.3) * 1.3;
    teth.forEach((h, i) => { h.rotation.y = (0.4 - i * 0.7) + Math.sin(t * 0.7 + i) * 0.05; });
  } };
}

// ============================================================= WORLD X — legacy / museum
function buildX(scene) {
  const room = addRoom(scene, { kind: 'empty', w: 10.0, d: 6.2, h: 4.6, wall: 0x2b3036, floor: 'stone', window: false, light: false, seed: 15 });
  const G = room.group, at0 = { ...room.at }, items = { ...room.items };
  // HERO: the Cyrus Cylinder under a spotlit vitrine
  const pedestal = new THREE.Group();
  pedestal.add(at(box(1.1, 1.0, 1.1, flat(0x3c4148, 0.7)), 0, 0.5, 0));
  const glass = box(1.0, 0.9, 1.0, new THREE.MeshPhysicalMaterial({ color: 0xcfe4ee, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0 }));
  glass.position.set(0, 1.45, 0); pedestal.add(glass);
  const drumX = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 24),
    new THREE.MeshStandardMaterial({ map: cuneiformTex(7, 384, 240), roughness: 0.85 }));
  drumX.rotation.z = Math.PI / 2; drumX.castShadow = true;
  const heroG = new THREE.Group(); heroG.add(drumX);
  heroG.position.set(0, 1.35, 0); pedestal.add(heroG);
  pedestal.position.set(0, 0, -4.2); G.add(pedestal);
  const spot = new THREE.SpotLight(0xffffff, 30, 12, 0.5, 0.5, 1.4);
  spot.position.set(0.6, 4.2, -3.4); spot.target.position.set(0, 1.3, -4.2);
  G.add(spot); G.add(spot.target);
  // Persepolis column fragment + relief panel on the wall
  const colX = new THREE.Group();
  colX.add(at(cyl(0.3, 0.34, 2.6, flat(0xd9d2c4, 0.9), 16), 0, 1.3, 0));
  colX.add(at(box(1.0, 0.36, 0.4, flat(0xcfc7b8, 0.9)), 0, 2.8, 0));
  colX.position.set(-3.6, 0, -5.2); G.add(colX);
  const relief = plate(2.6, 1.5, (g, W, H) => {
    g.fillStyle = '#b9a88e'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#8f7e64';
    for (let i = 0; i < 5; i++) {
      const x = 40 + i * 90;
      g.fillRect(x, H * 0.3, 34, H * 0.5);
      g.beginPath(); g.arc(x + 17, H * 0.24, 16, 0, 6.29); g.fill();
      g.fillRect(x + 8, H * 0.78, 8, H * 0.16);
      g.fillRect(x + 20, H * 0.78, 8, H * 0.16);
    }
  });
  relief.position.set(3.4, 2.2, -6.0); G.add(relief);
  // book display + date plate (front parallax)
  const book = box(0.8, 0.12, 0.6, flat(0x8a3c3c, 0.85)); book.position.set(-3.4, 1.0, -1.4); book.rotation.y = 0.3; G.add(book);
  const datePlate = plate(1.4, 0.5, (g, W, H) => {
    g.fillStyle = '#1c2130'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#ffd34e'; g.font = '800 64px Cap, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('539 BCE', W / 2, H / 2);
  });
  datePlate.position.set(3.4, 1.1, -1.6); datePlate.rotation.y = -0.4; G.add(datePlate);
  // detail: side vitrines, rope barrier, wall text panels, bench, book stack, ceiling spots
  for (const [x, z] of [[-2.6, -4.6], [2.6, -4.6]]) {
    G.add(at(box(0.7, 0.8, 0.7, flat(0x3c4148, 0.7)), x, 0.4, z));
    const g2 = box(0.6, 0.5, 0.6, new THREE.MeshPhysicalMaterial({ color: 0xcfe4ee, transparent: true, opacity: 0.16, roughness: 0.05 }));
    g2.position.set(x, 1.05, z); G.add(g2);
  }
  G.add(at(box(0.4, 0.05, 0.3, new THREE.MeshStandardMaterial({ map: cuneiformTex(13, 192, 120), roughness: 0.9 })), -2.6, 1.0, -4.6));
  G.add(at(cyl(0.14, 0.14, 0.05, flat(0xd8a83e, 0.4), 14), 2.6, 0.95, -4.6));
  for (const x of [-1.8, 1.8]) G.add(at(cyl(0.05, 0.06, 0.9, flat(0x8a6a45, 0.8), 8), x, 0.45, -2.6));
  const rope = cyl(0.02, 0.02, 3.6, flat(0xc9a24e, 0.7), 6); rope.rotation.z = Math.PI / 2; rope.position.set(0, 0.85, -2.6); G.add(rope);
  for (const x of [-4.6, 4.6]) {
    const tp = plate(1.6, 1.0, (g, W, H) => {
      g.fillStyle = '#1c2130'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#d9e2ea'; for (let r = 0; r < 5; r++) g.fillRect(20, 18 + r * 36, W - 40, 10);
    });
    tp.position.set(x, 2.4, -6.05); G.add(tp);
  }
  G.add(at(box(1.4, 0.3, 0.5, flat(0x4a5058, 0.85)), -4.0, 0.15, -1.5));
  for (let i = 0; i < 3; i++) G.add(at(box(0.5, 0.09, 0.38, flat([0x8a3c3c, 0x3c5a8a, 0x6a5a40][i], 0.85)), -3.4, 1.11 + i * 0.1, -1.4));
  for (const x of [-2.4, 0, 2.4]) G.add(at(cyl(0.16, 0.16, 0.06, emissive(0xfff2d0, 1.6), 10), x, 4.4, -4.2));
  lacquer(G);
  at0.hero = V3(0, 1.35, -4.2);
  return { group: G, at: at0, items, anim(t) {
    heroG.rotation.y = t * 0.35;
    spot.intensity = 29 + Math.sin(t * 1.7) * 1.5;
  } };
}

// ============================================================= WORLD A — Anshan royal hall
function buildA(scene) {
  const room = addRoom(scene, { kind: 'empty', w: 11.0, d: 6.6, h: 6.4, wall: 0xc9a878, floor: 'stone', window: false, light: true, seed: 24 });
  const G = room.group, at0 = { ...room.at }, items = { ...room.items };
  // HERO: throne on a two-step dais
  const dais = new THREE.Group();
  dais.add(at(box(4.4, 0.3, 2.6, flat(0xb99a6e, 0.92)), 0, 0.15, 0));
  dais.add(at(box(3.6, 0.3, 2.0, flat(0xc4a878, 0.92)), 0, 0.45, 0));
  dais.position.set(0, 0, -4.6); G.add(dais);
  const throne = new THREE.Group();
  throne.add(at(box(1.1, 0.24, 1.0, flat(0x7a5230, 0.85)), 0, 0.72, 0));
  throne.add(at(box(1.1, 1.3, 0.2, flat(0x6a4526, 0.85)), 0, 1.4, -0.4));
  throne.add(at(box(0.18, 0.5, 0.9, flat(0x7a5230, 0.85)), -0.6, 1.0, 0));
  throne.add(at(box(0.18, 0.5, 0.9, flat(0x7a5230, 0.85)), 0.6, 1.0, 0));
  throne.add(at(sph(0.16, flat(0xd8a83e, 0.4), 12), 0, 2.1, -0.4));
  throne.position.set(0, 0.6, -4.7); G.add(throne);
  // back wall: lion-hunt relief + hanging textiles
  const hunt = plate(4.6, 1.6, (g, W, H) => {
    g.fillStyle = '#b98f5c'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#7a5230';
    for (let i = 0; i < 4; i++) {
      const x = 60 + i * 110;
      g.beginPath(); g.ellipse(x, H * 0.58, 34, 20, 0, 0, 6.29); g.fill();
      g.beginPath(); g.arc(x + 30, H * 0.38, 16, 0, 6.29); g.fill();
      g.fillRect(x - 30, H * 0.66, 16, H * 0.22);
      g.fillRect(x + 14, H * 0.66, 16, H * 0.22);
    }
    g.strokeStyle = '#6b4a28'; g.lineWidth = 6; g.strokeRect(8, 8, W - 16, H - 16);
  });
  hunt.position.set(0, 4.4, -6.3); G.add(hunt);
  for (const [x, c] of [[-4.4, 0x8a3c3c], [4.4, 0x3c5a8a]]) {
    const ban = box(1.3, 3.2, 0.06, flat(c, 0.9)); ban.position.set(x, 3.4, -6.25); G.add(ban);
    const rod = cyl(0.05, 0.05, 1.6, flat(0x6a5a40, 0.7), 8); rod.rotation.z = Math.PI / 2;
    rod.position.set(x, 5.05, -6.25); G.add(rod);
  }
  // braziers flanking the dais
  const brazA = [];
  for (const x of [-2.8, 2.8]) {
    G.add(at(cyl(0.3, 0.2, 0.7, flat(0x8a6a45, 0.8), 12), x, 0.35, -4.2));
    G.add(at(sph(0.14, emissive(0xffa050, 2.4), 10), x, 0.78, -4.2));
    const bl = new THREE.PointLight(0xffa050, 8, 7, 1.8); bl.position.set(x, 0.95, -4.2); G.add(bl); brazA.push(bl);
  }
  // tribute tables with golden vessels
  for (const x of [-4.6, 4.6]) {
    const tb = table({ w: 1.6, d: 0.8, color: 0x6f4a2b }); tb.position.set(x, 0, -5.4); G.add(tb);
    for (let i = 0; i < 3; i++) G.add(at(cyl(0.1 + i * 0.02, 0.15 + i * 0.03, 0.3 + i * 0.08, flat(0xd8a83e, 0.4), 12), x - 0.44 + i * 0.44, 1.13, -5.4));
  }
  // ceiling beams + floor runner + front parallax
  for (const x of [-3.6, 0, 3.6]) G.add(at(box(0.34, 0.3, 6.2, flat(0x6a4a30, 0.9)), x, 6.0, -3.2));
  const runA = box(2.2, 0.03, 3.6, flat(0x8a3c3c, 0.95)); runA.position.set(0, 0.02, -2.0); G.add(runA);
  G.add(at(cyl(0.3, 0.4, 0.8, flat(0xc9a06a, 0.85), 14), -4.8, 0.4, -1.0));
  G.add(at(box(0.9, 0.6, 0.7, flat(0xb99153, 0.9)), 4.8, 0.3, -1.1));
  lacquer(G);
  at0.hero = V3(0, 1.7, -4.7);
  return { group: G, at: at0, items, anim(t) {
    brazA.forEach((L, i) => { L.intensity = 7.5 + Math.sin(t * 8.9 + i * 1.7) * 1.4; });
  } };
}

// ============================================================= WORLD C — Sardis walls / battle plain
function buildC(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(50, 50, groundTex('#b9a071', ['#c9b081', '#a89061', '#d4bd90'], 71)));
  // horizon hills
  G.add(at(box(26, 6, 2, flat(0xa8927a, 1)), -12, 2.6, -22));
  G.add(at(box(20, 8, 2, flat(0x9a8468, 1)), 14, 3.4, -24));
  // city wall with towers + gate (Sardis)
  const wallC = box(26, 5.5, 1.6, flat(0xc9b393, 0.95)); wallC.position.set(0, 2.75, -16); G.add(wallC);
  for (const x of [-9, 0, 9]) {
    G.add(at(box(3.2, 7.4, 2.4, flat(0xbfa888, 0.95)), x, 3.7, -16));
    for (let i = 0; i < 3; i++) G.add(at(box(0.7, 0.6, 0.7, flat(0xbfa888, 0.95)), x - 1 + i, 7.6, -16));
  }
  const gateD = box(3.0, 4.0, 1.0, flat(0x3a2f24, 0.95)); gateD.position.set(0, 2.0, -15.6); G.add(gateD);
  for (let i = 0; i < 13; i++) G.add(at(box(1.1, 0.7, 1.0, flat(0xc9b393, 0.95)), -12 + i * 2, 5.85, -16));
  // smoke from the smoldering walls
  const smokeC = sph(1.1, new THREE.MeshBasicMaterial({ color: 0x6a6258, transparent: true, opacity: 0.5, toneMapped: false }), 12);
  smokeC.position.set(-4.5, 7.0, -15.5); G.add(smokeC);
  const smokeC2 = sph(0.8, new THREE.MeshBasicMaterial({ color: 0x7a7268, transparent: true, opacity: 0.4, toneMapped: false }), 12);
  smokeC2.position.set(5.5, 6.4, -15.6); G.add(smokeC2);
  // HERO: dromedary camels before the line
  function camel(sc, x, z, ry) {
    const cm = new THREE.Group();
    cm.add(at(box(1.7 * sc, 0.7 * sc, 0.6 * sc, flat(0xb99153, 0.9)), 0, 1.15 * sc, 0));
    cm.add(at(sph(0.42 * sc, flat(0xc4a068, 0.9), 12), -0.1 * sc, 1.6 * sc, 0));
    const neck = at(box(0.3 * sc, 1.1 * sc, 0.3 * sc, flat(0xb99153, 0.9)), 0.85 * sc, 1.9 * sc, 0);
    neck.rotation.z = -0.35; cm.add(neck);
    cm.add(at(box(0.42 * sc, 0.3 * sc, 0.3 * sc, flat(0xb99153, 0.9)), 1.15 * sc, 2.4 * sc, 0));
    for (const [lx, lz] of [[-0.6, 0.2], [-0.6, -0.2], [0.6, 0.2], [0.6, -0.2]])
      cm.add(at(cyl(0.09 * sc, 0.11 * sc, 1.15 * sc, flat(0xa8843f, 0.9), 8), lx * sc, 0.57 * sc, lz * sc));
    cm.position.set(x, 0, z); cm.rotation.y = ry; G.add(cm);
    return cm;
  }
  const camel1 = camel(1.0, 0.6, -4.4, -0.3);
  camel(0.8, -1.8, -5.6, 0.2);
  // bolting horse
  const horseC = new THREE.Group();
  horseC.add(at(box(1.5, 0.6, 0.4, flat(0x5a4636, 0.85)), 0, 1.1, 0));
  horseC.add(at(box(0.5, 0.5, 0.34, flat(0x5a4636, 0.85)), 0.85, 1.5, 0));
  horseC.add(at(cyl(0.1, 0.1, 1.0, flat(0x4a382a, 0.85), 8), -0.5, 0.5, 0.15));
  horseC.add(at(cyl(0.1, 0.1, 1.0, flat(0x4a382a, 0.85), 8), 0.5, 0.5, -0.15));
  horseC.position.set(4.2, 0, -6.4); horseC.rotation.y = 2.4; horseC.rotation.z = 0.12; G.add(horseC);
  // tents + standards + spear rack
  for (const [x, z, r] of [[-6.5, -8.5, 1.4], [7.2, -9.5, 1.1]])
    G.add(at(new THREE.Mesh(new THREE.ConeGeometry(r, r * 1.1, 6), flat(0x8a5a4a, 0.95)), x, r * 0.55, z));
  for (const x of [-3.6, 3.2]) {
    const st = new THREE.Group();
    st.add(at(cyl(0.035, 0.045, 2.8, flat(0x6a5a40, 0.6), 8), 0, 1.4, 0));
    st.add(at(box(0.5, 0.34, 0.03, flat(0xc9a24e, 0.85)), 0.1, 2.6, 0));
    st.position.set(x, 0, -7.6); G.add(st);
  }
  const spearRack = new THREE.Group();
  for (let i = 0; i < 5; i++) { const sp = cyl(0.025, 0.025, 2.4, flat(0x7a5c3a, 0.8), 6); sp.position.set(i * 0.22, 1.1, 0); sp.rotation.z = 0.18 * (i - 2); spearRack.add(sp); }
  spearRack.position.set(-5.2, 0, -5.4); G.add(spearRack);
  // fallen shields + broken wheel (front parallax)
  for (const [x, z] of [[-5.4, 0.6], [5.8, 0.9]]) { const sh = cyl(0.42, 0.42, 0.07, flat(0x8a6a45, 0.7), 16); sh.rotation.x = Math.PI / 2; sh.position.set(x, 0.05, z); G.add(sh); }
  const wheelC = new THREE.Group();
  const wdc = cyl(0.55, 0.55, 0.08, flat(0x7a5230, 0.8), 18); wdc.rotation.x = Math.PI / 2; wheelC.add(wdc);
  for (let i = 0; i < 6; i++) { const sp = at(box(0.06, 1.0, 0.06, flat(0x8a5a33, 0.8)), 0, 0, 0); sp.rotation.z = i * Math.PI / 3; wheelC.add(sp); }
  wheelC.position.set(6.4, 0.55, 0.4); wheelC.rotation.y = 0.5; G.add(wheelC);
  lacquer(G);
  return { group: G, at: { hero: V3(0.6, 1.5, -4.4), camel2: V3(-1.8, 1.2, -5.6), wall: V3(0, 4, -16) }, items: { smokeC, smokeC2 }, anim(t) {
    camel1.position.y = Math.sin(t * 1.1) * 0.03;
    smokeC.position.y = 7.0 + (t * 0.25 % 1.6); smokeC.material.opacity = 0.55 - (t * 0.25 % 1.6) * 0.25;
    smokeC2.position.y = 6.4 + (t * 0.2 % 1.3); smokeC2.material.opacity = 0.45 - (t * 0.2 % 1.3) * 0.22;
    horseC.rotation.y = 2.4 + Math.sin(t * 0.9) * 0.06;
  } };
}

// ============================================================= WORLD D — Delphi oracle shrine
function buildD(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(36, 36, groundTex('#b0a894', ['#c0b8a4', '#a09884', '#ccc4b0'], 81)));
  // mountain backdrop
  G.add(at(box(18, 8, 2, flat(0x8f8a7c, 1)), -8, 3.6, -16));
  G.add(at(box(14, 10, 2, flat(0x7f7a6c, 1)), 9, 4.6, -17));
  // small temple: stylobate, columns, architrave, pediment (set back at z-8)
  const tem = new THREE.Group();
  tem.add(at(box(6.4, 0.5, 4.4, flat(0xd8d2c2, 0.92)), 0, 0.25, 0));
  tem.add(at(box(5.8, 0.4, 3.8, flat(0xe2dccc, 0.92)), 0, 0.7, 0));
  for (const [x, z] of [[-2.4, -1.5], [-0.8, -1.5], [0.8, -1.5], [2.4, -1.5], [-2.4, 1.5], [2.4, 1.5]])
    tem.add(at(cyl(0.22, 0.26, 3.0, flat(0xe4ddd0, 0.9), 14), x, 2.4, z));
  tem.add(at(box(6.0, 0.5, 4.0, flat(0xd9d2c4, 0.9)), 0, 4.15, 0));
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.1, 1.3, 3), flat(0xe4ddd0, 0.9));
  ped.rotation.x = Math.PI / 2; ped.position.set(0, 4.9, 0); tem.add(ped);
  tem.position.set(0, 0, -8.0); G.add(tem);
  // HERO: bronze tripod cauldron
  const trip = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = cyl(0.06, 0.08, 1.6, flat(0x7a6a3a, 0.7), 8);
    leg.position.set(Math.cos(a) * 0.5, 0.8, Math.sin(a) * 0.5);
    leg.rotation.z = Math.cos(a) * 0.18; leg.rotation.x = -Math.sin(a) * 0.18;
    trip.add(leg);
  }
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.7, 18, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), flat(0x8a7a44, 0.55));
  bowl.position.set(0, 1.7, 0); trip.add(bowl);
  trip.add(at(cyl(0.72, 0.72, 0.1, flat(0x9a8a50, 0.55), 18), 0, 1.78, 0));
  trip.position.set(1.6, 0, -4.0); G.add(trip);
  const om = sph(0.55, flat(0xcfc7b4, 0.9), 14); om.scale.y = 0.8; om.position.set(-0.2, 0.3, -4.4); G.add(om);
  // laurel tree + votive fire + offering plaques
  const laurel = new THREE.Group();
  laurel.add(at(cyl(0.14, 0.2, 2.2, flat(0x6a5a40, 0.85), 8), 0, 1.1, 0));
  for (const [dx, dy, dz, r] of [[0, 2.6, 0, 1.1], [-0.7, 2.3, 0.3, 0.8], [0.7, 2.4, -0.3, 0.85]])
    laurel.add(at(sph(r, flat(0x3f6e3a, 0.9), 10), dx, dy, dz));
  laurel.position.set(-4.2, 0, -6.4); G.add(laurel);
  G.add(at(cyl(0.3, 0.36, 0.4, flat(0x9a8a74, 0.9), 12), -1.2, 0.2, -3.4));
  const fire = sph(0.16, emissive(0xffa050, 2.2), 10); fire.position.set(-1.2, 0.5, -3.4); G.add(fire);
  const fireD = new THREE.PointLight(0xffa050, 7, 6, 1.8); fireD.position.set(-1.2, 0.7, -3.4); G.add(fireD);
  for (let i = 0; i < 4; i++) G.add(at(box(0.3, 0.05, 0.22, flat(0xc9b393, 0.9)), -2.6 + i * 0.4, 0.03, -2.6));
  // front parallax
  G.add(at(cyl(0.2, 0.28, 0.6, flat(0xc0b8a4, 0.9), 12), -4.7, 0.3, 0.4));
  G.add(at(box(0.8, 0.5, 0.6, flat(0xb9b1a0, 0.92)), 4.7, 0.25, 0.6));
  lacquer(G);
  return { group: G, at: { hero: V3(1.6, 1.6, -4.0), temple: V3(0, 3, -8.0), laurel: V3(-4.2, 2.4, -6.4) }, items: {}, anim(t) {
    fire.scale.setScalar(1 + Math.sin(t * 9.4) * 0.12);
    fireD.intensity = 6.5 + Math.sin(t * 11.1) * 1.2;
  } };
}

// ============================================================= WORLD O — Nabonidus moon oasis (night)
function buildO(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(44, 44, groundTex('#8a7a5e', ['#9a8a6e', '#7a6a50', '#aa9a7e'], 91)));
  // moon + soft moonlight
  const moon = sph(2.2, new THREE.MeshBasicMaterial({ color: 0xf2ecd8, toneMapped: false }), 20);
  moon.position.set(-10, 12, -24); G.add(moon);
  const moonL = new THREE.PointLight(0x9ab0e0, 16, 50, 1.3); moonL.position.set(-8, 11, -18); G.add(moonL);
  // pool
  const poolMat = new THREE.MeshStandardMaterial({ color: 0x2a5a8a, roughness: 0.15, metalness: 0.3 });
  const pool = cyl(3.2, 3.2, 0.1, poolMat, 24); pool.position.set(-2.5, 0.05, -6.0); G.add(pool);
  // palms
  for (const [x, z, sc] of [[-6.2, -4.6, 1], [-6.8, -7.6, 0.85], [5.4, -8.0, 0.95], [6.4, -5.2, 0.8]]) {
    const tr = cyl(0.14 * sc, 0.2 * sc, 3.4 * sc, flat(0x6a5a40, 0.9), 8);
    tr.position.set(x, 1.7 * sc, z); tr.rotation.z = 0.08; G.add(tr);
    for (let k = 0; k < 6; k++) {
      const fr = new THREE.Mesh(new THREE.ConeGeometry(0.26 * sc, 1.7 * sc, 5), flat(0x35593a, 0.9));
      fr.position.set(x, 3.5 * sc, z);
      fr.rotation.z = (k % 2 ? 1 : -1) * (0.5 + (k >> 1) * 0.3);
      fr.rotation.y = k * 1.05;
      G.add(fr);
    }
  }
  // HERO: moon-god shrine with crescent emblem (set back at z-7.4)
  const shr = new THREE.Group();
  shr.add(at(box(2.6, 1.8, 2.0, flat(0x9a8a70, 0.92)), 0, 0.9, 0));
  shr.add(at(box(3.0, 0.3, 2.4, flat(0x8a7a60, 0.92)), 0, 1.95, 0));
  shr.add(at(cyl(0.06, 0.06, 1.1, flat(0x6a5a40, 0.7), 8), 0, 2.6, 0));
  const cres = plate(1.2, 1.2, (g, W, H) => {
    g.fillStyle = '#1a2438'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e8d88a';
    g.beginPath(); g.arc(W * 0.46, H * 0.5, W * 0.3, 0, 6.29); g.fill();
    g.fillStyle = '#1a2438';
    g.beginPath(); g.arc(W * 0.6, H * 0.5, W * 0.26, 0, 6.29); g.fill();
  });
  cres.position.set(0, 2.7, 1.05); shr.add(cres);
  shr.position.set(1.2, 0, -7.4); G.add(shr);
  // crescent standards + tents + jars
  for (const x of [-3.4, 4.6]) {
    G.add(at(cyl(0.035, 0.045, 2.6, flat(0x6a5a40, 0.6), 8), x, 1.3, -6.6));
    G.add(at(sph(0.16, emissive(0xe8d88a, 1.6), 10), x, 2.7, -6.6));
  }
  for (const [x, z, r] of [[5.8, -3.4, 1.3], [-7.0, -2.6, 1.1]])
    G.add(at(new THREE.Mesh(new THREE.ConeGeometry(r, r * 1.1, 6), flat(0x7a6a54, 0.95)), x, r * 0.55, z));
  for (let i = 0; i < 3; i++) G.add(at(cyl(0.16, 0.22, 0.5, flat(0x9a7a52, 0.9), 12), -1.6 + i * 0.5, 0.25, -3.0));
  // front parallax
  G.add(at(box(0.9, 0.5, 0.7, flat(0x8a7a5e, 0.92)), -5.4, 0.25, 0.6));
  G.add(at(cyl(0.2, 0.26, 0.55, flat(0x9a8a6e, 0.9), 12), 5.5, 0.28, 0.8));
  lacquer(G);
  return { group: G, at: { hero: V3(1.2, 1.6, -7.4), moon: V3(-10, 12, -24), pool: V3(-2.5, 0.3, -6.0) }, items: { moon, pool }, anim(t) {
    moon.position.y = 12 + Math.sin(t * 0.4) * 0.15;
    poolMat.roughness = 0.14 + Math.sin(t * 1.9) * 0.05;
  } };
}

// ============================================================= WORLD J — Jerusalem, the exiles return
function buildJ(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(40, 40, groundTex('#c2b49a', ['#d2c4aa', '#b2a48a', '#e0d2b8'], 101)));
  // hills + city wall fragment
  G.add(at(box(20, 6, 2, flat(0xb9a88e, 1)), -10, 2.6, -17));
  G.add(at(box(14, 8, 2, flat(0xa89880, 1)), 12, 3.4, -18));
  G.add(at(box(16, 4.5, 1.6, flat(0xc9b89c, 0.95)), 6, 2.25, -14));
  G.add(at(box(3.0, 6.0, 2.0, flat(0xbfa888, 0.95)), 13, 3.0, -14));
  // half-built temple wall with gap + scaffolding
  const wall = new THREE.Group();
  for (let row = 0; row < 5; row++)
    for (let c = 0; c < 7; c++) {
      if (row >= 3 && c >= 4 && c <= 5) continue;
      const blk = box(0.9, 0.5, 0.8, flat(row % 2 ? 0xd8ccb2 : 0xe2d6bc, 0.92));
      blk.position.set(-3.0 + c * 1.0 + (row % 2) * 0.45, 0.25 + row * 0.52, 0);
      wall.add(blk);
    }
  wall.position.set(-1.0, 0, -6.4); G.add(wall);
  for (const x of [-3.6, 3.2]) {
    G.add(at(cyl(0.07, 0.09, 3.4, flat(0x8a6a45, 0.85), 8), x, 1.7, -5.6));
    G.add(at(cyl(0.07, 0.09, 3.4, flat(0x8a6a45, 0.85), 8), x, 1.7, -7.2));
    G.add(at(box(0.16, 0.16, 2.0, flat(0x8a6a45, 0.85)), x, 3.3, -6.4));
  }
  G.add(at(box(7.4, 0.14, 0.5, flat(0x9a7a55, 0.9)), -0.2, 2.6, -5.6));
  // HERO: foundation altar stone with a decree scroll
  const alt = new THREE.Group();
  alt.add(at(box(1.8, 0.9, 1.4, flat(0xd9d0bc, 0.93)), 0, 0.45, 0));
  alt.add(at(box(1.5, 0.25, 1.1, flat(0xe4ddd0, 0.93)), 0, 1.0, 0));
  alt.position.set(0.8, 0, -4.2); G.add(alt);
  const scrollJ = cyl(0.09, 0.09, 0.7, flat(0xe8e0cc, 0.9), 10);
  scrollJ.rotation.z = Math.PI / 2; scrollJ.position.set(0.8, 1.24, -4.2); G.add(scrollJ);
  // ox cart with household goods
  const cart = new THREE.Group();
  cart.add(at(box(1.8, 0.6, 1.1, flat(0x7a5c3a, 0.9)), 0, 0.75, 0));
  for (const sx of [-0.8, 0.8]) { const wh = cyl(0.44, 0.44, 0.1, flat(0x5a4636, 0.85), 16); wh.rotation.z = Math.PI / 2; wh.position.set(sx, 0.44, 0); cart.add(wh); }
  cart.add(at(box(1.3, 0.5, 0.9, flat(0xc9a06a, 0.9)), 0, 1.3, 0));
  cart.add(at(box(0.9, 0.4, 0.7, flat(0x8a5a4a, 0.9)), 0.2, 1.75, 0));
  cart.position.set(4.6, 0, -7.6); cart.rotation.y = -0.5; G.add(cart);
  // stacked blocks + cypress + platform
  for (let i = 0; i < 6; i++) G.add(at(box(0.9, 0.5, 0.8, flat(0xd8ccb2, 0.92)), -5.4 + (i % 3) * 1.0, 0.25 + Math.floor(i / 3) * 0.52, -6.8));
  for (const x of [-7.0, 7.2]) {
    const cy = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3.0, 8), flat(0x3f6e3a, 0.9));
    cy.position.set(x, 1.5, -9.0); G.add(cy);
  }
  G.add(at(box(2.4, 0.3, 3.2, flat(0xc9b89c, 0.92)), -3.4, 0.4, -3.0));
  // front parallax
  G.add(at(cyl(0.24, 0.3, 0.7, flat(0xbfae90, 0.9), 12), -5.5, 0.35, 0.6));
  G.add(at(box(1.0, 0.6, 0.8, flat(0xcfc0a4, 0.92)), 5.6, 0.3, 0.8));
  lacquer(G);
  return { group: G, at: { hero: V3(0.8, 1.1, -4.2), wall: V3(-1, 2, -6.4), cart: V3(4.6, 1.4, -7.6) }, items: {}, anim(t) {
    scrollJ.rotation.y = t * 0.3;
  } };
}

// ============================================================= WORLD I — Behistun cliff, the later empire
function buildI(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(46, 46, groundTex('#b3a284', ['#c2b194', '#a39274', '#d0bfa2'], 111)));
  // cliff face + shoulders
  const cliff = box(24, 12, 3, flat(0x9a8a70, 1)); cliff.position.set(0, 6, -11); G.add(cliff);
  G.add(at(box(10, 15, 3.5, flat(0x8a7a62, 1)), -14, 7.5, -12));
  G.add(at(box(9, 14, 3.2, flat(0xa4947a, 1)), 15, 7, -12));
  // HERO: carved relief panel (king + captives)
  const reliefI = plate(6.0, 3.0, (g, W, H) => {
    g.fillStyle = '#a89880'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#7f705c';
    for (let i = 0; i < 6; i++) {
      const x = 90 + i * 88;
      g.fillRect(x, H * 0.34, 26, H * 0.4);
      g.beginPath(); g.arc(x + 13, H * 0.26, 14, 0, 6.29); g.fill();
      g.fillRect(x + 4, H * 0.74, 7, H * 0.18);
      g.fillRect(x + 15, H * 0.74, 7, H * 0.18);
    }
    g.fillStyle = '#6b5d4a';
    g.fillRect(20, H * 0.2, 34, H * 0.56);
    g.beginPath(); g.arc(37, H * 0.13, 17, 0, 6.29); g.fill();
    g.strokeStyle = '#6b5d4a'; g.lineWidth = 8; g.strokeRect(6, 6, W - 12, H - 12);
  });
  reliefI.position.set(0, 6.5, -9.4); G.add(reliefI);
  // distant pyramid (Egypt) + Persepolis column
  const pyr = new THREE.Mesh(new THREE.ConeGeometry(6.5, 7, 4), flat(0xc9b48c, 1));
  pyr.rotation.y = Math.PI / 4; pyr.position.set(-20, 3.5, -24); G.add(pyr);
  const colI = new THREE.Group();
  colI.add(at(cyl(0.34, 0.4, 5.0, flat(0xd9d2c4, 0.92), 16), 0, 2.5, 0));
  colI.add(at(box(1.2, 0.44, 0.55, flat(0xcfc7b8, 0.92)), 0, 5.2, 0));
  colI.add(at(box(0.44, 0.4, 1.0, flat(0xcfc7b8, 0.92)), -0.34, 5.6, 0));
  colI.add(at(box(0.44, 0.4, 1.0, flat(0xcfc7b8, 0.92)), 0.34, 5.6, 0));
  colI.position.set(11.5, 0, -9.5); G.add(colI);
  // scree + standard + dispatch tablets
  for (let i = 0; i < 7; i++) G.add(at(box(0.7 + (i % 3) * 0.3, 0.4, 0.6, flat(0xa4947a, 0.95)), -6 + i * 2.0, 0.2, -8.0 + (i % 2) * 0.6));
  const stdI = new THREE.Group();
  stdI.add(at(cyl(0.035, 0.045, 3.0, flat(0x6a5a40, 0.6), 8), 0, 1.5, 0));
  stdI.add(at(box(0.55, 0.4, 0.03, flat(0x8a3c3c, 0.85)), 0.1, 2.8, 0));
  stdI.position.set(-4.4, 0, -7.0); G.add(stdI);
  for (let i = 0; i < 3; i++) G.add(at(box(0.5, 0.07, 0.34, flat(0xc9a06a, 0.9)), 4.4 + i * 0.6, 0.04, -4.6 + (i % 2) * 0.5));
  // front parallax
  G.add(at(cyl(0.26, 0.34, 0.8, flat(0xb9a88a, 0.9), 12), -5.7, 0.4, 0.6));
  G.add(at(box(1.1, 0.7, 0.8, flat(0xc4b394, 0.92)), 5.8, 0.35, 0.7));
  lacquer(G);
  return { group: G, at: { hero: V3(0, 5.5, -9.4), cliff: V3(0, 6, -11), column: V3(11.5, 3, -9.5) }, items: {}, anim(t) {
    stdI.rotation.y = Math.sin(t * 0.5) * 0.04;
  } };
}

function buildY(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(36, 36, groundTex('#c8bda4', ['#d6ccb4', '#b8ad94', '#e0d6be'], 133)));
  // Aegean sea: broad teal slab covering the back half, surface just above the sand
  G.add(at(box(40, 0.5, 16, flat(0x2f6f86, 0.98)), 0, -0.2, -14.5));
  // headland platform on the left
  G.add(at(box(9, 1.4, 7, flat(0xb5a88c, 1)), -4.5, 0.7, -9.5));
  // small Greek temple on the headland
  const tem = new THREE.Group();
  tem.add(at(box(4.6, 0.34, 3.2, flat(0xd8d2c2, 0.92)), 0, 0.17, 0));
  tem.add(at(box(4.1, 0.3, 2.7, flat(0xe2dccc, 0.92)), 0, 0.49, 0));
  for (const [x, z] of [[-1.6, -0.95], [-0.53, -0.95], [0.53, -0.95], [1.6, -0.95], [-1.6, 0.95], [1.6, 0.95]])
    tem.add(at(cyl(0.15, 0.18, 2.1, flat(0xe8e1d4, 0.9), 12), x, 1.7, z));
  tem.add(at(box(4.3, 0.34, 2.9, flat(0xd9d2c4, 0.9)), 0, 2.9, 0));
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 2.2, 0.95, 3), flat(0xe4ddd0, 0.9));
  ped.rotation.x = Math.PI / 2; ped.position.set(0, 3.5, 0); tem.add(ped);
  tem.position.set(-4.6, 1.4, -9.6); tem.rotation.y = 0.18; G.add(tem);
  // HERO: merchant ship with square sail
  const ship = new THREE.Group();
  const hull = box(3.2, 0.62, 1.0, flat(0x6a4a30, 0.9)); hull.position.set(0, 0.1, 0); ship.add(hull);
  ship.add(at(box(0.9, 0.5, 0.86, flat(0x7a5a3c, 0.9)), -1.3, 0.5, 0));
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.1, 4), flat(0x6a4a30, 0.9));
  bow.rotation.z = -Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.position.set(1.9, 0.1, 0); ship.add(bow);
  ship.add(at(cyl(0.05, 0.06, 2.7, flat(0x5a4a34, 0.8), 8), 0, 1.7, 0));
  ship.add(at(box(2.2, 0.07, 0.07, flat(0x5a4a34, 0.8)), 0, 2.6, 0));
  const sail = box(1.9, 1.5, 0.05, flat(0xe8dfc8, 0.95)); sail.position.set(0, 1.75, 0); ship.add(sail);
  ship.position.set(2.6, 0.0, -8.6); ship.rotation.y = -0.35; G.add(ship);
  // quay stones + amphorae + crate on the beach
  for (let i = 0; i < 4; i++) G.add(at(box(0.8, 0.25, 0.6, flat(0xc4b89c, 0.95)), 4.0 + (i % 2) * 1.1, 0.12, -3.6 - Math.floor(i / 2) * 0.7));
  for (let i = 0; i < 4; i++)
    G.add(at(cyl(0.14, 0.09, 0.46, flat(0xb5764c, 0.9), 10), 3.5 + i * 0.4, 0.5, -3.2 + (i % 2) * 0.3));
  G.add(at(box(0.6, 0.44, 0.6, flat(0xa8845c, 0.92)), 5.3, 0.22, -3.0));
  // distant islands
  G.add(at(box(9, 1.5, 3, flat(0x6f8a7a, 1)), -7, 0.5, -19));
  G.add(at(box(7, 0.9, 2.6, flat(0x7a9484, 1)), 9, 0.3, -20));
  // front parallax
  G.add(at(cyl(0.2, 0.28, 0.55, flat(0xc0b49a, 0.9), 12), -5.2, 0.28, 0.5));
  G.add(at(box(0.9, 0.55, 0.7, flat(0xb9ad92, 0.92)), 5.3, 0.28, 0.6));
  lacquer(G);
  return { group: G, at: { hero: V3(2.6, 1.4, -8.6), temple: V3(-4.6, 3.2, -9.6), quay: V3(4.5, 0.5, -3.4) }, items: {}, anim(t) {
    ship.position.y = Math.sin(t * 0.9) * 0.06;
    ship.rotation.z = Math.sin(t * 0.9 + 0.6) * 0.03;
    sail.rotation.y = Math.sin(t * 1.3) * 0.05;
  } };
}

function buildW(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(44, 44, groundTex('#7f8a5c', ['#8f9a6c', '#6f7a4c', '#9faa7c'], 141)));
  // tent row along the back
  const tent = (x, z, r, h, col) => {
    const t = new THREE.Group();
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), flat(col, 0.95));
    c.position.set(0, h / 2, 0); t.add(c);
    t.add(at(cyl(0.04, 0.05, h + 0.5, flat(0x5a4a34, 0.8), 6), 0, (h + 0.5) / 2, 0));
    t.position.set(x, 0, z); return t;
  };
  G.add(tent(-4.2, -9.2, 2.2, 3.2, 0xd8cbb0));
  G.add(tent(0.2, -10.2, 2.6, 3.8, 0xcfc0a4));
  G.add(tent(4.0, -9.4, 1.9, 2.8, 0xd2c4a8));
  // HERO: the wine jars of the trap
  const jars = new THREE.Group();
  const jx = [-0.75, 0.0, 0.75, -0.4, 0.45];
  const jh = [0.9, 1.1, 0.9, 1.3, 1.0];
  for (let i = 0; i < 5; i++) {
    const j = cyl(0.3, 0.2, jh[i], flat(0x9a6a48, 0.9), 12);
    j.position.set(jx[i], jh[i] / 2, i < 3 ? -0.35 : 0.4);
    jars.add(j);
    const neck = cyl(0.12, 0.17, 0.26, flat(0x8a5a3c, 0.9), 10);
    neck.position.set(jx[i], jh[i] + 0.13, i < 3 ? -0.35 : 0.4);
    jars.add(neck);
    if (i % 2 === 0) jars.add(at(sph(0.13, flat(0x7a2c2c, 0.9), 8), jx[i], jh[i] + 0.3, i < 3 ? -0.35 : 0.4));
  }
  jars.position.set(1.8, 0, -7.4); G.add(jars);
  // campfire with stone ring
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    G.add(at(sph(0.16, flat(0x9a9080, 0.95), 8), -1.6 + Math.cos(a) * 0.55, 0.1, -7.0 + Math.sin(a) * 0.55));
  }
  G.add(at(cyl(0.09, 0.09, 0.8, flat(0x5a4a34, 0.85), 7), -1.75, 0.22, -7.0));
  const log2 = cyl(0.09, 0.09, 0.8, flat(0x6a5a44, 0.85), 7);
  log2.rotation.z = Math.PI / 2; log2.position.set(-1.45, 0.22, -7.0); G.add(log2);
  const fireW = sph(0.2, emissive(0xffa050, 2.2), 10); fireW.position.set(-1.6, 0.4, -7.0); G.add(fireW);
  const fireL = new THREE.PointLight(0xffa050, 8, 7, 1.8); fireL.position.set(-1.6, 0.7, -7.0); G.add(fireL);
  // provisions crates + spear rack + standard
  G.add(at(box(0.9, 0.6, 0.7, flat(0xa8845c, 0.92)), 3.6, 0.3, -6.6));
  G.add(at(box(0.7, 0.5, 0.6, flat(0xb08c64, 0.92)), 4.3, 0.25, -6.9));
  for (let i = 0; i < 4; i++) {
    const sp = cyl(0.03, 0.035, 2.4, flat(0x6a5a40, 0.75), 6);
    sp.position.set(-4.8 + i * 0.16, 1.1, -6.8);
    sp.rotation.z = 0.22; G.add(sp);
  }
  G.add(at(box(1.0, 0.08, 0.08, flat(0x5a4a34, 0.85)), -4.5, 0.5, -6.8));
  const stdW = new THREE.Group();
  stdW.add(at(cyl(0.035, 0.045, 3.0, flat(0x6a5a40, 0.6), 8), 0, 1.5, 0));
  stdW.add(at(box(0.6, 0.45, 0.03, flat(0x8a3c3c, 0.85)), 0.12, 2.75, 0));
  stdW.position.set(5.2, 0, -8.0); G.add(stdW);
  // grass tufts + front parallax
  for (let i = 0; i < 8; i++) {
    const g = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 5), flat(0x6f7a4c, 0.95));
    g.position.set(-6 + (i * 1.7) % 12, 0.25, -4.5 - (i % 3) * 1.4); G.add(g);
  }
  G.add(at(box(0.8, 0.5, 0.6, flat(0xa8845c, 0.92)), -5.4, 0.25, 0.5));
  G.add(at(cyl(0.26, 0.34, 0.7, flat(0x9a6a48, 0.9), 12), 5.6, 0.35, 0.6));
  lacquer(G);
  return { group: G, at: { hero: V3(1.8, 1.0, -7.4), fire: V3(-1.6, 0.5, -7.0), tent: V3(0.2, 2.0, -10.2) }, items: {}, anim(t) {
    fireW.scale.setScalar(1 + Math.sin(t * 9.4) * 0.14);
    fireL.intensity = 8 + Math.sin(t * 11.3) * 2.2;
    stdW.rotation.y = Math.sin(t * 0.6) * 0.05;
  } };
}

function buildV(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(40, 40, groundTex('#2c3050', ['#3a3f64', '#242844', '#464b74'], 151)));
  // glowing horizon: the dream covering Asia
  const glow = at(box(34, 3.2, 0.4, emissive(0xffc878, 1.1)), 0, 1.6, -18); G.add(glow);
  // dark hills
  G.add(at(box(14, 2.6, 2, flat(0x2a3050, 1)), -9, 1.2, -16));
  G.add(at(box(12, 1.9, 2, flat(0x323a5c, 1)), 10, 0.9, -17));
  // stars
  const starPos = [[-7, 7.5, -15], [-3.5, 9, -16], [0.5, 8.2, -14], [4, 9.4, -17], [7.5, 7.8, -15],
                   [-5.5, 6.2, -13], [2.5, 6.8, -13.5], [6, 6.4, -14], [-1.5, 10.2, -18], [9, 8.6, -18]];
  for (const [x, y, z] of starPos) G.add(at(led(0xfff4d0, 0.11), x, y, z));
  // the princess at the root
  const fig = new THREE.Group();
  const robe = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.1, 8), flat(0xd8cfc0, 0.9));
  robe.position.set(0, 0.55, 0); fig.add(robe);
  fig.add(at(sph(0.18, flat(0xc9b8a0, 0.9), 10), 0, 1.28, 0));
  fig.position.set(-0.9, 0, -6.9); G.add(fig);
  // HERO: the great vine curving up out of the dream
  const vine = new THREE.Group();
  let vx = 0, vy = 0, ang = 0;
  const seg = (len, r0, r1, da, col) => {
    ang += da;
    const m = cyl(r1, r0, len, flat(col, 0.9), 10);
    m.position.set(vx + Math.sin(ang) * len / 2, vy + Math.cos(ang) * len / 2, 0);
    m.rotation.z = -ang;
    vine.add(m);
    vx += Math.sin(ang) * len; vy += Math.cos(ang) * len;
    return [vx, vy];
  };
  seg(1.7, 0.44, 0.37, 0.16, 0x4a6a3a);
  const b1 = seg(1.5, 0.37, 0.3, 0.3, 0x4a6a3a);
  seg(1.3, 0.3, 0.22, 0.36, 0x54744a);
  seg(1.1, 0.22, 0.13, 0.42, 0x54744a);
  // leaf clusters along the vine
  for (const [lx, ly, r] of [[0.4, 1.6, 0.75], [b1[0] - 0.5, b1[1] + 0.3, 0.85],
                             [vx - 1.2, vy - 0.6, 0.8], [vx - 0.2, vy + 0.4, 0.7]]) {
    const leaf = sph(r, flat(0x3f7a3a, 0.92), 10);
    leaf.scale.set(1.2, 0.55, 1.0);
    leaf.position.set(lx, ly, 0.1);
    vine.add(leaf);
  }
  // grape bunches
  for (const [gx, gy] of [[b1[0] + 0.3, b1[1] - 0.5], [vx - 0.8, vy - 0.9]])
    for (let i = 0; i < 5; i++)
      vine.add(at(sph(0.11, flat(0x5a3a7a, 0.85), 8), gx + (i % 2) * 0.16, gy - Math.floor(i / 2) * 0.17, 0.15));
  // side tendril spreading left (covering the plain)
  vine.add(at(cyl(0.07, 0.1, 2.6, flat(0x4a6a3a, 0.9), 8), b1[0] - 1.3, b1[1] + 0.4, 0));
  vine.children[vine.children.length - 1].rotation.z = 1.25;
  vine.position.set(-0.4, 0.9, -7.2);
  G.add(vine);
  // front parallax
  G.add(at(box(1.0, 0.6, 0.7, flat(0x3a3f64, 0.95)), -5.6, 0.3, 0.5));
  G.add(at(sph(0.4, flat(0x323a5c, 0.95), 10), 5.7, 0.3, 0.6));
  lacquer(G);
  return { group: G, at: { hero: V3(0.3, 3.4, -7.2), fig: V3(-0.9, 1.2, -6.9), glow: V3(0, 1.6, -18) }, items: {}, anim(t) {
    vine.rotation.z = Math.sin(t * 0.5) * 0.02;
    glow.material.emissiveIntensity = 1.1 + Math.sin(t * 1.7) * 0.25;
    fig.rotation.y = Math.sin(t * 0.4) * 0.06;
  } };
}

// ------------------------------------------------------------- stage moods
export const WORLD_META = {
  T: { build: buildT, mood: 'dusk', where: 'indoor', fov: 46, halfW: 3.6, zMin: -4.6 },
  P: { build: buildP, mood: 'day', where: 'outdoor', fov: 47, halfW: 8.5, zMin: -5.5 },
  M: { build: buildM, mood: 'day', where: 'indoor', fov: 46, halfW: 5.0, zMin: -5.2 },
  L: { build: buildL, mood: 'day', where: 'indoor', fov: 46, halfW: 4.6, zMin: -5.0 },
  B: { build: buildB, mood: 'dusk', where: 'outdoor', fov: 47, halfW: 7.5, zMin: -6.5 },
  E: { build: buildE, mood: 'day', where: 'outdoor', fov: 46, halfW: 5.5, zMin: -5.5 },
  G: { build: buildG, mood: 'day', where: 'outdoor', fov: 47, halfW: 7.0, zMin: -5.5 },
  S: { build: buildS, mood: 'day', where: 'outdoor', fov: 47, halfW: 9.0, zMin: -6.0 },
  X: { build: buildX, mood: 'night', where: 'indoor', fov: 45, halfW: 4.6, zMin: -5.0 },
  A: { build: buildA, mood: 'day', where: 'indoor', fov: 46, halfW: 5.5, zMin: -5.5 },
  C: { build: buildC, mood: 'day', where: 'outdoor', fov: 47, halfW: 9.0, zMin: -6.5 },
  D: { build: buildD, mood: 'day', where: 'outdoor', fov: 47, halfW: 6.0, zMin: -5.5 },
  O: { build: buildO, mood: 'night', where: 'outdoor', fov: 47, halfW: 7.0, zMin: -6.0 },
  J: { build: buildJ, mood: 'day', where: 'outdoor', fov: 47, halfW: 6.5, zMin: -5.5 },
  I: { build: buildI, mood: 'day', where: 'outdoor', fov: 46, halfW: 7.5, zMin: -6.0 },
  Y: { build: buildY, mood: 'day', where: 'outdoor', fov: 47, halfW: 6.5, zMin: -5.5 },
  W: { build: buildW, mood: 'day', where: 'outdoor', fov: 47, halfW: 7.0, zMin: -5.5 },
  V: { build: buildV, mood: 'night', where: 'outdoor', fov: 47, halfW: 6.5, zMin: -5.5 },
};

export const LOOK = {
  indoor: { ink: 1.0, inkWidth: [3.6, 1.6], inkCrease: [48, 62], inkId: 0.6, ao: 0.7, aoRadius: 0.4, bloom: 0.9, vignette: [0.18, 0.42] },
  outdoor: { ink: 0.95, inkWidth: [3.0, 1.4], inkCrease: null, vignette: [0.14, 0.45] },
};
export const withLook = (mood, where = 'indoor') => ({ ...MOODS[mood], name: mood, paint: { ...MOODS[mood].paint, ...LOOK[where] } });
