import * as T from '../../../engine/vendor/three.module.js';

function panel(c, x, y, w, h, title) {
  c.fillStyle = '#153944eb'; c.beginPath(); c.roundRect(x, y, w, h, 10); c.fill();
  c.fillStyle = '#f2e8c9'; c.font = '17px Caption'; c.fillText(title, x + 16, y + 29, w - 30);
  c.strokeStyle = '#82a5a180'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(x + 16, y + 43); c.lineTo(x + w - 16, y + 43); c.stroke();
}
function bulletList(c, x, y, labels, colors) {
  labels.forEach((label, index) => {
    if (colors) { c.fillStyle = colors[index]; c.fillRect(x + 14, y + index * 30 - 11, 20, 14); }
    else { c.fillStyle = '#9bcdb7'; c.beginPath(); c.arc(x + 20, y + index * 30 - 4, 3.5, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#e5e7cc'; c.font = '15px Caption'; c.fillText(label, x + 44, y + index * 30);
  });
}
function craterPanel(c) {
  panel(c, 415, 144, 275, 176, 'AN OLD VOLCANIC CRATER');
  // Mini section: rim, lake bowl, rising leak dots.
  c.strokeStyle = '#9db894'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(435, 290); c.lineTo(470, 220); c.lineTo(560, 210); c.lineTo(650, 222); c.lineTo(675, 290); c.stroke();
  c.fillStyle = '#3f7f92'; c.beginPath(); c.moveTo(470, 240); c.quadraticCurveTo(555, 300, 650, 240); c.lineTo(650, 252); c.quadraticCurveTo(555, 312, 470, 252); c.fill();
  c.fillStyle = '#9fe0c8';
  for (let i = 0; i < 7; i++) c.fillRect(505 + i * 20, 268 - (i % 3) * 6, 4, 4);
  c.fillStyle = '#c5d6c5'; c.font = '13px Caption';
  c.fillText('CO₂ leaks up from deep underground', 430, 330, 245);
}
function layersPanel(c) {
  panel(c, 415, 144, 275, 214, 'LAYERED WATER · PRESSURE');
  const bands = [['SURFACE', '#7fb7c9'], ['UPPER LAYER', '#4e93ad'], ['THERMOCLINE', '#2f6f88'], ['DEEP · HIGH PRESSURE', '#173f55']];
  bands.forEach(([label, color], i) => {
    c.fillStyle = color; c.fillRect(435, 200 + i * 34, 235, 28);
    c.fillStyle = i === 3 ? '#cfeee2' : '#0d2b38'; c.font = '13px Caption';
    c.fillText(label, 445, 219 + i * 34, 215);
  });
  c.fillStyle = '#c5d6c5'; c.font = '13px Caption';
  c.fillText('Millions of tonnes of CO₂ stay dissolved', 430, 356, 250);
}
function bottlePanel(c, state) {
  const popped = state.t >= 53;
  panel(c, 425, 144, 265, 168, popped ? 'PRESSURE RELEASED' : 'A SEALED BOTTLE');
  // Bottle silhouette.
  c.strokeStyle = '#d8e7e4'; c.lineWidth = 3;
  c.beginPath();
  c.moveTo(495, 210); c.lineTo(495, 262); c.quadraticCurveTo(495, 288, 525, 292);
  c.lineTo(565, 292); c.quadraticCurveTo(595, 288, 595, 262); c.lineTo(595, 210);
  c.moveTo(530, 210); c.lineTo(530, 186); c.lineTo(560, 186); c.lineTo(560, 210);
  c.stroke();
  c.fillStyle = '#d9a441'; c.fillRect(499, 250, 92, 40);
  if (popped) {
    c.strokeStyle = '#efd48a'; c.beginPath(); c.moveTo(545, 182); c.lineTo(545, 158); c.stroke();
    c.fillStyle = '#efd48a'; c.beginPath(); c.arc(545, 154, 6, 0, Math.PI * 2); c.fill();
  } else {
    c.fillStyle = '#b54f3b'; c.fillRect(528, 178, 34, 10);
  }
  c.fillStyle = '#c5d6c5'; c.font = '13px Caption';
  c.fillText(popped ? 'The gas rushes out' : 'Gas stays dissolved under pressure', 438, 336, 240);
}
function releasePanel(c, state) {
  panel(c, 415, 144, 275, 176, 'AUGUST 21 · THE RELEASE');
  // Eruption scribble over a dark lake line.
  c.strokeStyle = '#b9d8d2'; c.lineWidth = 2.5;
  c.beginPath();
  for (let i = 0; i < 9; i++) {
    const x = 470 + i * 20, y = 285 - Math.abs(Math.sin(i * 1.7 + state.t * 0.6)) * 60;
    if (!i) { c.moveTo(x, 285); c.lineTo(x, y); } else c.lineTo(x, y);
  }
  c.stroke();
  c.fillStyle = '#3f7f92'; c.fillRect(435, 287, 235, 10);
  bulletList(c, 430, 330, ['CO₂ erupts from the water', 'An invisible cloud forms']);
}
function heavierPanel(c) {
  panel(c, 415, 144, 275, 200, 'HEAVIER THAN AIR');
  bulletList(c, 430, 208, ['CO₂ is denser than air', 'The cloud rolls downhill', 'Into valleys and villages', 'Almost no warning']);
  c.fillStyle = '#a7c5bc'; c.font = '12px Caption'; c.fillText('ILLUSTRATIVE · NOT A DISPERSION MODEL', 430, 330, 245);
}
function morningPanel(c) {
  panel(c, 415, 144, 275, 200, 'BY MORNING');
  bulletList(c, 430, 208, ['1,700 people dead', 'Thousands of cattle dead', 'Houses still standing', 'No crater of destruction'],
    ['#b54f3b', '#b54f3b', '#9bcdb7', '#d6b66e']);
  c.fillStyle = '#a7c5bc'; c.font = '12px Caption'; c.fillText('AN ORDINARY-LOOKING LANDSCAPE', 430, 330, 245);
}
function pipesPanel(c) {
  panel(c, 415, 144, 275, 184, 'CONTROLLED DEGASSING');
  // Three pipes bubbling.
  for (let i = 0; i < 3; i++) {
    const x = 470 + i * 60;
    c.strokeStyle = '#8a9e9a'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(x, 300); c.lineTo(x, 220); c.stroke();
    c.fillStyle = '#e8f6f2';
    for (let b = 0; b < 4; b++) { c.beginPath(); c.arc(x + Math.sin(b * 2 + i) * 8, 292 - b * 22, 4, 0, Math.PI * 2); c.fill(); }
  }
  c.fillStyle = '#3f7f92'; c.fillRect(435, 300, 235, 10);
  c.fillStyle = '#c5d6c5'; c.font = '13px Caption';
  c.fillText('Like slowly opening the bottle', 435, 340, 235);
}

function captions(c, time, cues) {
  const cue = cues.find(item => time >= item.start && time < item.end);
  if (!cue) return;
  c.font = '31px Caption';
  const words = cue.text.split(/\s+/);
  // Per-word spans: each cue's duration is shared out by word length
  // (measured speech activity, not forced alignment). The span containing
  // the current narration time is the word being spoken right now.
  const weights = words.map(word => Math.max(2, word.length));
  const total = weights.reduce((a, b) => a + b, 0);
  let cursor = cue.start;
  const spans = weights.map(weight => {
    const start = cursor;
    cursor += (cue.end - cue.start) * weight / total;
    return [start, cursor];
  });
  let active = -1;
  for (let i = 0; i < spans.length; i++) if (time >= spans[i][0] && time < spans[i][1]) active = i;
  if (active < 0 && time >= cue.end) active = spans.length - 1;
  const space = c.measureText(' ').width;
  const lines = [[]];
  let lineWidth = 0;
  words.forEach((word, index) => {
    const width = c.measureText(word).width;
    const add = lines.at(-1).length ? space + width : width;
    if (lines.at(-1).length && lineWidth + add > 625) { lines.push([index]); lineWidth = width; }
    else { lines.at(-1).push(index); lineWidth += add; }
  });
  const y = 1083 - (lines.length - 1) * 21;
  const gradient = c.createLinearGradient(0, 950, 0, 1205);
  gradient.addColorStop(0, '#0c293600');
  gradient.addColorStop(0.5, '#0c2936c5');
  gradient.addColorStop(1, '#0c293640');
  c.fillStyle = gradient; c.fillRect(0, 950, 720, 255);
  c.textAlign = 'left'; c.lineWidth = 4.5; c.lineJoin = 'round';
  lines.forEach((line, row) => {
    const widths = line.map(index => c.measureText(words[index]).width);
    const totalWidth = widths.reduce((a, b) => a + b, 0) + space * (line.length - 1);
    let x = 360 - totalWidth / 2;
    const baseY = y + row * 42;
    line.forEach((index, i) => {
      const isActive = index === active;
      const wy = isActive ? baseY - 2 : baseY;
      c.strokeStyle = '#183946';
      c.strokeText(words[index], x, wy);
      c.fillStyle = isActive ? '#ffd97a' : '#fff6db';
      c.fillText(words[index], x, wy);
      x += widths[i] + space;
    });
  });
}

function focusLeader(c, camera, state) {
  if (!['section', 'layers', 'bottle'].includes(state.focusKind) || !state.settled) return;
  const point = new T.Vector3(...state.focus).project(camera);
  if (Math.abs(point.x) > 0.9 || Math.abs(point.y) > 0.75 || point.z > 1) return;
  const x = (point.x + 1) * 360, y = (1 - point.y) * 640;
  c.strokeStyle = '#efd48a'; c.lineWidth = 2;
  c.beginPath(); c.arc(x, y, 8, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(x + 8, y - 5); c.lineTo(Math.min(610, x + 85), Math.max(430, y - 80)); c.stroke();
  const title = state.focusKind === 'bottle' ? 'THE SEALED BOTTLE'
    : state.focusKind === 'layers' ? 'WATER COLUMN' : 'LAKE CROSS-SECTION';
  c.font = '18px Caption'; c.lineWidth = 4; c.strokeStyle = '#193e48'; c.fillStyle = '#fff0c3';
  const tx = Math.min(515, x + 60), ty = Math.max(420, y - 92);
  c.strokeText(title, tx, ty); c.fillText(title, tx, ty);
}

export function drawOverlay(c, width, state, camera, narration, cc) {
  c.save(); c.scale(width / 720, width / 720);
  const vignette = c.createRadialGradient(360, 570, 300, 360, 640, 930);
  vignette.addColorStop(0, '#153b4600'); vignette.addColorStop(1, '#153b4624');
  c.fillStyle = vignette; c.fillRect(0, 0, 720, 1280);
  c.fillStyle = '#163c47e8'; c.beginPath(); c.roundRect(29, 28, 356, 44, 7); c.fill();
  c.fillStyle = '#e9aa59'; c.fillRect(29, 28, 5, 44);
  c.fillStyle = '#fbefd1'; c.font = '21px Caption'; c.fillText('LAKE NYOS · THE INVISIBLE CLOUD', 45, 58);
  c.font = '16px Caption'; const title = state.viewLabel.toUpperCase();
  c.fillStyle = '#193e49da'; c.fillRect(29, 84, Math.min(658, c.measureText(title).width + 22), 31);
  c.fillStyle = '#e1e8d0'; c.fillText(title, 40, 106);
  if (state.overlay === 'crater') craterPanel(c);
  if (state.overlay === 'layers') layersPanel(c, state);
  if (state.overlay === 'bottle') bottlePanel(c, state);
  if (state.overlay === 'release') releasePanel(c, state);
  if (state.overlay === 'heavier') heavierPanel(c);
  if (state.overlay === 'morning') morningPanel(c);
  if (state.overlay === 'pipes') pipesPanel(c);
  focusLeader(c, camera, state);
  if (state.t > 27 && state.t < 56) {
    c.fillStyle = '#193e49c0'; c.fillRect(29, 1193, 393, 25);
    c.fillStyle = '#d3d9bf'; c.font = '12px Caption';
    c.fillText('SCHEMATIC CROSS-SECTION · NOT TO SCALE', 39, 1211);
  }
  if (cc) captions(c, state.t, narration.captions);
  c.fillStyle = '#c9d7c653'; c.fillRect(29, 1240, 662, 3);
  c.fillStyle = '#e6ac60'; c.fillRect(29, 1240, 662 * state.t / narration.duration, 3);
  c.restore();
}
