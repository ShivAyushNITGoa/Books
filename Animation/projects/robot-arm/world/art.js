// robot-arm — procedural canvas textures (channel palette: navy / gold / red / cream).

import * as THREE from '../../../engine/vendor/three.module.js';

export const PAL = {
  navy: '#101a2e',
  navy2: '#16233f',
  gold: '#f2b138',
  red: '#e4572e',
  cream: '#fdf1d8',
  steel: '#9aa7bd',
  steelDark: '#5d6a80',
  gunmetal: '#2c3547',
};

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function fitFont(ctx, text, maxW, start, family) {
  let size = start;
  while (size > 10) {
    ctx.font = `900 ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxW) break;
    size -= 2;
  }
  return size;
}

const FAM = 'system-ui, "Segoe UI", sans-serif';

/** Kinetic label texture: text on a navy chip with a gold rail. */
export function textTexture(text, opts = {}) {
  const {
    fg = PAL.cream, bg = 'rgba(13,20,38,0.94)', accent = PAL.gold,
    worldW = 2.2, pad = 0.16, rail = true, uppercase = true,
  } = opts;
  const label = uppercase ? text.toUpperCase() : text;
  const W = 900;
  const probe = makeCanvas(W, 100).getContext('2d');
  const size0 = fitFont(probe, label, W * 0.9, 150, FAM);
  probe.font = `900 ${size0}px ${FAM}`;
  const tw = probe.measureText(label).width;
  const H = Math.round(size0 * (rail ? 2.1 : 1.75));
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  // chip
  const r = Math.round(H * 0.18);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(4, 4, W - 8, H - 8, r);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = accent;
  ctx.stroke();
  // text (fitted)
  const size = fitFont(ctx, label, W * 0.88, size0, FAM);
  ctx.font = `900 ${size}px ${FAM}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = fg;
  ctx.fillText(label, W / 2, rail ? H * 0.44 : H / 2);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  if (rail) {
    ctx.fillStyle = accent;
    ctx.fillRect(W * 0.08, H * 0.78, W * 0.84, Math.max(6, H * 0.07));
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const worldH = worldW * (H / W);
  return { tex, worldW, worldH, canvas: c };
}

/** Big title texture for the reveal card. */
export function titleTexture(text, opts = {}) {
  const { fg = PAL.gold, bg = 'rgba(16,26,46,0.0)', stroke = PAL.navy } = opts;
  const W = 1400;
  const probe = makeCanvas(W, 200).getContext('2d');
  const lines = Array.isArray(text) ? text : [text];
  let size = 230;
  for (const ln of lines) {
    while (size > 20) {
      probe.font = `900 ${size}px ${FAM}`;
      if (probe.measureText(ln).width <= W * 0.94) break;
      size -= 4;
    }
  }
  const H = Math.round(size * 1.5 * lines.length + 40);
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.font = `900 ${size}px ${FAM}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((ln, i) => {
    const y = H * ((i + 0.5) / lines.length);
    ctx.lineWidth = Math.max(10, size * 0.09);
    ctx.strokeStyle = stroke;
    ctx.strokeText(ln, W / 2, y);
    ctx.fillStyle = fg;
    ctx.fillText(ln, W / 2, y);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, canvas: c, aspect: W / H };
}

/** Workshop floor: dark plane with a fading grid. */
export function gridTexture() {
  const S = 1024;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0c1322';
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = 'rgba(90,110,150,0.20)';
  ctx.lineWidth = 2;
  const step = S / 16;
  for (let i = 0; i <= 16; i++) {
    ctx.beginPath(); ctx.moveTo(i * step, 0); ctx.lineTo(i * step, S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * step); ctx.lineTo(S, i * step); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Backdrop: navy gradient, workshop stripes, bokeh, pegboard + tools. */
export function backdropTexture() {
  const W = 640, H = 1024;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1e2c4c');
  g.addColorStop(0.55, '#101a2e');
  g.addColorStop(1, '#0a1120');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let x = 0; x < W; x += 64) ctx.fillRect(x, 0, 18, H);

  // soft bokeh lights (depth)
  let seed = 42;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, y = rnd() * H * 0.85, r = 5 + rnd() * 22;
    const warm = rnd() > 0.45;
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    const col = warm ? '242,177,56' : '140,180,255';
    rg.addColorStop(0, `rgba(${col},${0.05 + rnd() * 0.08})`);
    rg.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  // pegboard with hanging tools (left wall) + shelf (right)
  const px = 40, py = 150, pw = 250, ph = 330;
  ctx.fillStyle = '#0d1526';
  ctx.strokeStyle = '#2b3a58';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  for (let y = py + 22; y < py + ph - 14; y += 26) {
    for (let x = px + 22; x < px + pw - 14; x += 26) {
      ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // hanging tools silhouettes
  ctx.strokeStyle = '#05080f';
  ctx.fillStyle = '#05080f';
  ctx.lineWidth = 10;
  // wrench
  ctx.beginPath(); ctx.moveTo(px + 60, py + 40); ctx.lineTo(px + 60, py + 170); ctx.stroke();
  ctx.beginPath(); ctx.arc(px + 60, py + 34, 16, 0.6, Math.PI * 2 - 0.6); ctx.lineWidth = 9; ctx.stroke();
  // screwdriver
  ctx.fillRect(px + 120, py + 44, 12, 96);
  ctx.beginPath(); ctx.roundRect(px + 114, py + 140, 24, 56, 8); ctx.fill();
  // pliers (two angled bars)
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(px + 186, py + 44); ctx.lineTo(px + 172, py + 150); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px + 186, py + 44); ctx.lineTo(px + 202, py + 150); ctx.stroke();
  // hammer
  ctx.beginPath(); ctx.moveTo(px + 226, py + 50); ctx.lineTo(px + 226, py + 160); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(px + 204, py + 34, 46, 26, 6); ctx.fill();

  // shelf with boxes
  const sx = 400, sy = 470, sw = 210;
  ctx.fillStyle = '#243352';
  ctx.fillRect(sx, sy, sw, 14);
  ctx.fillStyle = '#1a2743';
  ctx.fillRect(sx + 18, sy - 64, 64, 64);
  ctx.fillStyle = '#223355';
  ctx.fillRect(sx + 96, sy - 44, 48, 44);
  ctx.fillStyle = '#18233d';
  ctx.fillRect(sx + 156, sy - 78, 42, 78);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(sx + 20, sy + 14, 10, 34);
  ctx.fillRect(sx + sw - 30, sy + 14, 10, 34);

  // soft gold glow bottom-center (stage feel)
  const rg = ctx.createRadialGradient(W / 2, H * 0.8, 40, W / 2, H * 0.8, W * 0.7);
  rg.addColorStop(0, 'rgba(242,177,56,0.10)');
  rg.addColorStop(1, 'rgba(242,177,56,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Workbench top: dark brushed slate with a warm front edge. */
export function tableTexture() {
  const W = 512, H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a3346');
  g.addColorStop(0.5, '#222a3b');
  g.addColorStop(1, '#1b2231');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // brushed streaks
  for (let i = 0; i < 220; i++) {
    ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
    const y = Math.random() * H;
    ctx.fillRect(0, y, W, 1);
  }
  // subtle panel seams
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  // gold pinstripe near the front edge
  ctx.fillStyle = 'rgba(242,177,56,0.85)';
  ctx.fillRect(0, H - 22, W, 5);
  ctx.fillStyle = 'rgba(242,177,56,0.25)';
  ctx.fillRect(0, H - 14, W, 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft warm light pool for the floor. */
export function blueprintTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 384;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#16305f';
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = 'rgba(214,232,255,0.55)';
  ctx.lineWidth = 2;
  for (let x = 16; x < 512; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 384); ctx.stroke();
  }
  for (let y = 16; y < 384; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(240,246,255,0.95)';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 364);
  // part sketch: a simple arm elevation
  ctx.lineWidth = 8;
  ctx.strokeRect(150, 90, 60, 170);
  ctx.beginPath(); ctx.arc(180, 90, 46, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(220, 90); ctx.lineTo(340, 140); ctx.stroke();
  ctx.strokeRect(330, 120, 70, 44);
  // title block
  ctx.fillStyle = 'rgba(240,246,255,0.95)';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('AX-07', 28, 344);
  ctx.font = 'bold 18px monospace';
  ctx.fillText('SHOULDER MOUNT', 150, 344);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function glowTexture() {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, 10, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(242,177,56,0.30)');
  g.addColorStop(0.5, 'rgba(242,177,56,0.10)');
  g.addColorStop(1, 'rgba(242,177,56,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  return new THREE.CanvasTexture(c);
}

/** Brushed-metal panel map. */
export function metalTexture(base = '#8f9bb3', dark = '#5d6a80') {
  const W = 256, H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)';
    const y = Math.random() * H;
    ctx.fillRect(0, y, W, 1 + Math.random() * 2);
  }
  ctx.fillStyle = dark;
  ctx.fillRect(0, H - 26, W, 26);
  // panel seams + stencil markings (industrial detail)
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(5, 5, W - 10, H - 10);
  ctx.beginPath();
  ctx.moveTo(0, H * 0.5); ctx.lineTo(W, H * 0.5);
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(W * 0.08, H * 0.66, W * 0.34, H * 0.14);
  ctx.fillStyle = 'rgba(245,248,255,0.7)';
  ctx.font = 'bold 30px monospace';
  ctx.fillText('AX-07', W * 0.11, H * 0.76);
  ctx.font = 'bold 20px monospace';
  ctx.fillText('ISO-4', W * 0.58, H * 0.3);
  // rivet dots along the top seam
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  for (let x = 24; x < W - 16; x += 56) {
    ctx.beginPath(); ctx.arc(x, H * 0.5, 4, 0, Math.PI * 2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft round contact shadow. */
export function shadowTexture() {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, 8, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(0,0,0,0.55)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

/** Gear face texture (teeth drawn as canvas circle pattern). */
export function gearTexture() {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c9d2e2';
  ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d6a80';
  ctx.lineWidth = 10;
  ctx.stroke();
  // spokes
  ctx.strokeStyle = '#7c8aa5';
  ctx.lineWidth = 14;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(S / 2, S / 2);
    ctx.lineTo(S / 2 + Math.cos(a) * S * 0.4, S / 2 + Math.sin(a) * S * 0.4);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a4356';
  ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.12, 0, Math.PI * 2); ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Load the circular channel logo as a texture. */
export function logoTexture(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const S = 720;
      const c = makeCanvas(S, S);
      const ctx = c.getContext('2d');
      // circular mask
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, S / 2 - 6, 0, Math.PI * 2);
      ctx.clip();
      const scale = Math.max(S / img.width, S / img.height);
      const w = img.width * scale, h = img.height * scale;
      ctx.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
      ctx.lineWidth = 12;
      ctx.strokeStyle = PAL.gold;
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, S / 2 - 8, 0, Math.PI * 2);
      ctx.stroke();
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      resolve(tex);
    };
    img.onerror = reject;
    img.src = url;
  });
}
