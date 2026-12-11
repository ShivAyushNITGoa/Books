import * as THREE from 'three';
import {
  mat, metal, glass, emissive, box, cyl, torus, plane, sphere, makeScreen, makeLabel,
  contactShadow, dustField, glowSprite, makeChip, updateScreen, tubeCurve, clamp, lerp, smooth,
} from '../gfx.js';
import {makeBackdrop, makeFloor, makeBench, makeWorkLight, makeHaze, makeDust} from '../stage.js';

const PHONE_W = 0.152, PHONE_H = 0.074;

function nodeModule(x, z, color, label) {
  const g = new THREE.Group();
  g.position.set(x, 0.98, z);
  g.add(box(0.11, 0.06, 0.09, mat('#111820', {roughness: 0.45}), 0, 0, 0));
  g.add(box(0.09, 0.006, 0.07, emissive(color, 0.35), 0, 0.033, 0));
  g.add(makeLabel(label, {width: 0.12, height: 0.016, fontSize: 9, bg: 'rgba(4,8,14,.55)', color: 'rgba(240,250,255,.85)', align: 'center'}));
  return g;
}

export function buildTap() {
  const g = new THREE.Group();
  const pois = {
    system: {c: [0, 1.0, 0], r: 2.2, az: -0.65, hgt: 1.6, fov: 34},
    tap: {c: [0, 1.02, 0], r: 1.0, az: -0.45, hgt: 1.25, fov: 30},
    touch: {c: [0, 0.98, 0], r: 0.55, az: 0.35, hgt: 1.1, fov: 26},
    soc: {c: [-0.92, 0.98, 0], r: 0.9, az: -0.35, hgt: 1.05, fov: 30},
    memory: {c: [0.66, 0.98, -0.66], r: 0.9, az: 0.35, hgt: 1.05, fov: 30},
    gpu: {c: [0.66, 0.98, 0.66], r: 0.9, az: 0.35, hgt: 1.05, fov: 30},
    display: {c: [0.66, 0.98, 0.66], r: 0.9, az: -0.35, hgt: 1.05, fov: 30},
    battery: {c: [0.92, 0.98, 0], r: 0.9, az: 0.35, hgt: 1.05, fov: 30},
    pmic: {c: [0.66, 0.98, -0.66], r: 0.9, az: -0.35, hgt: 1.05, fov: 30},
    camera: {c: [0, 0.98, -0.92], r: 0.9, az: -0.35, hgt: 1.05, fov: 30},
    antenna: {c: [-0.66, 0.98, 0.66], r: 0.9, az: 0.35, hgt: 1.05, fov: 30},
    sensors: {c: [-0.66, 0.98, -0.66], r: 0.9, az: 0.35, hgt: 1.05, fov: 30},
    chain: {c: [0, 1.0, 0.15], r: 1.6, az: -0.55, hgt: 1.35, fov: 32},
  };

  g.add(makeBackdrop({top: '#0b1420', bottom: '#04070b', glow: '#2f6f8a'}));
  g.add(makeFloor({color: '#080b10', grid: true}));
  g.add(makeBench({top: '#1b222c', edge: '#3c4858', height: 0.84, depth: 3.4}));
  g.add(makeHaze());
  g.add(makeWorkLight({pos: [-1.3, 2.5, -1.8], color: '#d8f0ff', intensity: 1.9}));

  // phone on stand
  const phone = new THREE.Group();
  phone.position.set(0, 1.0, 0);
  phone.rotation.y = -0.12;
  phone.rotation.x = 0.03;
  phone.add(box(PHONE_W, 0.0085, PHONE_H, mat('#10141b', {roughness: 0.35, metalness: 0.25}), 0, 0, 0));
  const shell = box(PHONE_W + 0.004, 0.004, PHONE_H + 0.004, new THREE.MeshPhysicalMaterial({color: '#bfe9ff', transparent: true, opacity: 0.12, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false}), 0, 0.006, 0);
  phone.add(shell);
  const scr = makeScreen(0.138, 0.066, (ctx, w, h, t) => {
    ctx.fillStyle = '#07101c'; ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(60,120,200,.55)'); g.addColorStop(1, 'rgba(255,180,100,.35)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = `rgba(180,220,255,${0.15 + (i % 4) * 0.12})`;
      ctx.fillRect((i * 67 % w), (i * 43 % h), 1.5, 1.5);
    }
  }, {dpr: 2});
  scr.position.set(0, 0.005, 0);
  phone.add(scr);
  // internal glowing nodes
  const nodes = [
    {x: 0.02, z: -0.01, c: '#ffb46b', l: 'PMIC'},
    {x: -0.02, z: 0.01, c: '#7fd1ff', l: 'SoC'},
    {x: -0.02, z: -0.02, c: '#b6f0a8', l: 'MEM'},
    {x: 0.02, z: 0.02, c: '#c4a7ff', l: 'CAM'},
  ];
  for (const n of nodes) phone.add(sphere(0.004, emissive(n.c, 0.9), n.x, 0.006, n.z, 12));
  g.add(phone);
  g.add(contactShadow(0.2, 0.5));

  // ring of modules
  const ringRadius = 0.92;
  const ringNodes = [
    {x: 0, z: ringRadius, c: '#7fd1ff', l: 'DISPLAY'},
    {x: ringRadius * 0.72, z: ringRadius * 0.72, c: '#ffb46b', l: 'PMIC'},
    {x: ringRadius, z: 0, c: '#ffb46b', l: 'BATTERY'},
    {x: ringRadius * 0.72, z: -ringRadius * 0.72, c: '#b6f0a8', l: 'MEMORY'},
    {x: 0, z: -ringRadius, c: '#c4a7ff', l: 'CAMERA'},
    {x: -ringRadius * 0.72, z: -ringRadius * 0.72, c: '#7fd1ff', l: 'DISPLAY'},
    {x: -ringRadius, z: 0, c: '#7fd1ff', l: 'SoC'},
    {x: -ringRadius * 0.72, z: ringRadius * 0.72, c: '#7fd1ff', l: 'ANTENNA'},
  ];
  const modules = [];
  for (const n of ringNodes) {
    const m = nodeModule(n.x, n.z, n.c, n.l);
    g.add(m);
    modules.push({node: m, x: n.x, z: n.z});
  }
  // connectors
  for (const m of modules) {
    const path = [[0, 0.98, 0], [m.x * 0.55, 0.98, m.z * 0.55], [m.x, 0.98, m.z]];
    const line = tubeCurve(path, 0.0025, emissive(m.node.children[1].material.color.getHex(), 0.25), 20);
    line.position.y = 0.002;
    g.add(line);
  }

  // tap finger
  const finger = new THREE.Group();
  finger.position.set(0, 1.35, 0);
  finger.add(cyl(0.014, 0.014, 0.14, 20, mat('#d8c3a5', {roughness: 0.8}), 0, -0.07, 0));
  finger.add(sphere(0.016, mat('#d8c3a5', {roughness: 0.8}), 0, -0.145, 0, 18));
  g.add(finger);

  // ripple
  const ripple = torus(0.01, 0.003, emissive('#7fd1ff', 0.8), 0, 1.012, 0, Math.PI / 2);
  g.add(ripple);

  // signal pulse path
  const pulsePath = [
    [0, 1.02, 0.25], [0.3, 1.02, 0.55], [0.65, 1.02, 0.68], [0.9, 1.02, 0.3],
    [0.9, 1.02, 0], [0.65, 1.02, -0.3], [0.3, 1.02, -0.55], [0, 1.02, -0.25],
  ];
  const pulseCurve = new THREE.CatmullRomCurve3(pulsePath.map(p => new THREE.Vector3(...p)));
  const pulse = sphere(0.008, emissive('#b6f0a8', 1.8), 0, 0, 0, 16);
  g.add(pulse);
  const pulseTrail = [];
  for (let i = 0; i < 8; i++) {
    const s = sphere(0.003 + i * 0.0004, emissive('#7fd1ff', 1.2), 0, 0, 0, 10);
    g.add(s);
    pulseTrail.push(s);
  }

  // cross-section inset
  const section = new THREE.Group();
  section.position.set(0, 0.82, -0.75);
  section.add(box(0.18, 0.006, 0.1, mat('#111820', {roughness: 0.5}), 0, 0, 0));
  section.add(box(0.16, 0.002, 0.08, emissive('#7fd1ff', 0.35), 0, 0.006, 0));
  section.add(box(0.16, 0.002, 0.08, emissive('#ffb46b', 0.3), 0, 0.01, 0));
  section.add(box(0.16, 0.002, 0.08, emissive('#b6f0a8', 0.3), 0, 0.014, 0));
  section.add(makeLabel('STACK', {width: 0.12, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(240,250,255,.7)', align: 'center'}));
  g.add(section);

  const dust = makeDust(200, 101);
  g.add(dust);

  const key = new THREE.DirectionalLight('#d8f0ff', 1.6);
  key.position.set(-1.5, 2.8, 1.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2.5; key.shadow.camera.right = 2.5;
  key.shadow.camera.top = 2.5; key.shadow.camera.bottom = -2.5;
  g.add(key);
  const cyan = new THREE.PointLight('#5fc8ff', 0.4, 5);
  cyan.position.set(0, 1.4, 0);
  g.add(cyan);

  return {
    group: g,
    pois,
    update(localT, t) {
      const tapCycle = (t % 6) / 6;
      finger.position.y = 1.35 - Math.exp(-tapCycle * 12) * 0.32;
      ripple.scale.setScalar(0.6 + tapCycle * 1.8);
      ripple.material.opacity = Math.max(0, 0.8 * (1 - tapCycle));
      const u = (t * 0.28) % 1;
      pulse.position.copy(pulseCurve.getPointAt(u));
      pulseTrail.forEach((s, i) => {
        const uu = (u - i * 0.04 + 1) % 1;
        s.position.copy(pulseCurve.getPointAt(uu));
        s.material.opacity = 0.2 + 0.6 * (1 - i / 8);
      });
      modules.forEach((m, i) => {
        const n = m.node.children[1];
        n.material.emissiveIntensity = 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.6 + i));
      });
      dust.userData.update(t, 0.1);
    },
    dispose() {},
  };
}
