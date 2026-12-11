import * as THREE from 'three';
import {
  mat, metal, glass, emissive, box, cyl, torus, plane, sphere, makeScreen, makeLabel,
  contactShadow, dustField, glowSprite, makeChip, updateScreen, tubeCurve, clamp, lerp, smooth,
} from '../gfx.js';
import {makeBackdrop, makeFloor, makeBench, makeWorkLight, makeHaze, makeDust} from '../stage.js';

const PANEL_W = 0.52, PANEL_H = 0.3;

function panelTexture(ctx, w, h, t, kind = 'color') {
  ctx.clearRect(0, 0, w, h);
  if (kind === 'lcd') {
    ctx.fillStyle = '#eef6ff'; ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(90,150,255,.55)'); g.addColorStop(0.5, 'rgba(255,210,140,.45)'); g.addColorStop(1, 'rgba(90,255,190,.35)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = '#05070b'; ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.7);
    g.addColorStop(0, '#3b6ea8'); g.addColorStop(0.5, '#1b2a44'); g.addColorStop(1, '#05070b');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) {
      const x = (i * 73.1 + Math.sin(t * 0.1 + i) * 12) % w;
      const y = (i * 47.3 + Math.cos(t * 0.08 + i * 1.4) * 9) % h;
      ctx.fillStyle = `rgba(255,225,170,${0.2 + (i % 4) * 0.12})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
}

export function buildDisplay() {
  const g = new THREE.Group();
  const pois = {
    screen: {c: [0, 1.05, 0], r: 2.1, az: -0.65, hgt: 1.55, fov: 34},
    pixels: {c: [0, 1.06, 0.01], r: 0.95, az: -0.45, hgt: 1.1, fov: 30},
    subpixels: {c: [0, 1.06, 0.01], r: 0.55, az: 0.35, hgt: 1.0, fov: 26},
    split: {c: [0, 1.2, 0.35], r: 1.35, az: -0.55, hgt: 1.5, fov: 34},
    lcd: {c: [-0.34, 1.2, 0.35], r: 0.8, az: -0.35, hgt: 1.2, fov: 30},
    oled: {c: [0.34, 1.2, 0.35], r: 0.8, az: 0.35, hgt: 1.2, fov: 30},
    black: {c: [0.34, 1.2, 0.35], r: 0.55, az: 0.2, hgt: 1.15, fov: 26},
    refresh: {c: [0, 1.06, 0.01], r: 0.9, az: -0.2, hgt: 1.1, fov: 30},
    scroll: {c: [0, 1.05, 0], r: 1.5, az: 0.3, hgt: 1.4, fov: 34},
  };

  g.add(makeBackdrop({top: '#0c0d14', bottom: '#030407', glow: '#2a3a6a'}));
  g.add(makeFloor({color: '#08090d', grid: true}));
  g.add(makeBench({top: '#1a1e26', edge: '#3a4250', height: 0.84, depth: 3.4}));
  g.add(makeHaze());
  g.add(makeWorkLight({pos: [-1.2, 2.4, -1.8], color: '#d8e6ff', intensity: 1.9}));

  // main panel
  const panel = new THREE.Group();
  panel.position.set(0, 1.02, 0);
  panel.rotation.y = -0.1;
  panel.rotation.x = 0.04;
  panel.add(box(PANEL_W, 0.018, PANEL_H, mat('#0a0b0f', {roughness: 0.35, metalness: 0.4}), 0, 0, 0));
  const screen = makeScreen(PANEL_W * 0.92, PANEL_H * 0.9, (ctx, w, h, t) => panelTexture(ctx, w, h, t, 'color'), {dpr: 2});
  screen.position.set(0, 0.008, 0);
  panel.add(screen);
  panel.add(box(PANEL_W * 0.92, 0.001, PANEL_H * 0.9, emissive('#ffffff', 0.05), 0, 0.009, 0));
  g.add(panel);
  g.add(contactShadow(0.35, 0.5));

  // macro pixel grid (floating in front of the panel, physically mounted on a frame)
  const pixelFrame = new THREE.Group();
  pixelFrame.position.set(0, 1.06, 0.02);
  pixelFrame.rotation.y = -0.1;
  pixelFrame.rotation.x = 0.04;
  pixelFrame.add(box(0.3, 0.004, 0.18, mat('#11151c', {roughness: 0.4}), 0, 0, 0));
  const subpixelMats = [emissive('#ff4d4d', 0.9), emissive('#4dff88', 0.9), emissive('#4d8cff', 0.9)];
  for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++) {
    const px = (x - 4.5) * 0.026, py = (y - 2.5) * 0.026;
    const pxMesh = box(0.022, 0.0015, 0.022, mat('#0b0d12', {roughness: 0.2}), px, 0.0025, py);
    pixelFrame.add(pxMesh);
    for (let s = 0; s < 3; s++) {
      const sx = px + (s - 1) * 0.006;
      const sp = box(0.0055, 0.0012, 0.0055, subpixelMats[s], sx, 0.0038, py);
      pixelFrame.add(sp);
    }
  }
  g.add(pixelFrame);
  const pixelLabel = makeLabel('PIXEL', {width: 0.16, height: 0.018, fontSize: 10, bg: 'transparent', color: 'rgba(240,250,255,.75)', align: 'center'});
  pixelLabel.position.set(0, 0.235, 0.02);
  g.add(pixelLabel);

  // split comparison panels
  const split = new THREE.Group();
  split.position.set(0, 1.34, 0.38);
  split.rotation.y = -0.12;
  // LCD
  const lcd = new THREE.Group();
  lcd.position.set(-0.22, 0, 0);
  lcd.add(box(0.24, 0.012, 0.15, mat('#0a0b0f', {roughness: 0.35}), 0, 0, 0));
  lcd.add(plane(0.22, 0.13, new THREE.MeshBasicMaterial({color: '#e8f2ff'}), 0, 0.006, 0));
  lcd.add(plane(0.22, 0.13, glass('#bfe9ff', 0.2), 0, 0.012, 0));
  lcd.add(makeLabel('LCD', {width: 0.1, height: 0.018, fontSize: 10, bg: 'transparent', color: '#bfe9ff', align: 'center'}));
  split.add(lcd);
  // OLED
  const oled = new THREE.Group();
  oled.position.set(0.22, 0, 0);
  oled.add(box(0.24, 0.012, 0.15, mat('#05060a', {roughness: 0.35}), 0, 0, 0));
  for (let y = 0; y < 4; y++) for (let x = 0; x < 7; x++) {
    const on = (x + y) % 3 !== 0;
    oled.add(box(0.024, 0.002, 0.024, on ? emissive((x + y) % 3 === 0 ? '#ff5a5a' : (x + y) % 3 === 1 ? '#5aff8a' : '#5a8aff', 1.1) : mat('#05060a', {roughness: 0.3}), (x - 3) * 0.029, 0.006, (y - 1.5) * 0.029));
  }
  oled.add(makeLabel('OLED', {width: 0.1, height: 0.018, fontSize: 10, bg: 'transparent', color: '#ffd166', align: 'center'}));
  split.add(oled);
  split.add(makeLabel('TWO WAYS TO MAKE LIGHT', {width: 0.36, height: 0.018, fontSize: 10, bg: 'transparent', color: 'rgba(240,250,255,.65)', align: 'center'}));
  g.add(split);
  g.add(contactShadow(0.3, 0.35));

  // refresh scan
  const scan = plane(PANEL_W * 0.92, 0.006, new THREE.MeshBasicMaterial({color: '#8fd0ff', transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false}), 0, 0.01, 0);
  scan.position.z = 0.012;
  panel.add(scan);
  const refreshBadge = makeLabel('60 Hz', {width: 0.12, height: 0.024, fontSize: 12, bg: 'rgba(4,8,14,.6)', color: '#9fe0ff', align: 'center'});
  refreshBadge.position.set(0.16, 0.03, 0.02);
  panel.add(refreshBadge);

  // scrolling feed
  const scrollGroup = new THREE.Group();
  scrollGroup.position.set(0, 1.02, 0);
  scrollGroup.rotation.y = -0.1;
  scrollGroup.add(box(0.3, 0.006, 0.16, mat('#0a0b0f', {roughness: 0.3}), 0, 0, 0));
  const cards = [];
  for (let i = 0; i < 4; i++) {
    const card = new THREE.Group();
    card.position.set(0, 0.03 + i * 0.035, 0.002);
    card.add(box(0.24, 0.028, 0.002, mat(i % 2 ? '#233a5a' : '#3a2a4a', {roughness: 0.4}), 0, 0, 0));
    card.add(box(0.03, 0.018, 0.002, emissive(i % 2 ? '#ffd166' : '#7fd1ff', 0.7), -0.08, 0.0, 0));
    scrollGroup.add(card);
    cards.push(card);
  }
  g.add(scrollGroup);

  const dust = makeDust(180, 61);
  g.add(dust);

  const key = new THREE.DirectionalLight('#d8e6ff', 1.7);
  key.position.set(-1.4, 2.8, 1.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2.5; key.shadow.camera.right = 2.5;
  key.shadow.camera.top = 2.5; key.shadow.camera.bottom = -2.5;
  g.add(key);
  const cool = new THREE.PointLight('#5a8cff', 0.45, 5);
  cool.position.set(0.2, 1.4, 0);
  g.add(cool);

  return {
    group: g,
    pois,
    update(localT, t) {
      scan.position.y = -PANEL_H * 0.4 + ((t * 0.45) % 1) * PANEL_H * 0.8;
      scan.material.opacity = 0.12 + 0.18 * Math.sin(t * 2.4);
      pixelFrame.children.forEach((child, i) => {
        if (child.material && child.material.emissive) {
          child.material.emissiveIntensity = 0.55 + 0.45 * Math.sin(t * 1.6 + i * 0.35);
        }
      });
      cards.forEach((card, i) => { card.position.y = 0.03 + i * 0.035 + Math.sin(t * 0.5 + i) * 0.004; });
      dust.userData.update(t, 0.1);
    },
    dispose() {},
  };
}
