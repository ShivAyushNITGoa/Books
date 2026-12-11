import * as THREE from 'three';
import {
  mat, metal, glass, emissive, box, cyl, torus, plane, sphere, makeScreen, makeLabel,
  contactShadow, dustField, glowSprite, makeChip, updateScreen, tubeCurve, clamp, lerp, smooth,
} from '../gfx.js';
import {makeBackdrop, makeFloor, makeBench, makeWorkLight, makeHaze, makeDust} from '../stage.js';

const WAFER_R = 0.24;

function waferTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(512, 512, 0, 512, 512, 512);
  g.addColorStop(0, '#3d5f7a'); g.addColorStop(0.55, '#243b52'); g.addColorStop(1, '#0c1620');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(512, 512, 512, 0, Math.PI * 2); ctx.fill();
  for (let y = 60; y < 960; y += 90) for (let x = 60; x < 960; x += 90) {
    if (Math.hypot(x - 512, y - 512) > 470) continue;
    ctx.fillStyle = `hsla(${190 + (x / 960) * 70},70%,65%,.35)`;
    ctx.fillRect(x - 22, y - 22, 44, 44);
    ctx.strokeStyle = 'rgba(180,220,255,.25)'; ctx.strokeRect(x - 22, y - 22, 44, 44);
  }
  ctx.strokeStyle = 'rgba(220,240,255,.4)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(512, 512, 498, Math.PI * 1.05, Math.PI * 1.15); ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildFab() {
  const g = new THREE.Group();
  const pois = {
    wafer: {c: [0, 0.95, 0], r: 1.7, az: -0.6, hgt: 1.35, fov: 34},
    ingot: {c: [-0.9, 0.95, 0.3], r: 0.8, az: -0.35, hgt: 1.05, fov: 30},
    litho: {c: [0, 1.1, 0], r: 1.5, az: -0.7, hgt: 1.5, fov: 34},
    mask: {c: [0, 1.22, 0], r: 0.8, az: -0.35, hgt: 1.2, fov: 28},
    resist: {c: [0, 0.95, 0], r: 0.8, az: 0.35, hgt: 1.05, fov: 28},
    exposure: {c: [0, 1.05, 0], r: 1.0, az: 0.1, hgt: 1.2, fov: 30},
    etch: {c: [0.62, 0.95, 0.35], r: 0.8, az: -0.35, hgt: 1.0, fov: 30},
    layers: {c: [0.62, 0.95, 0.35], r: 0.7, az: 0.35, hgt: 1.0, fov: 28},
    euv: {c: [-0.62, 1.15, -0.3], r: 0.9, az: -0.35, hgt: 1.2, fov: 30},
    machine: {c: [0, 1.2, 0], r: 2.4, az: -0.7, hgt: 1.7, fov: 32},
    contrast: {c: [0, 1.1, 0], r: 2.6, az: -0.5, hgt: 1.6, fov: 34},
    dicing: {c: [-0.7, 0.95, -0.25], r: 0.85, az: 0.35, hgt: 1.0, fov: 30},
    package: {c: [0.7, 0.95, -0.25], r: 0.8, az: -0.35, hgt: 1.0, fov: 30},
    phone: {c: [0, 0.95, 0.6], r: 1.6, az: -0.6, hgt: 1.3, fov: 34},
  };

  g.add(makeBackdrop({top: '#0c141c', bottom: '#04070a', glow: '#2f6f8a'}));
  g.add(makeFloor({color: '#0a0e13', grid: true}));
  g.add(makeHaze());
  g.add(makeWorkLight({pos: [-1.4, 2.4, -1.6], color: '#d8f0ff', intensity: 1.8}));

  // machine frame
  const frame = new THREE.Group();
  for (const x of [-1.05, 1.05]) frame.add(cyl(0.03, 0.03, 2.6, metal('#8d98a8', 0.3), x, 1.3, 0));
  frame.add(box(2.2, 0.04, 0.06, metal('#8d98a8', 0.3), 0, 2.6, 0));
  frame.add(box(2.2, 0.04, 0.06, metal('#8d98a8', 0.3), 0, 0.95, 0));
  g.add(frame);

  // silicon ingot / boule
  const ingot = new THREE.Group();
  ingot.position.set(-0.9, 0.86, 0.3);
  ingot.add(box(0.16, 0.01, 0.12, mat('#151b24', {roughness: 0.5}), 0, 0, 0));
  ingot.add(cyl(0.085, 0.095, 0.14, 32, mat('#8fa6bd', {roughness: 0.45, metalness: 0.18}), 0, 0.07, 0));
  ingot.add(torus(0.085, 0.004, metal('#c7d0dc', 0.25), 0, 0.145, 0));
  ingot.add(makeLabel('Si', {width: 0.05, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(240,250,255,.7)', align: 'center'}));
  g.add(ingot);

  // wafer chuck
  const chuck = new THREE.Group();
  chuck.position.set(0, 0.95, 0);
  chuck.add(cyl(0.27, 0.27, 0.03, 32, metal('#8d98a8', 0.3), 0, 0, 0));
  chuck.add(cyl(0.04, 0.04, 0.05, 16, metal('#6d7887', 0.3), 0, 0.03, 0));
  g.add(chuck);

  const wafer = new THREE.Mesh(new THREE.CylinderGeometry(WAFER_R, WAFER_R, 0.006, 64, 1), new THREE.MeshStandardMaterial({
    map: waferTexture(), roughness: 0.35, metalness: 0.25, side: THREE.DoubleSide,
  }));
  wafer.position.y = 0.033;
  wafer.userData.spin = 0;
  chuck.add(wafer);
  g.add(chuck);
  g.add(contactShadow(0.3, 0.5));

  // mask stage
  const maskStage = new THREE.Group();
  maskStage.position.set(0, 1.22, 0);
  maskStage.add(box(0.3, 0.012, 0.3, mat('#111820', {roughness: 0.4}), 0, 0, 0));
  const maskMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({
    color: '#9fd8ff', transparent: true, opacity: 0.25,
  }));
  maskMesh.position.y = 0.012;
  maskStage.add(maskMesh);
  // pattern
  const pattern = new THREE.Group();
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
    pattern.add(box(0.018, 0.001, 0.018, emissive('#9fd8ff', 0.5), x * 0.03, 0.014, y * 0.03));
  }
  maskStage.add(pattern);
  g.add(maskStage);

  // lens
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 32, 1, true), glass('#bfe9ff', 0.12));
  lens.position.set(0, 1.08, 0);
  g.add(lens);

  // light beam
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 32), new THREE.MeshBasicMaterial({color: '#bfe9ff', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide}));
  beam.position.set(0, 0.8, 0);
  beam.rotation.x = Math.PI;
  g.add(beam);
  const beamCore = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.35, 16), new THREE.MeshBasicMaterial({color: '#d8f0ff', transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false}));
  beamCore.position.set(0, 0.78, 0);
  g.add(beamCore);

  // resist film
  const resist = cyl(WAFER_R * 0.99, WAFER_R * 0.99, 0.001, 64, new THREE.MeshStandardMaterial({color: '#c9a86a', transparent: true, opacity: 0.35, roughness: 0.2}), 0, 0.037, 0);
  chuck.add(resist);

  // etch / deposition sample
  const sample = new THREE.Group();
  sample.position.set(0.62, 0.86, 0.35);
  sample.add(box(0.12, 0.008, 0.1, mat('#1a2430', {roughness: 0.5}), 0, 0, 0));
  const filmMats = [mat('#c9a86a', {roughness: 0.3}), mat('#8fa6bd', {roughness: 0.4}), mat('#c9a86a', {roughness: 0.3}), mat('#6f8fa8', {roughness: 0.4})];
  for (let i = 0; i < 4; i++) {
    const f = box(0.09, 0.0025, 0.08, filmMats[i], 0, 0.008 + i * 0.003, 0);
    sample.add(f);
  }
  sample.add(makeLabel('LAYERS', {width: 0.12, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(240,250,255,.7)', align: 'center'}));
  g.add(sample);

  // EUV source
  const euv = new THREE.Group();
  euv.position.set(-0.62, 1.15, -0.35);
  euv.add(box(0.12, 0.1, 0.12, mat('#1a2430', {roughness: 0.5}), 0, 0, 0));
  const euvGlow = sphere(0.03, emissive('#c9b3ff', 3), 0, 0, 0, 18);
  euv.add(euvGlow);
  euv.add(glowSprite('#c9b3ff', 0.8, 0.6));
  const euvBeam = tubeCurve([[-0.56, 1.15, -0.35], [-0.4, 1.1, -0.2], [-0.1, 1.05, 0]], 0.004, emissive('#c9b3ff', 0.8), 24);
  euv.add(euvBeam);
  g.add(euv);
  g.add(makeLabel('EUV', {width: 0.1, height: 0.016, fontSize: 10, bg: 'transparent', color: '#c9b3ff', align: 'center'}));

  // dicing station
  const dice = new THREE.Group();
  dice.position.set(-0.7, 0.95, -0.25);
  const diceWafer = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.006, 32, 1), new THREE.MeshStandardMaterial({map: waferTexture(), roughness: 0.35, metalness: 0.25}));
  diceWafer.position.y = 0.03;
  dice.add(diceWafer);
  const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 16), metal('#c7d0dc', 0.25));
  blade.position.y = 0.12;
  dice.add(blade);
  const teeth = [];
  for (let i = 0; i < 16; i++) {
    const t = box(0.006, 0.008, 0.006, metal('#c7d0dc', 0.25), 0, 0.08, Math.cos(i / 16 * Math.PI * 2) * 0.012);
    blade.add(t);
    teeth.push(t);
  }
  dice.add(makeLabel('DICE', {width: 0.1, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(240,250,255,.7)', align: 'center'}));
  g.add(dice);

  // package station
  const pack = new THREE.Group();
  pack.position.set(0.72, 0.95, -0.25);
  pack.add(box(0.14, 0.01, 0.12, mat('#111820', {roughness: 0.4}), 0, 0, 0));
  const dieChip = box(0.045, 0.004, 0.045, mat('#2c3e52', {roughness: 0.2, metalness: 0.5}), 0, 0.005, 0);
  pack.add(dieChip);
  for (let i = 0; i < 4; i++) {
    const wire = tubeCurve([[0, 0.006, (i - 1.5) * 0.02], [0.02, 0.012, (i - 1.5) * 0.02], [0.05, 0.006, (i - 1.5) * 0.02]], 0.0015, metal('#e0b36a', 0.5), 12);
    pack.add(wire);
  }
  pack.add(makeLabel('PACKAGE', {width: 0.12, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(240,250,255,.7)', align: 'center'}));
  g.add(pack);

  // phone outline (destination)
  const phone = new THREE.Group();
  phone.position.set(0, 0.95, 0.62);
  phone.add(box(0.152, 0.0085, 0.074, mat('#10141b', {roughness: 0.35, metalness: 0.25}), 0, 0, 0));
  phone.add(makeLabel('YOUR PHONE', {width: 0.14, height: 0.018, fontSize: 10, bg: 'transparent', color: 'rgba(190,220,255,.6)', align: 'center'}));
  g.add(phone);

  const dust = makeDust(200, 91);
  g.add(dust);

  const key = new THREE.DirectionalLight('#d8f0ff', 1.5);
  key.position.set(-1.6, 2.8, 1.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2.5; key.shadow.camera.right = 2.5;
  key.shadow.camera.top = 2.5; key.shadow.camera.bottom = -2.5;
  g.add(key);
  const cyan = new THREE.PointLight('#5fc8ff', 0.5, 5);
  cyan.position.set(0, 1.4, 0);
  g.add(cyan);

  return {
    group: g,
    pois,
    update(localT, t) {
      wafer.rotation.z = Math.sin(t * 0.12) * 0.02;
      maskStage.position.y = 1.22 + Math.sin(t * 0.3) * 0.01;
      maskMesh.material.opacity = 0.18 + 0.12 * (0.5 + 0.5 * Math.sin(t * 1.8));
      beamCore.material.opacity = 0.15 + 0.15 * (0.5 + 0.5 * Math.sin(t * 2.4));
      resist.material.opacity = 0.2 + 0.25 * (0.5 + 0.5 * Math.sin(t * 1.2));
      sample.children.forEach((child, i) => { if (child.material && child.material.opacity !== undefined) child.material.opacity = 0.7 + 0.3 * Math.sin(t * 0.8 + i); });
      blade.rotation.z = t * 2.4;
      dust.userData.update(t, 0.08);
    },
    dispose() {},
  };
}
