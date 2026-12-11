import * as THREE from 'three';
import {
  mat, metal, glass, emissive, box, cyl, torus, plane, sphere, makeScreen, makeLabel,
  contactShadow, dustField, glowSprite, makeChip, updateScreen, tubeCurve, screw, clamp, lerp, smooth,
} from '../gfx.js';
import {makeBackdrop, makeFloor, makeBench, makeWorkLight, makeHaze, makeDust} from '../stage.js';

const BOARD_W = 0.36, BOARD_H = 0.24;

function traces(g) {
  const matLine = new THREE.LineBasicMaterial({color: '#5b8fb9', transparent: true, opacity: 0.55});
  const pts = [
    [-0.15, -0.08, 0.003], [-0.1, -0.04, 0.003], [-0.06, 0.02, 0.003], [-0.12, 0.06, 0.003],
    [0.08, -0.09, 0.003], [0.14, -0.03, 0.003], [0.1, 0.07, 0.003], [0.16, 0.11, 0.003],
    [-0.05, 0.12, 0.003], [0.02, 0.09, 0.003], [0.06, 0.14, 0.003], [-0.18, 0.13, 0.003],
  ];
  for (let i = 0; i < pts.length; i += 2) {
    const a = new THREE.Vector3(...pts[i]);
    const b = new THREE.Vector3(...pts[i + 1]);
    const mid = a.clone().lerp(b, 0.5);
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, mid, b]), matLine));
  }
}

export function buildTeardown() {
  const g = new THREE.Group();
  const pois = {
    workbench: {c: [0, 0.95, 0.2], r: 3.8, az: -0.75, hgt: 1.75, fov: 34},
    screen: {c: [0, 1.13, -0.04], r: 1.15, az: -0.45, hgt: 1.05, fov: 32},
    battery: {c: [-0.42, 0.87, 0.16], r: 0.95, az: 0.35, hgt: 0.9, fov: 34},
    cameras: {c: [0.39, 0.88, -0.14], r: 0.9, az: -0.55, hgt: 0.95, fov: 36},
    motherboard: {c: [0, 0.86, 0], r: 1.35, az: -0.6, hgt: 1.15, fov: 34},
    board: {c: [0.05, 0.87, 0], r: 1.55, az: 0.35, hgt: 1.0, fov: 30},
  };

  g.add(makeBackdrop({top: '#111823', bottom: '#05080d', glow: '#284563'}));
  g.add(makeFloor({color: '#0b0e14', grid: true}));
  g.add(makeBench({top: '#232a34', edge: '#4a5666', height: 0.84, depth: 3.0}));
  g.add(makeHaze());
  g.add(makeWorkLight({pos: [1.0, 2.4, -2.0], color: '#ffd6a0', intensity: 2.2}));

  // anti-static mat
  const matMesh = plane(1.5, 0.9, mat('#17332a', {roughness: 0.9}), 0, 0.846, 0.1, -Math.PI / 2);
  g.add(matMesh);
  for (let i = -6; i <= 6; i++) {
    g.add(plane(0.001, 0.9, new THREE.MeshBasicMaterial({color: 'rgba(120,220,170,.08)'}), i * 0.12, 0.847, 0.1, -Math.PI / 2));
  }

  // motherboard
  const board = new THREE.Group();
  board.position.set(0, 0.85, 0);
  board.rotation.y = -0.08;
  const pcb = box(BOARD_W, 0.004, BOARD_H, mat('#174d3a', {roughness: 0.45, metalness: 0.05}), 0, 0, 0);
  board.add(pcb);
  traces(board);
  const soc = makeChip({w: 0.075, h: 0.075, d: 0.006, body: '#1b2735', die: '#4a6b8a', pins: 16, label: 'SoC'});
  soc.position.set(0.015, 0.006, 0.01);
  board.add(soc);
  const dram = makeChip({w: 0.045, h: 0.035, d: 0.004, body: '#141d28', die: '#31465c', pins: 10});
  dram.position.set(-0.09, 0.004, 0.02);
  board.add(dram);
  const nand = makeChip({w: 0.035, h: 0.025, d: 0.004, body: '#141d28', die: '#31465c', pins: 8});
  nand.position.set(-0.11, -0.02, 0.01);
  board.add(nand);
  const pmic = makeChip({w: 0.03, h: 0.022, d: 0.004, body: '#2a1f1a', die: '#5a4a3a', pins: 8});
  pmic.position.set(0.12, 0.05, -0.01);
  board.add(pmic);
  const shield = box(0.035, 0.004, 0.035, metal('#9aa7b8', 0.25), -0.01, 0.006, -0.07);
  board.add(shield);
  // connector
  board.add(cyl(0.012, 0.012, 0.008, 16, mat('#1a2430'), 0.15, 0.006, 0.03));
  board.add(makeLabel('POWER', {width: 0.08, height: 0.018, fontSize: 11, bg: 'transparent', color: 'rgba(190,220,255,.55)', align: 'left'}));
  board.add(makeLabel('DATA', {width: 0.07, height: 0.016, fontSize: 10, bg: 'transparent', color: 'rgba(190,220,255,.55)', align: 'left'}));
  g.add(board);
  g.add(contactShadow(0.42, 0.55, ));

  // screen assembly
  const screenAssembly = new THREE.Group();
  screenAssembly.position.set(0, 1.12, -0.05);
  screenAssembly.rotation.y = -0.16;
  screenAssembly.rotation.x = 0.03;
  const frameMesh = box(0.164, 0.006, 0.086, mat('#11161e', {roughness: 0.35, metalness: 0.4}), 0, 0, 0);
  screenAssembly.add(frameMesh);
  const glassPane = plane(0.15, 0.07, glass('#bfe9ff', 0.22), 0, 0.004, 0);
  screenAssembly.add(glassPane);
  const scr = makeScreen(0.135, 0.058, (ctx, w, h, t) => {
    ctx.fillStyle = '#08131f'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 45; i++) {
      const x = (i * 97.3 + Math.sin(t * 0.1 + i) * 10) % w;
      const y = (i * 61.7 + Math.cos(t * 0.08 + i * 1.3) * 7) % h;
      ctx.fillStyle = `rgba(120,200,255,${0.15 + (i % 4) * 0.1})`;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.strokeStyle = 'rgba(90,170,255,.25)'; ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(w * 0.08, h * (0.25 + i * 0.2)); ctx.lineTo(w * 0.92, h * (0.35 + i * 0.2)); ctx.stroke();
    }
  }, {dpr: 2});
  scr.position.set(0, 0.005, 0.002);
  screenAssembly.add(scr);
  screenAssembly.add(box(0.164, 0.001, 0.086, emissive('#4d8dff', 0.25), 0, 0.006, 0));
  g.add(screenAssembly);

  // battery
  const battery = new THREE.Group();
  battery.position.set(-0.43, 0.865, 0.16);
  battery.rotation.y = 0.25;
  battery.rotation.x = 0.04;
  battery.add(box(0.145, 0.008, 0.07, mat('#151b24', {roughness: 0.55, metalness: 0.15}), 0, 0, 0));
  battery.add(box(0.135, 0.001, 0.06, emissive('#5a6a7a', 0.2), 0, 0.005, 0));
  battery.add(makeLabel('Li-ION', {width: 0.09, height: 0.016, fontSize: 10, bg: 'transparent', color: 'rgba(200,220,255,.7)', align: 'left'}));
  const connector = tubeCurve([[-0.35, 0.87, 0.17], [-0.3, 0.87, 0.22], [-0.26, 0.87, 0.24]], 0.004, metal('#c7d0dc', 0.3), 20);
  connector.position.set(0, 0, 0);
  battery.add(connector);
  g.add(battery);

  // camera modules
  const camGroup = new THREE.Group();
  camGroup.position.set(0.4, 0.865, -0.12);
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Group();
    c.position.set(i * 0.026, 0, i === 1 ? 0.012 : 0);
    c.add(box(0.024, 0.008, 0.022, mat('#10161e', {roughness: 0.4}), 0, 0, 0));
    c.add(cyl(0.007, 0.007, 0.002, 16, glass('#a8d8ff', 0.65), 0, 0.006, 0));
    c.add(cyl(0.0035, 0.0035, 0.001, 12, emissive('#7fc4ff', 0.8), 0, 0.008, 0));
    camGroup.add(c);
  }
  g.add(camGroup);

  // speaker and motor
  const speaker = cyl(0.018, 0.018, 0.006, 24, mat('#1b222c', {roughness: 0.6}), 0.3, 0.868, 0.28);
  speaker.add(torus(0.018, 0.002, metal('#9aa7b8', 0.3), 0, 0, 0));
  g.add(speaker);
  const motor = cyl(0.011, 0.011, 0.007, 18, metal('#b7c0cc', 0.3), 0.24, 0.868, 0.33);
  g.add(motor);

  // antenna traces
  for (let i = 0; i < 3; i++) {
    const path = [[-0.16, 0.852, -0.09], [-0.22, 0.852, -0.12], [-0.28, 0.852, -0.08]];
    const line = tubeCurve(path, 0.0025, metal('#d8b46a', 0.5), 16);
    line.position.y = 0.002;
    g.add(line);
  }

  // tools
  const tweezers = new THREE.Group();
  tweezers.position.set(-0.58, 0.86, 0.28);
  tweezers.rotation.z = -0.35;
  tweezers.add(box(0.004, 0.004, 0.14, metal('#c7d0dc', 0.2), 0, 0.07, 0));
  tweezers.add(box(0.004, 0.004, 0.14, metal('#c7d0dc', 0.2), 0, 0.07, 0.012));
  g.add(tweezers);
  const screwdriver = new THREE.Group();
  screwdriver.position.set(0.56, 0.86, 0.36);
  screwdriver.rotation.z = -0.25;
  screwdriver.add(cyl(0.006, 0.006, 0.16, 10, metal('#b9c2ce', 0.3), 0, 0.08, 0));
  screwdriver.add(cyl(0.018, 0.018, 0.05, 20, mat('#2b3440', {roughness: 0.5}), 0, 0.18, 0));
  g.add(screwdriver);
  const tray = new THREE.Group();
  tray.position.set(-0.58, 0.845, -0.22);
  tray.add(box(0.18, 0.006, 0.12, mat('#111820', {roughness: 0.7}), 0, 0, 0));
  for (let i = 0; i < 8; i++) {
    const s = screw(0.008 + (i % 3) * 0.0015, 0.006);
    s.position.set((i % 4 - 1.5) * 0.028, 0.01, Math.floor(i / 4) * 0.035);
    s.rotation.z = i * 0.3;
    tray.add(s);
  }
  g.add(tray);
  const magnifier = new THREE.Group();
  magnifier.position.set(0.55, 0.86, -0.3);
  magnifier.rotation.z = 0.25;
  magnifier.add(torus(0.075, 0.008, metal('#b7c0cc', 0.25), 0, 0, 0, 0, Math.PI / 2));
  magnifier.add(cyl(0.012, 0.012, 0.12, 12, mat('#3a2a1c', {roughness: 0.6}), 0, 0.06, 0));
  g.add(magnifier);

  const dust = makeDust(180, 21);
  g.add(dust);

  const key = new THREE.DirectionalLight('#ffd6a0', 2.0);
  key.position.set(1.4, 2.8, 1.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2.5; key.shadow.camera.right = 2.5;
  key.shadow.camera.top = 2.5; key.shadow.camera.bottom = -2.5;
  key.shadow.camera.near = 0.5; key.shadow.camera.far = 8;
  g.add(key);
  const cool = new THREE.DirectionalLight('#6fa8ff', 0.5);
  cool.position.set(-2.0, 1.5, -1.5);
  g.add(cool);

  return {
    group: g,
    pois,
    update(localT, t) {
      const lift = Math.sin(t * 0.35) * 0.012;
      screenAssembly.position.y = 1.12 + lift;
      screenAssembly.rotation.x = 0.03 + Math.sin(t * 0.25) * 0.006;
      battery.rotation.z = Math.sin(t * 0.2) * 0.008;
      camGroup.position.y = 0.865 + Math.sin(t * 0.45) * 0.004;
      camGroup.rotation.z = Math.sin(t * 0.3) * 0.01;
      updateScreen(scr, t);
      dust.userData.update(t, 0.1);
      const spin = t * 0.8;
      tray.children.forEach((child, i) => { if (i > 0) child.rotation.x = spin + i; });
    },
    dispose() {},
  };
}
