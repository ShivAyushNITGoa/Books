import * as THREE from "three";
import { M, shadowAll } from "./assets";
import { drawTex, texCloth, texGlow, texPlain, texWood, texTerracotta } from "./tex";
import { mat, rng, clamp } from "./util";

/* ------------------------------------------------------------------ */
/* People                                                              */
/* ------------------------------------------------------------------ */
export interface PersonOpts {
  tunic?: number;
  trim?: number;
  skin?: number;
  hair?: number;
  beard?: boolean;
  hat?: "petasos" | "cap" | "none";
  bald?: boolean;
  scale?: number;
  lod?: number;
  cloak?: number | null;
  female?: boolean;
  apron?: number | null;
}
export interface Person {
  group: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armL: { s: THREE.Group; e: THREE.Group; hand: THREE.Mesh };
  armR: { s: THREE.Group; e: THREE.Group; hand: THREE.Mesh };
  legL: { h: THREE.Group; k: THREE.Group };
  legR: { h: THREE.Group; k: THREE.Group };
  walk(phase: number, amp?: number): void;
  idle(t: number): void;
}
function limb(r1: number, r2: number, len: number, m: THREE.Material, seg = 10) {
  const geo = new THREE.CylinderGeometry(r1, r2, len, seg);
  geo.translate(0, -len / 2, 0);
  const me = new THREE.Mesh(geo, m);
  return me;
}

export function makePerson(o: PersonOpts = {}): Person {
  const lod = o.lod ?? 1;
  const seg = lod >= 1 ? 16 : 8;
  const skinM = M.skin(o.skin ?? 0xc58b62);
  const tunicM = mat(0xffffff, { map: texCloth(o.tunic ?? 0xe8dcc0, o.trim ?? 0xe8dcc0, 1, (o.tunic ?? 1) % 9, [2, 2]), roughness: 0.95, side: THREE.DoubleSide });
  tunicM.color.setHex(o.tunic ?? 0xe8dcc0);
  tunicM.map = texPlain(0xffffff, (o.tunic ?? 3) % 13, [3, 3], 0.28);
  const hairM = mat(o.hair ?? 0x2a1c14, { roughness: 0.9 });
  const g = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 0.92;
  g.add(hips);
  const torso = new THREE.Group();
  hips.add(torso);
  // tunic body
  const prof = [
    [0.255, -0.46],
    [0.225, -0.3],
    [0.17, -0.08],
    [0.145, 0.06],
    [0.165, 0.28],
    [0.15, 0.44],
    [0.085, 0.52],
    [0.05, 0.545],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, seg), tunicM);
  body.scale.set(1.1, 1, 0.72);
  torso.add(body);
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.018, 8, seg), mat(o.trim ?? 0x8a3b2a, { roughness: 0.8 }));
  sash.rotation.x = Math.PI / 2;
  sash.position.y = 0.04;
  sash.scale.set(1.1, 0.74, 1);
  torso.add(sash);
  if (o.cloak) {
    const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.5, seg, 1, true, Math.PI * 0.6, Math.PI * 1.1), mat(o.cloak, { roughness: 0.95, side: THREE.DoubleSide }));
    cl.position.set(0, 0.2, 0);
    cl.scale.z = 0.85;
    torso.add(cl);
  }
  if (o.apron) {
    const ap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.5, 0.012), mat(o.apron, { roughness: 0.95 }));
    ap.position.set(0, -0.1, 0.12);
    torso.add(ap);
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 10), skinM);
  neck.position.y = 0.57;
  torso.add(neck);
  // head
  const head = new THREE.Group();
  head.position.y = 0.68;
  torso.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.105, seg, seg - 4), skinM);
  skull.scale.set(0.92, 1.12, 1);
  head.add(skull);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), skinM);
  nose.scale.set(0.9, 1.3, 1.4);
  nose.position.set(0, -0.012, 0.105);
  head.add(nose);
  if (lod >= 1) {
    for (const s of [-1, 1]) {
      const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 10, 8), mat(0xf4efe6, { roughness: 0.3 }));
      eyeW.position.set(s * 0.038, 0.025, 0.088);
      eyeW.scale.z = 0.6;
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 8, 6), M.black());
      pup.position.set(s * 0.038, 0.025, 0.0955);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.0065, 0.01), hairM);
      brow.position.set(s * 0.038, 0.05, 0.092);
      brow.rotation.z = s * -0.12;
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), skinM);
      ear.scale.set(0.4, 1, 0.8);
      ear.position.set(s * 0.097, 0, -0.004);
      head.add(eyeW, pup, brow, ear);
    }
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.005, 0.006), mat(0x6e3328, { roughness: 0.5 }));
    mouth.position.set(0, -0.052, 0.094);
    head.add(mouth);
  }
  if (!o.bald) {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.11, seg, seg - 4, 0, Math.PI * 2, 0, Math.PI * (o.female ? 0.8 : 0.58)), hairM);
    hair.rotation.x = -0.42;
    hair.scale.set(0.95, 1.12, 1.02);
    head.add(hair);
  }
  if (o.beard) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), hairM);
    b.scale.set(1.0, 0.8, 0.7);
    b.position.set(0, -0.092, 0.03);
    head.add(b);
  }
  if (o.hat === "petasos") {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.01, 20), mat(0xc9a35a, { roughness: 0.95 }));
    brim.position.y = 0.075;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.09, 16), mat(0xc9a35a, { roughness: 0.95 }));
    crown.position.y = 0.12;
    head.add(brim, crown);
  } else if (o.hat === "cap") {
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.113, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mat(0xa8452f, { roughness: 0.9 }));
    c.position.y = 0.015;
    head.add(c);
  }
  // arms
  const mkArm = (sx: number) => {
    const s = new THREE.Group();
    s.position.set(sx * 0.2, 0.46, 0);
    torso.add(s);
    const up = limb(0.05, 0.043, 0.29, tunicM, 10);
    s.add(up);
    const e = new THREE.Group();
    e.position.y = -0.29;
    s.add(e);
    const fore = limb(0.04, 0.03, 0.26, skinM, 10);
    e.add(fore);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), skinM);
    hand.scale.set(0.8, 1.2, 0.55);
    hand.position.y = -0.3;
    e.add(hand);
    return { s, e, hand };
  };
  const armL = mkArm(-1),
    armR = mkArm(1);
  armL.s.rotation.z = 0.1;
  armR.s.rotation.z = -0.1;
  // legs
  const mkLeg = (sx: number) => {
    const h = new THREE.Group();
    h.position.set(sx * 0.09, 0, 0);
    hips.add(h);
    h.add(limb(0.062, 0.048, 0.45, skinM, 10));
    const k = new THREE.Group();
    k.position.y = -0.45;
    h.add(k);
    k.add(limb(0.046, 0.034, 0.44, skinM, 10));
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.04, 0.24), mat(0x5a3a22, { roughness: 0.8 }));
    foot.position.set(0, -0.455, 0.05);
    k.add(foot);
    return { h, k };
  };
  const legL = mkLeg(-1),
    legR = mkLeg(1);
  g.scale.setScalar(o.scale ?? 1);
  shadowAll(g);
  const p: Person = {
    group: g,
    hips,
    torso,
    head,
    armL,
    armR,
    legL,
    legR,
    walk(ph, amp = 1) {
      const s = Math.sin(ph),
        c = Math.cos(ph);
      legL.h.rotation.x = s * 0.55 * amp;
      legR.h.rotation.x = -s * 0.55 * amp;
      legL.k.rotation.x = Math.max(0, -c) * 0.8 * amp;
      legR.k.rotation.x = Math.max(0, c) * 0.8 * amp;
      armL.s.rotation.x = -s * 0.45 * amp;
      armR.s.rotation.x = s * 0.45 * amp;
      armL.e.rotation.x = -0.25 * amp;
      armR.e.rotation.x = -0.25 * amp;
      hips.position.y = 0.92 - Math.abs(Math.cos(ph)) * 0.025 * amp;
      torso.rotation.y = s * 0.08 * amp;
    },
    idle(t) {
      torso.rotation.z = Math.sin(t * 1.3) * 0.012;
      head.rotation.y = Math.sin(t * 0.7) * 0.15;
    },
  };
  return p;
}

/* ------------------------------------------------------------------ */
/* Hand (macro-capable)                                                */
/* ------------------------------------------------------------------ */
export function makeHand(skinHex = 0xc58b62, sleeve = 0xe8dcc0) {
  const skin = M.skin(skinHex);
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.088, 0.026), skin);
  palm.position.y = 0.046;
  g.add(palm);
  const knuck = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.026, 12), skin);
  knuck.rotation.x = Math.PI / 2;
  knuck.position.y = 0.09;
  knuck.scale.set(1, 1, 1);
  g.add(knuck);
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.03, 12), skin);
  wrist.position.y = -0.005;
  wrist.scale.z = 0.7;
  g.add(wrist);
  const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.032, 0.26, 12), skin);
  fore.position.y = -0.14;
  fore.scale.z = 0.8;
  g.add(fore);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.14, 14), mat(sleeve, { roughness: 0.95 }));
  cuff.position.y = -0.27;
  cuff.scale.z = 0.85;
  g.add(cuff);
  const fingers: THREE.Group[][] = [];
  const lens = [0.04, 0.027, 0.022];
  const defs: [number, number, number][] = [
    [0.029, 0.0086, 1.0],
    [0.0095, 0.0092, 1.1],
    [-0.0095, 0.0088, 1.0],
    [-0.028, 0.0078, 0.82],
  ];
  defs.forEach(([x, r, s]) => {
    const chain: THREE.Group[] = [];
    let parent: THREE.Object3D = g;
    let yy = 0.092;
    lens.forEach((l, i) => {
      const j = new THREE.Group();
      j.position.set(i === 0 ? x : 0, yy, 0);
      const seg = new THREE.Mesh(new THREE.CapsuleGeometry(r * (1 - i * 0.1), l * s - r, 4, 8), skin);
      seg.position.y = (l * s) / 2;
      j.add(seg);
      parent.add(j);
      chain.push(j);
      parent = j;
      yy = l * s;
    });
    fingers.push(chain);
  });
  // thumb
  const thumb: THREE.Group[] = [];
  {
    const base = new THREE.Group();
    base.position.set(0.041, 0.022, 0);
    base.rotation.z = -0.65;
    g.add(base);
    const s1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, 0.03, 4, 8), skin);
    s1.position.y = 0.02;
    base.add(s1);
    const j2 = new THREE.Group();
    j2.position.y = 0.04;
    base.add(j2);
    const s2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.022, 4, 8), skin);
    s2.position.y = 0.014;
    j2.add(s2);
    thumb.push(base, j2);
  }
  function pose(index: number, others: number, th = 0.2) {
    fingers.forEach((chain, fi) => {
      const c = fi === 0 ? index : others;
      chain[0].rotation.x = c * 1.35;
      chain[1].rotation.x = c * 1.6;
      chain[2].rotation.x = c * 1.1;
    });
    thumb[0].rotation.x = th * 0.6;
    thumb[1].rotation.x = th;
  }
  pose(0.0, 1, 0.3);
  shadowAll(g);
  return { group: g, pose, fingers };
}

/* ------------------------------------------------------------------ */
/* Animals                                                             */
/* ------------------------------------------------------------------ */
export function makeSheep(seed = 1, goat = false) {
  const r = rng(seed);
  const g = new THREE.Group();
  const woolM = mat(goat ? 0xb7a58c : 0xeee6d4, { roughness: 1, map: texPlain(0xffffff, seed, [2, 2], 0.6) });
  const body = new THREE.Group();
  g.add(body);
  const cnt = goat ? 1 : 9;
  for (let i = 0; i < cnt; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(goat ? 0.3 : 0.2 + r() * 0.04, 14, 10), woolM);
    if (goat) s.scale.set(1.4, 0.75, 0.8);
    else s.position.set((r() - 0.5) * 0.45, 0.7 + (r() - 0.5) * 0.12, (r() - 0.5) * 0.2);
    if (goat) s.position.set(0, 0.65, 0);
    body.add(s);
  }
  const headM = mat(goat ? 0x6a5a48 : 0x4a3d33, { roughness: 0.8 });
  const head = new THREE.Group();
  head.position.set(0.38, 0.78, 0);
  body.add(head);
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), headM);
  hm.scale.set(1.5, 1, 0.85);
  hm.position.x = 0.08;
  head.add(hm);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), headM);
    ear.scale.set(1.6, 0.4, 0.7);
    ear.position.set(-0.01, 0.03, s * 0.09);
    ear.rotation.x = s * 0.5;
    head.add(ear);
    if (goat) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.16, 6), mat(0xd8cdb2));
      horn.position.set(0.0, 0.1, s * 0.04);
      horn.rotation.z = 0.6;
      head.add(horn);
    }
  }
  const legM = mat(0x2f2620, { roughness: 0.9 });
  [
    [0.22, 0.1],
    [0.22, -0.1],
    [-0.22, 0.1],
    [-0.22, -0.1],
  ].forEach(([x, z]) => {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.45, 6), legM);
    l.position.set(x, 0.23, z);
    g.add(l);
  });
  shadowAll(g);
  return {
    group: g,
    update(t: number) {
      head.rotation.z = -0.3 - Math.max(0, Math.sin(t * 0.8 + seed * 3)) * 0.5;
      body.position.y = Math.sin(t * 1.6 + seed) * 0.005;
    },
  };
}

/* ------------------------------------------------------------------ */
/* Props                                                               */
/* ------------------------------------------------------------------ */
export function lathe(profile: [number, number][], m: THREE.Material, seg = 28) {
  return new THREE.Mesh(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), seg), m);
}
export function makeAmphora(h = 0.9, color = 0xb3562f, seed = 1) {
  const g = new THREE.Group();
  const m = mat(0xffffff, { map: texPlain(color, seed, [1, 2], 0.5), roughness: 0.85, side: THREE.DoubleSide });
  m.color.setHex(0xffffff);
  const s = h / 0.9;
  const body = lathe(
    [
      [0.0, 0],
      [0.03 * s, 0.0],
      [0.06 * s, 0.1 * s],
      [0.19 * s, 0.38 * s],
      [0.215 * s, 0.5 * s],
      [0.17 * s, 0.68 * s],
      [0.075 * s, 0.78 * s],
      [0.06 * s, 0.86 * s],
      [0.085 * s, 0.9 * s],
      [0.07 * s, 0.905 * s],
      [0.045 * s, 0.88 * s],
    ],
    m,
    24,
  );
  g.add(body);
  for (const sx of [-1, 1]) {
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.11 * s, 0.017 * s, 8, 14, Math.PI), m);
    hd.position.set(sx * 0.0, 0.8 * s, 0);
    hd.rotation.set(0, sx * Math.PI * 0.5, Math.PI * 1.0);
    hd.position.x = sx * 0.07 * s;
    hd.scale.set(0.45, 1, 1);
    g.add(hd);
  }
  // decorative band
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * s, 0.2 * s, 0.025 * s, 24, 1, true), mat(0x2b1a10, { roughness: 0.9, side: THREE.DoubleSide }));
  band.position.y = 0.52 * s;
  band.scale.set(1.01, 1, 1.01);
  g.add(band);
  shadowAll(g);
  return g;
}
export function makePithos(h = 1, color = 0xa5522d) {
  const m = mat(color, { roughness: 0.9, map: texTerracotta(4), side: THREE.DoubleSide });
  const s = h;
  const j = lathe(
    [
      [0, 0],
      [0.22 * s, 0.0],
      [0.3 * s, 0.25 * s],
      [0.36 * s, 0.55 * s],
      [0.3 * s, 0.82 * s],
      [0.2 * s, 0.94 * s],
      [0.22 * s, 1.0 * s],
      [0.19 * s, 1.0 * s],
    ],
    m,
    28,
  );
  const g = new THREE.Group();
  g.add(j);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * s, 0.17 * s, 0.03, 20), mat(0x2b2018, { roughness: 1 }));
  lid.position.y = 0.97 * s;
  g.add(lid);
  shadowAll(g);
  return g;
}
export function makeBasket(grain = true, r = 0.3, h = 0.28, seed = 3) {
  const g = new THREE.Group();
  const weave = drawTex(256, 128, (c, w, hh) => {
    c.fillStyle = "#9b7340";
    c.fillRect(0, 0, w, hh);
    for (let y = 0; y < hh; y += 8)
      for (let x = 0; x < w; x += 16) {
        c.fillStyle = (x / 16 + y / 8) % 2 ? "#7c5a2e" : "#b88c52";
        c.fillRect(x + (y / 8 % 2 ? 8 : 0), y, 14, 6);
      }
  });
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping;
  weave.repeat.set(3, 1);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.72, h, 24, 1, true), mat(0xffffff, { map: weave, roughness: 0.95, side: THREE.DoubleSide }));
  body.position.y = h / 2;
  g.add(body);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(r * 0.72, 20), mat(0x7c5a2e));
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = 0.01;
  g.add(bottom);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 28), mat(0x6e4f27));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = h;
  g.add(rim);
  if (grain) {
    const geo = new THREE.SphereGeometry(r * 0.98, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.2);
    const p = geo.attributes.position;
    const rr = rng(seed);
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + (rr() - 0.5) * 0.012);
    geo.computeVertexNormals();
    const gm = new THREE.Mesh(geo, mat(0xe0b85a, { roughness: 0.85, map: texPlain(0xffffff, seed, [4, 4], 0.5) }));
    gm.scale.y = 0.9;
    gm.position.y = h - r * 0.98 * (1 - Math.cos(Math.PI * 0.2)) * 0.9 + 0.01;
    g.add(gm);
  }
  shadowAll(g);
  return g;
}
export function makeSack(color = 0xd8c9a2, s = 1) {
  const m = mat(color, { roughness: 1, map: texPlain(0xffffff, 5, [2, 2], 0.4) });
  const g = new THREE.Group();
  const b = lathe(
    [
      [0, 0],
      [0.18 * s, 0.0],
      [0.25 * s, 0.14 * s],
      [0.23 * s, 0.32 * s],
      [0.12 * s, 0.48 * s],
      [0.05 * s, 0.55 * s],
      [0.09 * s, 0.6 * s],
    ],
    m,
    16,
  );
  g.add(b);
  shadowAll(g);
  return g;
}
export function makeOilLamp() {
  const g = new THREE.Group();
  const clay = mat(0xa2582f, { roughness: 0.75, map: texTerracotta(2) });
  const body = lathe(
    [
      [0, 0],
      [0.022, 0.0],
      [0.04, 0.012],
      [0.043, 0.026],
      [0.03, 0.036],
      [0.0, 0.037],
    ],
    clay,
    20,
  );
  g.add(body);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.014, 0.05, 10), clay);
  nozzle.rotation.z = Math.PI / 2;
  nozzle.position.set(0.055, 0.026, 0);
  g.add(nozzle);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.005, 6, 12, Math.PI * 1.5), clay);
  handle.position.set(-0.047, 0.026, 0);
  g.add(handle);
  const oil = new THREE.Mesh(new THREE.CircleGeometry(0.029, 16), mat(0x3a2a08, { roughness: 0.1, metalness: 0.4 }));
  oil.rotation.x = -Math.PI / 2;
  oil.position.y = 0.033;
  g.add(oil);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffc766, toneMapped: false }));
  flame.scale.set(0.7, 2.2, 0.7);
  flame.position.set(0.082, 0.048, 0);
  g.add(flame);
  const inner = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfff3d0, toneMapped: false }));
  inner.scale.set(0.7, 1.8, 0.7);
  inner.position.set(0.082, 0.044, 0);
  g.add(inner);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: texGlow(), color: 0xff9a40, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.45 }));
  glow.scale.set(0.1, 0.1, 1);
  glow.position.set(0.082, 0.05, 0);
  g.add(glow);
  const light = new THREE.PointLight(0xff9a45, 0.6, 3, 2);
  light.position.set(0.082, 0.07, 0);
  g.add(light);
  shadowAll(g, true, true);
  return {
    group: g,
    update(t: number) {
      const f = 1 + Math.sin(t * 17) * 0.08 + Math.sin(t * 31 + 1) * 0.06;
      flame.scale.set(0.7 * f, 2.2 * (1 + (f - 1) * 1.4), 0.7 * f);
      glow.scale.setScalar(0.1 * f);
      light.intensity = 0.55 * f;
    },
  };
}
export function makeScroll(len = 0.3) {
  const g = new THREE.Group();
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, len, 18), M.paper());
  roll.rotation.z = Math.PI / 2;
  g.add(roll);
  for (const s of [-1, 1]) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 8), M.walnut());
    k.rotation.z = Math.PI / 2;
    k.position.x = s * (len / 2 + 0.012);
    g.add(k);
  }
  shadowAll(g);
  return g;
}
export function makeWaxTablet(lines = "ΑΒΓΔ ΕΖΗΘ ΙΚΛΜ") {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.014, 0.14), M.oak());
  g.add(frame);
  const tex = drawTex(256, 180, (c, w, h) => {
    c.fillStyle = "#3d2a1a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#e4d3a0";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#5b4426";
    c.lineWidth = 2.5;
    c.font = "bold 22px serif";
    c.fillStyle = "#4b3820";
    lines.split(" ").forEach((l, i) => c.fillText(l + " " + "|||".slice(0, (i % 3) + 1), 18, 40 + i * 40));
  });
  const wax = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.115), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  wax.rotation.x = -Math.PI / 2;
  wax.position.y = 0.0075;
  g.add(wax);
  shadowAll(g);
  return g;
}
export function makeBalance() {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.36, 10), M.bronze(3, 0.1));
  post.position.y = 0.18;
  g.add(post);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.02, 16), M.bronze(3, 0.1));
  base.position.y = 0.01;
  g.add(base);
  const beam = new THREE.Group();
  beam.position.y = 0.36;
  g.add(beam);
  const bm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.012), M.bronze(3, 0.1));
  beam.add(bm);
  const pans: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const pan = new THREE.Group();
    pan.position.set(s * 0.17, 0, 0);
    beam.add(pan);
    for (const a of [0, 1, 2]) {
      const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.17, 4), M.steel());
      const ang = (a / 3) * Math.PI * 2;
      ch.position.set(Math.cos(ang) * 0.03, -0.085, Math.sin(ang) * 0.03);
      ch.rotation.set(Math.sin(ang) * 0.17, 0, -Math.cos(ang) * 0.17);
      pan.add(ch);
    }
    const dish = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 8, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), M.bronze(5, 0.1));
    dish.position.y = -0.17;
    dish.material = (dish.material as THREE.MeshStandardMaterial).clone();
    (dish.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    pan.add(dish);
    pans.push(pan);
  }
  shadowAll(g);
  return {
    group: g,
    tilt(a: number) {
      beam.rotation.z = a;
      pans[0].position.y = Math.sin(a) * -0.17 * 1;
      pans[1].position.y = Math.sin(a) * 0.17 * 1;
      pans[0].position.x = -Math.cos(a) * 0.17;
      pans[1].position.x = Math.cos(a) * 0.17;
    },
  };
}
export function makeCoin(n = 1) {
  const g = new THREE.Group();
  const gm = new THREE.CylinderGeometry(0.012, 0.012, 0.0018, 16);
  for (let i = 0; i < n; i++) {
    const c = new THREE.Mesh(gm, mat(0xe6bb4a, { metalness: 1, roughness: 0.25 }));
    c.position.set((i % 3) * 0.002, i * 0.002, 0);
    c.castShadow = true;
    g.add(c);
  }
  return g;
}

export function makeTrees() {
  /* olive & cypress templates */
  const olive = () => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 2.2, 8), mat(0x6e5f4e, { roughness: 1, map: texPlain(0xffffff, 2, [1, 2], 0.7) }));
    trunk.position.y = 1.1;
    trunk.rotation.z = 0.12;
    g.add(trunk);
    const leaf = mat(0x7d8f5b, { roughness: 0.9, map: texPlain(0xffffff, 6, [2, 2], 0.7) });
    const r = rng(7);
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + r() * 0.5, 1), leaf);
      s.scale.y = 0.62;
      s.position.set((r() - 0.5) * 2.2, 2.5 + r() * 0.8, (r() - 0.5) * 2.2);
      g.add(s);
    }
    shadowAll(g);
    return g;
  };
  const cypress = () => {
    const g = new THREE.Group();
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.7, 5.5, 8), mat(0x2f4a2a, { roughness: 1, map: texPlain(0xffffff, 3, [2, 3], 0.7) }));
    c.position.y = 2.75;
    c.scale.x = 0.8;
    g.add(c);
    shadowAll(g);
    return g;
  };
  return { olive, cypress };
}

export const keepTex = { texWood };
export const _c = clamp;

/* ------------------------------------------------------------------ */
/* Two-bone arm IK: place the hand at a world-space target             */
/* ------------------------------------------------------------------ */
const _v1 = new THREE.Vector3(),
  _v2 = new THREE.Vector3(),
  _v3 = new THREE.Vector3(),
  _q1 = new THREE.Quaternion(),
  _q2 = new THREE.Quaternion(),
  _down = new THREE.Vector3(0, -1, 0);
export function reachArm(p: Person, side: "L" | "R", worldTarget: THREE.Vector3, weight = 1) {
  const arm = side === "L" ? p.armL : p.armR;
  const sx = side === "L" ? -1 : 1;
  p.group.updateWorldMatrix(true, true);
  const T = p.torso.worldToLocal(_v1.copy(worldTarget));
  const S = arm.s.position;
  const L1 = 0.29,
    L2 = 0.3;
  const v = _v2.copy(T).sub(S);
  const dist = v.length();
  const d = Math.min(Math.max(dist, 0.08), (L1 + L2) * 0.998);
  v.normalize();
  const ang = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const pole = _v3.set(sx * 0.45, -1, -0.15).normalize();
  const n = new THREE.Vector3().crossVectors(v, pole).normalize();
  const a = v.clone().applyAxisAngle(n, ang);
  const b = v.clone().applyAxisAngle(n, -ang);
  const upper = a.dot(pole) > b.dot(pole) ? a : b;
  _q1.setFromUnitVectors(_down, upper);
  const elbow = S.clone().addScaledVector(upper, L1);
  const fore = T.clone().sub(elbow).normalize();
  fore.applyQuaternion(_q1.clone().invert());
  _q2.setFromUnitVectors(_down, fore);
  if (weight >= 1) {
    arm.s.quaternion.copy(_q1);
    arm.e.quaternion.copy(_q2);
  } else {
    arm.s.quaternion.slerp(_q1, weight);
    arm.e.quaternion.slerp(_q2, weight);
  }
}
