import * as THREE from "three";
import { World, ENV, makeDust, makeShaft, glowSprite } from "./world";
import { texWood, texPlaster, texStone, drawTex, texGround } from "./tex";
import { M, shadowAll, makeVacuumTube } from "./assets";
import { makePerson, reachArm } from "./chars";
import { box, cyl, ball, point, labelPlane, makeDesk, makeWindow, makeRoom, makeCard, makeCardChain, instanced, mx, cable, Screen, makeChair, flicker, emis } from "./kit";
import { POI } from "./rig";
import { mat, sstep, rng, clamp } from "./util";
import { T } from "./timeline";

/* ============================ CENSUS OFFICE 1890 ============================ */
export const POI_CENSUS: Record<string, POI> = {
  office: { c: [0, 1.6, -3], r: 13, az: 0.35, hgt: 3.5, fov: 40 },
  officeLow: { c: [0, 1.0, -3], r: 9, az: -0.4, hgt: 0.2, fov: 36 },
  tab: { c: [0.4, 1.2, -6.0], r: 3.6, az: 0.25, hgt: 0.7, fov: 34 },
  dials: { c: [-0.55, 1.2, -5.75], r: 1.5, az: 0.0, hgt: 0.15, fov: 30 },
  press: { c: [1.6, 1.12, -5.8], r: 1.3, az: 0.3, hgt: 0.5, fov: 28 },
  pins: { c: [1.55, 1.0, -5.78], r: 0.5, az: 0.12, hgt: 0.25, fov: 26 },
  clerk: { c: [1.2, 1.4, -6.5], r: 2.4, az: 0.5, hgt: 0.2, fov: 34 },
  punch: { c: [-4.4, 1.0, -5.4], r: 1.6, az: 0.4, hgt: 0.5, fov: 30 },
  files: { c: [0, 2.4, -8.7], r: 6, az: 0.0, hgt: 0.5, fov: 36 },
  map: { c: [-4.5, 2.7, -8.8], r: 4, az: 0.2, hgt: 0, fov: 32 },
  desks: { c: [-3.5, 1.1, 1.5], r: 4.5, az: 0.6, hgt: 0.6, fov: 34 },
};
export function buildCensus(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x15120f);
  scene.environment = ENV.warm!;
  scene.environmentIntensity = 0.4;
  scene.fog = new THREE.Fog(0x211a14, 14, 44);
  const room = makeRoom(20, 18, 5.6, mat(0xffffff, { map: texPlaster(0xbcae8c, 3, [4, 1]), roughness: 0.95 }), mat(0xffffff, { map: texWood(0x6a4a2c, 3, [10, 8], 18), roughness: 0.55 }), mat(0x8a7a60, { roughness: 1 }));
  room.position.set(0, 0, -2);
  scene.add(room);
  scene.add(new THREE.HemisphereLight(0xffe8c8, 0x3a2a1c, 0.55));
  for (let i = 0; i < 4; i++) {
    const w = makeWindow(1.3, 2.6, 0xe6f0ff, M.walnut(), 1.5);
    w.position.set(-9.93, 2.5, -8 + i * 4.2); w.rotation.y = Math.PI / 2; scene.add(w);
    const sh = makeShaft(9, 0.9, 2.6, 0xffe4b0, 0.17); sh.position.set(-9.5, 4.0, -8 + i * 4.2); sh.rotation.set(0, 0, -0.9); scene.add(sh);
  }
  const sunL = new THREE.DirectionalLight(0xffe4b4, 2.1);
  sunL.position.set(-14, 9, -3); sunL.target.position.set(0, 0, -3); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048);
  Object.assign(sunL.shadow.camera, { left: -12, right: 12, top: 10, bottom: -10, near: 1, far: 40 }); sunL.shadow.bias = -0.0005;
  scene.add(sunL, sunL.target);
  [[-4, 4.4, 0], [4, 4.4, 0], [0, 4.4, -6], [-5, 4.4, -6], [5, 4.4, -6]].forEach(([x, y, z]) => { point(scene, [x, y, z], 0xffd49a, 26, 12, 2); box(scene, 0.4, 0.2, 0.4, M.brassClean(), x, y + 0.3, z); });
  // clerks' desks
  const clerks: ReturnType<typeof makePerson>[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const d = makeDesk(1.3, 0.7, 0.78, M.oak());
    d.position.set(-6 + c * 2.7, 0, 3 - r * 2.4); scene.add(d);
    for (let k = 0; k < 6; k++) { const cd = makeCard(k + c + r, 0.14, 0.064); cd.rotation.set(-Math.PI / 2, 0, 0.1 * k); cd.position.set(-6 + c * 2.7 + 0.3 - k * 0.012, 0.8 + k * 0.003, 3 - r * 2.4); scene.add(cd); }
    const p = makePerson({ outfit: "formal", top: [0x5a5048, 0x3a3a44, 0x6a5a44, 0x4a4a3a][(r + c) % 4], bottom: [0x2c2c30, 0x39322b, 0x242a33][(r + c) % 3], under: 0xe9e0ca, accent: [0x5b2330, 0x24384f, 0x3d3325][(r * 2 + c) % 3], hair: [0x2a2018, 0x4a3a2a, 0x9a9186][(r * 3 + c) % 3], hairStyle: (["sidePart", "short", "receding", "sidePart"] as const)[(r + c) % 4], facialHair: (r + c) % 3 === 0 ? "shortBeard" : (r + c) % 5 === 0 ? "moustache" : "none", skin: [0xc08a64, 0xd8a67c, 0xb27a54][(r + c) % 3], build: (["average", "slim", "broad"] as const)[(r + c) % 3], accessories: (r + c) % 4 === 0 ? ["tie", "waistcoat", "glasses"] : ["tie", "waistcoat", "buttons"] });
    p.group.position.set(-6 + c * 2.7, 0, 3 - r * 2.4 - 0.75); scene.add(p.group); clerks.push(p);
    const chr = makeChair(0x5a3a22); chr.position.set(-6 + c * 2.7, 0, 3 - r * 2.4 - 0.7); scene.add(chr);
  }
  // filing wall + map
  const fileM: THREE.Matrix4[] = [];
  const rf = rng(5);
  for (let r = 0; r < 9; r++) for (let c = 0; c < 38; c++) fileM.push(mx(-9 + c * 0.47, 0.3 + r * 0.45, -10.8, 1, 1, 1));
  const fcols = fileM.map(() => new THREE.Color().setHSL(0.08 + rf() * 0.04, 0.35, 0.28 + rf() * 0.2));
  const files = instanced(new THREE.BoxGeometry(0.42, 0.38, 0.5), mat(0xffffff, { roughness: 0.8 }), fileM, fcols);
  files.castShadow = true; scene.add(files);
  const usTex = drawTex(1024, 640, (c, w, h) => {
    c.fillStyle = "#d9c9a0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#5a3a1a"; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = "#b9a478"; c.strokeStyle = "#3a2a14"; c.lineWidth = 3; c.beginPath();
    [[130, 170], [300, 150], [520, 160], [700, 150], [820, 120], [900, 170], [880, 250], [840, 330], [790, 410], [820, 480], [760, 520], [650, 440], [560, 450], [480, 520], [380, 480], [280, 470], [200, 420], [150, 340], [120, 250]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#3a2410"; c.font = "bold 46px Georgia"; c.textAlign = "center"; c.fillText("ELEVENTH CENSUS · 1890", w / 2, 70); c.font = "28px Georgia"; c.fillText("62,979,766 persons to be counted", w / 2, 600);
  });
  const map = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.25), new THREE.MeshStandardMaterial({ map: usTex, roughness: 0.9 }));
  map.position.set(-4.5, 2.8, -10.97); scene.add(map);
  // ---- tabulator ----
  const tab = new THREE.Group(); tab.position.set(0, 0, -6); scene.add(tab);
  box(tab, 1.9, 1.0, 0.7, M.walnut(), -0.3, 0.5, 0);
  box(tab, 1.94, 0.05, 0.74, M.brassClean(), -0.3, 1.02, 0);
  const faceTex = drawTex(128, 128, (c) => {
    c.fillStyle = "#efe6cc"; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = "#1a1208"; c.lineWidth = 3; c.stroke();
    for (let i = 0; i < 100; i += 1) { const a = (i / 100) * Math.PI * 2 - Math.PI / 2; c.lineWidth = i % 10 ? 1 : 3; c.beginPath(); c.moveTo(64 + Math.cos(a) * (i % 10 ? 52 : 46), 64 + Math.sin(a) * (i % 10 ? 52 : 46)); c.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); c.stroke(); }
    c.fillStyle = "#1a1208"; c.font = "bold 14px Georgia"; c.textAlign = "center"; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2; c.fillText(String(i * 10), 64 + Math.cos(a) * 36, 69 + Math.sin(a) * 36); }
  });
  const faceM = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.4 });
  const needleGeo = new THREE.BoxGeometry(0.004, 0.0015, 0.035);
  const needles: THREE.Mesh[] = [];
  const dialsG = new THREE.Group(); dialsG.position.set(-0.3, 1.38, -0.05); dialsG.rotation.x = -0.35; tab.add(dialsG);
  box(dialsG, 1.8, 0.7, 0.04, M.brassClean(), 0, 0, -0.03);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) {
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.075, 28), faceM);
    f.position.set(-0.8 + c * 0.178, 0.27 - r * 0.18, 0); dialsG.add(f);
    const n = new THREE.Mesh(needleGeo, mat(0x111111)); n.position.set(f.position.x, f.position.y, 0.004); n.geometry = needleGeo.clone().translate(0, 0, -0.016); dialsG.add(n); needles.push(n);
    const bz = new THREE.Mesh(new THREE.TorusGeometry(0.077, 0.006, 8, 28), M.brassClean()); bz.position.copy(f.position); dialsG.add(bz);
  }
  const plq = labelPlane("HOLLERITH ELECTRIC TABULATING SYSTEM", 1.5, 0.12, { bg: "#c9a24a", px: 32 }); plq.position.set(-0.3, 0.75, 0.355); tab.add(plq);
  // card press
  const press = new THREE.Group(); press.position.set(1.62, 0, 0.0); tab.add(press);
  box(press, 0.7, 0.9, 0.7, M.iron(), 0, 0.45, 0);
  box(press, 0.55, 0.04, 0.4, M.brassClean(), 0, 0.92, 0);
  const NPX = 14, NPY = 8;
  const bedCard = makeCard(2, 0.36, 0.17); bedCard.rotation.x = -Math.PI / 2; bedCard.position.set(0, 0.945, 0); press.add(bedCard);
  const cupGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.012, 12);
  const cups = instanced(cupGeo, mat(0x9fa6b0, { metalness: 1, roughness: 0.15 }), Array.from({ length: NPX * NPY }, (_, i) => mx(-0.165 + (i % NPX) * 0.0254, 0.936, -0.07 + Math.floor(i / NPX) * 0.02)));
  press.add(cups);
  const head = new THREE.Group(); head.position.set(0, 1.12, 0); press.add(head);
  box(head, 0.56, 0.05, 0.4, M.iron(), 0, 0.09, 0);
  const pinGeo = new THREE.CylinderGeometry(0.0022, 0.0022, 0.12, 6);
  const pins = instanced(pinGeo, M.steel(), Array.from({ length: NPX * NPY }, (_, i) => mx(-0.165 + (i % NPX) * 0.0254, 0, -0.07 + Math.floor(i / NPX) * 0.02)));
  head.add(pins);
  const lever = new THREE.Group(); lever.position.set(0.32, 1.1, 0); press.add(lever);
  box(lever, 0.04, 0.04, 0.9, M.iron(), 0, 0, 0);
  const bar = box(lever, 0.04, 0.04, 0.6, M.iron(), 0, 0.0, 0); bar.rotation.y = Math.PI / 2; bar.position.set(0.3, 0, 0.5);
  ball(lever, 0.04, mat(0x2a1a0e), 0.6, 0, 0.5);
  const spark = glowSprite(0xaaddff, 0.12, 0); spark.position.set(0, 0.95, 0); press.add(spark);
  // pantograph punch station
  const pd = makeDesk(1.4, 0.75, 0.8, M.oak()); pd.position.set(-4.4, 0, -5.5); scene.add(pd);
  box(scene, 0.5, 0.18, 0.4, M.iron(), -4.3, 0.89, -5.5);
  const arm1 = box(scene, 0.7, 0.03, 0.04, M.brassClean(), -4.55, 1.08, -5.5);
  const arm2 = box(scene, 0.04, 0.03, 0.5, M.brassClean(), -4.9, 1.08, -5.3);
  void arm1; void arm2;
  const punchP = makePerson({ outfit: "industrial", top: 0xe4dbc7, bottom: 0x39332d, under: 0xe4dbc7, accent: 0x6b4a3a, hair: 0x2a1c10, hairStyle: "bun", skin: 0xc08a64, female: true, apron: 0x8a8a7a, accessories: ["collar", "brooch"] });
  punchP.group.position.set(-4.4, 0, -6.4); scene.add(punchP.group);
  // sorted-card trays and tally sheets waiting beside the tabulator
  for (let i = 0; i < 3; i++) { const tx = 1.15 + i * 0.55; box(scene, 0.44, 0.05, 0.3, M.walnut(), tx, 0.78, -5.15); for (let k = 0; k < 5; k++) { const c = makeCard(k + i, 0.36, 0.17); c.rotation.x = -Math.PI / 2; c.position.set(tx, 0.815 + k * 0.004, -5.15); scene.add(c); } }
  const tally = labelPlane(["TALLY · DISTRICT 12", "males 1,204 · females 1,187", "farms 312 · dwellings 298"], 0.4, 0.3, { px: 30 }); tally.rotation.set(-Math.PI / 2 + 0.15, 0, 0.4); tally.position.set(-4.0, 0.82, -5.2); scene.add(tally);
  const clerk = makePerson({ outfit: "formal", top: 0x2f3742, bottom: 0x20242c, under: 0xeee5cf, accent: 0x6e2432, hair: 0x1a1410, hairStyle: "sidePart", skin: 0xb27a54, facialHair: "shortBeard", hat: "bowler", accessories: ["bowtie", "waistcoat", "glasses", "pocketSquare"] });
  clerk.group.position.set(2.2, 0, -6.9); clerk.group.rotation.y = -0.2; scene.add(clerk.group);
  const dust = makeDust(300, new THREE.Vector3(18, 5, 18), new THREE.Vector3(0, 2.6, -3), 0.018, 0xfff0cc, 0.5, 0.03, 19); scene.add(dust.points);
  shadowAll(scene);
  const tg = new THREE.Vector3();
  const counts = new Array(40).fill(0);
  let lastK = -1;
  return {
    scene,
    update(t) {
      dust.update(t);
      const per = 1.7, u = (t / per) % 1, k = Math.floor(t / per);
      const down = sstep(0.1, 0.4, u) * (1 - sstep(0.55, 0.85, u));
      lever.rotation.x = -0.6 * down; // lever swings
      head.position.y = 1.12 - 0.17 * down;
      const r = rng(k * 7 + 3);
      const holes = Array.from({ length: NPX * NPY }, () => (r() > 0.82 ? 1 : 0));
      const pm = new THREE.Matrix4();
      for (let i = 0; i < NPX * NPY; i++) {
        pm.copy(mx(-0.165 + (i % NPX) * 0.0254, holes[i] ? -0.025 * down : 0.03 * down, -0.07 + Math.floor(i / NPX) * 0.02));
        pins.setMatrixAt(i, pm);
      }
      pins.instanceMatrix.needsUpdate = true;
      if (k !== lastK && u > 0.4) { lastK = k; for (let c = 0; c < 40; c++) if (r() > 0.55) counts[c]++; }
      spark.material.opacity = down > 0.9 ? 0.9 * (0.5 + 0.5 * Math.sin(t * 90)) : 0;
      needles.forEach((n, i) => (n.rotation.y = -(counts[i] % 100) * 0.0628 + (i % 3) * 0.0));
      clerks.forEach((c, i) => { c.idle(t + i); tg.set(-6 + (i % 4) * 2.7 + 0.1, 0.84, 3 - Math.floor(i / 4) * 2.4 + 0.05 * Math.sin(t * 2 + i)); reachArm(c, "R", tg); });
      punchP.idle(t); tg.set(-4.4 + 0.15 * Math.sin(t * 1.6), 0.95, -5.5 + 0.1 * Math.cos(t * 1.6)); reachArm(punchP, "R", tg);
      clerk.idle(t); tg.set(2.45, 1.35 - 0.3 * down, -6 + 0.55); reachArm(clerk, "R", tg);
    },
  };
}

/* ============================ TURING'S TAPE MACHINE ============================ */
export const POI_TURING: Record<string, POI> = {
  wide: { c: [0, 1.0, -3], r: 9, az: 0.5, hgt: 2.2, fov: 40 },
  head: { c: [0, 0.95, 0], r: 1.3, az: 0.5, hgt: 0.3, fov: 30 },
  headMacro: { c: [0, 0.92, 0], r: 0.6, az: 0.2, hgt: 0.3, fov: 28 },
  tape: { c: [0, 0.82, -2.5], r: 2.4, az: 0.7, hgt: 0.6, fov: 34 },
  tapeFar: { c: [0, 0.8, -10], r: 10, az: 0.15, hgt: 1.2, fov: 38 },
  board: { c: [0, 2.0, -5.9], r: 5.5, az: 0.0, hgt: 0.2, fov: 36 },
  table: { c: [1.6, 1.5, -0.6], r: 1.8, az: -0.3, hgt: 0.1, fov: 32 },
};
export function buildTuring(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07090e);
  scene.environment = ENV.dark!;
  scene.environmentIntensity = 0.5;
  scene.fog = new THREE.Fog(0x07090e, 6, 40);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 80), new THREE.MeshStandardMaterial({ color: 0x10141c, roughness: 0.2, metalness: 0.7 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = -20; floor.receiveShadow = true; scene.add(floor);
  const grid = new THREE.GridHelper(80, 160, 0x24406a, 0x142238); grid.position.set(0, 0.005, -20); scene.add(grid);
  // blackboard
  const bt = drawTex(1024, 512, (c, w, h) => {
    c.fillStyle = "#14201c"; c.fillRect(0, 0, w, h); c.strokeStyle = "#cfd8cf"; c.fillStyle = "#cfd8cf"; c.lineWidth = 2; c.font = "italic 30px Georgia";
    const lines = ["Entscheidungsproblem", "M = ( Q, Γ, b, Σ, δ, q₀, F )", "δ : Q × Γ → Q × Γ × { L, R }", "a number is computable if a machine can print it", "∀x ∃y  ¬ halts(x, x)", "Hilbert · Gödel · Church · Turing  1936"];
    lines.forEach((l, i) => c.fillText(l, 40, 70 + i * 62));
    c.beginPath(); c.arc(820, 380, 70, 0, 7); c.stroke(); c.beginPath(); c.moveTo(750, 380); c.lineTo(890, 380); c.stroke();
  });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.9 }));
  board.position.set(0, 2.2, -7); scene.add(board);
  box(scene, 8.3, 0.12, 0.2, M.walnut(), 0, 0.1, -6.95);
  // tape
  const tapeTex = drawTex(2048, 128, (c, w, h) => {
    c.fillStyle = "#e9dfbe"; c.fillRect(0, 0, w, h); c.strokeStyle = "#6a5a3a"; c.fillStyle = "#1b140a"; c.font = "bold 80px Georgia"; c.textAlign = "center"; c.textBaseline = "middle";
    const cells = 16, cw = w / cells, pat = "0110100011010010";
    for (let i = 0; i < cells; i++) { c.lineWidth = 4; c.strokeRect(i * cw + 2, 4, cw - 4, h - 8); if (pat[i] !== "_") c.fillText(pat[i], i * cw + cw / 2, h / 2 + 4); }
  });
  tapeTex.wrapS = tapeTex.wrapT = THREE.RepeatWrapping;
  tapeTex.repeat.set(1, 1);
  const L = 60;
  const tapeMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.42, L, 1, 1), new THREE.MeshStandardMaterial({ map: tapeTex, emissiveMap: tapeTex, emissive: 0x8a7648, emissiveIntensity: 0.32, roughness: 0.9, side: THREE.DoubleSide }));
  tapeMesh.rotation.x = -Math.PI / 2; tapeMesh.position.set(0, 0.8, -L / 2 + 3); tapeMesh.castShadow = true;
  // repeat so each cell is ~0.15 long: 1 texture = 16 cells = 2.4 m
  tapeTex.repeat.set(1, L / 2.4);
  scene.add(tapeMesh);
  const tapeTex2 = tapeTex;
  // supports for the tape: a thin brass rail
  for (let z = 2; z > -50; z -= 3) { box(scene, 0.03, 0.78, 0.03, M.iron(), -0.12, 0.39, z); box(scene, 0.03, 0.78, 0.03, M.iron(), 0.12, 0.39, z); box(scene, 0.27, 0.01, 0.04, M.brassClean(), 0, 0.775, z); }
  // read/write head
  const head = new THREE.Group(); scene.add(head); head.position.set(0, 0.8, 0);
  box(head, 0.4, 0.28, 0.34, M.brassClean(), 0, 0.2, 0);
  box(head, 0.12, 0.2, 0.012, mat(0x050505, { roughness: 0.2 }), 0, 0.22, 0.176);
  box(head, 0.2, 0.08, 0.34, M.iron(), 0, 0.02, 0);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 20), emis(0x66ccff, 1.2)); lens.position.set(0, 0.06, 0); head.add(lens);
  const readLight = point(scene, [0, 1.0, 0.1], 0x66ccff, 0.5, 3, 2);
  const stateDial = new THREE.Mesh(new THREE.CircleGeometry(0.1, 32), new THREE.MeshStandardMaterial({ map: drawTex(256, 256, (c) => { c.fillStyle = "#f0e6c8"; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.fillStyle = "#1a1208"; c.font = "bold 34px Georgia"; c.textAlign = "center"; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; c.fillText("q" + i, 128 + Math.cos(a) * 90, 140 + Math.sin(a) * 90); } }), roughness: 0.5 }));
  stateDial.position.set(0, 0.2, 0.18); head.add(stateDial);
  const needle = box(head, 0.004, 0.08, 0.004, mat(0xaa1111), 0, 0.24, 0.185); needle.geometry.translate(0, 0.04, 0);
  needle.position.y = 0.2;
  // ghost transition table
  const table = new THREE.Group(); table.position.set(1.7, 1.5, -0.7); table.rotation.y = -0.4; scene.add(table);
  const tt = labelPlane(["state  read  write  move  next", "q0     0     1     R     q1", "q1     1     0     R     q0", "q1     blank 1     L     q2", "q2     ·     ·     ·    HALT"], 1.5, 0.8, { bg: "#0b1c2c", fg: "#9fd6ff", px: 32, border: "#2a6aa8", emissive: true, font: "600 30px monospace" });
  table.add(tt);
  // desk props: lamp, papers
  for (let i = 0; i < 2; i++) cyl(scene, 0.008, 0.008, 0.09, mat(0xf0f0e8, { roughness: 0.8 }), -0.6 + i * 0.15, 0.19, -6.9, 8, "x");
  box(scene, 0.16, 0.03, 0.05, mat(0x4a2c14, { roughness: 0.8 }), 0.7, 0.18, -6.9);
  for (let i = 0; i < 4; i++) { const pp = labelPlane(["δ(q3, 1) = (q5, 0, R)", "tape: …0110▮101…", "halts? — undecidable", "machine table, p.4"][i], 0.3, 0.2, { px: 26 }); pp.rotation.set(-Math.PI / 2, 0, i * 0.7); pp.position.set(1.3 + (i % 2) * 0.4, 0.012 + i * 0.001, 0.9 - Math.floor(i / 2) * 0.35); scene.add(pp); }
  const lampG = new THREE.Group(); lampG.position.set(-1.2, 0, -0.6); scene.add(lampG);
  cyl(lampG, 0.18, 0.2, 0.05, M.iron(), 0, 0.025, 0); cyl(lampG, 0.015, 0.015, 0.9, M.brassClean(), 0, 0.5, 0, 10);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.22, 24, 1, true), mat(0x1a4a2a, { side: THREE.DoubleSide, roughness: 0.4, metalness: 0.2 })); shade.position.y = 1.0; lampG.add(shade);
  const lampL = new THREE.SpotLight(0xffe0b0, 110, 10, 0.8, 0.6, 2); lampL.position.set(-1.2, 1.1, -0.6); lampL.target.position.set(0, 0.8, 0); lampL.castShadow = true; scene.add(lampL, lampL.target);
  const hemi = new THREE.HemisphereLight(0x8ab0e0, 0x1a140c, 1.35); scene.add(hemi);
  const fill = new THREE.DirectionalLight(0xbdd4ff, 1.6); fill.position.set(4, 6, 5); fill.target.position.set(0, 0.8, -2); scene.add(fill, fill.target);
  const tapeGlow = new THREE.PointLight(0xffd9a0, 14, 9, 2); tapeGlow.position.set(0, 2.2, -1.5); scene.add(tapeGlow);
  const dust = makeDust(160, new THREE.Vector3(10, 4, 14), new THREE.Vector3(0, 1.8, -3), 0.014, 0xcfe4ff, 0.45, 0.02, 41); scene.add(dust.points);
  shadowAll(scene);
  return {
    scene,
    update(t) {
      dust.update(t);
      const step = 0.9, k = Math.floor(t / step), f = (t / step) - k;
      tapeTex2.offset.y = ((k + sstep(0.15, 0.7, f)) * 0.15) / 2.4;
      needle.rotation.z = -((k % 6) + sstep(0.2, 0.5, f)) * (Math.PI / 3);
      (lens.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.8 + 0.8 * Math.sin(f * Math.PI);
      readLight.intensity = 0.3 + 0.4 * Math.sin(f * Math.PI);
    },
  };
}

/* ============================ EARLY COMPUTER LABS ============================ */
export const LAB = { z3: -14, col: 2, eniac: 26, baby: 62 };
export const POI_LABS: Record<string, POI> = {
  // Z3 (Berlin 1941)
  z3: { c: [LAB.z3, 1.2, -1], r: 6.5, az: 0.4, hgt: 1.2, fov: 36 },
  z3Relays: { c: [LAB.z3 - 0.8, 1.35, -1.6], r: 1.8, az: 0.15, hgt: 0.1, fov: 30 },
  z3Console: { c: [LAB.z3 + 1.2, 1.0, -0.2], r: 1.7, az: -0.1, hgt: 0.4, fov: 30 },
  z3Zuse: { c: [LAB.z3 + 0.6, 1.4, 0.4], r: 2.8, az: 0.4, hgt: 0.2, fov: 34 },
  // Colossus
  col: { c: [LAB.col, 1.5, -1.5], r: 7.5, az: 0.35, hgt: 1.4, fov: 38 },
  colValves: { c: [LAB.col - 1.2, 1.5, -2.2], r: 3.0, az: 0.1, hgt: 0.0, fov: 32 },
  colTape: { c: [LAB.col + 1.8, 1.45, -1.0], r: 3.0, az: -0.35, hgt: 0.2, fov: 32 },
  colReader: { c: [LAB.col + 1.8, 1.0, -1.3], r: 0.9, az: 0.2, hgt: 0.3, fov: 28 },
  colWren: { c: [LAB.col + 0.2, 1.3, 0.8], r: 2.6, az: 0.3, hgt: 0.2, fov: 34 },
  // ENIAC
  eniacWide: { c: [LAB.eniac, 3, -3], r: 11.5, az: 0.15, hgt: 3.2, fov: 44 },
  eniacHall: { c: [LAB.eniac, 1.7, -2], r: 11, az: 0.7, hgt: 1.8, fov: 40 },
  eniacLow: { c: [LAB.eniac - 4, 1.3, -6.5], r: 7, az: 0.1, hgt: -0.2, fov: 36 },
  eniacPanel: { c: [LAB.eniac - 2.4, 1.5, -6.45], r: 2.6, az: 0.0, hgt: 0.2, fov: 30 },
  eniacSwitch: { c: [LAB.eniac + 6.0, 1.2, -6.45], r: 2.0, az: 0.0, hgt: 0.2, fov: 30 },
  eniacTubes: { c: [LAB.eniac - 1, 1.6, 10.5], r: 6, az: Math.PI / 2, hgt: 0.1, fov: 38 },
  eniacTubeMacro: { c: [LAB.eniac + 1.2, 1.4, 10.0], r: 1.2, az: 0.1, hgt: 0.1, fov: 28 },
  eniacCables: { c: [LAB.eniac + 1, 1.0, -3], r: 4.2, az: 0.5, hgt: 1.0, fov: 34 },
  eniacWomen: { c: [LAB.eniac + 3.6, 1.35, -5.4], r: 4.6, az: 0.25, hgt: 0.2, fov: 34 },
  eniacScale: { c: [LAB.eniac + 4, 1.5, -5.6], r: 6.5, az: 0.2, hgt: -0.3, fov: 38 },
  eniacTop: { c: [LAB.eniac, 0.5, -2], r: 13, az: 0.2, hgt: 0.8, fov: 40 },
  // Manchester Baby, EDSAC
  baby: { c: [LAB.baby, 1.5, -1], r: 6.5, az: 0.35, hgt: 0.8, fov: 36 },
  babyCRT: { c: [LAB.baby - 0.6, 1.55, -1.3], r: 1.1, az: 0.0, hgt: 0.1, fov: 28 },
  memory: { c: [LAB.baby + 1.9, 2.0, -1.0], r: 2.2, az: -0.2, hgt: 0.0, fov: 32 },
  edsac: { c: [LAB.baby + 7, 1.3, -1.2], r: 6.5, az: -0.1, hgt: 1.0, fov: 36 },
  edsacTubes: { c: [LAB.baby + 7, 1.2, -2.2], r: 2.2, az: 0.1, hgt: 0.2, fov: 30 },
};

export function buildLabs(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090b0e);
  scene.environment = ENV.dark!;
  scene.environmentIntensity = 0.45;
  scene.fog = new THREE.Fog(0x0a0c10, 12, 90);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(220, 90), new THREE.MeshStandardMaterial({ map: texGround(0x4a4a48, 8, [60, 24], true), roughness: 0.55, metalness: 0.15 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.position.set(25, 0, 0); scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(220, 90), mat(0x16181c, { roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(25, 5.6, 0); scene.add(ceil);
  for (let x = -20; x < 100; x += 6) for (const z of [-6, 2, 10]) { const lp = box(scene, 0.9, 0.06, 0.25, mat(0xffffff, { emissive: 0xfff2d8, emissiveIntensity: 1.6 }), x, 5.55, z, false); void lp; }
  scene.add(new THREE.HemisphereLight(0x8aa0c0, 0x201810, 0.95));
  const dust = makeDust(400, new THREE.Vector3(40, 5, 24), new THREE.Vector3(0, 2.8, 0), 0.02, 0xfff0cc, 0.45, 0.03, 23); scene.add(dust.points);
  dust.points.frustumCulled = false;
  const pools: THREE.Object3D[] = [];
  const spot = (x: number, z: number, color = 0xffe0b0, inten = 400) => { const s = new THREE.SpotLight(color, inten, 40, 0.8, 0.7, 2); s.position.set(x, 5.4, z + 3); s.target.position.set(x, 1, z); s.castShadow = false; scene.add(s, s.target); pools.push(s); return s; };

  /* ---- Z3: relay racks ---- */
  const z3 = new THREE.Group(); z3.position.set(LAB.z3, 0, -1.6); scene.add(z3);
  const relayMats: THREE.Matrix4[] = [];
  const relayBodies: THREE.Matrix4[] = [];
  for (let cab = 0; cab < 3; cab++) {
    const cx = -1.6 + cab * 1.0;
    box(z3, 0.9, 2.3, 0.5, mat(0x3a4048, { metalness: 0.6, roughness: 0.5 }), cx, 1.15, 0);
    for (let r = 0; r < 18; r++) for (let c = 0; c < 4; c++) {
      relayBodies.push(mx(cx - 0.3 + c * 0.2, 0.22 + r * 0.115, 0.27));
      relayMats.push(mx(cx - 0.3 + c * 0.2, 0.22 + r * 0.115, 0.3));
    }
  }
  const relayGeo = new THREE.BoxGeometry(0.15, 0.085, 0.08);
  const relays = instanced(relayGeo, mat(0x1f2328, { roughness: 0.4, metalness: 0.4 }), relayBodies);
  z3.add(relays);
  const armGeo = new THREE.BoxGeometry(0.12, 0.012, 0.03);
  const arms = instanced(armGeo, M.brassClean(), relayMats);
  z3.add(arms);
  const wireM = mat(0xb03020, { roughness: 0.6 });
  for (let i = 0; i < 22; i++) cable([[-1.9 + (i % 3) * 1.0, 0.3 + (i * 0.09) % 2, 0.34], [-1.7 + (i % 3) * 1.0 + 0.4, 0.5 + (i * 0.13) % 2, 0.5], [-1.3 + (i * 0.2) % 2.4, 0.4 + (i * 0.17) % 2, 0.36]], 0.004, wireM, z3, 12);
  const zc = new THREE.Group(); zc.position.set(LAB.z3 + 1.2, 0, -0.5); scene.add(zc);
  box(zc, 1.2, 0.8, 0.6, M.walnut(), 0, 0.4, 0);
  box(zc, 1.2, 0.04, 0.62, M.iron(), 0, 0.82, 0);
  const keyG = new THREE.CylinderGeometry(0.02, 0.02, 0.02, 14);
  const zkeys = instanced(keyG, mat(0xe8e0c6, { roughness: 0.5 }), Array.from({ length: 30 }, (_, i) => mx(-0.28 + (i % 10) * 0.055, 0.86, 0.08 + Math.floor(i / 10) * 0.055)));
  zc.add(zkeys);
  const zlamps: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), new THREE.MeshStandardMaterial({ color: 0x221100, emissive: 0xffa030, emissiveIntensity: 0 })); l.position.set(-0.3 + i * 0.075, 0.9, -0.15); zc.add(l); zlamps.push(l); }
  box(zc, 0.9, 0.45, 0.04, M.iron(), 0, 1.05, -0.28).rotation.x = -0.2;
  const film = makeCardChain(14, new THREE.CatmullRomCurve3([[-0.3, 1.05, -0.2], [0, 1.3, -0.2], [0.3, 1.05, -0.2], [0, 0.95, -0.2]].map((p) => new THREE.Vector3(p[0] + LAB.z3 + 1.2, p[1], p[2])), true), 0.18);
  scene.add(film.group);
  const zuse = makePerson({ outfit: "formal", top: 0x514a41, bottom: 0x2f2b26, under: 0xe9e0ca, accent: 0x50352b, hair: 0x3a2a1a, hairStyle: "sidePart", skin: 0xc79a78, build: "slim", accessories: ["tie", "buttons"] });
  zuse.group.position.set(LAB.z3 + 0.4, 0, 0.6); zuse.group.rotation.y = -0.4; scene.add(zuse.group);
  spot(LAB.z3, -1.5, 0xcfe0ff, 360);
  [[LAB.z3 - 3.4, -2.4], [LAB.z3 + 3.4, -2.4]].forEach(([x, z]) => box(scene, 1.4, 2.0, 0.5, M.walnut(), x, 1.0, z));
  /* ---- Colossus ---- */
  const col = new THREE.Group(); col.position.set(LAB.col, 0, -2.2); scene.add(col);
  const valveGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.075, 10);
  const valveCap = new THREE.SphereGeometry(0.018, 10, 6);
  const vMats: THREE.Matrix4[] = [], vCaps: THREE.Matrix4[] = [];
  for (const rx of [-2.7, -1.5, -0.3]) {
    box(col, 1.0, 2.5, 0.7, mat(0x27303a, { metalness: 0.7, roughness: 0.45 }), rx, 1.25, 0);
    for (let r = 0; r < 14; r++) for (let c = 0; c < 9; c++) { vMats.push(mx(rx - 0.4 + c * 0.1, 0.25 + r * 0.16, 0.38)); vCaps.push(mx(rx - 0.4 + c * 0.1, 0.29 + r * 0.16, 0.38)); }
  }
  const valves = instanced(valveGeo, new THREE.MeshStandardMaterial({ color: 0x223, emissive: 0xff8a30, emissiveIntensity: 1.8, transparent: true, opacity: 0.9, roughness: 0.2 }), vMats);
  col.add(valves);
  const vc = instanced(valveCap, new THREE.MeshStandardMaterial({ color: 0x223, emissive: 0xff7a20, emissiveIntensity: 1.5, roughness: 0.2 }), vCaps);
  col.add(vc);
  // tape bedstead
  const bed = new THREE.Group(); bed.position.set(LAB.col + 1.9, 0, -1.2); scene.add(bed);
  box(bed, 0.12, 2.3, 0.12, M.iron(), -0.8, 1.15, 0); box(bed, 0.12, 2.3, 0.12, M.iron(), 0.8, 1.15, 0);
  box(bed, 1.7, 0.1, 0.1, M.iron(), 0, 2.3, 0); box(bed, 1.7, 0.1, 0.1, M.iron(), 0, 0.5, 0);
  const wheels: THREE.Mesh[] = [];
  for (const [x, y] of [[-0.6, 2.0], [0.6, 2.0], [-0.6, 0.85], [0.6, 0.85]]) { const w = cyl(bed, 0.2, 0.2, 0.06, M.steel(), x, y, 0, 24, "z"); wheels.push(w); }
  const tapePath = new THREE.CatmullRomCurve3([[-0.8, 2.0, 0.08], [0, 2.22, 0.08], [0.8, 2.0, 0.08], [0.82, 0.85, 0.08], [0, 0.62, 0.08], [-0.82, 0.85, 0.08]].map((p) => new THREE.Vector3(p[0], p[1], p[2])), true);
  const tapeLoop = makeCardChain(120, tapePath, 0.07);
  bed.add(tapeLoop.group);
  const reader = glowSprite(0xffffff, 0.5, 0.9); reader.position.set(0, 2.22, 0.15); bed.add(reader);
  const readLamp = point(scene, [LAB.col + 1.9, 2.3, -1.0], 0xffffff, 4, 3, 2);
  const wrens: ReturnType<typeof makePerson>[] = [];
  [0, 1].forEach((i) => { const w = makePerson({ outfit: "uniform", top: 0x2a3550, bottom: 0x222c44, under: 0xdfe5ea, accent: 0xb52b35, hair: [0x3a2a1a, 0x8a6a3a][i], hairStyle: i ? "bob" : "bun", skin: [0xe0b896, 0xd8a67c][i], female: true, hat: "cap", hatColor: 0x2a3550, accessories: ["tie", "badge", "earrings"] } as any); w.group.position.set(LAB.col + 0.1 + i * 1.5, 0, 0.5); w.group.rotation.y = 0.2 - i * 0.5; scene.add(w.group); wrens.push(w); });
  spot(LAB.col, -1.5, 0xffd0a0, 420);
  // plugboard behind
  const pb = labelPlane(["STEPPING · PLUGBOARD · LORENZ SZ40/42"], 1.6, 0.18, { bg: "#2a2e33", fg: "#c8c8c8", px: 30 }); pb.position.set(LAB.col - 1.5, 2.65, -1.85); scene.add(pb);
  /* ---- ENIAC ---- */
  const en = new THREE.Group(); en.position.set(LAB.eniac, 0, -7); scene.add(en);
  const panelTex = drawTex(256, 512, (c, w, h) => {
    c.fillStyle = "#4a5058"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#2a2e33"; for (let r = 0; r < 5; r++) c.fillRect(14, 20 + r * 98, w - 28, 80);
    c.fillStyle = "#e8e0c0"; c.font = "bold 16px sans-serif"; c.textAlign = "center";
    for (let r = 0; r < 5; r++) { c.fillText(["ACCUMULATOR", "ACCUMULATOR", "MULTIPLIER", "CONSTANT TRANSMITTER", "FUNCTION TABLE"][r % 5], w / 2, 40 + r * 98); c.fillStyle = "#ffb050"; for (let k = 0; k < 10; k++) { c.beginPath(); c.arc(30 + k * 21, 62 + r * 98, 5.5, 0, 7); c.fill(); } for (let k = 0; k < 10; k++) { c.fillStyle = "#b8b8b0"; c.beginPath(); c.arc(30 + k * 21, 88 + r * 98, 7, 0, 7); c.fill(); c.fillStyle = "#222"; c.fillRect(29 + k * 21, 83 + r * 98, 2, 8); } c.fillStyle = "#e8e0c0"; }
  });
  const panelM = new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.65, metalness: 0.15 });
  const cabinets: { x: number; z: number; ry: number }[] = [];
  for (let i = 0; i < 20; i++) cabinets.push({ x: -10 + i * 1.0, z: 0, ry: 0 });
  for (let i = 0; i < 10; i++) { cabinets.push({ x: -10.5, z: 1.0 + i * 1.0, ry: Math.PI / 2 }); cabinets.push({ x: 10.5, z: 1.0 + i * 1.0, ry: -Math.PI / 2 }); }
  cabinets.forEach((c) => {
    const g = new THREE.Group(); g.position.set(c.x, 0, c.z); g.rotation.y = c.ry; en.add(g);
    box(g, 0.96, 2.7, 0.6, mat(0x2d3238, { metalness: 0.5, roughness: 0.5 }), 0, 1.35, -0.1);
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.5), panelM); fp.position.set(0, 1.35, 0.205); g.add(fp);
  });
  const neonN = 3 * 40 * 5;
  const neonG = new THREE.SphereGeometry(0.012, 8, 6);
  const neonMats: THREE.Matrix4[] = [];
  const neonBase: number[] = [];
  cabinets.slice(0, 20).forEach((c) => { for (let r = 0; r < 5; r++) for (let k = 0; k < 10; k++) { neonMats.push(mx(c.x - 0.3445 + k * 0.0738, 2.3 - r * 0.478, -7 + 0.21)); neonBase.push(Math.random()); } });
  void neonN;
  const neons = new THREE.InstancedMesh(neonG, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), neonMats.length);
  neonMats.forEach((m, i) => neons.setMatrixAt(i, m));
  neons.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(neonMats.length * 3), 3);
  neons.frustumCulled = false;
  scene.add(neons);
  neons.position.set(LAB.eniac, 0, 0);
  // overhead cable trays & loops of cable to the floor bus
  const tray = box(scene, 22, 0.1, 0.5, M.iron(), LAB.eniac, 3.1, -6.6);
  void tray;
  const cabM = mat(0x15161a, { roughness: 0.5 });
  const rc = rng(9);
  for (let i = 0; i < 30; i++) {
    const x0 = LAB.eniac - 9 + rc() * 18, x1 = LAB.eniac - 9 + rc() * 18;
    cable([[x0, 1.0 + rc() * 1.2, -6.5], [(x0 + x1) / 2, 0.15, -5.0 + rc() * 2], [x1, 1.0 + rc() * 1.2, -6.5]], 0.03, cabM, scene, 24);
  }
  for (let i = 0; i < 14; i++) { const x0 = LAB.eniac - 9 + i * 1.3; cable([[x0, 2.7, -6.7], [x0 + 0.3, 3.05, -6.6], [x0 + 0.9, 3.05, -6.6]], 0.02, cabM, scene, 8); }
  // function table (big switch panels)
  const swGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.03, 8);
  const swM: THREE.Matrix4[] = [];
  for (let r = 0; r < 24; r++) for (let c = 0; c < 20; c++) swM.push(mx(LAB.eniac + 5.5 + c * 0.04 - 0.4, 0.9 + r * 0.05, -6.44));
  const sw = instanced(swGeo, mat(0xd6d0b8, { metalness: 0.4, roughness: 0.4 }), swM); sw.rotation.x = 0; scene.add(sw);
  // tube aisle (rear) — ~2,900 vacuum tubes in racks
  const tg = new THREE.CylinderGeometry(0.02, 0.02, 0.09, 10);
  const tCap = new THREE.SphereGeometry(0.02, 10, 6);
  const tM: THREE.Matrix4[] = [], tM2: THREE.Matrix4[] = [];
  for (const side of [-1, 1]) for (let rk = 0; rk < 12; rk++) for (let r = 0; r < 14; r++) for (let c = 0; c < 10; c++) {
    const x = LAB.eniac - 5.5 + rk * 0.95 + c * 0.075 - 0.35, y = 0.35 + r * 0.17, z = 10.5 + side * 1.35;
    tM.push(mx(x, y, z)); tM2.push(mx(x, y + 0.045, z));
  }
  for (const side of [-1, 1]) for (let rk = 0; rk < 12; rk++) box(scene, 0.9, 2.7, 0.1, mat(0x242a30, { metalness: 0.5, roughness: 0.5 }), LAB.eniac - 5.5 + rk * 0.95, 1.35, 10.5 + side * 1.55);
  const tubesI = instanced(tg, new THREE.MeshStandardMaterial({ color: 0x331a0a, emissive: 0xff7a22, emissiveIntensity: 1.7, transparent: true, opacity: 0.85, roughness: 0.15 }), tM);
  const tubeCaps = instanced(tCap, new THREE.MeshStandardMaterial({ color: 0x331a0a, emissive: 0xff6a18, emissiveIntensity: 1.4, roughness: 0.2 }), tM2);
  scene.add(tubesI, tubeCaps);
  const tubeHero = makeVacuumTube(); tubeHero.group.scale.setScalar(5.5); tubeHero.group.position.set(LAB.eniac + 1.2, 1.2, 10.0); scene.add(tubeHero.group);
  point(scene, [LAB.eniac, 2.4, 10.5], 0xff8a30, 40, 12, 2);
  const ops: ReturnType<typeof makePerson>[] = [];
  [[-3, -5.6, 0x7a4a2a, true], [-2, -5.6, 0x4a5a7a, true], [0, -4.6, 0x5a5a5a, false]].forEach(([dx, z, color, fem], i) => {
    const p = makePerson({ outfit: "formal", top: color as number, bottom: fem ? new THREE.Color(color as number).multiplyScalar(0.55).getHex() : 0x2d2b28, under: 0xf0e7d2, accent: 0x7a2f36, hair: [0x2a1a10, 0x7a5a30, 0x1a1410][i], hairStyle: fem ? (i ? "bob" : "bun") : "sidePart", skin: [0xe0b896, 0xd8a67c, 0xc08a64][i], female: fem as boolean, lower: fem ? "skirt" : "trousers", accessories: fem ? ["collar", "brooch", "earrings"] : ["tie", "glasses", "buttons"] } as any);
    p.group.position.set(LAB.eniac + 3.2 + (dx as number) * 1.4 + 3, 0, z as number); p.group.rotation.y = Math.PI + 0.1 * i; scene.add(p.group); ops.push(p);
  });
  spot(LAB.eniac, -5, 0xffe0b0, 380); spot(LAB.eniac - 6, -3, 0xffe0b0, 260); spot(LAB.eniac + 6, -3, 0xffe0b0, 260);
  point(scene, [LAB.eniac, 3.5, -2], 0xffe0b0, 120, 30, 2);
  /* ---- Manchester Baby + EDSAC ---- */
  const bb = new THREE.Group(); bb.position.set(LAB.baby, 0, -2.2); scene.add(bb);
  for (let i = 0; i < 3; i++) box(bb, 0.9, 2.5, 0.7, mat(0x31383f, { metalness: 0.6, roughness: 0.5 }), -1.8 + i * 1.0, 1.25, 0);
  const crtScreen = new Screen(256, 256);
  const crtG = new THREE.Group(); crtG.position.set(-1.2, 1.55, 0.37); bb.add(crtG);
  box(crtG, 0.62, 0.62, 0.1, M.iron(), 0, 0, 0);
  const crtPlane = new THREE.Mesh(new THREE.CircleGeometry(0.25, 40), crtScreen.material(1.6)); crtPlane.position.z = 0.056; crtG.add(crtPlane);
  const memPanel = new Screen(512, 320);
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.125), memPanel.material(1.1)); mp.position.set(LAB.baby + 1.9, 2.0, -1.3); scene.add(mp);
  const ed = new THREE.Group(); ed.position.set(LAB.baby + 7, 0, -2.2); scene.add(ed);
  for (let i = 0; i < 4; i++) box(ed, 0.9, 2.4, 0.6, mat(0x2a3138, { metalness: 0.6, roughness: 0.5 }), -2.0 + i * 1.0, 1.2, 0);
  const mercG = new THREE.CylinderGeometry(0.035, 0.035, 1.5, 14);
  const merc = instanced(mercG, mat(0x9aa2ac, { metalness: 0.7, roughness: 0.55 }), Array.from({ length: 64 }, (_, i) => { const m = mx(-2.4 + (i % 16) * 0.12 + 0.2 * Math.floor(i / 32), 0.9 + Math.floor((i % 32) / 16) * 0.8 - 0.0, 0.34); return m.multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)); }));
  ed.add(merc);
  const edTubes = instanced(tg, new THREE.MeshStandardMaterial({ color: 0x331a0a, emissive: 0xff8a30, emissiveIntensity: 1.4, roughness: 0.2 }), Array.from({ length: 300 }, (_, i) => mx(-2.4 + (i % 30) * 0.15, 0.3 + Math.floor(i / 30) * 0.12, 0.34)));
  ed.add(edTubes);
  const tele = new THREE.Group(); tele.position.set(2.5, 0, 0.8); ed.add(tele);
  box(tele, 0.6, 0.9, 0.5, M.iron(), 0, 0.45, 0); box(tele, 0.5, 0.2, 0.4, M.iron(), 0, 1.0, 0);
  const paperOut = labelPlane(["HELLO WORLD", "0 1 1 2 3 5 8 13"], 0.3, 0.4, { px: 28 }); paperOut.position.set(0, 1.25, 0.05); tele.add(paperOut);
  // crates of spare valves and a fitter's tool cart by the ENIAC wall
  for (let i = 0; i < 2; i++) { const cx = LAB.eniac - 6.5 + i * 0.85; box(scene, 0.7, 0.4, 0.5, M.walnut(), cx, 0.2, -4.2); for (let k = 0; k < 6; k++) cyl(scene, 0.045, 0.055, 0.22, mat(0xc8b89a, { roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.8 }), cx - 0.22 + (k % 3) * 0.22, 0.5, -4.2 + Math.floor(k / 3) * 0.18, 10); }
  box(scene, 0.9, 0.06, 0.5, M.iron(), LAB.eniac + 5.4, 0.55, -3.4); for (const sx of [-0.4, 0.4]) for (const sz of [-0.2, 0.2]) cyl(scene, 0.03, 0.03, 0.52, M.steel(), LAB.eniac + 5.4 + sx, 0.27, -3.4 + sz, 8);
  for (let i = 0; i < 5; i++) box(scene, 0.16, 0.03, 0.05, M.steel(), LAB.eniac + 5.15 + i * 0.13, 0.6, -3.35 + (i % 2) * 0.08);
  spot(LAB.baby, -1.5, 0xc0d8ff, 260); spot(LAB.baby + 7, -1.5, 0xffd8a8, 260);
  shadowAll(scene);
  const tgt = new THREE.Vector3();
  const mh = new THREE.Matrix4();
  const col3 = new THREE.Color();
  const tBaby = T("In 1948, the Manchester Baby");
  return {
    scene,
    update(t) {
      dust.update(t);
      // Z3 relays click
      const rr = rng(Math.floor(t * 14));
      for (let i = 0; i < relayMats.length; i++) {
        const on = rr() > 0.9;
        mh.copy(relayMats[i]); if (on) mh.multiply(new THREE.Matrix4().makeTranslation(0, -0.014, 0.01)); arms.setMatrixAt(i, mh);
      }
      arms.instanceMatrix.needsUpdate = true;
      zlamps.forEach((l, i) => ((l.material as THREE.MeshStandardMaterial).emissiveIntensity = ((Math.floor(t * 3) >> i) & 1) ? 3 : 0.05));
      film.advance(-t * 0.08);
      zuse.idle(t); tgt.set(LAB.z3 + 1.2 + 0.2 * Math.sin(t * 2), 0.95, -0.2); reachArm(zuse, "R", tgt);
      // Colossus
      tapeLoop.advance(-t * 0.35);
      wheels.forEach((w, i) => (w.rotation.z = -t * 3 * (i % 2 ? 1 : -1)));
      valves.material.opacity = 0.85; (valves.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.7 + 0.25 * Math.sin(t * 9);
      readLamp.intensity = 3 + 2 * Math.sin(t * 30);
      wrens.forEach((w, i) => { w.idle(t + i * 3); tgt.set(LAB.col + 0.1 + i * 1.5 + 0.1, 1.15, -0.8); reachArm(w, "R", tgt); });
      // ENIAC flicker
      const ts = Math.floor(t * 12);
      for (let i = 0; i < neonBase.length; i++) {
        const cyc = ((ts + Math.floor(neonBase[i] * 20) + (i % 10)) % 10) === (Math.floor(neonBase[i] * 10) % 10) ? 1 : (neonBase[i] > 0.78 ? 0.7 : 0.28);
        col3.setRGB(1.0 * cyc * 0.78, 0.55 * cyc * 0.78, 0.15 * cyc * 0.78); neons.setColorAt(i, col3);
      }
      if (neons.instanceColor) neons.instanceColor.needsUpdate = true;
      tubeHero.setGlow(0.7 + 0.3 * Math.sin(t * 5));
      ops.forEach((p, i) => { p.idle(t + i * 2); tgt.set(LAB.eniac + 3.2 + [-3, -2, 0][i] * 1.4 + 3 + 0.3 * Math.sin(t * 1.2 + i), 1.2 + 0.2 * Math.cos(t * 1.7 + i), -6.4); reachArm(p, i === 2 ? "L" : "R", tgt); });
      // Baby: CRT memory pattern (a stored program) + the memory-map diagram
      const k = Math.floor(t * 4);
      crtScreen.draw((c, w, h) => {
        c.fillStyle = "#031506"; c.fillRect(0, 0, w, h);
        const r2 = rng(Math.floor(k / 2) + 5);
        for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = (x < 16 ? r2() > 0.55 : r2() > 0.8); c.fillStyle = v ? "#aaffaa" : "#0e3a14"; c.fillRect(x * 8 + 1.5, y * 8 + 1.5, v ? 4.5 : 2.4, v ? 4.5 : 2.4); }
        c.fillStyle = "rgba(0,0,0,0.25)"; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.5);
      });
      memPanel.draw((c, w, h) => {
        c.fillStyle = "#06121c"; c.fillRect(0, 0, w, h); c.strokeStyle = "#2a6aa8"; c.lineWidth = 3; c.strokeRect(6, 6, w - 12, h - 12);
        c.font = "bold 24px monospace"; c.fillStyle = "#9fd6ff"; c.fillText("MEMORY", 20, 40);
        c.font = "18px monospace"; c.fillStyle = "#6a8aa8"; c.fillText("INSTRUCTIONS", 40, 70); c.fillText("DATA", 300, 70);
        const pc = Math.floor(t * 2.5) % 8, tt = Math.max(0, t - tBaby);
        for (let i = 0; i < 8; i++) {
          c.fillStyle = i === pc ? "#ffd070" : "#12324a"; c.fillRect(30, 82 + i * 28, 200, 22);
          c.fillStyle = i === pc ? "#1a1000" : "#7fb6e0"; c.font = "16px monospace"; c.fillText(["LDN 24", "SUB 25", "STO 26", "CMP", "JMP 3", "LDN 27", "ADD 28", "STP"][i], 40, 99 + i * 28);
          c.fillStyle = "#103a28"; c.fillRect(290, 82 + i * 28, 190, 22); c.fillStyle = "#8fe0b0"; c.fillText(String(((i * 37 + Math.floor(tt)) * 9301) % 1000).padStart(4, "0"), 300, 99 + i * 28);
        }
        c.strokeStyle = "#ffd070"; c.beginPath(); c.moveTo(240, 93 + pc * 28); c.lineTo(285, 93 + ((pc * 3) % 8) * 28); c.stroke();
      });
    },
  };
}
void texStone; void clamp; void flicker;
