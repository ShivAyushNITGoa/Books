import * as THREE from "three";
import { World, ENV, makeDust, makeShaft, glowSprite } from "./world";
import { texWood, texPlaster, drawTex } from "./tex";
import { M, shadowAll } from "./assets";
import { makePerson, reachArm } from "./chars";
import { box, point, labelPlane, makeDesk, makeRoom, instanced, mx, cable, Screen, makeCRT, makeKeyboard, makeWindow, makeChair } from "./kit";
import { POI } from "./rig";
import { mat, sstep, rng } from "./util";
import { T } from "./timeline";

export const AX = { turing: 0, dart: 14, perc: 28, winter: 42, neural: 58, gpu: 78, attn: 96, gen: 112 };
export const POI_AI: Record<string, POI> = {
  turing: { c: [AX.turing, 1.3, -0.5], r: 7, az: 0.4, hgt: 1.0, fov: 36 },
  turingScreen: { c: [AX.turing, 1.0, 1.25], r: 1.25, az: 0.12, hgt: 0.15, fov: 28 },
  turingWall: { c: [AX.turing, 1.5, -2.0], r: 4.2, az: 0.0, hgt: 0.3, fov: 34 },
  turingQ: { c: [AX.turing, 3.0, -2.4], r: 4.5, az: 0.0, hgt: -0.6, fov: 34 },
  dart: { c: [AX.dart, 1.5, -1], r: 7.5, az: 0.4, hgt: 1.3, fov: 38 },
  dartBoard: { c: [AX.dart, 1.9, -3.4], r: 4.5, az: 0.0, hgt: 0.0, fov: 34 },
  dartTable: { c: [AX.dart, 0.95, -0.5], r: 3.3, az: 0.5, hgt: 0.6, fov: 32 },
  dartPaper: { c: [AX.dart + 0.3, 0.78, -0.5], r: 2.3, az: 0.15, hgt: 0.85, fov: 28 },
  perc: { c: [AX.perc, 1.3, -1.5], r: 6.5, az: 0.4, hgt: 0.9, fov: 36 },
  percGrid: { c: [AX.perc - 0.3, 1.5, -2.2], r: 2.6, az: 0.12, hgt: 0.1, fov: 30 },
  percPatch: { c: [AX.perc + 1.5, 1.2, -2.2], r: 1.9, az: -0.3, hgt: 0.1, fov: 30 },
  percMan: { c: [AX.perc + 0.4, 1.3, -0.4], r: 2.8, az: 0.4, hgt: 0.2, fov: 34 },
  winter: { c: [AX.winter, 1.3, -1.5], r: 6.5, az: 0.35, hgt: 0.8, fov: 36 },
  winterGraph: { c: [AX.winter + 1.8, 1.8, -2.8], r: 2.4, az: -0.1, hgt: 0.0, fov: 30 },
  winterMachine: { c: [AX.winter - 0.7, 1.35, -2.05], r: 4.2, az: 0.45, hgt: 0.35, fov: 30 },
  winterCal: { c: [AX.winter - 2.2, 1.9, -2.8], r: 1.9, az: 0.2, hgt: 0.0, fov: 30 },
  neural: { c: [AX.neural, 2.2, 0], r: 11, az: 0.45, hgt: 1.5, fov: 38 },
  neuralFront: { c: [AX.neural, 2.2, 0], r: 9.5, az: 1.3, hgt: 0.5, fov: 36 },
  neuralIn: { c: [AX.neural - 6.2, 2.2, 0], r: 3.6, az: 0.8, hgt: 0.2, fov: 32 },
  neuralMid: { c: [AX.neural, 2.2, 0], r: 4.5, az: 0.55, hgt: 0.3, fov: 32 },
  neuralOut: { c: [AX.neural + 6.2, 2.2, 0], r: 3.8, az: -0.6, hgt: 0.2, fov: 32 },
  neuralTop: { c: [AX.neural, 2.2, 0], r: 11, az: 0.2, hgt: 6, fov: 36 },
  gpu: { c: [AX.gpu, 1.5, -10], r: 14, az: 0.0, hgt: 0.5, fov: 40 },
  gpuRacks: { c: [AX.gpu, 1.3, -5], r: 4.8, az: 0.5, hgt: 0.2, fov: 34 },
  gpuCard: { c: [AX.gpu + 3.6, 1.2, 2.0], r: 1.8, az: 0.3, hgt: 0.5, fov: 28 },
  gpuModule: { c: [AX.gpu + 3.6, 1.0, -0.4], r: 1.3, az: 0.25, hgt: 0.6, fov: 28 },
  attn: { c: [AX.attn, 1.9, 0], r: 8.5, az: 0.2, hgt: 0.8, fov: 36 },
  attnArcs: { c: [AX.attn, 2.0, 0], r: 6.4, az: -0.2, hgt: 0.6, fov: 34 },
  attnMatrix: { c: [AX.attn, 0.6, 1.2], r: 3.8, az: 0.2, hgt: 1.2, fov: 32 },
  attnTop: { c: [AX.attn, 1.6, 0], r: 8, az: 0.0, hgt: 5, fov: 36 },
  gen: { c: [AX.gen, 1.8, -1.5], r: 8.8, az: 0.2, hgt: 0.9, fov: 38 },
  genImage: { c: [AX.gen - 3.0, 1.9, -3.0], r: 3.2, az: 0.55, hgt: 0.1, fov: 30 },
  genChat: { c: [AX.gen - 0.15, 2.42, -3.5], r: 5.4, az: 0.0, hgt: 0.05, fov: 30 },
  genMusic: { c: [AX.gen + 3.0, 1.9, -3.0], r: 3.2, az: -0.55, hgt: 0.1, fov: 30 },
  genUser: { c: [AX.gen, 1.2, 0.2], r: 3.0, az: 0.45, hgt: 0.2, fov: 34 },
};

function neuralGrid(L: number[], gap: number, h: number) {
  // node positions per layer arranged in a grid facing +x slabs
  return L.map((n, li) => { const cols = Math.ceil(Math.sqrt(n * 1.3)), rows = Math.ceil(n / cols); return Array.from({ length: n }, (_, i) => new THREE.Vector3((li - (L.length - 1) / 2) * gap, h + ((i / cols | 0) - (rows - 1) / 2) * -0.55 * (n > 20 ? 0.55 : 1), ((i % cols) - (cols - 1) / 2) * 0.55 * (n > 20 ? 0.55 : 1))); });
}

export function buildAI(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070c); scene.environment = ENV.dark!; scene.environmentIntensity = 0.5; scene.fog = new THREE.Fog(0x05070c, 14, 80);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 90), new THREE.MeshStandardMaterial({ color: 0x0a0d14, roughness: 0.2, metalness: 0.85 })); floor.rotation.x = -Math.PI / 2; floor.position.set(56, 0, -12); floor.receiveShadow = true; scene.add(floor);
  scene.add(new THREE.HemisphereLight(0x6a88c0, 0x05060a, 0.5));
  const spot = (x: number, y: number, z: number, tx: number, ty: number, tz: number, c = 0xffffff, i = 500, ang = 0.7) => { const s = new THREE.SpotLight(c, i, 50, ang, 0.8, 2); s.position.set(x, y, z); s.target.position.set(tx, ty, tz); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); scene.add(s, s.target); return s; };
  const upd: ((t: number, cam: THREE.PerspectiveCamera) => void)[] = [];
  const tgt = new THREE.Vector3();
  /* ===== Turing test, 1950 ===== */
  {
    const x0 = AX.turing;
    const wallM = mat(0x1c1a18, { roughness: 0.9 });
    const rm = makeRoom(10, 8, 4, wallM, mat(0xffffff, { map: texWood(0x3a2a1c, 7, [6, 4], 10), roughness: 0.5 }), mat(0x141210)); rm.position.set(x0, 0, -1); scene.add(rm);
    box(scene, 6.2, 2.3, 0.14, mat(0x3a2a1c, { roughness: 0.7 }), x0, 1.15, -1.5);
    const panels: THREE.Mesh[] = [];
    [-1.4, 1.4].forEach((dx, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd9a0).multiplyScalar(0.62) })); p.position.set(x0 + dx, 1.25, -1.42); scene.add(p); panels.push(p); void i; });
    const ppl = makePerson({ outfit: "modern", top: 0x111111, bottom: 0x0c0c0e, accent: 0x111111, hair: 0x050505, hairStyle: "short", skin: 0x0a0a0a, hat: "none", lower: "trousers" }); ppl.group.position.set(x0 - 1.4, 0.2, -2.0); scene.add(ppl.group);
    const cab = new THREE.Group(); cab.position.set(x0 + 1.4, 0, -2.0); scene.add(cab);
    box(cab, 0.9, 1.7, 0.5, mat(0x050505), 0, 0.85, 0); for (let i = 0; i < 12; i++) box(cab, 0.06, 0.06, 0.02, mat(0x050505), -0.3 + (i % 4) * 0.2, 0.4 + Math.floor(i / 4) * 0.4, 0.26);
    ["A", "B"].forEach((s, i) => { const l = labelPlane(s, 0.5, 0.5, { bg: "#16202c", fg: "#ffe0a8", px: 280, emissive: true, border: "#c8a050" }); l.position.set(x0 + (i ? 1.4 : -1.4), 2.55, -1.4); scene.add(l); });
    const q = labelPlane(["CAN MACHINES THINK?", "— the imitation game, 1950"], 4.4, 0.8, { bg: "#08101a", fg: "#ffe8c0", px: 62, emissive: true, border: "#c8a050" }); q.position.set(x0, 3.3, -1.3); scene.add(q);
    const d = makeDesk(1.6, 0.8, 0.76, M.walnut()); d.position.set(x0, 0, 1.3); scene.add(d);
    const scr = new Screen(512, 384); const crt = makeCRT({ w: 0.5, h: 0.42, d: 0.45, color: 0x2a2a2e, screen: scr, sw: 0.4, sh: 0.3 }); crt.group.position.set(0, 0.78, 1.25); crt.group.position.x += x0; scene.add(crt.group);
    const kb = makeKeyboard(0.42, 0.15, 0x2a2a2e, 4); kb.position.set(x0, 0.78, 1.6); scene.add(kb);
    const judge = makePerson({ outfit: "formal", top: 0x3c414b, bottom: 0x24272e, under: 0xe9e2d2, accent: 0x4b2e39, hair: 0x3a2a1a, hairStyle: "sidePart", skin: 0xc79a78, accessories: ["tie", "glasses", "pocketSquare"] }); judge.group.position.set(x0 + 1.05, 0, 2.7); judge.group.rotation.y = Math.PI; scene.add(judge.group);
    const ch = makeChair(0x3a2a1c); ch.position.set(x0 + 1.05, 0, 2.5); ch.rotation.y = Math.PI; scene.add(ch);
    spot(x0 - 3, 5, 4, x0, 1, 0, 0xffe0b0, 240, 0.8);
    const lines = ["Q: Write me a sonnet on the Forth Bridge.", "A: Count me out on this one. I never could write poetry.", "Q: Add 34957 to 70764.", "B: (pause 30 seconds) 105621.", "Q: Which of you is the machine?"];
    let last = -1;
    upd.push((t) => {
      panels.forEach((p, i) => ((p.material as THREE.MeshBasicMaterial).color.setRGB(0.62 + 0.07 * Math.sin(t * 2 + i), 0.48 + 0.05 * Math.sin(t * 2 + i), 0.3)));
      ppl.idle(t); judge.idle(t); tgt.set(x0 + 0.95 + 0.08 * Math.sin(t * 3), 0.84, 1.65); reachArm(judge, "R", tgt);
      const k = Math.floor(t * 0.7); if (k !== last) { last = k; scr.draw((c, w, h) => { c.fillStyle = "#031a0a"; c.fillRect(0, 0, w, h); c.fillStyle = "#7dff9b"; c.font = "bold 18px monospace"; for (let i = 0; i <= k % lines.length; i++) c.fillText(lines[i].slice(0, 44), 12, 40 + i * 44); }); }
    });
  }
  /* ===== Dartmouth, 1956 ===== */
  {
    const x0 = AX.dart;
    const rm = makeRoom(10, 8, 3.8, mat(0xffffff, { map: texPlaster(0xcfc4a4, 5, [3, 1]), roughness: 0.95 }), mat(0xffffff, { map: texWood(0x6a4a2c, 4, [6, 4], 12), roughness: 0.5 }), mat(0xd6cfb8)); rm.position.set(x0, 0, -1); scene.add(rm);
    const bt = drawTex(1024, 512, (c, w, h) => { c.fillStyle = "#16241e"; c.fillRect(0, 0, w, h); c.fillStyle = "#e8efe8"; c.font = "bold 46px Georgia"; c.textAlign = "center"; c.fillText("DARTMOUTH SUMMER RESEARCH PROJECT", w / 2, 90); c.font = "bold 70px Georgia"; c.fillText("ARTIFICIAL INTELLIGENCE", w / 2, 200); c.font = "italic 30px Georgia"; c.textAlign = "left"; ["every aspect of learning or any other feature of", "intelligence can in principle be so precisely described", "that a machine can be made to simulate it.", "— proposal, 1955"].forEach((s, i) => c.fillText(s, 70, 290 + i * 46)); });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.9 })); board.position.set(x0, 2.0, -4.95); scene.add(board); box(scene, 6.2, 0.12, 0.2, M.walnut(), x0, 0.5, -4.9);
    const win = makeWindow(1.6, 2.0, 0xbfe8c0, M.walnut(), 2.6); win.position.set(x0 + 4.97, 1.9, -1.5); win.rotation.y = -Math.PI / 2; scene.add(win);
    const sh = makeShaft(7, 0.8, 2.2, 0xffe8b0, 0.18); sh.position.set(x0 + 4.5, 3.2, -1.5); sh.rotation.set(0, 0, 0.95); scene.add(sh);
    const tb = makeDesk(3.8, 1.3, 0.76, M.walnut()); tb.position.set(x0, 0, -0.5); scene.add(tb);
    const people: ReturnType<typeof makePerson>[] = [];
    [[-1.4, -1.4], [0, -1.4], [1.4, -1.4], [-1.4, 0.4], [0, 0.4], [1.4, 0.4]].forEach(([dx, dz], i) => { const p = makePerson({ outfit: "formal", top: [0x2a2a30, 0x4a4036, 0x30384a, 0x3a3a3a, 0x5a4a3a, 0x24303a][i], bottom: [0x1e1e24, 0x2c251f, 0x202b38, 0x2a2a2a, 0x33291f, 0x1b2632][i], under: 0xe9e2d2, accent: [0x5d2430, 0x24384f, 0x6a5326, 0x333333, 0x47331f, 0x24443a][i], hair: [0x2a1c10, 0x9a9186, 0x1a1a1a, 0x8a6a3a, 0x6a625a, 0x2a2018][i], hairStyle: (["sidePart", "receding", "short", "sidePart", "receding", "short"] as const)[i], skin: [0xc79a78, 0xe0b896, 0xb98a64, 0xd8a67c, 0xc08a64, 0xe8c39a][i], facialHair: i === 2 ? "shortBeard" : "none", age: i === 1 || i === 4 ? "elder" : "adult", build: (["average", "slim", "broad", "average", "slim", "broad"] as const)[i], accessories: i % 2 ? ["tie", "glasses", "buttons"] : ["tie", "buttons", "pocketSquare"] } as any); p.group.position.set(x0 + dx, 0, dz - 0.5); p.group.rotation.y = dz < -1 ? 0 : Math.PI; scene.add(p.group); people.push(p); });
    for (let i = 0; i < 8; i++) { const pp = labelPlane(["A PROPOSAL FOR THE", "DARTMOUTH SUMMER", "RESEARCH PROJECT ON", "ARTIFICIAL INTELLIGENCE"], 0.22, 0.3, { px: 26 }); pp.rotation.set(-Math.PI / 2, 0, i * 0.7); pp.position.set(x0 - 1.4 + i * 0.4, 0.77 + i * 0.001, -0.5 + ((i * 7) % 3 - 1) * 0.25); scene.add(pp); }
    point(scene, [x0, 3.2, -1], 0xfff0d0, 20, 12, 2); point(scene, [x0 - 3, 3, -2], 0xffe0b0, 10, 10, 2);
    upd.push((t) => people.forEach((p, i) => { p.idle(t + i * 1.3); tgt.set(x0 + [-1.4, 0, 1.4, -1.4, 0, 1.4][i] + 0.3 * Math.sin(t + i), 0.82, -0.5 + (i < 3 ? -0.3 : 0.1)); reachArm(p, "R", tgt); }));
  }
  /* ===== Perceptron lab ===== */
  {
    const x0 = AX.perc;
    const rm = makeRoom(10, 7, 3.6, mat(0xa9aaa2, { roughness: 0.95 }), mat(0x5a5e5a, { roughness: 0.8 }), mat(0x8a8a82)); rm.position.set(x0, 0, -1); scene.add(rm);
    box(scene, 2.2, 2.4, 0.5, mat(0x3a4048, { metalness: 0.6, roughness: 0.5 }), x0 - 0.3, 1.2, -2.6);
    const N = 20, cellG = new THREE.BoxGeometry(0.07, 0.07, 0.02);
    const pat: number[] = []; const A = ["00100", "01010", "10001", "11111", "10001", "10001", "10001"]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const gx = Math.floor((x - 3) / 2.8), gy = Math.floor((y - 3) / 2.3); pat.push(gx >= 0 && gx < 5 && gy >= 0 && gy < 7 && A[gy][gx] === "1" ? 1 : 0); }
    const cellMs = Array.from({ length: N * N }, (_, i) => mx(x0 - 0.3 - 0.7 + (i % N) * 0.074, 0.55 + (N - 1 - Math.floor(i / N)) * 0.074 + 0.3, -2.33));
    const cells = new THREE.InstancedMesh(cellG, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), N * N); cellMs.forEach((m, i) => cells.setMatrixAt(i, m)); cells.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * N * 3), 3); cells.frustumCulled = false; scene.add(cells);
    const lab = labelPlane(["MARK I PERCEPTRON", "400 photocells · motor-driven weights"], 1.8, 0.3, { bg: "#c9a24a", px: 30 }); lab.position.set(x0 - 0.3, 2.6, -2.33); scene.add(lab);
    const potG = new THREE.CylinderGeometry(0.03, 0.03, 0.05, 12); const pots = instanced(potG, mat(0xd8d0c0, { metalness: 0.4, roughness: 0.4 }), Array.from({ length: 64 }, (_, i) => mx(x0 + 1.2 + (i % 8) * 0.12, 0.9 + Math.floor(i / 8) * 0.12, -2.3).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)))); scene.add(pots);
    box(scene, 1.2, 1.2, 0.18, mat(0x1c2026, { metalness: 0.5, roughness: 0.5 }), x0 + 1.55, 1.2, -2.42);
    const rc = rng(5); for (let i = 0; i < 28; i++) cable([[x0 + 1.15 + rc() * 0.8, 0.6 + rc() * 1.2, -2.28], [x0 + 0.2 + rc() * 1.0, 0.3 + rc() * 0.9, -1.7], [x0 - 0.5 + rc() * 1.4, 0.8 + rc() * 1.6, -2.25]], 0.008, [0xb03020, 0x2050b0, 0xd0b030, 0x208040][i % 4], scene, 18);
    const card = labelPlane("A", 0.6, 0.7, { bg: "#f4f0e0", px: 400 }); card.position.set(x0 - 0.3, 1.4, -0.7); scene.add(card);
    const lamp2 = glowSprite(0xffeedd, 1.4, 0.7); lamp2.position.set(x0 - 0.3, 1.4, -0.5); scene.add(lamp2);
    const outL = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshStandardMaterial({ color: 0x111, emissive: i ? 0x30ff60 : 0xff3030, emissiveIntensity: 0 })); m.position.set(x0 + 1.4 + i * 0.3, 1.9, -2.3); scene.add(m); return m; });
    const rb = makePerson({ outfit: "lab", top: 0xe8e8e2, bottom: 0x353a42, under: 0xd8d2c2, accent: 0x5d2430, hair: 0x2a2018, hairStyle: "sidePart", skin: 0xc79a78, accessories: ["tie", "glasses", "badge"] } as any); rb.group.position.set(x0 + 0.9, 0, -1.0); rb.group.rotation.y = -0.5; scene.add(rb.group);
    spot(x0, 4, 2, x0, 1.2, -2, 0xfff0e0, 500, 0.9);
    const colr = new THREE.Color(); let lk = -1;
    upd.push((t) => {
      const k = Math.floor(t * 5); if (k !== lk) { lk = k; for (let i = 0; i < N * N; i++) { const v = pat[i] ? 1 : 0.12; const noise = ((i * 31 + k * 17) % 97) / 97 > 0.97 ? 0.5 : 0; colr.setRGB((v + noise) * 1.4, (v + noise) * 1.5, (v + noise) * 1.2); cells.setColorAt(i, colr); } cells.instanceColor!.needsUpdate = true; }
      const m4 = new THREE.Matrix4(); const rot = new THREE.Matrix4();
      for (let i = 0; i < 64; i++) { rot.makeRotationX(Math.PI / 2).premultiply(new THREE.Matrix4().makeRotationZ(0)); m4.copy(mx(x0 + 1.2 + (i % 8) * 0.12, 0.9 + Math.floor(i / 8) * 0.12, -2.3)); m4.multiply(rot); m4.multiply(new THREE.Matrix4().makeRotationY(t * (0.4 + (i % 5) * 0.2))); pots.setMatrixAt(i, m4); }
      pots.instanceMatrix.needsUpdate = true;
      (outL[0].material as THREE.MeshStandardMaterial).emissiveIntensity = Math.floor(t * 0.5) % 3 === 0 ? 0 : 3; (outL[1].material as THREE.MeshStandardMaterial).emissiveIntensity = Math.floor(t * 0.5) % 3 === 0 ? 3 : 0;
      rb.idle(t); tgt.set(x0 + 1.4, 1.2 + 0.1 * Math.sin(t * 2), -2.2); reachArm(rb, "R", tgt);
    });
  }
  /* ===== AI winter ===== */
  {
    const x0 = AX.winter;
    const rm = makeRoom(10, 7, 3.6, mat(0x6a7480, { roughness: 0.95 }), mat(0x3a4048, { roughness: 0.8 }), mat(0x4a5058)); rm.position.set(x0, 0, -1); scene.add(rm);
    const mach = new THREE.Group(); mach.position.set(x0 - 0.5, 0, -2.0); scene.add(mach);
    box(mach, 1.6, 1.7, 0.7, mat(0x4a5058, { metalness: 0.5, roughness: 0.6 }), 0, 0.85, 0); const snowCap = box(mach, 1.7, 0.18, 0.8, mat(0xeef4ff, { roughness: 0.95 }), 0, 1.78, 0); void snowCap;
    for (let i = 0; i < 12; i++) box(mach, 0.14, 0.05, 0.02, mat(0x222a30), -0.6 + (i % 6) * 0.24, 0.5 + Math.floor(i / 6) * 0.5, 0.36);
    const rep = new THREE.Group(); rep.position.set(x0 + 0.9, 0, -1.4); scene.add(rep);
    for (let i = 0; i < 10; i++) { const b = box(rep, 0.5, 0.06, 0.35, mat(0xd6d0c0, { roughness: 0.9 }), (i % 2) * 0.03, 0.03 + i * 0.065, 0); b.rotation.y = i * 0.2; }
    box(rep, 0.52, 0.06, 0.37, mat(0xeef4ff, { roughness: 0.95 }), 0, 0.72, 0);
    const calS = new Screen(256, 320); const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), calS.material(1.0)); cal.position.set(x0 - 2.4, 1.9, -2.45); scene.add(cal);
    const grS = new Screen(512, 320); const gp = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.12), grS.material(1.1)); gp.position.set(x0 + 1.9, 1.8, -2.9); scene.add(gp);
    const SN = 600, sp = new Float32Array(SN * 3), sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); const snow = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xeaf4ff, size: 0.035, transparent: true, opacity: 0.85, depthWrite: false, map: (glowSprite(0xffffff, 1).material as THREE.SpriteMaterial).map, alphaTest: 0.01 })); snow.frustumCulled = false; scene.add(snow);
    const bulb = new THREE.PointLight(0x9ac0ff, 30, 12, 2); bulb.position.set(x0, 3.0, -1); scene.add(bulb); scene.add(Object.assign(new THREE.HemisphereLight(0x8aa8e0, 0x101820, 0.4), {}));
    const coat = makePerson({ outfit: "formal", top: 0x33455f, bottom: 0x252b35, under: 0xd8dde2, accent: 0x8a2f2f, hair: 0x8a8378, hairStyle: "receding", skin: 0xc79a78, facialHair: "beard", hat: "flatcap", age: "elder", build: "broad", accessories: ["scarf", "buttons"] }); coat.group.position.set(x0 + 2.3, 0, 0.2); coat.group.rotation.y = -1.2; scene.add(coat.group);
    const tL = T("Funding and enthusiasm declined");
    let lk = -1;
    upd.push((t) => {
      bulb.intensity = 26 + 6 * Math.sin(t * 17) * (Math.sin(t * 3) > 0.7 ? 1 : 0.1);
      for (let i = 0; i < SN; i++) { sp[i * 3] = x0 + Math.sin(i * 12.989) * 5 + Math.sin(t * 0.6 + i) * 0.2; sp[i * 3 + 1] = 3.6 - ((t * 0.4 + i * 0.173) % 3.6); sp[i * 3 + 2] = -1 + Math.cos(i * 7.31) * 3.4; }
      sg.attributes.position.needsUpdate = true; coat.idle(t);
      const k = Math.floor(t * 4); if (k !== lk) { lk = k; const yr = 1974 + Math.floor((t - tL) * 0.6 + 100) % 8 - 0; calS.draw((c, w, h) => { c.fillStyle = "#e8e4d8"; c.fillRect(0, 0, w, h); c.fillStyle = "#a02020"; c.fillRect(0, 0, w, 70); c.fillStyle = "#fff"; c.font = "bold 40px Georgia"; c.textAlign = "center"; c.fillText("JANUARY", w / 2, 50); c.fillStyle = "#111"; c.font = "bold 100px Georgia"; c.fillText(String(yr), w / 2, 190); c.font = "30px Georgia"; c.fillText("No new grants", w / 2, 270); });
        const p = Math.max(0, Math.min(1, (t - tL) / 6)); grS.draw((c, w, h) => { c.fillStyle = "#08121c"; c.fillRect(0, 0, w, h); c.strokeStyle = "#2a5a8a"; c.strokeRect(30, 30, w - 60, h - 70); c.fillStyle = "#9fd0ff"; c.font = "bold 26px sans-serif"; c.fillText("AI RESEARCH FUNDING", 40, 24); c.strokeStyle = "#ff8a60"; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= 100; x++) { const u = x / 100; if (u > p + 0.02 && p > 0) break; const y = 60 + (u < 0.35 ? -u * 40 : (u - 0.35) * 300 - 14); c.lineTo(40 + u * (w - 80), y); } c.stroke(); c.fillStyle = "#ffd0b0"; c.font = "22px sans-serif"; c.fillText("1970s", 40, h - 14); c.fillText("1980s", w - 110, h - 14); }); }
    });
  }
  /* ===== neural network: forward pass + backpropagation ===== */
  const NL = [64, 14, 18, 18, 10];
  const gap = 3.1, nodeP = neuralGrid(NL, gap, 2.2).map((layer) => layer.map((p) => p.clone().add(new THREE.Vector3(AX.neural, 0, 0))));
  {
    const nodes: THREE.Mesh[][] = nodeP.map((layer, li) => layer.map((p) => { const m = new THREE.Mesh(new THREE.SphereGeometry(li === 0 ? 0.09 : 0.13, 14, 10), new THREE.MeshStandardMaterial({ color: 0x0a1624, emissive: 0x3ab8ff, emissiveIntensity: 0.3, roughness: 0.3, metalness: 0.2 })); m.position.copy(p); scene.add(m); return m; }));
    const segs: number[] = []; const edges: [number, number, number, number][] = []; const re = rng(3);
    for (let l = 0; l < NL.length - 1; l++) for (let i = 0; i < NL[l]; i++) { const links = l === 0 ? 2 : 5; for (let k = 0; k < links; k++) { const j = Math.floor(re() * NL[l + 1]); const a = nodeP[l][i], b = nodeP[l + 1][j]; segs.push(a.x, a.y, a.z, b.x, b.y, b.z); edges.push([l, i, l + 1, j]); } }
    const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.Float32BufferAttribute(segs, 3)); scene.add(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: 0x3a78c8, transparent: true, opacity: 0.22 })));
    const PN = 260, pp = new Float32Array(PN * 3), pgm = new THREE.BufferGeometry(); pgm.setAttribute("position", new THREE.BufferAttribute(pp, 3));
    const pmat = new THREE.PointsMaterial({ color: 0x9ff0ff, size: 0.12, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, map: (glowSprite(0xffffff, 1).material as THREE.SpriteMaterial).map, alphaTest: 0.01 }); const pts = new THREE.Points(pgm, pmat); pts.frustumCulled = false; scene.add(pts);
    const digit = ["00111100", "01100110", "00000110", "00001100", "00011000", "00110000", "00110000", "00110000"]; // a "7"-ish glyph
    const outLabels = Array.from({ length: 10 }, (_, i) => { const l = labelPlane(String(i), 0.3, 0.3, { bg: "#06182c", fg: "#9fe0ff", px: 200, emissive: true }); l.position.set(AX.neural + (NL.length - 1) / 2 * gap + 0.7, nodeP[4][i].y, nodeP[4][i].z); l.rotation.y = Math.PI / 2; scene.add(l); return l; });
    void outLabels;
    const lbl = (txt: string, x: number, c: string) => { const l = labelPlane(txt, 2.2, 0.4, { bg: "#06101c", fg: c, px: 40, emissive: true, border: "#2a6aa8" }); l.position.set(x, 5.2, 0); l.rotation.y = 0.0; scene.add(l); return l; };
    const lIn = lbl("INPUT · pixels", AX.neural - 6.2, "#9fe0ff"), lHid = lbl("HIDDEN LAYERS · patterns", AX.neural, "#9fe0ff"), lOut = lbl("OUTPUT · “7”", AX.neural + 6.2, "#9fe0ff");
    void lIn; void lHid; void lOut;
    const lfb = labelPlane(["FORWARD PASS", "input → prediction"], 2.6, 0.5, { bg: "#06182c", fg: "#7fe0ff", px: 40, emissive: true, border: "#2a8ac8" }); lfb.position.set(AX.neural, 6.0, 0); scene.add(lfb);
    const lbk = labelPlane(["BACKPROPAGATION", "error → adjust weights"], 2.8, 0.5, { bg: "#241006", fg: "#ffb070", px: 40, emissive: true, border: "#c8742a" }); lbk.position.set(AX.neural, 6.0, 0); scene.add(lbk);
    const tBp = T("including through the development and popularization of backpropagation");
    point(scene, [AX.neural, 6, 6], 0x4aa8ff, 120, 30, 2);
    upd.push((t) => {
      const ph = (t * 0.2) % 1; // 0..0.5 forward, 0.5..1 backward — but the backward wave is only
      // introduced once the narration names backpropagation; before that the network only runs forward.
      const back = t >= tBp - 0.2 && ph >= 0.5;
      const wave = back ? (1 - (ph - 0.5) / 0.5) * 4.2 : (ph / 0.5) * 4.4;
      nodes.forEach((layer, li) => layer.forEach((m, i) => {
        const act = Math.exp(-Math.pow((li - wave) * 1.2, 2)) * (0.45 + 0.55 * (((i * 37 + li * 11) % 10) / 10 > 0.4 ? 1 : 0.4));
        const mm = m.material as THREE.MeshStandardMaterial; mm.emissive.setHex(back ? 0xff8a40 : 0x3ab8ff); mm.emissiveIntensity = 0.25 + act * 3.2;
        if (li === 0) { const px = i % 8, py = Math.floor(i / 8); mm.emissiveIntensity = (digit[py] && digit[py][px] === "1" ? 2.2 : 0.1) * (0.5 + 0.5 * (1 - (back ? 0.5 : 0))); }
        if (li === 4) mm.emissiveIntensity = 0.3 + (i === 7 ? (wave > 3.4 && !back ? 4 : 0.3) : 0.2) + act * 0.6;
      }));
      for (let i = 0; i < PN; i++) { const e = edges[(i * 7 + Math.floor(t * 0.7) * 13) % edges.length]; const u = ((t * 0.5 + i * 0.137) % 1); const a = nodeP[e[0]][e[1]], b = nodeP[e[2]][e[3]]; const uu = back ? 1 - u : u; const lw = e[0] + uu; const vis = Math.abs(lw - wave) < 1.1 ? 1 : 0; pp[i * 3] = a.x + (b.x - a.x) * uu; pp[i * 3 + 1] = a.y + (b.y - a.y) * uu + (vis ? 0 : -50); pp[i * 3 + 2] = a.z + (b.z - a.z) * uu; }
      pgm.attributes.position.needsUpdate = true; pmat.color.setHex(back ? 0xffa860 : 0x9ff0ff);
      lfb.visible = !back; lbk.visible = back;
    });
  }
  /* ===== GPU cluster ===== */
  {
    const x0 = AX.gpu;
    const rg = new THREE.BoxGeometry(0.62, 2.3, 1.1);
    const rackLED = drawTex(128, 256, (c, w, h) => { c.fillStyle = "#101419"; c.fillRect(0, 0, w, h); const r = rng(5); for (let u = 0; u < 12; u++) { c.fillStyle = "#1a2028"; c.fillRect(4, 4 + u * 20, w - 8, 17); for (let k = 0; k < 16; k++) { c.fillStyle = r() > 0.35 ? "#4aff9a" : "#2a6aff"; c.fillRect(10 + k * 7, 10 + u * 20, 3, 3); } c.fillStyle = "#0a0c10"; for (let k = 0; k < 6; k++) c.fillRect(10 + k * 17, 18 + u * 20, 12, 2); } });
    const mats = [0, 1, 2].map(() => { const t = rackLED.clone(); t.needsUpdate = true; t.wrapT = THREE.RepeatWrapping; return t; });
    const rms = mats.map((t) => new THREE.MeshStandardMaterial({ color: 0x14181f, map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1.2, roughness: 0.4, metalness: 0.6 }));
    for (const side of [-1, 1]) for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(rg, [mat(0x14181f), mat(0x14181f), mat(0x14181f), mat(0x14181f), rms[(i + (side > 0 ? 1 : 0)) % 3], mat(0x14181f)]); m.position.set(x0 + side * 2.3, 1.15, 1.5 - i * 0.65); m.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; m.castShadow = true; scene.add(m); }
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 40), new THREE.MeshStandardMaterial({ color: 0x1a2430, roughness: 0.2, metalness: 0.8 })); fl.rotation.x = -Math.PI / 2; fl.position.set(x0, 0.01, -9); scene.add(fl);
    for (let i = 0; i < 14; i++) { for (const dx of [-1, 1]) box(scene, 0.1, 0.05, 1.5, mat(0xffffff, { emissive: 0x6aaaff, emissiveIntensity: 3 }), x0 + dx, 3.3, 0.5 - i * 2.8, false); point(scene, [x0, 3.0, 0.5 - i * 2.8], 0x5aa0ff, 9, 9, 2); }
    box(scene, 4.4, 0.1, 40, mat(0x10141a), x0, 3.4, -9, false);
    for (let k = 0; k < 8; k++) cable([[x0 - 1.4 + k * 0.4, 3.1, 1.5], [x0 - 1.4 + k * 0.4, 3.15, -10], [x0 - 1.4 + k * 0.4, 3.1, -22]], 0.025, mat(k % 2 ? 0xffe040 : 0x30e0ff, { emissive: k % 2 ? 0x886600 : 0x007a8a, emissiveIntensity: 1.5 }), scene, 30);
    // hero GPU card + module
    const card = new THREE.Group(); card.position.set(x0 + 3.6, 0.55, 2.0); scene.add(card); card.rotation.y = -0.4;
    box(card, 1.6, 0.04, 0.6, mat(0x0c1a10, { roughness: 0.4, metalness: 0.4 }), 0, 0, 0);
    box(card, 1.5, 0.22, 0.52, mat(0x1c2026, { metalness: 0.8, roughness: 0.35 }), 0, 0.13, 0);
    for (let i = 0; i < 18; i++) box(card, 1.4, 0.2, 0.012, mat(0x7a8088, { metalness: 1, roughness: 0.3 }), 0, 0.13, -0.24 + i * 0.028);
    const fans: THREE.Group[] = []; [-0.4, 0.4].forEach((dx) => { const f = new THREE.Group(); f.position.set(dx, 0.26, 0.0); card.add(f); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 8, 40), mat(0x111111)); ring.rotation.x = Math.PI / 2; f.add(ring); for (let b = 0; b < 9; b++) { const bl = box(f, 0.2, 0.01, 0.07, mat(0x1a1a1e, { roughness: 0.5 }), 0, 0, 0); bl.position.set(Math.cos((b / 9) * Math.PI * 2) * 0.1, 0, Math.sin((b / 9) * Math.PI * 2) * 0.1); bl.rotation.y = -(b / 9) * Math.PI * 2; bl.rotation.z = 0.3; } fans.push(f); });
    box(card, 0.9, 0.012, 0.06, mat(0xd8b040, { metalness: 1, roughness: 0.3 }), 0, -0.03, 0.31);
    const strip = box(card, 1.5, 0.012, 0.02, mat(0xffffff, { emissive: 0x6aff9a, emissiveIntensity: 3 }), 0, 0.245, 0.27); void strip;
    const mod = new THREE.Group(); mod.position.set(x0 + 3.6, 0.75, -0.4); scene.add(mod);
    box(mod, 1.1, 0.04, 0.95, mat(0x1b5a34, { roughness: 0.4 }), 0, 0, 0); box(mod, 0.5, 0.05, 0.5, mat(0xcfd4da, { metalness: 1, roughness: 0.15 }), 0, 0.045, 0);
    const dieT = drawTex(512, 512, (c, w, h) => { c.fillStyle = "#26303a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#7ab0e0"; c.lineWidth = 1; const r = rng(2); for (let i = 0; i < 200; i++) { c.beginPath(); c.rect(r() * w, r() * h, 10 + r() * 60, 6 + r() * 40); c.stroke(); } for (let i = 0; i < 40; i++) { c.fillStyle = `hsl(${200 + r() * 30},60%,${30 + r() * 20}%)`; c.fillRect(r() * w, r() * h, 20 + r() * 50, 20 + r() * 50); } });
    const dieM = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshStandardMaterial({ map: dieT, metalness: 0.7, roughness: 0.2, emissive: 0x1a4a8a, emissiveMap: dieT, emissiveIntensity: 0.8 })); dieM.rotation.x = -Math.PI / 2; dieM.position.y = 0.0715; mod.add(dieM);
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { for (let l = 0; l < 4; l++) box(mod, 0.2, 0.012, 0.18, mat(0x2a2e34, { metalness: 0.8, roughness: 0.3 }), sx * 0.38, 0.045 + l * 0.014, -0.28 + k * 0.28); }
    point(scene, [x0 + 3.6, 2.0, 1.0], 0xcfe0ff, 40, 7, 2);
    const th = (t: number) => mats.forEach((tx, i) => (tx.offset.y = Math.floor(t * 6 + i * 3) * 0.137));
    upd.push((t) => { th(t); fans.forEach((f, i) => (f.rotation.y = t * 5 * (i ? -1 : 1))); });
  }
  /* ===== Transformer attention ===== */
  {
    const x0 = AX.attn; const toks = ["The", "cat", "sat", "on", "the", "mat", "."]; const n = toks.length;
    const tokM: THREE.Mesh[] = toks.map((s, i) => { const m = labelPlane(s, 1.0, 0.6, { bg: "#0a1c30", fg: "#ffe0a8", px: 160, emissive: true, border: "#3a8ac8" }); m.position.set(x0 + (i - (n - 1) / 2) * 1.25, 1.0, 0); scene.add(m); return m; });
    const layersY = [1.0, 3.2, 5.4];
    layersY.slice(1).forEach((y) => toks.forEach((s, i) => { const m = labelPlane(s, 1.0, 0.6, { bg: "#0a1c30", fg: "#9fd8ff", px: 160, emissive: true, border: "#2a6aa8" }); m.position.set(x0 + (i - (n - 1) / 2) * 1.25, y, 0); scene.add(m); }));
    const arcN = n * n; const arcMs: THREE.Mesh[] = [];
    const tubeMat = () => new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = new THREE.Vector3(x0 + (i - (n - 1) / 2) * 1.25, 1.35, 0), b = new THREE.Vector3(x0 + (j - (n - 1) / 2) * 1.25, 1.35, 0); const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += 0.4 + Math.abs(i - j) * 0.45; mid.z = 0.01; const c = new THREE.QuadraticBezierCurve3(a, mid, b); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 20, 0.03, 6, false), tubeMat()); scene.add(m); arcMs.push(m); }
    void arcN;
    const mg = new THREE.Group(); mg.position.set(x0, 0.01, 1.8); scene.add(mg);
    const cellG = new THREE.BoxGeometry(0.34, 1, 0.34); const cells = new THREE.InstancedMesh(cellG, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, emissive: 0x331800, emissiveIntensity: 0.5 }), n * n); cells.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * n * 3), 3); cells.frustumCulled = false; mg.add(cells);
    const lq = labelPlane(["SELF-ATTENTION", "every word looks at every other word"], 3.8, 0.7, { bg: "#08101a", fg: "#ffe8c0", px: 50, emissive: true, border: "#c8a050" }); lq.position.set(x0, 7.0, 0); scene.add(lq);
    point(scene, [x0, 6, 5], 0x6ab8ff, 90, 20, 2); point(scene, [x0, 2, 3], 0xffd8a0, 40, 12, 2);
    const col = new THREE.Color(); const mm = new THREE.Matrix4(); const q = new THREE.Quaternion();
    const wts = (t: number, i: number, j: number) => { const focus = Math.floor(t * 0.6) % n; const base = Math.exp(-Math.pow((j - ((focus + 3 + i) % n)) * 0.9, 2)) * 0.6 + (i === focus ? 0.8 * Math.exp(-Math.pow((j - 1) * 0.9, 2)) : 0.05) + (i === j ? 0.15 : 0); return Math.min(1, base); };
    upd.push((t) => {
      arcMs.forEach((m, k) => { const i = Math.floor(k / n), j = k % n; const w = wts(t, i, j); (m.material as THREE.MeshBasicMaterial).opacity = w > 0.12 ? w * 0.9 : 0.0; m.scale.set(1, 1, 1); m.visible = w > 0.12; });
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const w = wts(t, i, j); mm.compose(new THREE.Vector3((j - (n - 1) / 2) * 0.4, w * 0.5 + 0.02, (i - (n - 1) / 2) * 0.4), q, new THREE.Vector3(1, Math.max(0.04, w) , 1)); cells.setMatrixAt(i * n + j, mm); col.setHSL(0.09 - w * 0.07, 0.9, 0.2 + w * 0.5); cells.setColorAt(i * n + j, col); }
      cells.instanceMatrix.needsUpdate = true; cells.instanceColor!.needsUpdate = true;
      tokM.forEach((m, i) => (m.position.y = 1.0 + 0.06 * Math.sin(t * 1.5 + i)));
    });
  }
  /* ===== generative AI ===== */
  {
    const x0 = AX.gen;
    const imgS = new Screen(512, 384), chatS = new Screen(512, 384), musS = new Screen(512, 384);
    const mkScr = (dx: number, dz: number, ry: number, s: Screen, label: string) => { const g = new THREE.Group(); g.position.set(x0 + dx, 1.9, dz); g.rotation.y = ry; scene.add(g); box(g, 2.7, 2.1, 0.08, mat(0x10141a, { metalness: 0.6, roughness: 0.4 }), 0, 0, -0.05); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.56, 1.92), s.material(1.15)); g.add(m); const l = labelPlane(label, 2.2, 0.3, { bg: "#08101a", fg: "#9fe0ff", px: 42, emissive: true, border: "#2a6aa8" }); l.position.set(0, -1.3, 0.02); g.add(l); };
    mkScr(-3.2, -3.0, 0.5, imgS, "IMAGES"); mkScr(0, -3.6, 0, chatS, "CONVERSATION"); mkScr(3.2, -3.0, -0.5, musS, "MUSIC");
    const dsk = makeDesk(1.7, 0.8, 0.76, M.walnut()); dsk.position.set(x0, 0, 0.5); scene.add(dsk);
    const lk = makeKeyboard(0.38, 0.14, 0x9aa0a8, 4); lk.position.set(x0, 0.78, 0.5); scene.add(lk);
    const user = makePerson({ outfit: "modern", top: 0x4a3f63, bottom: 0x1f2733, accent: 0x8ad0ff, hair: 0x120d0b, hairStyle: "ponytail", skin: 0x9a6242, female: true, lower: "jeans", shoe: "sneakers", accessories: ["headphones", "watch"] }); user.group.position.set(x0, 0, 1.4); user.group.rotation.y = Math.PI; scene.add(user.group);
    const chr = makeChair(0x2a2a30); chr.position.set(x0, 0, 1.0); chr.rotation.y = Math.PI; scene.add(chr);
    spot(x0, 6, 4, x0, 1.5, -2, 0xcfe4ff, 420, 0.9); point(scene, [x0, 3.5, -1], 0x5aa0ff, 60, 14, 2);
    const tAsk = T("You could ask questions"), tPub = T("ChatGPT brought conversational generative AI");
    const prompt = "Explain how a transformer works, simply.", reply = "A transformer reads all the words together and learns which ones matter to each other — so it can predict what comes next.";
    let lastF = -1;
    upd.push((t) => {
      user.idle(t); tgt.set(x0 + 0.1 * Math.sin(t * 6), 0.84, 0.5); reachArm(user, "R", tgt);
      const f = Math.floor(t * 12); if (f === lastF) return; lastF = f;
      // image: denoise a landscape
      const u = ((t - tPub) % 9) / 9;
      imgS.draw((c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#2a5aa8"); g.addColorStop(0.6, "#f4b068"); g.addColorStop(1, "#2a3a2a"); c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.fillStyle = "#ffe8b0"; c.beginPath(); c.arc(360, 160, 40, 0, 7); c.fill(); c.fillStyle = "#3a4a5a"; c.beginPath(); c.moveTo(0, 260); c.lineTo(120, 150); c.lineTo(220, 240); c.lineTo(330, 120); c.lineTo(512, 270); c.lineTo(512, 384); c.lineTo(0, 384); c.fill(); c.fillStyle = "#1e2a22"; c.fillRect(0, 300, w, 84);
        const noise = 1 - Math.min(1, u * 1.15), r2 = rng(f); c.globalAlpha = noise; for (let i = 0; i < 2600 * noise + 100; i++) { const v = Math.floor(r2() * 255); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(r2() * w, r2() * h, 6, 6); } c.globalAlpha = 1;
      });
      chatS.draw((c, w, h) => {
        c.fillStyle = "#0e131a"; c.fillRect(0, 0, w, h); c.fillStyle = "#1c2836"; c.fillRect(24, 24, 380, 70); c.fillStyle = "#e8f0ff"; c.font = "bold 20px sans-serif";
        const typed = Math.min(prompt.length, Math.floor(Math.max(0, t - tAsk) * 14)); c.fillText(prompt.slice(0, typed).slice(0, 36), 38, 56); if (typed > 36) c.fillText(prompt.slice(36, typed), 38, 82);
        const rtyped = Math.max(0, Math.floor((t - tAsk - 3.2) * 22)); c.fillStyle = "#2a3a2a"; if (rtyped > 0) c.fillRect(110, 120, 380, 230); c.fillStyle = "#c8ffd0"; c.font = "18px sans-serif";
        const words = reply.slice(0, rtyped).match(/.{1,34}(\s|$)/g) || []; words.forEach((l, i) => c.fillText(l, 124, 152 + i * 28));
      });
      musS.draw((c, w, h) => { c.fillStyle = "#12081c"; c.fillRect(0, 0, w, h); for (let i = 0; i < 64; i++) { const a = 20 + 130 * Math.abs(Math.sin(i * 0.35 + t * 3) * Math.sin(i * 0.13 + t * 1.3)); c.fillStyle = `hsl(${280 + i * 1.2},80%,${50 + a / 4}%)`; c.fillRect(20 + i * 7.4, h / 2 - a, 5, a * 2); } c.fillStyle = "#e0c8ff"; c.font = "bold 22px sans-serif"; c.fillText("♪ new melody · 92 bpm", 20, 40); });
    });
  }
  // a cable trunk runs along the floor linking the era stations
  cable([[AX.turing + 2, 0.04, 2.8], [AX.dart, 0.04, 3.1], [AX.perc - 1, 0.04, 2.8], [AX.winter, 0.04, 3.1], [AX.neural - 4, 0.04, 2.8], [AX.gpu - 3, 0.04, 3.0], [AX.attn - 2, 0.04, 2.8], [AX.gen - 3, 0.04, 3.0]], 0.035, mat(0x141a22, { roughness: 0.5, metalness: 0.4 }), scene, 80);
  cable([[AX.turing + 2, 0.09, 2.95], [AX.dart, 0.09, 3.25], [AX.perc - 1, 0.09, 2.95], [AX.winter, 0.09, 3.25], [AX.neural - 4, 0.09, 2.95], [AX.gpu - 3, 0.09, 3.15], [AX.attn - 2, 0.09, 2.95], [AX.gen - 3, 0.09, 3.15]], 0.014, mat(0x2a6aa8, { emissive: 0x1a4a7a, emissiveIntensity: 0.7, roughness: 0.4 }), scene, 80);
  const dust = makeDust(500, new THREE.Vector3(160, 8, 40), new THREE.Vector3(58, 3, -8), 0.02, 0xcfe4ff, 0.3, 0.03, 7); scene.add(dust.points); dust.points.frustumCulled = false;
  shadowAll(scene);
  return { scene, update(t, cam) { dust.update(t); upd.forEach((f) => f(t, cam)); } };
}
void sstep;
