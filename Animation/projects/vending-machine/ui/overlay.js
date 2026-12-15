// 2D overlay on the film canvas (authored at 720 px wide, scaled):
//  • on-screen text: the title question and the AnimationJsx sign-off
//  • captions: 2–3 words, large Caption type, no background, active word in gold
//  • comic speech bubbles + engineering callouts anchored to projected 3D points (state.ui)
//  • gags + teaching HUD: freeze frame, question tags, stamps (REJECTED / APPROVED / DELIVERED…),
//    coin readout, credit counter, price check, shelf map, retry-or-refund card, stock bars, replay tag
import {TIMES as B} from '../story/beats.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const ramp = (a, b, t) => smooth((t - a) / (b - a));
const win = (t, a, b, fi = .25, fo = .3) => Math.min(ramp(a - fi, a, t), 1 - ramp(b, b + fo, t));
const INK = '#1b1f2a', CREAM = '#fffaf0', GOLD = '#ffd25a', RED = '#ff4a3a';

function captions(c, time, cues) {
  const cue = cues.find(item => time >= item.start && time < item.end);
  if (!cue) return;
  const words = cue.text.split(/\s+/), spans = cue.words.map(w => [w.start, w.end]);
  let active = -1;
  for (let i = 0; i < spans.length; i++) if (time >= spans[i][0]) active = i;
  let size = 82;
  const fit = () => { c.font = `${size}px Caption`; return {space: Math.max(c.measureText(' ').width, size * .3), widths: words.map(w => c.measureText(w).width)}; };   // Caption's space glyph is narrow: keep a readable word gap
  let {space, widths} = fit();
  const lineWidth = () => widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
  // always fit the frame: long cues ("Congratulations! You've just") used to hit the old 56 px floor and overflow
  while (lineWidth() > 660 && size > 40) { size -= 2; ({space, widths} = fit()); }
  let x = 360 - lineWidth() / 2;
  const baseY = 1095;
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  words.forEach((word, i) => {
    const on = i === active;
    c.save();
    c.shadowColor = '#0a0d14d8'; c.shadowBlur = 0; c.shadowOffsetX = 2; c.shadowOffsetY = 4;
    c.fillStyle = on ? GOLD : CREAM;
    c.fillText(word, x, on ? baseY - 4 : baseY);
    c.restore();
    x += widths[i] + space;
  });
}

function wrap(c, text, max) {
  const words = text.split(' '), lines = []; let line = '';
  for (const w of words) { const s = line ? line + ' ' + w : w; if (c.measureText(s).width > max && line) { lines.push(line); line = w; } else line = s; }
  if (line) lines.push(line); return lines;
}
function headline(c, lines, y, a, drop = 0) {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  for (const [text, size, color, dy] of lines) {
    c.font = `${size}px Caption`; c.lineJoin = 'round';
    c.lineWidth = size * .16; c.strokeStyle = '#141826e0'; c.strokeText(text, 360, y + dy + drop);
    c.fillStyle = color; c.fillText(text, 360, y + dy + drop);
  }
  c.restore();
}
function onScreenText(c, t) {
  const t1 = Math.min(1, t / .25) * (1 - ramp(2.3, 2.7, t));
  headline(c, [['HOW DOES A', 44, GOLD, 0], ['VENDING MACHINE', 70, CREAM, 70], ['KNOW?', 84, GOLD, 152]], 140, t1, (1 - smooth(t / .45)) * -30);
  // the sign-off is the 3D AnimationJsx medallion itself (world.js) + the caption — no extra headline over the logo
}
function bubble(c, b) {
  if (!b.at.inFront) return;
  const s = .6 + .4 * smooth(b.k * 1.6), shout = !!b.shout;
  c.save(); c.globalAlpha = Math.min(1, b.k * 1.5);
  c.font = `${shout ? 40 : 36}px Caption`;
  const lines = wrap(c, b.text, 430), lh = shout ? 46 : 42;
  const w = Math.max(...lines.map(l => c.measureText(l).width)) + 56, h = lines.length * lh + 34;
  let cx = clamp(b.at.x, w / 2 + 24, 720 - w / 2 - 24), cy = clamp(b.at.y - h / 2 - 70, Math.max(h / 2 + 150, hudBottom + 30 + h / 2), 900);
  c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy);
  const x0 = cx - w / 2, y0 = cy - h / 2;
  c.fillStyle = CREAM; c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'round';
  c.beginPath();
  if (shout) {      // spiky shout bubble
    const n = 22;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = i % 2 ? 1 : 1.12; const x = cx + Math.cos(a) * (w / 2 + 14) * r, y = cy + Math.sin(a) * (h / 2 + 16) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.closePath();
  } else c.roundRect(x0, y0, w, h, 26);
  c.fill(); c.stroke();
  // tail to the speaker
  const tx = clamp(b.at.x, x0 + 30, x0 + w - 30), ty = Math.min(b.at.y - 8, cy + h / 2 + 70);
  c.beginPath(); c.moveTo(clamp(tx - 16, x0 + 20, x0 + w - 40), y0 + h - 4); c.lineTo(tx, ty); c.lineTo(clamp(tx + 18, x0 + 40, x0 + w - 20), y0 + h - 4); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(clamp(tx - 16, x0 + 20, x0 + w - 40), y0 + h + 1); c.lineTo(tx, ty); c.lineTo(clamp(tx + 18, x0 + 40, x0 + w - 20), y0 + h + 1); c.stroke();
  c.fillStyle = shout ? '#c8261a' : INK; c.textAlign = 'center'; c.textBaseline = 'middle';
  lines.forEach((l, i) => c.fillText(l, cx, y0 + 17 + lh / 2 + i * lh));
  c.restore();
}

function callout(c, k, t) {
  if (!k.at.inFront) return;
  const a = clamp(k.k * 1.4);
  c.save(); c.globalAlpha = a; c.font = '34px Caption';
  const w = c.measureText(k.text).width + 34, h = 52;
  const side = k.side >= 0 ? 1 : -1;
  let lx = clamp(k.at.x + side * 70, side > 0 ? 30 : w + 30, side > 0 ? 690 - w : 690);
  let ly = clamp(k.at.y - 120, Math.max(300, hudBottom + 14), 960);
  const bx = side > 0 ? lx : lx - w;
  // leader line + dot
  c.strokeStyle = GOLD; c.lineWidth = 4; c.beginPath(); c.moveTo(k.at.x, k.at.y); c.lineTo(side > 0 ? bx + 12 : bx + w - 12, ly + h / 2); c.stroke();
  c.fillStyle = GOLD; c.beginPath(); c.arc(k.at.x, k.at.y, 7 + 2 * Math.sin(t * 8), 0, Math.PI * 2); c.fill();
  c.fillStyle = '#141826e8'; c.beginPath(); c.roundRect(bx, ly, w * smooth(a), h, 12); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke();
  c.save(); c.beginPath(); c.rect(bx, ly, w * smooth(a), h); c.clip();
  c.fillStyle = CREAM; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(k.text, bx + 17, ly + h / 2 + 2);
  c.restore(); c.restore();
}

function stamp(c, text, x, y, k, u, color = RED, size = 74, rot = -.12) {
  if (k <= 0) return;
  const s = 1 + 1.4 * Math.max(0, 1 - u / .14);
  c.save(); c.globalAlpha = k; c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.font = `${size}px Caption`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(text).width + 50, h = size * 1.3;
  c.lineWidth = 8; c.strokeStyle = color; c.fillStyle = '#ffffffe0';
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 14); c.fill(); c.stroke();
  c.fillStyle = color; c.fillText(text, 0, 4);
  c.restore();
}
let hudBottom = 0;   // lowest edge of the HUD cards drawn this frame — labels and bubbles keep clear of it
function card(c, x, y, w, h, k, border = '#66e6ff') {
  hudBottom = Math.max(hudBottom, y + h);
  const s = .8 + .2 * smooth(k * 1.3);
  c.translate(x + w / 2, y + h / 2); c.scale(s, s); c.translate(-x - w / 2, -y - h / 2);
  c.globalAlpha = clamp(k * 1.4);
  c.fillStyle = '#0c1424e6'; c.beginPath(); c.roundRect(x, y, w, h, 18); c.fill();
  c.strokeStyle = border; c.lineWidth = 4; c.stroke();
}
function text(c, s, x, y, size, color = CREAM, align = 'left') { c.font = `${size}px Caption`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function hudCard(c, h, t) {
  c.save();
  const k = h.k;
  if (h.kind === 'readout') {
    card(c, 40, 190, 420, 200, k); text(c, 'COIN CHECK', 64, 222, 30, '#7ff0ff');
    h.rows.forEach(([a, b], i) => { const on = h.u > .15 + i * h.step; if (!on) return; text(c, a, 64, 270 + i * 44, 30); text(c, b + '  ✓', 436, 270 + i * 44, 30, '#7dffb0', 'right'); });
  } else if (h.kind === 'approval') {
    card(c, 150, 190, 420, 110, k, h.ok ? '#7dffb0' : '#66e6ff');
    text(c, h.ok ? 'PAYMENT APPROVED' : 'REQUESTING APPROVAL' + '.'.repeat(1 + Math.floor(t * 4) % 3), 360, 245, 32, h.ok ? '#7dffb0' : CREAM, 'center');
  } else if (h.kind === 'credit') {
    card(c, 200, 180, 320, 130, k, GOLD); text(c, 'CREDIT', 360, 214, 28, GOLD, 'center'); text(c, `$${h.value.toFixed(2)}`, 360, 268, 64, CREAM, 'center');
  } else if (h.kind === 'price') {
    card(c, 60, 180, 600, 150, k); text(c, `${h.code} · ${h.name}`, 90, 222, 40); text(c, `PRICE ${h.price}`, 90, 282, 34, GOLD); text(c, `CREDIT ${h.credit}  ✓`, 630, 282, 34, '#7dffb0', 'right');
  } else if (h.kind === 'map') {
    card(c, 150, 170, 420, 330, k); text(c, 'SHELF MAP', 360, 200, 28, '#7ff0ff', 'center');
    const rows = 'ABCDE';
    for (let r = 0; r < 5; r++) for (let l = 0; l < 4; l++) {
      const code = rows[r] + (l + 1), on = code === h.pick, x = 196 + l * 86, y = 226 + r * 46;
      c.fillStyle = on ? (Math.sin(t * 12) > 0 ? GOLD : '#c89a2a') : '#24324a'; c.beginPath(); c.roundRect(x, y, 74, 38, 8); c.fill();
      text(c, code, x + 37, y + 20, 22, on ? INK : '#9fb2c4', 'center');
    }
    if (h.ok) text(c, 'B3 · IN STOCK ✓', 360, 476, 30, '#7dffb0', 'center');
  } else if (h.kind === 'arrived') {
    card(c, 110, 180, 500, 160, k); text(c, 'VEND CHECKLIST', 140, 214, 28, '#7ff0ff');
    text(c, '✓ PAID   ✓ MOTOR RAN', 140, 262, 34, '#7dffb0'); text(c, (Math.sin(t * 6) > 0 ? '?' : ' ') + ' SNACK ARRIVED?', 140, 308, 34, GOLD);
  } else if (h.kind === 'note') {
    c.globalAlpha = k * .9; c.fillStyle = '#0c1424c0'; c.beginPath(); c.roundRect(110, 980, 500, 44, 12); c.fill(); text(c, h.text, 360, 1003, 21, '#ffb0a8', 'center');
  } else if (h.kind === 'replay') {
    card(c, 400, 170, 280, 70, k, RED); c.fillStyle = Math.sin(t * 8) > 0 ? RED : '#7a1a14'; c.beginPath(); c.arc(430, 205, 11, 0, Math.PI * 2); c.fill(); text(c, 'SLOW-MO REPLAY', 450, 206, 26, CREAM);
  } else if (h.kind === 'options') {
    card(c, 80, 180, 560, 150, k); text(c, 'NO DROP DETECTED…', 360, 214, 28, '#ffb0a8', 'center');
    ['↻ TRY AGAIN', '↩ RESTORE CREDIT'].forEach((s, i) => { const on = i === h.pick, x = 104 + i * 270; c.fillStyle = on ? GOLD : '#24324a'; c.beginPath(); c.roundRect(x, 244, 244, 64, 12); c.fill(); text(c, s, x + 122, 277, 28, on ? INK : '#9fb2c4', 'center'); });
  } else if (h.kind === 'design') {
    card(c, 90, 180, 540, 200, k); text(c, 'DEPENDS ON THE MACHINE', 360, 216, 32, GOLD, 'center');
    [['RETRY ATTEMPTS', '1–2'], ['REFUND ON FAIL', 'ON'], ['OFFER OTHER PICK', 'SOME']].forEach(([a, b], i) => { text(c, a, 120, 266 + i * 40, 28); text(c, b, 600, 266 + i * 40, 28, '#7ff0ff', 'right'); });
  } else if (h.kind === 'stock') {
    card(c, 90, 170, 540, 230, k); text(c, 'STOCK TRACKER', 360, 202, 28, '#7ff0ff', 'center');
    const lanes = [['A2', 5], ['B3', h.left], ['C1', 8], ['D4', 6], ['E2', 4]];
    lanes.forEach(([code, n], i) => { const y = 232 + i * 32; text(c, code, 120, y + 12, 24, code === 'B3' ? GOLD : CREAM); c.fillStyle = '#24324a'; c.fillRect(180, y, 380, 22); c.fillStyle = code === 'B3' ? GOLD : '#4fd88a'; c.fillRect(180, y, 380 * n / 8, 22); text(c, String(n), 600, y + 12, 24, CREAM, 'right'); });
  } else if (h.kind === 'fridge') {
    hudBottom = Math.max(hudBottom, 232);
    c.globalAlpha = k; c.fillStyle = '#0c1424d0'; c.beginPath(); c.roundRect(160, 176, 400, 56, 14); c.fill(); c.strokeStyle = '#9fe8ff'; c.lineWidth = 3; c.stroke(); text(c, '❄ REFRIGERATED MODELS', 360, 205, 28, '#9fe8ff', 'center');
  }
  c.restore();
}
function questionTag(c, q, t) {
  if (!q.at.inFront) return;
  const s = .5 + .5 * smooth(q.u / .25) + .08 * Math.sin(q.u * 9) * Math.max(0, 1 - q.u);
  c.save(); c.globalAlpha = q.k; c.font = '40px Caption';
  const w = c.measureText(q.s).width + 44, x = clamp(q.at.x, w / 2 + 20, 700 - w / 2), y = clamp(q.at.y - 110, 330, 900);
  c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(q.u * 3) * .04);
  c.fillStyle = GOLD; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(-w / 2, -32, w, 64, 32); c.fill(); c.stroke();
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q.s, 0, 3);
  c.restore();
  c.save(); c.globalAlpha = q.k; c.strokeStyle = GOLD; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(x, y + 32); c.lineTo(q.at.x, q.at.y); c.stroke(); c.restore();
}
function effects(c, t, fx) {
  if (!fx) return;
  if (fx.freeze > 0) {            // dramatic freeze frame: cool wash, letterbox, speed lines, FREEZE! tag
    c.save(); c.globalAlpha = fx.freeze;
    c.fillStyle = '#1a2a6a38'; c.fillRect(0, 0, 720, 1280);
    c.strokeStyle = '#ffffffa0'; c.lineWidth = 3;
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2 + (i % 3) * .03, r0 = 320 + (i * 37) % 90; c.beginPath(); c.moveTo(360 + Math.cos(a) * r0, 640 + Math.sin(a) * r0 * 1.25); c.lineTo(360 + Math.cos(a) * 900, 640 + Math.sin(a) * 1100); c.stroke(); }
    c.fillStyle = '#000'; c.fillRect(0, 0, 720, 110 * fx.freeze); c.fillRect(0, 1280 - 110 * fx.freeze, 720, 110);
    c.restore();
    stamp(c, 'FREEZE!', 360, 250, fx.freeze, 1, '#2b6cb0', 60, -.06);
  }
  for (const s of fx.stamps || []) stamp(c, s.s, 360, s.y, s.k, s.u, s.color, s.s.length > 11 ? 56 : 70, s.rot);
  for (const q of fx.questions || []) questionTag(c, q, t);
}

export function drawOverlay(c, width, state, narration, cc) {
  c.save(); c.scale(width / 720, width / 720);
  const v = c.createRadialGradient(360, 600, 340, 360, 640, 960);
  v.addColorStop(0, '#0a0e1800'); v.addColorStop(1, '#0a0e1830');
  c.fillStyle = v; c.fillRect(0, 0, 720, 1280);
  const ui = state.ui || {};
  effects(c, state.t, ui.fx);
  hudBottom = 0;
  for (const h of ui.hud || []) if (h.kind !== 'note') hudCard(c, h, state.t);
  for (const h of ui.hud || []) if (h.kind === 'note') hudCard(c, h, state.t);   // the bottom note does not push labels down
  for (const k of ui.callouts || []) callout(c, k, state.t);
  for (const b of ui.bubbles || []) bubble(c, b);
  onScreenText(c, state.t);
  if (cc) captions(c, state.t, narration.captions);
  c.fillStyle = '#ffffff30'; c.fillRect(29, 1240, 662, 3);
  c.fillStyle = '#ff5a4a'; c.fillRect(29, 1240, 662 * state.t / narration.duration, 3);
  c.restore();
}
