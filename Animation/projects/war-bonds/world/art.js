/** Playful flat cut-out art: canvas painters → CanvasTextures. */
export const C = {
  ink: '#12203a', cream: '#fff3d6', gold: '#f5a623', orange: '#ff8a5c',
  red: '#e4572e', pink: '#ff9ec4', sky: '#7ec8e3', blue: '#3f7fd8',
  green: '#3f9b58', leaf: '#7dffa0', purple: '#8a6fd8', brown: '#8a5a3b',
  white: '#ffffff', navy: '#0e1626', slate: '#26334f',
};

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function ink(ctx, lw = 14) {
  ctx.strokeStyle = C.ink; ctx.lineWidth = lw;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
}

/** Dot eyes + mouth mood on a face circle. */
export function face(ctx, cx, cy, r, mood = 'happy') {
  ctx.fillStyle = C.ink;
  const eo = r * 0.34;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + s * eo, cy - r * 0.12, r * 0.1, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.lineWidth = Math.max(6, r * 0.12); ctx.strokeStyle = C.ink; ctx.lineCap = 'round';
  if (mood === 'happy') ctx.arc(cx, cy + r * 0.18, r * 0.42, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (mood === 'shock') ctx.ellipse(cx, cy + r * 0.3, r * 0.2, r * 0.26, 0, 0, Math.PI * 2);
  else if (mood === 'sad') ctx.arc(cx, cy + r * 0.55, r * 0.38, 1.2 * Math.PI, 1.8 * Math.PI);
  else if (mood === 'smug') { ctx.moveTo(cx - r * 0.3, cy + r * 0.28); ctx.quadraticCurveTo(cx, cy + r * 0.45, cx + r * 0.34, cy + r * 0.16); }
  else ctx.arc(cx, cy + r * 0.25, r * 0.3, 0, Math.PI);
  ctx.stroke();
  if (mood === 'happy' || mood === 'smug') {
    ctx.fillStyle = 'rgba(255,138,92,0.55)';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + s * r * 0.55, cy + r * 0.2, r * 0.14, r * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Big cartoon kid. mood: happy|shock|sad|think|proud */
export function drawKid(ctx, w, h, mood = 'happy', opts = {}) {
  const shirt = opts.shirt || C.blue;
  const cx = w / 2;
  const hy = h * 0.3; const hr = w * 0.26;
  // body
  ctx.fillStyle = shirt; ink(ctx, 12);
  rr(ctx, cx - w * 0.24, hy + hr * 0.7, w * 0.48, h * 0.42, 36); ctx.fill(); ctx.stroke();
  // arms
  ctx.strokeStyle = C.ink; ctx.lineWidth = 26; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.2, hy + hr * 1.1);
  if (opts.wave) { ctx.lineTo(cx - w * 0.42, hy + hr * 0.2); } else { ctx.lineTo(cx - w * 0.36, hy + h * 0.28); }
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.2, hy + hr * 1.1);
  if (opts.point) ctx.lineTo(cx + w * 0.46, hy + h * 0.14);
  else ctx.lineTo(cx + w * 0.36, hy + h * 0.28);
  ctx.stroke();
  // head
  ctx.fillStyle = '#ffd9b8'; ink(ctx, 12);
  ctx.beginPath(); ctx.arc(cx, hy, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // hair tuft
  ctx.fillStyle = C.brown;
  ctx.beginPath();
  ctx.arc(cx, hy - hr * 0.5, hr * 0.62, Math.PI, 2 * Math.PI);
  ctx.fill();
  ctx.fillRect(cx - hr * 0.62, hy - hr * 0.55, hr * 1.24, hr * 0.3);
  face(ctx, cx, hy, hr, mood);
}

export function drawTeacher(ctx, w, h) {
  const cx = w / 2; const hy = h * 0.26; const hr = w * 0.22;
  ctx.fillStyle = C.purple; ink(ctx, 12);
  rr(ctx, cx - w * 0.22, hy + hr * 0.7, w * 0.44, h * 0.5, 30); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd9b8';
  ctx.beginPath(); ctx.arc(cx, hy, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // bun + grey
  ctx.fillStyle = '#cfd6e4';
  ctx.beginPath(); ctx.arc(cx, hy - hr * 0.75, hr * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, hy - hr * 0.45, hr * 0.72, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  // glasses
  ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.arc(cx + s * hr * 0.36, hy - hr * 0.05, hr * 0.26, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(cx - hr * 0.1, hy - hr * 0.05); ctx.lineTo(cx + hr * 0.1, hy - hr * 0.05); ctx.stroke();
  ctx.beginPath(); ctx.lineWidth = 8;
  ctx.arc(cx, hy + hr * 0.3, hr * 0.34, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
}

/** A shiny quarter. */
export function drawQuarter(ctx, w, h, opts = {}) {
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.44;
  ctx.fillStyle = opts.tint || '#e8ecf5'; ink(ctx, Math.max(8, r * 0.12));
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#aab4cc'; ctx.lineWidth = Math.max(3, r * 0.05);
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.font = `900 ${r * 0.9}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(opts.label ?? '25¢', cx, cy + r * 0.05);
}

export function drawCoinStack(ctx, w, h, n = 5) {
  const cw = w * 0.7, ch = h / (n + 2);
  for (let i = 0; i < n; i++) {
    const y = h - (i + 1) * ch;
    ctx.fillStyle = i % 2 ? '#f0f3fa' : '#dfe5f2'; ink(ctx, 6);
    rr(ctx, (w - cw) / 2, y, cw, ch * 0.9, ch * 0.3); ctx.fill(); ctx.stroke();
  }
}

export function drawPriceTag(ctx, w, h, label = '$25') {
  ctx.fillStyle = C.red; ink(ctx, 12);
  ctx.beginPath();
  ctx.moveTo(w * 0.1, h * 0.32); ctx.lineTo(w * 0.55, h * 0.1);
  ctx.lineTo(w * 0.92, h * 0.5); ctx.lineTo(w * 0.5, h * 0.9);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.white;
  ctx.beginPath(); ctx.arc(w * 0.66, h * 0.32, w * 0.05, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.white;
  ctx.font = `900 ${h * 0.3}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, w * 0.45, h * 0.52);
}

export function drawCandy(ctx, w, h, kind = 'wrap') {
  if (kind === 'lolli') {
    ctx.strokeStyle = C.white; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(w / 2, h * 0.9); ctx.lineTo(w / 2, h * 0.5); ctx.stroke();
    ctx.fillStyle = C.pink; ink(ctx, 10);
    ctx.beginPath(); ctx.arc(w / 2, h * 0.34, w * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = C.white; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(w / 2, h * 0.34, w * 0.18, 0.4, 3.6); ctx.stroke();
    return;
  }
  // wrapped candy
  ctx.fillStyle = C.orange; ink(ctx, 10);
  const bw = w * 0.44, bh = h * 0.4, x = (w - bw) / 2, y = (h - bh) / 2;
  rr(ctx, x, y, bw, bh, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.pink;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    const cx = w / 2 + s * (bw / 2 + w * 0.13);
    ctx.moveTo(w / 2 + s * bw / 2, y + 4);
    ctx.lineTo(cx, y - h * 0.06);
    ctx.lineTo(cx, y + bh + h * 0.06);
    ctx.lineTo(w / 2 + s * bw / 2, y + bh - 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

export function drawSparkle(ctx, w, h, color = C.gold) {
  ctx.fillStyle = color;
  const cx = w / 2, cy = h / 2;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 ? Math.min(w, h) * 0.14 : Math.min(w, h) * 0.46;
    ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath(); ctx.fill();
}

export function drawArrow(ctx, w, h, color = C.gold) {
  ctx.fillStyle = color; ink(ctx, 8);
  ctx.beginPath();
  ctx.moveTo(w * 0.1, h * 0.36); ctx.lineTo(w * 0.58, h * 0.36);
  ctx.lineTo(w * 0.58, h * 0.14); ctx.lineTo(w * 0.92, h * 0.5);
  ctx.lineTo(w * 0.58, h * 0.86); ctx.lineTo(w * 0.58, h * 0.64);
  ctx.lineTo(w * 0.1, h * 0.64);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

export function drawCheck(ctx, w, h, color = C.leaf) {
  ctx.strokeStyle = color; ctx.lineWidth = Math.min(w, h) * 0.24;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.16, h * 0.52); ctx.lineTo(w * 0.42, h * 0.76);
  ctx.lineTo(w * 0.86, h * 0.24); ctx.stroke();
}

/** Kinetic text sprite. Fits long strings inside the canvas (no mid-word clipping). */
export function textTex(str, opts = {}) {
  const c = makeCanvas(opts.w || 1024, opts.h || 256);
  const ctx = c.getContext('2d');
  let size = opts.size || 120;
  const font = s => `${opts.weight || 900} ${s}px "Trebuchet MS", "Arial Black", sans-serif`;
  const strokeAllow = Math.min(opts.strokeW || 20, 24);
  const maxW = c.width - 80 - strokeAllow;
  ctx.font = font(size);
  let tw = ctx.measureText(str).width;
  if (tw > maxW) {
    size = Math.max(18, Math.floor(size * maxW / tw));
    ctx.font = font(size);
    tw = ctx.measureText(str).width;
  }
  // Vertical fit: the bg pill is size*1.44 tall plus stroke margin.
  const maxH = c.height - 16 - strokeAllow;
  if (size * 1.44 > maxH) {
    size = Math.max(12, Math.floor(maxH / 1.44));
    ctx.font = font(size);
    tw = ctx.measureText(str).width;
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (opts.bg) {
    ctx.fillStyle = opts.bg;
    const tw = ctx.measureText(str).width;
    rr(ctx, c.width / 2 - tw / 2 - 40, c.height / 2 - size * 0.72, tw + 80, size * 1.44, size * 0.4);
    ctx.fill();
    if (opts.bgStroke) { ink(ctx, 10); ctx.stroke(); }
  }
  ctx.font = font(size);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = opts.stroke || C.ink;
  // Keep the stroke readable but never let it swallow small fitted text.
  ctx.lineWidth = Math.min(opts.strokeW || size * 0.16, Math.max(3, size * 0.24));
  if (opts.stroke !== 'none') ctx.strokeText(str, c.width / 2, c.height / 2);
  ctx.fillStyle = opts.color || C.cream;
  ctx.fillText(str, c.width / 2, c.height / 2);
  return c;
}

export function bgCanvas(kind, w = 720, h = 1280) {
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const fills = {
    navy: '#101a2e', sky: C.sky, cream: '#fdf1d8', mint: '#dff7e6',
    pink: '#ffe3ee', dusk: '#1b2440', gold: '#ffe9b8', slate: '#1a2742',
  };
  ctx.fillStyle = fills[kind] || fills.navy;
  ctx.fillRect(0, 0, w, h);
  if (kind === 'rays') {
    ctx.save(); ctx.translate(w * 0.5, h * 0.42);
    for (let i = 0; i < 14; i++) {
      ctx.rotate((Math.PI * 2) / 14);
      ctx.fillStyle = i % 2 ? 'rgba(245,166,35,0.16)' : 'rgba(245,166,35,0.06)';
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(w * 1.6, -w * 0.16); ctx.lineTo(w * 1.6, w * 0.16);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  } else if (kind === 'dots') {
    ctx.fillStyle = 'rgba(18,32,58,0.08)';
    for (let y = 40; y < h; y += 90) for (let x = 40 + ((y / 90) % 2) * 45; x < w; x += 90) {
      ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === 'stripes') {
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let x = -h; x < w; x += 110) {
      ctx.save(); ctx.translate(x, 0); ctx.rotate(0.32);
      ctx.fillRect(0, -h, 46, h * 3); ctx.restore();
    }
  } else if (kind === 'stars') {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 60; i++) {
      const x = (i * 137.5) % w, y = (i * 89.7) % h;
      ctx.beginPath(); ctx.arc(x, y, (i % 3) + 1.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === 'grid') {
    ctx.strokeStyle = 'rgba(18,32,58,0.1)'; ctx.lineWidth = 3;
    for (let x = 0; x <= w; x += 72) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += 72) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }
  return c;
}

export function drawSchool(ctx, w, h) {
  const bw = w * 0.8, bh = h * 0.5, x = (w - bw) / 2, y = h * 0.4;
  ctx.fillStyle = C.cream; ink(ctx, 12);
  rr(ctx, x, y, bw, bh, 10); ctx.fill(); ctx.stroke();
  // roof
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.moveTo(x - 24, y + 6); ctx.lineTo(w / 2, y - h * 0.22); ctx.lineTo(x + bw + 24, y + 6);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // door + windows
  ctx.fillStyle = C.brown;
  rr(ctx, w / 2 - bw * 0.09, y + bh * 0.42, bw * 0.18, bh * 0.58, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.sky;
  for (const fx of [0.14, 0.7]) {
    rr(ctx, x + bw * fx, y + bh * 0.18, bw * 0.16, bh * 0.2, 6); ctx.fill(); ctx.stroke();
  }
  // bell tower
  ctx.fillStyle = C.cream;
  rr(ctx, w / 2 - bw * 0.1, y - h * 0.3, bw * 0.2, h * 0.12, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.gold;
  ctx.beginPath(); ctx.arc(w / 2, y - h * 0.24, w * 0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // flag
  ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(w * 0.86, y - h * 0.1); ctx.lineTo(w * 0.86, y - h * 0.3); ctx.stroke();
  ctx.fillStyle = C.gold;
  ctx.beginPath(); ctx.moveTo(w * 0.86, y - h * 0.3); ctx.lineTo(w * 0.98, y - h * 0.26);
  ctx.lineTo(w * 0.86, y - h * 0.21); ctx.closePath(); ctx.fill();
}

export function drawShip(ctx, w, h) {
  ctx.fillStyle = C.slate; ink(ctx, 10);
  ctx.beginPath();
  ctx.moveTo(w * 0.06, h * 0.6); ctx.lineTo(w * 0.94, h * 0.6);
  ctx.lineTo(w * 0.8, h * 0.82); ctx.lineTo(w * 0.18, h * 0.82);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.cream;
  rr(ctx, w * 0.3, h * 0.38, w * 0.34, h * 0.2, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.red;
  rr(ctx, w * 0.38, h * 0.24, w * 0.1, h * 0.16, 4); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(w * 0.68, h * 0.38); ctx.lineTo(w * 0.68, h * 0.16); ctx.stroke();
  ctx.fillStyle = C.gold;
  ctx.beginPath(); ctx.moveTo(w * 0.68, h * 0.16); ctx.lineTo(w * 0.8, h * 0.21);
  ctx.lineTo(w * 0.68, h * 0.26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.sky;
  ctx.beginPath(); ctx.ellipse(w / 2, h * 0.9, w * 0.44, h * 0.06, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawPlane(ctx, w, h) {
  ctx.fillStyle = '#9fb4d8'; ink(ctx, 10);
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.52, w * 0.38, h * 0.12, -0.12, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  // wing
  ctx.fillStyle = C.slate;
  ctx.beginPath();
  ctx.moveTo(w * 0.3, h * 0.5); ctx.lineTo(w * 0.52, h * 0.5);
  ctx.lineTo(w * 0.44, h * 0.24); ctx.lineTo(w * 0.3, h * 0.26);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // tail
  ctx.beginPath();
  ctx.moveTo(w * 0.82, h * 0.48); ctx.lineTo(w * 0.94, h * 0.3);
  ctx.lineTo(w * 0.9, h * 0.52);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // prop
  ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(w * 0.14, h * 0.3); ctx.lineTo(w * 0.14, h * 0.72); ctx.stroke();
  ctx.fillStyle = C.gold;
  ctx.beginPath(); ctx.arc(w * 0.14, h * 0.51, w * 0.035, 0, Math.PI * 2); ctx.fill();
}

export function drawTank(ctx, w, h) {
  ctx.fillStyle = C.green; ink(ctx, 10);
  rr(ctx, w * 0.12, h * 0.44, w * 0.72, h * 0.26, 12); ctx.fill(); ctx.stroke();
  rr(ctx, w * 0.3, h * 0.3, w * 0.3, h * 0.16, 8); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(w * 0.6, h * 0.37); ctx.lineTo(w * 0.92, h * 0.3); ctx.stroke();
  // treads
  ctx.fillStyle = C.navy;
  rr(ctx, w * 0.1, h * 0.66, w * 0.76, h * 0.16, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.cream;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(w * (0.2 + i * 0.14), h * 0.74, w * 0.045, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawBond(ctx, w, h) {
  ctx.fillStyle = C.cream; ink(ctx, 12);
  rr(ctx, w * 0.06, h * 0.08, w * 0.88, h * 0.84, 14); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = C.gold; ctx.lineWidth = 8;
  rr(ctx, w * 0.11, h * 0.13, w * 0.78, h * 0.74, 10); ctx.stroke();
  ctx.fillStyle = C.navy;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const bbudget = w * 0.78 - 16;
  let s1 = h * 0.13;
  ctx.font = `900 ${s1}px "Trebuchet MS", sans-serif`;
  while (ctx.measureText('WAR BOND').width > bbudget && s1 > 8) {
    s1 -= 1; ctx.font = `900 ${s1}px "Trebuchet MS", sans-serif`;
  }
  ctx.fillText('WAR BOND', w / 2, h * 0.3);
  let s2 = h * 0.07;
  ctx.font = `700 ${s2}px "Trebuchet MS", sans-serif`;
  while (ctx.measureText('UNITED STATES · 1943').width > bbudget && s2 > 6) {
    s2 -= 0.5; ctx.font = `700 ${s2}px "Trebuchet MS", sans-serif`;
  }
  ctx.fillStyle = C.red;
  ctx.fillText('UNITED STATES · 1943', w / 2, h * 0.45);
  // eagle star
  ctx.fillStyle = C.gold; ink(ctx, 6);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? h * 0.08 : h * 0.17;
    ctx[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * r, h * 0.66 + Math.sin(a) * r);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.ink;
  let s3 = h * 0.06;
  ctx.font = `700 ${s3}px "Trebuchet MS", sans-serif`;
  while (ctx.measureText('WE OWE YOU + INTEREST').width > bbudget && s3 > 5) {
    s3 -= 0.5; ctx.font = `700 ${s3}px "Trebuchet MS", sans-serif`;
  }
  ctx.fillText('WE OWE YOU + INTEREST', w / 2, h * 0.85);
}

export function drawPiggy(ctx, w, h, mood = 'sad') {
  ctx.fillStyle = C.pink; ink(ctx, 11);
  ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.55, w * 0.36, h * 0.27, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  // ears, snout, legs
  ctx.beginPath();
  ctx.moveTo(w * 0.6, h * 0.34); ctx.lineTo(w * 0.7, h * 0.2); ctx.lineTo(w * 0.74, h * 0.36);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff7fae';
  ctx.beginPath(); ctx.ellipse(w * 0.82, h * 0.55, w * 0.08, h * 0.07, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.beginPath(); ctx.arc(w * 0.83, h * 0.55, w * 0.014, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.pink; ink(ctx, 9);
  for (const fx of [0.3, 0.6]) {
    rr(ctx, w * fx, h * 0.75, w * 0.09, h * 0.14, 6); ctx.fill(); ctx.stroke();
  }
  // coin slot + lone quarter balance
  ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(w * 0.38, h * 0.33); ctx.lineTo(w * 0.56, h * 0.33); ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.beginPath(); ctx.arc(w * 0.3, h * 0.48, w * 0.03, 0, Math.PI * 2); ctx.fill();
  ctx.font = `900 ${h * 0.1}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  if (mood === 'sad') face(ctx, w * 0.3, h * 0.5, h * 0.06, 'sad');
}

export function drawStamp(ctx, w, h) {
  const x = w * 0.08, y = h * 0.12, bw = w * 0.84, bh = h * 0.76;
  // perforated edge
  ctx.fillStyle = C.white;
  rr(ctx, x - 8, y - 8, bw + 16, bh + 16, 10); ctx.fill();
  ctx.fillStyle = C.red;
  rr(ctx, x, y, bw, bh, 8); ctx.fill();
  ctx.fillStyle = C.orange;
  rr(ctx, x + 14, y + 14, bw - 28, bh - 28, 6); ctx.fill();
  ctx.fillStyle = C.cream;
  ctx.font = `900 ${h * 0.3}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('25¢', w / 2, h * 0.44);
  ctx.font = `700 ${h * 0.12}px "Trebuchet MS", sans-serif`;
  ctx.fillStyle = C.navy;
  ctx.fillText('W.S.S.', w / 2, h * 0.72);
}

export function drawBooklet(ctx, w, h) {
  ctx.fillStyle = C.blue; ink(ctx, 12);
  rr(ctx, w * 0.1, h * 0.08, w * 0.8, h * 0.84, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.cream;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tbudget = w * 0.8 - 24;
  let tf = h * 0.11;
  ctx.font = `900 ${tf}px "Trebuchet MS", sans-serif`;
  while (ctx.measureText('WAR SAVINGS').width > tbudget && tf > 10) {
    tf -= 1; ctx.font = `900 ${tf}px "Trebuchet MS", sans-serif`;
  }
  ctx.fillText('WAR SAVINGS', w / 2, h * 0.2);
  let sf = tf * 0.92;
  ctx.font = `900 ${sf}px "Trebuchet MS", sans-serif`;
  while (ctx.measureText('STAMPS').width > tbudget && sf > 10) {
    sf -= 1; ctx.font = `900 ${sf}px "Trebuchet MS", sans-serif`;
  }
  ctx.fillText('STAMPS', w / 2, h * 0.32);
  // stamp grid slots
  const cols = 4, rows = 5, gx = w * 0.18, gy = h * 0.4, gw = w * 0.64, gh = h * 0.46;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = gx + c * (gw / cols), y = gy + r * (gh / rows);
    ctx.strokeStyle = 'rgba(255,243,214,0.7)'; ctx.lineWidth = 4;
    ctx.setLineDash([7, 6]);
    rr(ctx, x + 4, y + 4, gw / cols - 10, gh / rows - 10, 5); ctx.stroke();
    ctx.setLineDash([]);
  }
}

export function drawBicycle(ctx, w, h) {
  ctx.strokeStyle = C.ink; ctx.lineWidth = 12;
  const wr = h * 0.2;
  for (const cx of [w * 0.26, w * 0.74]) {
    ctx.beginPath(); ctx.arc(cx, h * 0.68, wr, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(cx, h * 0.68);
      ctx.lineTo(cx + Math.cos(a) * wr, h * 0.68 + Math.sin(a) * wr);
      ctx.stroke();
    }
    ctx.lineWidth = 12;
  }
  ctx.strokeStyle = C.red; ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(w * 0.26, h * 0.68); ctx.lineTo(w * 0.46, h * 0.42);
  ctx.lineTo(w * 0.66, h * 0.42); ctx.lineTo(w * 0.74, h * 0.68);
  ctx.moveTo(w * 0.46, h * 0.42); ctx.lineTo(w * 0.58, h * 0.68);
  ctx.lineTo(w * 0.74, h * 0.68);
  ctx.stroke();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(w * 0.66, h * 0.42); ctx.lineTo(w * 0.68, h * 0.26);
  ctx.lineTo(w * 0.8, h * 0.26); ctx.stroke();
}

export function drawJeep(ctx, w, h) {
  // body
  ctx.fillStyle = C.green; ink(ctx, 10);
  rr(ctx, w * 0.08, h * 0.4, w * 0.84, h * 0.3, 12); ctx.fill(); ctx.stroke();
  rr(ctx, w * 0.5, h * 0.2, w * 0.34, h * 0.22, 8); ctx.fill(); ctx.stroke();
  // canvas top
  ctx.fillStyle = C.cream;
  rr(ctx, w * 0.52, h * 0.22, w * 0.3, h * 0.08, 6); ctx.fill();
  // windshield
  ctx.fillStyle = C.sky;
  rr(ctx, w * 0.52, h * 0.32, w * 0.28, h * 0.09, 5); ctx.fill(); ctx.stroke();
  // star
  ctx.fillStyle = C.cream;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? h * 0.045 : h * 0.1;
    ctx[i ? 'lineTo' : 'moveTo'](w * 0.28 + Math.cos(a) * r, h * 0.55 + Math.sin(a) * r);
  }
  ctx.closePath(); ctx.fill();
  // wheels
  ctx.fillStyle = C.navy; ink(ctx, 8);
  for (const cx of [w * 0.26, w * 0.74]) {
    ctx.beginPath(); ctx.arc(cx, h * 0.74, h * 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.cream;
    ctx.beginPath(); ctx.arc(cx, h * 0.74, h * 0.05, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.navy;
  }
}

export function drawJar(ctx, w, h) {
  ctx.fillStyle = 'rgba(126,200,227,0.5)'; ink(ctx, 11);
  rr(ctx, w * 0.16, h * 0.2, w * 0.68, h * 0.7, 24); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.slate;
  rr(ctx, w * 0.2, h * 0.1, w * 0.6, h * 0.12, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.gold;
  ctx.font = `900 ${h * 0.1}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('FOR BONDS', w / 2, h * 0.56);
}

export function drawCard(ctx, w, h) {
  ctx.fillStyle = '#f7f1e3'; ink(ctx, 10);
  rr(ctx, w * 0.1, h * 0.08, w * 0.8, h * 0.84, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.red;
  rr(ctx, w * 0.16, h * 0.14, w * 0.68, h * 0.3, 8); ctx.fill();
  ctx.fillStyle = C.white;
  ctx.font = `900 ${h * 0.13}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('ROOKIE', w / 2, h * 0.29);
  ctx.fillStyle = C.ink;
  ctx.font = `700 ${h * 0.08}px "Trebuchet MS", sans-serif`;
  ctx.fillText('★ ★ ★', w / 2, h * 0.58);
  ctx.fillText('CARD · 1943', w / 2, h * 0.74);
}

export function drawReport(ctx, w, h) {
  ctx.fillStyle = '#f6f1e4'; ink(ctx, 12);
  rr(ctx, w * 0.1, h * 0.06, w * 0.8, h * 0.88, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.font = `900 ${h * 0.09}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('WAR BONDS SOLD', w / 2, h * 0.2);
  ctx.font = `700 ${h * 0.055}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'left';
  let y = h * 0.34;
  for (const line of ['SHIPS ......... LOTS', 'PLANES ....... MORE', 'JEEPS ........ WOW', 'CHILDREN ..... MILLIONS']) {
    ctx.fillText(line, w * 0.18, y); y += h * 0.1;
  }
  ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(w * 0.18, h * 0.8); ctx.quadraticCurveTo(w * 0.4, h * 0.72, w * 0.6, h * 0.8);
  ctx.quadraticCurveTo(w * 0.72, h * 0.86, w * 0.82, h * 0.78); ctx.stroke();
}

export function drawOfficial(ctx, w, h) {
  // generic 1940s official at a podium (no real likeness)
  const cx = w / 2;
  ctx.fillStyle = C.slate; ink(ctx, 11);
  rr(ctx, cx - w * 0.2, h * 0.34, w * 0.4, h * 0.3, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd9b8';
  ctx.beginPath(); ctx.arc(cx, h * 0.24, w * 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#cfd6e4';
  ctx.beginPath(); ctx.arc(cx, h * 0.19, w * 0.15, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  face(ctx, cx, h * 0.25, w * 0.13, 'proud');
  // podium
  ctx.fillStyle = C.brown;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.3, h * 0.6); ctx.lineTo(cx + w * 0.3, h * 0.6);
  ctx.lineTo(cx + w * 0.24, h * 0.98); ctx.lineTo(cx - w * 0.24, h * 0.98);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.gold;
  ctx.beginPath(); ctx.arc(cx, h * 0.78, w * 0.09, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

export function drawMoneyPile(ctx, w, h) {
  // mound of coins + bills
  ctx.fillStyle = '#dfe5f2'; ink(ctx, 9);
  ctx.beginPath();
  ctx.moveTo(w * 0.05, h * 0.9);
  ctx.quadraticCurveTo(w * 0.2, h * 0.4, w * 0.5, h * 0.34);
  ctx.quadraticCurveTo(w * 0.8, h * 0.4, w * 0.95, h * 0.9);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const [px, py, pr] of [[0.3, 0.66, 0.09], [0.55, 0.58, 0.1], [0.45, 0.8, 0.1], [0.7, 0.76, 0.09], [0.2, 0.82, 0.08]]) {
    ctx.fillStyle = '#eef1f9';
    ctx.beginPath(); ctx.ellipse(w * px, h * py, w * pr, h * pr * 0.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
  // gold bills
  ctx.fillStyle = C.gold;
  for (const [bx, by, rot] of [[0.26, 0.5, -0.3], [0.6, 0.44, 0.25], [0.5, 0.68, 0.1]]) {
    ctx.save(); ctx.translate(w * bx, h * by); ctx.rotate(rot);
    rr(ctx, -w * 0.12, -h * 0.045, w * 0.24, h * 0.09, 5); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

export function drawBook(ctx, w, h) {
  ctx.fillStyle = C.red; ink(ctx, 13);
  rr(ctx, w * 0.08, h * 0.1, w * 0.84, h * 0.8, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.gold;
  rr(ctx, w * 0.14, h * 0.16, w * 0.72, h * 0.68, 10); ctx.stroke();
  ctx.font = `900 ${h * 0.1}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = C.cream;
  ctx.fillText('A KID', w / 2, h * 0.34);
  ctx.fillText('DID THIS', w / 2, h * 0.48);
  ctx.fillStyle = C.gold;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? h * 0.05 : h * 0.11;
    ctx[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * r, h * 0.66 + Math.sin(a) * r);
  }
  ctx.closePath(); ctx.fill();
  // spine
  ctx.fillStyle = '#b83b25';
  rr(ctx, w * 0.08, h * 0.1, w * 0.1, h * 0.8, 8); ctx.fill(); ctx.stroke();
}

/* ——— pass-2 polish painters ——— */

export function bgCanvasGrad(kind, w = 720, h = 1280) {
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const tops = {
    navy: '#16233d', dusk: '#232f55', slate: '#2c3f6e',
    sky: '#8fd4ef', mint: '#e7fbef', cream: '#fff6e2',
    pink: '#ffe9f2', gold: '#fff1c9', rays: '#131e36',
    road: '#a8d8f0', stage: '#243358',
  };
  const bots = {
    navy: '#0b1120', dusk: '#121a36', slate: '#1b2a4e',
    sky: '#cdeeff', mint: '#c9f2d8', cream: '#ffe9c4',
    pink: '#ffd3e6', gold: '#ffe08a', rays: '#0c1426',
    road: '#7ec3e8', stage: '#0d1428',
  };
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, tops[kind] || tops.navy);
  g.addColorStop(1, bots[kind] || bots.navy);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // decorative sprinkle by kind
  if (kind === 'rays') {
    ctx.save(); ctx.translate(w * 0.5, h * 0.42);
    for (let i = 0; i < 16; i++) {
      ctx.rotate((Math.PI * 2) / 16);
      ctx.fillStyle = i % 2 ? 'rgba(245,166,35,0.18)' : 'rgba(245,166,35,0.05)';
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(w * 1.7, -w * 0.14); ctx.lineTo(w * 1.7, w * 0.14);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  } else if (kind === 'sky' || kind === 'mint' || kind === 'gold' || kind === 'cream' || kind === 'pink') {
    // soft dots
    ctx.fillStyle = 'rgba(18,32,58,0.07)';
    for (let y = 36; y < h; y += 84) for (let x = 36 + ((y / 84) % 2) * 42; x < w; x += 84) {
      ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === 'dusk' || kind === 'navy' || kind === 'slate' || kind === 'stage') {
    // stars
    for (let i = 0; i < 70; i++) {
      const x = (i * 137.5) % w, y = (i * 89.7) % h;
      ctx.fillStyle = i % 5 ? 'rgba(255,255,255,0.55)' : 'rgba(255,233,150,0.8)';
      ctx.beginPath(); ctx.arc(x, y, (i % 3) + 1.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === 'road') {
    ctx.fillStyle = 'rgba(18,32,58,0.12)';
    for (let x = 0; x < w; x += 60) ctx.fillRect(x, h * 0.62, 30, 8);
  }
  return c;
}

export function drawCloud(ctx, w, h) {
  ctx.fillStyle = 'rgba(255,243,214,0.95)';
  ink(ctx, 8);
  const puffs = [[0.28, 0.55, 0.2], [0.5, 0.42, 0.26], [0.72, 0.55, 0.2], [0.5, 0.6, 0.24]];
  ctx.beginPath();
  for (const [px, py, pr] of puffs) {
    ctx.moveTo(w * (px + pr), h * py);
    ctx.arc(w * px, h * py, w * pr, 0, Math.PI * 2);
  }
  ctx.fill(); ctx.stroke();
}

export function drawDoodleStar(ctx, w, h, color = '#ffd97a') {
  ctx.strokeStyle = color; ctx.lineWidth = Math.min(w, h) * 0.1;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.4;
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.stroke();
}

export function drawShadowTex(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(10,14,26,0.45)');
  g.addColorStop(1, 'rgba(10,14,26,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function drawBunting(ctx, w, h) {
  // triangular flag string for school/celebration scenes
  const n = 8;
  ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, h * 0.2);
  ctx.quadraticCurveTo(w / 2, h * 0.55, w, h * 0.2); ctx.stroke();
  const cols = [C.red, C.gold, C.blue, C.leaf, C.pink];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const x = u * w;
    const y = h * (0.2 + 0.35 * (4 * u * (1 - u)));
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.moveTo(x - 18, y); ctx.lineTo(x + 18, y); ctx.lineTo(x, y + 46);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
  }
}

export function drawMarchingCup(ctx, w, h) {
  // spirit cup / pennant for schools
  ctx.fillStyle = C.gold; ink(ctx, 10);
  ctx.beginPath();
  ctx.moveTo(w * 0.2, h * 0.2); ctx.lineTo(w * 0.8, h * 0.2);
  ctx.lineTo(w * 0.68, h * 0.7); ctx.lineTo(w * 0.32, h * 0.7);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.cream;
  ctx.font = `900 ${h * 0.16}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('GO!', w / 2, h * 0.44);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.7); ctx.lineTo(w * 0.5, h * 0.92); ctx.stroke();
}
