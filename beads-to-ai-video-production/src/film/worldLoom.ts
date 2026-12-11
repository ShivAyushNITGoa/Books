import * as THREE from "three";
import { World, ENV, makeDust, makeShaft, glowSprite } from "./world";
import { texWood, texPlaster, texStone, drawTex, texGround } from "./tex";
import { M, shadowAll, gearGeometry, buildGearTrain } from "./assets";
import { makePerson, reachArm } from "./chars";
import { box, cyl, ball, point, labelPlane, makeDesk, makeBooks, makeCandle, makeWindow, makeRoom, makeCardChain, makeCard, digitMaterial, mx, instanced, flicker } from "./kit";
import { POI } from "./rig";
import { mat, sstep, rng, clamp } from "./util";
import { T } from "./timeline";

/** World C — the industrial hall: Jacquard loom, Difference Engine, the monumental Analytical Engine. */
const LOOM = new THREE.Vector3(-8, 0, -2);
const DE = new THREE.Vector3(-1.5, 0, -3);
const AEZ = -17;
export const POI_LOOM: Record<string, POI> = {
  hall: { c: [0, 3, -8], r: 24, az: 0.25, hgt: 7, fov: 42 },
  hallLoom: { c: [-6, 2.5, -3], r: 12, az: 0.55, hgt: 3, fov: 38 },
  loom: { c: [LOOM.x, 2.2, LOOM.z], r: 5.4, az: 0.45, hgt: 1.2, fov: 36 },
  loomHead: { c: [LOOM.x, 3.6, LOOM.z + 0.4], r: 2.2, az: 0.2, hgt: 0.3, fov: 32 },
  loomCards: { c: [LOOM.x + 0.1, 3.35, LOOM.z + 0.62], r: 1.5, az: 0.1, hgt: 0.2, fov: 30 },
  loomThreads: { c: [LOOM.x, 2.0, LOOM.z], r: 2.4, az: 1.05, hgt: 0.2, fov: 32 },
  loomCloth: { c: [LOOM.x, 1.05, LOOM.z + 0.6], r: 1.6, az: 0.25, hgt: 0.7, fov: 30 },
  loomWeaver: { c: [LOOM.x + 1.1, 1.3, LOOM.z + 0.3], r: 3.0, az: 0.9, hgt: 0.4, fov: 34 },
  cardTable: { c: [-4.6, 0.86, 0.5], r: 0.85, az: 0.2, hgt: 0.5, fov: 30 },
  diff: { c: [DE.x, 1.0, DE.z], r: 5, az: 0.35, hgt: 1.0, fov: 36 },
  diffMacro: { c: [DE.x, 1.0, DE.z], r: 1.7, az: 0.2, hgt: 0.2, fov: 30 },
  diffTop: { c: [DE.x, 1.7, DE.z], r: 1.8, az: 0.1, hgt: 0.5, fov: 30 },
  diffCrank: { c: [DE.x + 0.95, 0.95, DE.z + 0.1], r: 1.4, az: 0.9, hgt: 0.2, fov: 30 },
  tables: { c: [DE.x - 2.1, 0.86, DE.z + 0.6], r: 1.0, az: 0.2, hgt: 0.5, fov: 30 },
  babbage: { c: [DE.x + 0.1, 1.45, DE.z + 1.4], r: 2.6, az: 0.2, hgt: 0.1, fov: 34 },
  ae: { c: [3.5, 2.2, AEZ], r: 19, az: 0.15, hgt: 4, fov: 42 },
  aeWide: { c: [3.5, 2.2, AEZ], r: 14, az: -0.35, hgt: 2.5, fov: 40 },
  aeStore: { c: [-4, 1.9, AEZ], r: 5.2, az: 0.35, hgt: 0.6, fov: 34 },
  aeStoreMacro: { c: [-4, 1.5, AEZ + 0.5], r: 1.8, az: 0.2, hgt: 0.2, fov: 30 },
  aeMill: { c: [2.2, 1.8, AEZ], r: 5, az: -0.3, hgt: 0.6, fov: 34 },
  aeMillTop: { c: [2.2, 2.5, AEZ], r: 4.5, az: 0.2, hgt: 0.1, fov: 34 },
  aeBarrel: { c: [5.2, 1.6, AEZ + 0.5], r: 2.4, az: 0.1, hgt: 0.2, fov: 32 },
  aeRacks: { c: [-0.6, 1.4, AEZ + 0.9], r: 3.4, az: 0.1, hgt: 0.3, fov: 34 },
  aeCards: { c: [8.0, 3.2, AEZ + 0.2], r: 4.2, az: 0.2, hgt: 0.3, fov: 34 },
  aeEngine: { c: [12.2, 1.7, AEZ + 0.4], r: 5.5, az: -0.3, hgt: 0.8, fov: 36 },
  aeShaft: { c: [1, 0.8, AEZ + 2.0], r: 5.5, az: 0.0, hgt: 0.2, fov: 36 },
  aeWorker: { c: [-2.2, 1.2, AEZ + 2.6], r: 3.0, az: 0.2, hgt: 0.3, fov: 36 },
};
export const POI_ADA: Record<string, POI> = {
  room: { c: [0, 1.3, -0.5], r: 5.0, az: 0.5, hgt: 0.8, fov: 40 },
  desk: { c: [0, 0.95, -0.8], r: 1.5, az: 0.35, hgt: 0.7, fov: 32 },
  notes: { c: [0.05, 0.86, -0.55], r: 0.9, az: 0.0, hgt: 0.55, fov: 30 },
  ada: { c: [0.0, 1.25, -1.45], r: 1.9, az: 0.15, hgt: 0.1, fov: 32 },
  engineModel: { c: [-0.55, 0.9, -0.85], r: 0.7, az: 0.4, hgt: 0.3, fov: 30 },
  window: { c: [2.0, 1.6, -2.4], r: 3.2, az: -0.5, hgt: 0.2, fov: 36 },
  vision: { c: [0.05, 1.2, -0.7], r: 1.9, az: 0.05, hgt: 0.2, fov: 34 },
};

const bricks = () => {
  const t = texStone(0xa4553a, 14, [8, 3], 14);
  return t;
};
function damaskTex() {
  const r = rng(6);
  return drawTex(512, 512, (c, w, h) => {
    c.fillStyle = "#6e1c26"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#d9b25c"; c.fillStyle = "#d9b25c"; c.lineWidth = 3;
    for (let gy = 0; gy < 3; gy++) for (let gx = 0; gx < 3; gx++) {
      const cx = gx * 170 + 85 + (gy % 2) * 40, cy = gy * 170 + 85;
      for (let k = 0; k < 8; k++) {
        c.save(); c.translate(cx, cy); c.rotate((k / 8) * Math.PI * 2);
        c.beginPath(); c.ellipse(0, -34, 11, 28, 0, 0, 7); c.stroke(); c.restore();
      }
      c.beginPath(); c.arc(cx, cy, 10, 0, 7); c.fill();
      c.beginPath(); c.arc(cx, cy, 58, 0, 7); c.stroke();
    }
    c.globalAlpha = 0.25; for (let i = 0; i < 6000; i++) { c.fillStyle = r() > 0.5 ? "#000" : "#fff"; c.fillRect(r() * w, r() * h, 1, 2); } c.globalAlpha = 1;
  });
}
function plaque(text: string) {
  return labelPlane(text, 1.3, 0.26, { bg: "#c9a24a", fg: "#1b1208", px: 54, border: "#6a4a12" });
}

/* ---------------------------- the hall ---------------------------- */
export function buildLoomHall(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1d1712);
  scene.environment = ENV.warm!;
  scene.environmentIntensity = 0.42;
  scene.fog = new THREE.Fog(0x2a2018, 16, 62);
  const floorM = mat(0xffffff, { map: texGround(0x6d6256, 12, [10, 8], true), roughness: 0.8 });
  const brick = mat(0xffffff, { map: bricks(), roughness: 0.95 });
  const room = makeRoom(34, 44, 11, brick, floorM, mat(0x1a1510, { roughness: 1 }));
  room.position.set(0, 0, -11);
  scene.add(room);
  // iron columns + trusses + skylight strips
  for (let z = 4; z > -34; z -= 6) for (const x of [-11, 11]) {
    cyl(scene, 0.22, 0.26, 10.4, M.iron(), x, 5.2, z, 14);
    box(scene, 0.6, 0.3, 0.6, M.iron(), x, 0.15, z);
  }
  for (let z = 4; z > -34; z -= 6) {
    box(scene, 24, 0.28, 0.3, M.iron(), 0, 9.8, z);
    for (let k = -3; k <= 3; k++) { const d = box(scene, 0.14, 2.2, 0.14, M.iron(), k * 3.4, 8.8, z); d.rotation.z = k * 0.07; }
  }
  const skyM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xdcecff).multiplyScalar(2.6) });
  for (let z = -1; z > -33; z -= 6) { const s = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.4), skyM); s.rotation.x = Math.PI / 2; s.position.set(0, 10.95, z); scene.add(s); }
  for (let i = 0; i < 6; i++) {
    const sh = makeShaft(9, 0.9, 2.6, 0xffe2b0, 0.17);
    sh.position.set(-9 + i * 3.6 + (i % 2) * 0.7, 10.6, -4 - i * 4.5);
    sh.rotation.set(0.0, 0.2 * i, 0.2);
    scene.add(sh);
  }
  const hemi = new THREE.HemisphereLight(0xffe6c8, 0x3a2a1c, 0.5);
  scene.add(hemi);
  const sunL = new THREE.DirectionalLight(0xffe2b0, 2.0);
  sunL.position.set(-6, 14, 4);
  sunL.target.position.set(-2, 0, -6);
  sunL.castShadow = true;
  sunL.shadow.mapSize.set(2048, 2048);
  Object.assign(sunL.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 40 });
  sunL.shadow.bias = -0.0005; sunL.shadow.normalBias = 0.03;
  scene.add(sunL, sunL.target);
  [[-8, 4.5, 1], [-1.5, 4, -1], [2, 5, -14], [9, 4.5, -13], [-5, 4.5, -14]].forEach(([x, y, z]) => point(scene, [x, y, z], 0xffcf90, 40, 14, 2));

  /* ---------------- Jacquard loom ---------------- */
  const loom = new THREE.Group();
  loom.position.copy(LOOM);
  scene.add(loom);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(loom, 0.13, 3.5, 0.13, M.oak(), sx * 0.9, 1.75, sz * 1.25);
  for (const y of [0.3, 3.5]) for (const sx of [-1, 1]) box(loom, 0.1, 0.1, 2.5, M.oak(), sx * 0.9, y, 0);
  for (const y of [0.3, 3.5]) for (const sz of [-1, 1]) box(loom, 1.9, 0.1, 0.1, M.oak(), 0, y, sz * 1.25);
  box(loom, 1.9, 0.08, 0.08, M.oak(), 0, 1.9, -1.25);
  cyl(loom, 0.09, 0.09, 1.8, M.oak(), 0, 1.3, -1.2, 18, "x"); // warp beam
  cyl(loom, 0.07, 0.07, 1.8, M.oak(), 0, 0.95, 1.0, 18, "x"); // cloth beam
  const warpDisc = [0xb03a30, 0x2a4a7a, 0xc8a24a, 0x3a6a3a];
  for (let i = 0; i < 4; i++) cyl(loom, 0.1, 0.1, 0.04, mat(warpDisc[i]), -0.8 + i * 0.1, 1.3, -1.2, 16, "x");
  // Jacquard head
  box(loom, 1.7, 0.9, 1.1, M.oak(), 0, 3.95, -0.1);
  box(loom, 1.74, 0.06, 1.14, M.brassClean(), 0, 4.43, -0.1);
  box(loom, 1.74, 0.06, 1.14, M.brassClean(), 0, 3.5, -0.1);
  const prism = box(loom, 1.1, 0.4, 0.4, M.walnut(), 0, 3.8, 0.55);
  const plq = plaque("JACQUARD · 1801");
  plq.scale.setScalar(0.55); plq.position.set(0, 4.1, 0.46); loom.add(plq);
  const chainPath = new THREE.CatmullRomCurve3([[-0.55, 4.05, 0.82], [0, 4.14, 0.82], [0.55, 4.05, 0.82], [0.8, 3.55, 0.82], [0.62, 2.95, 0.82], [0, 2.7, 0.82], [-0.62, 2.95, 0.82], [-0.8, 3.55, 0.82]].map((p) => new THREE.Vector3(...(p as [number, number, number]))), true);
  const chain = makeCardChain(22, chainPath, 0.21);
  loom.add(chain.group);
  // harness cords, heddle eyes, warp threads
  const NC = 40;
  const cordPts = new Float32Array(NC * 6);
  const cordGeo = new THREE.BufferGeometry();
  cordGeo.setAttribute("position", new THREE.BufferAttribute(cordPts, 3));
  const cords = new THREE.LineSegments(cordGeo, new THREE.LineBasicMaterial({ color: 0xd8c9a0 }));
  cords.frustumCulled = false;
  loom.add(cords);
  const eyeGeo = new THREE.BoxGeometry(0.03, 0.045, 0.012);
  const eyes = instanced(eyeGeo, M.brassClean(), Array.from({ length: NC }, () => mx(0, 0, 0)));
  loom.add(eyes);
  const NW = NC * 3;
  const warpPts = new Float32Array(NW * 12);
  const warpGeo = new THREE.BufferGeometry();
  warpGeo.setAttribute("position", new THREE.BufferAttribute(warpPts, 3));
  const warps = new THREE.LineSegments(warpGeo, new THREE.LineBasicMaterial({ color: 0xcf4a3a }));
  warps.frustumCulled = false;
  loom.add(warps);
  const cloth = new THREE.Mesh((() => { const g = new THREE.PlaneGeometry(1.5, 0.8); g.translate(0, -0.4, 0); return g; })(), new THREE.MeshStandardMaterial({ map: damaskTex(), roughness: 0.85, side: THREE.DoubleSide }));
  cloth.rotation.x = -Math.PI / 2 + 0.05;
  cloth.position.set(0, 1.05, 0.2);
  cloth.castShadow = true;
  loom.add(cloth);
  (cloth.material as THREE.MeshStandardMaterial).map!.wrapT = THREE.RepeatWrapping;
  const batten = new THREE.Group();
  batten.position.set(0, 2.3, 0.0);
  loom.add(batten);
  box(batten, 1.7, 0.12, 0.07, M.oak(), 0, -1.2, 0);
  for (const sx of [-1, 1]) box(batten, 0.06, 1.3, 0.06, M.oak(), sx * 0.85, -0.6, 0);
  const shuttle = box(loom, 0.18, 0.025, 0.04, M.walnut(), 0, 1.15, 0.06);
  // creel with thread spools behind
  for (let i = 0; i < 8; i++) {
    cyl(loom, 0.07, 0.07, 0.2, mat([0xb03a30, 0x2a4a7a, 0xc8a24a, 0x3a6a3a][i % 4]), -0.8 + i * 0.23, 2.3 + (i % 2) * 0.35, -1.75, 14);
    cyl(loom, 0.012, 0.012, 0.3, M.iron(), -0.8 + i * 0.23, 2.3 + (i % 2) * 0.35, -1.75, 8);
  }
  box(loom, 2.2, 0.06, 0.2, M.oak(), 0, 2.15, -1.75);
  // weaver's bench & the weaver
  box(loom, 0.5, 0.05, 1.0, M.oak(), 1.6, 0.5, 0.2);
  for (const dz of [-0.4, 0.4]) for (const dx of [-0.2, 0.2]) box(loom, 0.05, 0.5, 0.05, M.oak(), 1.6 + dx, 0.25, 0.2 + dz);
  const weaver = makePerson({ outfit: "industrial", top: 0x77694f, bottom: 0x3e362d, under: 0x4f4234, accent: 0x9a7a44, hair: 0x3a2a1a, hairStyle: "sidePart", skin: 0xc08a64, hat: "flatcap", apron: 0x8a7a5a, build: "broad", sleeves: "rolled", accessories: ["waistcoat", "belt"] });
  weaver.group.position.set(LOOM.x + 1.55, 0.2, LOOM.z + 0.15);
  weaver.group.rotation.y = -Math.PI / 2;
  scene.add(weaver.group);
  // card table next to the loom — a long strip of cards and a stack
  const tbl = makeDesk(1.3, 0.7, 0.8, M.oak());
  tbl.position.set(-4.6, 0, 0.5);
  scene.add(tbl);
  const strip = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const c = makeCard(i + 2, 0.12, 0.055);
    c.rotation.x = -Math.PI / 2; c.position.set(-0.52 + i * 0.125, 0.806 + (i % 2) * 0.0005, 0.04);
    strip.add(c);
  }
  strip.position.set(-4.6, 0, 0.5);
  scene.add(strip);
  for (let i = 0; i < 12; i++) { const c = makeCard(i, 0.14, 0.064); c.rotation.set(-Math.PI / 2, 0, 0.05 * i); c.position.set(-4.3, 0.81 + i * 0.0026, 0.78); scene.add(c); }
  const cloth2 = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.28), new THREE.MeshStandardMaterial({ map: damaskTex(), roughness: 0.9 }));
  cloth2.rotation.x = -Math.PI / 2; cloth2.position.set(-4.95, 0.808, 0.75); scene.add(cloth2);

  /* ---------------- Difference Engine ---------------- */
  const de = new THREE.Group();
  de.position.copy(DE);
  de.rotation.y = -0.12;
  scene.add(de);
  box(de, 2.0, 0.16, 1.1, M.iron(), 0, 0.08, 0);
  box(de, 1.9, 0.06, 1.0, M.brassClean(), 0, 0.19, 0);
  for (const sx of [-1, 1]) {
    box(de, 0.06, 1.9, 0.8, M.brassClean(), sx * 0.9, 1.15, 0);
    for (const sz of [-1, 1]) cyl(de, 0.035, 0.035, 1.85, M.iron(), sx * 0.9, 1.15, sz * 0.42, 12);
  }
  box(de, 1.9, 0.07, 0.9, M.brassClean(), 0, 2.08, 0);
  box(de, 1.9, 0.05, 0.9, M.brassClean(), 0, 0.3, 0);
  const NCOL = 7, NWH = 8;
  const deWheels: ReturnType<typeof makeWheelY>[] = [];
  function makeWheelY() {
    const spin = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.07, 36, 1, true), digitMaterial());
    rim.castShadow = true;
    spin.add(rim);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.01, 28), M.brassClean());
    cap.position.y = 0.04; spin.add(cap);
    return spin;
  }
  const deGears: THREE.Group[] = [];
  for (let c = 0; c < NCOL; c++) {
    const x = -0.72 + c * 0.24;
    cyl(de, 0.012, 0.012, 1.75, M.steel(), x, 1.2, 0, 10);
    for (let k = 0; k < NWH; k++) {
      const w = makeWheelY();
      w.position.set(x, 0.42 + k * 0.17, 0);
      de.add(w);
      deWheels.push(w);
    }
    const gG = new THREE.Group();
    gG.position.set(x, 1.98, 0);
    const gm = new THREE.Mesh(gearGeometry(24, 0.01, 0.03, 0.012, 0), M.bronze(c + 2, 0.2));
    gm.rotation.x = -Math.PI / 2;
    gm.castShadow = true;
    gG.add(gm);
    de.add(gG);
    deGears.push(gG);
  }
  const deCrank = new THREE.Group();
  deCrank.position.set(1.02, 0.95, 0.1);
  de.add(deCrank);
  cyl(deCrank, 0.03, 0.03, 0.3, M.steel(), -0.12, 0, 0, 14, "x");
  box(deCrank, 0.04, 0.4, 0.05, M.brassClean(), 0.04, 0.17, 0);
  ball(deCrank, 0.045, mat(0x2a1a0e, { roughness: 0.5 }), 0.04, 0.38, 0);
  const bigG = new THREE.Group();
  bigG.position.set(0.94, 0.95, -0.2);
  const bgm = new THREE.Mesh(gearGeometry(54, 0.012, 0.03, 0.02, 6), M.bronze(5, 0.2));
  bgm.rotation.y = Math.PI / 2;
  bgm.castShadow = true;
  bigG.add(bgm);
  de.add(bigG);
  const pl = plaque("DIFFERENCE ENGINE · 1822");
  pl.position.set(0, 0.24, 0.52); pl.scale.setScalar(0.55); de.add(pl);
  const babbage = makePerson({ outfit: "regency", top: 0x24242c, bottom: 0x1c1c22, under: 0xd9c9a3, accent: 0x8a7a50, hair: 0xb8b2a6, hairStyle: "sidePart", skin: 0xc79a78, age: "elder", build: "slim", accessories: ["cravat", "waistcoat", "buttons", "pocketSquare"] });
  babbage.group.position.set(DE.x + 1.4, 0, DE.z + 1.3);
  babbage.group.rotation.y = -0.7;
  scene.add(babbage.group);
  // printed tables on a desk next to it
  const dk = makeDesk(1.1, 0.6, 0.8, M.walnut());
  dk.position.set(DE.x - 2.0, 0, DE.z + 0.6);
  scene.add(dk);
  for (let i = 0; i < 3; i++) {
    const p = labelPlane(["Mathematical Tables", "1 2 3 5 8 13 21 34", "x² + x + 41"], 0.3, 0.4, { px: 30 });
    p.rotation.set(-Math.PI / 2, 0, 0.2 * i - 0.2); p.position.set(DE.x - 2.2 + i * 0.3, 0.81 + i * 0.002, DE.z + 0.6); scene.add(p);
  }
  // ink pot, quill and a brass rule beside the printed tables
  cyl(scene, 0.035, 0.04, 0.07, mat(0x14100c, { roughness: 0.35 }), DE.x - 1.55, 0.85, DE.z + 0.35, 12);
  const quill = cyl(scene, 0.002, 0.006, 0.26, mat(0xf0e8d8, { roughness: 0.8 }), DE.x - 1.62, 0.9, DE.z + 0.42, 6, "z"); quill.rotation.set(1.1, 0, 0.5);
  box(scene, 0.34, 0.006, 0.03, M.brassClean(), DE.x - 2.35, 0.815, DE.z + 0.95);
  const polyAt = (x: number) => x * x * x * x * x * x * 0.01 + 3 * x * x * x + 41 * x + 40;
  const diffAt = (j: number, x: number) => {
    // j-th forward difference of poly at integer x
    let s = 0, C = 1;
    for (let k = 0; k <= j; k++) { s += (((j - k) % 2) ? -1 : 1) * C * polyAt(x + k); C = (C * (j - k)) / (k + 1); }
    return s;
  };

  /* ---------------- Analytical Engine ---------------- */
  const ae = new THREE.Group();
  ae.position.set(0, 0, AEZ);
  scene.add(ae);
  box(ae, 25, 0.35, 5, M.iron(), 3.5, 0.175, 0);
  box(ae, 24.4, 0.08, 4.6, M.brassClean(), 3.5, 0.39, 0);
  // Store: two banks of wheel columns
  const SW = 18, SR = 14, rimGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.1, 30, 1, true), spGeo = new THREE.CylinderGeometry(0.082, 0.082, 0.014, 24);
  const storeCount = SW * SR * 2;
  const rimM = digitMaterial();
  const rims = new THREE.InstancedMesh(rimGeo, rimM, storeCount);
  const spacers = new THREE.InstancedMesh(spGeo, M.brassClean(), storeCount);
  rims.frustumCulled = spacers.frustumCulled = false;
  rims.castShadow = true;
  ae.add(rims, spacers);
  const sBase: { x: number; y: number; z: number }[] = [];
  for (let row = 0; row < 2; row++) for (let c = 0; c < SW; c++) {
    const x = -7.4 + c * 0.35, z = -0.7 + row * 1.4;
    cyl(ae, 0.012, 0.012, 3.3, M.steel(), x, 1.95, z, 8);
    for (let k = 0; k < SR; k++) sBase.push({ x, y: 0.55 + k * 0.205, z });
  }
  for (const z of [-1.4, 0, 1.4]) for (let c = 0; c <= 3; c++) box(ae, 0.12, 3.5, 0.12, M.iron(), -7.6 + c * 2.4, 1.95, z + (z === 0 ? 0 : 0));
  for (const y of [0.45, 3.75]) box(ae, 6.7, 0.1, 3.0, M.brassClean(), -4.2, y, 0);
  const sPlq = plaque("THE STORE"); sPlq.position.set(-4.3, 4.0, 1.5); sPlq.scale.setScalar(1.6); ae.add(sPlq);
  const q = new THREE.Quaternion(), pp = new THREE.Vector3(), sc1 = new THREE.Vector3(1, 1, 1), mm = new THREE.Matrix4(), eu = new THREE.Euler();
  const setStore = (t: number) => {
    for (let i = 0; i < storeCount; i++) {
      const b = sBase[i];
      const spin = Math.floor(t * 1.5 + (i % 7) * 0.31 + (i >> 5) * 0.17) * 0.628 + sstep(0, 1, (t * 1.5 + (i % 7) * 0.31) % 1) * 0.628 * ((i * 7) % 3 === 0 ? 1 : 0);
      q.setFromEuler(eu.set(0, spin, 0));
      mm.compose(pp.set(b.x, b.y, b.z), q, sc1);
      rims.setMatrixAt(i, mm);
      mm.compose(pp.set(b.x, b.y + 0.057, b.z), q, sc1);
      spacers.setMatrixAt(i, mm);
    }
    rims.instanceMatrix.needsUpdate = true;
    spacers.instanceMatrix.needsUpdate = true;
  };
  setStore(0);
  // Mill: stacked gear drums, barrel, number columns
  const millGears: { g: THREE.Group; dir: number }[] = [];
  const mc = new THREE.Vector3(2.4, 0, 0);
  cyl(ae, 0.14, 0.14, 4.1, M.steel(), mc.x, 2.2, 0, 16);
  for (let k = 0; k < 5; k++) {
    const gg = new THREE.Group();
    gg.position.set(mc.x, 0.7 + k * 0.7, 0);
    const gm2 = new THREE.Mesh(gearGeometry(44 - (k % 2) * 6, 0.04, 0.08, 0.13, 6), M.bronze(k + 3, 0.25));
    gm2.rotation.x = -Math.PI / 2; gm2.castShadow = true; gm2.receiveShadow = true;
    gg.add(gm2); ae.add(gg);
    millGears.push({ g: gg, dir: k % 2 ? -1 : 1 });
  }
  const sideG: { g: THREE.Group; dir: number }[] = [];
  for (let k = 0; k < 3; k++) {
    const gg = new THREE.Group();
    gg.position.set(mc.x - 1.55, 0.95 + k * 0.7, 0);
    const gm3 = new THREE.Mesh(gearGeometry(26, 0.04, 0.08, 0.06, 5), M.bronze(k + 9, 0.2));
    gm3.rotation.x = -Math.PI / 2; gm3.castShadow = true;
    gg.add(gm3); ae.add(gg);
    cyl(ae, 0.06, 0.06, 0.4, M.steel(), mc.x - 1.55, 0.95 + k * 0.7, 0, 10);
    sideG.push({ g: gg, dir: k % 2 ? 1 : -1 });
  }
  box(ae, 3.8, 0.1, 3.2, M.brassClean(), mc.x, 3.95, 0);
  box(ae, 3.8, 0.1, 3.2, M.brassClean(), mc.x, 0.45, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(ae, 0.07, 0.07, 3.5, M.iron(), mc.x + sx * 1.9, 2.2, sz * 1.5, 10);
  const mPlq = plaque("THE MILL"); mPlq.position.set(mc.x, 4.25, 1.55); mPlq.scale.setScalar(1.6); ae.add(mPlq);
  // barrel (control drum with studs)
  const barrel = new THREE.Group();
  barrel.position.set(5.6, 1.6, 1.0);
  ae.add(barrel);
  cyl(barrel, 0.6, 0.6, 1.8, M.bronze(2, 0.15), 0, 0, 0, 40, "x");
  const stud = new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8);
  const rr = rng(21);
  const studM: THREE.Matrix4[] = [];
  for (let a = 0; a < 24; a++) for (let b = 0; b < 12; b++) if (rr() > 0.62) {
    const ang = (a / 24) * Math.PI * 2;
    const m4 = new THREE.Matrix4().compose(new THREE.Vector3(-0.8 + b * 0.145, Math.sin(ang) * 0.62, Math.cos(ang) * 0.62), new THREE.Quaternion().setFromEuler(new THREE.Euler(ang, 0, 0)), new THREE.Vector3(1, 1, 1));
    studM.push(m4.multiply(new THREE.Matrix4().makeRotationZ(0)));
  }
  const studs = instanced(stud, M.steel(), studM);
  studs.castShadow = true;
  barrel.add(studs);
  for (const sx of [-1, 1]) box(ae, 0.16, 1.7, 0.3, M.iron(), 5.6 + sx * 1.05, 0.95, 1.0);
  // racks between Store and Mill
  const racks: THREE.Mesh[] = [];
  const toothGeo = new THREE.BoxGeometry(0.03, 0.04, 0.12);
  for (let k = 0; k < 4; k++) {
    const rk = new THREE.Group();
    const bar = box(rk, 3.2, 0.12, 0.14, M.bronze(k + 1, 0.2), 0, 0, 0);
    racks.push(bar);
    const teeth = instanced(toothGeo, M.bronze(k + 1, 0.2), Array.from({ length: 70 }, (_, i) => mx(-1.55 + i * 0.045, 0.08, 0)));
    rk.add(teeth);
    rk.position.set(-0.3, 0.85 + k * 0.65, 1.05);
    ae.add(rk);
    (bar as any).__g = rk;
  }
  // card readers
  const cardChains: { chain: ReturnType<typeof makeCardChain>; sp: number }[] = [];
  const labels = ["OPERATION CARDS", "VARIABLE CARDS", "NUMBER CARDS"];
  [0, 1, 2].forEach((k) => {
    const gx = 8.4 + k * 2.2;
    box(ae, 1.5, 0.7, 0.9, M.walnut(), gx, 3.3, 0);
    box(ae, 1.56, 0.05, 0.96, M.brassClean(), gx, 3.68, 0);
    const path = new THREE.CatmullRomCurve3([[-0.55, 3.8, 0.5], [0, 3.9, 0.5], [0.55, 3.8, 0.5], [0.72, 3.4, 0.5], [0.5, 2.7, 0.5], [0, 2.45, 0.5], [-0.5, 2.7, 0.5], [-0.72, 3.4, 0.5]].map((p) => new THREE.Vector3(p[0] + gx, p[1], p[2])), true);
    const ch = makeCardChain(18, path, 0.28);
    ae.add(ch.group);
    cardChains.push({ chain: ch, sp: 0.04 + k * 0.012 });
    const lp = labelPlane(labels[k], 1.3, 0.2, { bg: "#c9a24a", px: 46 });
    lp.position.set(gx, 2.2, 0.55); ae.add(lp);
    for (const sx of [-1, 1]) box(ae, 0.08, 3.4, 0.08, M.iron(), gx + sx * 0.7, 1.7, -0.3);
  });
  // line shaft, pulleys, belts, drive from the steam engine
  const shaft = cyl(ae, 0.09, 0.09, 24, M.steel(), 3.5, 0.7, 2.1, 14, "x");
  void shaft;
  const pulleys: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const p = cyl(ae, 0.3, 0.3, 0.14, M.iron(), -6 + i * 4.3, 0.7, 2.1, 28, "x");
    pulleys.push(p);
    const belt = box(ae, 0.1, 1.5, 0.02, mat(0x2a1c10, { roughness: 0.9 }), -6 + i * 4.3, 1.4, 2.1);
    belt.rotation.x = 0;
  }
  // steam engine: boiler, flywheel, piston and crank
  cyl(ae, 1.0, 1.0, 4.4, mat(0x3a3a3a, { metalness: 0.7, roughness: 0.55 }), 14.5, 1.6, -1.2, 36, "x");
  cyl(ae, 0.3, 0.35, 5.6, M.iron(), 15.3, 5, -1.2, 14);
  const fly = new THREE.Group();
  fly.position.set(11.8, 1.9, 1.0);
  ae.add(fly);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.1, 12, 64), M.iron());
  ring.castShadow = true;
  fly.add(ring);
  for (let i = 0; i < 8; i++) { const s = box(fly, 0.09, 2.6, 0.09, M.iron(), 0, 0, 0); s.rotation.z = (i / 8) * Math.PI; }
  cyl(fly, 0.22, 0.22, 0.4, M.brassClean(), 0, 0, 0, 18, "z");
  const crankPin = ball(fly, 0.08, M.brassClean(), 0.55, 0, 0.25);
  const cylinder = cyl(ae, 0.34, 0.34, 1.9, M.brassClean(), 14.0, 1.9, 1.35, 24, "x");
  void cylinder;
  const pistonRod = box(ae, 0.07, 0.07, 0.07, M.steel(), 13, 1.9, 1.3);
  const conRod = box(ae, 0.09, 0.09, 1, M.steel(), 12.5, 1.9, 1.3);
  conRod.geometry = new THREE.BoxGeometry(1, 0.09, 0.09);
  const steam: THREE.Sprite[] = [];
  for (let i = 0; i < 10; i++) { const s = glowSprite(0xe8e8e8, 1, 0.0); (s.material as THREE.SpriteMaterial).blending = THREE.NormalBlending; ae.add(s); steam.push(s); }
  // workers for scale
  const wk1 = makePerson({ outfit: "industrial", top: 0xb9b0a0, bottom: 0x33373d, under: 0x5a5e66, accent: 0x3a3e44, hair: 0x2a2018, hairStyle: "short", skin: 0xb98660, hat: "flatcap", apron: 0x44403a, sleeves: "rolled", accessories: ["waistcoat", "belt"] });
  wk1.group.position.set(-2.2, 0.35, 2.6);
  wk1.group.rotation.y = 0.3;
  ae.add(wk1.group);
  const wk2 = makePerson({ outfit: "industrial", top: 0x8f8578, bottom: 0x453b30, under: 0x6a5a44, accent: 0x3a3e44, hair: 0x3a2a1a, hairStyle: "sidePart", facialHair: "beard", skin: 0xa8734f, hat: "flatcap", apron: 0x44403a, build: "broad", sleeves: "rolled", accessories: ["waistcoat", "belt"] });
  wk2.group.position.set(5.0, 0.35, 2.6);
  wk2.group.rotation.y = -0.4;
  ae.add(wk2.group);
  const dust = makeDust(500, new THREE.Vector3(30, 9, 42), new THREE.Vector3(0, 4.5, -10), 0.03, 0xffe9c4, 0.4, 0.04, 17);
  scene.add(dust.points);
  shadowAll(scene);

  const tgt = new THREE.Vector3();
  let lastStore = -1;
  return {
    scene,
    update(t) {
      dust.update(t);
      // --- loom ---
      const pick = t * 2.4;
      const kInt = Math.floor(pick), kf = pick - kInt;
      chain.advance(-(kInt + sstep(0, 0.35, kf)) / 22);
      const lift = (i: number) => ((Math.sin(kInt * 12.9898 + i * 78.233) * 43758.5453) % 1 + 1) % 1 > 0.5 ? 1 : 0;
      const ey = (i: number) => 1.7 + 0.28 * (lift(i) + (lift(i) - lift(i)) * 0);
      for (let i = 0; i < NC; i++) {
        const x = -0.78 + (i / (NC - 1)) * 1.56;
        const prev = ((Math.sin((kInt - 1) * 12.9898 + i * 78.233) * 43758.5453) % 1 + 1) % 1 > 0.5 ? 1 : 0;
        const y = 1.7 + 0.28 * (prev + (lift(i) - prev) * sstep(0.1, 0.55, kf));
        const z = -0.35 + (i % 2) * 0.35;
        cordPts.set([x, 3.45, z * 0.4 + -0.1, x, y + 0.02, z], i * 6);
        eyes.setMatrixAt(i, mx(x, y, z));
        for (let w = 0; w < 3; w++) {
          const xi = x + (w - 1) * 0.011, o = (i * 3 + w) * 12;
          warpPts.set([xi, 1.3, -1.2, xi, y, z, xi, y, z, xi, 1.0, 0.8 + 0.0], o);
        }
      }
      void ey;
      (cordGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (warpGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      eyes.instanceMatrix.needsUpdate = true;
      (cloth.material as THREE.MeshStandardMaterial).map!.offset.y = -pick * 0.012;
      batten.rotation.x = 0.1 * Math.sin(pick * Math.PI * 2 * 0.5);
      shuttle.position.x = Math.sin(pick * Math.PI) * 0.78;
      prism.rotation.x = (kInt + sstep(0, 0.4, kf)) * (Math.PI / 2);
      // --- weaver ---
      weaver.idle(t);
      tgt.set(LOOM.x + 0.3 * Math.sin(pick * Math.PI), 1.25, LOOM.z + 0.45);
      reachArm(weaver, "R", tgt);
      tgt.set(LOOM.x - 0.4, 1.2, LOOM.z + 0.45 - 0.05 * Math.sin(pick * Math.PI));
      reachArm(weaver, "L", tgt);
      // --- difference engine ---
      const tau = t / 1.3, s0 = Math.floor(tau), fr = tau - s0;
      for (let c = 0; c < NCOL; c++) {
        const j = c; // column j holds j-th difference (col 0 = f)
        const f = clamp((fr - 0.07 * j) / 0.55);
        const e = f * f * (3 - 2 * f);
        const a0 = diffAt(Math.min(j, 5), s0 + 3) , a1 = diffAt(Math.min(j, 5), s0 + 4);
        const val = a0 + (a1 - a0) * e;
        for (let k = 0; k < NWH; k++) {
          const dig = (val / Math.pow(10, k)) % 10;
          deWheels[c * NWH + k].rotation.y = -(dig + 0.5) * 0.628;
        }
        deGears[c].rotation.y = -(tau * Math.PI * 2 / 3) * (c % 2 ? -1 : 1) + (c % 2) * (Math.PI / 24);
      }
      deCrank.rotation.x = -tau * Math.PI * 2 * 0.5;
      bigG.rotation.x = -tau * Math.PI * 2 * 0.5 * 0.4;
      babbage.idle(t);
      tgt.set(DE.x + 0.9, 1.2 + 0.15 * Math.sin(tau * 3), DE.z + 0.25);
      reachArm(babbage, "R", tgt);
      // --- analytical engine ---
      const ti = Math.floor(t * 30 / 2);
      if (ti !== lastStore) { setStore(t); lastStore = ti; }
      millGears.forEach((m, i) => (m.g.rotation.y = m.dir * t * 0.6 + i * 0.1));
      sideG.forEach((m) => (m.g.rotation.y = m.dir * t * 0.9));
      barrel.rotation.x = Math.floor(t * 1.2) * 0.2618 + sstep(0, 0.4, (t * 1.2) % 1) * 0.2618;
      ae.children.forEach(() => {});
      racks.forEach((b, i) => { ((b as any).__g as THREE.Group).position.x = -0.3 + 0.9 * Math.sin(t * 0.9 + i * 1.3); });
      cardChains.forEach((c, i) => c.chain.advance(-(Math.floor(t * 2.2 + i * 0.3) + sstep(0, 0.35, (t * 2.2 + i * 0.3) % 1)) / 18));
      pulleys.forEach((p, i) => (p.rotation.x = t * 1.5 * (i % 2 ? 1 : 1)));
      const wa = t * 2.2;
      fly.rotation.z = -wa;
      const cpx = 11.8 + Math.cos(wa) * 0.55, cpy = 1.9 - Math.sin(wa) * 0.55; void cpy;
      crankPin.position.set(Math.cos(-wa) * 0.55, Math.sin(-wa) * 0.55, 0.25);
      const px = 12.9 + 0.55 * (1 - Math.cos(wa)) * 0.5 + 0.5 * 0;
      pistonRod.position.x = px + 0.2;
      pistonRod.scale.set(10, 1, 1);
      pistonRod.position.x = 13.1 + Math.cos(wa) * 0.18;
      conRod.position.set((pistonRod.position.x + cpx) / 2 + 0.2, 1.9, 1.3);
      conRod.scale.set(Math.max(0.1, Math.abs(cpx - pistonRod.position.x)) , 1, 1);
      steam.forEach((s, i) => {
        const u = ((t * 0.35 + i / 10) % 1);
        s.position.set(15.3 + Math.sin(i * 3.1 + t) * 0.25, 7.8 + u * 4, -1.2);
        s.scale.setScalar(0.8 + u * 3.2);
        (s.material as THREE.SpriteMaterial).opacity = 0.25 * (1 - u) * (u < 0.1 ? u * 10 : 1);
      });
      wk1.idle(t); wk2.idle(t + 3);
      tgt.set(-2.0, 1.3, AEZ + 1.9); reachArm(wk1, "R", tgt);
      tgt.set(5.0, 1.2, AEZ + 1.9); reachArm(wk2, "L", tgt);
    },
  };
}

/* ---------------------------- Ada's study ---------------------------- */
export function buildAda(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0a10);
  scene.environment = ENV.dark!;
  scene.environmentIntensity = 0.55;
  scene.fog = new THREE.Fog(0x0b0a10, 8, 22);
  const wall = mat(0xffffff, { map: texPlaster(0x34503c, 8, [3, 1]), roughness: 0.9 });
  const room = makeRoom(7, 6, 3.3, wall, mat(0xffffff, { map: texWood(0x5a3a22, 5, [4, 3], 10), roughness: 0.5 }), mat(0xcdbfa0, { roughness: 1 }));
  room.position.set(0, 0, -0.5);
  scene.add(room);
  box(scene, 7, 0.95, 0.05, M.walnut(), 0, 0.475, -3.47);
  box(scene, 7, 0.05, 0.08, M.walnut(), 0, 0.97, -3.46);
  // window with night sky + moon
  const win = makeWindow(1.1, 1.9, 0x3a5aa0, M.walnut(), 1.5);
  win.position.set(2.0, 1.7, -3.44);
  scene.add(win);
  const moon = glowSprite(0xcfe0ff, 0.6, 0.9); moon.position.set(2.15, 2.2, -3.4); scene.add(moon);
  point(scene, [2.0, 2.0, -2.2], 0x6a8ad0, 5, 7, 2);
  for (const sx of [-1, 1]) { const dr = box(scene, 0.4, 2.6, 0.08, mat(0x5a1f2a, { roughness: 0.95 }), 2.0 + sx * 0.78, 1.6, -3.3); dr.rotation.z = sx * 0.02; }
  // fireplace
  const fp = new THREE.Group();
  fp.position.set(-2.4, 0, -3.35);
  scene.add(fp);
  box(fp, 1.5, 1.2, 0.3, mat(0xb9a98a, { roughness: 0.8 }), 0, 0.6, 0);
  box(fp, 0.9, 0.8, 0.32, mat(0x0a0806), 0, 0.45, 0.02);
  box(fp, 1.8, 0.12, 0.45, M.walnut(), 0, 1.26, 0.05);
  const fire = glowSprite(0xff8a30, 0.9, 0.85); fire.position.set(0, 0.35, 0.2); fp.add(fire);
  const fireL = point(scene, [-2.4, 0.6, -2.9], 0xff8a3a, 14, 7, 2);
  // bookshelves
  const bks = makeBooks(40, 22, 0.3, 0.22);
  for (let r = 0; r < 5; r++) { const b = bks.group.clone(); b.position.set(-1.0, 0.2 + r * 0.55, -3.3); b.scale.setScalar(1.0); scene.add(b); box(scene, 1.6, 0.03, 0.26, M.walnut(), -0.2, 0.1 + r * 0.55, -3.3); }
  // desk + props
  const desk = makeDesk(1.7, 0.85, 0.78, M.walnut());
  desk.position.set(0, 0, -0.8);
  scene.add(desk);
  const notes = labelPlane(["NOTE G", "V₁ × V₂ → V₄", "V₅ ÷ V₄ → V₁₁", "V₁₃ − V₁₀ → V₁₃", "Bernoulli numbers"], 0.3, 0.42, { px: 26, bg: "#eadfbe" });
  notes.rotation.set(-Math.PI / 2 + 0.2, 0, 0.05); notes.position.set(0.05, 0.806, -0.55); scene.add(notes);
  const sheets: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const s = labelPlane(["Sketch of the Analytical Engine", "Store · Mill · Cards"], 0.28, 0.4, { px: 24 });
    s.rotation.set(-Math.PI / 2, 0, 0.35 * i - 0.5); s.position.set(0.5 + i * 0.1, 0.801 + i * 0.002, -0.65 + i * 0.1); scene.add(s); sheets.push(s);
  }
  const nb = new THREE.Group();
  nb.position.set(-0.45, 0.78, -0.55);
  scene.add(nb);
  box(nb, 0.3, 0.025, 0.21, mat(0x3a1a2a, { roughness: 0.6 }), 0, 0.0125, 0);
  // a ribbon-tied stack of letters from Babbage, beside the notebook
  for (let i = 0; i < 3; i++) { const l = box(scene, 0.24, 0.012, 0.16, mat(0xe9dfc2, { roughness: 0.85 }), -0.12 + i * 0.008, 0.79 + i * 0.013, -1.08); l.rotation.y = i * 0.14 - 0.1; }
  box(scene, 0.26, 0.006, 0.03, mat(0x7a1f2a, { roughness: 0.7 }), -0.11, 0.832, -1.08); box(scene, 0.03, 0.006, 0.18, mat(0x7a1f2a, { roughness: 0.7 }), -0.11, 0.832, -1.08);
  box(nb, 0.3, 0.025, 0.21, mat(0x3a1a2a, { roughness: 0.6 }), 0, 0.0125, 0);
  const candles = [makeCandle(0.18), makeCandle(0.14)];
  candles[0].group.position.set(-0.7, 0.78, -1.05); candles[1].group.position.set(0.7, 0.78, -0.95);
  candles.forEach((c) => scene.add(c.group));
  const quill = cyl(scene, 0.0025, 0.001, 0.26, mat(0xeee6d0, { roughness: 0.8 }), 0.18, 0.9, -0.5, 6);
  quill.rotation.z = 0.9;
  // brass model of the Mill (little gear train)
  const gt = buildGearTrain([
    { N: 24, x: 0, y: 0, z: 0, thick: 0.008, seed: 3, spokes: 4 },
    { N: 16, x: 0.5 * (0.012 * 24 + 0.012 * 16) * 1, y: 0, z: 0, mesh: 0, alpha: 0, thick: 0.008, seed: 5 },
    { N: 30, x: 0.5 * (0.012 * 24 + 0.012 * 16) + 0.5 * (0.012 * 16 + 0.012 * 30) * Math.cos(0.6), y: 0.5 * (0.012 * 16 + 0.012 * 30) * Math.sin(0.6), z: 0, mesh: 1, alpha: 0.6, thick: 0.008, seed: 8, spokes: 5 },
  ] as any, 0.012);
  const gtG = new THREE.Group();
  gtG.add(gt.group);
  gtG.position.set(-0.55, 0.95, -0.85);
  gtG.rotation.y = 0.3;
  scene.add(gtG);
  box(scene, 0.4, 0.03, 0.2, M.walnut(), -0.45, 0.795, -0.85);
  // Ada
  const ada = makePerson({ outfit: "victorian", top: 0x4a2a5a, bottom: 0x38203f, under: 0xf1e6cf, accent: 0xe0d0b0, hair: 0x21130d, hairStyle: "bun", skin: 0xe0b896, female: true, build: "petite", accessories: ["collar", "necklace", "brooch", "earrings"] });
  ada.group.position.set(0, 0.0, -1.6);
  ada.group.scale.setScalar(0.96);
  scene.add(ada.group);
  const chair = new THREE.Group();
  chair.position.set(0, 0, -1.6);
  box(chair, 0.5, 0.05, 0.45, mat(0x5a1f2a, { roughness: 0.9 }), 0, 0.5, 0);
  box(chair, 0.5, 0.8, 0.06, mat(0x5a1f2a, { roughness: 0.9 }), 0, 0.9, -0.22);
  scene.add(chair);
  // the "vision": symbols that lift off the page (music, letters, pictures)
  const glyphs = ["♪", "♫", "A", "π", "Σ", "♩", "Ω", "✎"];
  const gsp = glyphs.map((g, i) => {
    const m = labelPlane(g, 0.14, 0.14, { bg: "#00000000", fg: "#ffe2a0", px: 100, emissive: true });
    (m.material as THREE.MeshBasicMaterial).transparent = true;
    (m.material as THREE.MeshBasicMaterial).blending = THREE.AdditiveBlending;
    (m.material as THREE.MeshBasicMaterial).depthWrite = false;
    scene.add(m);
    return { m, i };
  });
  const tVision = T("She understood that if a machine");
  const dust = makeDust(120, new THREE.Vector3(6, 2.6, 5), new THREE.Vector3(0, 1.5, -1), 0.012, 0xfff0cc, 0.4, 0.02, 31);
  scene.add(dust.points);
  point(scene, [0, 1.6, -0.4], 0xffd8a0, 6, 5, 2);
  shadowAll(scene);
  const tg = new THREE.Vector3();
  return {
    scene,
    update(t, cam) {
      dust.update(t);
      candles.forEach((c, i) => c.flick(t, i * 2.7));
      fireL.intensity = 14 * flicker(t, 3);
      fire.scale.setScalar(0.9 + 0.1 * Math.sin(t * 9));
      gt.setAngle(t * 0.8);
      ada.idle(t);
      tg.set(0.12 + 0.05 * Math.sin(t * 1.3), 0.84, -0.5 + 0.03 * Math.cos(t * 2));
      reachArm(ada, "R", tg);
      tg.set(0.0, 0.86, -0.6);
      reachArm(ada, "L", tg);
      const a = sstep(tVision, tVision + 2.5, t) * (1 - sstep(tVision + 10, tVision + 13, t));
      gsp.forEach(({ m, i }) => {
        const u = (((t - tVision) * 0.16 + i / gsp.length) % 1 + 1) % 1;
        m.position.set(0.05 + Math.sin(i * 2.3 + t * 0.6) * 0.32, 0.9 + u * 0.9, -0.55 + Math.cos(i * 1.7 + t * 0.5) * 0.12);
        m.lookAt(cam.position);
        (m.material as THREE.MeshBasicMaterial).opacity = a * Math.sin(u * Math.PI) * 0.95;
        m.visible = a > 0.01;
      });
    },
  };
}
void texStone;
