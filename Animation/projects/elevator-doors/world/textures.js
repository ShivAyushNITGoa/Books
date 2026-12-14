// Procedural canvas textures (deterministic, cached by key): marble floor, wall
// panels, brushed steel, wood + brass for the vintage car, button panels,
// signs, the floor-indicator display and the Mr. Syn logo image.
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
/** Anti-shimmer: low-pass the texel detail (tile-aware 3×3 blur so repeats stay seamless). Texture interiors
 *  get no MSAA, so 1–2 px stripes, dots and grout lines crawl and sparkle as the camera drifts. */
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
export const channelLogo = () => imageTex('channel-logo', '../assets/mr-syn-logo.png');

const rnd = (i, s) => hash(i, s, 4401);
function veins(g, w, h, n, seed, color, width) {
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round';
  for (let k = 0; k < n; k++) {
    let x = rnd(k, seed) * w, y = rnd(k, seed + 1) * h; g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 14; s++) { x += (rnd(k * 31 + s, seed + 2) - .3) * w * .09; y += (rnd(k * 31 + s, seed + 3) - .5) * h * .07; g.lineTo(x, y); }
    g.stroke();
  }
}
/** Polished marble floor: 1.2 m tiles (4 per 1024 px texture tile), soft veins, thin grout. */
export const marble = () => canvasTex('marble', 1024, 1024, (g, w, h) => {
  const N = 4, s = w / N;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const dark = (i + j) % 2;
    g.fillStyle = dark ? '#cfc6b8' : '#ece6dc'; g.fillRect(i * s, j * s, s, s);
    g.save(); g.beginPath(); g.rect(i * s, j * s, s, s); g.clip();
    const grad = g.createLinearGradient(i * s, j * s, (i + 1) * s, (j + 1) * s);
    grad.addColorStop(0, dark ? '#c4baa9' : '#f3eee6'); grad.addColorStop(1, dark ? '#d6cdbf' : '#e4ddd1');
    g.fillStyle = grad; g.fillRect(i * s, j * s, s, s);
    veins(g, w, h, 5, 10 + i * 7 + j, dark ? 'rgba(120,108,92,.25)' : 'rgba(150,140,125,.22)', 2.2);
    g.restore();
  }
  g.strokeStyle = 'rgba(110,100,88,.42)'; g.lineWidth = 7;
  for (let i = 0; i <= N; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
}, {repeat: [1, 1], soften: 2});
/** Warm stone wall panels with recessed joints. */
export const wallPanel = () => canvasTex('wallpanel', 512, 512, (g, w, h) => {
  g.fillStyle = '#d9cfbf'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${150 + rnd(i, 5) * 60},${140 + rnd(i, 6) * 50},${120 + rnd(i, 7) * 40},.10)`; g.fillRect(rnd(i, 8) * w, rnd(i, 9) * h, 6 + rnd(i, 3) * 20, 2 + rnd(i, 4) * 6); }
  g.strokeStyle = '#b5a893'; g.lineWidth = 5; g.strokeRect(2, 2, w - 4, h - 4);
  g.strokeStyle = '#efe7da'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
}, {repeat: [1, 1], soften: 1.5});
/** Brushed stainless steel (vertical grain). */
export const brushed = (tint = 'steel') => canvasTex('brushed' + tint, 256, 512, (g, w, h) => {
  const base = tint === 'dark' ? [96, 102, 108] : [176, 182, 188];
  g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x++) {
    const v = (rnd(x, 21) - .5) * 26 + (rnd(x >> 3, 22) - .5) * 14;
    g.fillStyle = `rgba(${v > 0 ? '255,255,255' : '0,0,0'},${Math.abs(v) / 160})`; g.fillRect(x, 0, 1, h);
  }
  const sheen = g.createLinearGradient(0, 0, w, 0);
  sheen.addColorStop(0, 'rgba(255,255,255,0)'); sheen.addColorStop(.45, 'rgba(255,255,255,.18)'); sheen.addColorStop(.6, 'rgba(255,255,255,0)');
  g.fillStyle = sheen; g.fillRect(0, 0, w, h);
}, {soften: 1.6});
/** Vintage car: polished brass door with art-deco sunburst + chevrons. */
export const brassDeco = () => canvasTex('brassdeco', 256, 512, (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#9a7432'); grad.addColorStop(.5, '#d9b664'); grad.addColorStop(1, '#a37a35');
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#6e5222'; g.lineWidth = 5; g.strokeRect(14, 14, w - 28, h - 28);
  g.lineWidth = 3.5;
  const cx = w / 2, cy = h * .3;
  for (let k = 0; k < 13; k++) { const a = Math.PI + k * Math.PI / 12; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * w * .38, cy + Math.sin(a) * w * .38); g.stroke(); }
  g.beginPath(); g.arc(cx, cy, w * .12, Math.PI, 0); g.stroke();
  for (let k = 0; k < 5; k++) { const y = h * .55 + k * 34; g.beginPath(); g.moveTo(40, y + 16); g.lineTo(cx, y); g.lineTo(w - 40, y + 16); g.stroke(); }
  g.strokeRect(36, h * .86, w - 72, h * .08);
}, {soften: 1.2});
/** Dark walnut panelling for the vintage wing. */
export const walnut = () => canvasTex('walnut', 256, 512, (g, w, h) => {
  g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h);
  // broad grain bands (smooth in x: no 2 px stripes left to alias)
  for (let x = 0; x < w; x += 2) { const v = Math.sin(x * .05 + Math.sin(x * .013) * 2.2) * .5 + .5; g.fillStyle = `rgba(30,16,8,${.08 + v * .12})`; g.fillRect(x, 0, 2, h); }
  for (let i = 0; i < 28; i++) { g.strokeStyle = 'rgba(120,80,45,.2)'; g.lineWidth = 4; g.beginPath(); const x = rnd(i, 33) * w; g.moveTo(x, 0); g.bezierCurveTo(x + 20, h * .3, x - 20, h * .7, x + 6, h); g.stroke(); }
  g.strokeStyle = '#3a2412'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  g.strokeStyle = '#7a5434'; g.lineWidth = 4; g.strokeRect(14, 14, w - 28, h - 28);
}, {soften: 2});
export const ceilingTile = () => canvasTex('ceiling', 256, 256, (g, w, h) => {
  g.fillStyle = '#efece6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(160,155,145,.07)'; g.beginPath(); g.arc(rnd(i, 41) * w, rnd(i, 42) * h, 5 + rnd(i, 43) * 6, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = 'rgba(190,184,172,.8)'; g.lineWidth = 9; g.strokeRect(0, 0, w, h);   // soft, wide grid seam (edges split across repeats)
}, {repeat: [1, 1], soften: 2.5});
/** Hall call station: up/down buttons on a steel plate. */
export const callPanel = (lit = false) => canvasTex('call' + lit, 128, 256, (g, w, h) => {
  g.fillStyle = '#c6ccd2'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#8a9298'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
  for (const [y, up] of [[.36, true], [.66, false]]) {
    g.beginPath(); g.arc(w / 2, h * y, 30, 0, Math.PI * 2); g.fillStyle = '#2b3036'; g.fill();
    g.beginPath(); g.arc(w / 2, h * y, 23, 0, Math.PI * 2); g.fillStyle = lit && up ? '#ffd27a' : '#aab2b8'; g.fill();
    g.fillStyle = '#2b3036'; g.beginPath(); const d = up ? -1 : 1;
    g.moveTo(w / 2, h * y + d * 12); g.lineTo(w / 2 - 12, h * y - d * 8); g.lineTo(w / 2 + 12, h * y - d * 8); g.fill();
  }
});
/** Car operating panel with floor buttons and the door-open / door-close pair. */
export const carPanel = (press = false) => canvasTex('carpanel' + press, 256, 640, (g, w, h) => {
  g.fillStyle = '#b8a070'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7a6436'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#c9b07a'; g.fillRect(14, 14, w - 28, h - 28);
  g.fillStyle = '#2a2014'; g.font = `bold 30px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('EST. 1928', w / 2, 44);
  let n = 1;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
    const x = w * (c ? .7 : .3), y = 110 + r * 78;
    g.beginPath(); g.arc(x, y, 28, 0, Math.PI * 2); g.fillStyle = '#5a4424'; g.fill();
    g.beginPath(); g.arc(x, y, 22, 0, Math.PI * 2); g.fillStyle = '#efe2bf'; g.fill();
    g.fillStyle = '#2a2014'; g.fillText(String(n++), x, y + 1);
  }
  // door open (left) and door close (right)
  for (const [x, open] of [[w * .3, true], [w * .7, false]]) {
    const y = 470, on = open && press;
    g.beginPath(); g.arc(x, y, 36, 0, Math.PI * 2); g.fillStyle = '#3a2c18'; g.fill();
    g.beginPath(); g.arc(x, y, 29, 0, Math.PI * 2); g.fillStyle = on ? '#7dffb0' : open ? '#c9f2d8' : '#efe2bf'; g.fill();
    g.fillStyle = '#1c2a20'; const tri = (dir, ox) => { g.beginPath(); g.moveTo(x + ox, y); g.lineTo(x + ox - dir * 12, y - 11); g.lineTo(x + ox - dir * 12, y + 11); g.fill(); };
    if (open) { tri(-1, -16); tri(1, 16); g.fillRect(x - 2, y - 13, 4, 26); } else { tri(1, -2); tri(-1, 2); g.fillRect(x - 2, y - 13, 4, 26); }
  }
  g.font = `bold 22px ${FONT}`; g.fillStyle = '#1c2a20'; g.fillText('OPEN', w * .3, 528); g.fillText('CLOSE', w * .7, 528);
  g.fillStyle = '#7a1e18'; g.beginPath(); g.arc(w / 2, 590, 22, 0, Math.PI * 2); g.fill();
});
/** Modern car panel (A/B/C interiors). */
export const carPanelModern = () => canvasTex('carpanelmod', 256, 640, (g, w, h) => {
  g.fillStyle = '#9aa2a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#20262c'; g.fillRect(20, 30, w - 40, 70);
  g.fillStyle = '#ffb347'; g.font = `bold 46px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('L', w / 2, 66);
  let n = 1; for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) { const x = w * (c ? .68 : .32), y = 150 + r * 70; g.beginPath(); g.arc(x, y, 24, 0, Math.PI * 2); g.fillStyle = '#d7dde2'; g.fill(); g.fillStyle = '#20262c'; g.font = `bold 24px ${FONT}`; g.fillText(String(n++), x, y + 1); }
  for (const [x, label] of [[w * .32, '◀|▶'], [w * .68, '▶|◀']]) { g.beginPath(); g.arc(x, 540, 28, 0, Math.PI * 2); g.fillStyle = '#d7dde2'; g.fill(); g.fillStyle = '#20262c'; g.font = `bold 20px ${FONT}`; g.fillText(label, x, 541); }
});
export function sign(text, {w = 512, h = 128, bg = '#1f2a33', ink = '#f4efe2', size = 60, border = null, lines = null, radius = 18} = {}) {
  return canvasTex(`sign|${text}|${w}|${h}|${bg}|${ink}|${size}|${border}`, w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, h, radius); g.fill(); }
    if (border) { g.strokeStyle = border; g.lineWidth = 8; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, Math.max(0, radius - 4)); g.stroke(); }
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${size}px ${FONT}`;
    const L = lines || [text]; L.forEach((s, i) => g.fillText(s, w / 2, h / 2 + (i - (L.length - 1) / 2) * size * 1.12));
  });
}
/** Crash-test dummy target disc (yellow/black quadrants). */
export const dummyDisc = () => canvasTex('dummydisc', 128, 128, (g, w, h) => {
  for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 62, q * Math.PI / 2, (q + 1) * Math.PI / 2); g.fillStyle = q % 2 ? '#1a1a1a' : '#f5c518'; g.fill(); }
  g.lineWidth = 4; g.strokeStyle = '#1a1a1a'; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.stroke();
});
export const lunchSign = () => sign('NO LUNCH BREAKS', {w: 512, h: 160, bg: '#fff6e0', ink: '#b8322a', size: 58, border: '#b8322a', lines: ['NO LUNCH', 'BREAKS!']});
/** Backup-plan board: clipboard sheet listing plans A–D. */
export const plansBoard = () => canvasTex('plans', 384, 512, (g, w, h) => {
  g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2b3a55'; g.font = `44px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText('SAFETY PLANS', 26, 50);
  ['A · LIGHT CURTAIN', 'B · DOOR FORCE', 'C · REOPEN', 'D · ALARM BELL'].forEach((s, i) => {
    g.fillStyle = '#2b3a55'; g.font = `30px ${FONT}`; g.fillText(s, 70, 130 + i * 92);
    g.strokeStyle = '#3c9a5a'; g.lineWidth = 7; g.beginPath(); g.moveTo(26, 130 + i * 92); g.lineTo(38, 144 + i * 92); g.lineTo(58, 112 + i * 92); g.stroke();
  });
});

// ───────── set-dressing textures (detail pass)
/** Car capacity plate: engraved rating + inspection tick. */
export const capacityPlate = (vintage = false) => canvasTex('capacity' + vintage, 256, 128, (g, w, h) => {
  g.fillStyle = vintage ? '#c9a24e' : '#c6ccd2'; g.fillRect(0, 0, w, h);
  g.strokeStyle = vintage ? '#7a5a22' : '#6d757b'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = vintage ? '#2a1c10' : '#1f2a33'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `30px ${FONT}`; g.fillText('CAPACITY', w / 2, 34); g.font = `38px ${FONT}`; g.fillText(vintage ? '6 PERSONS' : '8 PERSONS', w / 2, 74);
  g.font = `20px ${FONT}`; g.fillText(vintage ? '450 KG · EST. 1928' : '630 KG · INSPECTED', w / 2, 106);
});
/** Car floor: rubber studded tiles (modern) or patterned carpet (vintage). Coarse pattern: no moiré. */
export const carFloor = (vintage = false) => canvasTex('carfloor' + vintage, 256, 256, (g, w, h) => {
  if (vintage) {
    g.fillStyle = '#6a2a24'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24e'; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24);
    g.lineWidth = 3; for (const r of [40, 70]) { g.beginPath(); g.arc(w / 2, h / 2, r, 0, Math.PI * 2); g.stroke(); }
    return;
  }
  g.fillStyle = '#3d4247'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#2c3034'; g.lineWidth = 4; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  g.fillStyle = '#4a5056'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(32 + i * 64, 32 + j * 64, 11, 0, Math.PI * 2); g.fill(); }
});
/** "In case of fire, use stairs" placard with flame + stairs pictograms. */
export const firePlacard = () => canvasTex('fireplacard', 192, 256, (g, w, h) => {
  g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8261a'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  // flame
  g.fillStyle = '#c8261a'; g.beginPath(); g.moveTo(58, 120); g.bezierCurveTo(30, 100, 50, 70, 62, 50); g.bezierCurveTo(66, 74, 84, 78, 82, 100); g.bezierCurveTo(80, 116, 70, 122, 58, 120); g.fill();
  // stairs + figure
  g.fillStyle = '#1f6a3a'; for (let k = 0; k < 4; k++) g.fillRect(104 + k * 16, 120 - k * 16, 16, 16 + k * 16);
  g.beginPath(); g.arc(150, 52, 9, 0, Math.PI * 2); g.fill(); g.fillRect(145, 62, 10, 22);
  g.fillStyle = '#1b1f2a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `24px ${FONT}`;
  ['IN CASE OF FIRE', 'DO NOT USE', 'ELEVATOR', 'USE STAIRS'].forEach((s, i) => g.fillText(s, w / 2, 152 + i * 25));
});
/** Braille floor-designation plate on the jamb. */
export const braillePlate = (vintage = false) => canvasTex('braille' + vintage, 64, 96, (g, w, h) => {
  g.fillStyle = vintage ? '#c9a24e' : '#2b3036'; g.fillRect(0, 0, w, h);
  g.fillStyle = vintage ? '#2a1c10' : '#f4efe2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `40px ${FONT}`; g.fillText('L', w / 2, 32);
  for (const [x, y] of [[24, 66], [24, 78], [24, 90], [40, 66]]) { g.beginPath(); g.arc(x, y - 4, 4, 0, Math.PI * 2); g.fill(); }
});
/** Framed elevator inspection certificate. */
export const certificate = (id) => canvasTex('cert' + id, 192, 256, (g, w, h) => {
  g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24e'; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24);
  g.fillStyle = '#2b3a55'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `22px ${FONT}`; g.fillText('CERTIFICATE', w / 2, 44); g.fillText('OF INSPECTION', w / 2, 68);
  g.font = `16px ${FONT}`; g.fillText('ELEVATOR ' + id, w / 2, 100); g.fillText('DOOR SAFETY: PASS', w / 2, 124);
  g.strokeStyle = '#3c9a5a'; g.lineWidth = 9; g.beginPath(); g.moveTo(70, 172); g.lineTo(90, 194); g.lineTo(126, 150); g.stroke();
  g.fillStyle = '#c8261a'; g.beginPath(); g.arc(150, 210, 18, 0, Math.PI * 2); g.fill();
});
/** Building directory board. */
export const directory = () => canvasTex('directory', 384, 512, (g, w, h) => {
  g.fillStyle = '#1f2a33'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24e'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#ffd25a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `40px ${FONT}`; g.fillText('DIRECTORY', w / 2, 52);
  g.textAlign = 'left'; g.font = `27px ${FONT}`;
  [['6', 'OBSERVATORY'], ['5', 'ROBOTICS LAB'], ['4', 'SENSOR WORKS'], ['3', 'MR. SYN STUDIO'], ['2', 'CURIOSITY CLUB'], ['1', 'CAFÉ'], ['L', 'LOBBY']].forEach(([n, s], i) => {
    const y = 118 + i * 54; g.fillStyle = '#ffd25a'; g.fillText(n, 34, y); g.fillStyle = '#f4efe2'; g.fillText(s, 84, y);
  });
});
/** Car mirror: cool glass with two soft diagonal sheen streaks (reads as a mirror in cartoon language). */
export const mirrorSheen = () => canvasTex('mirrorsheen', 256, 256, (g, w, h) => {
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#b9c6cf'); bg.addColorStop(1, '#8d9ba6'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.55)';
  for (const [x, wd] of [[60, 46], [130, 16]]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + wd, 0); g.lineTo(x + wd - 90, h); g.lineTo(x - 90, h); g.closePath(); g.fill(); }
});
