// Set dressing (rev 2 "add more detail"): sky clouds, meadow floor life (clover, pebbles,
// mushrooms, dandelion clocks, tinted grass), two butterflies, honey drips on comb A, and the
// boardwalk's wood-grain planks, honey jars, potted flowers and bunting.
// Anti-flicker rules used throughout: fine pattern lives in mip-mapped textures (never in
// hair-thin geometry), cut-outs use alphaTest (no sort-order popping), translucent sprites get
// fixed renderOrders, nothing is coplanar, and motion frequencies stay far below 12 Hz.
import {T, mat, mesh, ball, box, rod, batch} from './kit.js';
import {canvasTex} from './textures.js';
import {DECK_Y as Y, STATIONS as S, R, DEPTH, latticeCells, LEAF} from './layout.js';
import {hash, clamp} from '../direction/math.js';

const LOW = new T.SphereGeometry(1, 10, 7);
const lball = (p, m, pos, s) => mesh(p, LOW, m, pos, Array.isArray(s) ? s : [s, s, s]);

// ------------------------------------------------------------------ textures
const cloudTex = (seed) => canvasTex('cloud' + seed, 512, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (let i = 0; i < 34; i++) {
    const u = hash(i, seed), v = hash(i, seed + 1), x = w * (.14 + .72 * u), y = h * (.62 - .3 * Math.sin(u * Math.PI) * (.4 + .6 * v));
    const r = h * (.14 + .18 * hash(i, seed + 2) * Math.sin(u * Math.PI + .3));
    const grd = g.createRadialGradient(x, y - r * .25, r * .1, x, y, r);
    grd.addColorStop(0, 'rgba(255,255,255,.95)'); grd.addColorStop(.6, 'rgba(250,250,252,.75)'); grd.addColorStop(1, 'rgba(235,240,248,0)');
    g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  const base = g.createLinearGradient(0, h * .55, 0, h);            // soft grey belly, flat-ish base
  base.addColorStop(0, 'rgba(255,255,255,0)'); base.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = base; g.fillRect(0, h * .55, w, h * .45);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(170,185,205,.18)'; g.fillRect(0, h * .5, w, h * .5);
  g.globalCompositeOperation = 'source-over';
});
export const deckTex = () => canvasTex('deck', 1024, 256, (g, w, h) => {
  // 4 planks per tile across x (2.4 units each); grain runs along z (the plank length)
  const tones = ['#d9a95c', '#d2a056', '#ddb066', '#cf9c50'];
  for (let p = 0; p < 4; p++) {
    const x0 = p * w / 4; g.fillStyle = tones[p]; g.fillRect(x0, 0, w / 4, h);
    for (let i = 0; i < 26; i++) {                                   // grain streaks (soft, wide -> no shimmer)
      const x = x0 + 8 + hash(p, i, 1) * (w / 4 - 16);
      g.strokeStyle = `rgba(${120 + hash(p, i, 2) * 40},${78 + hash(p, i, 3) * 30},40,${.12 + hash(p, i, 4) * .14})`;
      g.lineWidth = 2 + hash(p, i, 5) * 3; g.beginPath(); g.moveTo(x, 0);
      for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y / 40 + i) * 3 * hash(p, i, 6), y);
      g.stroke();
    }
    if (hash(p, 9) > .4) {                                           // a knot
      const kx = x0 + 40 + hash(p, 10) * (w / 4 - 80), ky = 40 + hash(p, 11) * (h - 80);
      g.fillStyle = 'rgba(110,70,35,.45)'; g.beginPath(); g.ellipse(kx, ky, 9, 14, 0, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = 'rgba(70,45,22,.55)'; g.fillRect(x0, 0, 5, h);       // seam shadow (texture, mip-mapped)
    g.fillStyle = 'rgba(255,230,180,.25)'; g.fillRect(x0 + 5, 0, 3, h);
    g.fillStyle = 'rgba(60,50,45,.7)';                                // nail heads
    for (const y of [h * .12, h * .88]) for (const dx of [18, w / 4 - 22]) { g.beginPath(); g.arc(x0 + dx, y, 4, 0, Math.PI * 2); g.fill(); }
  }
}, {repeat: [1, 1]});
const wingTex = (kind) => canvasTex('bfly' + kind, 256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const fill = kind ? '#4aa3ff' : '#ff8a1e', edge = kind ? '#14306e' : '#2a1406';
  const lobe = (cx, cy, rx, ry) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke(); };
  g.fillStyle = fill; g.strokeStyle = edge; g.lineWidth = 12;
  lobe(w * .5, h * .34, w * .42, h * .27); lobe(w * .44, h * .74, w * .3, h * .2);
  g.strokeStyle = edge; g.lineWidth = 5;
  for (const a of [-.9, -.45, 0, .45]) { g.beginPath(); g.moveTo(w * .1, h * .5); g.lineTo(w * .1 + Math.cos(a) * w * .8, h * .5 + Math.sin(a) * h * .4); g.stroke(); }
  g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(w * (.3 + .1 * i), h * (.12 + .02 * (i % 2)), 6, 0, Math.PI * 2); g.fill(); }
});

export function buildDetails(scene) {
  const group = new T.Group(); group.name = 'details'; scene.add(group);
  const statics = new T.Group(); group.add(statics);
  const live = new T.Group(); group.add(live);       // textured / animated: never batched

  // ---------------------------------------------------------------- sky clouds (fixed render order)
  const clouds = [];
  for (let i = 0; i < 14; i++) {
    const back = i < 10, ang = back ? -Math.PI / 2 + (hash(i, 31) - .5) * 2.3 : hash(i, 31) * Math.PI * 2;
    const r = 5200 + hash(i, 32) * 2600, y = 700 + hash(i, 33) * 1900;
    const m = new T.SpriteMaterial({map: cloudTex(i % 4 + 1), transparent: true, depthWrite: false, fog: false, opacity: .92});
    const s = new T.Sprite(m); s.position.set(Math.cos(ang) * r + 10, y, Math.sin(ang) * r);
    const sw = 1500 + hash(i, 34) * 1600; s.scale.set(sw, sw * .5, 1); s.renderOrder = -1.9 + i * .01; s.name = 'cloud';
    live.add(s); clouds.push(s);
  }

  // ---------------------------------------------------------------- meadow floor life
  const clover = mat(0x4f8f3a, .85, 0), cloverHi = mat(0x63a447, .85, 0), pebble = [mat(0x9a948a, .9, 0), mat(0x7f7a72, .9, 0), mat(0xb3ab9c, .9, 0)];
  for (let i = 0; i < 90; i++) {                                    // clover patches (three-lobed)
    const a = hash(i, 41) * Math.PI * 2, r = 20 + Math.sqrt(hash(i, 42)) * 300, x = Math.cos(a) * r + 10, z = Math.sin(a) * r + 30, s = 2.2 + hash(i, 43) * 2.5;
    for (let k = 0; k < 3; k++) { const b = k * 2.09 + hash(i, 44); lball(statics, k % 2 ? clover : cloverHi, [x + Math.cos(b) * s * .8, 1.2 + hash(i, k) * .6, z + Math.sin(b) * s * .8], [s, s * .18, s * .75]); }
  }
  for (let i = 0; i < 70; i++) {                                    // pebbles
    const a = hash(i, 51) * Math.PI * 2, r = 14 + Math.sqrt(hash(i, 52)) * 240, s = 1.2 + hash(i, 53) * 3.8;
    lball(statics, pebble[i % 3], [Math.cos(a) * r + 10, s * .3, Math.sin(a) * r + 25], [s, s * .55, s * .8]);
  }
  for (let i = 0; i < 7; i++) {                                     // mushrooms by the oak roots
    const a = 1.1 + i * .55 + hash(i, 61) * .3, r = 15 + hash(i, 62) * 10, x = -66 + Math.cos(a) * r, z = Math.sin(a) * r, h = 4 + hash(i, 63) * 4;
    rod(statics, mat(0xf2ead8, .8, 0), [x, 0, z], [x, h, z], .7 + hash(i, 64) * .3);
    lball(statics, mat(i % 3 ? 0xc0392b : 0xb7773a, .6, 0), [x, h, z], [2.4 + hash(i, 65), 1.3, 2.4 + hash(i, 65)]);
    if (i % 3) for (let k = 0; k < 5; k++) lball(statics, mat(0xfff6e8, .7, 0), [x + Math.cos(k * 1.3) * 1.4, h + .9, z + Math.sin(k * 1.3) * 1.4], .35);
  }
  for (let i = 0; i < 12; i++) {                                    // dandelion clocks
    const a = hash(i, 71) * Math.PI * 2, r = 60 + hash(i, 72) * 220, x = Math.cos(a) * r + 10, z = Math.sin(a) * r + 30, h = 36 + hash(i, 73) * 30;
    rod(statics, mat(0x6a9a40, .8, 0), [x, 0, z], [x, h, z], .35);
    lball(statics, mat(0xf4f4ee, .95, 0), [x, h + 4.2, z], 4.4);
    lball(statics, mat(0xdcd8c8, .95, 0), [x, h + 4.2, z], 2.0);
  }
  batch(statics);

  // ---------------------------------------------------------------- butterflies (slow flaps, alphaTest)
  const flies = [];
  const wingG = new T.PlaneGeometry(1, 1).translate(.5, 0, 0);
  for (const [k, cx, cy, cz, rad, sc] of [[0, -38, Y + 4.2, -6.5, 3.2, .9], [1, 30, 207.6, -3.5, 2.6, .8], [1, -20, 120, 60, 26, 9], [0, 40, 80, 90, 30, 10]]) {
    const g = new T.Group(); g.name = 'butterfly'; live.add(g);
    const m = new T.MeshStandardMaterial({map: wingTex(k), alphaTest: .5, side: T.DoubleSide, roughness: .6});
    const L = new T.Group(), Rr = new T.Group(); g.add(L, Rr);
    mesh(L, wingG, m, [0, 0, 0], [1, 1, 1]); const rw = mesh(Rr, wingG, m, [0, 0, 0], [1, 1, 1]); Rr.scale.x = -1;
    lball(g, mat(0x1e1410, .6, 0), [0, 0, 0], [.08, .08, .42]);
    g.scale.setScalar(sc); flies.push({g, L, Rr, cx, cy, cz, rad, seed: hash(k, cx | 0)});
  }

  // ---------------------------------------------------------------- honey drips on comb A
  const honeyMat = new T.MeshStandardMaterial({color: 0xf0a020, roughness: .12, metalness: 0, emissive: 0x6a3000, emissiveIntensity: .35});
  const cells = latticeCells(), bottom = new Map();
  for (const c of cells) { const k = c.col; if (!bottom.has(k) || c.y < bottom.get(k).y) bottom.set(k, c); }
  const drips = [...bottom.values()].filter((c, i) => hash(c.col, 81) > .62).slice(0, 12).map((c, i) => {
    const g = new T.Group(); g.position.set(c.x, c.y - R * .7, DEPTH - .08); live.add(g);
    const len = .35 + hash(c.col, 82) * .55;
    const body = mesh(g, LOW, honeyMat, [0, -len / 2, 0], [.09, len / 2, .09]);
    const bead = mesh(g, LOW, honeyMat, [0, -len, 0], [.14, .16, .14]);
    return {g, body, bead, len, seed: hash(c.col, 83)};
  });

  // ---------------------------------------------------------------- boardwalk dressing
  const x0 = -46.5, x1 = 15.8;
  const deckMat = new T.MeshStandardMaterial({map: deckTex(), roughness: .7, metalness: 0});
  deckMat.map.wrapS = T.RepeatWrapping; deckMat.map.repeat.set((x1 - x0) / 9.6, 1);
  const deck = box(live, deckMat, [(x0 + x1) / 2, Y - .125, 0], [x1 - x0, .25, 6.18]);   // top at Y (replaces the plain slab top)
  deck.receiveShadow = true; deck.name = 'deck-planks';
  const jarGlass = new T.MeshStandardMaterial({color: 0xf2a91e, roughness: .15, metalness: 0, emissive: 0x5a2800, emissiveIntensity: .3});
  for (const [x, z] of [[S.architect.x - 4.0, 2.55], [S.trials.x + 3.4, -2.6], [S.meter.x - 2.9, 2.6], [S.wax.x + 2.6, -2.55], [S.ruler.x - 2.7, 2.55]]) {
    const j = new T.Group(); j.position.set(x, Y, z); live.add(j);
    mesh(j, new T.CylinderGeometry(.2, .22, .42, 16), jarGlass, [0, .21, 0]);
    mesh(j, new T.CylinderGeometry(.215, .215, .08, 16), mat(0xc0392b, .5, 0), [0, .46, 0]);
    mesh(j, new T.CylinderGeometry(.205, .205, .14, 16, 1, true), mat(0xf6e7b8, .8, 0), [0, .2, 0], [1.03, 1, 1.03]);
  }
  for (const [x, z, c] of [[S.trials.x - 3.5, -2.7, 0xe86aa2], [S.compare.x + 3.4, -2.7, 0xffffff], [S.wax.x - 2.8, -2.7, 0x9d7be0], [S.ruler.x + 2.6, -2.7, 0xf7d23a]]) {
    const p = new T.Group(); p.position.set(x, Y, z); statics.add(p);
    mesh(p, new T.CylinderGeometry(.26, .19, .42, 12), mat(0xb5562e, .8, 0), [0, .21, 0]);
    rod(p, mat(0x4f8f3a, .8, 0), [0, .4, 0], [0, 1.15, 0], .03);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; lball(p, mat(c, .7, 0), [Math.cos(a) * .13, 1.18, Math.sin(a) * .13], [.12, .04, .08]); }
    lball(p, mat(0xf2a91e, .9, 0), [0, 1.2, 0], .07);
    lball(p, mat(0x4f8f3a, .8, 0), [.12, .75, 0], [.16, .03, .07]);
  }
  batch(statics);
  // bunting along the back rail: sagging string, alternating flags (batched: one draw per colour)
  const bunting = new T.Group(); group.add(bunting);
  const flagCols = [0xe74c3c, 0xf1c40f, 0x3498db, 0x2ecc71, 0xe67e22];
  const flagG = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([-.17, 0, 0, .17, 0, 0, 0, -.38, 0], 3)); flagG.computeVertexNormals();
  const flagMats = flagCols.map(c => new T.MeshStandardMaterial({color: c, roughness: .7, side: T.DoubleSide}));
  for (let x = x0 + 1; x < x1 - 2; x += 6.4) {
    const a = [x, Y + 3.7, -3.05], b = [x + 6.4, Y + 3.7, -3.05];
    rod(bunting, mat(0x6e4a2a, .7, 0), [x, Y, -3.12], [x, Y + 3.8, -3.12], .04);
    for (let k = 0; k <= 10; k++) {
      const u = k / 10, sag = Math.sin(u * Math.PI) * .45, p = [a[0] + (b[0] - a[0]) * u, a[1] - sag, a[2]];
      if (k < 10) rod(bunting, mat(0xe8dcc0, .8, 0), p, [a[0] + (b[0] - a[0]) * (u + .1), a[1] - Math.sin((u + .1) * Math.PI) * .45, a[2]], .012);
      if (k > 0 && k < 10) { const f = mesh(bunting, flagG, flagMats[(((k + Math.round(x)) % 5) + 5) % 5], p); f.rotation.y = .05; }
    }
  }

  batch(bunting);
  return {
    group, stats: {clouds: clouds.length, butterflies: flies.length, honeyDrips: drips.length, deckPlanks: true},
    update(state) {
      const t = state.t, gold = clamp(state.env?.golden || 0);
      for (const s of clouds) s.material.color.setRGB(1, 1 - .14 * gold, 1 - .32 * gold);
      for (const f of flies) {
        const w = t * (.35 + .2 * f.seed) + f.seed * 6;
        f.g.position.set(f.cx + Math.cos(w) * f.rad, f.cy + Math.sin(w * 1.7) * f.rad * .25, f.cz + Math.sin(w) * f.rad * .6);
        f.g.rotation.set(0, -w + Math.PI, Math.sin(w * 2.3) * .2);
        const flap = Math.sin(2 * Math.PI * 3.1 * t + f.seed * 9) * .75 + .2;   // 3.1 Hz: well under 12 Hz, no strobing
        f.L.rotation.z = flap; f.Rr.rotation.z = -flap;
      }
      for (const d of drips) {
        const s = 1 + .08 * Math.sin(t * (.7 + d.seed * .5) + d.seed * 6);
        d.body.scale.y = d.len / 2 * s; d.body.position.y = -d.len / 2 * s; d.bead.position.y = -d.len * s;
      }
    },
  };
}
