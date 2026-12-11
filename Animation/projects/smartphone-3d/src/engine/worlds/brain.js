import * as THREE from 'three';
import {
  mat, metal, glass, emissive, box, cyl, torus, plane, sphere, makeScreen, makeLabel,
  contactShadow, dustField, glowSprite, makeChip, updateScreen, tubeCurve, clamp, lerp, smooth,
} from '../gfx.js';
import {makeBackdrop, makeFloor, makeBench, makeWorkLight, makeHaze, makeDust} from '../stage.js';

const DIE = 0.072;

export function buildBrain() {
  const g = new THREE.Group();
  const pois = {
    soc: {c: [-0.46, 1.0, 0], r: 1.7, az: -0.55, hgt: 1.35, fov: 34},
    cpu: {c: [-0.46, 1.01, 0.01], r: 0.7, az: -0.35, hgt: 0.95, fov: 30},
    gpu: {c: [-0.46, 1.01, 0.01], r: 0.65, az: 0.35, hgt: 0.95, fov: 30},
    npu: {c: [-0.46, 1.01, 0.01], r: 0.6, az: 0.65, hgt: 0.9, fov: 30},
    io: {c: [-0.46, 1.0, 0.01], r: 0.7, az: 0.95, hgt: 0.95, fov: 30},
    transistor: {c: [0.42, 1.02, 0], r: 1.35, az: -0.6, hgt: 1.25, fov: 34},
    gate: {c: [0.42, 1.13, 0], r: 0.7, az: -0.35, hgt: 0.95, fov: 30},
    channel: {c: [0.42, 1.03, 0], r: 0.65, az: 0.35, hgt: 0.9, fov: 30},
    switch: {c: [0.42, 1.06, 0], r: 0.9, az: 0.05, hgt: 1.0, fov: 30},
    binary: {c: [0.02, 0.93, 0.42], r: 0.9, az: -0.4, hgt: 0.85, fov: 30},
    gates: {c: [0.02, 0.92, 0.18], r: 0.9, az: 0.35, hgt: 0.85, fov: 30},
    array: {c: [0.42, 1.0, 0.3], r: 1.1, az: 0.3, hgt: 1.1, fov: 30},
    die: {c: [-0.46, 1.0, 0.01], r: 0.9, az: -0.6, hgt: 1.15, fov: 28},
  };

  g.add(makeBackdrop({top: '#0d1726', bottom: '#04070c', glow: '#2b5f8a'}));
  g.add(makeFloor({color: '#0a0d14', grid: true}));
  g.add(makeBench({top: '#1b222c', edge: '#3c4858', height: 0.84, depth: 3.2}));
  g.add(makeHaze());
  g.add(makeWorkLight({pos: [-1.2, 2.5, -1.8], color: '#cfe6ff', intensity: 2.0}));

  // SoC package
  const soc = new THREE.Group();
  soc.position.set(-0.46, 0.95, 0);
  soc.add(box(0.105, 0.012, 0.105, mat('#1b2430', {roughness: 0.35, metalness: 0.25}), 0, 0, 0));
  const die = new THREE.Group();
  die.position.set(0, 0.014, 0);
  die.add(box(DIE, 0.003, DIE, mat('#2c3e52', {roughness: 0.2, metalness: 0.45}), 0, 0, 0));
  const blocks = [
    {x: -0.022, z: -0.018, w: 0.026, d: 0.024, c: '#2f6fb5', l: 'CPU'},
    {x: 0.012, z: -0.018, w: 0.022, d: 0.024, c: '#2f8f6a', l: 'GPU'},
    {x: 0.012, z: 0.016, w: 0.018, d: 0.018, c: '#7a55b8', l: 'NPU'},
    {x: -0.022, z: 0.018, w: 0.024, d: 0.018, c: '#b58a45', l: 'IO'},
  ];
  for (const b of blocks) {
    die.add(box(b.w, 0.0015, b.d, emissive(b.c, 0.9), b.x, 0.002, b.z));
    die.add(makeLabel(b.l, {width: 0.045, height: 0.012, fontSize: 8, bg: 'transparent', color: 'rgba(240,250,255,.8)', align: 'center'}).translateX(b.x));
  }
  soc.add(die);
  // pins
  for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0;
    soc.add(box(0.006, 0.012, 0.006, metal('#c7d0dc', 0.3), side ? -0.055 : 0.055, 0.006, (i / 15 - 0.5) * 0.08));
  }
  // heat spreader leaning
  const spreader = box(0.09, 0.006, 0.09, metal('#aeb9c7', 0.25), 0.06, 0.08, 0.06);
  spreader.rotation.z = -0.15;
  soc.add(spreader);
  soc.add(makeLabel('SoC', {width: 0.12, height: 0.02, fontSize: 14, bg: 'transparent', color: 'rgba(200,230,255,.8)', align: 'center'}));
  g.add(soc);
  g.add(contactShadow(0.32, 0.5));

  // giant transistor
  const tr = new THREE.Group();
  tr.position.set(0.42, 0.95, 0);
  tr.add(box(0.24, 0.09, 0.19, mat('#8fa6bd', {roughness: 0.4, metalness: 0.15}), 0, 0, 0));
  // source/drain
  tr.add(box(0.045, 0.055, 0.19, mat('#2f6fb5', {roughness: 0.3, metalness: 0.5}), -0.085, -0.015, 0));
  tr.add(box(0.045, 0.055, 0.19, mat('#2f6fb5', {roughness: 0.3, metalness: 0.5}), 0.085, -0.015, 0));
  // oxide
  tr.add(box(0.05, 0.003, 0.19, emissive('#ffcf8a', 0.7), 0, 0.028, 0));
  // gate
  tr.add(box(0.05, 0.075, 0.19, metal('#c7d0dc', 0.2), 0, 0.075, 0));
  // channel glow
  const channel = box(0.045, 0.004, 0.19, emissive('#7fd1ff', 0.2), 0, 0.004, 0);
  tr.add(channel);
  // current path
  const currentMat = new THREE.LineBasicMaterial({color: '#7fd1ff', transparent: true, opacity: 0.7});
  const current = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-0.065, -0.0, -0.08), new THREE.Vector3(-0.02, 0.002, 0), new THREE.Vector3(0.02, 0.002, 0), new THREE.Vector3(0.065, -0.0, 0.08),
  ]), currentMat);
  tr.add(current);
  // voltage source
  const vs = new THREE.Group();
  vs.position.set(0.14, 0.02, 0.16);
  vs.add(box(0.05, 0.035, 0.035, mat('#1a2028', {roughness: 0.5}), 0, 0, 0));
  vs.add(cyl(0.012, 0.012, 0.008, 16, metal('#c7d0dc', 0.3), 0, 0.02, 0));
  const knob = vs.add(makeChip({w: 0.03, h: 0.01, d: 0.01, body: '#2a3442', die: '#4a5a6a', pins: 4}));
  tr.add(vs);
  const wire = tubeCurve([[-0.085, 0.01, 0.16], [-0.05, 0.03, 0.17], [0.05, 0.03, 0.17], [0.085, 0.01, 0.16]], 0.003, metal('#c7d0dc', 0.3), 20);
  wire.position.set(0, 0, 0);
  tr.add(wire);
  tr.add(makeLabel('GATE', {width: 0.08, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(240,250,255,.8)', align: 'center'}).translateX(0).translateY(0.12));
  tr.add(makeLabel('SOURCE', {width: 0.08, height: 0.014, fontSize: 8, bg: 'transparent', color: 'rgba(240,250,255,.7)', align: 'center'}).translateX(-0.12).translateY(0.04));
  tr.add(makeLabel('DRAIN', {width: 0.08, height: 0.014, fontSize: 8, bg: 'transparent', color: 'rgba(240,250,255,.7)', align: 'center'}).translateX(0.12).translateY(0.04));
  g.add(tr);
  g.add(contactShadow(0.28, 0.5));

  // logic gate module
  const gateModule = new THREE.Group();
  gateModule.position.set(0.02, 0.88, 0.2);
  gateModule.add(box(0.16, 0.008, 0.12, mat('#111820', {roughness: 0.6}), 0, 0, 0));
  for (let i = 0; i < 3; i++) {
    const input = cyl(0.012, 0.012, 0.05, 14, emissive(i === 1 ? '#ffd166' : '#7fd1ff', 0.9), -0.045 + i * 0.045, 0.025, 0);
    gateModule.add(input);
  }
  const out = cyl(0.012, 0.012, 0.05, 14, emissive('#b6f0a8', 0.9), 0.06, 0.025, 0);
  gateModule.add(out);
  gateModule.add(makeLabel('LOGIC', {width: 0.1, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(200,230,255,.7)', align: 'center'}));
  g.add(gateModule);

  // binary cubes
  const binary = new THREE.Group();
  binary.position.set(0.02, 0.92, 0.42);
  for (let i = 0; i < 8; i++) {
    const c = box(0.026, 0.026, 0.026, emissive(i % 2 ? '#ffd166' : '#7fd1ff', 0.9), (i - 3.5) * 0.032, 0, 0);
    binary.add(c);
  }
  binary.add(makeLabel('BINARY', {width: 0.16, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(200,230,255,.7)', align: 'center'}));
  g.add(binary);

  const dust = makeDust(200, 41);
  g.add(dust);

  const key = new THREE.DirectionalLight('#cfe6ff', 1.8);
  key.position.set(-1.6, 2.8, 1.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2.5; key.shadow.camera.right = 2.5;
  key.shadow.camera.top = 2.5; key.shadow.camera.bottom = -2.5;
  g.add(key);
  const cyan = new THREE.PointLight('#3aa6ff', 0.6, 5);
  cyan.position.set(0.42, 1.4, 0);
  g.add(cyan);

  return {
    group: g,
    pois,
    update(localT, t) {
      const on = 0.5 + 0.5 * Math.sin(t * 1.3);
      channel.material.emissiveIntensity = 0.15 + on * 0.7;
      currentMat.opacity = 0.25 + on * 0.65;
      const blink = 0.5 + 0.5 * Math.sin(t * 2.2);
      out.material.emissiveIntensity = 0.6 + blink * 0.5;
      binary.children.forEach((c, i) => { c.material.emissiveIntensity = 0.55 + 0.45 * Math.sin(t * 1.8 + i * 0.9); });
      dust.userData.update(t, 0.1);
    },
    dispose() {},
  };
}
