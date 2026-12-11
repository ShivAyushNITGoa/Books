import * as THREE from 'three';
import {
  mat, metal, glass, emissive, box, cyl, torus, plane, sphere, makeScreen, makeLabel,
  contactShadow, dustField, glowSprite, makeChip, updateScreen, tubeCurve, clamp, lerp, smooth,
} from '../gfx.js';
import {makeBackdrop, makeFloor, makeBench, makeWorkLight, makeHaze, makeDust} from '../stage.js';

const PHONE_W = 0.152, PHONE_H = 0.074, PHONE_D = 0.0085;

function starfield(ctx, w, h, t) {
  ctx.fillStyle = '#050a14'; ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w * 0.55, h * 0.42, 0, w * 0.55, h * 0.42, Math.max(w, h) * 0.75);
  g.addColorStop(0, 'rgba(30,80,150,.55)'); g.addColorStop(0.45, 'rgba(12,30,70,.28)'); g.addColorStop(1, 'rgba(2,5,12,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {
    const x = ((i * 137.13 + Math.sin(t * 0.08 + i) * 12) % w + w) % w;
    const y = (i * 83.71 + Math.cos(t * 0.06 + i * 1.7) * 8) % h;
    const r = 0.6 + (i % 4) * 0.35;
    ctx.fillStyle = `rgba(${180 + (i % 4) * 35},${210 + (i % 3) * 25},255,${0.25 + (i % 5) * 0.12})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(120,190,255,.18)'; ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.1, h * (0.2 + i * 0.14));
    ctx.bezierCurveTo(w * 0.35, h * (0.1 + i * 0.12), w * 0.65, h * (0.3 + i * 0.1), w * 0.9, h * (0.18 + i * 0.13));
    ctx.stroke();
  }
}

export function buildIntro() {
  const g = new THREE.Group();
  const pois = {
    phone: {c: [0, 0.9, 0], r: 3.6, az: -0.68, hgt: 1.55, fov: 36},
    screen: {c: [0, 0.88, 0.004], r: 1.25, az: -0.45, hgt: 1.0, fov: 30},
    desk: {c: [0, 0.82, 0.55], r: 2.8, az: 0.55, hgt: 1.15, fov: 34},
  };

  g.add(makeBackdrop({top: '#101a2a', bottom: '#05080d', glow: '#2b4b72'}));
  g.add(makeFloor({color: '#0b0e14', grid: true}));
  g.add(makeBench({top: '#2a241d', edge: '#5a4a35', height: 0.84, depth: 2.8}));
  g.add(makeHaze());
  g.add(makeWorkLight({pos: [0.9, 2.5, -2.1], color: '#ffd3a0', intensity: 2.4}));

  const phone = new THREE.Group();
  phone.position.set(0, 0.852, 0);
  phone.rotation.y = -0.12;
  const body = box(PHONE_W, PHONE_D, PHONE_H, mat('#10141b', {roughness: 0.35, metalness: 0.25}), 0, 0, 0);
  phone.add(body);
  const edge = box(PHONE_W + 0.001, PHONE_D + 0.001, PHONE_H + 0.001, metal('#8d98a8', 0.3), 0, 0, 0);
  edge.renderOrder = 1;
  phone.add(edge);
  const screen = makeScreen(PHONE_W * 0.94, PHONE_H * 0.88, starfield, {dpr: 2});
  screen.position.set(0, PHONE_D * 0.52, 0);
  screen.material.opacity = 0.96;
  phone.add(screen);
  phone.add(box(PHONE_W * 0.94, 0.0008, PHONE_H * 0.88, emissive('#7fb6ff', 0.5), 0, PHONE_D * 0.52, 0));
  // camera island
  const island = box(0.026, 0.0012, 0.016, mat('#151b24', {roughness: 0.3}), PHONE_W * 0.36, PHONE_D * 0.55, PHONE_H * 0.36);
  phone.add(island);
  for (let i = 0; i < 2; i++) {
    const lens = cyl(0.0055, 0.0055, 0.001, 18, glass('#a8d8ff', 0.55), PHONE_W * 0.36 + (i ? 0.008 : -0.008), PHONE_D * 0.56, PHONE_H * 0.36);
    lens.rotation.x = Math.PI / 2;
    phone.add(lens);
  }
  phone.add(makeLabel('CAMERA', {width: 0.05, height: 0.014, fontSize: 10, bg: 'transparent', color: 'rgba(190,215,255,.55)', align: 'left'}));
  phone.add(contactShadow(0.16, 0.5));
  g.add(phone);

  // notebook and pen
  const notebook = new THREE.Group();
  notebook.position.set(-0.34, 0.84, 0.22);
  notebook.rotation.y = 0.18;
  notebook.add(box(0.2, 0.012, 0.14, mat('#1c2530', {roughness: 0.6}), 0, 0, 0));
  notebook.add(box(0.18, 0.006, 0.12, mat('#d8d2c4', {roughness: 0.8}), 0, 0.009, 0));
  for (let i = 0; i < 4; i++) notebook.add(plane(0.001, 0.09, new THREE.MeshBasicMaterial({color: '#7d8aa0', transparent: true, opacity: 0.35}), -0.05, 0.011, -0.03 + i * 0.025));
  g.add(notebook);
  const pen = new THREE.Group();
  pen.position.set(0.22, 0.855, 0.16); pen.rotation.z = 0.15;
  pen.add(cyl(0.004, 0.004, 0.13, 10, metal('#c9d2df', 0.25)));
  pen.add(box(0.024, 0.008, 0.03, mat('#2a3442', {roughness: 0.4}), 0.065, 0, 0));
  g.add(pen);

  // cup
  const cup = new THREE.Group();
  cup.position.set(0.36, 0.84, -0.18);
  cup.add(cyl(0.055, 0.045, 0.09, 28, mat('#d8d2c6', {roughness: 0.55})));
  cup.add(torus(0.05, 0.008, mat('#c7c1b5', 0.4), 0.056, 0.04, 0, 0, Math.PI / 2));
  cup.add(cyl(0.052, 0.052, 0.004, 28, emissive('#6f4a2e', 0.2), 0, 0.092, 0));
  g.add(cup);
  const steam = dustField(18, [0.2, 0.25, 0.2], 5, '#ffd9b0', 0.018);
  steam.position.set(0.36, 0.93, -0.18);
  steam.material.opacity = 0.35;
  g.add(steam);

  // plant
  const plant = new THREE.Group();
  plant.position.set(-0.42, 0.84, -0.25);
  plant.add(cyl(0.055, 0.045, 0.09, 24, mat('#7a4b33', {roughness: 0.8})));
  for (let i = 0; i < 7; i++) {
    const leaf = sphere(0.035 + (i % 3) * 0.008, mat(i % 2 ? '#3f6b4d' : '#4d7d58', {roughness: 0.8}), Math.cos(i * 1.7) * 0.03, 0.08 + (i % 3) * 0.03, Math.sin(i * 1.7) * 0.03);
    leaf.scale.set(1, 1.8, 0.7);
    plant.add(leaf);
  }
  g.add(plant);

  const dust = makeDust(220, 3);
  g.add(dust);

  const flicker = 0.9 + Math.sin(0.6) * 0.04;
  const key = new THREE.DirectionalLight('#ffd8b0', 2.1 * flicker);
  key.position.set(1.6, 3.2, 1.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -3; key.shadow.camera.right = 3;
  key.shadow.camera.top = 3; key.shadow.camera.bottom = -3;
  key.shadow.camera.near = 0.5; key.shadow.camera.far = 8;
  g.add(key);
  const rim = new THREE.DirectionalLight('#6fa8ff', 0.55);
  rim.position.set(-2.2, 1.6, -1.4);
  g.add(rim);
  const fill = new THREE.PointLight('#3b6ea8', 0.35, 5);
  fill.position.set(-1.4, 1.2, -1.2);
  g.add(fill);

  return {
    group: g,
    pois,
    update(localT, t) {
      const pulse = 0.5 + Math.sin(t * 0.9) * 0.04;
      screen.material.emissiveIntensity = pulse;
      if (screen.material.emissive) screen.material.emissiveIntensity = pulse;
      updateScreen(screen, t);
      steam.material.opacity = 0.22 + Math.sin(t * 0.5) * 0.05;
      steam.userData.update(t, 0.06);
      dust.userData.update(t, 0.12);
    },
    dispose() {},
  };
}
