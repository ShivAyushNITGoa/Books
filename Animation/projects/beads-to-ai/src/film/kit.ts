/**
 * Architecture & materials kit — the reusable "rooms" every era is built from.
 *
 * A world is not a prop in a void: each one gets walls, floor, ceiling structure,
 * openings with depth behind them, practical light sources, and background life.
 * These helpers are shared so the same stone or timber reads consistently across
 * centuries, and so detail is cheap enough to build eight worlds.
 */
import * as THREE from "three";
import { drawTex, texPlain, texWood, texStone, texGlow } from "./tex";
import { rng, clamp } from "./util";
import { M, shadowAll } from "./assets";
import { glowSprite } from "./world";

/* ------------------------------------------------------------------ */
/* materials                                                           */
/* ------------------------------------------------------------------ */
const cache: Record<string, THREE.Material> = {};
const memo = <T extends THREE.Material>(k: string, f: () => T): T => (cache[k] ??= f()) as T;

const flat = (c: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });

export const MAT = {
  brick: (tint = 0x8a4a34, seed = 3) =>
    memo(`brick${tint}${seed}`, () =>
      new THREE.MeshStandardMaterial({
        map: drawTex(256, 256, (c, w, h) => {
          const r = rng(seed);
          c.fillStyle = "#4a3a30";
          c.fillRect(0, 0, w, h);
          const bh = 16,
            bw = 40;
          for (let y = 0, row = 0; y < h; y += bh, row++) {
            for (let x = -bw; x < w; x += bw) {
              const ox = row % 2 ? bw / 2 : 0;
              const t = 0.82 + r() * 0.36;
              c.fillStyle = `rgb(${Math.floor(((tint >> 16) & 255) * t)},${Math.floor(((tint >> 8) & 255) * t)},${Math.floor((tint & 255) * t)})`;
              c.fillRect(x + ox + 1, y + 1, bw - 2, bh - 2);
            }
          }
          c.globalAlpha = 0.10;
          for (let i = 0; i < 2500; i++) {
            c.fillStyle = r() > 0.5 ? "#000" : "#fff";
            c.fillRect(r() * w, r() * h, 1.5, 1.5);
          }
        }),
        roughness: 0.94,
        metalness: 0,
      }),
    ),
  plaster: (tint = 0xd8cbb4, seed = 5) => memo(`plaster${tint}${seed}`, () => new THREE.MeshStandardMaterial({ map: texPlain(tint, seed, [3, 3], 0.16), roughness: 0.92 })),
  stone: (tint = 0xb8ab95, seed = 7) => memo(`stone${tint}${seed}`, () => new THREE.MeshStandardMaterial({ map: texStone(tint, seed, [2, 2], 10), roughness: 0.9 })),
  timber: (tint = 0x6a4a2e, seed = 2) => memo(`timber${tint}${seed}`, () => new THREE.MeshStandardMaterial({ map: texWood(tint, seed, [2, 2], 6), roughness: 0.72 })),
  deck: (tint = 0x8a6a44, seed = 9) => memo(`deck${tint}${seed}`, () => new THREE.MeshStandardMaterial({ map: texWood(tint, seed, [8, 8], 12), roughness: 0.6 })),
  iron: () => memo("iron2", () => flat(0x2a2b2e, { metalness: 0.85, roughness: 0.52 })),
  ironPainted: (c = 0x2c3a34) => memo(`ironP${c}`, () => flat(c, { metalness: 0.55, roughness: 0.55 })),
  brass: () => memo("brass2", () => flat(0xc9a04a, { metalness: 1, roughness: 0.3 })),
  copper: () => memo("copper", () => flat(0xb06a3a, { metalness: 1, roughness: 0.35 })),
  steel: () => memo("steel2", () => flat(0x9aa0a6, { metalness: 1, roughness: 0.3 })),
  chrome: () => memo("chrome", () => flat(0xd8dde2, { metalness: 1, roughness: 0.12 })),
  concrete: (c = 0x9c9a94) => memo(`conc${c}`, () => flat(c, { roughness: 0.95 })),
  tile: (c = 0xdfe4e2) =>
    memo(`tile${c}`, () =>
      new THREE.MeshStandardMaterial({
        map: drawTex(256, 256, (cx, w, h) => {
          cx.fillStyle = "#cfd4d2";
          cx.fillRect(0, 0, w, h);
          cx.strokeStyle = "#a9b0ad";
          cx.lineWidth = 2;
          for (let i = 0; i <= 8; i++) {
            cx.beginPath();
            cx.moveTo((i * w) / 8, 0);
            cx.lineTo((i * w) / 8, h);
            cx.stroke();
            cx.beginPath();
            cx.moveTo(0, (i * h) / 8);
            cx.lineTo(w, (i * h) / 8);
            cx.stroke();
          }
        }),
        roughness: 0.42,
        metalness: 0.05,
        color: c,
      }),
    ),
  fabric: (c: number, seed = 4) => memo(`fab${c}${seed}`, () => flat(c, { roughness: 0.95 })),
  leather: (c = 0x4a2e1e) => memo(`leath${c}`, () => flat(c, { roughness: 0.72 })),
  paper: (c = 0xe8dcbc) => memo(`paper${c}`, () => flat(c, { roughness: 0.95 })),
  glass: (op = 0.18) => memo(`glass${op}`, () => new THREE.MeshPhysicalMaterial({ color: 0xcfe3ea, transparent: true, opacity: op, roughness: 0.05, metalness: 0, clearcoat: 1, side: THREE.DoubleSide })),
  silicon: () => memo("silicon", () => new THREE.MeshPhysicalMaterial({ color: 0x2a3a52, metalness: 0.85, roughness: 0.16, clearcoat: 1, iridescence: 0.6, iridescenceIOR: 1.7 })),
  pcb: (c = 0x123a2a) => memo(`pcb${c}`, () => flat(c, { roughness: 0.55, metalness: 0.1 })),
  plastic: (c: number, rough = 0.45) => memo(`plast${c}${rough}`, () => flat(c, { roughness: rough, metalness: 0.02 })),
  beige: () => memo("beige", () => flat(0xd6cdb4, { roughness: 0.6 })),
  black: (r = 0.4) => memo(`blk${r}`, () => flat(0x111214, { roughness: r, metalness: 0.25 })),
  emissive: (c: number, i = 1) => memo(`emis${c}${i}`, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), toneMapped: false })),
};

/* ------------------------------------------------------------------ */
/* architecture                                                        */
/* ------------------------------------------------------------------ */
export interface RoomCfg {
  w: number;
  d: number;
  h: number;
  wall: THREE.Material;
  floor: THREE.Material;
  ceil?: THREE.Material;
  /** wall bays around the perimeter */
  bays?: number;
  /** arched or rectangular openings at the far end */
  opening?: { w: number; h: number; x?: number; style?: "arch" | "rect" | "gothic" };
  /** structural ribs / beams */
  ribs?: { mat: THREE.Material; every?: number; depth?: number };
  /** skirting / dado */
  dado?: { h: number; mat: THREE.Material };
  /** ceiling height of a mezzanine/loft */
  loft?: boolean;
  seed?: number;
}

export interface Room {
  group: THREE.Group;
  w: number;
  d: number;
  h: number;
  /** place practical lights inside the room */
  addLight: (p: [number, number, number], color: number, intensity: number, dist?: number, decay?: number) => THREE.PointLight;
  addSpot: (p: [number, number, number], target: [number, number, number], color: number, intensity: number, angle?: number, penumbra?: number) => THREE.SpotLight;
}

/** A four-walled room with thickness, a window opening per bay, and structure. */
export function makeRoom(cfg: RoomCfg): Room {
  const { w, d, h } = cfg;
  const g = new THREE.Group();
  const T = 0.18;

  const box = (bw: number, bh: number, bd: number, x: number, y: number, z: number, m: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };

  // floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), cfg.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  // ceiling
  if (cfg.ceil) {
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), cfg.ceil);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = h;
    ceil.receiveShadow = true;
    g.add(ceil);
  }

  // walls with an opening in the middle of the far wall
  const walls: [number, number, number, number, number, number][] = [
    [w, h, T, 0, h / 2, -d / 2], // far  (has the opening)
    [w, h, T, 0, h / 2, d / 2], // near
    [T, h, d, -w / 2, h / 2, 0], // left
    [T, h, d, w / 2, h / 2, 0], // right
  ];
  const op = cfg.opening;
  walls.forEach(([bw, bh, bd, x, y, z], i) => {
    if (i === 0 && op) {
      const ow = op.w,
        oh = op.h,
        ox = op.x ?? 0;
      const sideW = (bw - ow) / 2;
      if (sideW > 0.01) {
        box(sideW, bh, bd, ox - ow / 2 - sideW / 2, y, z, cfg.wall);
        box(sideW, bh, bd, ox + ow / 2 + sideW / 2, y, z, cfg.wall);
      }
      box(ow, bh - oh, bd, ox, oh + (bh - oh) / 2, z, cfg.wall);
      // voussoir ring for arches, lintel for rect
      if ((op.style ?? "arch") === "arch") {
        const n = 13;
        for (let k = 0; k < n; k++) {
          const a = Math.PI * (k + 0.5) / n;
          const vx = ox + Math.cos(a) * (ow / 2 + 0.09);
          const vy = oh + Math.sin(a) * (oh * 0.16 + 0.09);
          const v = new THREE.Mesh(new THREE.BoxGeometry(ow / n * 0.92, 0.17, bd * 1.05), cfg.wall);
          v.position.set(vx, vy, z);
          v.rotation.z = a - Math.PI / 2;
          v.castShadow = v.receiveShadow = true;
          g.add(v);
        }
      } else {
        box(ow + 0.4, 0.16, bd * 1.1, ox, oh + 0.08, z, cfg.wall);
      }
      // reveal jambs
      box(0.08, oh, bd * 1.2, ox - ow / 2 - 0.04, oh / 2, z, cfg.wall);
      box(0.08, oh, bd * 1.2, ox + ow / 2 + 0.04, oh / 2, z, cfg.wall);
    } else {
      box(bw, bh, bd, x, y, z, cfg.wall);
    }
  });

  if (cfg.dado) {
    walls.forEach(([bw, , bd, x, , z], i) => {
      const t = i < 2 ? [bw, cfg.dado!.h, bd * 1.02] : [bd * 1.02, cfg.dado!.h, bd];
      const m = new THREE.Mesh(new THREE.BoxGeometry(i < 2 ? bw : bd * 1.02, cfg.dado!.h, i < 2 ? bd * 1.02 : bd), cfg.dado!.mat);
      void t;
      m.position.set(i < 2 ? x : x, cfg.dado!.h / 2, z);
      m.receiveShadow = true;
      g.add(m);
    });
  }

  // ribs / beams: shallow pilasters on the side walls + ceiling joists.
  // (A full-depth slab reads as a corridor, not as structure.)
  if (cfg.ribs) {
    const { mat: rm, every = 3, depth = 0.22 } = cfg.ribs;
    for (let z = -d / 2 + every / 2; z < d / 2; z += every) {
      for (const sx of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(depth, h, depth * 0.8), rm);
        p.position.set(sx * (w / 2 - depth / 2), h / 2, z);
        p.castShadow = true;
        g.add(p);
      }
    }
    // ceiling joists across the short axis
    for (let z = -d / 2 + 0.55; z < d / 2; z += 0.95) {
      const j = new THREE.Mesh(new THREE.BoxGeometry(w, depth * 0.62, 0.13), rm);
      j.position.set(0, h - depth * 0.31, z);
      j.castShadow = true;
      g.add(j);
    }
    // a spine beam down the middle
    const spine = new THREE.Mesh(new THREE.BoxGeometry(depth * 0.9, depth * 0.8, d), rm);
    spine.position.set(0, h - depth * 0.5, 0);
    g.add(spine);
  }

  const addLight = (p: [number, number, number], color: number, intensity: number, dist = 9, decay = 1.8) => {
    const l = new THREE.PointLight(color, intensity, dist, decay);
    l.position.set(...p);
    g.add(l);
    return l;
  };
  const addSpot = (p: [number, number, number], target: [number, number, number], color: number, intensity: number, angle = 0.6, penumbra = 0.6) => {
    const s = new THREE.SpotLight(color, intensity, 26, angle, penumbra, 1.6);
    s.position.set(...p);
    s.target.position.set(...target);
    g.add(s, s.target);
    return s;
  };

  return { group: g, w, d, h, addLight, addSpot };
}

/** gothic window: tracery, mullions and coloured panes as one group */
export function makeWindow(kind: "gothic" | "sash" | "industrial" | "venetian" | "modern", w = 1.4, h = 2.4) {
  const g = new THREE.Group();
  const frameM = kind === "modern" ? MAT.black(0.5) : kind === "industrial" ? MAT.ironPainted(0x3a4a44) : MAT.timber(0x3a2a1c, 3);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), MAT.glass(kind === "gothic" ? 0.3 : 0.22));
  glass.position.z = -0.02;
  g.add(glass);

  const bar = (bw: number, bh: number, x: number, y: number, z = 0.01) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.06), frameM);
    m.position.set(x, y, z);
    m.castShadow = true;
    g.add(m);
  };
  bar(w + 0.12, 0.1, 0, h / 2);
  bar(w + 0.12, 0.1, 0, -h / 2);
  bar(0.1, h, -w / 2, 0);
  bar(0.1, h, w / 2, 0);
  if (kind === "gothic") {
    // pointed arch head + tracery
    const n = 9;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const a = Math.PI * (0.15 + 0.7 * t);
      const x = Math.cos(a) * (w / 2);
      const y = h / 2 + Math.sin(a) * (h * 0.22);
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.07), frameM);
      m.position.set(x, y, 0);
      m.rotation.z = a - Math.PI / 2;
      g.add(m);
    }
    for (let i = 1; i < 4; i++) bar(0.055, h, -w / 2 + (i * w) / 4, 0);
    for (let i = 1; i < 3; i++) bar(w, 0.055, 0, -h / 2 + (i * h) / 3);
    // leaded panes: slight colour variation
    for (let i = 0; i < 24; i++) {
      const p = new THREE.Mesh(
        new THREE.PlaneGeometry(w / 4 - 0.08, h / 6 - 0.08),
        new THREE.MeshStandardMaterial({ color: 0x9fb6c8, transparent: true, opacity: 0.14, roughness: 0.1, emissive: 0x2a3a4a, emissiveIntensity: 0.2 }),
      );
      p.position.set(-w / 2 + (i % 4) * (w / 4) + w / 8, -h / 2 + Math.floor(i / 4) * (h / 6) + h / 12, 0);
      g.add(p);
    }
  } else if (kind === "sash" || kind === "venetian") {
    bar(w, 0.06, 0, 0.1);
    for (let i = 1; i < 3; i++) bar(0.05, h, -w / 2 + (i * w) / 3, 0);
    if (kind === "venetian") {
      for (let i = 0; i < 14; i++) {
        const s = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.02, 0.1), MAT.plastic(0xe8e0cc, 0.7));
        s.position.set(0, -h / 2 + 0.16 + i * ((h - 0.3) / 14), 0.06);
        s.rotation.x = 0.5;
        g.add(s);
      }
    }
  } else if (kind === "industrial") {
    for (let i = 1; i < 4; i++) bar(0.04, h, -w / 2 + (i * w) / 4, 0);
    for (let i = 1; i < 5; i++) bar(w, 0.04, 0, -h / 2 + (i * h) / 5);
  } else {
    bar(0.05, h, 0, 0);
  }
  return g;
}

/** cobbled/flagged ground with a worn path */
export function makeCobbles(w: number, d: number, seed = 11) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: texStone(0x8a8172, seed, [w / 3, d / 3], 12), roughness: 0.95 }));
  base.rotation.x = -Math.PI / 2;
  base.receiveShadow = true;
  g.add(base);
  return g;
}

/** dust motes already exist in world.ts; this is slow drifting smoke/steam */
export function makeSteam(count = 60, center: THREE.Vector3, spread = new THREE.Vector3(2, 3, 2), color = 0xcfd8dd) {
  const r = rng(9);
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const seeds: number[] = [];
  for (let i = 0; i < count; i++) {
    seeds.push(r());
    pos[i * 3] = (r() - 0.5) * spread.x;
    pos[i * 3 + 1] = r() * spread.y;
    pos[i * 3 + 2] = (r() - 0.5) * spread.z;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ map: texGlow(), color, size: 0.5, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(geo, m);
  pts.position.copy(center);
  pts.frustumCulled = false;
  return {
    points: pts,
    update(t: number) {
      const p = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < count; i++) {
        const s = seeds[i];
        p.setY(i, ((s * spread.y + t * (0.3 + s * 0.4)) % spread.y));
        p.setX(i, ((s * 3.7 + Math.sin(t * 0.3 + s * 9) * 0.3) % 1) * spread.x - spread.x / 2);
      }
      p.needsUpdate = true;
    },
  };
}

/* ------------------------------------------------------------------ */
/* furniture                                                           */
/* ------------------------------------------------------------------ */

/** heavy timber workbench with a thick top, trestles and clutter slots */
export function makeBench(w = 2.4, d = 0.9, h = 0.86, top = MAT.timber(0x6a4a2e, 4), legM = MAT.timber(0x4a3423, 5)) {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), top);
  /** the rig on the bench refers to this height */
  g.userData.topY = h + 0.05;
  t.position.y = h;
  t.castShadow = t.receiveShadow = true;
  g.add(t);
  for (const sx of [-1, 1]) {
    const trestle = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, d * 0.86), legM);
    trestle.position.set(sx * (w / 2 - 0.2), h / 2, 0);
    trestle.castShadow = true;
    g.add(trestle);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, d * 0.9), legM);
    foot.position.set(sx * (w / 2 - 0.2), 0.04, 0);
    g.add(foot);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(w - 0.5, 0.08, 0.08), legM);
  rail.position.set(0, 0.24, 0);
  g.add(rail);
  return g;
}

/** tall open shelving with books/boxes (counts vary by era) */
export function makeShelves(w = 1.6, h = 2, d = 0.34, rows = 5, seed = 3, bookPalette = [0x6a3a2a, 0x3a4a3a, 0x4a3a5a, 0xa08050]) {
  const g = new THREE.Group();
  const sideM = MAT.timber(0x4a3322, seed);
  for (const sx of [-1, 1]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, d), sideM);
    s.position.set(sx * (w / 2), h / 2, 0);
    s.castShadow = true;
    g.add(s);
  }
  const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), MAT.timber(0x3a2818, seed + 1));
  back.position.set(0, h / 2, -d / 2);
  g.add(back);
  const r = rng(seed);
  for (let i = 0; i < rows; i++) {
    const y = 0.12 + (i * (h - 0.24)) / (rows - 1);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(w, 0.035, d), sideM);
    shelf.position.set(0, y, 0);
    shelf.receiveShadow = true;
    g.add(shelf);
    let x = -w / 2 + 0.06;
    while (x < w / 2 - 0.08) {
      if (r() > 0.22) {
        const bw = 0.02 + r() * 0.035;
        const bh = 0.16 + r() * 0.1;
        const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, d * (0.6 + r() * 0.3)), MAT.fabric(bookPalette[Math.floor(r() * bookPalette.length)], seed + i));
        b.position.set(x + bw / 2, y + bh / 2 + 0.018, 0);
        b.rotation.z = r() > 0.94 ? 0.12 : 0;
        b.castShadow = true;
        g.add(b);
        x += bw + 0.004;
      } else x += 0.05;
      if (r() > 0.97) x = w / 2;
    }
  }
  return g;
}

/** simple chest / crate / barrel for set dressing and parallax */
export function makeCrate(s = 0.6, seed = 3, m: THREE.Material = MAT.timber(0x8a6a42, seed)) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.8, s), m);
  b.position.y = s * 0.4;
  b.castShadow = b.receiveShadow = true;
  g.add(b);
  const band = MAT.iron();
  for (const y of [0.16, 0.64]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(s * 1.02, s * 0.06, s * 1.02), band);
    r.position.y = s * y;
    g.add(r);
  }
  return g;
}

export function makeBarrel(r = 0.28, h = 0.8, seed = 4) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.88, r * 0.8, h, 18, 1),
    MAT.timber(0x5a3a22, seed),
  );
  body.position.y = h / 2;
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  const belly = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h * 0.5, 18, 1), MAT.timber(0x5a3a22, seed));
  belly.position.y = h / 2;
  g.add(belly);
  for (const y of [0.14, 0.5, 0.86]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(y === 0.5 ? r : r * 0.9, 0.012, 6, 20), MAT.iron());
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = h * y;
    g.add(hoop);
  }
  return g;
}

/** desk with drawers and a lamp; used in studies and offices */
export function makeDesk(w = 1.5, d = 0.75, h = 0.76, wood = MAT.timber(0x5a3c24, 7)) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), wood);
  top.position.y = h;
  top.castShadow = top.receiveShadow = true;
  g.add(top);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.06), wood);
      l.position.set(sx * (w / 2 - 0.06), h / 2, sz * (d / 2 - 0.06));
      g.add(l);
    }
  const apron = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.14, 0.03), wood);
  apron.position.set(0, h - 0.1, -d / 2 + 0.04);
  g.add(apron);
  for (let i = 0; i < 3; i++) {
    const drawer = new THREE.Mesh(new THREE.BoxGeometry(w * 0.3, 0.1, 0.02), MAT.timber(0x6a4a2e, 8));
    drawer.position.set(w * 0.28, h - 0.1 - i * 0.12, -d / 2 + 0.05);
    g.add(drawer);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), MAT.brass());
    knob.position.set(w * 0.28, h - 0.1 - i * 0.12, -d / 2 + 0.07);
    g.add(knob);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/* industrial fittings                                                 */
/* ------------------------------------------------------------------ */

/** riveted I-beam truss across a bay */
export function makeTruss(span: number, h = 0.6, m: THREE.Material = MAT.iron()) {
  const g = new THREE.Group();
  const flange = (y: number) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(span, 0.07, 0.16), m);
    b.position.y = y;
    b.castShadow = true;
    g.add(b);
  };
  flange(0);
  flange(h);
  const n = Math.max(4, Math.round(span / 0.45));
  for (let i = 0; i <= n; i++) {
    const x = -span / 2 + (i * span) / n;
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.045, h, 0.09), m);
    v.position.set(x, h / 2, 0);
    v.rotation.z = i % 2 ? 0.5 : -0.5;
    v.scale.y = 1.25;
    g.add(v);
    if (i < n) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.04, h * 1.15, 0.07), m);
      d.position.set(x + span / n / 2, h / 2, 0);
      d.rotation.z = i % 2 ? -0.55 : 0.55;
      g.add(d);
    }
  }
  return g;
}

/** vertical shaft with collars and a pillow block */
export function makeShaft(h = 2, r = 0.035, m: THREE.Material = MAT.steel()) {
  const g = new THREE.Group();
  const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 12), m);
  s.position.y = h / 2;
  s.castShadow = true;
  g.add(s);
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.5, r * 1.5, 0.04, 12), MAT.brass());
    c.position.y = 0.2 + i * (h - 0.4) / 3;
    g.add(c);
  }
  return g;
}

/** flywheel with spokes and a flat belt */
export function makeFlywheel(R = 0.6, m: THREE.Material = MAT.iron()) {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, R * 0.09, 10, 44), m);
  rim.castShadow = true;
  g.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.13, R * 0.13, R * 0.3, 16), m);
  hub.rotation.x = Math.PI / 2;
  g.add(hub);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(R * 0.09, R * 1.9, R * 0.06), m);
    sp.rotation.z = a;
    sp.castShadow = true;
    g.add(sp);
  }
  return g;
}

/** a belt running between two pulleys (a thin ribbon, tapered by angle) */
export function makeBelt(from: THREE.Vector3, to: THREE.Vector3, width = 0.06, m: THREE.Material = MAT.leather(0x2e2118)) {
  const mid = from.clone().add(to).multiplyScalar(0.5);
  const len = from.distanceTo(to);
  const geo = new THREE.BoxGeometry(width, len, 0.012);
  const b = new THREE.Mesh(geo, m);
  b.position.copy(mid);
  b.lookAt(to);
  b.rotateX(Math.PI / 2);
  b.castShadow = true;
  return b;
}

/** run of pipes along a wall */
export function makePipeRun(len: number, y: number, z: number, r = 0.05, m: THREE.Material = MAT.copper()) {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 12), m);
  p.rotation.z = Math.PI / 2;
  p.position.set(0, y, z);
  g.add(p);
  for (let i = 0; i < Math.floor(len / 1.2); i++) {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.4, r * 1.4, 0.05, 12), MAT.brass());
    flange.rotation.z = Math.PI / 2;
    flange.position.set(-len / 2 + 0.6 + i * 1.2, y, z);
    g.add(flange);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.12), MAT.iron());
    br.position.set(-len / 2 + 0.6 + i * 1.2, y - r - 0.09, z);
    g.add(br);
  }
  return g;
}

/** hanging cage lamp / gas lamp with a glow sprite */
export function makeLamp(kind: "oil" | "gas" | "bulb" | "strip" | "work" = "bulb", color = 0xffd7a0) {
  const g = new THREE.Group();
  if (kind === "strip") {
    const s = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.1), MAT.emissive(color, 1.6));
    g.add(s);
    const glow = glowSprite(color, 1.6, 0.3);
    glow.position.y = -0.1;
    g.add(glow);
    return g;
  }
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.5, 6), MAT.black(0.7));
  cord.position.y = 0.25;
  g.add(cord);
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.13, 20, 1, true),
    new THREE.MeshStandardMaterial({ color: kind === "work" ? 0x2e3a34 : 0x3a2e22, metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide }),
  );
  shade.position.y = 0.02;
  shade.rotation.x = Math.PI;
  g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), MAT.emissive(color, 2.2));
  bulb.position.y = -0.02;
  g.add(bulb);
  const glow = glowSprite(color, 1.4, 0.55);
  glow.position.y = -0.03;
  g.add(glow);
  g.userData.glow = glow;
  return g;
}

/** glass display case / vitrine for museum moments */
export function makeVitrine(w = 1.2, d = 0.6, h = 0.9) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), MAT.timber(0x2a2018, 3));
  base.position.y = 0.06;
  g.add(base);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, h, d - 0.02), MAT.glass(0.12));
  glass.position.y = h / 2 + 0.1;
  g.add(glass);
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), MAT.timber(0x2a2018, 3));
  top.position.y = h + 0.13;
  g.add(top);
  return g;
}

export { M, shadowAll, clamp };
