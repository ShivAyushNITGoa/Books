// Procedural canvas textures (deterministic, cached by key): snack wrappers, the machine's keypad,
// LCD and decals, the controller PCB, break-room surfaces, and the AnimationJsx logo image.
import {T} from './kit.js';
import {hash} from '../direction/math.js';

const cache = new Map();
export function canvasTex(key, w, h, draw, opts = {}) {
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  if (opts.soften) soften(c, opts.soften);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  if (opts.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...opts.repeat); }
  cache.set(key, t); return t;
}
/** Anti-shimmer low-pass (tile-aware blur): fine texel stripes crawl as the camera drifts. */
function soften(c, r) {
  const w = c.width, h = c.height, big = document.createElement('canvas'); big.width = w * 3; big.height = h * 3;
  const g = big.getContext('2d'); g.filter = `blur(${r}px)`;
  const tile = document.createElement('canvas'); tile.width = w * 3; tile.height = h * 3;
  const tg = tile.getContext('2d'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) tg.drawImage(c, i * w, j * h);
  g.drawImage(tile, 0, 0);
  const cg = c.getContext('2d'); cg.clearRect(0, 0, w, h); cg.drawImage(big, w, h, w, h, 0, 0, w, h);
}
export const FONT = 'Caption, Arial Black, sans-serif';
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
export const ready = () => Promise.race([Promise.all(pending), new Promise(r => setTimeout(r, 15000))]);
/** AnimationJsx channel badge — circular part only (alpha outside the ring). */
export const channelLogo = () => imageTex('channel-logo', '../assets/animationjsx-logo.png');

export function sign(text, {w = 512, h = 128, bg = '#1f2a33', ink = '#f4efe2', size = 60, border = null, lines = null, radius = 18} = {}) {
  return canvasTex(`sign|${text}|${w}|${h}|${bg}|${ink}|${size}|${border}|${lines}`, w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, h, radius); g.fill(); }
    if (border) { g.strokeStyle = border; g.lineWidth = 8; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, Math.max(0, radius - 4)); g.stroke(); }
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${size}px ${FONT}`;
    const L = lines || [text]; L.forEach((s, i) => g.fillText(s, w / 2, h / 2 + (i - (L.length - 1) / 2) * size * 1.12));
  });
}

// ── snack wrappers (front art; the back reuses it) ────────────────────────────────────────────────
export const PRODUCTS = {
  chips:   {name: 'CRUNCHOS', sub: 'SEA SALT', bg: '#e8412f', bg2: '#ffb42a', ink: '#fff6dc', shape: 'bag'},
  chips2:  {name: 'ZIGGY', sub: 'CHEESE', bg: '#f2a516', bg2: '#ff6a2a', ink: '#3a1d06', shape: 'bag'},
  choco:   {name: 'COCO BAR', sub: 'MILK', bg: '#5a2d1a', bg2: '#c8862f', ink: '#ffe8b8', shape: 'bar'},
  cookie:  {name: 'CRUMBZ', sub: 'COOKIES', bg: '#2f6fd0', bg2: '#8fd0ff', ink: '#ffffff', shape: 'box'},
  candy:   {name: 'POPPI', sub: 'GUMMIES', bg: '#d6338c', bg2: '#ffd03a', ink: '#ffffff', shape: 'bag'},
  water:   {name: 'AQUA', sub: '500 ml', bg: '#3fb6e8', bg2: '#e8f8ff', ink: '#0b4f7a', shape: 'bottle'},
  soda:    {name: 'FIZZ', sub: 'COLA', bg: '#c4202c', bg2: '#ffffff', ink: '#ffffff', shape: 'bottle'},
};
export const wrapper = (kind) => canvasTex('wrap|' + kind, 256, 384, (g, w, h) => {
  const p = PRODUCTS[kind];
  const grd = g.createLinearGradient(0, 0, w, h); grd.addColorStop(0, p.bg); grd.addColorStop(1, p.bg2);
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  // crimp bands top & bottom
  g.fillStyle = '#ffffff30'; for (let y of [0, h - 26]) g.fillRect(0, y, w, 26);
  g.strokeStyle = '#00000022'; g.lineWidth = 3; for (let x = 6; x < w; x += 12) { g.beginPath(); g.moveTo(x, 2); g.lineTo(x, 24); g.moveTo(x, h - 24); g.lineTo(x, h - 2); g.stroke(); }
  // starburst + product picture
  g.save(); g.translate(w / 2, h * .62);
  g.fillStyle = '#ffffff33'; g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 70 : 96; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill();
  if (kind.startsWith('chips')) { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#ffd877' : '#f6c453'; g.beginPath(); g.ellipse(-40 + i * 20, (i % 2) * 14 - 6, 30, 20, i * .6, 0, Math.PI * 2); g.fill(); } }
  else if (kind === 'choco') { g.fillStyle = '#3a1b0e'; g.fillRect(-60, -30, 120, 60); g.strokeStyle = '#5a2d1a'; g.lineWidth = 5; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 40, -30); g.lineTo(i * 40, 30); g.stroke(); } }
  else if (kind === 'cookie') { for (let i = 0; i < 3; i++) { g.fillStyle = '#c98a3e'; g.beginPath(); g.arc(-44 + i * 44, 0, 32, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3a1b0e'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(-44 + i * 44 + Math.cos(k * 2.3) * 16, Math.sin(k * 2.3) * 16, 4.5, 0, Math.PI * 2); g.fill(); } } }
  else if (kind === 'candy') { const cols = ['#ff5a5a', '#5ad06a', '#ffd23a', '#5aa8ff']; for (let i = 0; i < 6; i++) { g.fillStyle = cols[i % 4]; g.beginPath(); g.ellipse(-50 + (i % 3) * 50, -18 + Math.floor(i / 3) * 36, 20, 16, 0, 0, Math.PI * 2); g.fill(); } }
  else { g.fillStyle = '#ffffff55'; g.beginPath(); g.arc(0, 0, 48, 0, Math.PI * 2); g.fill(); }
  g.restore();
  g.fillStyle = p.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `${p.name.length > 7 ? 40 : 50}px ${FONT}`; g.fillText(p.name, w / 2, h * .25);
  g.font = `24px ${FONT}`; g.fillText(p.sub, w / 2, h * .36);
}, {soften: .6});

// ── machine decals ────────────────────────────────────────────────────────────────────────────────
export const keypad = (lit = '') => canvasTex('keypad|' + lit, 256, 320, (g, w, h) => {
  g.fillStyle = '#20262e'; g.fillRect(0, 0, w, h);
  const keys = ['A', 'B', 'C', 'D', 'E', 'X', '1', '2', '3', '4', '5', 'OK'];
  keys.forEach((k, i) => {
    const cx = 48 + (i % 3) * 80, cy = 46 + Math.floor(i / 3) * 76, on = lit.includes(k);
    g.fillStyle = on ? '#ffd25a' : '#d9dee4'; g.beginPath(); g.roundRect(cx - 32, cy - 28, 64, 56, 12); g.fill();
    g.fillStyle = '#00000030'; g.beginPath(); g.roundRect(cx - 32, cy + 20, 64, 8, 4); g.fill();
    g.fillStyle = on ? '#3a2400' : '#1e2630'; g.font = `${k.length > 1 ? 28 : 36}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k, cx, cy);
  });
});
export const lcd = (text, sub = '') => canvasTex('lcd|' + text + '|' + sub, 256, 96, (g, w, h) => {
  g.fillStyle = '#0d1a14'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7dffb0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `40px ${FONT}`; g.fillText(text, w / 2, sub ? 36 : 50);
  if (sub) { g.font = `20px ${FONT}`; g.fillStyle = '#4fd88a'; g.fillText(sub, w / 2, 74); }
});
export const contactless = () => canvasTex('contactless', 160, 140, (g, w, h) => {
  g.fillStyle = '#1b2129'; g.beginPath(); g.roundRect(0, 0, w, h, 16); g.fill();
  g.strokeStyle = '#e9eef3'; g.lineWidth = 9; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(46, 70, 14 + i * 18, -.85, .85); g.stroke(); }
  g.fillStyle = '#9fb2c4'; g.font = `18px ${FONT}`; g.textAlign = 'center'; g.fillText('TAP', 120, 120);
});
export const slotPlate = (label) => canvasTex('slot|' + label, 128, 96, (g, w, h) => {
  g.fillStyle = '#c9ced4'; g.beginPath(); g.roundRect(0, 0, w, h, 10); g.fill();
  g.fillStyle = '#20262e'; g.font = `18px ${FONT}`; g.textAlign = 'center'; g.fillText(label, w / 2, 20);
});
export const header = () => canvasTex('header', 1024, 160, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, w, 0); grd.addColorStop(0, '#0f1a33'); grd.addColorStop(1, '#1d2f5c');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffb21e'; g.fillRect(0, h - 10, w, 10);
  g.fillStyle = '#ffffff'; g.font = `74px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('SNACK', 190, 84);
  g.fillStyle = '#ffb21e'; g.fillText('TIME!', 470, 84);
  g.fillStyle = '#9fb7e8'; g.font = `26px ${FONT}`; g.fillText('COLD DRINKS · TASTY SNACKS', 700, 84);
});
export const priceTag = (code, price) => canvasTex('price|' + code + price, 128, 48, (g, w, h) => {
  g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8412f'; g.fillRect(0, 0, 46, h);
  g.fillStyle = '#fff'; g.font = `26px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(code, 23, h / 2 + 1);
  g.fillStyle = '#1e2630'; g.fillText(price, 87, h / 2 + 1);
});
/** Controller PCB: green board, traces, chips, connector rows (the face is 3D, added in machine.js). */
export const pcb = () => canvasTex('pcb', 512, 384, (g, w, h) => {
  g.fillStyle = '#126b3c'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#2fa865'; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { let x = hash(i, 1) * w, y = hash(i, 2) * h; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 4; s++) { if (s % 2) x += (hash(i, s + 3) - .5) * 160; else y += (hash(i, s + 9) - .5) * 120; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = '#d8b25a'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(hash(i, 20) * w, hash(i, 21) * h, 4, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#e9e4d0'; g.font = `22px ${FONT}`; g.fillText('VMC-2000', 18, h - 18);
}, {soften: .5});
export const tile = () => canvasTex('floor', 512, 512, (g, w, h) => {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 200 + hash(i, j, 7) * 22; g.fillStyle = `rgb(${v},${v - 6},${v - 16})`; g.fillRect(i * 128, j * 128, 128, 128); }
  g.strokeStyle = '#8f877a'; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, h); g.moveTo(0, k * 128); g.lineTo(w, k * 128); g.stroke(); }
}, {repeat: [8, 8], soften: 1.2});
export const wallPaint = () => canvasTex('wall', 256, 256, (g, w, h) => {
  g.fillStyle = '#e9e1d2'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(120,100,70,${hash(i, 3) * .05})`; g.fillRect(hash(i, 1) * w, hash(i, 2) * h, 3, 3); }
}, {repeat: [6, 2], soften: 1});
export const poster = (title, lines, bg, ink) => canvasTex('poster|' + title, 256, 352, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.textAlign = 'center';
  g.font = `40px ${FONT}`; g.fillText(title, w / 2, 70);
  g.font = `22px ${FONT}`; lines.forEach((s, i) => g.fillText(s, w / 2, 130 + i * 40));
});
export const eyesTex = () => canvasTex('eyes-hint', 8, 8, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 8); });
// (characters.js crash-test-dummy option; unused in this film but imported by the shared rig)
export const dummyDisc = () => canvasTex('dummydisc', 128, 128, (g, w, h) => {
  for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 62, q * Math.PI / 2, (q + 1) * Math.PI / 2); g.fillStyle = q % 2 ? '#1a1a1a' : '#f5c518'; g.fill(); }
});

// soft round glow (additive sprites: IR LED hot-spots, beam hit points)
export const glowDot = () => canvasTex('glowdot', 128, 128, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,190,170,.85)'); r.addColorStop(.45, 'rgba(255,60,40,.3)'); r.addColorStop(1, 'rgba(255,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
