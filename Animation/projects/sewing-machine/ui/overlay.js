// 2D overlay on the film canvas (authored at 720 px wide, scaled):
//  • on-screen text: the title question and the AnimationJsx sign-off
//  • captions: 2–3 words, large Caption type, no background, active word in gold
//  • comic speech bubbles + engineering callouts anchored to projected 3D points (state.ui)
//  • gags + teaching HUD: freeze frame, question tag, stamps (NO KNOTS / YANK / LOCKSTITCH ✓ / STRONG SEAM ✓),
//    knot counter, slow-motion tag, one-stitch phase clock, stitch-length card, cycle checklist, stitches/minute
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
  headline(c, [['HOW DOES A', 44, GOLD, 0], ['SEWING MACHINE', 72, CREAM, 72], ['WORK?', 84, GOLD, 156]], 140, t1, (1 - smooth(t / .45)) * -30);
  // the sign-off is the 3D AnimationJsx medallion itself (world.js) + the caption — no extra headline over the logo
}
function bubble(c, b) {
  if (!b.at.inFront) return;
  const s = .6 + .4 * smooth(b.k * 1.6), shout = !!b.shout;
  c.save(); c.globalAlpha = Math.min(1, b.k * 1.5);
  c.font = `${shout ? 40 : 36}px Caption`;
  const lines = wrap(c, b.text, 430), lh = shout ? 46 : 42;
  const w = Math.max(...lines.map(l => c.measureText(l).width)) + 56, h = lines.length * lh + 34;
  const top = Math.max(h / 2 + 150, hudBottom + 30 + h / 2);
  const hit = (x, y) => taken.some(r => x - w / 2 < r[2] && x + w / 2 > r[0] && y - h / 2 < r[3] && y + h / 2 > r[1]);
  // preferred spot above the anchor; if a callout label is there, try below it, then shifted sideways
  const tries = [[b.at.x, b.at.y - h / 2 - 70], [b.at.x, b.at.y + h / 2 + 90], [b.at.x - w * .75, b.at.y - h / 2 - 40], [b.at.x + w * .75, b.at.y - h / 2 - 40], [b.at.x, b.at.y - h * 1.5 - 150]]
    .map(([x, y]) => [clamp(x, w / 2 + 24, 720 - w / 2 - 24), clamp(y, top, 900)]);
  // a pinned bubble never moves (labels arriving mid-line used to make free bubbles jump)
  let [cx, cy] = b.place != null ? tries[b.place] : tries.find(([x, y]) => !hit(x, y)) || tries[0];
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
  const below = cy > b.at.y;                     // bubble sits under its speaker: tail points up
  const tx = clamp(b.at.x, x0 + 30, x0 + w - 30), ty = below ? Math.max(b.at.y + 8, cy - h / 2 - 70) : Math.min(b.at.y - 8, cy + h / 2 + 70);
  const e0 = below ? y0 + 4 : y0 + h - 4, e1 = below ? y0 - 1 : y0 + h + 1;
  c.beginPath(); c.moveTo(clamp(tx - 16, x0 + 20, x0 + w - 40), e0); c.lineTo(tx, ty); c.lineTo(clamp(tx + 18, x0 + 40, x0 + w - 20), e0); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(clamp(tx - 16, x0 + 20, x0 + w - 40), e1); c.lineTo(tx, ty); c.lineTo(clamp(tx + 18, x0 + 40, x0 + w - 20), e1); c.stroke();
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
  taken.push([bx - 10, ly - 10, bx + w + 10, ly + h + 10]);   // bubbles steer clear of this label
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
let hudBottom = 0, taken = [];   // lowest edge of the HUD cards drawn this frame — labels and bubbles keep clear of it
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
  if (h.kind === 'knots') {
    card(c, 150, 180, 420, 150, k, GOLD);
    text(c, 'KNOTS TIED BY HAND', 360, 214, 28, GOLD, 'center'); text(c, '0', 250, 276, 64, '#7dffb0', 'center');
    text(c, 'STITCHES', 470, 250, 22, '#9fb2c4', 'center'); text(c, String(h.stitches), 470, 286, 46, CREAM, 'center');
  } else if (h.kind === 'slowmo') {
    card(c, 400, 170, 280, 70, k, RED); c.fillStyle = Math.sin(t * 8) > 0 ? RED : '#7a1a14'; c.beginPath(); c.arc(430, 205, 11, 0, Math.PI * 2); c.fill(); text(c, 'SLOW MOTION', 450, 206, 26, CREAM);
  } else if (h.kind === 'note') {
    c.globalAlpha = k * .9; c.fillStyle = '#0c1424c0'; c.beginPath(); c.roundRect(50, 976, 620, 50, 14); c.fill(); text(c, h.text, 360, 1002, 24, '#ffd9a8', 'center');
  } else if (h.kind === 'phase') {          // one-stitch clock: the needle crank angle and the five beats of a lockstitch
    const cx = 610, cy = 255, R = 62; hudBottom = Math.max(hudBottom, cy + R + 40);
    c.globalAlpha = clamp(k * 1.4); c.fillStyle = '#0c1424e0'; c.beginPath(); c.arc(cx, cy, R + 22, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#66e6ff'; c.lineWidth = 4; c.stroke();
    const seg = [[0, .175, '#9fb2c4'], [.175, .505, '#ff6b7a'], [.505, .6, '#ffd25a'], [.6, .878, '#ffb43a'], [.878, .98, '#7dffb0'], [.98, 1, '#66e6ff']];
    for (const [a0, a1, col] of seg) { c.strokeStyle = col; c.lineWidth = 12; c.beginPath(); c.arc(cx, cy, R, -Math.PI / 2 + a0 * Math.PI * 2, -Math.PI / 2 + a1 * Math.PI * 2); c.stroke(); }
    const a = -Math.PI / 2 + h.phi * Math.PI * 2; c.strokeStyle = CREAM; c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * (R - 4), cy + Math.sin(a) * (R - 4)); c.stroke();
    c.fillStyle = CREAM; c.beginPath(); c.arc(cx, cy, 7, 0, Math.PI * 2); c.fill();
    const label = {down: 'NEEDLE DOWN', free: 'NEEDLE DOWN', pierce: 'THROUGH THE CLOTH', loop: 'LOOP FORMS', hook: 'HOOK CARRIES LOOP', tighten: 'PULL TIGHT', feed: 'FEED', done: 'ONE STITCH ✓'}[h.stage] || '';
    text(c, 'ONE STITCH', cx, cy - R - 34, 22, '#7ff0ff', 'center');
    c.font = '24px Caption'; const w = c.measureText(label).width + 26; c.fillStyle = '#0c1424e0'; c.beginPath(); c.roundRect(cx - w / 2 - Math.max(0, cx + w / 2 - 700), cy + R + 14, w, 36, 10); c.fill();
    text(c, label, cx - Math.max(0, cx + w / 2 - 700), cy + R + 33, 24, GOLD, 'center');
  } else if (h.kind === 'length') {
    card(c, 110, 180, 500, 210, k); text(c, 'STITCH LENGTH = FEED DISTANCE', 360, 212, 26, '#7ff0ff', 'center');
    [['SHORT', 2, '#9fb2c4'], ['THIS ONE', 3, GOLD], ['LONG', 4.5, '#9fb2c4']].forEach(([s, mm, col], i) => {
      const y = 262 + i * 44; text(c, s, 140, y, 24, col); const step = mm * 18, x0 = 290; c.strokeStyle = '#ff4b5c'; c.lineWidth = 6; c.lineCap = 'round';
      for (let x = x0; x + step * .7 < 560; x += step) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + step * .7, y); c.stroke(); }
      text(c, mm + ' mm', 590, y, 22, col, 'right');
    });
  } else if (h.kind === 'cycle') {
    card(c, 150, 170, 420, 230, k, GOLD); text(c, 'THE CYCLE REPEATS', 360, 202, 28, GOLD, 'center');
    ['① NEEDLE DOWN', '② LOOP CAUGHT', '③ THREADS TIGHTENED', '④ FABRIC MOVED'].forEach((s, i) => { const on = i < h.on, cur = i === h.on - 1; text(c, s, 180, 246 + i * 40, 28, cur ? GOLD : on ? '#7dffb0' : '#5a6a80'); });
  } else if (h.kind === 'spm') {
    card(c, 200, 170, 320, 140, k, '#66e6ff'); text(c, 'STITCHES / MINUTE', 360, 202, 24, '#7ff0ff', 'center');
    text(c, String(h.spm), 360, 260, 62, CREAM, 'center');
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
  taken = [];
  for (const k of ui.callouts || []) callout(c, k, state.t);
  for (const b of ui.bubbles || []) bubble(c, b);
  onScreenText(c, state.t);
  if (cc) captions(c, state.t, narration.captions);
  c.fillStyle = '#ffffff30'; c.fillRect(29, 1240, 662, 3);
  c.fillStyle = '#ff5a4a'; c.fillRect(29, 1240, 662 * state.t / narration.duration, 3);
  c.restore();
}
