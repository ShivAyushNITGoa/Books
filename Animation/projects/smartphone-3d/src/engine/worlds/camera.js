import * as THREE from 'three';
import {
  mat, metal, glass, emissive, box, cyl, torus, plane, sphere, makeScreen, makeLabel,
  contactShadow, dustField, glowSprite, makeChip, updateScreen, tubeCurve, clamp, lerp, smooth,
} from '../gfx.js';
import {makeBackdrop, makeFloor, makeBench, makeWorkLight, makeHaze, makeDust} from '../stage.js';

const MODULE_W = 0.19, MODULE_H = 0.11;

function rayLine(a, b, color = '#ffe3b0', opacity = 0.6) {
  const pts = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({
    color, transparent: true, opacity, blending: THREE.AdditiveBlending,
  }));
}

export function buildCamera() {
  const g = new THREE.Group();
  const pois = {
    module: {c: [0, 1.02, 0], r: 1.9, az: -0.7, hgt: 1.45, fov: 34},
    lens: {c: [-0.02, 1.02, 0.02], r: 1.15, az: -0.55, hgt: 1.2, fov: 32},
    sensor: {c: [0.1, 1.0, 0.02], r: 0.7, az: 0.55, hgt: 1.0, fov: 30},
    pixels: {c: [0.1, 1.0, 0.02], r: 0.45, az: 0.35, hgt: 0.9, fov: 26},
    cfa: {c: [0.1, 1.0, 0.02], r: 0.35, az: -0.35, hgt: 0.9, fov: 24},
    isp: {c: [0.02, 0.9, 0.35], r: 0.9, az: -0.4, hgt: 0.9, fov: 30},
    exposures: {c: [0.1, 1.3, -0.25], r: 0.95, az: 0.35, hgt: 1.25, fov: 32},
    stack: {c: [0.1, 1.3, -0.25], r: 0.65, az: -0.3, hgt: 1.15, fov: 28},
    night: {c: [0.1, 1.3, -0.25], r: 0.85, az: 0.1, hgt: 1.2, fov: 30},
  };

  g.add(makeBackdrop({top: '#14131a', bottom: '#05060a', glow: '#3a4a6a'}));
  g.add(makeFloor({color: '#0b0d12', grid: true}));
  g.add(makeBench({top: '#242a34', edge: '#4a5666', height: 0.84, depth: 3.4}));
  g.add(makeHaze());
  g.add(makeWorkLight({pos: [-1.3, 2.5, -1.8], color: '#ffd6a0', intensity: 2.0}));

  // optical bench rail
  const rail = box(1.6, 0.012, 0.05, metal('#8d98a8', 0.25), 0, 0.855, 0.25);
  g.add(rail);

  // camera module cross-section
  const moduleGroup = new THREE.Group();
  moduleGroup.position.set(0, 1.0, 0);
  moduleGroup.rotation.y = -0.12;
  moduleGroup.add(box(MODULE_W, 0.02, MODULE_H, mat('#151b24', {roughness: 0.45, metalness: 0.2}), 0, 0, 0));
  // lens barrel
  const barrel = new THREE.Group();
  barrel.position.set(-0.035, 0, 0);
  barrel.rotation.z = 0.08;
  barrel.add(cyl(0.026, 0.026, 0.035, 24, mat('#2a3442', {roughness: 0.35}), 0, 0, 0));
  const lensElements = [
    cyl(0.021, 0.021, 0.008, 28, glass('#bfe9ff', 0.35), 0, 0.02, 0),
    cyl(0.018, 0.018, 0.012, 28, glass('#ffd9a0', 0.18), 0, 0.045, 0),
    cyl(0.023, 0.023, 0.007, 28, glass('#bfe9ff', 0.3), 0, 0.07, 0),
  ];
  for (const el of lensElements) barrel.add(el);
  moduleGroup.add(barrel);
  // aperture
  moduleGroup.add(torus(0.012, 0.0025, metal('#c7d0dc', 0.3), 0, 0.095, 0.005));
  // sensor
  const sensorGroup = new THREE.Group();
  sensorGroup.position.set(0.075, 0.0, 0.0);
  sensorGroup.rotation.z = -0.05;
  sensorGroup.add(box(0.075, 0.002, 0.055, mat('#0a0d12', {roughness: 0.3}), 0, 0, 0));
  const pixels = [];
  for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) {
    const px = (x - 3.5) * 0.0065, py = (y - 2) * 0.0065;
    const color = (x + y) % 3 === 0 ? '#ff5a5a' : (x + y) % 3 === 1 ? '#5aff8a' : '#5a8aff';
    const p = box(0.0048, 0.0008, 0.0048, emissive(color, 0.55), px, 0.0012, py);
    sensorGroup.add(p);
    pixels.push(p);
  }
  moduleGroup.add(sensorGroup);
  // IR filter
  moduleGroup.add(plane(0.078, 0.058, new THREE.MeshPhysicalMaterial({color: '#6f7dff', transparent: true, opacity: 0.12, roughness: 0.1, side: THREE.DoubleSide}), 0.038, 0.0, 0.004));
  g.add(moduleGroup);
  g.add(contactShadow(0.28, 0.5));

  // light rays
  const rayGroup = new THREE.Group();
  rayGroup.position.set(0, 1.0, 0);
  rayGroup.rotation.y = -0.12;
  const rays = [
    [[-0.16, -0.045, 0.01], [-0.05, -0.018, 0.03], [0.06, 0.0, 0.04]],
    [[-0.16, 0.0, 0.01], [-0.05, 0.0, 0.03], [0.06, 0.0, 0.04]],
    [[-0.16, 0.045, 0.01], [-0.05, 0.018, 0.03], [0.06, 0.0, 0.04]],
  ];
  for (const r of rays) rayGroup.add(rayLine(r[0], r[1], '#ffe3b0', 0.35), rayLine(r[1], r[2], '#ffd9a0', 0.7));
  g.add(rayGroup);

  // ISP board
  const isp = new THREE.Group();
  isp.position.set(0.0, 0.88, 0.42);
  isp.add(box(0.18, 0.005, 0.12, mat('#174d3a', {roughness: 0.5}), 0, 0, 0));
  isp.add(makeChip({w: 0.045, h: 0.03, d: 0.004, body: '#1b2430', die: '#3a5a7a', pins: 10}));
  isp.add(makeChip({w: 0.03, h: 0.022, d: 0.004, body: '#1b2430', die: '#3a5a7a', pins: 8}));
  isp.add(makeLabel('ISP', {width: 0.07, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(200,230,255,.7)', align: 'left'}));
  isp.add(makeLabel('RAW → DENOISE → MERGE', {width: 0.16, height: 0.016, fontSize: 8, bg: 'transparent', color: 'rgba(200,230,255,.55)', align: 'center'}));
  g.add(isp);
  const ispLink = tubeCurve([[-0.02, 0.9, 0.42], [0.0, 0.95, 0.35], [0.05, 0.98, 0.28], [0.075, 1.0, 0.2]], 0.0025, metal('#c7d0dc', 0.3), 24);
  g.add(ispLink);

  // exposure stack
  const exposureGroup = new THREE.Group();
  exposureGroup.position.set(0.12, 1.28, -0.22);
  exposureGroup.rotation.x = -0.12;
  const exposures = [];
  for (let i = 0; i < 3; i++) {
    const expMesh = makeScreen(0.085, 0.06, (ctx, w, h, t) => {
      const v = 0.25 + i * 0.22;
      ctx.fillStyle = `rgba(${30 + i * 20},${70 + i * 25},${110 + i * 30},${v})`; ctx.fillRect(0, 0, w, h);
      for (let j = 0; j < 18; j++) {
        ctx.fillStyle = `rgba(255,235,190,${0.15 + (j % 3) * 0.1})`;
        ctx.fillRect((j * 37 % w), (j * 53 % h), 2, 2);
      }
    }, {dpr: 2});
    const planeMesh = plane(0.085, 0.06, new THREE.MeshBasicMaterial({
      map: expMesh.material.map, transparent: true, depthWrite: false, opacity: 0.55 + i * 0.12,
    }));
    planeMesh.position.set(i * 0.012, (i - 1) * 0.004, 0);
    exposureGroup.add(planeMesh);
    exposures.push(planeMesh);
  }
  exposureGroup.add(makeLabel('MULTI-EXPOSURE', {width: 0.12, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(240,250,255,.7)', align: 'center'}));
  g.add(exposureGroup);
  const combine = tubeCurve([[0.075, 1.0, 0.2], [0.12, 1.18, -0.12], [0.12, 1.28, -0.22]], 0.0025, metal('#c7d0dc', 0.3), 20);
  g.add(combine);

  const dust = makeDust(180, 51);
  g.add(dust);

  const key = new THREE.DirectionalLight('#ffd6a0', 1.8);
  key.position.set(-1.5, 2.8, 1.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2.5; key.shadow.camera.right = 2.5;
  key.shadow.camera.top = 2.5; key.shadow.camera.bottom = -2.5;
  g.add(key);
  const cool = new THREE.PointLight('#5fa8ff', 0.5, 5);
  cool.position.set(0.3, 1.4, 0);
  g.add(cool);

  return {
    group: g,
    pois,
    update(localT, t) {
      pixels.forEach((p, i) => {
        const tw = 0.55 + 0.45 * Math.sin(t * 1.4 + i * 0.7);
        p.material.emissiveIntensity = 0.25 + tw * 0.6;
      });
      rayGroup.children.forEach((line, i) => { line.material.opacity = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2 + i)); });
      exposures.forEach((p, i) => { p.material.opacity = 0.4 + 0.25 * (0.5 + 0.5 * Math.sin(t * 0.8 + i)); });
      dust.userData.update(t, 0.1);
    },
    dispose() {},
  };
}
