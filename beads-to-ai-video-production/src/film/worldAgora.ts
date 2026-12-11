import * as THREE from "three";
import { ENV, World, glowSprite, makeDust, makeShaft, makeSky } from "./world";
import { M, makeAbacus, shadowAll } from "./assets";
import { makeAmphora, makeBalance, makeBasket, makeCoin, makeHand, makeOilLamp, makePerson, makePithos, makeSack, makeScroll, makeSheep, makeTrees, makeWaxTablet, reachArm, Person } from "./chars";
import { drawTex, texClouds, texCloth, texGround, texPlaster, texSand, texStone, texWood } from "./tex";
import { abacusState } from "./abacusLogic";
import { clamp, fbm, lerp, mat, range, rng, smoother, sstep } from "./util";

export function groundH(x: number, z: number) {
  const hill = sstep(-36, -130, z) * (26 + 22 * fbm(x / 60 + 3, z / 60, 5, 4));
  const side = sstep(70, 190, Math.abs(x)) * 20 * fbm(x / 40, z / 40, 9, 3);
  const shore = -sstep(62, 84, z) * 3.4;
  return hill + side + shore;
}
export const HERO = { counter: new THREE.Vector3(0, 0.98, -2.25), abacus: new THREE.Vector3(-0.05, 1.0, -2.25) };

const MOODS: Record<string, { sun: [number, number, number]; col: number; int: number; top: number; hor: number; fog: number; fogN: number; fogF: number; hemi: number; exposure?: number }> = {
  dawn: { sun: [0.15, 0.17, -0.97], col: 0xffb36a, int: 4.2, top: 0x4a6a9e, hor: 0xffc89a, fog: 0xf3c9a0, fogN: 40, fogF: 420, hemi: 0.55 },
  day: { sun: [0.5, 0.62, 0.6], col: 0xfff0d2, int: 4.4, top: 0x3f7cc4, hor: 0xe6eaee, fog: 0xe3dcc6, fogN: 70, fogF: 520, hemi: 0.75 },
  golden: { sun: [-0.55, 0.4, 0.55], col: 0xffd9a0, int: 4.0, top: 0x4a7cbb, hor: 0xffe2b8, fog: 0xecd9b4, fogN: 60, fogF: 480, hemi: 0.7 },
};

function makeStall(c1: number, c2: number, w = 3.2, d = 2.2, seed = 1) {
  const g = new THREE.Group();
  const wood = M.oak();
  const posts: [number, number][] = [
    [-w / 2, -d / 2],
    [w / 2, -d / 2],
    [-w / 2, d / 2],
    [w / 2, d / 2],
  ];
  posts.forEach(([x, z], i) => {
    const h = i < 2 ? 3.1 : 2.55;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, h, 8), wood);
    p.position.set(x, h / 2, z);
    g.add(p);
  });
  const geo = new THREE.PlaneGeometry(w + 0.5, d + 0.7, 14, 6);
  const am = new THREE.Mesh(geo, mat(0xffffff, { map: texCloth(c1, c2, 7, seed, [1, 1]), roughness: 0.95, side: THREE.DoubleSide }));
  am.position.set(0, 2.85, 0);
  am.rotation.x = -Math.PI / 2 + 0.2;
  am.castShadow = true;
  g.add(am);
  const base = geo.attributes.position.array.slice() as Float32Array;
  const table = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.08, d * 0.55), mat(0xffffff, { map: texWood(0x9b7248, seed + 3, [1, 1], 3), roughness: 0.75 }));
  table.position.set(0, 0.96, d * 0.18);
  g.add(table);
  for (const x of [-w / 2 + 0.3, w / 2 - 0.3]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.95, 0.07), wood);
    leg.position.set(x, 0.47, d * 0.18);
    g.add(leg);
  }
  shadowAll(g);
  const update = (t: number) => {
    const pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const x = base[i * 3],
        y = base[i * 3 + 1];
      pa.setZ(i, Math.sin(t * 1.6 + x * 1.4 + seed) * 0.035 + Math.sin(t * 2.4 + y * 2.2) * 0.02 * (1 - (y + (d + 0.7) / 2) / (d + 0.7)));
    }
    pa.needsUpdate = true;
  };
  return { group: g, update, tableY: 1.0, tableZ: d * 0.18 };
}

export function buildAgora(): World & { hero: { merchant: Person } } {
  const scene = new THREE.Scene();
  scene.environment = ENV.day!;
  scene.environmentIntensity = 0.45;
  scene.fog = new THREE.Fog(0xe3dcc6, 60, 500);
  const sky = makeSky({ top: 0x3f7cc4, horizon: 0xe6eaee, ground: 0xbfae88, sunDir: new THREE.Vector3(0.5, 0.62, 0.6), sunColor: 0xfff0d2, clouds: 0.55 });
  scene.add(sky.mesh);

  /* ---- terrain ---- */
  const tg = new THREE.PlaneGeometry(560, 440, 140, 110);
  tg.rotateX(-Math.PI / 2);
  tg.translate(0, 0, -70);
  {
    const p = tg.attributes.position;
    const col = new Float32Array(p.count * 3);
    const sand = new THREE.Color(0xd2bc8a),
      grass = new THREE.Color(0x9a9a5c),
      rock = new THREE.Color(0x9a9282),
      dark = new THREE.Color(0x6f7a46);
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i);
      const h = groundH(x, z);
      p.setY(i, h);
      const n = fbm(x / 18, z / 18, 4, 3);
      c.copy(sand).lerp(grass, sstep(2, 14, h) * (0.4 + n * 0.8));
      c.lerp(dark, sstep(0.55, 0.8, n) * sstep(6, 20, h) * 0.8);
      c.lerp(rock, sstep(26, 48, h) * 0.9);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    tg.setAttribute("color", new THREE.BufferAttribute(col, 3));
    tg.computeVertexNormals();
  }
  const terrain = new THREE.Mesh(tg, mat(0xffffff, { map: texSand(33, [90, 70]), vertexColors: true, roughness: 1 }));
  terrain.receiveShadow = true;
  scene.add(terrain);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1500, 700, 1, 1), new THREE.MeshPhysicalMaterial({ color: 0x1f8fa6, roughness: 0.12, metalness: 0.0, clearcoat: 0.4 }));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, -0.55, 440);
  scene.add(sea);
  // paved square
  const sq = new THREE.Mesh(new THREE.PlaneGeometry(50, 36), mat(0xffffff, { map: texGround(0xcfb98f, 9, [15, 11], true), roughness: 0.92 }));
  sq.rotation.x = -Math.PI / 2;
  sq.position.set(0, 0.015, 0);
  sq.receiveShadow = true;
  scene.add(sq);
  // main street to the harbour
  const street = new THREE.Mesh(new THREE.PlaneGeometry(8, 66), mat(0xffffff, { map: texGround(0xc4ad82, 5, [2.4, 20], true), roughness: 0.95 }));
  street.rotation.x = -Math.PI / 2;
  street.position.set(0, 0.012, 50);
  street.receiveShadow = true;
  scene.add(street);

  /* ---- stoa (colonnade) ---- */
  const stoa = new THREE.Group();
  const colM = mat(0xffffff, { map: texPlaster(0xf0e6d2, 2, [1, 3]), roughness: 0.85 });
  const colGeo = new THREE.CylinderGeometry(0.36, 0.42, 4.3, 20);
  for (let i = 0; i < 11; i++) {
    const x = -20 + i * 4;
    const c = new THREE.Mesh(colGeo, colM);
    c.position.set(x, 2.15 + 0.35, -16);
    stoa.add(c);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.25, 1.0), colM);
    cap.position.set(x, 4.62, -16);
    stoa.add(cap);
    const bs = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.2, 0.95), colM);
    bs.position.set(x, 0.45, -16);
    stoa.add(bs);
  }
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(46, 0.35, 8), mat(0xffffff, { map: texStone(0xd8c9a6, 3, [8, 1], 3) }));
  plinth.position.set(0, 0.175, -17);
  stoa.add(plinth);
  const arch = new THREE.Mesh(new THREE.BoxGeometry(46, 0.7, 1.2), mat(0xffffff, { map: texStone(0xd8c9a6, 5, [8, 0.4], 2) }));
  arch.position.set(0, 5.1, -16);
  stoa.add(arch);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(47, 0.3, 8.5), mat(0xffffff, { map: texPlain(0xb5562f), roughness: 0.8 }));
  roof.position.set(0, 5.65, -17.4);
  roof.rotation.x = 0.1;
  stoa.add(roof);
  const wallS = new THREE.Mesh(new THREE.BoxGeometry(46, 5.5, 0.6), mat(0xffffff, { map: texPlaster(0xd9c19a, 11, [6, 1.2]), roughness: 0.95 }));
  wallS.position.set(0, 3.1, -20.5);
  stoa.add(wallS);
  for (let i = 0; i < 8; i++) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.7, 0.2), mat(0x2b1d12, { roughness: 1 }));
    door.position.set(-17.5 + i * 5, 1.5, -20.15);
    stoa.add(door);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.3, 0.3), mat(0xc4ab80));
    lintel.position.set(-17.5 + i * 5, 3.0, -20.1);
    stoa.add(lintel);
  }
  shadowAll(stoa);
  scene.add(stoa);

  /* ---- temple on the hill ---- */
  const temple = new THREE.Group();
  const th = groundH(-34, -86);
  const tPlat = new THREE.Mesh(new THREE.BoxGeometry(26, 2, 14), mat(0xffffff, { map: texStone(0xe2d6b8, 4, [4, 1], 3) }));
  tPlat.position.y = -0.2;
  temple.add(tPlat);
  const tcol = mat(0xf2e8d2, { roughness: 0.8, map: texPlaster(0xf2e8d2, 3, [1, 4]) });
  for (let i = 0; i < 8; i++)
    for (const z of [-5, 5]) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.75, 7.4, 14), tcol);
      c.position.set(-10.5 + i * 3, 4.5, z);
      temple.add(c);
    }
  const ent = new THREE.Mesh(new THREE.BoxGeometry(25, 1.1, 12), tcol);
  ent.position.y = 8.7;
  temple.add(ent);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 25, 3, 1), mat(0xe6d9bd, { roughness: 0.9 }));
  ped.rotation.set(0, 0, Math.PI / 2);
  ped.scale.set(1, 1, 0.2);
  ped.rotation.y = Math.PI / 2;
  ped.position.y = 11.5;
  temple.add(ped);
  const cella = new THREE.Mesh(new THREE.BoxGeometry(22, 7.4, 6), mat(0xe8dcc0, { roughness: 0.9 }));
  cella.position.set(0, 4.5, 0);
  temple.add(cella);
  temple.position.set(-34, th + 1, -86);
  temple.rotation.y = -0.2;
  shadowAll(temple);
  scene.add(temple);

  /* ---- houses ---- */
  const r = rng(77);
  const plasters = [0xeadfc6, 0xe2cfa6, 0xf0ead8, 0xd9c19a, 0xe8d6b8].map((c, i) => mat(0xffffff, { map: texPlaster(c, 20 + i, [1.2, 1]), roughness: 0.95 }));
  const roofM = mat(0x8c6a48, { roughness: 1 });
  const doorM = mat(0x3a2616, { roughness: 1 });
  const winM = mat(0x1d1812, { roughness: 1 });
  const shutM = [0x3c6e8c, 0x8c4a32, 0x4a6a3c].map((c) => mat(c, { roughness: 0.9 }));
  const bGeo = new THREE.BoxGeometry(1, 1, 1);
  const houseAt = (x: number, z: number) => {
    const w = 4.6 + r() * 3.2,
      d = 4.6 + r() * 3.2,
      h = 3.6 + Math.floor(r() * 2.6) * 1.8;
    const g = new THREE.Group();
    const b = new THREE.Mesh(bGeo, plasters[Math.floor(r() * plasters.length)]);
    b.scale.set(w, h, d);
    b.position.y = h / 2;
    g.add(b);
    const rf = new THREE.Mesh(bGeo, roofM);
    rf.scale.set(w + 0.3, 0.3, d + 0.3);
    rf.position.y = h + 0.1;
    g.add(rf);
    if (r() > 0.45) {
      const up = new THREE.Mesh(bGeo, plasters[Math.floor(r() * plasters.length)]);
      up.scale.set(w * 0.5, 1.9, d * 0.5);
      up.position.set((r() - 0.5) * w * 0.3, h + 1.1, (r() - 0.5) * d * 0.3);
      g.add(up);
    }
    const door = new THREE.Mesh(bGeo, doorM);
    door.scale.set(0.95, 2.1, 0.12);
    door.position.set((r() - 0.5) * (w - 2), 1.05, d / 2 + 0.01);
    g.add(door);
    for (let k = 0; k < 2 + Math.floor(r() * 2); k++) {
      const wn = new THREE.Mesh(bGeo, winM);
      wn.scale.set(0.7, 0.9, 0.1);
      wn.position.set((r() - 0.5) * (w - 1.4), 1.8 + (h > 5 ? 1.8 : 0.6) * r(), d / 2 + 0.01);
      g.add(wn);
      if (r() > 0.5) {
        const sh = new THREE.Mesh(bGeo, shutM[Math.floor(r() * 3)]);
        sh.scale.set(0.35, 0.95, 0.06);
        sh.position.set(wn.position.x + 0.55, wn.position.y, d / 2 + 0.03);
        g.add(sh);
      }
    }
    g.position.set(x, 0, z);
    g.position.y = Math.max(-0.3, groundH(x, z));
    g.rotation.y = (r() - 0.5) * 0.08 + (x > 0 ? -0.0 : 0.0);
    shadowAll(g);
    scene.add(g);
  };
  for (let gz = 24; gz < 70; gz += 9)
    for (let gx = -66; gx <= 66; gx += 9.2) {
      if (Math.abs(gx) < 7) continue;
      houseAt(gx + (r() - 0.5) * 2.5, gz + (r() - 0.5) * 3);
    }
  for (let gz = -14; gz < 22; gz += 9.5)
    for (const sx of [-1, 1])
      for (let k = 0; k < 4; k++) houseAt(sx * (30 + k * 9.6) + (r() - 0.5) * 2, gz + (r() - 0.5) * 2);
  // far town on the hillside
  for (let k = 0; k < 40; k++) houseAt((r() - 0.5) * 220, -30 - r() * 50);

  /* ---- trees ---- */
  const T = makeTrees();
  for (let k = 0; k < 40; k++) {
    const x = (r() - 0.5) * 180,
      z = -24 - r() * 50;
    if (Math.abs(x) < 6) continue;
    const t = r() > 0.4 ? T.olive() : T.cypress();
    t.position.set(x, groundH(x, z), z);
    t.scale.setScalar(0.8 + r() * 0.7);
    scene.add(t);
  }
  for (const [x, z] of [
    [-24, 6],
    [25, -4],
    [-19, -11],
    [20, 11],
  ]) {
    const t = T.olive();
    t.position.set(x, 0, z);
    scene.add(t);
  }

  /* ---- harbour ---- */
  const quay = new THREE.Mesh(new THREE.BoxGeometry(150, 1.4, 9), mat(0xffffff, { map: texStone(0xcbb892, 8, [14, 0.5], 3) }));
  quay.position.set(0, -0.2, 72);
  quay.receiveShadow = true;
  scene.add(quay);
  const sailTex = texCloth(0xe8dcc0, 0xc9b690, 5, 3);
  const ships: THREE.Group[] = [];
  for (const [x, z, ry, sc] of [
    [-22, 90, 0.15, 1.2],
    [8, 98, -0.1, 1.5],
    [34, 88, 0.3, 1.1],
    [-48, 100, 0.0, 1.3],
  ] as const) {
    const s = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0x6a4a2a, { roughness: 0.8, side: THREE.DoubleSide, map: texWood(0x6a4a2a, 2, [4, 1], 6) }));
    hull.scale.set(7, 2.2, 2.3);
    hull.rotation.x = Math.PI;
    hull.position.y = 0.25;
    s.add(hull);
    const deck = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 3.9), mat(0x8b6a40, { roughness: 0.9 }));
    deck.rotation.x = -Math.PI / 2;
    deck.scale.set(1, 0.58, 1);
    deck.position.y = 0.3;
    s.add(deck);
    for (const sx of [-1, 1]) {
      const prow = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3.0, 8), mat(0x5a3d22));
      prow.position.set(sx * 6.9, 1.4, 0);
      prow.rotation.z = sx * -0.9;
      s.add(prow);
    }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 9, 8), M.walnut());
    mast.position.y = 4.5;
    s.add(mast);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(7, 5.5, 8, 4), mat(0xffffff, { map: sailTex, side: THREE.DoubleSide, roughness: 1 }));
    sail.position.set(0, 5.6, 0.25);
    const sp = sail.geometry.attributes.position;
    for (let i = 0; i < sp.count; i++) sp.setZ(i, (1 - (sp.getX(i) / 3.5) ** 2) * 0.7);
    s.add(sail);
    s.position.set(x, -0.3, z);
    s.rotation.y = ry + Math.PI / 2 - 0.0;
    s.scale.setScalar(sc);
    s.rotation.y = ry;
    shadowAll(s);
    scene.add(s);
    ships.push(s);
  }
  for (let i = 0; i < 14; i++) {
    const a = makeAmphora(0.8, 0xb3562f, i);
    a.position.set(-30 + i * 4.5 + r(), 0.5, 69 + r());
    scene.add(a);
  }

  /* ---- hero stall: the merchant's counter ---- */
  const hero = makeStall(0xb8442f, 0xf1e4c4, 4.0, 2.8, 2);
  hero.group.position.set(0, 0, -2.4);
  scene.add(hero.group);
  // counter top is at table y=0.96+0.04 => 1.0 ; table centre z = -2.4 + 2.8*0.18 = -1.9
  const ab = makeAbacus();
  const abG = new THREE.Group();
  abG.add(ab.group);
  ab.group.rotation.set(-Math.PI / 2, 0, Math.PI);
  ab.group.position.y = 0.021;
  abG.position.copy(HERO.abacus).setY(1.0);
  abG.rotation.y = 0.0;
  scene.add(abG);
  shadowAll(abG);
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.006, 0.46), mat(0x7a2e2a, { roughness: 1, map: texCloth(0x7a2e2a, 0x9a4a38, 9, 4) }));
  cloth.position.set(-0.05, 1.003, -2.25);
  cloth.receiveShadow = true;
  scene.add(cloth);
  const bal = makeBalance();
  bal.group.position.set(0.95, 1.0, -1.95);
  bal.group.scale.setScalar(0.9);
  scene.add(bal.group);
  const tab = makeWaxTablet("ΑΒΓΔ ΕΖΗΘ ΙΚΛΜ");
  tab.position.set(-1.2, 1.007, -1.8);
  tab.rotation.y = 0.4;
  scene.add(tab);
  const coins = makeCoin(8);
  coins.position.set(0.35, 1.0, -1.5);
  scene.add(coins);
  const coins2 = makeCoin(5);
  coins2.position.set(0.5, 1.0, -1.45);
  scene.add(coins2);
  const sc1 = makeScroll(0.3);
  sc1.position.set(-1.45, 1.03, -2.15);
  scene.add(sc1);
  const lamp = makeOilLamp();
  lamp.group.position.set(-0.75, 1.0, -2.1);
  lamp.group.scale.setScalar(1.2);
  scene.add(lamp.group);
  // baskets / jars around the hero stall
  const bk = [
    makeBasket(true, 0.32, 0.3, 3),
    makeBasket(true, 0.28, 0.26, 8),
    makeBasket(false, 0.3, 0.28, 5),
  ];
  bk[0].position.set(-2.3, 0, -1.6);
  bk[1].position.set(-2.75, 0, -1.2);
  bk[2].position.set(-2.4, 0, -0.8);
  bk.forEach((b) => scene.add(b));
  const jars = [makePithos(0.95), makePithos(0.8), makeAmphora(0.9, 0xa05a30, 3), makeAmphora(0.9, 0xb3562f, 6)];
  jars[0].position.set(2.4, 0, -1.6);
  jars[1].position.set(2.9, 0, -1.2);
  jars[2].position.set(2.35, 0, -0.75);
  jars[2].rotation.z = 0.0;
  jars[3].position.set(3.0, 0, -0.5);
  jars.forEach((j) => scene.add(j));
  const sacks = [makeSack(0xd8c9a2, 1.1), makeSack(0xc6b588, 1.0)];
  sacks[0].position.set(-1.6, 0, -3.5);
  sacks[1].position.set(-1.0, 0, -3.6);
  sacks.forEach((s) => scene.add(s));

  /* ---- merchant, customer ---- */
  // barrels and a crate stack dress the side of the hero stall; broken shards litter the square
  const barrel = (x: number, z: number, h = 0.85) => { const g2 = new THREE.Group(); const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, h, 14), M.oak()); bd.scale.set(1, 1, 1); bd.position.y = h / 2; bd.castShadow = true; g2.add(bd); for (const yy of [0.18, h - 0.18]) { const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.016, 6, 20), M.iron()); hoop.rotation.x = Math.PI / 2; hoop.position.y = yy; g2.add(hoop); } g2.position.set(x, groundH(x, z), z); scene.add(g2); };
  barrel(3.6, -0.6); barrel(4.25, -0.2, 0.7); barrel(3.9, 0.55, 0.95);
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, 0.45), M.oak()); c.position.set(-3.9 + (i % 2) * 0.1, groundH(-3.9, 0.8) + 0.2 + Math.floor(i / 2) * 0.41, 0.8); c.rotation.y = i * 0.3; c.castShadow = c.receiveShadow = true; scene.add(c); }
  const shardM = mat(0xb3562f, { roughness: 0.95 });
  for (let i = 0; i < 7; i++) { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 7, 1, false, 0, 2.2), shardM); sh.position.set(-2.5 + i * 0.8, groundH(-2.5 + i * 0.8, 2.6) + 0.03, 2.6 - (i % 3) * 0.5); sh.rotation.set(0.4, i * 1.3, 0.2); sh.castShadow = true; scene.add(sh); }
  const merchant = makePerson({ outfit: "ancient", top: 0xd1a158, bottom: 0xd8c49a, accent: 0x8a3b2a, hair: 0x3a2a20, hairStyle: "sidePart", facialHair: "beard", hat: "petasos", skin: 0xb9805a, cloak: 0x7a3a2a, build: "broad", accessories: ["belt", "pouch", "bracelet"] });
  merchant.group.position.set(-0.1, 0, -2.74);
  scene.add(merchant.group);
  const customer = makePerson({ outfit: "ancient", top: 0x5a7fa8, bottom: 0xe8dcc0, accent: 0xe8dcc0, hair: 0x1c1610, hairStyle: "short", skin: 0xc58b62, cloak: 0xe8dcc0, accessories: ["belt"] });
  customer.group.position.set(0.55, 0, -0.55);
  customer.group.rotation.y = Math.PI + 0.25;
  scene.add(customer.group);
  const customer2 = makePerson({ outfit: "ancient", top: 0xa05050, bottom: 0xd8b8a0, accent: 0xe8dcc0, hair: 0x2a1c14, hairStyle: "bun", skin: 0xa8734f, female: true, cloak: 0xd8b8a0, accessories: ["belt", "earrings", "bracelet", "necklace"] });
  customer2.group.position.set(-1.4, 0, -0.2);
  customer2.group.rotation.y = Math.PI - 0.4;
  scene.add(customer2.group);
  // macro hand for the abacus
  const hand = makeHand(0xb9805a, 0xd1a158);
  const handG = new THREE.Group();
  handG.add(hand.group);
  hand.group.rotation.x = Math.PI / 2;
  scene.add(handG);
  handG.visible = false;

  /* ---- other stalls ---- */
  const stallDefs: [number, number, number, number, number, number][] = [
    [-9, -7, 0x2f6e8c, 0xf1e4c4, 0.3, 1],
    [9, -8, 0xa8452f, 0xe6c46a, -0.2, 2],
    [-13, 3, 0x5a7a3a, 0xf1e4c4, 0.6, 3],
    [14, 4, 0x8c4a7a, 0xf1e4c4, -0.5, 4],
    [-6, 9, 0xc79a3a, 0x8a3b2a, 0.1, 5],
    [7, 10, 0x3a5a8c, 0xf1e4c4, -0.15, 6],
  ];
  const stalls = stallDefs.map(([x, z, a, b, ry, sd], i) => {
    const s = makeStall(a, b, 3.2, 2.4, sd);
    s.group.position.set(x, 0, z);
    s.group.rotation.y = ry;
    scene.add(s.group);
    // goods on the table
    for (let k = 0; k < 4; k++) {
      let it: THREE.Object3D;
      if (i % 3 === 0) it = makeBasket(true, 0.2, 0.18, k + i);
      else if (i % 3 === 1) it = makeAmphora(0.55, [0xb3562f, 0xa05a30][k % 2], k);
      else {
        it = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mat([0xc2452f, 0xe0a63a, 0x7a9a3a][k % 3], { roughness: 0.6 }));
        it.position.y = 0.11;
        const g = new THREE.Group();
        for (let q = 0; q < 6; q++) {
          const f = it.clone();
          f.position.set(Math.cos(q) * 0.16, 0.11 + (q > 3 ? 0.14 : 0), Math.sin(q) * 0.16);
          g.add(f);
        }
        it = g;
      }
      const lx = -1.1 + k * 0.72;
      it.position.set(lx, 1.0, s.tableZ);
      s.group.add(it);
    }
    const vendor = makePerson({ outfit: "ancient", top: [0xc9a06a, 0x9aa86a, 0xb5754a, 0x7a8ca8][i % 4], bottom: 0xe2d2ae, accent: 0x8a3b2a, hair: [0x2a1c14, 0x4a3420, 0x17120e][i % 3], hairStyle: (["sidePart", "short", "bun", "curly"] as const)[i % 4], facialHair: i % 2 === 0 ? "beard" : "none", hat: i % 3 === 0 ? "petasos" : i % 3 === 1 ? "headband" : "none", skin: [0xc58b62, 0xa8734f, 0xb9805a][i % 3], female: i % 4 === 2, lod: 0, accessories: ["belt"] });
    vendor.group.position.set(0, 0, -0.5);
    s.group.add(vendor.group);
    return { s, vendor };
  });
  // livestock pen
  const pen = new THREE.Group();
  const fenceM = M.walnut();
  for (let i = 0; i <= 8; i++)
    for (const [x, z, rot] of [
      [i * 1.1 - 4.4, -2.2, 0],
      [i * 1.1 - 4.4, 2.2, 0],
    ] as const) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.2, 6), fenceM);
      p.position.set(x, 0.6, z);
      pen.add(p);
      void rot;
    }
  for (const z of [-2.2, 2.2])
    for (const y of [0.45, 0.9]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.07, 0.06), fenceM);
      rail.position.set(0, y, z);
      pen.add(rail);
    }
  for (const x of [-4.4, 4.4])
    for (const y of [0.45, 0.9]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 4.4), fenceM);
      rail.position.set(x, y, 0);
      pen.add(rail);
    }
  pen.position.set(15, 0, -9);
  shadowAll(pen);
  scene.add(pen);
  const flock: { update(t: number): void }[] = [];
  for (let i = 0; i < 9; i++) {
    const sh = makeSheep(i + 1, i % 3 === 2);
    sh.group.position.set(15 + (i % 3) * 2.4 - 2.4, 0, -9 + Math.floor(i / 3) * 1.4 - 1.4);
    sh.group.rotation.y = i * 1.3;
    sh.group.scale.setScalar(0.9 + (i % 3) * 0.08);
    scene.add(sh.group);
    flock.push(sh);
  }
  // a pair of sheep right beside the hero stall (for the 'livestock' insert)
  const heroSheep = [makeSheep(21), makeSheep(22, true)];
  heroSheep[0].group.position.set(3.6, 0, 0.6);
  heroSheep[0].group.rotation.y = -0.4;
  heroSheep[1].group.position.set(4.6, 0, 1.2);
  heroSheep[1].group.rotation.y = 0.5;
  heroSheep.forEach((h) => scene.add(h.group));
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.1, 8), fenceM);
  post.position.set(4.2, 0.55, 1.0);
  scene.add(post);

  /* ---- crowd ---- */
  type Walker = { p: Person; z: number; x0: number; L: number; sp: number; off: number; phase: number };
  const walkers: Walker[] = [];
  const palette = [0xe8dcc0, 0xc9a06a, 0x9aa86a, 0xb5754a, 0x7a8ca8, 0xa05050, 0xd8b878, 0x6a8a7a];
  for (let i = 0; i < 28; i++) {
    const p = makePerson({ outfit: "ancient", top: palette[i % palette.length], bottom: [0xe8dcc0, 0xcbb27f, 0x8a6a4a][i % 3], accent: 0x8a3b2a, hair: [0x2a1c14, 0x3a2a20, 0x8a7a68][i % 3], hairStyle: (["sidePart", "bun", "short", "curly", "long"] as const)[i % 5], facialHair: i % 4 === 0 ? "beard" : "none", skin: [0xc58b62, 0xa8734f, 0xb9805a, 0xd49a70][i % 4], hat: i % 5 === 0 ? "petasos" : i % 4 === 1 ? "headband" : "none", lod: 0, scale: 0.94 + r() * 0.12, female: i % 5 === 3, cloak: i % 3 === 0 ? 0xe8dcc0 : null, accessories: ["belt"] });
    scene.add(p.group);
    const z = -12 + r() * 28;
    walkers.push({ p, z: Math.abs(z + 2.5) < 1.6 ? z + 3 : z, x0: -22 + r() * 6, L: 26 + r() * 12, sp: 0.5 + r() * 0.8, off: r() * 60, phase: r() * 6 });
  }
  // street walkers toward the harbour
  for (let i = 0; i < 12; i++) {
    const p = makePerson({ outfit: "ancient", top: palette[(i * 3) % palette.length], bottom: 0xdcc7a0, accent: 0x8a3b2a, hair: [0x2a1c14, 0x3a2a20, 0x0f0c09][i % 3], hairStyle: (["short", "sidePart", "bun"] as const)[i % 3], lod: 0, skin: [0xc58b62, 0xa8734f, 0x8a5a36][i % 3], female: i % 4 === 1, accessories: ["belt"] });
    scene.add(p.group);
    walkers.push({ p, z: 0, x0: -2.5 + r() * 5, L: 50, sp: 0.8 + r() * 0.5, off: r() * 100, phase: r() * 6 });
    (walkers[walkers.length - 1] as Walker & { street?: boolean }).street = true;
  }
  const dust = makeDust(260, new THREE.Vector3(36, 8, 36), new THREE.Vector3(0, 3, 0), 0.07, 0xfff0cc, 0.28, 0.12, 21);
  scene.add(dust.points);

  /* ---- lights ---- */
  const sun = new THREE.DirectionalLight(0xfff0d2, 4.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  const s = sun.shadow.camera;
  s.left = -17;
  s.right = 17;
  s.top = 17;
  s.bottom = -17;
  s.near = 1;
  s.far = 90;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xcfe0ff, 0xb59a68, 0.75);
  scene.add(hemi);
  const faceFill = new THREE.PointLight(0xffe2c0, 5, 5, 2);
  faceFill.position.set(0.5, 1.9, -0.9);
  scene.add(faceFill);
  const sunGlow = glowSprite(0xffd9a0, 40, 0);
  scene.add(sunGlow);
  const dawnShafts = [-6, 0, 7].map((x, i) => {
    const sh = makeShaft(9, 0.25, 1.5, 0xffe0a8, 0.12);
    sh.position.set(x, 4.4, -15.5);
    sh.rotation.z = 0.42;
    sh.rotation.x = -0.1;
    sh.visible = false;
    scene.add(sh);
    void i;
    return sh;
  });

  const tmp = new THREE.Vector3();
  const colA = new THREE.Color(),
    colB = new THREE.Color();
  let lastMood = "";
  const applyMood = (name: string) => {
    if (name === lastMood) return;
    lastMood = name;
    const m = MOODS[name] ?? MOODS.day;
    sky.u.uSunDir.value.set(...m.sun).normalize();
    sky.u.uSunCol.value.setHex(m.col);
    sky.u.uTop.value.setHex(m.top);
    sky.u.uHor.value.setHex(m.hor);
    sun.color.setHex(m.col);
    sun.intensity = m.int;
    hemi.intensity = m.hemi;
    (scene.fog as THREE.Fog).color.setHex(m.fog);
    (scene.fog as THREE.Fog).near = m.fogN;
    (scene.fog as THREE.Fog).far = m.fogF;
    scene.environment = name === "dawn" ? ENV.warm! : ENV.day!;
    void colA;
    void colB;
  };

  return {
    scene,
    hero: { merchant },
    update(t, cam, ctx) {
      const moodName = ctx.id.startsWith("S14") || ctx.id.startsWith("S15") ? "dawn" : ctx.id.startsWith("S17") ? "golden" : "day";
      applyMood(moodName);
      sky.u.uTime.value = t;
      sky.mesh.position.copy(cam.position);
      // sun + shadow volume follow the focus point (camera look ahead)
      const m = MOODS[moodName];
      const dir = tmp.set(...m.sun).normalize();
      const focus = new THREE.Vector3(0, 0, -2);
      if (cam.position.z > 20 || Math.abs(cam.position.x) > 14) {
        focus.set(cam.position.x * 0.7, 0, cam.position.z - 14);
      }
      sun.target.position.copy(focus);
      sun.position.copy(focus).addScaledVector(dir, 55);
      // water shimmer
      (sea.material as THREE.MeshPhysicalMaterial).color.setHex(0x1f8fa6).offsetHSL(0, 0, Math.sin(t * 0.5) * 0.01);
      ships.forEach((sp, i) => {
        sp.position.y = -0.3 + Math.sin(t * 0.9 + i * 2) * 0.12;
        sp.rotation.z = Math.sin(t * 0.7 + i) * 0.025;
      });
      hero.update(t);
      stalls.forEach((st, i) => {
        st.s.update(t + i);
        st.vendor.idle(t + i * 1.3);
        st.vendor.torso.rotation.x = 0.05;
      });
      flock.forEach((f) => f.update(t));
      heroSheep.forEach((h) => h.update(t));
      lamp.update(t);
      // crowd
      walkers.forEach((w, i) => {
        const street = (w as Walker & { street?: boolean }).street;
        const L = w.L;
        const s = (t * w.sp + w.off) % (2 * L);
        const f = s < L ? s : 2 * L - s;
        const dirn = s < L ? 1 : -1;
        let x: number, z: number;
        if (street) {
          x = w.x0;
          z = 18 + f * 1.0;
          w.p.group.position.set(x, 0, z);
          w.p.group.rotation.y = dirn > 0 ? 0 : Math.PI;
        } else {
          x = w.x0 + f;
          z = w.z;
          // avoid the hero stall
          if (Math.abs(x) < 4.2 && z > -4.8 && z < 1.4) z = z < -1.7 ? -5.2 : 2.2;
          w.p.group.position.set(x, 0, z);
          w.p.group.rotation.y = dirn > 0 ? Math.PI / 2 : -Math.PI / 2;
        }
        w.p.walk(t * w.sp * 5.5 + w.phase, 0.9);
        void i;
      });
      // customer / merchant idles
      customer.idle(t);
      customer2.idle(t + 2);
      customer2.torso.rotation.z = Math.sin(t * 0.9) * 0.03;
      merchant.idle(t);
      // abacus
      const st = abacusState(t);
      ab.set(st.digits);
      // merchant arms: his own right hand works the beads (tracking the moving
      // rod) with the left braced on the counter; the detailed macro hand only
      // takes over for true macro framings from the customer's side of the counter
      merchant.torso.rotation.x = 0.28;
      const rest = t < 56 || t > 71.8;
      const bal2 = Math.sin(t * 0.7) * 0.04;
      bal.tilt(t > 45 ? Math.min(0.12, (t - 45) * 0.01) * Math.sin(t * 1.5) * 0.5 + bal2 : bal2);
      handG.visible = false;
      if (!rest) {
        merchant.torso.rotation.x = 0.36;
        const rod = st.activeRod >= 0 ? st.activeRod : 0;
        const rx = -ab.rodX(rod) + abG.position.x;
        let tz = abG.position.z + (st.activeRod >= 0 ? 0.01 + Math.sin(t * 6) * 0.01 : -0.06);
        let tx = rx;
        let tyy = 1.04;
        if (st.activeRod >= 0) {
          const pw = Math.sin(t * 9 + st.activeRod) * 0.5 + 0.5;
          tz += lerp(-0.08, 0.02, pw);
          tyy = 1.035 + (1 - pw) * 0.012;
        } else {
          // hovering above, between operations
          tx = abG.position.x + Math.sin(t * 0.8) * 0.08;
          tz = abG.position.z - 0.12;
          tyy = 1.1;
        }
        const macro = cam.position.z - abG.position.z > 0.14 && cam.position.distanceTo(abG.position) < 0.78;
        if (macro) {
          handG.visible = true;
          hand.pose(0.0, 1.0, 0.25);
          // fingertip is at local (0.029, ~0.18, 0) -> world (+x, 0, +z) after rotation
          handG.position.set(tx - 0.029, tyy, tz - 0.17);
          handG.rotation.set(0, 0.0, 0);
          // his forearm rests on the counter beside the abacus (never in mid-air)
          tmp.set(0.32, 1.02, -2.44);
          reachArm(merchant, "R", tmp);
        } else {
          // his own hand on the beads, following the rod that is moving
          tmp.set(tx, tyy + 0.045, tz + 0.01);
          reachArm(merchant, "R", tmp);
        }
        // left hand braces on the counter at the near corner of the abacus
        tmp.set(-0.44, 1.03, -2.42);
        reachArm(merchant, "L", tmp);
        merchant.head.rotation.x = 0.26;
        merchant.head.rotation.y = clamp((tx - merchant.group.position.x) * 0.9, -0.3, 0.3);
      } else {
        // idle gestures: counting on fingers, scratching head, etc.
        const bR = t > 51.7 && t < 54.0;
        if (bR) {
          tmp.set(0.52 + Math.sin(t * 7) * 0.02, 1.78, -2.62);
          reachArm(merchant, "R", tmp);
          merchant.head.rotation.x = 0.08;
        } else {
          tmp.set(0.3 + Math.sin(t * 1.2) * 0.1, 1.08 + Math.sin(t * 2.0) * 0.03, -2.28);
          reachArm(merchant, "R", tmp);
        }
        tmp.set(-0.5, 1.05, -2.38);
        reachArm(merchant, "L", tmp);
      }
      // customer holds a purse out at the pay moment
      if (t > 69.5 && t < 71.5) {
        tmp.set(0.35, 1.1, -1.35);
        reachArm(customer, "R", tmp, smoother(range(t, 69.5, 70.2)));
      } else {
        customer.armR.s.rotation.set(0, 0, -0.1);
        customer.armR.e.rotation.set(-0.2, 0, 0);
      }
      // sun glow when the camera turns toward the light
      const fwd = tmp.set(0, 0, -1).applyQuaternion(cam.quaternion);
      const toSun = sun.position.clone().sub(cam.position).normalize();
      const face = clamp(fwd.dot(toSun), 0, 1);
      sunGlow.position.copy(cam.position).addScaledVector(toSun, 70);
      const glowTarget = Math.pow(face, 3) * (moodName === "day" ? 0.45 : 0.75);
      sunGlow.material.opacity += (glowTarget - sunGlow.material.opacity) * 0.15;
      sunGlow.scale.setScalar(34 + 46 * Math.pow(face, 2));
      const isDawn = moodName === "dawn";
      dawnShafts.forEach((sh, i) => {
        sh.visible = isDawn;
        if (isDawn) sh.children.forEach((c) => (((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.07 + 0.05 * Math.sin(t * 0.6 + i)));
      });
      dust.points.position.set(cam.position.x * 0.0, 0, 0);
      dust.update(t);
      void clamp;
      void drawTex;
      void texClouds;
    },
  };
}

function texPlain(c: number) {
  return texCloth(c, c + 0x101008, 1, 4, [4, 2]);
}
