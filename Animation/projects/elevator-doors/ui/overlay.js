// 2D overlay on the film canvas (authored at 720 px wide, scaled):
//  • on-screen text: the title question, "THE SECRET: SAFETY SENSORS!", the sign-off
//  • captions: 2–3 words, large Caption type, no background, active word in gold
//  • comic speech bubbles + engineering callouts anchored to projected 3D points (state.ui)
//  • gag effects: dramatic freeze (letterbox + speed lines), BOOM burst, DETECTED stamps,
//    bag-scanner counter, the NEVER list, NOT CERTIFIED stamp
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
  const fit = () => { c.font = `${size}px Caption`; return {space: c.measureText(' ').width, widths: words.map(w => c.measureText(w).width)}; };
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
  const t1 = Math.min(1, t / .25) * (1 - ramp(3.0, 3.4, t));
  headline(c, [['WHY DON\'T ELEVATOR DOORS', 44, GOLD, 0], ['CLOSE ON YOU?', 84, CREAM, 86]], 150, t1, (1 - smooth(t / .45)) * -30);
  const t2 = win(t, B.payoff + .1, B.because - .2, .3, .3);
  headline(c, [['WHY DON\'T ELEVATOR DOORS', 44, GOLD, 0], ['CLOSE ON YOU?', 84, CREAM, 86]], 150, t2);
  const t3 = win(t, B.because, 175.6, .3, .3);
  headline(c, [['THE SECRET:', 48, GOLD, 0], ['SAFETY SENSORS!', 66, CREAM, 72]], 150, t3, (1 - smooth((t - B.because) / .4)) * -24);
  const t4 = ramp(B.stay - .1, B.stay + .4, t);
  headline(c, [['STAY CURIOUS', 70, CREAM, 0], ['WITH MR. SYN!', 70, GOLD, 78]], 150, t4, (1 - t4) * -24);
}

function bubble(c, b) {
  if (!b.at.inFront) return;
  const s = .6 + .4 * smooth(b.k * 1.6), shout = !!b.shout;
  c.save(); c.globalAlpha = Math.min(1, b.k * 1.5);
  c.font = `${shout ? 40 : 36}px Caption`;
  const lines = wrap(c, b.text, 430), lh = shout ? 46 : 42;
  const w = Math.max(...lines.map(l => c.measureText(l).width)) + 56, h = lines.length * lh + 34;
  let cx = clamp(b.at.x, w / 2 + 24, 720 - w / 2 - 24), cy = clamp(b.at.y - h / 2 - 70, h / 2 + 150, 900);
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
  let ly = clamp(k.at.y - 120, 300, 960);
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
  c.lineWidth = 8; c.strokeStyle = color; c.fillStyle = '#ffffffd8';
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 14); c.fill(); c.stroke();
  c.fillStyle = color; c.fillText(text, 0, 4);
  c.restore();
}

function effects(c, t, fx) {
  if (!fx) return;
  if (fx.freeze > 0) {            // dramatic freeze frame: cool wash, letterbox, speed lines, FREEZE tag
    c.save(); c.globalAlpha = fx.freeze;
    c.fillStyle = '#1a2a6a40'; c.fillRect(0, 0, 720, 1280);
    c.strokeStyle = '#ffffffb0'; c.lineWidth = 3;
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2 + (i % 3) * .03, r0 = 300 + (i * 37) % 90; c.beginPath(); c.moveTo(360 + Math.cos(a) * r0, 640 + Math.sin(a) * r0 * 1.25); c.lineTo(360 + Math.cos(a) * 900, 640 + Math.sin(a) * 1100); c.stroke(); }
    c.fillStyle = '#000'; c.fillRect(0, 0, 720, 120 * fx.freeze); c.fillRect(0, 1280 - 120 * fx.freeze, 720, 120);
    c.restore();
    stamp(c, 'DRAMATIC PAUSE', 360, 300, fx.freeze, 1, '#2b6cb0', 52, -.06);
  }
  if (fx.boom >= 0) {             // BOOM! comic burst
    const u = fx.boom, k = 1 - smooth((u - .65) / .35), s = .4 + .8 * smooth(u / .18);
    c.save(); c.globalAlpha = k; c.translate(360, 430); c.scale(s, s); c.rotate(-.08);
    c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? 150 : 215; c.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * .8); } c.closePath();
    c.fillStyle = GOLD; c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
    c.font = '120px Caption'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = INK; c.strokeText('BOOM!', 0, 8);
    c.fillStyle = RED; c.fillText('BOOM!', 0, 8); c.restore();
  }
  for (const d of fx.detected || []) stamp(c, d.s, 360, d.s.length > 10 ? 330 : 360, d.k, d.u, RED, d.s.length > 10 ? 62 : 78);
  if (fx.scan >= 0) {             // airport-scanner sweep bar
    const y = 240 + 760 * fx.scan;
    c.save(); const g = c.createLinearGradient(0, y - 40, 0, y + 40); g.addColorStop(0, '#30e0ff00'); g.addColorStop(.5, '#30e0ff70'); g.addColorStop(1, '#30e0ff00');
    c.fillStyle = g; c.fillRect(0, y - 40, 720, 80); c.restore();
  }
  if (fx.bagCount) {
    c.save(); c.font = '40px Caption'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = 470; c.fillStyle = '#0d1a22e0'; c.beginPath(); c.roundRect(360 - w / 2, 214, w, 64, 14); c.fill();
    c.strokeStyle = '#30e0ff'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#7ff0ff'; c.fillText(`BAGS DETECTED: ${fx.bagCount}/12`, 360, 248); c.restore();
  }
  if (fx.never) {                 // NEVER rely on: hand ✗ foot ✗ superhero reflexes ✗
    const out = fx.never[0].out;
    c.save(); c.globalAlpha = 1 - out;
    let y = 165;
    for (const it of fx.never) {
      if (it.k <= 0) { y += it.head ? 100 : 66; continue; }
      c.save(); c.globalAlpha = (1 - out) * it.k; c.textAlign = 'center'; c.textBaseline = 'middle';
      if (it.head) { c.font = '96px Caption'; c.lineWidth = 14; c.strokeStyle = INK; c.strokeText('NEVER!', 360, y); c.fillStyle = RED; c.fillText('NEVER!', 360, y); y += 100; }
      else {
        c.font = '46px Caption'; c.lineWidth = 10; c.strokeStyle = INK; c.strokeText(it.s, 360, y); c.fillStyle = CREAM; c.fillText(it.s, 360, y);
        const w = c.measureText(it.s).width; c.strokeStyle = RED; c.lineWidth = 7; c.beginPath(); c.moveTo(360 - w / 2 - 10, y + 4); c.lineTo(360 - w / 2 - 10 + (w + 20) * smooth(it.k * 1.4 - .3), y - 4); c.stroke();
        y += 66;
      }
      c.restore();
    }
    c.restore();
  }
  if (fx.certified > 0) stamp(c, 'NOT CERTIFIED', 360, 330, fx.certified, t - B.certified + .1, RED, 70, .1);
  // "It's not magic… it's engineering!": sparkly MAGIC? gets struck out, ENGINEERING! stamps in
  const mg = win(t, B.magic - .15, 191.25, .2, .25);
  if (mg > 0) {
    c.save(); c.globalAlpha = mg; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '84px Caption'; c.lineWidth = 13; c.strokeStyle = INK; c.strokeText('MAGIC?', 360, 300); c.fillStyle = '#c38cff'; c.fillText('MAGIC?', 360, 300);
    for (let i = 0; i < 9; i++) {           // twinkling stars around the word
      const a = i * 2.4, r = 150 + (i % 3) * 22, x = 360 + Math.cos(a) * r * 1.25, y = 300 + Math.sin(a) * r * .45, tw = .5 + .5 * Math.sin(t * 7 + i * 1.7), s = 7 + 9 * tw;
      c.fillStyle = `rgba(255,236,150,${.4 + .6 * tw})`; c.beginPath();
      for (let k = 0; k < 8; k++) { const q = k * Math.PI / 4, rr = k % 2 ? s * .35 : s; c.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr); }
      c.closePath(); c.fill();
    }
    const strike = smooth((t - (B.engineering - .45)) / .3);
    if (strike > 0) { const w = c.measureText('MAGIC?').width + 30; c.strokeStyle = RED; c.lineWidth = 11; c.beginPath(); c.moveTo(360 - w / 2, 316); c.lineTo(360 - w / 2 + w * strike, 288); c.stroke(); }
    c.restore();
    if (t > B.engineering - .05) stamp(c, 'ENGINEERING!', 360, 410, mg, t - B.engineering + .05, '#2b6cb0', 70, -.08);
  }
}

export function drawOverlay(c, width, state, narration, cc) {
  c.save(); c.scale(width / 720, width / 720);
  const v = c.createRadialGradient(360, 600, 340, 360, 640, 960);
  v.addColorStop(0, '#0a0e1800'); v.addColorStop(1, '#0a0e1830');
  c.fillStyle = v; c.fillRect(0, 0, 720, 1280);
  const ui = state.ui || {};
  effects(c, state.t, ui.fx);
  for (const k of ui.callouts || []) callout(c, k, state.t);
  for (const b of ui.bubbles || []) bubble(c, b);
  onScreenText(c, state.t);
  if (cc) captions(c, state.t, narration.captions);
  c.fillStyle = '#ffffff30'; c.fillRect(29, 1240, 662, 3);
  c.fillStyle = '#ff5a4a'; c.fillRect(29, 1240, 662 * state.t / narration.duration, 3);
  c.restore();
}
