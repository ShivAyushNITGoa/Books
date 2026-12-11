// From Beads to AI — the eight historical worlds. One builder per world, each
// returns { group, at, items, anim(t) } and dresses to the production-guide
// density: a hero mechanism with real detail, supporting objects, a wall/floor
// treatment, visible light sources, and lacquer() over the solids.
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

// Toothed gear facing +z, spun via group.rotation.z.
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

// A drawn label panel (never sign()/readable(): unregistered text stays out of
// the text-cut gate, and these sit deep in frame anyway).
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

function wallPanel(w, h, drawFn, glow = false) { const p = plate(w, h, drawFn, glow); return p; }

// =================================================================== WORLD A
// Ancient calculation — adobe courtyard in the desert sun: abacus hero,
// Antikythera bronze gears, merchant table with coins and clay tablets.
export function buildA(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(26, 26, groundTex('#cdb687', ['#b99f6f', '#e0cca4', '#a98d5f'], 11)));
  // adobe back wall with a carved frieze band
  const adobe = flat(0xd9b98a, 0.95);
  G.add(box(14, 3.6, 0.4, adobe, 0, 1.8, -5.2));
  G.add(box(14.4, 0.34, 0.5, flat(0xc7a678, 0.9), 0, 3.7, -5.2));
  const frieze = plate(12, 0.5, (g, W, H) => {
    g.fillStyle = '#c29b6b'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#8a6a44'; g.lineWidth = 6;
    for (let x = 20; x < W; x += 52) { g.beginPath(); g.moveTo(x, H * 0.15); g.lineTo(x + 26, H * 0.5); g.lineTo(x, H * 0.85); g.stroke(); }
  });
  frieze.position.set(0, 3.05, -4.99); G.add(frieze);
  // niche shelf with clay tablets
  const shelfG = new THREE.Group();
  shelfG.add(at(box(2.2, 0.1, 0.5, flat(0xb9976a, 0.9)), 0, 0, 0));
  for (let i = 0; i < 5; i++) shelfG.add(at(box(0.34, 0.44, 0.06, flat([0xc9a978, 0xd8b98c, 0xbe9b6d][i % 3], 0.95)), -0.85 + i * 0.42, 0.27, 0));
  shelfG.position.set(-4.6, 1.5, -4.9); G.add(shelfG);
  // hanging oil lamp
  const lamp = new THREE.Group();
  lamp.add(at(cyl(0.14, 0.1, 0.2, flat(0xb98a4a, 0.5), 14), 0, 0, 0));
  lamp.add(at(sph(0.07, emissive(0xffc061, 2.2), 10), 0, 0.05, 0));
  lamp.position.set(2.9, 2.5, -4.9); G.add(lamp);
  // HERO: standing abacus on a stone plinth
  const plinth = new THREE.Group();
  plinth.add(at(box(1.7, 0.7, 1.0, flat(0xbfa87e, 0.9)), 0, 0.35, 0));
  const ab = new THREE.Group();
  const woodF = flat(0x7a4a26, 0.6);
  ab.add(box(1.5, 0.09, 0.1, woodF, 0, 0.72, 0));
  ab.add(box(1.5, 0.09, 0.1, woodF, 0, 0.0, 0));
  ab.add(box(0.09, 0.8, 0.1, woodF, -0.7, 0.36, 0));
  ab.add(box(0.09, 0.8, 0.1, woodF, 0.7, 0.36, 0));
  const rows = [];
  for (let r = 0; r < 5; r++) {
    const rod = cyl(0.014, 0.014, 1.34, flat(0xc9b28a, 0.5), 8);
    rod.rotation.z = Math.PI / 2; rod.position.set(0, 0.12 + r * 0.14, 0); ab.add(rod);
    const beads = [];
    const n = 4 + (r % 3);
    for (let b = 0; b < n; b++) {
      const col = b < n - 2 ? 0x2f6f9e : 0xc94f38;
      const bead = cyl(0.05, 0.05, 0.06, flat(col, 0.35), 10);
      bead.rotation.z = Math.PI / 2;
      bead.position.set(-0.5 + b * 0.16 + (r % 2) * 0.05, 0.12 + r * 0.14, 0);
      ab.add(bead); beads.push(bead);
    }
    rows.push(beads);
  }
  ab.position.set(0, 0.7, 0);
  plinth.add(ab);
  plinth.position.set(-1.4, 0, -2.6);
  plinth.rotation.y = 0.35;
  G.add(plinth);
  // merchant table: coins, tablet with wedge writing, scroll
  const mTable = table({ w: 1.6, d: 0.9, color: 0x8a5a33 });
  mTable.position.set(2.2, 0, -2.9); G.add(mTable);
  const coins = new THREE.Group();
  for (let s = 0; s < 3; s++) for (let k = 0; k < 4 - s; k++) {
    const c = cyl(0.07, 0.07, 0.018, flat(0xd8b64e, 0.3), 14);
    c.position.set(-0.35 + s * 0.3, 0.735 + k * 0.02, -0.1 + (s % 2) * 0.16);
    coins.add(c);
  }
  coins.position.set(2.2, 0, -2.9); G.add(coins);
  const tablet = plate(0.5, 0.38, (g, W, H) => {
    g.fillStyle = '#c7a778'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#7c6142';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) {
      g.save(); g.translate(40 + x * 62, 40 + y * 44); g.rotate((x + y) % 2 ? 0.5 : -0.4);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(16, 5); g.lineTo(0, 10); g.closePath(); g.fill(); g.restore();
    }
  });
  tablet.rotation.x = -Math.PI / 2; tablet.position.set(2.55, 0.74, -3.1); G.add(tablet);
  const scroll = cyl(0.05, 0.05, 0.5, flat(0xe8dcc0, 0.85), 12);
  scroll.rotation.z = Math.PI / 2; scroll.position.set(1.85, 0.77, -2.7); G.add(scroll);
  // Antikythera mechanism: bronze plate with meshing gears
  const ant = new THREE.Group();
  ant.add(at(box(1.15, 0.9, 0.1, flat(0x5f7d6a, 0.55)), 0, 0.5, 0));
  const bronze = flat(0xb08d4f, 0.35), bronze2 = flat(0x9a7538, 0.4);
  const g1 = gear(0.34, 22, bronze); g1.position.set(-0.18, 0.5, 0.09);
  const g2 = gear(0.2, 14, bronze2); g2.position.set(0.34, 0.62, 0.09);
  const g3 = gear(0.14, 10, bronze); g3.position.set(0.3, 0.24, 0.09);
  const g4 = gear(0.1, 8, bronze2); g4.position.set(-0.45, 0.2, 0.09);
  ant.add(g1, g2, g3, g4);
  ant.add(at(cyl(0.03, 0.03, 0.3, flat(0x6b5230, 0.4), 8), 0.5, 0.5, 0.16));
  ant.position.set(-4.3, 0, -4.6); ant.rotation.y = 0.5; G.add(ant);
  // desert dressing: palm, basket, rug
  const palm = new THREE.Group();
  palm.add(at(cyl(0.12, 0.16, 2.6, flat(0x8a6a44, 0.9), 10), 0, 1.3, 0));
  for (let i = 0; i < 6; i++) {
    const leaf = box(1.5, 0.06, 0.3, flat(i % 2 ? 0x4d7a3a : 0x5f8f46, 0.85));
    leaf.position.set(Math.cos(i * 1.05) * 0.7, 2.62, Math.sin(i * 1.05) * 0.7);
    leaf.rotation.y = i * 1.05; leaf.rotation.z = -0.35; palm.add(leaf);
  }
  palm.position.set(5.6, 0, -4.4); G.add(palm);
  G.add(at(rug({ w: 2.6, d: 1.8, color: 0xa8483c }), 0.4, 0.01, -1.4));
  const basket = cyl(0.3, 0.22, 0.4, flat(0xb99153, 0.9), 14); basket.position.set(-3.4, 0.2, -1.6); G.add(basket);
  // --- depth pass: horizon layers + front parallax (short, off the hero ray) ---
  G.add(at(box(16, 3.2, 1.2, flat(0xc9a978, 1)), -6, 1.4, -15));
  G.add(at(box(12, 4.6, 1.4, flat(0xbb9a6c, 1)), 7, 2.1, -17));
  G.add(at(box(9, 2.2, 1.0, flat(0xd3b98d, 1)), 0, 0.9, -13));
  const amph = new THREE.Group();
  amph.add(at(cyl(0.16, 0.24, 0.62, flat(0xc08a55, 0.85), 14), 0, 0.31, 0));
  amph.add(at(cyl(0.09, 0.13, 0.2, flat(0xb9814c, 0.85), 12), 0, 0.72, 0));
  amph.add(at(cyl(0.13, 0.2, 0.5, flat(0xa8743f, 0.9), 14), 0.5, 0.25, 0.2));
  amph.position.set(4.4, 0, 0.9); G.add(amph);
  const wheel = new THREE.Group();
  const wdisc = cyl(0.62, 0.62, 0.09, flat(0x7a5230, 0.8), 20); wdisc.rotation.x = Math.PI / 2; wheel.add(wdisc);
  for (let i = 0; i < 6; i++) { const sp = at(box(0.07, 1.1, 0.07, flat(0x8a5a33, 0.8)), 0, 0, 0); sp.rotation.z = i * Math.PI / 3; wheel.add(sp); }
  wheel.position.set(-4.9, 0.64, 0.6); wheel.rotation.y = 0.5; G.add(wheel);
  const sack = cyl(0.3, 0.38, 0.7, flat(0xd9c9a3, 0.95), 12); sack.position.set(-3.6, 0.35, 1.5); G.add(sack);
  const sack2 = cyl(0.26, 0.34, 0.6, flat(0xcbb891, 0.95), 12); sack2.position.set(-3.0, 0.3, 1.7); G.add(sack2);
  lacquer(G);
  const at0 = { hero: V3(-1.4, 1.5, -2.6), gears: V3(-4.3, 0.6, -4.6), table: V3(2.2, 0.9, -2.9), lamp: V3(2.9, 2.5, -4.9) };
  return { group: G, at: at0, items: { gears: [g1, g2, g3, g4], rows, lamp }, anim(t) {
    g1.rotation.z = t * 0.5; g2.rotation.z = -t * 0.5 * (0.34 / 0.2) + 0.4;
    g3.rotation.z = t * 0.5 * (0.34 / 0.14); g4.rotation.z = -t * 1.1;
    rows.forEach((beads, r) => beads.forEach((b, i) => {
      b.position.x = -0.5 + i * 0.16 + (r % 2) * 0.05 + Math.sin(t * 1.6 + r + i * 0.7) * 0.045;
    }));
    lamp.children[1].material.emissiveIntensity = 2.0 + Math.sin(t * 9) * 0.5;
  } };
}

// =================================================================== WORLD B
// The mechanical age — workshop: Napier bones, Pascal's Pascaline, Leibniz
// stepped drum, slide rule, pegboard tools, swinging pendulum clock.
export function buildB(scene) {
  const room = addRoom(scene, { kind: 'empty', w: 7.4, d: 5.4, h: 3.4, wall: 0xe6d4b2, floor: 'wood', window: true, light: true, seed: 4 });
  const G = room.group, at0 = { ...room.at }, items = { ...room.items };
  // workbench
  const bench = table({ w: 2.9, d: 1.1, color: 0x7a5230 });
  bench.position.set(-0.4, 0, -3.4); G.add(bench);
  // Napier bones — a fan of numbered ivory rods
  const bones = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const rod = new THREE.Group();
    rod.add(at(box(0.14, 1.0, 0.05, flat(0xf0e6cf, 0.75)), 0, 0.5, 0));
    const strip = digitStrip(0.13, 0.9, 5, 1, 20 + i);
    strip.position.set(0, 0.5, 0.031); rod.add(strip);
    rod.position.set(-0.6 + i * 0.2, 0.72, -3.5);
    rod.rotation.z = (i - 3) * 0.045;
    rod.rotation.y = 0.15;
    bones.add(rod);
  }
  G.add(bones);
  // Pascaline: gear box with digit windows and crank
  const pas = new THREE.Group();
  pas.add(at(box(0.9, 0.34, 0.6, flat(0x8a6a45, 0.55)), 0, 0.17, 0));
  pas.add(at(box(0.94, 0.06, 0.64, flat(0x6b4f30, 0.5)), 0, 0.36, 0));
  const pasGears = [];
  for (let i = 0; i < 5; i++) {
    const win = plate(0.12, 0.1, (g, W, H) => { g.fillStyle = '#241a10'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4e9d0'; g.font = `800 ${H * 0.8}px Cap, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String((i * 3 + 7) % 10), W / 2, H / 2); });
    win.position.set(-0.32 + i * 0.16, 0.24, 0.31); pas.add(win);
    const wg = gear(0.055, 8, flat(0xc9a24e, 0.35), 0.03);
    wg.position.set(-0.32 + i * 0.16, 0.1, 0.31); pas.add(wg); pasGears.push(wg);
  }
  const crank = cyl(0.02, 0.02, 0.24, flat(0x4a4f56, 0.35), 8);
  crank.rotation.x = Math.PI / 2; crank.position.set(0.5, 0.17, 0); pas.add(crank);
  const crankKnob = sph(0.045, flat(0x2f6f9e, 0.4), 10); crankKnob.position.set(0.5, 0.17, 0.15); pas.add(crankKnob);
  pas.position.set(0.95, 0.72, -3.4); pas.rotation.y = -0.2; G.add(pas);
  // Leibniz stepped drum (cutaway)
  const lev = new THREE.Group();
  lev.add(at(box(0.7, 0.3, 0.44, flat(0x9a7a52, 0.6)), 0, 0.15, 0));
  const drum = cyl(0.11, 0.11, 0.5, flat(0xc9b48c, 0.4), 16);
  drum.rotation.z = Math.PI / 2; drum.position.set(0, 0.2, 0); lev.add(drum);
  const steps = box(0.5, 0.06, 0.1, flat(0xb09468, 0.5)); steps.position.set(0, 0.3, 0); lev.add(steps);
  const handle = box(0.05, 0.2, 0.05, flat(0x4a4f56, 0.4)); handle.position.set(0.4, 0.3, 0); lev.add(handle);
  lev.position.set(-1.7, 0.72, -3.35); lev.rotation.y = 0.3; G.add(lev);
  // slide rule
  const sr = new THREE.Group();
  sr.add(at(box(1.1, 0.1, 0.03, flat(0xf2ead6, 0.7)), 0, 0.05, 0));
  sr.add(at(box(1.1, 0.1, 0.03, flat(0xeaddc2, 0.7)), 0, 0.16, 0.001));
  const cursor = new THREE.Group();
  cursor.add(at(box(0.1, 0.24, 0.02, flat(0xd8d8dc, 0.3)), 0, 0.1, 0.02));
  cursor.add(at(box(0.012, 0.2, 0.02, flat(0xc94f38, 0.4)), 0, 0.1, 0.032));
  sr.add(cursor);
  sr.position.set(-0.4, 0.74, -2.95); sr.rotation.y = -0.1; G.add(sr);
  // pegboard with tools
  const peg = plate(1.5, 1.1, (g, W, H) => {
    g.fillStyle = '#c99a62'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(60,35,15,0.4)';
    for (let x = W * 0.05; x < W; x += W * 0.07) for (let y = H * 0.06; y < H; y += H * 0.09) { g.beginPath(); g.arc(x, y, 4, 0, 6.29); g.fill(); }
    g.strokeStyle = '#41464d'; g.lineWidth = 14; g.lineCap = 'round';
    g.beginPath(); g.moveTo(W * 0.2, H * 0.2); g.lineTo(W * 0.2, H * 0.62); g.stroke();
    g.beginPath(); g.moveTo(W * 0.45, H * 0.22); g.lineTo(W * 0.45, H * 0.6); g.stroke();
    g.strokeStyle = '#8a5a30'; g.lineWidth = 18;
    g.beginPath(); g.moveTo(W * 0.7, H * 0.24); g.lineTo(W * 0.7, H * 0.55); g.stroke();
    g.strokeStyle = '#b9bdc4'; g.lineWidth = 12;
    g.beginPath(); g.moveTo(W * 0.66, H * 0.24); g.lineTo(W * 0.76, H * 0.2); g.stroke();
  });
  peg.position.set(2.6, 2.0, -5.17); G.add(peg);
  // pendulum clock
  const clock = new THREE.Group();
  clock.add(at(box(0.5, 0.8, 0.14, flat(0x6b4f30, 0.55)), 0, 0.4, 0));
  const face = plate(0.36, 0.36, (g, W) => {
    g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(W / 2, W / 2, W * 0.47, 0, 6.29); g.fill();
    g.strokeStyle = '#2b2620'; g.lineWidth = W * 0.045; g.stroke();
    g.lineWidth = W * 0.03; g.lineCap = 'round';
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * W * 0.38, W / 2 + Math.sin(a) * W * 0.38); g.lineTo(W / 2 + Math.cos(a) * W * 0.44, W / 2 + Math.sin(a) * W * 0.44); g.stroke(); }
    g.beginPath(); g.moveTo(W / 2, W / 2); g.lineTo(W / 2, W * 0.24); g.stroke();
    g.beginPath(); g.moveTo(W / 2, W / 2); g.lineTo(W * 0.66, W * 0.58); g.stroke();
  });
  face.position.set(0, 0.62, 0.08); clock.add(face);
  const pend = new THREE.Group();
  pend.add(at(box(0.03, 0.5, 0.02, flat(0xc9a24e, 0.35)), 0, -0.25, 0));
  pend.add(at(cyl(0.07, 0.07, 0.02, flat(0xc9a24e, 0.35), 14), 0, -0.5, 0));
  pend.position.set(0, 0.42, 0.03); clock.add(pend);
  clock.position.set(-2.9, 1.5, -5.1); G.add(clock);
  // shelf with books + oil lamp light
  const bk = new THREE.Group();
  bk.add(at(box(1.6, 0.08, 0.36, flat(0x8a6a45, 0.8)), 0, 0, 0));
  const bookCols = [0xa8483c, 0x2f6f9e, 0x4d7a3a, 0xc9a24e, 0x7a4a8a];
  for (let i = 0; i < 6; i++) bk.add(at(box(0.14, 0.4 + (i % 3) * 0.06, 0.3, flat(bookCols[i % 5], 0.85)), -0.6 + i * 0.22, 0.24, 0));
  bk.position.set(-2.9, 1.0, -4.9); G.add(bk);
  const lampP = pendant({ color: 0xf4e6c8, r: 0.3, cord: 0.5, intensity: 8, range: 7 });
  lampP.position.set(-0.4, 3.4, -3.0); G.add(lampP);
  at0.hero = V3(0.4, 1.0, -3.4); at0.bones = V3(-0.4, 1.2, -3.5); at0.clock = V3(-2.9, 1.9, -5.1);
  // --- depth pass: front-floor clutter + blueprint on the back wall ---
  const crateB = new THREE.Group();
  crateB.add(at(box(0.8, 0.5, 0.6, flat(0x8a6a45, 0.9)), 0, 0.25, 0));
  crateB.add(at(box(0.86, 0.08, 0.66, flat(0x7a5c3a, 0.9)), 0, 0.52, 0));
  crateB.add(at(cyl(0.03, 0.03, 0.7, flat(0x5a4630, 0.6), 8), 0.2, 0.7, 0.1));
  crateB.position.set(-3.0, 0, -1.1); G.add(crateB);
  const stool = new THREE.Group();
  stool.add(at(cyl(0.26, 0.26, 0.07, flat(0x9a7448, 0.8), 14), 0, 0.46, 0));
  for (let i = 0; i < 3; i++) { const lg = cyl(0.03, 0.03, 0.46, flat(0x7a5c3a, 0.8), 8); lg.position.set(Math.cos(i * 2.1) * 0.17, 0.23, Math.sin(i * 2.1) * 0.17); stool.add(lg); }
  stool.position.set(3.0, 0, -0.9); G.add(stool);
  const bp = plate(1.1, 0.8, (g, W, H) => {
    g.fillStyle = '#dfe6ea'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#5a7d92'; g.lineWidth = 5;
    for (let i = 0; i < 7; i++) g.strokeRect(30 + (i % 3) * 150, 30 + Math.floor(i / 3) * 130, 120, 90);
    g.strokeStyle = '#8aa3b2'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(60, 420); g.lineTo(460, 90); g.stroke();
  });
  bp.position.set(2.6, 2.2, -5.28); G.add(bp);
  lacquer(G);
  return { group: G, at: at0, items, anim(t) {
    pasGears.forEach((g, i) => { g.rotation.z = t * (1.2 + i * 0.3); });
    pend.rotation.z = Math.sin(t * 2.4) * 0.28;
    cursor.position.x = Math.sin(t * 0.7) * 0.42;
    crank.rotation.z = t * 2;
  } };
}

// =================================================================== WORLD C
// The machine that inspired the computer — loom room: Jacquard loom with
// punch-card chain, Babbage's gear column, Ada's portrait, steam pipes.
export function buildC(scene) {
  const room = addRoom(scene, { kind: 'empty', w: 8.2, d: 5.8, h: 4.2, wall: 0xb97a52, floor: 'wood', window: true, light: true, seed: 9 });
  const G = room.group, at0 = { ...room.at }, items = { ...room.items };
  // brick courses on the back wall
  const brick = plate(7.4, 3.4, (g, W, H) => {
    g.fillStyle = '#a86a48'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(70,40,28,0.55)'; g.lineWidth = 5;
    const bh = H / 10;
    for (let r = 0; r <= 10; r++) { g.beginPath(); g.moveTo(0, r * bh); g.lineTo(W, r * bh); g.stroke();
      for (let x = (r % 2 ? bh : 0); x < W; x += bh * 2.2) { g.beginPath(); g.moveTo(x, r * bh); g.lineTo(x, (r + 1) * bh); g.stroke(); } }
  });
  brick.position.set(0, 2.0, -5.68); G.add(brick);
  // iron column
  G.add(at(cyl(0.14, 0.18, 4.2, flat(0x3f454d, 0.55), 14), 3.2, 2.1, -2.2));
  G.add(at(cyl(0.24, 0.24, 0.1, flat(0x3f454d, 0.55), 14), 3.2, 0.05, -2.2));
  // HERO: Jacquard loom
  const loom = new THREE.Group();
  const lw = 2.4, lh = 2.6;
  const postM = flat(0x6b4326, 0.7);
  for (const [x, z] of [[-lw / 2, -0.5], [lw / 2, -0.5], [-lw / 2, 0.5], [lw / 2, 0.5]])
    loom.add(box(0.12, lh, 0.12, postM, x, lh / 2, z));
  loom.add(box(lw + 0.3, 0.14, 1.2, postM, 0, lh, 0));
  loom.add(box(lw + 0.3, 0.1, 1.2, postM, 0, lh * 0.62, 0));
  loom.add(box(lw + 0.3, 0.1, 1.2, postM, 0, 0.5, 0));
  // warp threads
  const threadM = flat(0xf2ead6, 0.85);
  const threads = [];
  for (let i = 0; i < 26; i++) {
    const th = box(0.016, lh * 0.5, 0.016, threadM);
    th.position.set(-lw / 2 + 0.1 + i * (lw - 0.2) / 25, lh * 0.55 + lh * 0.25, -0.15);
    loom.add(th); threads.push(th);
  }
  // woven cloth growing at the bottom
  const cloth = box(lw - 0.2, 0.5, 0.05, flat(0x2f6f9e, 0.9));
  cloth.position.set(0, 0.78, 0.1); loom.add(cloth);
  const clothStripe = box(lw - 0.2, 0.12, 0.052, flat(0xc94f38, 0.9));
  clothStripe.position.set(0, 0.95, 0.1); loom.add(clothStripe);
  // shuttle
  const shuttle = box(0.34, 0.09, 0.09, flat(0x8a5a30, 0.5));
  shuttle.position.set(0, 1.05, 0.12); loom.add(shuttle);
  // punch-card chain feeding over the top
  const cardChain = new THREE.Group();
  const cardDraw = (n) => (g, W, H) => {
    g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#2b2620';
    for (let i = 0; i < 12; i++) if ((n * 7 + i * 13) % 3) g.fillRect(W * (0.1 + (i % 4) * 0.22), H * (0.18 + Math.floor(i / 4) * 0.3), W * 0.1, H * 0.14);
    g.strokeStyle = '#a89a78'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4);
  };
  const cards = [];
  for (let i = 0; i < 7; i++) {
    const c = plate(0.4, 0.3, cardDraw(i), false);
    c.material.side = THREE.DoubleSide;
    c.position.set(-0.9 + (i % 4) * 0.6, 2.75 + Math.floor(i / 4) * 0.36, 0.35 + (i % 2) * 0.04);
    c.rotation.x = -0.35;
    cardChain.add(c); cards.push(c);
  }
  loom.add(cardChain);
  loom.position.set(-1.2, 0, -3.6);
  G.add(loom);
  // Babbage Analytical Engine: gear column + card stack
  const bav = new THREE.Group();
  bav.add(at(box(1.1, 0.9, 0.8, flat(0x5a4a3a, 0.6)), 0, 0.45, 0));
  const bGears = [];
  for (let i = 0; i < 5; i++) {
    const gg = gear(0.22 - i * 0.02, 16 - i, flat(i % 2 ? 0xc9a24e : 0xb08d4f, 0.35), 0.06);
    gg.position.set(0, 1.1 + i * 0.34, 0.42);
    bav.add(gg); bGears.push(gg);
  }
  bav.add(at(box(0.16, 1.9, 0.16, flat(0x4a4038, 0.55)), -0.5, 1.4, 0.42));
  bav.add(at(box(0.16, 1.9, 0.16, flat(0x4a4038, 0.55)), 0.5, 1.4, 0.42));
  bav.add(at(box(1.2, 0.14, 0.2, flat(0x4a4038, 0.55)), 0, 2.35, 0.42));
  const crank2 = cyl(0.025, 0.025, 0.3, flat(0x3f454d, 0.4), 8);
  crank2.rotation.z = Math.PI / 2; crank2.position.set(0.68, 0.7, 0); bav.add(crank2);
  const stack = new THREE.Group();
  for (let i = 0; i < 6; i++) stack.add(at(box(0.4, 0.03, 0.3, flat(0xe8dcc0, 0.85)), 0, i * 0.035, 0));
  stack.position.set(1.0, 0.9, 0.2); bav.add(stack);
  bav.position.set(2.2, 0, -3.9); bav.rotation.y = -0.3; G.add(bav);
  // Ada portrait + title plate
  const ada = frame({ photoOf: { shirt: 0x2f6f9e, hair: 0x3a2a1a, bg: '#f2e6d2', face: { beard: 0 } } });
  ada.position.set(-3.4, 2.2, -5.6); G.add(ada);
  const plateC = plate(1.5, 0.34, (g, W, H) => {
    g.fillStyle = '#2b2620'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e8c96a'; g.font = `800 ${H * 0.52}px Cap, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('ANALYTICAL ENGINE', W / 2, H / 2);
  });
  plateC.position.set(-1.2, 3.5, -5.6); G.add(plateC);
  // steam pipe run
  const pipeM = flat(0x8a8f96, 0.45);
  const pipe = cyl(0.09, 0.09, 7.6, pipeM, 12); pipe.rotation.z = Math.PI / 2; pipe.position.set(0, 3.9, -4.6); G.add(pipe);
  G.add(at(cyl(0.09, 0.09, 1.4, pipeM, 12), 3.4, 3.3, -4.6));
  const valve = gear(0.14, 8, flat(0xc94f38, 0.5), 0.05); valve.position.set(3.4, 3.9, -4.45); G.add(valve);
  // worktable with shuttle boat + yarn
  const wt = table({ w: 1.7, d: 0.8, color: 0x7a5230 });
  wt.position.set(-3.1, 0, -2.2); G.add(wt);
  const yarn = sph(0.14, flat(0xc94f38, 0.85), 12); yarn.position.set(-3.3, 0.94, -2.2); G.add(yarn);
  const shuttle2 = box(0.36, 0.08, 0.08, flat(0x8a5a30, 0.5)); shuttle2.position.set(-2.8, 0.9, -2.1); G.add(shuttle2);
  at0.hero = V3(-1.2, 1.6, -3.6); at0.babbage = V3(2.2, 1.7, -3.9); at0.ada = V3(-3.4, 2.2, -5.6);
  // --- depth pass: card basket + pattern stack in front, Jacquard card plate on wall ---
  const cardBasket = new THREE.Group();
  cardBasket.add(at(cyl(0.3, 0.24, 0.44, flat(0xb99153, 0.9), 14), 0, 0.22, 0));
  for (let i = 0; i < 7; i++) cardBasket.add(at(box(0.2, 0.015, 0.3, flat(0xefe3c8, 0.9)), (i % 3) * 0.06 - 0.06, 0.46 + i * 0.02, (i % 2) * 0.05 - 0.02));
  cardBasket.position.set(-3.3, 0, -1.2); G.add(cardBasket);
  const pat = new THREE.Group();
  for (let i = 0; i < 4; i++) pat.add(at(box(0.5, 0.07, 0.36, flat([0x8a5a33, 0x6f4a2b, 0x9a6a3d, 0x7a5230][i], 0.85)), 0, 0.04 + i * 0.08, 0));
  pat.position.set(3.3, 0, -1.0); G.add(pat);
  const jacPlate = plate(0.9, 1.1, (g, W, H) => {
    g.fillStyle = '#2f3438'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#e8dcc0'; g.lineWidth = 4;
    for (let y = 0; y < 9; y++) { g.beginPath(); g.moveTo(30, 30 + y * 46); for (let x = 0; x < 8; x++) if ((x * 7 + y * 3) % 3) g.lineTo(60 + x * 52, 30 + y * 46 + ((x + y) % 2 ? 14 : -14)); g.stroke(); }
  });
  jacPlate.position.set(3.0, 2.4, -5.44); G.add(jacPlate);
  lacquer(G);
  return { group: G, at: at0, items, anim(t) {
    shuttle.position.x = Math.sin(t * 2.2) * 1.0;
    bGears.forEach((g, i) => { g.rotation.z = t * (0.8 + i * 0.25) * (i % 2 ? -1 : 1); });
    valve.rotation.z = t * 1.5;
    threads.forEach((th, i) => { th.position.z = -0.15 + Math.sin(t * 3 + i * 0.5) * 0.012; });
    cards.forEach((c, i) => { c.position.y = 2.75 + Math.floor(i / 4) * 0.36 + ((t * 0.3 + i * 0.13) % 0.36); });
  } };
}

// =================================================================== WORLD D
// The electronic revolution — machine hall at dusk: ENIAC-style tube racks,
// Hollerith tabulator, Colossus tape, patch cables, reel-to-reel decks.
export function buildD(scene) {
  const room = addRoom(scene, { kind: 'empty', w: 10, d: 6.4, h: 4.6, wall: 0x9aa2a8, floor: 'tile', window: false, light: false, seed: 6 });
  const G = room.group, at0 = { ...room.at }, items = { ...room.items };
  // high window strips (emissive daylight leftovers)
  for (const x of [-3, 0, 3]) {
    const win = box(2.0, 0.5, 0.06, emissive(0xcfe4ff, 0.9));
    win.position.set(x, 4.0, -6.15); G.add(win);
  }
  // overhead beam lights
  for (const x of [-2.4, 2.4]) {
    G.add(at(box(2.4, 0.1, 0.3, emissive(0xfff2d8, 1.6)), x, 4.45, -3.0));
    const pl = new THREE.PointLight(0xfff0d8, 14, 12, 1.4); pl.position.set(x, 4.2, -3.0); G.add(pl);
  }
  // HERO: ENIAC-style tube rack wall
  const rack = new THREE.Group();
  const rackM = flat(0x4a5158, 0.6), trimM = flat(0x3a4046, 0.5);
  for (let r = 0; r < 3; r++) {
    const cab = new THREE.Group();
    cab.add(at(box(1.7, 3.4, 0.7, rackM), 0, 1.7, 0));
    cab.add(at(box(1.76, 0.1, 0.76, trimM), 0, 3.42, 0));
    cab.add(at(box(1.76, 0.1, 0.76, trimM), 0, 0.06, 0));
    // tube rows
    for (let row = 0; row < 4; row++) for (let c = 0; c < 5; c++) {
      const tube = new THREE.Group();
      const glass = cyl(0.045, 0.05, 0.16, emissive(0xff9a4a, 1.5), 10);
      glass.position.y = 0.1; tube.add(glass);
      tube.add(at(cyl(0.05, 0.05, 0.05, flat(0x2b2f34, 0.4), 10), 0, 0.02, 0));
      tube.position.set(-0.62 + c * 0.31, 0.7 + row * 0.66, 0.36);
      cab.add(tube);
      (items.tubes ||= []).push(glass);
    }
    // meter panel per cabinet
    const meter = plate(1.4, 0.4, (g, W, H) => {
      g.fillStyle = '#20262b'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 4; i++) {
        g.fillStyle = '#f0e6d0'; g.beginPath(); g.arc(W * (0.15 + i * 0.24), H * 0.5, H * 0.3, Math.PI, 0); g.fill();
        g.strokeStyle = '#c94f38'; g.lineWidth = 5; g.beginPath();
        const a = Math.PI + ((i * 37) % 100) / 100 * Math.PI;
        g.moveTo(W * (0.15 + i * 0.24), H * 0.5);
        g.lineTo(W * (0.15 + i * 0.24) + Math.cos(a) * H * 0.26, H * 0.5 + Math.sin(a) * H * 0.26);
        g.stroke();
      }
    });
    meter.position.set(0, 0.38, 0.36); cab.add(meter);
    cab.position.set(-2.1 + r * 2.1, 0, -5.6);
    rack.add(cab);
  }
  G.add(rack);
  // patch cables between racks
  const cableCols = [0xc94f38, 0x2f9e9e, 0xe0b83c, 0x7a4a8a];
  items.cables = [];
  for (let i = 0; i < 6; i++) {
    const x0 = -2.4 + i * 0.5, x1 = x0 + 1.6 + (i % 2) * 0.5;
    const curve = new THREE.CatmullRomCurve3([
      V3(x0, 2.6 - (i % 3) * 0.4, -5.2), V3((x0 + x1) / 2, 1.9 - (i % 2) * 0.5, -4.6), V3(x1, 2.4 - (i % 2) * 0.6, -5.2),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.03, 8), flat(cableCols[i % 4], 0.55));
    tube.castShadow = true; G.add(tube);
    const pulse = sph(0.05, emissive(cableCols[i % 4], 2.0), 8);
    pulse.userData = { curve, phase: i * 0.17 };
    G.add(pulse); items.cables.push(pulse);
  }
  // Hollerith tabulator
  const hol = new THREE.Group();
  hol.add(at(box(1.4, 1.0, 0.9, flat(0x6b7a6a, 0.6)), 0, 0.5, 0));
  hol.add(at(box(1.46, 0.08, 0.96, flat(0x54604f, 0.55)), 0, 1.04, 0));
  const slot = box(0.7, 0.05, 0.12, flat(0x241a10, 0.6)); slot.position.set(0, 1.1, 0.2); hol.add(slot);
  const cardIn = box(0.5, 0.02, 0.36, flat(0xe8dcc0, 0.85)); cardIn.position.set(0, 1.14, 0.2); cardIn.rotation.x = -0.1; hol.add(cardIn);
  for (let i = 0; i < 4; i++) {
    const dial = plate(0.16, 0.16, (g, W) => {
      g.fillStyle = '#f0e6d0'; g.beginPath(); g.arc(W / 2, W / 2, W * 0.46, 0, 6.29); g.fill();
      g.strokeStyle = '#2b2620'; g.lineWidth = W * 0.05; g.stroke();
      g.lineWidth = W * 0.06; g.lineCap = 'round'; g.beginPath(); g.moveTo(W / 2, W / 2); g.lineTo(W * 0.68, W * 0.3); g.stroke();
    });
    dial.position.set(-0.5 + i * 0.33, 0.7, 0.46); hol.add(dial);
  }
  const hCrank = cyl(0.03, 0.03, 0.3, flat(0x3f454d, 0.4), 8);
  hCrank.rotation.z = Math.PI / 2; hCrank.position.set(0.85, 0.7, 0); hol.add(hCrank);
  hol.position.set(-3.9, 0, -3.0); hol.rotation.y = 0.5; G.add(hol);
  // Colossus tape deck
  const col = new THREE.Group();
  col.add(at(box(1.6, 1.5, 0.6, flat(0x586068, 0.6)), 0, 0.75, 0));
  const reel1 = cyl(0.34, 0.34, 0.05, flat(0xe8e2d4, 0.6), 20); reel1.rotation.x = Math.PI / 2;
  reel1.position.set(-0.45, 1.1, 0.33); col.add(reel1);
  const reel2 = cyl(0.26, 0.26, 0.05, flat(0xe8e2d4, 0.6), 20); reel2.rotation.x = Math.PI / 2;
  reel2.position.set(0.45, 1.1, 0.33); col.add(reel2);
  const tape = box(0.9, 0.14, 0.02, flat(0x2b2620, 0.7)); tape.position.set(0, 0.95, 0.35); col.add(tape);
  const rotors = [];
  for (let i = 0; i < 3; i++) {
    const rt = cyl(0.12, 0.12, 0.05, flat(0xc9a24e, 0.4), 14); rt.rotation.x = Math.PI / 2;
    rt.position.set(-0.4 + i * 0.4, 0.45, 0.33); col.add(rt); rotors.push(rt);
  }
  col.position.set(3.9, 0, -3.4); col.rotation.y = -0.45; G.add(col);
  // reel-to-reel deck on side table
  const deckT = table({ w: 1.5, d: 0.8, color: 0x5a5f66 });
  deckT.position.set(4.0, 0, -5.4); G.add(deckT);
  const deck = new THREE.Group();
  deck.add(at(box(1.2, 0.3, 0.7, flat(0x3f454d, 0.5)), 0, 0.15, 0));
  const dr1 = cyl(0.2, 0.2, 0.04, flat(0xd8d2c4, 0.6), 16); dr1.rotation.x = Math.PI / 2; dr1.position.set(-0.3, 0.36, 0); deck.add(dr1);
  const dr2 = cyl(0.2, 0.2, 0.04, flat(0xd8d2c4, 0.6), 16); dr2.rotation.x = Math.PI / 2; dr2.position.set(0.3, 0.36, 0); deck.add(dr2);
  deck.position.set(4.0, 0.7, -5.4); G.add(deck);
  // floor cable channel dressing
  G.add(at(box(9, 0.06, 0.5, flat(0x6f777e, 0.85)), 0, 0.03, -4.2));
  at0.hero = V3(0, 2.0, -5.6); at0.hollerith = V3(-3.9, 1.1, -3.0); at0.colossus = V3(3.9, 1.3, -3.4);
  // --- depth pass: cable spool + drum in front, tube rack deep, floor hazard tape ---
  const spool = new THREE.Group();
  spool.add(at(cyl(0.4, 0.4, 0.06, flat(0x4a5058, 0.7), 18), 0, 0.03, 0));
  spool.add(at(cyl(0.4, 0.4, 0.06, flat(0x4a5058, 0.7), 18), 0, 0.75, 0));
  spool.add(at(cyl(0.26, 0.26, 0.72, flat(0x2f6f9e, 0.55), 16), 0, 0.39, 0));
  spool.position.set(-4.4, 0, -1.0); G.add(spool);
  const drum = cyl(0.36, 0.4, 0.8, flat(0x8a9099, 0.5), 16); drum.position.set(4.4, 0.4, -1.2); G.add(drum);
  G.add(at(box(0.5, 0.012, 4.6, emissive(0xd8b64e, 0.5)), -3.0, 0.012, -3.6));
  G.add(at(box(0.5, 0.012, 4.6, emissive(0xd8b64e, 0.5)), 3.0, 0.012, -3.6));
  const tubeRack = new THREE.Group();
  tubeRack.add(at(box(1.6, 2.0, 0.4, flat(0x3c4148, 0.7)), 0, 1.0, 0));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) tubeRack.add(at(cyl(0.05, 0.05, 0.24, emissive([0xffc061, 0x8affd8, 0xff8a5a][(r + i) % 3], 1.2), 10), -0.6 + i * 0.3, 0.5 + r * 0.55, 0.24));
  tubeRack.position.set(-4.2, 0, -6.0); G.add(tubeRack);
  lacquer(G);
  return { group: G, at: at0, items, anim(t) {
    (items.tubes || []).forEach((tb, i) => { tb.material.emissiveIntensity = 1.1 + 0.7 * Math.abs(Math.sin(t * 3.1 + i * 1.7)); });
    reel1.rotation.z = t * 2.2; reel2.rotation.z = t * 3.0;
    rotors.forEach((r, i) => { r.rotation.z = t * (3 + i); });
    dr1.rotation.z = -t * 2.6; dr2.rotation.z = -t * 3.4;
    (items.cables || []).forEach((p) => { const u = (t * 0.35 + p.userData.phase) % 1; p.position.copy(p.userData.curve.getPoint(u)); });
    hCrank.rotation.x = t * 2;
  } };
}

// =================================================================== WORLD E
// From enormous machines to tiny chips — lab bench: wafer, 4004 die,
// transistor, oscilloscope, PCB wall, microscope.
export function buildE(scene) {
  const room = addRoom(scene, { kind: 'empty', w: 7.6, d: 5.4, h: 3.3, wall: 0xdfe8ee, floor: 'tile', window: true, light: true, seed: 3 });
  const G = room.group, at0 = { ...room.at }, items = { ...room.items };
  // PCB trace wall panel
  const pcb = plate(4.6, 2.4, (g, W, H) => {
    g.fillStyle = '#175c3a'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#d8c96a'; g.lineWidth = 7; g.lineCap = 'round';
    const r = rng(31);
    for (let i = 0; i < 46; i++) {
      let x = r() * W, y = r() * H;
      g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 4; s++) { if (r() < 0.5) x = Math.max(20, Math.min(W - 20, x + (r() < 0.5 ? -1 : 1) * (40 + r() * 90))); else y = Math.max(20, Math.min(H - 20, y + (r() < 0.5 ? -1 : 1) * (30 + r() * 70))); g.lineTo(x, y); }
      g.stroke();
      g.fillStyle = '#d8c96a'; g.beginPath(); g.arc(x, y, 9, 0, 6.29); g.fill();
    }
    g.fillStyle = '#0d3f27';
    for (let i = 0; i < 14; i++) { const x = 30 + (i % 7) * (W - 60) / 6, y = i < 7 ? 34 : H - 34; g.fillRect(x - 16, y - 12, 32, 24); }
  });
  pcb.position.set(0, 1.9, -5.32); G.add(pcb);
  // lab bench
  const bench = table({ w: 3.2, d: 1.2, color: 0xcfd6da });
  bench.position.set(0, 0, -3.6); G.add(bench);
  // HERO: 4004 chip with pin grid
  const chip = new THREE.Group();
  chip.add(at(box(0.6, 0.09, 0.26, flat(0x17181c, 0.45)), 0, 0.05, 0));
  const notch = cyl(0.035, 0.035, 0.1, flat(0x2b2d33, 0.5), 10); notch.position.set(-0.24, 0.06, 0); chip.add(notch);
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) {
    chip.add(at(box(0.03, 0.02, 0.09, flat(0xd8d8dc, 0.3)), -0.24 + i * 0.08, 0.03, s * 0.17));
  }
  const chipLabel = plate(0.4, 0.1, (g, W, H) => {
    g.fillStyle = '#17181c'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#c9ccd2'; g.font = `700 ${H * 0.55}px Cap, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('INTEL 4004', W / 2, H / 2);
  });
  chipLabel.rotation.x = -Math.PI / 2; chipLabel.position.set(0, 0.1, 0); chip.add(chipLabel);
  chip.position.set(-0.5, 0.75, -3.5); chip.rotation.y = 0.3; G.add(chip);
  // HERO 2: silicon wafer
  const wafer = new THREE.Group();
  const wafMat = new THREE.MeshPhysicalMaterial({ color: 0xb9c6d8, metalness: 0.9, roughness: 0.18, clearcoat: 1, iridescence: 0.6, iridescenceIOR: 1.4 });
  const waf = cyl(0.34, 0.34, 0.02, wafMat, 32);
  const wafGrid = plate(0.62, 0.62, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.strokeStyle = 'rgba(60,80,120,0.8)'; g.lineWidth = 4;
    for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * W / 8, H * 0.08); g.lineTo(i * W / 8, H * 0.92); g.stroke();
      g.beginPath(); g.moveTo(W * 0.08, i * H / 8); g.lineTo(W * 0.92, i * H / 8); g.stroke(); }
    g.fillStyle = 'rgba(90,120,180,0.35)';
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 3 === 0) g.fillRect(i * W / 8 + 6, j * H / 8 + 6, W / 8 - 12, H / 8 - 12);
  });
  wafGrid.material.transparent = true;
  const wafTop = new THREE.Mesh(new THREE.CircleGeometry(0.33, 32), wafGrid.material);
  wafTop.rotation.x = -Math.PI / 2; wafTop.position.y = 0.012;
  wafer.add(waf, wafTop);
  const waferStand = cyl(0.1, 0.13, 0.05, flat(0x5a616a, 0.5), 16); waferStand.position.y = -0.04; wafer.add(waferStand);
  wafer.position.set(0.45, 0.79, -3.4); wafer.rotation.z = 0.12; G.add(wafer);
  // transistor TO-92
  const tr = new THREE.Group();
  const body = cyl(0.07, 0.07, 0.12, flat(0x1b1c20, 0.4), 14); body.position.y = 0.1; tr.add(body);
  const flat2 = box(0.02, 0.12, 0.14, flat(0x1b1c20, 0.4)); flat2.position.set(0.07, 0.1, 0); tr.add(flat2);
  for (let i = -1; i <= 1; i++) tr.add(at(box(0.012, 0.16, 0.012, flat(0xd8d8dc, 0.3)), i * 0.035, 0.02, 0));
  tr.position.set(-1.1, 0.75, -3.3); G.add(tr);
  // oscilloscope with live wave
  const osc = new THREE.Group();
  osc.add(at(box(0.9, 0.6, 0.5, flat(0xc9cdd2, 0.55)), 0, 0.3, 0));
  const scope = plate(0.5, 0.36, (g, W, H) => {
    g.fillStyle = '#08131a'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(80,140,120,0.35)'; g.lineWidth = 2;
    for (let x = 0; x <= W; x += W / 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y <= H; y += H / 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  }, true);
  scope.position.set(0, 0.36, 0.26); osc.add(scope);
  for (let i = 0; i < 4; i++) { const knob = cyl(0.035, 0.035, 0.03, flat(0x3f454d, 0.4), 10); knob.rotation.x = Math.PI / 2; knob.position.set(-0.3 + i * 0.2, 0.1, 0.26); osc.add(knob); }
  osc.position.set(1.35, 0.75, -3.7); osc.rotation.y = -0.35; G.add(osc);
  items.scope = scope;
  // microscope
  const mic = new THREE.Group();
  mic.add(at(cyl(0.16, 0.2, 0.05, flat(0x3f454d, 0.5), 14), 0, 0.025, 0));
  mic.add(at(box(0.07, 0.5, 0.07, flat(0x3f454d, 0.5)), 0.1, 0.28, 0));
  const tube2 = cyl(0.05, 0.05, 0.3, flat(0x2b2f34, 0.4), 12);
  tube2.rotation.z = 0.5; tube2.position.set(0.02, 0.55, 0); mic.add(tube2);
  mic.add(at(cyl(0.07, 0.07, 0.02, flat(0xc9cdd2, 0.4), 12), -0.05, 0.1, 0));
  mic.position.set(-1.6, 0.75, -3.75); G.add(mic);
  // trays + solder + blue parts bins
  const tray = box(0.5, 0.05, 0.36, flat(0x2f6f9e, 0.7)); tray.position.set(0.9, 0.78, -3.15); G.add(tray);
  for (let i = 0; i < 5; i++) { const c = cyl(0.03, 0.03, 0.05, flat([0xc94f38, 0x2b2f34, 0xd8b64e][i % 3], 0.5), 10); c.position.set(0.75 + (i % 3) * 0.13, 0.83, -3.2 + Math.floor(i / 3) * 0.12); G.add(c); }
  // cleanroom sign strip
  const strip = plate(2.4, 0.3, (g, W, H) => {
    g.fillStyle = '#2f6f9e'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff'; g.font = `800 ${H * 0.55}px Cap, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('CLEANROOM · CLASS 100', W / 2, H / 2);
  });
  strip.position.set(0, 3.0, -5.32); G.add(strip);
  at0.hero = V3(0, 1.0, -3.5); at0.wafer = V3(0.45, 0.85, -3.4); at0.scope = V3(1.35, 1.1, -3.7);
  // --- depth pass: component trays + solder station in front, die poster on wall ---
  const trayE = new THREE.Group();
  for (let i = 0; i < 3; i++) trayE.add(at(box(0.7, 0.06, 0.5, flat(0xc9cdd2, 0.6)), 0, 0.04 + i * 0.09, 0));
  trayE.position.set(-3.1, 0, -1.1); G.add(trayE);
  const iron = new THREE.Group();
  iron.add(at(box(0.5, 0.04, 0.3, flat(0x8a9099, 0.6)), 0, 0.2, 0));
  iron.add(at(box(0.3, 0.1, 0.2, flat(0x3c4148, 0.5)), 0, 0.32, 0));
  iron.add(at(cyl(0.03, 0.03, 0.3, flat(0x2b3036, 0.5), 8), 0.1, 0.4, 0));
  iron.position.set(3.1, 0, -1.0); G.add(iron);
  const waferPoster = plate(1.0, 0.7, (g, W, H) => {
    g.fillStyle = '#1c2130'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#4affd8'; g.lineWidth = 3;
    for (let i = 0; i < 6; i++) { g.strokeRect(40 + i * 70, 60, 50, 50); g.beginPath(); g.moveTo(40 + i * 70, 170); g.lineTo(90 + i * 70, 260); g.stroke(); }
  });
  waferPoster.position.set(-2.8, 2.2, -5.26); G.add(waferPoster);
  lacquer(G);
  return { group: G, at: at0, items, anim(t) {
    wafer.rotation.y = t * 0.4;
    items.scope.draw((g, W, H) => {
      g.fillStyle = '#08131a'; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(80,140,120,0.35)'; g.lineWidth = 2;
      for (let x = 0; x <= W; x += W / 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      for (let y = 0; y <= H; y += H / 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.strokeStyle = '#5ef0a8'; g.lineWidth = 5; g.beginPath();
      for (let x = 0; x <= W; x += 4) { const y = H / 2 + Math.sin(x / W * 6.28 * 2 + t * 5) * H * 0.3 * Math.sin(x / W * 3.14); x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    });
    tr.rotation.y = Math.sin(t * 0.8) * 0.5;
  } };
}

// =================================================================== WORLD F
// The computer enters our homes — office: Altair with blinking LEDs,
// Apple II, IBM PC, Macintosh, floppies, coffee, blinds light.
export function buildF(scene) {
  const room = addRoom(scene, { kind: 'empty', w: 7.6, d: 5.6, h: 3.3, wall: 0xe8dcc8, floor: 'carpet', window: true, light: true, seed: 8 });
  const G = room.group, at0 = { ...room.at }, items = { ...room.items };
  // window blinds
  const blinds = plate(2.2, 1.6, (g, W, H) => {
    g.fillStyle = '#f4efe4'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#cfc7b4'; g.lineWidth = 10;
    for (let y = 8; y < H; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  });
  blinds.position.set(3.75, 2.0, -3.6); blinds.rotation.y = -Math.PI / 2; G.add(blinds);
  // main desk
  const d1 = desk({ w: 2.6, color: 0x8a6a45 });
  d1.position.set(-1.4, 0, -3.9); G.add(d1);
  // HERO: Altair 8800
  const alt = new THREE.Group();
  alt.add(at(box(1.0, 0.5, 0.7, flat(0x1d1f24, 0.55)), 0, 0.25, 0));
  alt.add(at(box(1.04, 0.06, 0.74, flat(0x14161a, 0.5)), 0, 0.53, 0));
  const altFace = plate(0.9, 0.36, (g, W, H) => {
    g.fillStyle = '#101216'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#2b2f36';
    for (let x = W * 0.05; x < W * 0.55; x += 14) g.fillRect(x, H * 0.12, 6, H * 0.76);
    g.fillStyle = '#0a0c0e'; g.fillRect(W * 0.6, H * 0.15, W * 0.34, H * 0.7);
  });
  altFace.position.set(0, 0.3, 0.36); alt.add(altFace);
  items.altLeds = [];
  for (let i = 0; i < 8; i++) {
    const l = led(i % 3 === 0 ? 0xff5a3c : 0xffb14a, 0.045);
    l.position.set(-0.4 + i * 0.075, 0.44, 0.37); alt.add(l); items.altLeds.push(l);
  }
  for (let i = 0; i < 8; i++) {
    const sw = box(0.03, 0.07, 0.03, flat(0xd8d8dc, 0.4));
    sw.position.set(-0.4 + i * 0.075, 0.14, 0.37); alt.add(sw);
  }
  alt.position.set(-2.1, 0.76, -4.1); alt.rotation.y = 0.18; G.add(alt);
  // HERO2: Apple II style machine with green prompt
  const app = new THREE.Group();
  app.add(at(box(0.9, 0.24, 0.78, flat(0xe0d6bc, 0.7)), 0, 0.12, 0));
  for (let i = 0; i < 8; i++) app.add(at(box(0.7, 0.015, 0.02, flat(0xc9bfa4, 0.7)), 0, 0.06 + i * 0.02, 0.39));
  const appMon = new THREE.Group();
  appMon.add(at(box(0.7, 0.6, 0.5, flat(0xe0d6bc, 0.7)), 0, 0.3, 0));
  const appScr = plate(0.5, 0.38, (g, W, H) => { g.fillStyle = '#0a1f0e'; g.fillRect(0, 0, W, H); }, true);
  appScr.position.set(0, 0.34, 0.26); appMon.add(appScr);
  appMon.position.set(0, 0.24, -0.1); app.add(appMon);
  items.appScr = appScr;
  const appKey = box(0.66, 0.05, 0.24, flat(0xd8cdb2, 0.7)); appKey.position.set(0, 0.03, 0.55); app.add(appKey);
  app.position.set(-0.4, 0.76, -4.0); app.rotation.y = -0.1; G.add(app);
  // HERO3: IBM PC beige box
  const ibm = new THREE.Group();
  ibm.add(at(box(0.9, 0.3, 0.7, flat(0xdcd4c0, 0.7)), 0, 0.15, 0));
  const ibmScr = plate(0.46, 0.34, (g, W, H) => {
    g.fillStyle = '#1a2c8a'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e8ecff'; g.font = `700 ${H * 0.16}px monospace`;
    g.fillText('IBM Personal Computer', W * 0.08, H * 0.24);
    g.fillText('DOS V1.0', W * 0.08, H * 0.46);
    g.fillRect(W * 0.08, H * 0.62, W * 0.08, H * 0.12);
  }, true);
  const ibmMon = new THREE.Group();
  ibmMon.add(at(box(0.62, 0.54, 0.46, flat(0xdcd4c0, 0.7)), 0, 0.27, 0));
  ibmScr.position.set(0, 0.3, 0.24); ibmMon.add(ibmScr);
  ibmMon.position.set(0, 0.3, -0.05); ibm.add(ibmMon);
  const ibmKey = box(0.6, 0.05, 0.22, flat(0xcfc7b2, 0.7)); ibmKey.position.set(0, 0.03, 0.5); ibm.add(ibmKey);
  ibm.position.set(1.15, 0.76, -4.05); ibm.rotation.y = 0.14; G.add(ibm);
  // HERO4: Macintosh all-in-one
  const mac = new THREE.Group();
  mac.add(at(box(0.56, 0.7, 0.5, flat(0xe6ddc8, 0.7)), 0, 0.35, 0));
  const macScr = plate(0.36, 0.28, (g, W, H) => {
    g.fillStyle = '#c9c9c9'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#2b2b2b'; g.fillRect(0, 0, W, H * 0.14);
    g.fillStyle = '#fff'; g.font = `700 ${H * 0.1}px Cap, sans-serif`; g.textAlign = 'left';
    g.fillText('File  Edit  View', W * 0.04, H * 0.1);
    g.fillStyle = '#f4f4f4'; g.fillRect(W * 0.1, H * 0.28, W * 0.8, H * 0.56);
    g.strokeStyle = '#2b2b2b'; g.lineWidth = 3; g.strokeRect(W * 0.1, H * 0.28, W * 0.8, H * 0.56);
    g.fillStyle = '#2b2b2b'; g.font = `700 ${H * 0.13}px Cap, sans-serif`;
    g.fillText('Hello.', W * 0.16, H * 0.5);
  }, true);
  macScr.position.set(0, 0.42, 0.26); mac.add(macScr);
  const slot2 = box(0.3, 0.03, 0.02, flat(0x8a8578, 0.6)); slot2.position.set(0, 0.1, 0.26); mac.add(slot2);
  mac.position.set(2.3, 0.76, -4.15); mac.rotation.y = -0.22; G.add(mac);
  // floppies, mug, phone, plant, shelf manuals
  const flopCols = [0x2b2f34, 0xc94f38, 0x2f6f9e];
  for (let i = 0; i < 3; i++) { const f = box(0.28, 0.02, 0.3, flat(flopCols[i], 0.6)); f.position.set(-2.6 + i * 0.1, 0.78 + i * 0.025, -3.5); f.rotation.y = 0.2 + i * 0.25; G.add(f); }
  const mug = cyl(0.07, 0.06, 0.14, flat(0xf4f1ea, 0.4), 14); mug.position.set(0.35, 0.83, -3.4); G.add(mug);
  const mugH = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 8, 14), flat(0xf4f1ea, 0.4));
  mugH.position.set(0.43, 0.84, -3.4); mugH.rotation.y = Math.PI / 2; G.add(mugH);
  const dp = deskPhone({ color: 0x3f454d }); dp.position.set(0.9, 0.76, -4.35); G.add(dp);
  const pl2 = plant({ h: 1.1 }); pl2.position.set(-3.3, 0, -5.0); G.add(pl2);
  const man = new THREE.Group();
  man.add(at(box(1.5, 0.07, 0.34, flat(0x8a6a45, 0.8)), 0, 0, 0));
  const manCols = [0xa8483c, 0x2f6f9e, 0x4d7a3a, 0xc9a24e];
  for (let i = 0; i < 5; i++) man.add(at(box(0.2, 0.3, 0.26, flat(manCols[i % 4], 0.85)), -0.55 + i * 0.26, 0.19, 0));
  man.position.set(-3.3, 1.4, -5.35); G.add(man);
  at0.hero = V3(-0.6, 1.2, -4.0); at0.altair = V3(-2.1, 1.1, -4.1); at0.mac = V3(2.3, 1.3, -4.15);
  // --- depth pass: laundry + fern in front, family photo grid on wall ---
  const laun = cyl(0.32, 0.26, 0.5, flat(0xc9cdd2, 0.9), 14); laun.position.set(-3.1, 0.25, -1.0); G.add(laun);
  const fern = new THREE.Group();
  fern.add(at(cyl(0.2, 0.16, 0.3, flat(0xb0703c, 0.85), 12), 0, 0.15, 0));
  for (let i = 0; i < 7; i++) { const fr = box(0.7, 0.04, 0.16, flat(i % 2 ? 0x4d7a3a : 0x5f8f46, 0.85)); fr.position.set(Math.cos(i * 0.9) * 0.28, 0.5 + (i % 3) * 0.1, Math.sin(i * 0.9) * 0.28); fr.rotation.y = i * 0.9; fr.rotation.z = -0.5; fern.add(fr); }
  fern.position.set(3.1, 0, -1.2); G.add(fern);
  const photos = new THREE.Group();
  const phc = [0xa8483c, 0x2f6f9e, 0xc9a24e, 0x4d7a3a];
  for (let i = 0; i < 4; i++) { const im = box(0.26, 0.2, 0.035, flat(phc[i], 0.8)); im.position.set((i % 2) * 0.5, Math.floor(i / 2) * 0.4, 0.02); photos.add(im); const fr2 = box(0.34, 0.28, 0.03, flat(0xf2e7cf, 0.9)); fr2.position.set((i % 2) * 0.5, Math.floor(i / 2) * 0.4, 0); photos.add(fr2); }
  photos.position.set(1.8, 1.9, -5.32); G.add(photos);
  lacquer(G);
  return { group: G, at: at0, items, anim(t) {
    items.altLeds.forEach((l, i) => { l.material.emissiveIntensity = ((Math.floor(t * 6) + i * 3) % 5) < 3 ? 1.6 : 0.25; });
    const blink = Math.floor(t * 2.4) % 2 === 0;
    items.appScr.draw((g, W, H) => {
      g.fillStyle = '#0a1f0e'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#5ef08a'; g.font = `700 ${H * 0.14}px monospace`;
      g.fillText('APPLE ][', W * 0.08, H * 0.2);
      g.fillText('>', W * 0.08, H * 0.44);
      if (blink) g.fillRect(W * 0.2, H * 0.36, W * 0.08, H * 0.12);
    });
    macScr.material.map && (macScr.material.emissiveIntensity = 1);
  } };
}

// =================================================================== WORLD G
// Connecting the world — night network yard: server racks, globe, fiber
// arcs with travelling light, hub nodes, smartphone, world map.
export function buildG(scene) {
  const G = new THREE.Group(); scene.add(G);
  G.add(groundPlane(30, 30, groundTex('#23272e', ['#2b313a', '#1a1e24', '#333a44'], 21)));
  // distant city silhouette
  const cityM = flat(0x12151b, 0.9);
  for (let i = 0; i < 9; i++) {
    const h = 2 + ((i * 37) % 5);
    G.add(at(box(1.6 + (i % 3) * 0.5, h, 1.4, cityM), -10 + i * 2.6, h / 2, -12 - (i % 2) * 2));
  }
  // HERO: globe on a stand
  const globe = new THREE.Group();
  const earthTex = (() => {
    const c = canvas(512, 256), g = c.getContext('2d'), r = rng(7);
    g.fillStyle = '#1c4f8a'; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#3f7a46';
    for (let i = 0; i < 26; i++) { const x = r() * 512, y = 40 + r() * 176; g.beginPath(); g.ellipse(x, y, 20 + r() * 46, 12 + r() * 26, r() * 3, 0, 6.29); g.fill(); }
    g.fillStyle = '#e8eef4';
    for (let i = 0; i < 6; i++) { const x = r() * 512; g.beginPath(); g.ellipse(x, i % 2 ? 18 : 240, 40 + r() * 50, 12, 0, 0, 6.29); g.fill(); }
    return ctex(c);
  })();
  const earth = new THREE.Mesh(new THREE.SphereGeometry(0.9, 28, 18),
    new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.6 }));
  earth.castShadow = true; globe.add(earth);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.94, 28, 18),
    new THREE.MeshBasicMaterial({ color: 0x6fc3ff, transparent: true, opacity: 0.14, side: THREE.BackSide, toneMapped: false }));
  globe.add(halo);
  globe.add(at(cyl(0.06, 0.1, 0.5, flat(0x8a9099, 0.4), 12), 0, -1.15, 0));
  globe.add(at(cyl(0.4, 0.46, 0.08, flat(0x5a616a, 0.5), 18), 0, -1.42, 0));
  globe.position.set(0, 1.55, -4.0); globe.rotation.z = 0.41; G.add(globe);
  // server racks with LED rows
  const racks = [];
  itemsRack: {
    for (let i = 0; i < 3; i++) {
      const rk = new THREE.Group();
      rk.add(at(box(1.2, 2.4, 0.8, flat(0x1a1e25, 0.6)), 0, 1.2, 0));
      rk.add(at(box(1.26, 0.08, 0.86, flat(0x10131a, 0.55)), 0, 2.42, 0));
      const leds = [];
      for (let row = 0; row < 8; row++) for (let c = 0; c < 4; c++) {
        const l = led((row + c) % 3 ? 0x37d67a : 0x5ab4ff, 0.05);
        l.position.set(-0.42 + c * 0.26, 0.35 + row * 0.26, 0.42); rk.add(l); leds.push(l);
      }
      const vent = plate(1.0, 0.5, (g, W, H) => {
        g.fillStyle = '#0d1015'; g.fillRect(0, 0, W, H);
        g.strokeStyle = '#22272e'; g.lineWidth = 8;
        for (let y = 10; y < H; y += 22) { g.beginPath(); g.moveTo(6, y); g.lineTo(W - 6, y); g.stroke(); }
      });
      vent.position.set(0, 2.0, 0.41); rk.add(vent);
      rk.position.set(-4.4 + i * 2.2, 0, -6.2 + (i % 2) * 0.5);
      rk.rotation.y = (i - 1) * 0.12;
      G.add(rk); racks.push({ rk, leds });
    }
  }
  // fiber arcs with travelling pulses
  const fibers = [];
  const fiberCols = [0x5ab4ff, 0x37d67a, 0xc96aff, 0xffb14a];
  for (let i = 0; i < 5; i++) {
    const a0 = -5 + i * 1.2, a1 = a0 + 3.4;
    const curve = new THREE.CatmullRomCurve3([
      V3(a0, 0.1, -2.2 - (i % 2)), V3((a0 + a1) / 2, 1.6 + (i % 3) * 0.5, -3.4), V3(a1, 0.1, -4.6 + (i % 2)),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.028, 8),
      new THREE.MeshStandardMaterial({ color: 0x2b313a, emissive: fiberCols[i], emissiveIntensity: 0.5, toneMapped: false }));
    G.add(tube);
    const pulse = sph(0.07, emissive(fiberCols[i], 2.4), 10);
    pulse.userData = { curve, phase: i * 0.2 };
    G.add(pulse); fibers.push(pulse);
  }
  // hub nodes
  const hubs = [];
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * 6.28;
    const hx = Math.cos(a) * 4.6, hz = -4.0 + Math.sin(a) * 2.6;
    G.add(at(cyl(0.04, 0.06, 0.9, flat(0x3f454d, 0.5), 8), hx, 0.45, hz));
    const node = sph(0.12, emissive(0x5ab4ff, 1.8), 12);
    node.position.set(hx, 0.98, hz); G.add(node); hubs.push(node);
  }
  // smartphone on a pedestal
  const ped = cyl(0.34, 0.4, 0.9, flat(0x2b313a, 0.6), 16); ped.position.set(3.4, 0.45, -2.6); G.add(ped);
  const phone = new THREE.Group();
  phone.add(at(box(0.4, 0.76, 0.05, flat(0x10131a, 0.4)), 0, 0, 0));
  const phScr = plate(0.34, 0.66, (g, W, H) => {
    g.fillStyle = '#0e1622'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#5ab4ff';
    for (let i = 0; i < 6; i++) { g.globalAlpha = 0.5 + (i % 2) * 0.5; g.beginPath(); g.arc(W * (0.3 + (i % 2) * 0.4), H * (0.15 + i * 0.14), W * 0.09, 0, 6.29); g.fill(); }
    g.globalAlpha = 1;
    g.strokeStyle = '#37d67a'; g.lineWidth = 4; g.beginPath();
    g.moveTo(W * 0.3, H * 0.29); g.lineTo(W * 0.7, H * 0.43); g.moveTo(W * 0.7, H * 0.43); g.lineTo(W * 0.3, H * 0.57);
    g.moveTo(W * 0.3, H * 0.57); g.lineTo(W * 0.3, H * 0.71); g.stroke();
  }, true);
  phScr.position.z = 0.03; phone.add(phScr);
  phone.position.set(3.4, 1.4, -2.6); phone.rotation.set(-0.35, -0.3, 0); G.add(phone);
  // world map panel
  const map = plate(2.6, 1.4, (g, W, H) => {
    g.fillStyle = '#0e141f'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#28425e';
    const blobs = [[0.18, 0.35, 0.1, 0.14], [0.24, 0.6, 0.06, 0.16], [0.47, 0.3, 0.08, 0.1], [0.52, 0.5, 0.07, 0.16], [0.7, 0.35, 0.12, 0.12], [0.79, 0.65, 0.06, 0.06]];
    for (const [x, y, rx, ry] of blobs) { g.beginPath(); g.ellipse(x * W, y * H, rx * W, ry * H, 0.3, 0, 6.29); g.fill(); }
    g.strokeStyle = '#5ab4ff'; g.lineWidth = 3; g.setLineDash([8, 8]);
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(W * (0.2 + i * 0.12), H * 0.35); g.quadraticCurveTo(W * 0.5, H * (0.1 + i * 0.06), W * (0.75 - i * 0.05), H * 0.4); g.stroke(); }
    g.setLineDash([]);
    g.fillStyle = '#37d67a';
    for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(W * (0.15 + ((i * 53) % 80) / 100), H * (0.25 + ((i * 31) % 55) / 100), 6, 0, 6.29); g.fill(); }
  }, true);
  map.position.set(-4.6, 2.2, -4.6); map.rotation.y = 0.5; G.add(map);
  // yard dressing: cable ducts + antenna mast
  G.add(at(box(10, 0.1, 0.4, flat(0x2b313a, 0.8)), 0, 0.05, -1.2));
  const mast = cyl(0.05, 0.08, 4.4, flat(0x5a616a, 0.5), 8); mast.position.set(6.2, 2.2, -6.0); G.add(mast);
  const beacon = sph(0.09, emissive(0xff5a3c, 2.2), 10); beacon.position.set(6.2, 4.45, -6.0); G.add(beacon);
  // --- depth pass: fiber coil + junction post in front, moon and far towers above ---
  const coil = new THREE.Group();
  for (let i = 0; i < 3; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4 - i * 0.08, 0.05, 8, 22), flat(0x2f6f9e, 0.5)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.06 + i * 0.09; coil.add(ring); }
  coil.position.set(-5.2, 0, 0.5); G.add(coil);
  const post = new THREE.Group();
  post.add(at(box(0.3, 1.7, 0.3, flat(0x4a5058, 0.7)), 0, 0.85, 0));
  post.add(at(led(0x4affd8, 0.12), 0, 1.5, 0.17));
  post.position.set(5.2, 0, 0.2); G.add(post);
  const moon = sph(1.0, emissive(0xf4f6ff, 0.7), 18); moon.position.set(-11, 11, -19); G.add(moon);
  G.add(at(box(2.6, 5.0, 1.4, flat(0x161a22, 0.9)), 12, 2.5, -15));
  G.add(at(box(2.0, 7.0, 1.4, flat(0x12151b, 0.9)), -15, 3.5, -16));
  lacquer(G);
  const at0 = { hero: V3(0, 1.6, -4.0), racks: V3(-2.2, 1.6, -6.0), phone: V3(3.4, 1.4, -2.6), map: V3(-4.6, 2.2, -4.6) };
  return { group: G, at: at0, items: { fibers, hubs, racks, beacon, ball: earth }, anim(t) {
    earth.rotation.y = t * 0.22;
    fibers.forEach((p) => { const u = (t * 0.32 + p.userData.phase) % 1; p.position.copy(p.userData.curve.getPoint(u)); });
    hubs.forEach((n, i) => { n.material.emissiveIntensity = 1.2 + Math.sin(t * 2.4 + i * 1.3) * 0.8; });
    racks.forEach(({ leds }, ri) => leds.forEach((l, i) => { l.material.emissiveIntensity = ((Math.floor(t * 8) + i + ri * 3) % 7) < 5 ? 1.5 : 0.2; }));
    beacon.material.emissiveIntensity = Math.sin(t * 4) > 0 ? 2.4 : 0.2;
  } };
}

// =================================================================== WORLD H
// The age of AI — night server hall: neural-net sculpture with travelling
// pulses, chat hologram that types itself, robot hand, rising data streams.
export function buildH(scene) {
  const room = addRoom(scene, { kind: 'empty', w: 10, d: 6.6, h: 4.6, wall: 0x1c2130, floor: 'tile', window: false, light: false, night: true, seed: 5 });
  const G = room.group, at0 = { ...room.at }, items = { ...room.items };
  // floor glow strips
  for (const x of [-3.5, 0, 3.5]) G.add(at(box(0.14, 0.02, 5.6, emissive(0x4a6cff, 1.4)), x, 0.02, -3.2));
  // server columns
  const cols = [];
  for (let i = 0; i < 4; i++) {
    const cab = new THREE.Group();
    cab.add(at(box(1.3, 3.6, 0.9, flat(0x12151c, 0.6)), 0, 1.8, 0));
    const strip = box(0.1, 3.2, 0.04, emissive(0x4affd8, 1.6));
    strip.position.set(-0.5, 1.8, 0.47); cab.add(strip);
    const strip2 = box(0.1, 3.2, 0.04, emissive(0xc96aff, 1.6));
    strip2.position.set(0.5, 1.8, 0.47); cab.add(strip2);
    const mini = [];
    for (let r = 0; r < 10; r++) { const l = led(r % 2 ? 0x4affd8 : 0xffb14a, 0.05); l.position.set(-0.2 + (r % 3) * 0.2, 0.5 + r * 0.3, 0.47); cab.add(l); mini.push(l); }
    cab.position.set(-4.2 + i * 2.6, 0, -6.0 + (i % 2) * 0.4);
    cab.rotation.y = (i % 2 ? -1 : 1) * 0.08;
    G.add(cab); cols.push({ cab, strip, strip2, mini });
  }
  // HERO: neural network sculpture — 4-6-4 nodes with links
  const net = new THREE.Group();
  const layers = [4, 6, 4], spacing = 1.0;
  const nodes = [], links = [];
  const nodeMat = () => new THREE.MeshStandardMaterial({ color: 0x182030, emissive: 0x4affd8, emissiveIntensity: 0.8, toneMapped: false, roughness: 0.4 });
  const posOf = (li, ni) => {
    const n = layers[li], y = (ni - (n - 1) / 2) * spacing * 0.62;
    return V3((li - 1) * 1.35, y + 2.0, -5.0);
  };
  for (let li = 0; li < 3; li++) {
    nodes[li] = [];
    for (let ni = 0; ni < layers[li]; ni++) {
      const nd = sph(0.14, nodeMat(), 14);
      nd.position.copy(posOf(li, ni));
      net.add(nd); nodes[li].push(nd);
      if (li < 2) for (let nj = 0; nj < layers[li + 1]; nj++) {
        const a = posOf(li, ni), b = posOf(li + 1, nj);
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const len = a.distanceTo(b);
        const link = cyl(0.016, 0.016, len, flat(0x2b3a55, 0.5), 6);
        link.position.copy(mid);
        link.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize());
        net.add(link); links.push({ link, li, ni, nj });
      }
    }
  }
  net.position.set(0.4, 0, 0.6);
  G.add(net);
  // HERO2: chat hologram panel
  const chat = plate(2.4, 1.6, () => {}, true);
  chat.material.transparent = true; chat.material.opacity = 0.96;
  chat.position.set(-2.6, 2.3, -3.4); chat.rotation.y = 0.35; G.add(chat);
  items.chat = chat;
  const chatFrame = box(2.5, 1.7, 0.05, flat(0x2b3a55, 0.5));
  chatFrame.position.set(-2.6, 2.3, -3.47); chatFrame.rotation.y = 0.35; G.add(chatFrame);
  // HERO3: robot hand reaching
  const hand = new THREE.Group();
  const skin = new THREE.MeshPhysicalMaterial({ color: 0xd8dce2, metalness: 0.85, roughness: 0.25, clearcoat: 1 });
  hand.add(at(box(0.5, 0.62, 0.18, skin), 0, 0.31, 0));
  hand.add(at(box(0.34, 0.5, 0.16, skin), 0, 0.75, 0.02));
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Group();
    f.add(at(box(0.09, 0.3, 0.1, skin), 0, 0.15, 0));
    const tip = new THREE.Group();
    tip.add(at(box(0.08, 0.22, 0.09, skin), 0, 0.11, 0));
    tip.position.y = 0.3; f.add(tip);
    f.position.set(-0.17 + i * 0.115, 1.0, 0.04);
    hand.add(f); fingers.push({ f, tip });
  }
  const thumb = new THREE.Group();
  thumb.add(at(box(0.1, 0.26, 0.1, skin), 0, 0.13, 0));
  thumb.position.set(-0.3, 0.5, 0.06); thumb.rotation.z = 0.9; hand.add(thumb);
  hand.position.set(3.2, 0.9, -3.6); hand.rotation.y = -0.5; G.add(hand);
  const handBase = cyl(0.3, 0.36, 0.9, flat(0x1a1e25, 0.5), 16); handBase.position.set(3.2, 0.45, -3.6); G.add(handBase);
  // data streams (rising chips)
  const streams = [];
  for (let i = 0; i < 26; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x4affd8, emissive: i % 2 ? 0x4affd8 : 0xc96aff, emissiveIntensity: 1.8, toneMapped: false }));
    m.userData = { x: -4.5 + ((i * 97) % 100) / 100 * 9, z: -5.6 + ((i * 53) % 100) / 100 * 4.4, speed: 0.5 + ((i * 31) % 100) / 160, off: ((i * 71) % 100) / 100 };
    G.add(m); streams.push(m);
  }
  // hanging sign
  const aiStrip = plate(2.6, 0.4, (g, W, H) => {
    g.fillStyle = '#0e141f'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#4affd8'; g.lineWidth = 6; g.strokeRect(4, 4, W - 8, H - 8);
    g.fillStyle = '#e8ecff'; g.font = `800 ${H * 0.5}px Cap, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('NEURAL NETWORKS', W / 2, H / 2);
  }, true);
  aiStrip.position.set(2.4, 3.9, -6.2); G.add(aiStrip);
  // dim fills so the hall reads
  const fill = new THREE.PointLight(0x6f8cff, 10, 16, 1.4); fill.position.set(0, 3.6, -3.0); G.add(fill);
  const fill2 = new THREE.PointLight(0x4affd8, 6, 12, 1.6); fill2.position.set(-2.6, 2.4, -3.0); G.add(fill2);
  at0.hero = V3(0.4, 2.0, -4.4); at0.chat = V3(-2.6, 2.3, -3.4); at0.hand = V3(3.2, 1.8, -3.6);
  // --- depth pass: server blade cart + cooling pipe in front, floor light seam ---
  const blade = new THREE.Group();
  blade.add(at(box(1.4, 1.5, 0.7, flat(0x232833, 0.6)), 0, 0.75, 0));
  for (let i = 0; i < 4; i++) blade.add(at(box(1.2, 0.06, 0.05, emissive(i % 2 ? 0x6f8cff : 0x4affd8, 1.0)), 0, 0.35 + i * 0.3, 0.37));
  blade.position.set(-4.4, 0, -1.1); G.add(blade);
  const cool = new THREE.Group();
  cool.add(at(cyl(0.16, 0.16, 1.6, flat(0x4a5058, 0.5), 12), 0, 0.8, 0));
  cool.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.14, 10, 18, Math.PI), flat(0x5a616a, 0.5)), 0, 1.6, 0));
  cool.position.set(4.4, 0, -1.2); G.add(cool);
  G.add(at(box(7, 0.05, 0.12, emissive(0x6f8cff, 0.8)), 0, 0.03, -6.05));
  lacquer(G);
  const chatLines = ['How can I help?', 'Write me a poem', 'About the history', 'of computation...', 'From beads to AI,', 'in one breath.'];
  return { group: G, at: at0, items, anim(t) {
    nodes.forEach((layer, li) => layer.forEach((nd, ni) => {
      nd.material.emissiveIntensity = 0.6 + 0.9 * Math.max(0, Math.sin(t * 2.6 - li * 1.2 - ni * 0.45));
      nd.scale.setScalar(1 + 0.12 * Math.max(0, Math.sin(t * 2.6 - li * 1.2 - ni * 0.45)));
    }));
    links.forEach(({ link, li, ni, nj }) => {
      link.material.emissive = link.material.emissive || new THREE.Color();
      link.material.emissive.setHex(0x2b3a55);
      const p = Math.sin(t * 2.6 - li * 1.2 - ni * 0.45 - 0.6);
      link.material.emissiveIntensity = p > 0.7 ? 1.6 : 0.4;
      if (p > 0.7) link.material.emissive.setHex(0x4affd8);
    });
    cols.forEach(({ strip, strip2, mini }, ci) => {
      strip.material.emissiveIntensity = 1.2 + Math.sin(t * 3 + ci) * 0.6;
      strip2.material.emissiveIntensity = 1.2 + Math.sin(t * 3 + ci + 2) * 0.6;
      mini.forEach((l, i) => { l.material.emissiveIntensity = ((Math.floor(t * 9) + i * 5 + ci) % 8) < 6 ? 1.5 : 0.15; });
    });
    streams.forEach((m) => {
      const u = (t * m.userData.speed * 0.35 + m.userData.off) % 1;
      m.position.set(m.userData.x, 0.2 + u * 4.2, m.userData.z);
      m.material.emissiveIntensity = 2.2 * (1 - Math.abs(u - 0.5) * 1.6);
      m.rotation.y = t * 2 + m.userData.off * 6;
    });
    fingers.forEach(({ f, tip }, i) => {
      f.rotation.x = Math.sin(t * 1.4 + i * 0.5) * 0.12 - 0.15;
      tip.rotation.x = Math.max(0, Math.sin(t * 1.4 + i * 0.5 + 1)) * 0.3;
    });
    hand.rotation.y = -0.5 + Math.sin(t * 0.7) * 0.1;
    // chat types itself, line by line
    const shown = Math.min(chatLines.length, Math.floor(t * 1.6) % (chatLines.length + 4));
    items.chat.draw((g, W, H) => {
      g.fillStyle = 'rgba(14,20,31,0.92)'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#1a2740'; g.fillRect(0, 0, W, H * 0.14);
      g.fillStyle = '#4affd8'; g.beginPath(); g.arc(W * 0.05, H * 0.07, H * 0.035, 0, 6.29); g.fill();
      g.fillStyle = '#e8ecff'; g.font = `700 ${H * 0.07}px Cap, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('assistant', W * 0.1, H * 0.072);
      g.font = `600 ${H * 0.085}px Cap, sans-serif`;
      for (let i = 0; i < shown; i++) {
        g.fillStyle = i % 2 ? '#9fd4ff' : '#e8ecff';
        g.fillText(chatLines[i], W * 0.07, H * (0.26 + i * 0.13));
      }
      if (Math.floor(t * 2.4) % 2 === 0 && shown < chatLines.length + 1) {
        g.fillStyle = '#4affd8';
        const lastY = H * (0.26 + Math.min(shown, chatLines.length - 1) * 0.13);
        g.fillRect(W * 0.07 + g.measureText(chatLines[Math.min(shown, chatLines.length - 1)]).width + 8, lastY - H * 0.04, W * 0.02, H * 0.08);
      }
    });
  } };
}

// ------------------------------------------------------------- stage moods
export const WORLD_META = {
  A: { build: buildA, mood: 'day', where: 'outdoor', fov: 46, halfW: 9.5, zMin: -4.5 },
  B: { build: buildB, mood: 'day', where: 'indoor', fov: 46, halfW: 3.4, zMin: -4.6 },
  C: { build: buildC, mood: 'day', where: 'indoor', fov: 47, halfW: 3.7, zMin: -4.9 },
  D: { build: buildD, mood: 'dusk', where: 'indoor', fov: 47, halfW: 4.6, zMin: -5.8 },
  E: { build: buildE, mood: 'day', where: 'indoor', fov: 45, halfW: 3.4, zMin: -4.4 },
  F: { build: buildF, mood: 'day', where: 'indoor', fov: 46, halfW: 3.4, zMin: -4.6 },
  G: { build: buildG, mood: 'night', where: 'outdoor', fov: 47, halfW: 5.5, zMin: -5.0 },
  H: { build: buildH, mood: 'night', where: 'indoor', fov: 47, halfW: 4.6, zMin: -6.0 },
};

// The house look (same ink/paint contract as the toolkit template).
export const LOOK = {
  indoor: { ink: 1.0, inkWidth: [3.6, 1.6], inkCrease: [48, 62], inkId: 0.6, ao: 0.7, aoRadius: 0.4, bloom: 0.9, vignette: [0.18, 0.42] },
  outdoor: { ink: 0.95, inkWidth: [3.0, 1.4], inkCrease: null, vignette: [0.14, 0.45] },
};
export const withLook = (mood, where = 'indoor') => ({ ...MOODS[mood], name: mood, paint: { ...MOODS[mood].paint, ...LOOK[where] } });
