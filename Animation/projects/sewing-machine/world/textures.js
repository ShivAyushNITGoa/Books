// Procedural canvas textures (deterministic, cached by key): denim + cotton weaves, the sewing room's
// surfaces, the machine's decals and dials, the spool winding, and the AnimationJsx logo image.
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

// ── fabrics (one texture tile = 4 mm × 4 mm of cloth; repeat is set per mesh) ─────────────────────────
export const denim = () => canvasTex('denim', 128, 128, (g, w, h) => {
  g.fillStyle = '#2f4f86'; g.fillRect(0, 0, w, h);
  const n = 16, c = w / n;                                     // 2/1 twill: diagonal wale
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const on = (i + j) % 3 !== 0, v = hash(i, j, 3) * 18;
    g.fillStyle = on ? `rgb(${52 + v},${84 + v},${140 + v})` : `rgb(${196 + v},${204 + v},${222})`;
    g.fillRect(i * c + .5, j * c + .5, c - 1, c - 1);
  }
}, {repeat: [1, 1], soften: .6});
export const cotton = () => canvasTex('cotton', 128, 128, (g, w, h) => {
  g.fillStyle = '#f2b632'; g.fillRect(0, 0, w, h);
  const n = 16, c = w / n;                                     // plain weave
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = hash(i, j, 5) * 20; g.fillStyle = (i + j) % 2 ? `rgb(${238 + v / 2},${178 + v},${52})` : `rgb(${214 + v},${150 + v},${36})`; g.fillRect(i * c + .5, j * c + .5, c - 1, c - 1); }
}, {repeat: [1, 1], soften: .6});
export const wood = () => canvasTex('wood', 512, 256, (g, w, h) => {
  g.fillStyle = '#c99a62'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const y = hash(i, 1) * h, a = .05 + hash(i, 2) * .09; g.strokeStyle = `rgba(110,66,30,${a})`; g.lineWidth = 1 + hash(i, 3) * 3; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .02 + i) * 4); g.stroke(); }
}, {repeat: [2, 2], soften: 1});
export const cuttingMat = () => canvasTex('mat', 512, 512, (g, w, h) => {
  g.fillStyle = '#3d8f6c'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#bfe8d2'; for (let i = 0; i <= 16; i++) { g.lineWidth = i % 4 ? 1 : 2.5; g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
  g.strokeStyle = '#f5d76e'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, h); g.lineTo(w, 0); g.stroke();
}, {soften: .8});
export const tile = () => canvasTex('floor', 512, 512, (g, w, h) => {
  for (let i = 0; i < 8; i++) { const v = 150 + hash(i, 4, 7) * 26; g.fillStyle = `rgb(${v + 30},${v},${v - 40})`; g.fillRect(0, i * 64, w, 64); g.fillStyle = '#5a3a22'; g.fillRect(0, i * 64, w, 2); }
}, {repeat: [6, 6], soften: 1.2});
export const wallPaint = () => canvasTex('wall', 256, 256, (g, w, h) => {
  g.fillStyle = '#f3dccb'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ecc9b4'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 28, h);       // candy stripes
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(120,80,60,${hash(i, 3) * .04})`; g.fillRect(hash(i, 1) * w, hash(i, 2) * h, 3, 3); }
}, {repeat: [10, 3], soften: 1});
export const pegboard = () => canvasTex('peg', 256, 256, (g, w, h) => {
  g.fillStyle = '#d9b98a'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a5a3a';
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(16 + i * 32, 16 + j * 32, 4, 0, Math.PI * 2); g.fill(); }
}, {repeat: [4, 2], soften: .8});
export const poster = (title, lines, bg, ink) => canvasTex('poster|' + title, 256, 352, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.textAlign = 'center';
  g.font = `40px ${FONT}`; g.fillText(title, w / 2, 70);
  g.font = `22px ${FONT}`; lines.forEach((s, i) => g.fillText(s, w / 2, 130 + i * 40));
});
// ── machine decals ────────────────────────────────────────────────────────────────────────────────
export const brandDecal = () => canvasTex('brand', 512, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `italic 74px ${FONT}`; g.lineWidth = 10; g.strokeStyle = '#7a1c24'; g.strokeText('Stitch-O-Matic', w / 2, h / 2 + 4);
  g.fillStyle = '#fff3d6'; g.fillText('Stitch-O-Matic', w / 2, h / 2 + 4);
});
export const dial = () => canvasTex('dial', 128, 128, (g, w, h) => {
  g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#7a1c24'; g.font = `22px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 6; i++) { const a = -Math.PI * .75 + i * Math.PI * .3; g.fillText(String(i), 64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); }
  g.fillStyle = '#e0453a'; g.beginPath(); g.arc(64, 64, 14, 0, Math.PI * 2); g.fill();
});
export const plateMarks = () => canvasTex('platemarks', 512, 256, (g, w, h) => {
  const m = g.createLinearGradient(0, 0, w, h); m.addColorStop(0, '#e6e9ee'); m.addColorStop(1, '#b9c0ca'); g.fillStyle = m; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#5b6573'; g.fillStyle = '#5b6573'; g.font = `18px ${FONT}`; g.textAlign = 'center';
  for (let i = 0; i < 5; i++) { const x = 300 + i * 40; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 216); g.stroke(); g.fillText(String(10 + i * 5), x, 30); }
});
// red upper-thread winding (seen spinning on the spool) and blue bobbin winding
export const winding = (color) => canvasTex('wind|' + color, 64, 256, (g, w, h) => {
  g.fillStyle = color; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 4) { g.fillStyle = `rgba(0,0,0,${.12 + hash(y, 9) * .12})`; g.fillRect(0, y, w, 1.5); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, y + 2, w, 1); }
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(10, 0, 5, h);                         // a highlight stripe makes the spin readable
});
export const notes = () => canvasTex('notes', 128, 128, (g, w, h) => {
  g.fillStyle = '#1b1f2a'; g.font = `96px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♪', 64, 70);
});
export const glowDot = () => canvasTex('glowdot', 128, 128, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,240,190,.7)'); r.addColorStop(1, 'rgba(255,200,80,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
