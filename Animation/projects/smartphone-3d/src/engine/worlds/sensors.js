import * as THREE from 'three';
import {
  mat, metal, glass, emissive, box, cyl, torus, plane, sphere, makeScreen, makeLabel,
  contactShadow, dustField, glowSprite, makeChip, updateScreen, tubeCurve, arcLine, clamp, lerp, smooth,
} from '../gfx.js';
import {makeBackdrop, makeFloor, makeBench, makeWorkLight, makeHaze, makeDust} from '../stage.js';

function fingerprintTexture(w = 512, h = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = w;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0a0f16'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(140,200,255,.75)'; ctx.lineWidth = 1.4;
  const cx = w / 2, cy = h / 2;
  for (let r = 12; r < 230; r += 11) {
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      const rr = r + Math.sin(a * 3 + r * 0.04) * 3;
      const x = cx + Math.cos(a) * rr * 0.78;
      const y = cy + Math.sin(a) * rr;
      if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(120,180,255,.3)';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath(); ctx.moveTo(w * 0.15, h * (0.15 + i * 0.08)); ctx.lineTo(w * 0.85, h * (0.15 + i * 0.08)); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildSensors() {
  const g = new THREE.Group();
  const pois = {
    phone: {c: [0, 1.05, 0], r: 1.7, az: -0.65, hgt: 1.4, fov: 34},
    proximity: {c: [-0.62, 0.95, 0.25], r: 0.95, az: -0.35, hgt: 1.05, fov: 32},
    motion: {c: [0.62, 1.05, 0.25], r: 1.05, az: -0.55, hgt: 1.25, fov: 32},
    accel: {c: [0.62, 1.05, 0.25], r: 0.7, az: -0.35, hgt: 1.15, fov: 28},
    gyro: {c: [0.62, 1.05, 0.25], r: 0.7, az: 0.35, hgt: 1.15, fov: 28},
    axes: {c: [0.62, 1.05, 0.25], r: 0.9, az: 0.05, hgt: 1.15, fov: 28},
    light: {c: [-0.62, 0.95, -0.25], r: 0.9, az: -0.35, hgt: 1.0, fov: 30},
    mic: {c: [0.62, 0.95, -0.25], r: 0.85, az: 0.35, hgt: 1.0, fov: 30},
    fingerprint: {c: [0.0, 0.86, 0.55], r: 0.85, az: -0.35, hgt: 0.95, fov: 30},
    face: {c: [0.0, 1.12, -0.55], r: 0.9, az: 0.2, hgt: 1.25, fov: 30},
    senses: {c: [0, 1.0, 0.1], r: 1.9, az: -0.65, hgt: 1.5, fov: 34},
  };

  g.add(makeBackdrop({top: '#0d1020', bottom: '#04050a', glow: '#3a3a7a'}));
  g.add(makeFloor({color: '#080a10', grid: true}));
  g.add(makeBench({top: '#1a1e2a', edge: '#394052', height: 0.84, depth: 3.0}));
  g.add(makeHaze());
  g.add(makeWorkLight({pos: [-1.2, 2.4, -1.8], color: '#d8d2ff', intensity: 1.8}));

  // phone on gimbal
  const gimbal = new THREE.Group();
  gimbal.position.set(0, 1.02, 0);
  gimbal.add(cyl(0.035, 0.035, 0.012, 16, metal('#8d98a8', 0.3), 0, 0, 0));
  const phone = new THREE.Group();
  phone.position.y = 0.05;
  phone.rotation.y = -0.12;
  phone.rotation.x = 0.03;
  phone.add(box(0.152, 0.0085, 0.074, mat('#10141b', {roughness: 0.35, metalness: 0.25}), 0, 0, 0));
  const scr = makeScreen(0.138, 0.066, (ctx, w, h, t) => {
    ctx.fillStyle = '#07101c'; ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(60,120,200,.5)'); g.addColorStop(1, 'rgba(255,180,100,.25)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 25; i++) {
      ctx.fillStyle = `rgba(180,220,255,${0.15 + (i % 4) * 0.12})`;
      ctx.fillRect((i * 67 % w), (i * 43 % h), 1.5, 1.5);
    }
  }, {dpr: 2});
  scr.position.set(0, 0.004, 0);
  phone.add(scr);
  gimbal.add(phone);
  g.add(gimbal);

  // proximity station
  const prox = new THREE.Group();
  prox.position.set(-0.62, 0.88, 0.28);
  prox.add(box(0.09, 0.01, 0.07, mat('#111820', {roughness: 0.5}), 0, 0, 0));
  const proxChip = prox.add(makeChip({w: 0.035, h: 0.006, d: 0.025, body: '#1b2430', die: '#3a5a7a', pins: 6}));
  proxChip.position.set(0, 0.006, 0);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 24), new THREE.MeshBasicMaterial({color: '#7fd1ff', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide}));
  beam.position.set(0, 0.06, 0.06);
  beam.rotation.x = -Math.PI / 2;
  prox.add(beam);
  const finger = new THREE.Group();
  finger.position.set(0, 0.1, 0.18);
  finger.add(cyl(0.012, 0.012, 0.1, 18, mat('#d8c3a5', {roughness: 0.8}), 0, 0, 0));
  finger.add(sphere(0.014, mat('#d8c3a5', {roughness: 0.8}), 0, 0.055, 0, 18));
  prox.add(finger);
  g.add(prox);

  // motion station: gimbal rings
  const motion = new THREE.Group();
  motion.position.set(0.62, 0.88, 0.28);
  motion.add(cyl(0.04, 0.04, 0.012, 16, metal('#8d98a8', 0.3), 0, 0, 0));
  const ringX = torus(0.085, 0.004, metal('#c7d0dc', 0.35), 0, 0, 0, 0, Math.PI / 2);
  const ringY = torus(0.085, 0.004, metal('#c7d0dc', 0.35), 0, 0, 0, Math.PI / 2, 0);
  const ringZ = torus(0.085, 0.004, metal('#c7d0dc', 0.35), 0, 0, 0, 0, 0);
  motion.add(ringX, ringY, ringZ);
  const core = sphere(0.025, emissive('#7fd1ff', 0.8), 0, 0, 0, 18);
  motion.add(core);
  g.add(motion);
  g.add(makeLabel('GYRO', {width: 0.1, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(240,250,255,.7)', align: 'center'}).translateX(0).translateY(0.12).translateZ(0.02));

  // light station
  const light = new THREE.Group();
  light.position.set(-0.62, 0.88, -0.28);
  light.add(cyl(0.012, 0.012, 0.03, 12, metal('#c7d0dc', 0.3), 0, 0.015, 0));
  const bulb = sphere(0.025, emissive('#ffd9a0', 1.5), 0, 0.035, 0, 16);
  light.add(bulb);
  const rays = [];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    rays.push(arcLine(0.09, a, a + 0.35, 0.035, '#ffd9a0', 0.25));
  }
  for (const r of rays) light.add(r);
  const diode = box(0.035, 0.01, 0.035, mat('#1b2430', {roughness: 0.5}), 0, 0, 0.1);
  light.add(diode);
  g.add(light);

  // mic station
  const mic = new THREE.Group();
  mic.position.set(0.62, 0.88, -0.28);
  mic.add(cyl(0.018, 0.018, 0.02, 20, metal('#c7d0dc', 0.3), 0, 0, 0));
  mic.add(torus(0.02, 0.002, metal('#c7d0dc', 0.3), 0, 0.01, 0));
  const waves = [];
  for (let i = 0; i < 3; i++) {
    const ring = torus(0.05 + i * 0.035, 0.003, emissive('#7fd1ff', 0.4), 0, 0.02, 0, 0, Math.PI / 2);
    mic.add(ring);
    waves.push(ring);
  }
  g.add(mic);

  // fingerprint station
  const fp = new THREE.Group();
  fp.position.set(0, 0.86, 0.58);
  fp.add(box(0.16, 0.01, 0.1, mat('#111820', {roughness: 0.5}), 0, 0, 0));
  const fpPlane = plane(0.13, 0.075, new THREE.MeshBasicMaterial({map: fingerprintTexture(), transparent: true}), 0, 0.006, 0);
  fp.add(fpPlane);
  const scan = plane(0.13, 0.004, new THREE.MeshBasicMaterial({color: '#7fd1ff', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false}), 0, 0.007, 0);
  fp.add(scan);
  g.add(fp);
  g.add(makeLabel('FINGERPRINT', {width: 0.18, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(240,250,255,.7)', align: 'center'}).translateY(0.08));

  // face recognition wireframe
  const face = new THREE.Group();
  face.position.set(0, 1.15, -0.58);
  const head = sphere(0.13, new THREE.MeshBasicMaterial({color: '#7fd1ff', wireframe: true, transparent: true, opacity: 0.35}), 0, 0, 0, 24);
  head.scale.set(0.8, 1.1, 0.9);
  face.add(head);
  const scanPlane = plane(0.22, 0.004, new THREE.MeshBasicMaterial({color: '#7fd1ff', transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false}), 0, 0, 0);
  face.add(scanPlane);
  g.add(face);
  g.add(makeLabel('FACE', {width: 0.1, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(240,250,255,.7)', align: 'center'}).translateY(0.2));

  const dust = makeDust(200, 81);
  g.add(dust);

  const key = new THREE.DirectionalLight('#d8d2ff', 1.6);
  key.position.set(-1.5, 2.8, 1.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2.5; key.shadow.camera.right = 2.5;
  key.shadow.camera.top = 2.5; key.shadow.camera.bottom = -2.5;
  g.add(key);
  const cool = new THREE.PointLight('#5a7fff', 0.4, 5);
  cool.position.set(0.6, 1.4, 0);
  g.add(cool);

  return {
    group: g,
    pois,
    update(localT, t) {
      ringX.rotation.z = Math.sin(t * 1.1) * 0.5;
      ringY.rotation.x = Math.cos(t * 0.9) * 0.5;
      ringZ.rotation.y = Math.sin(t * 1.3) * 0.5;
      core.material.emissiveIntensity = 0.6 + 0.4 * Math.sin(t * 1.8);
      finger.position.z = 0.18 + Math.sin(t * 0.8) * 0.02;
      beam.material.opacity = 0.08 + 0.06 * (0.5 + 0.5 * Math.sin(t * 1.6));
      scan.position.y = -0.03 + ((t * 0.35) % 1) * 0.06;
      scan.material.opacity = 0.25 + 0.25 * Math.sin(t * 2);
      face.children[1].position.y = -0.1 + ((t * 0.4) % 1) * 0.2;
      waves.forEach((r, i) => { r.scale.setScalar(0.8 + 0.2 * Math.sin(t * 1.8 + i)); r.material.opacity = 0.15 + 0.2 * (0.5 + 0.5 * Math.sin(t * 2 + i)); });
      dust.userData.update(t, 0.1);
    },
    dispose() {},
  };
}
