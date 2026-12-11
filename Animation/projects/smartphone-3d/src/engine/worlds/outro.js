import * as THREE from 'three';
import {
  mat, metal, glass, emissive, box, cyl, torus, plane, sphere, makeScreen, makeLabel,
  contactShadow, dustField, glowSprite, makeChip, updateScreen, tubeCurve, clamp, lerp, smooth,
} from '../gfx.js';
import {makeBackdrop, makeFloor, makeBench, makeWorkLight, makeHaze, makeDust} from '../stage.js';

const PHONE_W = 0.152, PHONE_H = 0.074;

function starfield(ctx, w, h, t) {
  ctx.fillStyle = '#050a14'; ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w * 0.55, h * 0.42, 0, w * 0.55, h * 0.42, Math.max(w, h) * 0.8);
  g.addColorStop(0, 'rgba(40,100,180,.55)'); g.addColorStop(0.5, 'rgba(12,30,70,.3)'); g.addColorStop(1, 'rgba(2,5,12,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 80; i++) {
    const x = ((i * 137.13 + Math.sin(t * 0.07 + i) * 14) % w + w) % w;
    const y = (i * 83.71 + Math.cos(t * 0.06 + i * 1.7) * 9) % h;
    const r = 0.6 + (i % 4) * 0.35;
    ctx.fillStyle = `rgba(${180 + (i % 4) * 35},${210 + (i % 3) * 25},255,${0.25 + (i % 5) * 0.12})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

export function buildOutro() {
  const g = new THREE.Group();
  const pois = {
    phone: {c: [0, 0.92, 0], r: 2.6, az: -0.65, hgt: 1.5, fov: 34},
    battery: {c: [-0.52, 0.88, 0.18], r: 0.75, az: 0.35, hgt: 0.95, fov: 30},
    soc: {c: [0.52, 0.88, 0.18], r: 0.75, az: -0.35, hgt: 0.95, fov: 30},
    camera: {c: [0.52, 0.88, -0.2], r: 0.75, az: 0.35, hgt: 0.95, fov: 30},
    antenna: {c: [-0.52, 0.88, -0.2], r: 0.75, az: -0.35, hgt: 0.95, fov: 30},
    sensors: {c: [-0.52, 0.88, 0.2], r: 0.75, az: 0.35, hgt: 0.95, fov: 30},
    wafer: {c: [0.52, 0.88, -0.2], r: 0.75, az: -0.35, hgt: 0.95, fov: 30},
    transistor: {c: [0.52, 0.88, 0.2], r: 0.75, az: 0.35, hgt: 0.95, fov: 30},
    final: {c: [0, 0.92, 0], r: 3.2, az: -0.55, hgt: 1.7, fov: 32},
  };

  g.add(makeBackdrop({top: '#141a2a', bottom: '#070a12', glow: '#3a2a3a'}));
  g.add(makeFloor({color: '#0b0d12', grid: true}));
  g.add(makeBench({top: '#2a241d', edge: '#5a4a35', height: 0.84, depth: 2.8}));
  g.add(makeHaze());
  g.add(makeWorkLight({pos: [-1.1, 2.4, -2.0], color: '#ffd3a0', intensity: 2.0}));

  // window with dusk city
  const windowFrame = new THREE.Group();
  windowFrame.position.set(0, 2.35, -5.2);
  windowFrame.add(box(3.6, 2.2, 0.04, mat('#1a1f2a', {roughness: 0.4}), 0, 0, 0));
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.0), new THREE.MeshBasicMaterial({color: '#1a243a'}));
  sky.position.set(0, 0.02, 0.02);
  windowFrame.add(sky);
  const city = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const w = 0.16 + (i % 4) * 0.05;
    const h = 0.25 + ((i * 5) % 10) * 0.07;
    city.add(box(w, h, 0.02, mat('#0a101c', {roughness: 0.9}), (i - 7.5) * 0.19, h / 2, 0.03));
  }
  windowFrame.add(city);
  for (let i = 0; i < 20; i++) {
    const light = box(0.01, 0.01, 0.01, emissive(i % 3 === 0 ? '#ffd166' : '#7fd1ff', 0.8), (i % 12 - 5) * 0.18, 0.1 + Math.floor(i / 12) * 0.3, 0.04);
    city.add(light);
  }
  g.add(windowFrame);

  // phone
  const phone = new THREE.Group();
  phone.position.set(0, 0.9, 0);
  phone.rotation.y = -0.12;
  phone.add(box(PHONE_W, 0.0085, PHONE_H, mat('#10141b', {roughness: 0.35, metalness: 0.25}), 0, 0, 0));
  const scr = makeScreen(PHONE_W * 0.94, PHONE_H * 0.88, starfield, {dpr: 2});
  scr.position.set(0, 0.004, 0);
  phone.add(scr);
  phone.add(box(PHONE_W * 0.94, 0.001, PHONE_H * 0.88, emissive('#7fb6ff', 0.5), 0, 0.005, 0));
  g.add(phone);
  g.add(contactShadow(0.18, 0.5));

  // recap components on desk
  const battery = new THREE.Group();
  battery.position.set(-0.55, 0.86, 0.18);
  battery.add(cyl(0.035, 0.035, 0.07, 20, mat('#151b24', {roughness: 0.5}), 0, 0, 0));
  battery.add(cyl(0.036, 0.036, 0.004, 20, emissive('#ffb46b', 0.5), 0, 0.037, 0));
  battery.add(makeLabel('CELL', {width: 0.08, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(200,220,255,.7)', align: 'center'}));
  g.add(battery);

  const soc = new THREE.Group();
  soc.position.set(0.55, 0.86, 0.18);
  soc.add(box(0.07, 0.012, 0.07, mat('#1b2430', {roughness: 0.35, metalness: 0.25}), 0, 0, 0));
  soc.add(box(0.05, 0.002, 0.05, emissive('#7fd1ff', 0.35), 0, 0.007, 0));
  soc.add(makeChip({w: 0.03, h: 0.03, d: 0.004, body: '#141d28', die: '#3a5a7a', pins: 8}).translateY(0.012));
  g.add(soc);

  const lens = new THREE.Group();
  lens.position.set(0.55, 0.86, -0.22);
  lens.add(cyl(0.03, 0.03, 0.015, 24, mat('#1a2430', {roughness: 0.4}), 0, 0, 0));
  lens.add(cyl(0.018, 0.018, 0.004, 18, glass('#a8d8ff', 0.7), 0, 0.009, 0));
  g.add(lens);

  const antenna = new THREE.Group();
  antenna.position.set(-0.55, 0.86, -0.22);
  antenna.add(torus(0.035, 0.006, metal('#d8b46a', 0.5), 0, 0, 0, Math.PI / 2));
  antenna.add(cyl(0.004, 0.004, 0.05, 8, metal('#d8b46a', 0.5), 0, 0.025, 0));
  g.add(antenna);

  const sensor = new THREE.Group();
  sensor.position.set(-0.55, 0.86, 0.2);
  sensor.add(box(0.04, 0.012, 0.04, mat('#111820', {roughness: 0.5}), 0, 0, 0));
  sensor.add(cyl(0.006, 0.006, 0.006, 12, emissive('#7fd1ff', 0.8), 0, 0.012, 0));
  g.add(sensor);

  const wafer = new THREE.Group();
  wafer.position.set(0.55, 0.86, -0.22);
  wafer.add(cyl(0.05, 0.05, 0.004, 32, new THREE.MeshStandardMaterial({color: '#2c4a66', roughness: 0.3, metalness: 0.2, side: THREE.DoubleSide}), 0, 0, 0));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) wafer.add(box(0.008, 0.001, 0.008, emissive('#7fd1ff', 0.4), (i - 1.5) * 0.012, 0.003, (j - 1.5) * 0.012));
  g.add(wafer);

  const transistor = new THREE.Group();
  transistor.position.set(0.55, 0.86, 0.2);
  transistor.add(box(0.035, 0.012, 0.035, mat('#8fa6bd', {roughness: 0.4}), 0, 0, 0));
  transistor.add(box(0.012, 0.003, 0.035, emissive('#ffcf8a', 0.7), 0, 0.006, 0));
  transistor.add(box(0.012, 0.02, 0.035, metal('#c7d0dc', 0.2), 0, 0.012, 0));
  g.add(transistor);

  const dust = makeDust(220, 111);
  g.add(dust);

  const key = new THREE.DirectionalLight('#ffd3a0', 1.9);
  key.position.set(1.6, 3.2, 1.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -3; key.shadow.camera.right = 3;
  key.shadow.camera.top = 3; key.shadow.camera.bottom = -3;
  g.add(key);
  const cool = new THREE.DirectionalLight('#5a7fff', 0.5);
  cool.position.set(-2.0, 1.8, -1.4);
  g.add(cool);
  const fill = new THREE.PointLight('#3b6ea8', 0.3, 6);
  fill.position.set(-1.4, 1.2, -1.2);
  g.add(fill);

  return {
    group: g,
    pois,
    update(localT, t) {
      updateScreen(scr, t);
      dust.userData.update(t, 0.1);
    },
    dispose() {},
  };
}
