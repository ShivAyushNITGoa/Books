// Procedural canvas textures for the story props: target photographs, signs,
// stencils, posters, calendars, window grids. Deterministic (seeded hash).
import {T} from './kit.js';
import {hash} from '../direction/math.js';

const cache = new Map();
function canvasTex(key, w, h, draw, opts = {}) {
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (opts.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...opts.repeat); }
  cache.set(key, t); return t;
}

function shipTopDown(g, cx, cy, len, ang = 0, colors = {hull: '#5d6468', deck: '#8b9094', top: '#3d4448'}) {
  g.save(); g.translate(cx, cy); g.rotate(ang);
  // wake
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.beginPath(); g.moveTo(-len * .5, 0); g.lineTo(-len * 1.25, -len * .16); g.lineTo(-len * 1.25, len * .16); g.closePath(); g.fill();
  g.fillStyle = colors.hull;
  g.beginPath(); g.moveTo(len * .55, 0); g.quadraticCurveTo(len * .3, -len * .13, -len * .5, -len * .11);
  g.lineTo(-len * .5, len * .11); g.quadraticCurveTo(len * .3, len * .13, len * .55, 0); g.fill();
  g.fillStyle = colors.deck; g.fillRect(-len * .4, -len * .07, len * .7, len * .14);
  g.fillStyle = colors.top; g.fillRect(-len * .1, -len * .05, len * .22, len * .1);
  g.beginPath(); g.arc(len * .3, 0, len * .045, 0, 7); g.arc(-len * .3, 0, len * .045, 0, 7); g.fill();
  g.restore();
}

/** Aerial photo of open sea (screen background). */
export const seaPhoto = () => canvasTex('sea', 512, 512, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, w, h); grd.addColorStop(0, '#2e6f86'); grd.addColorStop(1, '#1d5168');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) {
    const x = hash(i, 3) * w, y = hash(i, 4) * h, l = 6 + hash(i, 5) * 18;
    g.strokeStyle = `rgba(220,240,245,${0.12 + hash(i, 6) * 0.25})`; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke();
  }
});

/** Ship cut-out with a transparent background, for moving target images. */
export const shipSprite = () => canvasTex('ship', 256, 128, (g, w, h) => { shipTopDown(g, w * .56, h / 2, w * .62); });

/** The training card pair: a ship (correct) beside a farmhouse (wrong). */
export const choiceCard = () => canvasTex('choice', 1024, 512, (g, w, h) => {
  g.fillStyle = '#efe6cf'; g.fillRect(0, 0, w, h);
  // left: sea + ship photo
  g.fillStyle = '#2f6d84'; g.fillRect(28, 40, 450, 430);
  for (let i = 0; i < 160; i++) { g.strokeStyle = 'rgba(230,245,250,.3)'; g.beginPath(); const x = 28 + hash(i, 9) * 440, y = 40 + hash(i, 10) * 420; g.moveTo(x, y); g.lineTo(x + 12, y - 2); g.stroke(); }
  shipTopDown(g, 270, 255, 300, -0.25);
  // right: farmland + farmhouse photo
  g.fillStyle = '#8a9a52'; g.fillRect(546, 40, 450, 430);
  g.fillStyle = '#a8a060'; g.fillRect(546, 40, 200, 430); g.fillStyle = '#76884a'; g.fillRect(820, 40, 176, 430);
  g.fillStyle = '#b4473a'; g.fillRect(720, 210, 120, 90); g.fillStyle = '#6b3b2b'; g.fillRect(720, 200, 120, 22);
  g.fillStyle = '#d8d0b8'; g.fillRect(860, 230, 40, 40);
  g.strokeStyle = '#3a3226'; g.lineWidth = 6; g.strokeRect(28, 40, 450, 430); g.strokeRect(546, 40, 450, 430);
});

/** Generic sign: text on a colour panel. */
export function sign(text, {w = 512, h = 128, bg = '#e9dfc4', ink = '#22313a', font = 'bold 64px Caption, Arial Black, sans-serif', border = null, lines = null} = {}) {
  return canvasTex(`sign|${text}|${w}|${h}|${bg}|${ink}|${font}|${border}`, w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    if (border) { g.strokeStyle = border; g.lineWidth = Math.max(4, h * 0.06); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth); }
    g.fillStyle = ink; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    const L = lines || [text];
    L.forEach((line, i) => g.fillText(line, w / 2, h * (i + 0.5) / L.length + 2));
  });
}

/** 48-star US flag. */
export const usFlag = () => canvasTex('flag', 380, 200, (g, w, h) => {
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#f4f1ea' : '#b8323a'; g.fillRect(0, i * h / 13, w, h / 13 + 1); }
  g.fillStyle = '#2b3a6b'; g.fillRect(0, 0, w * .4, h * 7 / 13);
  g.fillStyle = '#f4f1ea';
  for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { g.beginPath(); g.arc(9 + c * 17.5, 9 + r * 16, 3.2, 0, 7); g.fill(); }
});

/** Window grid façade for modern buildings (lit windows at dusk). */
export const facade = (variant = 0) => canvasTex('facade' + variant, 256, 512, (g, w, h) => {
  const bases = ['#c9c2b4', '#9fb0b8', '#b88f74', '#d7d2c8', '#7f8f9a'];
  g.fillStyle = bases[variant % bases.length]; g.fillRect(0, 0, w, h);
  const cols = 4, rows = 12;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const lit = hash(r * 7 + c, variant + 40) > 0.55;
    g.fillStyle = lit ? '#ffd892' : (variant % 2 ? '#3b5566' : '#4a5a63');
    g.fillRect(14 + c * 60, 12 + r * 41.5, 44, 28);
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(14 + c * 60, 12 + r * 41.5, 44, 5);
  }
}, {});

/** Chalkboard diagram: missile with a pigeon in the nose and "?" */
export const chalkboard = () => canvasTex('chalk', 1024, 512, (g, w, h) => {
  g.fillStyle = '#28473b'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${hash(i, 11) * .05})`; g.fillRect(hash(i, 12) * w, hash(i, 13) * h, 40, 3); }
  g.strokeStyle = '#ecefe6'; g.lineWidth = 6; g.lineCap = 'round';
  // missile outline
  g.beginPath(); g.moveTo(170, 250); g.lineTo(640, 250); g.quadraticCurveTo(780, 250, 820, 300); g.quadraticCurveTo(780, 350, 640, 350); g.lineTo(170, 350); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(230, 250); g.lineTo(150, 170); g.lineTo(120, 170); g.lineTo(170, 250); g.stroke();
  g.beginPath(); g.moveTo(230, 350); g.lineTo(150, 430); g.lineTo(120, 430); g.lineTo(170, 350); g.stroke();
  // pigeon doodle in the nose
  g.beginPath(); g.ellipse(700, 305, 42, 26, 0, 0, 7); g.stroke();
  g.beginPath(); g.arc(742, 280, 15, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(756, 281); g.lineTo(772, 286); g.stroke();
  g.beginPath(); g.moveTo(660, 315); g.lineTo(630, 330); g.stroke();
  // arrows + labels
  g.font = 'bold 44px Caption, Arial, sans-serif'; g.fillStyle = '#ecefe6';
  g.fillText('GUIDANCE', 600, 140); g.beginPath(); g.moveTo(700, 155); g.lineTo(712, 262); g.stroke();
  g.beginPath(); g.moveTo(700, 262); g.lineTo(712, 262); g.lineTo(712, 248); g.stroke();
  g.fillStyle = '#ffd97a'; g.font = 'bold 90px Caption, Arial, sans-serif'; g.fillText('?', 870, 200);
  g.fillStyle = '#ecefe6'; g.font = '36px Caption, Arial, sans-serif'; g.fillText('3 BIRDS · 3 SCREENS', 260, 470);
});

/** Blueprint sheet for Skinner's design table. */
export const blueprint = () => canvasTex('blue', 512, 384, (g, w, h) => {
  g.fillStyle = '#2b5d8f'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1;
  for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y < h; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = '#eaf2fb'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(60, 140); g.lineTo(300, 140); g.quadraticCurveTo(440, 140, 470, 200); g.quadraticCurveTo(440, 260, 300, 260); g.lineTo(60, 260); g.stroke();
  for (const y of [170, 200, 230]) { g.beginPath(); g.arc(380, y, 12, 0, 7); g.stroke(); g.beginPath(); g.moveTo(400, y); g.lineTo(440, y); g.stroke(); }
  g.fillStyle = '#eaf2fb'; g.font = 'bold 26px Caption, Arial, sans-serif'; g.fillText('NOSE CONE · 3 COMPARTMENTS', 40, 330);
  g.font = '20px Caption, Arial, sans-serif'; g.fillText('B. F. SKINNER', 40, 60);
});

/** Wall calendar: 1944. */
export const calendar = () => canvasTex('cal', 256, 340, (g, w, h) => {
  g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#b8323a'; g.fillRect(0, 0, w, 110);
  g.fillStyle = '#fff'; g.font = 'bold 92px Caption, Arial Black, sans-serif'; g.textAlign = 'center'; g.fillText('1944', w / 2, 92);
  g.fillStyle = '#3a3a3a'; g.font = 'bold 28px Arial'; g.fillText('OCTOBER', w / 2, 146);
  g.font = '20px Arial';
  for (let i = 0; i < 31; i++) { const c = i % 7, r = Math.floor(i / 7); g.fillText(String(i + 1), 26 + c * 34, 186 + r * 34); }
  g.strokeStyle = '#b8323a'; g.lineWidth = 4; g.beginPath(); g.arc(26 + 2 * 34, 180 + 1 * 34, 16, 0, 7); g.stroke();
});

/** Vintage poster for the modern bus shelter. */
export const poster = () => canvasTex('poster', 256, 400, (g, w, h) => {
  g.fillStyle = '#e8d8b0'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2b3a4a'; g.fillRect(12, 12, w - 24, 250);
  g.fillStyle = '#c86a3a'; g.beginPath(); g.arc(w / 2, 140, 90, 0, 7); g.fill();
  // pigeon silhouette with a garrison cap
  g.fillStyle = '#e8e2d2'; g.beginPath(); g.ellipse(120, 160, 58, 38, -0.2, 0, 7); g.fill();
  g.beginPath(); g.arc(170, 112, 26, 0, 7); g.fill();
  g.fillStyle = '#d9a03a'; g.beginPath(); g.moveTo(194, 112); g.lineTo(214, 118); g.lineTo(194, 122); g.fill();
  g.fillStyle = '#5d6340'; g.fillRect(150, 82, 40, 12);
  g.fillStyle = '#2b3a4a'; g.font = 'bold 34px Caption, Arial Black, sans-serif'; g.textAlign = 'center';
  g.fillText('PROJECT', w / 2, 305); g.fillText('PIGEON', w / 2, 345);
  g.font = 'bold 18px Arial'; g.fillText('MUSEUM · 1944', w / 2, 380);
});

/** Parking-lot asphalt with bays. */
export const lotMarkings = (w, d) => canvasTex(`lot${w}x${d}`, 1024, Math.round(1024 * d / w), (g, W, H) => {
  g.fillStyle = '#4b4f55'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${hash(i, 1) > .5 ? '255,255,255' : '0,0,0'},.06)`; g.fillRect(hash(i, 2) * W, hash(i, 3) * H, 3, 3); }
  g.strokeStyle = '#e9e6dc'; g.lineWidth = 5;
  const bay = W / 13;
  for (const row of [0.08, 0.92]) for (let i = 0; i <= 13; i++) {
    g.beginPath(); g.moveTo(i * bay, H * row - (row < .5 ? 0 : H * .3)); g.lineTo(i * bay, H * row + (row < .5 ? H * .3 : 0)); g.stroke();
  }
  g.strokeStyle = '#e9c84a'; g.setLineDash([30, 24]); g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
});

/** Rippled asphalt / concrete / timber tiles. */
export const asphalt = () => canvasTex('asphalt', 512, 512, (g, w, h) => {
  g.fillStyle = '#55595c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const v = 60 + hash(i, 21) * 70; g.fillStyle = `rgb(${v},${v},${v + 4})`; g.fillRect(hash(i, 22) * w, hash(i, 23) * h, 2, 2); }
}, {repeat: [1, 1]});
export const concrete = () => canvasTex('concrete', 512, 512, (g, w, h) => {
  g.fillStyle = '#b4b0a4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6000; i++) { const v = 150 + hash(i, 31) * 50; g.fillStyle = `rgba(${v},${v - 3},${v - 10},.6)`; g.fillRect(hash(i, 32) * w, hash(i, 33) * h, 2, 2); }
  g.strokeStyle = 'rgba(80,76,70,.5)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
});
export const planks = () => canvasTex('planks', 512, 512, (g, w, h) => {
  for (let i = 0; i < 8; i++) { const v = hash(i, 41); g.fillStyle = `rgb(${150 + v * 30},${110 + v * 22},${72 + v * 15})`; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(60,40,25,.6)'; g.fillRect(0, i * 64, w, 3); }
  for (let i = 0; i < 300; i++) { g.strokeStyle = 'rgba(90,60,35,.25)'; const y = hash(i, 42) * h; g.beginPath(); g.moveTo(hash(i, 43) * w, y); g.lineTo(hash(i, 43) * w + 60, y + 1); g.stroke(); }
});
export const brick = () => canvasTex('brick', 512, 512, (g, w, h) => {
  g.fillStyle = '#d9cdb6'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 16; r++) for (let c = 0; c < 9; c++) {
    const v = hash(r * 9 + c, 51); g.fillStyle = `rgb(${150 + v * 35},${74 + v * 20},${56 + v * 14})`;
    g.fillRect(c * 64 - (r % 2) * 32 + 3, r * 32 + 3, 58, 26);
  }
});
