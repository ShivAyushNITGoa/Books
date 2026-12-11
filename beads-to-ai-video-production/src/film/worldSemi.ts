import * as THREE from "three";
import { World, ENV, makeDust, makeShaft, glowSprite } from "./world";
import { texWood, texPlaster, drawTex, texGround } from "./tex";
import { M, shadowAll, makeVacuumTube, makeTransistorCan, makeChip, makeDie } from "./assets";
import { makePerson, reachArm, makeHand } from "./chars";
import { box, cyl, point, labelPlane, makeDesk, makeWindow, makeRoom, instanced, mx, cable, Screen, makeCRT, makeKeyboard, makeChair, makeBooks, emis, flicker } from "./kit";
import { POI } from "./rig";
import { mat, sstep, rng } from "./util";

/* ============================ SEMICONDUCTOR STUDIO ============================ */
export const SX = { tubes: 0, transistor: 7, compare: 14, ic: 21, wafer: 28, cpu: 35 };
export const POI_SEMI: Record<string, POI> = {
  tubeWall: { c: [SX.tubes, 1.4, -1.6], r: 4.6, az: 0.2, hgt: 0.2, fov: 36 },
  tube: { c: [SX.tubes, 0.95, 0], r: 1.9, az: 0.35, hgt: 0.3, fov: 30 },
  tubeMacro: { c: [SX.tubes, 0.75, 0], r: 0.75, az: 0.2, hgt: 0.2, fov: 28 },
  tubeOrbit: { c: [SX.tubes, 0.95, 0], r: 2.2, az: 0.0, hgt: 0.3, fov: 32 },
  tr: { c: [SX.transistor, 0.8, 0], r: 1.9, az: 0.4, hgt: 0.4, fov: 30 },
  trMacro: { c: [SX.transistor, 0.62, 0.0], r: 1.15, az: 0.3, hgt: 0.35, fov: 28 },
  trScopes: { c: [SX.transistor + 1.5, 1.0, -0.5], r: 2.0, az: -0.3, hgt: 0.2, fov: 32 },
  compare: { c: [SX.compare, 0.7, 0], r: 3.0, az: 0.2, hgt: 0.5, fov: 34 },
  compareLow: { c: [SX.compare, 0.85, 0], r: 3.0, az: -0.25, hgt: 0.3, fov: 34 },
  ic: { c: [SX.ic, 0.8, 0], r: 2.6, az: 0.3, hgt: 0.6, fov: 32 },
  icChip: { c: [SX.ic, 0.62, 0.2], r: 1.0, az: 0.25, hgt: 0.35, fov: 28 },
  kilby: { c: [SX.ic + 1.8, 0.25, 0], r: 0.9, az: 0.3, hgt: 0.3, fov: 28 },
  icLayers: { c: [SX.ic + 1.8, 0.95, 0], r: 1.8, az: 0.4, hgt: 0.4, fov: 30 },
  wafer: { c: [SX.wafer, 0.9, 0], r: 2.3, az: 0.3, hgt: 0.5, fov: 30 },
  waferTop: { c: [SX.wafer, 0.8, 0], r: 1.4, az: 0.1, hgt: 0.2, fov: 28 },
  waferMacro: { c: [SX.wafer + 0.35, 0.78, 0.1], r: 0.7, az: 0.2, hgt: 0.15, fov: 26 },
  cleanroom: { c: [SX.wafer, 1.4, -1], r: 6, az: 0.5, hgt: 0.8, fov: 38 },
  cpu: { c: [SX.cpu, 0.75, 0], r: 1.9, az: 0.3, hgt: 0.35, fov: 30 },
  cpuMacro: { c: [SX.cpu, 0.7, 0.0], r: 0.85, az: 0.3, hgt: 0.3, fov: 26 },
  finger: { c: [SX.cpu + 1.5, 0.85, -0.4], r: 1.0, az: 0.1, hgt: 0.2, fov: 28 },
  room: { c: [SX.cpu + 2.5, 1.2, -4], r: 7, az: 0.1, hgt: 0.6, fov: 38 },
};

export function buildSemi(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x06080c);
  scene.environment = ENV.room!;
  scene.environmentIntensity = 0.3;
  scene.fog = new THREE.Fog(0x06080c, 7, 30);
  const bench = new THREE.Mesh(new THREE.PlaneGeometry(80, 14), new THREE.MeshStandardMaterial({ color: 0x0d1118, roughness: 0.36, metalness: 0.6 }));
  bench.rotation.x = -Math.PI / 2; bench.position.set(18, 0.0, -1); bench.receiveShadow = true; scene.add(bench);
  scene.add(new THREE.HemisphereLight(0x6a88b8, 0x080808, 0.35));
  const softbox = (x: number, color: number, inten = 380) => {
    const s = new THREE.SpotLight(color, inten * 0.12, 24, 0.7, 0.8, 2); s.position.set(x + 1.2, 4.0, 3.0); s.target.position.set(x, 0.6, 0); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); scene.add(s, s.target);
    const r = new THREE.PointLight(0x4a7ad0, 4, 6, 2); r.position.set(x - 1.5, 1.2, -1.5); scene.add(r);
  };
  [SX.tubes, SX.transistor, SX.compare, SX.ic, SX.wafer, SX.cpu].forEach((x, i) => softbox(x, i === 4 ? 0xffe0b0 : 0xfff0e0, i === 4 ? 150 : i === 5 ? 200 : i === 2 ? 260 : 380));
  const pedestal = (x: number, w = 2.2) => { cyl(scene, w / 2, w / 2 + 0.05, 0.12, mat(0x1a1f28, { metalness: 0.8, roughness: 0.25 }), x, 0.06, 0, 48); };
  [SX.tubes, SX.transistor, SX.compare, SX.ic, SX.wafer, SX.cpu].forEach((x) => pedestal(x));
  /* tubes: wall + hero + electron stream */
  const tg = new THREE.CylinderGeometry(0.02, 0.02, 0.09, 10), tcap = new THREE.SphereGeometry(0.02, 10, 6);
  const tm: THREE.Matrix4[] = [], tm2: THREE.Matrix4[] = [];
  for (let r = 0; r < 16; r++) for (let c = 0; c < 40; c++) { const x = SX.tubes - 3.0 + c * 0.155, y = 0.3 + r * 0.22; tm.push(mx(x, y, -2.2)); tm2.push(mx(x, y + 0.05, -2.2)); }
  const wallT = instanced(tg.clone().scale(2.6, 2.6, 2.6), new THREE.MeshStandardMaterial({ color: 0x221008, emissive: 0xff7a22, emissiveIntensity: 1.2, transparent: true, opacity: 0.85, roughness: 0.2 }), tm);
  const wallC = instanced(tcap.clone().scale(2.6, 2.6, 2.6), new THREE.MeshStandardMaterial({ color: 0x221008, emissive: 0xff6a18, emissiveIntensity: 1.0, roughness: 0.3 }), tm2);
  scene.add(wallT, wallC);
  box(scene, 6.5, 4.0, 0.12, mat(0x1b2128, { metalness: 0.5, roughness: 0.5 }), SX.tubes, 1.8, -2.35);
  const hero = makeVacuumTube(); hero.group.scale.setScalar(9); hero.group.position.set(SX.tubes, 0.12, 0); scene.add(hero.group);
  const elN = 160, elPos = new Float32Array(elN * 3);
  const elGeo = new THREE.BufferGeometry(); elGeo.setAttribute("position", new THREE.BufferAttribute(elPos, 3));
  const els = new THREE.Points(elGeo, new THREE.PointsMaterial({ color: 0x8ad0ff, size: 0.03, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, map: (glowSprite(0xffffff, 1).material as THREE.SpriteMaterial).map, alphaTest: 0.01 })); els.frustumCulled = false; scene.add(els);
  const tubeLabel = labelPlane(["VACUUM TUBE", "hot filament · grid · plate"], 1.5, 0.3, { bg: "#0b1c2c", fg: "#ffd0a0", px: 40, emissive: true }); tubeLabel.position.set(SX.tubes + 1.5, 1.5, 0.5); scene.add(tubeLabel);
  /* transistor: giant point-contact device */
  const tr = new THREE.Group(); tr.position.set(SX.transistor, 0.12, 0); scene.add(tr);
  box(tr, 0.7, 0.12, 0.7, mat(0x2a2a2e, { metalness: 0.7, roughness: 0.4 }), 0, 0.06, 0);
  box(tr, 0.34, 0.1, 0.34, mat(0x9aa4a8, { metalness: 1, roughness: 0.22 }), 0, 0.17, 0); // germanium block
  const wedge = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 3), mat(0xcfc6a8, { roughness: 0.4 })); wedge.position.set(0, 0.4, 0); wedge.rotation.set(0, 0, Math.PI); wedge.scale.set(1, 1, 0.6); tr.add(wedge);
  const c1 = cyl(tr, 0.004, 0.012, 0.3, mat(0xe0b040, { metalness: 1, roughness: 0.25 }), -0.05, 0.37, 0, 8); c1.rotation.z = -0.25; c1.position.set(-0.025, 0.32, 0);
  const c2 = cyl(tr, 0.004, 0.012, 0.3, mat(0xe0b040, { metalness: 1, roughness: 0.25 }), 0.05, 0.37, 0, 8); c2.rotation.z = 0.25; c2.position.set(0.025, 0.32, 0);
  box(tr, 0.04, 0.18, 0.04, mat(0xd8d8e0, { metalness: 1, roughness: 0.3 }), 0, 0.12, 0.2);
  const lead = (x: number, color: number) => { cable([[x, 0.38, 0], [x * 1.8, 0.55, 0.06], [x * 2.6, 0.14, 0.3]], 0.006, color, tr, 20, 0.3); };
  lead(-0.05, 0xd0a030); lead(0.05, 0xd0a030);
  const clipM = mat(0xb8b8c0, { metalness: 1, roughness: 0.3 });
  box(tr, 0.04, 0.3, 0.02, clipM, 0, 0.45, -0.15);
  const eN = 120, ePos = new Float32Array(eN * 3);
  const eGeo = new THREE.BufferGeometry(); eGeo.setAttribute("position", new THREE.BufferAttribute(ePos, 3));
  const ePts = new THREE.Points(eGeo, new THREE.PointsMaterial({ color: 0x7cf0ff, size: 0.018, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, map: (glowSprite(0xffffff, 1).material as THREE.SpriteMaterial).map, alphaTest: 0.01 })); ePts.frustumCulled = false; tr.add(ePts);
  const scopeIn = new Screen(256, 160), scopeOut = new Screen(256, 160);
  [[scopeIn, -0.4, "INPUT (weak)"], [scopeOut, 0.5, "OUTPUT (amplified)"]].forEach(([sc, x, label]) => {
    const g = new THREE.Group(); g.position.set(SX.transistor + 1.7 + (x as number), 1.2 + ((x as number) > 0 ? 0.0 : -0.25), -0.5); scene.add(g);
    box(g, 0.8, 0.52, 0.06, M.iron(), 0, 0, -0.03);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.46), (sc as Screen).material(1.2)); g.add(m);
    const l = labelPlane(label as string, 0.7, 0.1, { bg: "#0b1c2c", fg: "#9fe0ff", px: 40, emissive: true }); l.position.set(0, -0.31, 0.01); g.add(l);
  });
  const trLabel = labelPlane(["POINT-CONTACT TRANSISTOR", "Bell Laboratories · Dec 1947"], 1.7, 0.3, { bg: "#0b1c2c", fg: "#ffe0a8", px: 38, emissive: true }); trLabel.position.set(SX.transistor - 0.3, 1.5, 0.6); scene.add(trLabel);
  /* compare: tube vs transistor can vs chip on a ruler */
  const cmp = new THREE.Group(); cmp.position.set(SX.compare, 0.12, 0); scene.add(cmp);
  const t2 = makeVacuumTube(); t2.group.scale.setScalar(7); t2.group.position.set(-1.0, 0, 0); cmp.add(t2.group);
  const tc = makeTransistorCan(); tc.scale.setScalar(55); tc.position.set(0.0, 0.14, 0); cmp.add(tc);
  // brushed (not mirror) finish so the can stops blowing out under the softbox
  const brushed = mat(0xb9c0c7, { metalness: 0.85, roughness: 0.42 });
  tc.traverse((o) => { const mm = o as THREE.Mesh; if (!mm.isMesh) return; const g = mm.geometry as THREE.CylinderGeometry; if (g.type === "SphereGeometry" || (g.parameters && (g.parameters.radiusTop ?? 0) > 0.001)) mm.material = brushed; });
  const ch = makeChip(0.04, 0.012, 7); ch.scale.setScalar(16); ch.position.set(0.9, 0.08, 0); cmp.add(ch);
  const ruler = labelPlane(["0 ─────── 5 ─────── 10 cm"], 3.2, 0.12, { bg: "#c9a468", px: 34 }); ruler.rotation.x = -Math.PI / 2; ruler.position.set(0, 0.002, 0.7); cmp.add(ruler);
  ["VACUUM TUBE", "TRANSISTOR", "INTEGRATED CIRCUIT"].forEach((s, i) => { const l = labelPlane(s, 0.78, 0.12, { bg: "#0b1c2c", fg: "#ffe0a8", px: 36, emissive: true }); l.position.set(-1.0 + i * 0.95, 1.45 - i * 0.2, 0.3); cmp.add(l); });
  /* IC: discrete components merge into a chip; Kilby bar and Noyce layers */
  const ic = new THREE.Group(); ic.position.set(SX.ic, 0.12, 0); scene.add(ic);
  box(ic, 1.5, 0.03, 0.9, mat(0x1d6a3a, { roughness: 0.5 }), -0.1, 0.015, 0); // PCB
  const parts: { m: THREE.Mesh; from: THREE.Vector3; to: THREE.Vector3; k: number }[] = [];
  const rp = rng(8);
  for (let i = 0; i < 14; i++) {
    const kind = i % 3;
    const m = kind === 0 ? cyl(ic, 0.03, 0.03, 0.12, mat(0xb98a4a, { roughness: 0.6 }), 0, 0, 0, 12, "x") : kind === 1 ? cyl(ic, 0.05, 0.05, 0.1, mat(0x2a6aa8, { roughness: 0.4, metalness: 0.4 }), 0, 0, 0, 14) : cyl(ic, 0.05, 0.05, 0.09, M.steel(), 0, 0, 0, 14);
    const from = new THREE.Vector3(-0.8 + (i % 7) * 0.2, 0.08, -0.3 + Math.floor(i / 7) * 0.5 + (rp() - 0.5) * 0.1);
    parts.push({ m, from, to: new THREE.Vector3(0.95 + (rp() - 0.5) * 0.05, 0.1, (rp() - 0.5) * 0.12), k: i / 14 });
  }
  const bigChip = makeChip(0.04, 0.012, 8); bigChip.scale.setScalar(14); bigChip.position.set(0.95, 0.08, 0); ic.add(bigChip);
  const kilby = new THREE.Group(); kilby.position.set(1.8, 0.1, 0.0); ic.add(kilby);
  box(kilby, 0.5, 0.025, 0.12, mat(0x7a7f86, { metalness: 0.9, roughness: 0.35 }), 0, 0.012, 0);
  for (let i = 0; i < 5; i++) { box(kilby, 0.02, 0.02, 0.06, mat(0x2a2a2a, { roughness: 0.4 }), -0.18 + i * 0.09, 0.03, 0); cable([[-0.18 + i * 0.09, 0.04, 0], [-0.14 + i * 0.09, 0.09, 0.05], [-0.1 + i * 0.09, 0.03, 0.0]], 0.003, 0xd8b040, kilby, 10, 0.3); }
  const layers = [[0x6a737c, "SILICON"], [0x9fd8ff, "OXIDE (SiO₂)"], [0xd8a030, "ALUMINIUM TRACES"]];
  const stack = new THREE.Group(); stack.position.set(SX.ic + 1.9, 0.5, 0.9); scene.add(stack);
  layers.forEach(([c, l], i) => { const b = box(stack, 0.7, 0.04, 0.7, mat(c as number, { metalness: i === 2 ? 1 : 0.4, roughness: 0.3, transparent: i === 1, opacity: i === 1 ? 0.6 : 1 }), 0, i * 0.2, 0); void b; const t = labelPlane(l as string, 0.5, 0.07, { bg: "#0b1c2c", fg: "#ffe0a8", px: 30, emissive: true }); t.position.set(0.0, i * 0.2 + 0.07, 0.4); stack.add(t); });
  /* wafer */
  const wf = new THREE.Group(); wf.position.set(SX.wafer, 0.15, 0); scene.add(wf);
  const waferTex = drawTex(1024, 1024, (c, w, h) => {
    c.fillStyle = "#59606c"; c.fillRect(0, 0, w, h);
    const n = 28, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const cx = (x + 0.5) * s - w / 2, cy = (y + 0.5) * s - h / 2; if (Math.hypot(cx, cy) > w / 2 - s * 0.7) continue; const hue = 200 + ((x * 11 + y * 7) % 50); c.fillStyle = `hsl(${hue},45%,${38 + ((x + y) % 3) * 6}%)`; c.fillRect(x * s + 2, y * s + 2, s - 4, s - 4); c.fillStyle = "rgba(255,255,255,0.18)"; c.fillRect(x * s + 5, y * s + 5, s - 12, 3); }
  });
  const waferM = new THREE.MeshPhysicalMaterial({ map: waferTex, metalness: 0.35, roughness: 0.68, iridescence: 0.4, iridescenceIOR: 1.6, clearcoat: 0.1 });
  const wDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.015, 96), [mat(0x8a909a, { metalness: 1, roughness: 0.3 }), waferM, mat(0x8a909a, { metalness: 1, roughness: 0.3 })]);
  wDisc.rotation.x = 0.32; wDisc.position.y = 0.55; wDisc.castShadow = true; wf.add(wDisc);
  // flat cut of the wafer is implied by the texture; holder ring + stand
  cyl(wf, 0.64, 0.64, 0.02, M.steel(), 0, 0.5, 0, 64); cyl(wf, 0.05, 0.05, 0.5, M.steel(), 0, 0.25, 0, 12);
  // a slotted wafer cassette and solvent jars dress the cleanroom bench
  const cass = new THREE.Group(); cass.position.set(SX.wafer - 1.35, 0.02, -0.75); scene.add(cass);
  box(cass, 0.55, 0.04, 0.4, mat(0xd8dde2, { roughness: 0.4 }), 0, 0.02, 0); box(cass, 0.55, 0.04, 0.4, mat(0xd8dde2, { roughness: 0.4 }), 0, 0.34, 0);
  for (const sx of [-0.25, 0.25]) box(cass, 0.04, 0.34, 0.4, mat(0xc8ced4, { roughness: 0.4 }), sx, 0.19, 0);
  for (let i = 0; i < 5; i++) { const w = cyl(cass, 0.16, 0.16, 0.008, mat(0x9aa4ae, { metalness: 0.9, roughness: 0.25 }), -0.18 + i * 0.09, 0.19, 0, 28, "x"); w.rotation.z = Math.PI / 2; }
  for (let i = 0; i < 3; i++) { cyl(scene, 0.05, 0.05, 0.16, mat(0xb8c8d0, { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.75 }), SX.ic - 1.1 + i * 0.16, 0.2, 0.55, 14); cyl(scene, 0.052, 0.052, 0.03, M.steel(), SX.ic - 1.1 + i * 0.16, 0.29, 0.55, 14); }
  const cleanLight = new THREE.PointLight(0xffb040, 1.1, 14, 2); cleanLight.position.set(SX.wafer, 3, 1); scene.add(cleanLight);
  const bunny: ReturnType<typeof makePerson>[] = [];
  [-2.6, 2.8].forEach((dx, i) => { const p = makePerson({ outfit: "cleanroom", top: 0xe9edf0, bottom: 0xdfe5e8, accent: i ? 0x6ab8ff : 0xffc46a, skin: 0xd8c8b8, female: i === 1, build: i ? "petite" : "broad", accessories: ["badge"] } as any); p.group.position.set(SX.wafer + dx, 0, -0.6 - i * 0.4); p.group.rotation.y = dx > 0 ? -0.6 : 0.6; scene.add(p.group); bunny.push(p); });
  for (let i = 0; i < 5; i++) { box(scene, 1.4, 1.1, 0.8, mat(0x2a2e34, { metalness: 0.6, roughness: 0.4 }), SX.wafer - 4 + i * 2, 0.55, -3.2); box(scene, 1.2, 0.5, 0.05, mat(0xffe2b8, { emissive: 0xffb040, emissiveIntensity: 0.22 }), SX.wafer - 4 + i * 2, 0.9, -2.76); }
  /* CPU: 4004 on a fingertip, with ENIAC's room as a ghost behind */
  const cp = new THREE.Group(); cp.position.set(SX.cpu, 0.12, 0); scene.add(cp);
  const chip4004 = makeChip(0.05, 0.012, 8); chip4004.scale.setScalar(12); chip4004.position.set(0, 0.2, 0); cp.add(chip4004);
  const die = makeDie(0.2); die.group.scale.setScalar(2.1); die.group.position.set(0, 0.58, 0); die.group.rotation.x = -0.3; cp.add(die.group);
  const lab4004 = labelPlane(["INTEL 4004 · 1971", "2,300 transistors · 4-bit CPU"], 1.7, 0.3, { bg: "#0b1c2c", fg: "#ffe0a8", px: 36, emissive: true }); lab4004.position.set(0, 1.25, 0.4); cp.add(lab4004);
  const hand = makeHand(0xcf9a72, 0x2a3a5a); hand.group.scale.setScalar(3.6); hand.group.position.set(SX.cpu + 1.65, 0.55, -0.5); hand.group.rotation.set(0, -1.2, 0.1); scene.add(hand.group);
  const tinyChip = makeChip(0.05, 0.012, 8); tinyChip.scale.setScalar(4); tinyChip.position.set(SX.cpu + 1.5, 0.85, -0.4); scene.add(tinyChip);
  point(scene, [SX.cpu, 2.4, 1.6], 0xffe6c0, 18, 9, 2); point(scene, [SX.cpu + 1.4, 1.8, 0.8], 0x9fd0ff, 8, 7, 2);
  { const cs = new THREE.SpotLight(0xfff2d8, 55, 14, 0.4, 0.6, 2); cs.position.set(SX.cpu - 1.4, 4.2, 2.2); cs.target.position.set(SX.cpu, 0.55, 0); scene.add(cs, cs.target); const tray = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.016, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9fd0ff).multiplyScalar(0.7) })); tray.rotation.x = Math.PI / 2; tray.position.set(SX.cpu, 0.35, 0); scene.add(tray); }
  const room = new THREE.Mesh(new THREE.BoxGeometry(14, 3, 7), new THREE.MeshBasicMaterial({ color: 0x3a6aa8, wireframe: true, transparent: true, opacity: 0.25 }));
  room.position.set(SX.cpu + 2.5, 1.5, -6.5); scene.add(room);
  for (let i = 0; i < 36; i++) box(scene, 0.8, 2.2, 0.6, mat(0x1a2a3a, { metalness: 0.4, roughness: 0.4, transparent: true, opacity: 0.6 }), SX.cpu - 3.5 + (i % 18) * 0.75 + 1, 1.1, -9 + Math.floor(i / 18) * 5.5);
  shadowAll(scene);
  const dust = makeDust(180, new THREE.Vector3(50, 4, 12), new THREE.Vector3(18, 1.8, -1), 0.012, 0xcfe4ff, 0.35, 0.02, 12); scene.add(dust.points); dust.points.frustumCulled = false;
  const tgt = new THREE.Vector3();
  return {
    scene,
    update(t) {
      dust.update(t);
      const gate = 0.5 + 0.5 * Math.sin(t * 2.2);
      hero.setGlow(0.75 + 0.2 * Math.sin(t * 3));
      t2.setGlow(0.75);
      // electrons: filament (y~0.09*9) up to the plate, only while the grid is "on"
      for (let i = 0; i < elN; i++) {
        const u = (t * 0.9 + i / elN) % 1;
        const a = i * 2.399;
        const on = gate > 0.45 ? 1 : 0;
        const r = 0.04 + u * 0.05;
        elPos[i * 3] = SX.tubes + Math.cos(a) * r * (on ? 1 : 0.2); elPos[i * 3 + 1] = 0.12 + 0.25 + u * 0.7 * on - (on ? 0 : 0.5 + (i % 5) * 0.1); elPos[i * 3 + 2] = Math.sin(a) * r;
      }
      elGeo.attributes.position.needsUpdate = true;
      // transistor electrons flow emitter → collector, density follows the base signal
      const sig = 0.5 + 0.5 * Math.sin(t * 2.4);
      for (let i = 0; i < eN; i++) {
        const u = (t * 0.6 + i / eN) % 1, on = (i / eN) < sig ? 1 : 0.06;
        const x = -0.2 + u * 0.4;
        ePos[i * 3] = x * on + (on < 0.5 ? -0.25 : 0); ePos[i * 3 + 1] = 0.225 + Math.sin(u * Math.PI) * 0.02; ePos[i * 3 + 2] = Math.sin(i * 7.3) * 0.04 * on;
      }
      eGeo.attributes.position.needsUpdate = true;
      scopeIn.draw((c, w, h) => { c.fillStyle = "#031a10"; c.fillRect(0, 0, w, h); c.strokeStyle = "#5dffa8"; c.lineWidth = 3; c.beginPath(); for (let x = 0; x < w; x++) { const y = h / 2 + Math.sin((x / w) * 14 + t * 3) * 14; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
      scopeOut.draw((c, w, h) => { c.fillStyle = "#031a10"; c.fillRect(0, 0, w, h); c.strokeStyle = "#ffe05d"; c.lineWidth = 3; c.beginPath(); for (let x = 0; x < w; x++) { const y = h / 2 + Math.sin((x / w) * 14 + t * 3) * 60; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
      // IC: parts glide from the board into the chip and the board dims
      const u0 = (t * 0.18) % 1;
      parts.forEach((p) => { const u = Math.min(1, Math.max(0, u0 * 1.6 - p.k * 0.6)); const e = u * u * (3 - 2 * u); p.m.position.lerpVectors(p.from, p.to, e); p.m.position.y += Math.sin(e * Math.PI) * 0.3; p.m.scale.setScalar(1 - 0.9 * e); });
      stack.children.forEach((c, i) => { if (c.type === "Mesh") c.position.y = Math.floor(i / 2) * (0.2 + 0.08 * Math.sin(t * 0.8)); });
      wDisc.rotation.y = t * 0.35;
      die.update(t);
      cp.rotation.y = Math.sin(t * 0.3) * 0.3;
      bunny.forEach((p, i) => { p.idle(t + i); tgt.set(SX.wafer + (i ? 0.7 : -0.7), 0.95, 0.1); reachArm(p, "R", tgt); });
      hand.pose(0.0, 1, 0.3);
    },
  };
}

/* ============================ PERSONAL COMPUTER ERA ============================ */
export const PX = { garage: 0, home: 12, office: 24, mac: 36 };
export const POI_PC: Record<string, POI> = {
  garage: { c: [PX.garage, 1.3, -1], r: 5.5, az: 0.35, hgt: 0.9, fov: 38 },
  altair: { c: [PX.garage, 1.05, -1.5], r: 1.5, az: 0.25, hgt: 0.25, fov: 30 },
  altairSwitches: { c: [PX.garage, 1.0, -1.28], r: 0.65, az: 0.1, hgt: 0.2, fov: 26 },
  mag: { c: [PX.garage - 0.8, 0.95, -1.2], r: 0.9, az: 0.1, hgt: 0.6, fov: 28 },
  hobbyist: { c: [PX.garage, 1.4, -1.8], r: 2.6, az: 0.35, hgt: 0.1, fov: 34 },
  bench: { c: [PX.garage + 1.6, 1.0, -1.7], r: 2.4, az: -0.3, hgt: 0.5, fov: 32 },
  home: { c: [PX.home, 1.2, -1], r: 5.5, az: 0.3, hgt: 0.8, fov: 38 },
  apple: { c: [PX.home, 1.0, -1.7], r: 1.5, az: 0.2, hgt: 0.3, fov: 30 },
  appleScreen: { c: [PX.home, 1.18, -1.8], r: 0.8, az: 0.05, hgt: 0.1, fov: 28 },
  kid: { c: [PX.home - 0.1, 1.2, -1.2], r: 2.6, az: 0.5, hgt: 0.2, fov: 34 },
  office: { c: [PX.office, 1.3, -2], r: 7.5, az: 0.35, hgt: 1.3, fov: 38 },
  ibm: { c: [PX.office + 0.28, 1.0, -3.4], r: 1.6, az: 0.2, hgt: 0.35, fov: 30 },
  ibmScreen: { c: [PX.office + 0.28, 0.95, -3.4], r: 1.0, az: -0.5, hgt: 0.55, fov: 28 },
  officeRows: { c: [PX.office, 1.0, -6], r: 9, az: -0.2, hgt: 1.0, fov: 36 },
  mac: { c: [PX.mac, 1.0, -1.25], r: 1.3, az: 0.25, hgt: 0.3, fov: 30 },
  macScreen: { c: [PX.mac, 0.98, -1.12], r: 0.5, az: 0.0, hgt: 0.05, fov: 26 },
  macRoom: { c: [PX.mac, 1.2, -1], r: 4.1, az: 0.4, hgt: 0.6, fov: 38 },
  macMouse: { c: [PX.mac + 0.4, 0.8, -0.9], r: 0.55, az: 0.1, hgt: 0.45, fov: 28 },
  macUser: { c: [PX.mac, 1.35, -0.2], r: 2.2, az: 0.55, hgt: 0.1, fov: 34 },
};
const PCDESK = 0.76;
export function buildPC(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c0a0a);
  scene.environment = ENV.warm!;
  scene.environmentIntensity = 0.35;
  scene.fog = new THREE.Fog(0x0c0a0a, 9, 40);
  const mk = (cx: number, w: number, d: number, wallM: THREE.Material, floorM: THREE.Material, ceilM: THREE.Material) => { const r = makeRoom(w, d, 3.2, wallM, floorM, ceilM); r.position.set(cx, 0, -d / 2 + 1.6); scene.add(r); };
  mk(PX.garage, 10.5, 7.5, mat(0xffffff, { map: texPlaster(0x9a9484, 4, [3, 1]), roughness: 0.95 }), mat(0x6a6a68, { roughness: 0.9 }), mat(0x5a5650, { roughness: 1 }));
  mk(PX.home, 10.5, 7.5, mat(0xffffff, { map: texWood(0x7a4a28, 6, [4, 1], 12), roughness: 0.7 }), mat(0xb8662a, { roughness: 1 }), mat(0xc9bfa6, { roughness: 1 }));
  mk(PX.office, 11.5, 14, mat(0xcfcab8, { roughness: 0.95 }), mat(0x6a707a, { roughness: 0.9 }), mat(0xd6d2c4, { roughness: 1 }));
  mk(PX.mac, 10.5, 7.5, mat(0xeeeeea, { roughness: 0.95 }), mat(0xffffff, { map: texWood(0xc9a46a, 6, [5, 4], 10), roughness: 0.55 }), mat(0xf4f4f0, { roughness: 1 }));
  scene.add(new THREE.HemisphereLight(0xffeedd, 0x302018, 0.25));
  const lamp = (x: number, c: number, i: number, y = 2.7, z = -1) => { const l = new THREE.PointLight(c, i * 0.3, 14, 2); l.position.set(x, y, z); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.002; scene.add(l); return l; };
  lamp(PX.garage + 0.5, 0xffc880, 38, 2.7, 0.5); lamp(PX.home - 1, 0xffb060, 42, 2.6, 0.3); lamp(PX.office, 0xf0ffe8, 36, 3.0, -2); lamp(PX.mac, 0xfff8f0, 36, 2.8, 0.3);
  point(scene, [PX.garage - 1.2, 1.4, -1.2], 0xff5a40, 5, 4, 2);
  // ---- garage: altair + bench ----
  const g = new THREE.Group(); g.position.set(PX.garage, 0, -1.6); scene.add(g);
  const bn = makeDesk(3.4, 0.9, PCDESK, M.oak()); g.add(bn);
  box(g, 3.5, 0.06, 0.95, mat(0x5a3a1c, { roughness: 0.7 }), 0, PCDESK + 0.01, 0);
  const altair = new THREE.Group(); altair.position.set(-0.1, PCDESK + 0.04, 0.0); g.add(altair);
  box(altair, 0.46, 0.18, 0.46, mat(0x3a5a8a, { metalness: 0.3, roughness: 0.45 }), 0, 0.09, 0);
  box(altair, 0.47, 0.17, 0.012, mat(0xd8d8d4, { metalness: 0.3, roughness: 0.5 }), 0, 0.09, 0.231);
  const swGeo = new THREE.BoxGeometry(0.009, 0.007, 0.026);
  const swM: THREE.Matrix4[] = [];
  for (let i = 0; i < 16; i++) swM.push(mx(-0.2 + i * 0.0262 + (i >= 8 ? 0.012 : 0) + (i >= 4 && i < 8 ? 0.0 : 0), 0.04, 0.245));
  const toggles = instanced(swGeo, M.steel(), swM); altair.add(toggles);
  const ledGeo = new THREE.SphereGeometry(0.0052, 8, 6);
  const ledM: THREE.Matrix4[] = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) ledM.push(mx(-0.2 + i * 0.0262 + (i >= 8 ? 0.012 : 0), 0.1 + r * 0.03, 0.238));
  const leds = new THREE.InstancedMesh(ledGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), ledM.length);
  ledM.forEach((m, i) => leds.setMatrixAt(i, m)); leds.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(ledM.length * 3), 3); altair.add(leds); leds.frustumCulled = false;
  const altLabel = labelPlane("ALTAIR 8800", 0.2, 0.03, { bg: "#d8d8d4", px: 40 }); altLabel.position.set(0, 0.155, 0.2375); altair.add(altLabel);
  const mag = labelPlane(["POPULAR ELECTRONICS", "JANUARY 1975", "Project Breakthrough!", "World's First Minicomputer Kit", "to Rival Commercial Models…"], 0.26, 0.34, { bg: "#c8d6e0", fg: "#14202c", px: 34, border: "#14202c" });
  mag.rotation.set(-Math.PI / 2 + 0.2, 0, 0.3); mag.position.set(-0.8, PCDESK + 0.045, 0.1); g.add(mag);
  const scope = new Screen(256, 200);
  const osc = new THREE.Group(); osc.position.set(1.2, PCDESK + 0.04, -0.05); g.add(osc);
  box(osc, 0.4, 0.3, 0.45, mat(0x6a7a68, { roughness: 0.5 }), 0, 0.15, 0);
  const scp = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.17), scope.material(1.2)); scp.position.set(-0.05, 0.19, 0.2255); osc.add(scp);
  for (let i = 0; i < 8; i++) cyl(osc, 0.014, 0.014, 0.02, M.steel(), 0.12 + (i % 2) * 0.04, 0.26 - Math.floor(i / 2) * 0.05, 0.226, 12, "z");
  for (let i = 0; i < 10; i++) { const r = cyl(g, 0.01, 0.01, 0.035, mat([0x7a4a2a, 0x2a4a7a, 0x333333, 0x8a2a2a][i % 4], { roughness: 0.6 }), 0.6 + (i % 5) * 0.03, PCDESK + 0.05, 0.28 + Math.floor(i / 5) * 0.03, 8, "x"); void r; }
  const iron = new THREE.Group(); iron.position.set(0.7, PCDESK + 0.05, 0.3); iron.rotation.y = 0.5; g.add(iron);
  cyl(iron, 0.007, 0.007, 0.24, mat(0x1a1a1a, { roughness: 0.5 }), 0, 0, 0, 8, "x"); cyl(iron, 0.002, 0.002, 0.05, M.steel(), -0.14, 0, 0, 6, "x");
  const smoke = glowSprite(0xdddddd, 0.15, 0); smoke.position.set(0.55, PCDESK + 0.15, 0.25); g.add(smoke);
  // bare PCB on the bench rear where the hobbyist's hand actually works
  box(g, 0.36, 0.015, 0.26, mat(0x1b5a34, { roughness: 0.5 }), 0.42, PCDESK + 0.045, -0.42);
  for (let i = 0; i < 6; i++) box(g, 0.05, 0.03, 0.03, mat(0x22242a, { roughness: 0.4 }), 0.3 + (i % 3) * 0.11, PCDESK + 0.065, -0.48 + Math.floor(i / 3) * 0.12);
  for (let i = 0; i < 3; i++) box(g, 0.7, 0.04, 0.5, M.oak(), -1.4, 1.5 + i * 0.5, -0.4);
  // the garage shelves earn their keep: manuals, parts boxes and an old radio
  const shBooks = makeBooks(7, 11, 0.24, 0.17); shBooks.group.position.set(-1.72, 1.54, -0.42); g.add(shBooks.group);
  box(g, 0.3, 0.18, 0.34, mat(0x7a6a4a, { roughness: 0.8 }), -1.3, 2.11, -0.4); box(g, 0.26, 0.14, 0.3, mat(0x5a6a7a, { roughness: 0.8 }), -1.32, 2.27, -0.4);
  box(g, 0.34, 0.2, 0.12, mat(0x8a3b2a, { roughness: 0.6 }), -1.42, 2.64, -0.4); cyl(g, 0.035, 0.035, 0.05, M.steel(), -1.52, 2.66, -0.32, 12); cyl(g, 0.035, 0.035, 0.05, M.steel(), -1.34, 2.66, -0.32, 12);
  for (let i = 0; i < 3; i++) box(g, 0.7, 0.04, 0.5, M.oak(), -1.4, 1.5 + i * 0.5, -0.4);
  const peg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.4), new THREE.MeshStandardMaterial({ color: 0x8a6a42, roughness: 0.9 })); peg.position.set(0.5, 1.9, -1.6 - 0.0 + 0.55); g.add(peg);
  for (let i = 0; i < 8; i++) box(g, 0.02, 0.2 + (i % 3) * 0.05, 0.02, M.steel(), -1 + i * 0.3, 1.9 + ((i * 7) % 3) * 0.2, -1.0);
  const hobby = makePerson({ outfit: "casual", top: 0x6f4a34, bottom: 0x2f4a6a, under: 0xe3d3ae, accent: 0x27364f, hair: 0x2a1a10, hairStyle: "sidePart", facialHair: "beard", skin: 0xc79a78, build: "broad", sleeves: "rolled", accessories: ["collar", "belt", "watch"] });
  hobby.group.position.set(PX.garage - 0.05, 0, -2.25); scene.add(hobby.group);
  // ---- home: Apple II ----
  const h = new THREE.Group(); h.position.set(PX.home, 0, -1.6); scene.add(h);
  const hd = makeDesk(2.2, 0.8, PCDESK, M.walnut()); h.add(hd);
  const aCRT = new Screen(512, 384);
  const appleMon = makeCRT({ w: 0.42, h: 0.34, d: 0.4, color: 0xc9bfa2, screen: aCRT, sw: 0.34, sh: 0.26 }); appleMon.group.position.set(0.05, PCDESK + 0.1 + 0.07, -0.1); h.add(appleMon.group);
  box(h, 0.42, 0.1, 0.34, mat(0xc9bfa2, { roughness: 0.55 }), 0.05, PCDESK + 0.05, -0.1);
  const apCase = box(h, 0.46, 0.065, 0.2, mat(0xd8cfb4, { roughness: 0.55 }), 0.0, PCDESK + 0.0325, 0.25); apCase.rotation.x = -0.06;
  const kb = makeKeyboard(0.4, 0.17, 0xd8cfb4, 5); kb.position.set(0.0, PCDESK + 0.07, 0.27); kb.rotation.x = -0.02; h.add(kb);
  box(h, 0.3, 0.12, 0.3, mat(0xd8cfb4, { roughness: 0.55 }), -0.5, PCDESK + 0.06, 0.05); box(h, 0.2, 0.006, 0.01, mat(0x111111), -0.5, PCDESK + 0.1, 0.205);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2, 48), mat(0x5a2a1a, { roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(PX.home, 0.01, 0.3); scene.add(rug);
  const win2 = makeWindow(1.3, 1.5, 0xffd8a0, M.walnut(), 1.4); win2.position.set(PX.home + 3, 1.7, -3.4 + 0.1); scene.add(win2);
  const shelf = makeBooks(26, 3, 0.28, 0.2); shelf.group.position.set(PX.home - 3.5, 1.1, -3.3); scene.add(shelf.group); box(scene, 1.4, 0.03, 0.25, M.walnut(), PX.home - 3.5 + 0.5, 1.09, -3.3);
  const plant = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 1), mat(0x2f6a2f, { roughness: 0.9 })); plant.position.set(PX.home + 2.4, 0.9, -3.0); scene.add(plant); cyl(scene, 0.18, 0.14, 0.4, mat(0xa5522d), PX.home + 2.4, 0.25, -3.0, 16);
  const kid = makePerson({ outfit: "casual", top: 0x2a6a8a, bottom: 0x8a3326, accent: 0xf0d060, hair: 0x4a2a10, hairStyle: "short", skin: 0xe0b896, scale: 0.66, lower: "shorts", shoe: "sneakers", age: "young", build: "slim", accessories: ["stripes"] });
  kid.group.position.set(PX.home - 0.1, 0.12, -0.55); scene.add(kid.group); const kstool = makeChair(0x7a5a32, 0.44); kstool.position.set(PX.home - 0.1, 0, -0.85); scene.add(kstool);
  const parent = makePerson({ outfit: "casual", top: 0xb96a44, bottom: 0x5d3328, under: 0xf0dfc2, accent: 0x2a2a2a, hair: 0x3a2a1a, hairStyle: "bob", skin: 0xc79a78, female: true, accessories: ["necklace", "earrings", "watch"] });
  parent.group.position.set(PX.home + 1.3, 0, -0.9); parent.group.rotation.y = -0.4; scene.add(parent.group);
  // ---- office: IBM PC and rows ----
  const o = new THREE.Group(); o.position.set(PX.office, 0, -3.3); scene.add(o);
  const iCRT = new Screen(512, 384);
  const rowsM: THREE.Matrix4[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const x = -4 + c * 2, z = -3 - r * 2.6; const d = makeDesk(1.4, 0.7, PCDESK, mat(0xb9b3a0, { roughness: 0.6 })); d.position.set(PX.office + x, 0, z); scene.add(d); if (r + c > 0) { rowsM.push(mx(PX.office + x, PCDESK + 0.17, z - 0.1)); } }
  const miniCRT = instanced(new THREE.BoxGeometry(0.34, 0.28, 0.34), mat(0xd6d0b8, { roughness: 0.55 }), rowsM); scene.add(miniCRT);
  const miniScr = instanced(new THREE.PlaneGeometry(0.26, 0.2), new THREE.MeshBasicMaterial({ color: 0x5a3a08, toneMapped: false }), rowsM.map((m) => { const p = new THREE.Vector3(); p.setFromMatrixPosition(m); return mx(p.x, p.y + 0.01, p.z + 0.175); })); scene.add(miniScr);
  for (let i = 0; i < 30; i++) box(scene, 0.9, 0.04, 0.3, mat(0xffffff, { emissive: 0xf0ffe8, emissiveIntensity: 1.15 }), PX.office - 4 + (i % 5) * 2, 3.15, -2 - Math.floor(i / 5) * 2.2, false);
  const dsk = makeDesk(1.7, 0.8, PCDESK, mat(0xc4bfa8, { roughness: 0.6 })); o.add(dsk);
  const ibmMon = makeCRT({ w: 0.38, h: 0.32, d: 0.4, color: 0xd6d0b8, screen: iCRT, sw: 0.3, sh: 0.24 }); ibmMon.group.position.set(0.28, PCDESK + 0.1 + 0.065, -0.1); o.add(ibmMon.group);
  box(o, 0.5, 0.11, 0.42, mat(0xd6d0b8, { roughness: 0.55 }), 0.28, PCDESK + 0.055, -0.1);
  box(o, 0.5, 0.08, 0.42, mat(0xd6d0b8, { roughness: 0.55 }), 0.28, PCDESK + 0.13, -0.1);
  box(o, 0.15, 0.008, 0.012, mat(0x111111), 0.4, PCDESK + 0.11, 0.11);
  const kb2 = makeKeyboard(0.46, 0.18, 0xcfc9b2, 5); kb2.position.set(0.0, PCDESK + 0.0, 0.3); o.add(kb2);
  const clerkO = makePerson({ outfit: "formal", top: 0x3e4652, bottom: 0x252a32, under: 0xeef0ee, accent: 0x27364f, hair: 0x3a2a1a, hairStyle: "sidePart", skin: 0xc79a78, accessories: ["tie", "glasses", "badge"] });
  clerkO.group.position.set(PX.office + 0.2, 0, -3.3 + 1.0); clerkO.group.rotation.y = Math.PI; scene.add(clerkO.group);
  // ---- mac ----
  const m = new THREE.Group(); m.position.set(PX.mac, 0, -1.2); scene.add(m);
  const md = makeDesk(2.0, 0.8, PCDESK, mat(0xf0f0ec, { roughness: 0.4 })); m.add(md);
  const mScr = new Screen(512, 342);
  const macBody = new THREE.Group(); macBody.position.set(0, PCDESK, -0.05); m.add(macBody);
  box(macBody, 0.25, 0.33, 0.27, mat(0xe0d8bc, { roughness: 0.5 }), 0, 0.165, 0); box(macBody, 0.19, 0.024, 0.27, mat(0xe0d8bc, { roughness: 0.5 }), 0, 0.012, 0.0);
  const macGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.185, 0.125), mScr.material(1.3)); macGlass.position.set(0, 0.21, 0.1352); macBody.add(macGlass);
  box(macBody, 0.19, 0.134, 0.004, mat(0x24242a, { roughness: 0.4 }), 0, 0.21, 0.133); box(macBody, 0.17, 0.003, 0.003, mat(0x2a2a2a), 0, 0.075, 0.137); box(macBody, 0.11, 0.004, 0.003, mat(0x1a1a1a), 0, 0.04, 0.136);
  const mk2 = makeKeyboard(0.4, 0.15, 0xe0d8bc, 4); mk2.position.set(0, PCDESK, 0.3); m.add(mk2);
  const mouse = new THREE.Group(); mouse.position.set(0.4, PCDESK + 0.015, 0.3); m.add(mouse);
  box(mouse, 0.058, 0.025, 0.1, mat(0xe0d8bc, { roughness: 0.5 }), 0, 0, 0); box(mouse, 0.02, 0.004, 0.02, mat(0x111111), 0, 0.0145, -0.02);
  cable([[0.4, 0.015, 0.25], [0.35, 0.01, 0.1], [0.1, 0.01, 0.0]], 0.0018, 0x1a1a1a, m, 14);
  const pad = box(m, 0.22, 0.003, 0.2, mat(0x2a2a30, { roughness: 0.9 }), 0.4, PCDESK + 0.0015, 0.3);
  void pad;
  const macUser = makePerson({ outfit: "modern", top: 0x8a5f74, bottom: 0x2c3e55, accent: 0xf0f0f0, hair: 0x6b4e33, hairStyle: "bob", skin: 0xe0b896, female: true, lower: "jeans", shoe: "sneakers", accessories: ["watch"] });
  macUser.group.position.set(PX.mac, 0, 0.35); macUser.group.rotation.y = Math.PI; scene.add(macUser.group);
  const macFill = new THREE.PointLight(0xffe2c8, 9, 7, 2); macFill.position.set(PX.mac + 1.1, 1.9, 2.3); scene.add(macFill);
  const chair2 = makeChair(0x2a2a2a, 0.46); chair2.position.set(PX.mac, 0, 0.9); chair2.rotation.y = Math.PI; scene.add(chair2);
  shadowAll(scene);
  const dust = makeDust(160, new THREE.Vector3(60, 3, 12), new THREE.Vector3(18, 1.7, -2), 0.012, 0xfff0cc, 0.35, 0.02, 12); scene.add(dust.points); dust.points.frustumCulled = false;
  const tgt = new THREE.Vector3(), col = new THREE.Color();
  let lastK = -1, lastA = -1, lastI = -1;
  return {
    scene,
    update(t) {
      dust.update(t);
      // Altair: address counter on LEDs + hobbyist flipping toggles
      const n = Math.floor(t * 6) & 0xffff;
      for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) { const on = r === 0 ? (n >> (15 - i)) & 1 : (((n * 7) >> (15 - i)) & 1); col.setRGB(on ? 3 : 0.12, on ? 0.12 : 0.0, 0.05); leds.setColorAt(r * 16 + i, col); }
      leds.instanceColor!.needsUpdate = true;
      smoke.position.y = PCDESK + 0.15 + ((t * 0.3) % 1) * 0.3; (smoke.material as THREE.SpriteMaterial).opacity = 0.18 * (1 - ((t * 0.3) % 1));
      hobby.idle(t); tgt.set(PX.garage + 0.42 + 0.05 * Math.sin(t * 1.7), PCDESK + 0.19, -2.02); reachArm(hobby, "R", tgt);
      scope.draw((c, w, hh) => { c.fillStyle = "#031a10"; c.fillRect(0, 0, w, hh); c.strokeStyle = "#5dffa8"; c.lineWidth = 2; c.beginPath(); for (let x = 0; x < w; x++) { const y = hh / 2 + (Math.sin((x + t * 90) * 0.12) > 0 ? -30 : 30); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
      // Apple II text screen
      const ka = Math.floor(t * 5);
      if (ka !== lastA) {
        lastA = ka;
        aCRT.draw((c, w, hh) => { c.fillStyle = "#031a05"; c.fillRect(0, 0, w, hh); c.fillStyle = "#6dff6d"; c.font = "bold 24px monospace"; const lines = ["APPLE ][", "", "]LOAD GAME", "]RUN", "WELCOME TO BASIC!", "SCORE: " + (ka * 10), "", "]10 PRINT \"HELLO\"", "]RUN"]; lines.forEach((l, i) => c.fillText(l, 18, 40 + i * 30)); if (ka % 2) c.fillRect(18, 300, 16, 24); c.fillStyle = "rgba(0,0,0,0.25)"; for (let y = 0; y < hh; y += 3) c.fillRect(0, y, w, 1); });
      }
      kid.idle(t); tgt.set(PX.home + 0.0 + 0.1 * Math.sin(t * 3), PCDESK + 0.1, -1.6 + 0.5); reachArm(kid, "R", tgt); parent.idle(t + 4);
      // IBM amber screen
      const ki = Math.floor(t * 3);
      if (ki !== lastI) { lastI = ki; iCRT.draw((c, w, hh) => { c.fillStyle = "#1a0f02"; c.fillRect(0, 0, w, hh); c.fillStyle = "#ffb030"; c.font = "bold 24px monospace"; ["The IBM Personal Computer DOS", "Version 1.00 (C)Copyright IBM 1981", "", "A>dir", "COMMAND  COM    4959", "FORMAT   COM    2576", "A>" + (ki % 2 ? "_" : "")].forEach((l, i) => c.fillText(l, 14, 40 + i * 32)); c.fillStyle = "rgba(0,0,0,0.25)"; for (let y = 0; y < hh; y += 3) c.fillRect(0, y, w, 1); }); }
      clerkO.idle(t); tgt.set(PX.office + 0.0 + 0.15 * Math.sin(t * 5), PCDESK + 0.06, -3.3 + 0.35); reachArm(clerkO, "R", tgt);
      // Macintosh GUI: cursor drags a window, opens and closes
      const kk = Math.floor(t * 20);
      if (kk !== lastK) {
        lastK = kk;
        const u = (t % 8) / 8, cx = 100 + 260 * Math.sin(u * Math.PI * 2) * 0.5 + 100, cy = 120 + 90 * Math.cos(u * Math.PI * 2);
        mScr.draw((c, w, hh) => {
          c.fillStyle = "#cfd2c8"; c.fillRect(0, 0, w, hh);
          c.fillStyle = "#fff"; c.fillRect(0, 0, w, 22); c.fillStyle = "#000"; c.fillRect(0, 22, w, 2); c.font = "bold 14px Georgia"; ["", "File", "Edit", "View", "Special"].forEach((s, i) => c.fillText(i ? s : "●", 10 + i * 56, 16));
          c.fillStyle = "#cfd2c8";
          const wx = 120 + 40 * Math.sin(u * Math.PI * 2) * 0.5, wy = 90 + 30 * Math.cos(u * Math.PI * 2);
          c.fillStyle = "#fff"; c.fillRect(wx, wy, 240, 160); c.strokeStyle = "#000"; c.lineWidth = 2; c.strokeRect(wx, wy, 240, 160);
          c.fillStyle = "#000"; for (let y = 0; y < 14; y += 3) c.fillRect(wx + 2, wy + 2 + y, 236, 1); c.fillStyle = "#fff"; c.fillRect(wx + 80, wy + 1, 80, 14); c.fillStyle = "#000"; c.font = "bold 12px Georgia"; c.fillText("MacPaint", wx + 90, wy + 12);
          c.font = "28px Georgia"; c.fillText("Hello.", wx + 20, wy + 70); c.fillRect(wx + 20, wy + 90, 80, 4); c.beginPath(); c.arc(wx + 170, wy + 100, 30, 0, 7); c.stroke();
          [["Disk", 30, 50], ["Docs", 30, 120], ["Trash", 440, 280]].forEach(([n, x, y]) => { c.fillStyle = "#000"; c.fillRect(x as number, y as number, 32, 26); c.fillStyle = "#fff"; c.fillRect((x as number) + 3, (y as number) + 3, 26, 20); c.fillStyle = "#000"; c.font = "11px Georgia"; c.fillText(n as string, (x as number) - 2, (y as number) + 40); });
          c.fillStyle = "#000"; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy + 22); c.lineTo(cx + 6, cy + 17); c.lineTo(cx + 12, cy + 17); c.closePath(); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1; c.stroke();
        });
      }
      const uu = (t % 8) / 8;
      mouse.position.set(PX.mac - PX.mac + 0.4 + 0.045 * Math.sin(uu * Math.PI * 2) * 0.5, PCDESK + 0.015, 0.3 + 0.03 * Math.cos(uu * Math.PI * 2));
      macUser.idle(t); tgt.set(PX.mac + mouse.position.x - 0.4 + 0.4, PCDESK + 0.06, mouse.position.z - 1.2 + 0.0 + 1.2); reachArm(macUser, "R", tgt);
    },
  };
}
void flicker; void emis; void sstep; void texGround; void makeWindow; void makeShaft;
