// Procedural canvas textures: signs, bee stripes, bark, blueprint, chalk board,
// student-loan bill, Mr. Syn wordmark. Deterministic (seeded hash), cached by key.
import {T} from './kit.js';
import {hash} from '../direction/math.js';

const cache = new Map();
export function canvasTex(key, w, h, draw, opts = {}) {
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (opts.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...opts.repeat); }
  cache.set(key, t); return t;
}
export const FONT = 'Caption, Arial Black, sans-serif';

// Image assets (the user's channel logo). film.js awaits ready() before the first frame,
// so every rendered frame has the real pixels (no half-loaded textures in a render).
const pending = [];
export function imageTex(key, url) {
  if (cache.has(key)) return cache.get(key);
  const t = new T.Texture(); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  pending.push(new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => { t.image = img; t.needsUpdate = true; resolve(); };
    img.onerror = () => reject(new Error('image texture failed: ' + url));
    img.src = new URL(url, import.meta.url).href;
  }));
  cache.set(key, t); return t;
}
// Never hang the player on an asset: after 15 s start anyway (the logo fills in when it arrives).
export const ready = () => Promise.race([Promise.all(pending), new Promise(r => setTimeout(r, 15000))]);
/** The Mr. Syn channel logo (assets/mr-syn-logo.png, circular badge with transparent corners). */
export const channelLogo = () => imageTex('channel-logo', '../assets/mr-syn-logo.png');

function hexPath(g, x, y, r, rot = Math.PI / 6) {
  g.beginPath();
  for (let i = 0; i < 6; i++) { const a = rot + i * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), y + r * Math.sin(a)); }
  g.closePath();
}

/** Plain sign: one or more centred lines. */
export function sign(text, {w = 512, h = 128, bg = '#f6e7b8', ink = '#3a2410', size = 64, border = null, lines = null, radius = 0} = {}) {
  return canvasTex(`sign|${text}|${w}|${h}|${bg}|${ink}|${size}|${border}|${lines}`, w, h, g => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    if (border) { g.strokeStyle = border; g.lineWidth = Math.max(5, h * .06); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth); }
    g.fillStyle = ink; g.font = `${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const L = lines || [text];
    L.forEach((line, i) => g.fillText(line, w / 2, h * (i + .5) / L.length + 3));
  });
}

/** Bee abdomen: warm yellow with three dark bands (sphere UV: v runs pole to pole). */
export const beeStripes = (variant = 0) => canvasTex('stripes' + variant, 256, 512, (g, w, h) => {
  g.fillStyle = ['#f6c234', '#f2b628', '#f8cc4a'][variant % 3]; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a1e16';
  for (const [a, b] of [[.30, .40], [.50, .60], [.70, .79]]) g.fillRect(0, a * h, w, (b - a) * h);
  g.fillRect(0, .9 * h, w, .1 * h);
  // fuzz: short soft hair strokes, light on the yellow, warm on the dark bands; stripe edges feathered
  for (let i = 0; i < 1400; i++) {
    const x = hash(i, 91, variant) * w, y = hash(i, 92, variant) * h, v = y / h;
    const dark = [[.30, .40], [.50, .60], [.70, .79], [.9, 1]].some(([a, b]) => v > a && v < b);
    g.strokeStyle = dark ? `rgba(90,62,40,${.25 + hash(i, 93) * .25})` : `rgba(255,236,170,${.22 + hash(i, 93) * .3})`;
    g.lineWidth = 1.5 + hash(i, 94) * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hash(i, 95) - .5) * 5, y + 4 + hash(i, 96) * 7); g.stroke();
  }
});

export const bark = () => canvasTex('bark', 256, 512, (g, w, h) => {
  g.fillStyle = '#6b4a32'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) {
    const x = hash(i, 1) * w, wd = 3 + hash(i, 2) * 9;
    g.fillStyle = `rgba(${40 + hash(i, 3) * 30},${26 + hash(i, 4) * 20},${16},${.35 + hash(i, 5) * .35})`;
    g.fillRect(x, hash(i, 6) * h, wd, 30 + hash(i, 7) * 140);
  }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(160,125,90,.25)'; g.fillRect(hash(i, 8) * w, hash(i, 9) * h, 2, 40 + hash(i, 10) * 80); }
}, {repeat: [3, 6]});

/** Back face / far view of comb: hexagon lattice in wax. */
export const combFace = (honey = false) => canvasTex('comb' + honey, 512, 512, (g, w, h) => {
  g.fillStyle = '#b77a1a'; g.fillRect(0, 0, w, h);
  const r = 16, dx = r * Math.sqrt(3), dy = r * 1.5;
  for (let row = -1; row < h / dy + 1; row++) for (let col = -1; col < w / dx + 1; col++) {
    const x = col * dx + (row & 1 ? dx / 2 : 0), y = row * dy;
    hexPath(g, x, y, r - 2, 0);
    const k = hash(row, col, 77);
    g.fillStyle = honey ? (k > .35 ? '#e8a524' : '#f3d27a') : (k > .6 ? '#d99a2b' : '#c88a24'); g.fill();
    g.lineWidth = 3; g.strokeStyle = '#f2cf7c'; g.stroke();
  }
}, {repeat: [3, 3]});

export const blueprint = () => canvasTex('blueprint', 512, 384, (g, w, h) => {
  g.fillStyle = '#1f4f86'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1;
  for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y < h; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = '#e8f3ff'; g.lineWidth = 4;
  for (const [x, y] of [[200, 170], [200 + 83, 170], [200 + 41, 170 + 72], [200 - 41, 170 + 72], [200 + 41, 170 - 72], [200 - 41, 170 - 72], [200 - 83, 170]]) { hexPath(g, x, y, 46, 0); g.stroke(); }
  g.fillStyle = '#e8f3ff'; g.font = `30px ${FONT}`; g.fillText('120°', 360, 120); g.fillText('CELL PLAN', 330, 340);
  g.beginPath(); g.arc(200, 170, 22, -Math.PI / 3, Math.PI / 3); g.stroke();
});

export const chalkboard = () => canvasTex('chalk', 512, 384, (g, w, h) => {
  g.fillStyle = '#26402f'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#7a5a36'; g.lineWidth = 22; g.strokeRect(11, 11, w - 22, h - 22);
  g.strokeStyle = '#f2f0e2'; g.fillStyle = '#f2f0e2'; g.lineWidth = 5;
  hexPath(g, 150, 190, 92, 0); g.stroke();
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(150, 190); g.lineTo(150 + 92 * Math.cos(a), 190 + 92 * Math.sin(a)); g.stroke(); }
  g.font = `40px ${FONT}`; g.fillText('6 sides', 290, 120); g.fillText('6 × 60°', 290, 200); g.fillText('= ?!', 300, 280);
});

export const calcDisplay = (text) => canvasTex('calc' + text, 256, 96, (g, w, h) => {
  g.fillStyle = '#a9c29a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1d2a1a'; g.font = `62px ${FONT}`; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(text, w - 16, h / 2 + 4);
});

export const calcKeys = () => canvasTex('calckeys', 256, 320, (g, w, h) => {
  g.fillStyle = '#3b3f46'; g.fillRect(0, 0, w, h);
  const keys = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+'];
  keys.forEach((k, i) => {
    const x = 14 + (i % 4) * 60, y = 14 + Math.floor(i / 4) * 76;
    g.fillStyle = i % 4 === 3 ? '#e88a2e' : '#e9e4d6'; g.beginPath(); g.roundRect(x, y, 50, 62, 10); g.fill();
    g.fillStyle = '#2b2b2b'; g.font = `38px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k, x + 25, y + 34);
  });
});

/** Wax-saving meter dial: red → green arc with shape labels. */
export const meterDial = () => canvasTex('dial', 512, 512, (g, w, h) => {
  g.fillStyle = '#fbf3dc'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  const stops = [['#d9473a', 0], ['#ec8f2e', .5], ['#3fae55', 1]];
  for (let i = 0; i < 60; i++) {
    const u = i / 59, a = Math.PI * (1.15 - 1.3 * u) ;
    const c = u < .5 ? mixHex(stops[0][0], stops[1][0], u * 2) : mixHex(stops[1][0], stops[2][0], (u - .5) * 2);
    g.strokeStyle = c; g.lineWidth = 46; g.beginPath(); g.arc(256, 290, 170, -a - .03, -a + .03); g.stroke();
  }
  g.fillStyle = '#3a2410'; g.font = `44px ${FONT}`; g.textAlign = 'center'; g.fillText('WAX USED', 256, 400);
  g.font = `30px ${FONT}`; g.fillText('MORE', 120, 470); g.fillText('LESS', 392, 470);
  g.lineWidth = 10; g.strokeStyle = '#3a2410'; g.beginPath(); g.arc(256, 256, 246, 0, 7); g.stroke();
});
function mixHex(a, b, u) {
  const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join('');
}

export const shapeIcon = (shape, lit) => canvasTex('icon' + shape + lit, 128, 128, (g, w, h) => {
  g.fillStyle = lit ? '#ffe39a' : '#efe3c2'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#3a2410'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = lit ? '#e8a524' : '#b9a880'; g.beginPath();
  if (shape === 'tri') { g.moveTo(64, 22); g.lineTo(108, 100); g.lineTo(20, 100); g.closePath(); }
  else if (shape === 'sq') g.rect(28, 28, 72, 72);
  else hexPath(g, 64, 64, 42, 0);
  g.fill(); g.lineWidth = 5; g.stroke();
});

export const loanBill = () => canvasTex('loan', 384, 512, (g, w, h) => {
  g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2b3a55'; g.fillRect(0, 0, w, 86);
  g.fillStyle = '#fff'; g.font = `40px ${FONT}`; g.textAlign = 'center'; g.fillText('STUDENT', w / 2, 40); g.font = `34px ${FONT}`; g.fillText('LOAN STATEMENT', w / 2, 76);
  g.fillStyle = '#9aa3ad'; for (let i = 0; i < 6; i++) g.fillRect(36, 120 + i * 30, 200 + hash(i, 4) * 100, 10);
  g.fillStyle = '#2b3a55'; g.font = `38px ${FONT}`; g.fillText('BALANCE DUE', w / 2, 340);
  g.font = `82px ${FONT}`; g.fillStyle = '#1f8a3a'; g.fillText('$0.00', w / 2, 430);
});

export const stamp = (text, color = '#d23a2e') => canvasTex('stamp' + text, 512, 200, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.strokeStyle = color; g.lineWidth = 14; g.beginPath(); g.roundRect(12, 12, w - 24, h - 24, 22); g.stroke();
  g.fillStyle = color; g.font = `86px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 6);
});

export const paperHexes = () => canvasTex('paperhex', 512, 384, (g, w, h) => {
  g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#9bb4d6'; g.lineWidth = 1; for (let y = 30; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = '#3c3c46'; g.lineWidth = 4;
  // wobbly hand-drawn hexagons
  for (let k = 0; k < 4; k++) {
    const cx = 90 + k * 115, cy = 190 + (k & 1) * 40; g.beginPath();
    for (let i = 0; i <= 6; i++) { const a = i * Math.PI / 3, r = 46 + (hash(k, i) - .5) * 12; g[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)); }
    g.stroke();
  }
});

export const wordmark = () => canvasTex('wordmark', 1024, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.font = `190px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = '#2a1a0c'; g.strokeText('MR. SYN', w / 2, h / 2 + 10);
  const grd = g.createLinearGradient(0, 40, 0, 220); grd.addColorStop(0, '#fff2b8'); grd.addColorStop(1, '#f2b23a');
  g.fillStyle = grd; g.fillText('MR. SYN', w / 2, h / 2 + 10);
});

export const tagline = (text) => canvasTex('tag' + text, 1024, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.font = `78px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#fff3cf'; g.strokeText(text, w / 2, h / 2 + 4); g.fillStyle = '#6b3208'; g.fillText(text, w / 2, h / 2 + 4);
});

/** Soft radial backdrop for the clean branded outro. */
export const outroBackdrop = () => canvasTex('outro', 512, 512, (g, w, h) => {
  const grd = g.createRadialGradient(256, 220, 20, 256, 256, 380);
  grd.addColorStop(0, '#ffcf63'); grd.addColorStop(.55, '#e48f1d'); grd.addColorStop(1, '#7a3b0c');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,240,200,.16)'; g.lineWidth = 3;
  const r = 30, dx = r * Math.sqrt(3), dy = r * 1.5;
  for (let row = -1; row < h / dy + 1; row++) for (let col = -1; col < w / dx + 1; col++) { hexPath(g, col * dx + (row & 1 ? dx / 2 : 0), row * dy, r - 2, 0); g.stroke(); }
});

export const zzz = () => canvasTex('zzz', 256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.strokeStyle = '#2a3a5a'; g.lineWidth = 8; g.textAlign = 'center';
  [[70, 200, 70], [140, 130, 56], [200, 70, 44]].forEach(([x, y, s]) => { g.font = `${s}px ${FONT}`; g.strokeText('Z', x, y); g.fillText('Z', x, y); });
});

export const sky = () => canvasTex('sky', 16, 512, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#4f9fe0'); grd.addColorStop(.42, '#9fd0f2'); grd.addColorStop(.5, '#f4ecd2'); grd.addColorStop(.52, '#cfe0b4'); grd.addColorStop(1, '#7da15a');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
});
