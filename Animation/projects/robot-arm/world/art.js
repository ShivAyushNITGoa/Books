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
  ctx.fillStyle = fg;
  ctx.fillText(label, W / 2, rail ? H * 0.44 : H / 2);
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

/** Backdrop: navy gradient with faint vertical workshop stripes. */
export function backdropTexture() {
  const W = 640, H = 1024;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1a2743');
  g.addColorStop(0.55, '#101a2e');
  g.addColorStop(1, '#0a1120');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let x = 0; x < W; x += 64) ctx.fillRect(x, 0, 18, H);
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
