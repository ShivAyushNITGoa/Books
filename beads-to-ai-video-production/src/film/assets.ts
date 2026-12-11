import * as THREE from "three";
import { drawTex, texBronze, texWood, texGlow } from "./tex";
import { clamp, lerp, mat, rng, sstep } from "./util";

/* ------------------------------------------------------------------ */
/* shared materials                                                    */
/* ------------------------------------------------------------------ */
const mcache: Record<string, THREE.Material> = {};
function cached<T extends THREE.Material>(k: string, f: () => T): T {
  return (mcache[k] ??= f()) as T;
}
export const M = {
  bronze: (seed = 4, patina = 0.3) =>
    cached(`bronze${seed}${patina}`, () => {
      const { map, rough } = texBronze(seed, patina, [1, 1]);
      return new THREE.MeshStandardMaterial({ map, roughnessMap: rough, color: 0xffffff, metalness: 0.92, roughness: 1 });
    }),
  brassClean: () => cached("brass", () => mat(0xd9a441, { metalness: 1, roughness: 0.28 })),
  iron: () => cached("iron", () => mat(0x2c2c30, { metalness: 0.9, roughness: 0.5 })),
  steel: () => cached("steel", () => mat(0xb9bcc2, { metalness: 1, roughness: 0.25 })),
  walnut: () => cached("walnut", () => mat(0xffffff, { map: texWood(0x5a3a22, 4, [1, 1], 4), roughness: 0.55 })),
  oak: () => cached("oak", () => mat(0xffffff, { map: texWood(0x9b7248, 8, [1, 1], 5), roughness: 0.7 })),
  skin: (tone = 0xc98b63) => cached(`skin${tone}`, () => mat(tone, { roughness: 0.62 })),
  paper: () => cached("paper", () => mat(0xe9dcb6, { roughness: 0.95 })),
  black: () => cached("black", () => mat(0x08080a, { roughness: 0.35, metalness: 0.3 })),
};

export const shadowAll = (o: THREE.Object3D, cast = true, receive = true) => {
  o.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return o;
};

function fixUV(g: THREE.BufferGeometry, s = 8) {
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = p.getX(i) * s + p.getZ(i) * 3;
    uv[i * 2 + 1] = p.getY(i) * s + p.getZ(i) * 5;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

/* ------------------------------------------------------------------ */
/* Gears                                                               */
/* ------------------------------------------------------------------ */
export function gearGeometry(N: number, m: number, thick: number, holeR: number, spokes = 0, uvScale = 26) {
  const R = (m * N) / 2;
  const rt = R + m * 0.9,
    rr = R - m * 1.1,
    p = (Math.PI * 2) / N;
  const shape = new THREE.Shape();
  const prof: [number, number][] = [
    [-0.5, rr],
    [-0.27, rr],
    [-0.13, rt],
    [0.13, rt],
    [0.27, rr],
  ];
  let first = true;
  for (let k = 0; k < N; k++)
    for (const [o, r] of prof) {
      const a = (k + o) * p;
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      if (first) {
        shape.moveTo(x, y);
        first = false;
      } else shape.lineTo(x, y);
    }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  if (spokes > 0) {
    const r1 = Math.max(holeR * 2.2, rr * 0.3),
      r2 = rr * 0.86;
    for (let s = 0; s < spokes; s++) {
      const c = ((s + 0.5) * Math.PI * 2) / spokes;
      const hw = (Math.PI / spokes) * 0.62;
      const path = new THREE.Path();
      const steps = 8;
      for (let i = 0; i <= steps; i++) {
        const a = c - hw + (2 * hw * i) / steps;
        const x = Math.cos(a) * r2,
          y = Math.sin(a) * r2;
        if (i === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      }
      for (let i = steps; i >= 0; i--) {
        const a = c - hw * 0.8 + (2 * hw * 0.8 * i) / steps;
        path.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      }
      path.closePath();
      shape.holes.push(path);
    }
  }
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: thick,
    bevelEnabled: true,
    bevelThickness: thick * 0.14,
    bevelSize: m * 0.1,
    bevelSegments: 1,
    curveSegments: 10,
  });
  g.translate(0, 0, -thick / 2);
  fixUV(g, uvScale);
  return g;
}

export interface GearSpec {
  N: number;
  m?: number;
  x: number;
  y: number;
  z: number;
  /** parent gear index this one meshes with (planar) */
  mesh?: number;
  /** angle from parent center toward this gear */
  alpha?: number;
  /** coaxial with gear index (same angle) */
  coax?: number;
  thick?: number;
  spokes?: number;
  seed?: number;
  patina?: number;
}
export interface GearTrain {
  group: THREE.Group;
  gears: { mesh: THREE.Mesh; spec: GearSpec; R: number }[];
  setAngle(a: number): void;
}
/** Generic gear train whose teeth phase-lock. Gear 0 is the driver. */
export function buildGearTrain(specs: GearSpec[], mod = 0.0024): GearTrain {
  const group = new THREE.Group();
  const gears: GearTrain["gears"] = [];
  specs.forEach((s) => {
    const m = s.m ?? mod;
    const geo = gearGeometry(s.N, m, s.thick ?? 0.004, Math.max(0.0035, m * 1.6), s.spokes ?? (s.N > 40 ? 4 : 0));
    const mesh = new THREE.Mesh(geo, M.bronze(s.seed ?? 4, s.patina ?? 0.3));
    mesh.position.set(s.x, s.y, s.z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    gears.push({ mesh, spec: s, R: (m * s.N) / 2 });
    // axle pin
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, (s.thick ?? 0.004) * 3.5, 8), M.steel());
    pin.rotation.x = Math.PI / 2;
    mesh.add(pin);
  });
  const setAngle = (a: number) => {
    const th: number[] = [];
    specs.forEach((s, i) => {
      if (i === 0) th[i] = a;
      else if (s.coax !== undefined) th[i] = th[s.coax];
      else if (s.mesh !== undefined) {
        const p = specs[s.mesh];
        const alpha = s.alpha ?? 0;
        const th0 = th[s.mesh];
        const N1 = p.N,
          N2 = s.N;
        // phase-locked: theta2 = alpha + pi - pi/N2 - (N1/N2)*(theta1 - theta1_ref) with theta1_ref tied to alpha
        const base = alpha + Math.PI - Math.PI / N2;
        const ref = alpha; // parent tooth centred toward child when th1 = alpha (mod pitch)
        th[i] = base - (N1 / N2) * (th0 - ref);
      }
      gears[i].mesh.rotation.z = th[i];
    });
  };
  setAngle(0);
  return { group, gears, setAngle };
}

/** Antikythera-style mechanism: boxwood frame + exposed gear train + front dial. */
export function makeAntikythera() {
  const g = new THREE.Group();
  // gear layout (planar train with coaxial stacks). Centre distances follow mesh geometry.
  const m = 0.0024;
  const specs: GearSpec[] = [];
  const R = (N: number) => (m * N) / 2;
  const add = (s: GearSpec) => specs.push(s) - 1;
  const a = add({ N: 56, x: 0, y: 0, z: 0, spokes: 4, thick: 0.0042, seed: 4 }); // main driven gear
  const place = (parent: number, N: number, ang: number, z: number, extra: Partial<GearSpec> = {}) => {
    const p = specs[parent];
    const d = R(p.N) + R(N);
    return add({ N, x: p.x + Math.cos(ang) * d, y: p.y + Math.sin(ang) * d, z, mesh: parent, alpha: ang, ...extra });
  };
  const b = place(a, 32, 0.35, 0.0, { seed: 6 });
  const c = add({ N: 20, x: specs[b].x, y: specs[b].y, z: 0.0075, coax: b, seed: 5 });
  const d = place(c, 44, 0.9, 0.0075, { spokes: 4, seed: 7 });
  const e = place(a, 24, 2.4, 0.0, { seed: 8 });
  const f = place(e, 40, 3.2, 0.0, { spokes: 4, seed: 9 });
  const h = add({ N: 18, x: specs[f].x, y: specs[f].y, z: 0.0075, coax: f, seed: 10 });
  const i = place(h, 36, 3.9, 0.0075, { seed: 11 });
  const j = place(a, 28, -1.0, 0.0, { seed: 12 });
  const k = place(j, 48, -0.3, 0.0, { spokes: 4, seed: 13 });
  const l = place(d, 26, 0.1, 0.0075, { seed: 14 });
  void [i, k, l];
  const train = buildGearTrain(specs, m);
  g.add(train.group);
  // centre the train, size the case to its bounds
  const bb = new THREE.Box3().setFromObject(train.group);
  const cx = (bb.min.x + bb.max.x) / 2,
    cy = (bb.min.y + bb.max.y) / 2;
  train.group.position.set(-cx, -cy, 0);
  const W = bb.max.x - bb.min.x + 0.03,
    H = bb.max.y - bb.min.y + 0.03;
  const caseMat = M.oak();
  const frame = new THREE.Group();
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, mt: THREE.Material = caseMat) => {
    const mm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt);
    mm.position.set(x, y, z);
    mm.castShadow = mm.receiveShadow = true;
    frame.add(mm);
    return mm;
  };
  box(W + 0.016, 0.008, 0.034, 0, H / 2 + 0.004, 0);
  box(W + 0.016, 0.008, 0.034, 0, -H / 2 - 0.004, 0);
  box(0.008, H + 0.016, 0.034, -W / 2 - 0.004, 0, 0);
  box(0.008, H + 0.016, 0.034, W / 2 + 0.004, 0, 0);
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.0025), M.bronze(21, 0.62));
  back.position.set(0, 0, -0.0125);
  back.castShadow = back.receiveShadow = true;
  frame.add(back);
  for (const [x, y] of [
    [-W / 2 + 0.012, H / 2 - 0.012],
    [W / 2 - 0.012, H / 2 - 0.012],
    [-W / 2 + 0.012, -H / 2 + 0.012],
    [W / 2 - 0.012, -H / 2 + 0.012],
  ]) {
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.026, 10), M.brassClean());
    pl.rotation.x = Math.PI / 2;
    pl.position.set(x, y, 0);
    frame.add(pl);
  }
  g.add(frame);
  // front dial (concentric calendar rings with Greek-like inscription)
  const dialTex = drawTex(1024, 1024, (c, w, h) => {
    c.fillStyle = "#7d5a31";
    c.fillRect(0, 0, w, h);
    const grd = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w / 2);
    grd.addColorStop(0, "#c89a54");
    grd.addColorStop(1, "#6a4a25");
    c.fillStyle = grd;
    c.beginPath();
    c.arc(w / 2, h / 2, w / 2 - 6, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#2c1b0a";
    for (const [r, lw] of [
      [490, 6],
      [430, 3],
      [350, 3],
      [270, 4],
      [150, 3],
    ] as const) {
      c.lineWidth = lw;
      c.beginPath();
      c.arc(w / 2, h / 2, r, 0, Math.PI * 2);
      c.stroke();
    }
    c.lineWidth = 2;
    for (let q = 0; q < 360; q += 1) {
      const aa = (q * Math.PI) / 180;
      const l = q % 30 === 0 ? 38 : q % 5 === 0 ? 22 : 10;
      c.beginPath();
      c.moveTo(w / 2 + Math.cos(aa) * 430, h / 2 + Math.sin(aa) * 430);
      c.lineTo(w / 2 + Math.cos(aa) * (430 - l), h / 2 + Math.sin(aa) * (430 - l));
      c.stroke();
    }
    c.fillStyle = "#2c1b0a";
    c.font = "bold 40px serif";
    c.textAlign = "center";
    const zod = "ΚΡΙ ΤΑΥ ΔΙΔ ΚΑΡ ΛΕΩ ΠΑΡ ΧΗΛ ΣΚΟ ΤΟΞ ΑΙΓ ΥΔΡ ΙΧΘ".split(" ");
    zod.forEach((z, q) => {
      const aa = ((q * 30 + 15) * Math.PI) / 180;
      c.save();
      c.translate(w / 2 + Math.cos(aa) * 385, h / 2 + Math.sin(aa) * 385);
      c.rotate(aa + Math.PI / 2);
      c.fillText(z, 0, 0);
      c.restore();
    });
    c.font = "30px serif";
    const insc = "ΕΠΙΣΤΗΜΗ ΤΩΝ ΑΣΤΡΩΝ ΕΤΟΥΣ ΚΥΚΛΟΣ ΣΕΛΗΝΗ ΗΛΙΟΣ ΜΗΝ ";
    for (let q = 0; q < 60; q++) {
      const aa = (q / 60) * Math.PI * 2;
      c.save();
      c.translate(w / 2 + Math.cos(aa) * 310, h / 2 + Math.sin(aa) * 310);
      c.rotate(aa + Math.PI / 2);
      c.fillText(insc[q % insc.length], 0, 0);
      c.restore();
    }
    // spiral
    c.lineWidth = 3;
    c.beginPath();
    for (let q = 0; q < 1200; q++) {
      const rr = 40 + q * 0.09,
        aa = q * 0.02;
      const x = w / 2 + Math.cos(aa) * rr,
        y = h / 2 + Math.sin(aa) * rr;
      q === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.stroke();
  });
  const dialMat = new THREE.MeshStandardMaterial({ map: dialTex, metalness: 0.7, roughness: 0.5, transparent: true, alphaTest: 0.5 });
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.058, 96, 0.4, Math.PI * 1.55), dialMat);
  dial.position.set(W * 0.16, H * 0.12, 0.0125);
  dial.castShadow = true;
  g.add(dial);
  // hands
  const hand = (len: number, col: number) => {
    const hm = new THREE.Mesh(new THREE.BoxGeometry(0.0016, len, 0.0012), mat(col, { metalness: 1, roughness: 0.3 }));
    hm.geometry.translate(0, len / 2, 0);
    const holder = new THREE.Group();
    holder.add(hm);
    holder.position.set(W * 0.16, H * 0.12, 0.0138);
    g.add(holder);
    return holder;
  };
  const sun = hand(0.05, 0xe6b84a);
  const moon = hand(0.042, 0xd5dbe4);
  // crank
  const crank = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.05, 10), M.steel());
  shaft.rotation.z = Math.PI / 2;
  shaft.position.x = 0.025;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.04, 0.003), M.brassClean());
  arm.position.set(0.05, -0.02, 0);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.014, 12), M.walnut());
  knob.rotation.x = Math.PI / 2;
  knob.position.set(0.05, -0.04, 0.005);
  crank.add(shaft, arm, knob);
  crank.position.set(W / 2 + 0.01, 0, 0.0);
  crank.rotation.x = 0;
  g.add(crank);
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = true;
  });
  return {
    group: g,
    train,
    /** crank angle in radians drives everything */
    setAngle(angle: number) {
      train.setAngle(angle);
      sun.rotation.z = -angle * 0.14;
      moon.rotation.z = -angle * 1.7;
      crank.rotation.x = angle * 0.3;
    },
  };
}

/* ------------------------------------------------------------------ */
/* Abacus                                                              */
/* ------------------------------------------------------------------ */
export const ABACUS = { rods: 7, spacing: 0.056, H: 0.24, bar: 0.05, bead: 0.027 };
export function makeAbacus() {
  const { rods, spacing, H, bar, bead } = ABACUS;
  const g = new THREE.Group();
  const W = rods * spacing + 0.03;
  const frameMat = M.walnut();
  const fb = (w: number, h: number, d: number, x: number, y: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMat);
    m.position.set(x, y, 0);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  };
  fb(W + 0.03, 0.018, 0.036, 0, H / 2 + 0.009);
  fb(W + 0.03, 0.018, 0.036, 0, -H / 2 - 0.009);
  fb(0.018, H + 0.036, 0.036, -W / 2 - 0.006, 0);
  fb(0.018, H + 0.036, 0.036, W / 2 + 0.006, 0);
  fb(W, 0.011, 0.03, 0, bar);
  // bronze corner caps
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.04), M.bronze(3, 0.1));
      cap.position.set(sx * (W / 2 + 0.006), sy * (H / 2 + 0.009), 0);
      g.add(cap);
    }
  const beadGeo = new THREE.LatheGeometry(
    [
      [0.0045, -0.0135],
      [0.0125, -0.0085],
      [0.0165, 0],
      [0.0125, 0.0085],
      [0.0045, 0.0135],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    18,
  );
  beadGeo.rotateX(0);
  const beadMat = new THREE.MeshPhysicalMaterial({ color: 0x8f4526, roughness: 0.52, clearcoat: 0.3, clearcoatRoughness: 0.35 }); // terracotta-wood, not candy
  const rodMat = M.brassClean();
  const upper: THREE.Mesh[] = [];
  const lower: THREE.Mesh[][] = [];
  for (let r = 0; r < rods; r++) {
    const x = (r - (rods - 1) / 2) * spacing;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, H + 0.01, 8), rodMat);
    rod.position.set(x, 0, 0);
    g.add(rod);
    const u = new THREE.Mesh(beadGeo, beadMat);
    u.position.x = x;
    u.castShadow = true;
    g.add(u);
    upper.push(u);
    const col: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const b = new THREE.Mesh(beadGeo, beadMat);
      b.position.x = x;
      b.castShadow = true;
      g.add(b);
      col.push(b);
    }
    lower.push(col);
  }
  const top = H / 2,
    bottom = -H / 2;
  /** vals[r] float digit 0..9 for rod r where r=0 is the rightmost (ones) */
  function set(vals: number[]) {
    for (let r = 0; r < rods; r++) {
      const rodIdx = rods - 1 - r; // rightmost = ones
      const d = clamp(vals[r] ?? 0, 0, 9.999);
      const up = d >= 5 ? 1 : 0;
      const dl = d >= 5 ? d - 5 : d;
      void up;
      const upF = sstep(4.0, 5.0, d); // upper bead descends as digit passes 5
      const uInactive = top - bead / 2 - 0.004,
        uActive = bar + 0.0055 + bead / 2;
      upper[rodIdx].position.y = lerp(uInactive, uActive, upF);
      for (let i = 0; i < 5; i++) {
        const act = bar - 0.0055 - bead / 2 - i * bead;
        const inact = bottom + bead / 2 + 0.004 + (4 - i) * bead;
        const f = sstep(i, i + 1, dl > 4.999 ? 5 : dl);
        lower[rodIdx][i].position.y = lerp(inact, act, f);
      }
    }
  }
  set([]);
  const rodX = (r: number) => (rods - 1 - r - (rods - 1) / 2) * spacing;
  return { group: g, set, W, rodX, top, bottom, bar, upper, lower };
}

/* ------------------------------------------------------------------ */
/* Modern tech assets                                                  */
/* ------------------------------------------------------------------ */
export function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2,
    y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

export function makePhone() {
  const g = new THREE.Group();
  const W = 0.0715,
    H = 0.1475,
    D = 0.0085;
  const bodyGeo = new THREE.ExtrudeGeometry(roundedRect(W, H, 0.011), {
    depth: D,
    bevelEnabled: true,
    bevelThickness: 0.0008,
    bevelSize: 0.0008,
    bevelSegments: 3,
    curveSegments: 16,
  });
  bodyGeo.translate(0, 0, -D / 2);
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: 0x8e8d92, metalness: 1, roughness: 0.32 }));
  body.castShadow = true;
  g.add(body);
  // back glass
  const back = new THREE.Mesh(
    new THREE.ShapeGeometry(roundedRect(W - 0.0016, H - 0.0016, 0.0103), 16),
    new THREE.MeshPhysicalMaterial({ color: 0x1b1c20, roughness: 0.18, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08 }),
  );
  back.rotation.y = Math.PI;
  back.position.z = -D / 2 - 0.0011;
  g.add(back);
  // camera bump
  const bump = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.034, 0.0022), new THREE.MeshPhysicalMaterial({ color: 0x24252a, roughness: 0.2, clearcoat: 1 }));
  bump.position.set(-0.0155, H / 2 - 0.0215, -D / 2 - 0.0022);
  g.add(bump);
  for (const [lx, ly] of [
    [-0.0075, 0.0075],
    [0.0075, 0.0075],
    [0, -0.0075],
  ]) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.0069, 0.0069, 0.0016, 28), M.steel());
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-0.0155 + lx, H / 2 - 0.0215 + ly, -D / 2 - 0.0036);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0052, 0.0018, 28), new THREE.MeshPhysicalMaterial({ color: 0x07071a, roughness: 0.05, metalness: 0.2, clearcoat: 1 }));
    glass.rotation.x = Math.PI / 2;
    glass.position.copy(ring.position);
    glass.position.z -= 0.0002;
    g.add(ring, glass);
  }
  // screen
  const screenTex = drawTex(540, 1110, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#1c3a5e"); g.addColorStop(0.55, "#3a6a9a"); g.addColorStop(1, "#0e2233");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(255,255,255,0.92)"; c.textAlign = "center"; c.font = "600 92px sans-serif"; c.fillText("9:41", w / 2, 190);
    c.font = "34px sans-serif"; c.fillStyle = "rgba(255,255,255,0.75)"; c.fillText("Tuesday, June 10", w / 2, 245);
    const apps = ["#e74c3c", "#f39c12", "#2ecc71", "#3498db", "#9b59b6", "#1abc9c", "#e67e22", "#fd79a8", "#00cec9", "#6c5ce7", "#fdcb6e", "#55efc4"];
    apps.forEach((col, i) => { const x = 52 + (i % 4) * 112, y = 330 + Math.floor(i / 4) * 122; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, 88, 88, 20); c.fill(); c.fillStyle = "rgba(255,255,255,0.85)"; c.font = "44px sans-serif"; c.fillText(["✉", "◉", "♪", "✆", "▦", "◎", "✿", "★", "☁", "▶", "✎", "♥"][i], x + 44, y + 58); });
    c.fillStyle = "rgba(255,255,255,0.18)"; c.beginPath(); c.roundRect(28, h - 150, w - 56, 118, 26); c.fill();
    ["#2ecc71", "#3498db", "#f39c12", "#e74c3c"].forEach((col, i) => { const x = 52 + i * 112; c.fillStyle = col; c.beginPath(); c.roundRect(x, h - 135, 88, 88, 20); c.fill(); });
    c.fillStyle = "rgba(255,255,255,0.9)"; c.fillRect(w / 2 - 70, h - 22, 140, 8);
  });
  screenTex.minFilter = THREE.LinearFilter;
  screenTex.anisotropy = 16;
  const screen = new THREE.Mesh(
    new THREE.ShapeGeometry(roundedRect(W - 0.0044, H - 0.0044, 0.0095), 16),
    new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }),
  );
  // ShapeGeometry uv are in shape coords; remap
  {
    const p = screen.geometry.attributes.position;
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      uv[i * 2] = p.getX(i) / (W - 0.0044) + 0.5;
      uv[i * 2 + 1] = p.getY(i) / (H - 0.0044) + 0.5;
    }
    screen.geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  }
  screen.position.z = D / 2 + 0.0011;
  g.add(screen);
  // glass sheen
  const sheen = new THREE.Mesh(
    new THREE.ShapeGeometry(roundedRect(W - 0.0044, H - 0.0044, 0.0095), 16),
    new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.12, roughness: 0.02, metalness: 0, color: 0xffffff, clearcoat: 1 }),
  );
  sheen.position.z = D / 2 + 0.0016;
  g.add(sheen);
  return { group: g, screenTex, W, H, D };
}

/** Silicon die / circuit landscape. Returns group + update(t) animating signal packets */
export function makeDie(size = 0.2) {
  const g = new THREE.Group();
  const T = 2048;
  const r = rng(99);
  const traces: { pts: [number, number][]; len: number }[] = [];
  const tex = drawTex(T, T, (c, w, h) => {
    c.fillStyle = "#06101a";
    c.fillRect(0, 0, w, h);
    // functional blocks
    const blocks = [
      [100, 120, 700, 620],
      [840, 120, 500, 380],
      [1380, 120, 560, 620],
      [100, 780, 480, 500],
      [640, 560, 760, 520],
      [1440, 780, 500, 500],
      [100, 1340, 900, 560],
      [1060, 1140, 880, 760],
    ];
    blocks.forEach(([x, y, bw, bh], bi) => {
      c.fillStyle = `hsl(${205 + bi * 7},40%,${10 + (bi % 3) * 3}%)`;
      c.fillRect(x, y, bw, bh);
      c.strokeStyle = `hsla(${190 + bi * 10},80%,55%,0.55)`;
      c.lineWidth = 3;
      c.strokeRect(x, y, bw, bh);
      // dense cell grid (transistor rows)
      c.strokeStyle = `hsla(${200 + bi * 8},70%,50%,0.22)`;
      c.lineWidth = 1;
      for (let yy = y + 8; yy < y + bh; yy += 9) {
        c.beginPath();
        c.moveTo(x + 4, yy);
        c.lineTo(x + bw - 4, yy);
        c.stroke();
      }
      for (let xx = x + 8; xx < x + bw; xx += 14) {
        c.beginPath();
        c.moveTo(xx, y + 4);
        c.lineTo(xx, y + bh - 4);
        c.stroke();
      }
      // cells
      c.fillStyle = `hsla(${180 + bi * 12},90%,60%,0.5)`;
      for (let n = 0; n < 500; n++) c.fillRect(x + 6 + Math.floor((r() * (bw - 20)) / 14) * 14, y + 6 + Math.floor((r() * (bh - 20)) / 9) * 9, 8, 4);
    });
    // manhattan traces
    for (let n = 0; n < 90; n++) {
      let x = Math.round(r() * 120) * 16 + 20,
        y = Math.round(r() * 120) * 16 + 20;
      const pts: [number, number][] = [[x, y]];
      let len = 0;
      for (let s = 0; s < 5; s++) {
        const horiz = s % 2 === 0;
        const d = (r() > 0.5 ? 1 : -1) * Math.round(5 + r() * 25) * 16;
        const nx = horiz ? x + d : x,
          ny = horiz ? y : y + d;
        len += Math.abs(d);
        x = Math.max(10, Math.min(T - 10, nx));
        y = Math.max(10, Math.min(T - 10, ny));
        pts.push([x, y]);
      }
      traces.push({ pts, len });
      c.strokeStyle = n % 3 === 0 ? "rgba(255,170,60,0.55)" : "rgba(80,210,255,0.5)";
      c.lineWidth = 3;
      c.beginPath();
      pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
      c.stroke();
      c.fillStyle = "rgba(255,255,255,0.7)";
      c.fillRect(pts[0][0] - 5, pts[0][1] - 5, 10, 10);
    }
    // central ring "clock tree" -> match cut with gear
    c.strokeStyle = "rgba(255,200,120,0.95)";
    c.lineWidth = 6;
    for (const rr of [230, 190, 120]) {
      c.beginPath();
      c.arc(w / 2, h / 2, rr, 0, Math.PI * 2);
      c.stroke();
    }
    c.lineWidth = 12;
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * Math.PI * 2;
      c.beginPath();
      c.moveTo(w / 2 + Math.cos(a) * 230, h / 2 + Math.sin(a) * 230);
      c.lineTo(w / 2 + Math.cos(a) * 262, h / 2 + Math.sin(a) * 262);
      c.stroke();
    }
    c.fillStyle = "#06101a";
    c.beginPath();
    c.arc(w / 2, h / 2, 100, 0, Math.PI * 2);
    c.fill();
  });
  tex.anisotropy = 16;
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(size, 0.006, size),
    new THREE.MeshStandardMaterial({ color: 0x0a1018, roughness: 0.3, metalness: 0.9 }),
  );
  slab.position.y = -0.003;
  g.add(slab);
  const top = new THREE.Mesh(
    new THREE.PlaneGeometry(size * 0.96, size * 0.96),
    new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.5, metalness: 0.8 }),
  );
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.0004;
  g.add(top);
  // glowing packets
  const N = 44;
  const pm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0013, 0.0008, 0.0013), new THREE.MeshBasicMaterial({ color: 0xffe0a0 }), N);
  pm.position.y = 0.0012;
  g.add(pm);
  const dummy = new THREE.Object3D();
  const toW = (x: number, y: number) => [(x / T - 0.5) * size * 0.96, (y / T - 0.5) * size * 0.96];
  function update(t: number) {
    for (let i = 0; i < N; i++) {
      const tr = traces[i % traces.length];
      const u = ((t * (0.5 + (i % 5) * 0.12) + i * 0.173) % 1) * tr.len;
      let acc = 0,
        px = tr.pts[0][0],
        py = tr.pts[0][1];
      for (let s = 1; s < tr.pts.length; s++) {
        const [ax, ay] = tr.pts[s - 1],
          [bx, by] = tr.pts[s];
        const sl = Math.abs(bx - ax) + Math.abs(by - ay);
        if (u <= acc + sl) {
          const f = sl ? (u - acc) / sl : 0;
          px = lerp(ax, bx, f);
          py = lerp(ay, by, f);
          break;
        }
        acc += sl;
      }
      const [wx, wz] = toW(px, py);
      dummy.position.set(wx, 0, wz);
      dummy.updateMatrix();
      pm.setMatrixAt(i, dummy.matrix);
    }
    pm.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { group: g, update };
}

export function makeVacuumTube() {
  const g = new THREE.Group();
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xcfe6ff, transmission: 0.0, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, clearcoat: 1, side: THREE.DoubleSide });
  const pts = [
    [0, 0],
    [0.019, 0.001],
    [0.021, 0.012],
    [0.021, 0.07],
    [0.017, 0.098],
    [0.01, 0.112],
    [0.0, 0.116],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const envelope = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), glassMat);
  g.add(envelope);
  const baseM = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.021, 0.02, 24), mat(0x1a1612, { roughness: 0.5 }));
  baseM.position.y = -0.008;
  g.add(baseM);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.0005, 0.0005, 0.012, 6), M.brassClean());
    pin.position.set(Math.cos(a) * 0.014, -0.022, Math.sin(a) * 0.014);
    g.add(pin);
  }
  // plate and filament
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.05, 20, 1, true), mat(0x5a5a62, { metalness: 1, roughness: 0.4, side: THREE.DoubleSide }));
  plate.position.y = 0.048;
  g.add(plate);
  const grid = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.044, 12, 6, true), new THREE.MeshBasicMaterial({ color: 0x999999, wireframe: true }));
  grid.position.y = 0.047;
  g.add(grid);
  const fil = new THREE.Mesh(new THREE.CylinderGeometry(0.0007, 0.0007, 0.046, 6), new THREE.MeshBasicMaterial({ color: 0xff7a22, toneMapped: false }));
  fil.position.y = 0.048;
  g.add(fil);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: texGlow(), color: 0xff8a33, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
  glow.scale.set(0.14, 0.14, 1);
  glow.position.y = 0.048;
  g.add(glow);
  return {
    group: g,
    setGlow(v: number) {
      glow.material.opacity = v * 0.9;
      (fil.material as THREE.MeshBasicMaterial).color.setRGB(0.25 + v * 1.8, 0.07 + v * 0.55, 0.02 + v * 0.1);
    },
  };
}

export function makePunchCard(seed = 1) {
  const r = rng(seed);
  const tex = drawTex(512, 256, (c, w, h) => {
    c.fillStyle = "#d8c79a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#c2b07f";
    for (let i = 0; i < 400; i++) c.fillRect(r() * w, r() * h, 2, 2);
    c.fillStyle = "#1b1308";
    for (let col = 0; col < 40; col++) for (let row = 0; row < 12; row++) if (r() > 0.78) c.fillRect(20 + col * 11.6, 24 + row * 17.5, 7, 12);
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.187, 0.083, 0.0008), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  m.castShadow = true;
  return m;
}

/** abstract neural network cluster */
export function makeNeural(layers = [4, 6, 6, 3], spacing = 0.07) {
  const g = new THREE.Group();
  const nodes: THREE.Mesh[] = [];
  const geo = new THREE.SphereGeometry(0.012, 14, 10);
  const pos: THREE.Vector3[][] = [];
  layers.forEach((n, li) => {
    pos[li] = [];
    for (let i = 0; i < n; i++) {
      const p = new THREE.Vector3((li - (layers.length - 1) / 2) * spacing, (i - (n - 1) / 2) * spacing * 0.7, 0);
      pos[li].push(p);
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x1a2a3a, emissive: 0x44bbff, emissiveIntensity: 0.8, roughness: 0.3 }));
      m.position.copy(p);
      g.add(m);
      nodes.push(m);
    }
  });
  const lv: number[] = [];
  for (let l = 0; l < layers.length - 1; l++) for (const a of pos[l]) for (const b of pos[l + 1]) lv.push(a.x, a.y, a.z, b.x, b.y, b.z);
  const lg = new THREE.BufferGeometry();
  lg.setAttribute("position", new THREE.Float32BufferAttribute(lv, 3));
  g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.28 })));
  return {
    group: g,
    update(t: number) {
      nodes.forEach((n, i) => {
        ((n.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4 + 1.6 * Math.max(0, Math.sin(t * 3 - i * 0.7)));
      });
    },
  };
}

export function makeTransistorCan() {
  const g = new THREE.Group();
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0052, 0.0052, 24), M.steel());
  can.position.y = 0.012;
  g.add(can);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.steel());
  top.position.y = 0.0146;
  g.add(top);
  for (const x of [-0.0025, 0, 0.0025]) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.0003, 0.0003, 0.013, 6), M.brassClean());
    l.position.set(x, 0.0035, x === 0 ? 0.0025 : 0);
    g.add(l);
  }
  return g;
}

export function makeChip(w = 0.04, h = 0.01, pins = 12) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.35, h), mat(0x101012, { roughness: 0.45, metalness: 0.2 }));
  g.add(body);
  for (let i = 0; i < pins; i++) {
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.0012, 0.0006, h * 0.18), M.steel());
      p.position.set(-w / 2 + (i + 0.5) * (w / pins), -h * 0.08, s * (h / 2 + h * 0.05));
      g.add(p);
    }
  }
  return g;
}
