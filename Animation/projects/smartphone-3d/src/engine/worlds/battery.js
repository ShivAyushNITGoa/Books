import * as THREE from 'three';
import {
  mat, metal, glass, emissive, box, cyl, torus, plane, sphere, makeScreen, makeLabel,
  contactShadow, dustField, glowSprite, makeChip, updateScreen, tubeCurve, clamp, lerp, smooth, wrap01,
} from '../gfx.js';
import {makeBackdrop, makeFloor, makeBench, makeWorkLight, makeHaze, makeDust} from '../stage.js';

const CELL_R = 0.072, CELL_H = 0.155;

export function buildBattery() {
  const g = new THREE.Group();
  const pois = {
    cell: {c: [-0.36, 1.0, 0], r: 1.55, az: -0.55, hgt: 1.25, fov: 34},
    layers: {c: [-0.36, 0.98, 0], r: 0.82, az: -0.35, hgt: 0.9, fov: 28},
    ions: {c: [-0.36, 0.98, 0], r: 0.7, az: 0.35, hgt: 0.8, fov: 30},
    circuit: {c: [-0.2, 1.05, 0.2], r: 0.9, az: -0.7, hgt: 1.0, fov: 32},
    charger: {c: [-0.68, 0.9, 0.25], r: 0.9, az: -0.4, hgt: 0.9, fov: 34},
    pmic: {c: [0.48, 0.9, 0.05], r: 1.15, az: -0.55, hgt: 1.15, fov: 32},
    rails: {c: [0.48, 0.9, 0.1], r: 1.35, az: 0.4, hgt: 1.1, fov: 34},
  };

  g.add(makeBackdrop({top: '#121824', bottom: '#05080d', glow: '#2b4f6e'}));
  g.add(makeFloor({color: '#0b0e14', grid: true}));
  g.add(makeBench({top: '#232a34', edge: '#4a5666', height: 0.84, depth: 3.0}));
  g.add(makeHaze());
  g.add(makeWorkLight({pos: [-1.0, 2.4, -1.8], color: '#ffd6a0', intensity: 2.1}));

  // cell stand
  const stand = new THREE.Group();
  stand.position.set(-0.36, 0.86, 0);
  stand.add(box(0.24, 0.01, 0.16, mat('#151b24', {roughness: 0.5}), 0, 0, 0));
  stand.add(cyl(0.012, 0.012, 0.18, 12, metal('#8d98a8', 0.3), 0, 0.09, 0));
  stand.add(cyl(0.012, 0.012, 0.18, 12, metal('#8d98a8', 0.3), 0, 0.09, 0.11));
  g.add(stand);

  const cell = new THREE.Group();
  cell.position.set(-0.36, 1.06, 0);
  // outer shell
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(CELL_R, CELL_R, CELL_H, 32, 1, true), new THREE.MeshPhysicalMaterial({
    color: '#bfe9ff', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0, side: THREE.DoubleSide, depthWrite: false,
  }));
  cell.add(shell);
  cell.add(torus(CELL_R, 0.003, metal('#c7d0dc', 0.35), 0, CELL_H / 2, 0));
  cell.add(torus(CELL_R, 0.003, metal('#c7d0dc', 0.35), 0, -CELL_H / 2, 0));
  // layers
  const layers = [];
  for (let i = 0; i < 12; i++) {
    const isAnode = i % 3 !== 1;
    const color = isAnode ? '#2b2f36' : '#b9773f';
    const sep = i % 3 === 1;
    const r = CELL_R * (0.72 + (i % 4) * 0.012);
    const h = sep ? 0.0016 : 0.0032;
    const layer = cyl(r, r, h, 32, mat(color, {roughness: 0.55, metalness: sep ? 0.05 : 0.35}), 0, -CELL_H / 2 + 0.018 + i * 0.0075, 0);
    cell.add(layer);
    layers.push(layer);
  }
  // electrolyte tint
  cell.add(cyl(CELL_R * 0.98, CELL_R * 0.98, CELL_H * 0.9, 32, new THREE.MeshBasicMaterial({color: '#3aa6c9', transparent: true, opacity: 0.05, depthWrite: false}), 0, 0, 0));
  // terminals
  cell.add(cyl(0.008, 0.008, 0.012, 12, metal('#c7d0dc', 0.25), 0, CELL_H / 2 + 0.006, 0));
  cell.add(cyl(0.008, 0.008, 0.012, 12, metal('#c7d0dc', 0.25), 0, -CELL_H / 2 - 0.006, 0));
  g.add(cell);

  // ions
  const ionMat = new THREE.MeshStandardMaterial({color: '#67e8f9', emissive: '#22d3ee', emissiveIntensity: 1.6, roughness: 0.25});
  const ions = [];
  for (let i = 0; i < 22; i++) {
    const s = sphere(0.0032 + (i % 3) * 0.0006, ionMat, 0, 0, 0, 12);
    cell.add(s);
    ions.push({node: s, phase: i * 0.37, x: (i % 5 - 2) * 0.018, z: (Math.floor(i / 5) - 2) * 0.02});
  }

  // external circuit
  const circuitPts = [
    [-0.36, CELL_H / 2 + 0.01, 0.05], [-0.36, 1.3, 0.05], [-0.12, 1.3, 0.05],
    [-0.12, 1.3, -0.08], [-0.36, 1.3, -0.08], [-0.36, CELL_H / 2 + 0.01, -0.05],
  ];
  const circuit = tubeCurve(circuitPts, 0.0035, metal('#c7d0dc', 0.35), 60);
  g.add(circuit);
  const load = box(0.035, 0.012, 0.022, mat('#2a3442', {roughness: 0.5}), -0.12, 1.29, 0.05);
  g.add(load);
  load.add(makeLabel('LOAD', {width: 0.06, height: 0.014, fontSize: 9, bg: 'transparent', color: 'rgba(190,220,255,.6)', align: 'center'}));
  const curve = new THREE.CatmullRomCurve3(circuitPts.map(p => new THREE.Vector3(...p)));
  const electronMat = new THREE.MeshStandardMaterial({color: '#9bd4ff', emissive: '#38bdf8', emissiveIntensity: 1.8, roughness: 0.2});
  const electrons = [];
  for (let i = 0; i < 14; i++) {
    const s = sphere(0.0022, electronMat, 0, 0, 0, 10);
    g.add(s);
    electrons.push({node: s, phase: i / 14});
  }

  // charger
  const charger = new THREE.Group();
  charger.position.set(-0.7, 0.86, 0.28);
  charger.add(box(0.12, 0.07, 0.08, mat('#1a2028', {roughness: 0.6}), 0, 0, 0));
  charger.add(makeLabel('USB-C', {width: 0.08, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(200,220,255,.7)', align: 'center'}));
  const cable = tubeCurve([[-0.64, 0.9, 0.3], [-0.55, 0.98, 0.28], [-0.48, 1.08, 0.1], [-0.4, 1.1, 0.03]], 0.004, mat('#1a2028', {roughness: 0.6}), 24);
  cable.position.set(0, 0, 0);
  charger.add(cable);
  const plug = cyl(0.008, 0.008, 0.02, 12, metal('#c7d0dc', 0.3), 0, 0.01, 0);
  charger.add(plug);
  g.add(charger);

  // PMIC board
  const pmic = new THREE.Group();
  pmic.position.set(0.5, 0.85, 0);
  pmic.rotation.y = 0.18;
  pmic.add(box(0.19, 0.005, 0.13, mat('#174d3a', {roughness: 0.5}), 0, 0, 0));
  const regs = [
    {x: -0.04, z: 0.02, label: 'BUCK'},
    {x: 0.03, z: 0.02, label: 'LDO'},
    {x: 0.08, z: -0.03, label: 'CHARGER'},
  ];
  for (const r of regs) {
    const chip = makeChip({w: 0.035, h: 0.024, d: 0.005, body: '#2a1f1a', die: '#5a4a3a', pins: 8});
    chip.position.set(r.x, 0.004, r.z);
    pmic.add(chip);
  }
  pmic.add(cyl(0.012, 0.012, 0.008, 16, metal('#c7d0dc', 0.2), 0.02, 0.006, -0.05));
  pmic.add(cyl(0.01, 0.01, 0.006, 16, metal('#c7d0dc', 0.2), -0.07, 0.006, -0.04));
  pmic.add(makeLabel('PMIC', {width: 0.08, height: 0.016, fontSize: 10, bg: 'transparent', color: 'rgba(200,220,255,.7)', align: 'left'}));
  g.add(pmic);
  g.add(contactShadow(0.25, 0.4));

  // output rails
  const rails = [
    {p: [0.45, 0.88, 0.16], c: '#ffb46b', label: 'CPU'},
    {p: [0.62, 0.88, 0.02], c: '#7fd1ff', label: 'DISPLAY'},
    {p: [0.6, 0.88, -0.12], c: '#b6f0a8', label: 'CAMERA'},
    {p: [0.4, 0.88, -0.16], c: '#c4a7ff', label: 'RF'},
  ];
  for (const r of rails) {
    const path = [[0.5, 0.855, 0], [r.p[0] - 0.06, 0.86, 0], r.p];
    const line = tubeCurve(path, 0.0025, emissive(r.c, 0.9), 16);
    line.position.y = 0.002;
    g.add(line);
    const pad = cyl(0.007, 0.007, 0.002, 14, emissive(r.c, 1.2), r.p[0], 0.863, r.p[2]);
    g.add(pad);
    g.add(makeLabel(r.label, {width: 0.09, height: 0.016, fontSize: 9, bg: 'transparent', color: r.c, align: 'center'}).translateX(r.p[0]));
  }

  const dust = makeDust(180, 31);
  g.add(dust);

  const key = new THREE.DirectionalLight('#ffd6a0', 1.9);
  key.position.set(-1.4, 2.8, 1.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2.5; key.shadow.camera.right = 2.5;
  key.shadow.camera.top = 2.5; key.shadow.camera.bottom = -2.5;
  g.add(key);
  const cool = new THREE.DirectionalLight('#5fc8ff', 0.55);
  cool.position.set(1.8, 1.6, -1.2);
  g.add(cool);

  return {
    group: g,
    pois,
    update(localT, t) {
      const dir = Math.sin(t * 0.35) > 0 ? 1 : -1;
      for (let i = 0; i < ions.length; i++) {
        const ion = ions[i];
        const y = -CELL_H * 0.36 + ((t * 0.12 + ion.phase) % 1) * CELL_H * 0.72;
        ion.node.position.set(ion.x + Math.sin(t * 0.7 + ion.phase) * 0.006, y, ion.z + Math.cos(t * 0.6 + ion.phase) * 0.006);
        ion.node.material.emissiveIntensity = 1.2 + Math.sin(t * 1.4 + ion.phase) * 0.35;
      }
      for (let i = 0; i < electrons.length; i++) {
        const e = electrons[i];
        const u = wrap01(t * 0.28 * dir + e.phase);
        const p = curve.getPointAt(u);
        e.node.position.copy(p);
        e.node.material.emissiveIntensity = 1.3 + Math.sin(t * 2 + i) * 0.4;
      }
      layers.forEach((layer, i) => { layer.rotation.z = Math.sin(t * 0.2 + i) * 0.002; });
      dust.userData.update(t, 0.1);
    },
    dispose() {},
  };
}
