/**
 * 2D overlay: title, chapter label, gold-highlighted word captions
 * (2–3 words, large, no background band — only a crisp drop shadow),
 * leader labels on the narrated details, and the progress bar.
 * Drawn in a 720×1280 design space, scaled to the deliverable width.
 */
import * as T from '../../../engine/vendor/three.module.js';
import {POINTS} from '../world/layout.js';
import {POPS} from '../story/shots.js';

const GOLD = '#ffd97a';
const INK = '#fff8e7';

/** Big narrated word pops, upper-centre, scale-in + fade-out. */
function pops(c, time) {
  for (const [t0, t1, text, color] of POPS) {
    if (time < t0 || time >= t1) continue;
    const u = (time - t0) / (t1 - t0);
    const pop = u < 0.18 ? 0.6 + (u / 0.18) * 0.55 : 1.15 - ((u - 0.18) / 0.82) * 0.15;
    const alpha = u < 0.12 ? u / 0.12 : u > 0.75 ? (1 - u) / 0.25 : 1;
    c.save();
    c.globalAlpha = Math.max(0, Math.min(1, alpha));
    c.translate(360, 330);
    c.rotate(-0.05);
    c.scale(pop, pop);
    c.font = '92px Caption';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = 'rgba(0,0,0,0.85)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
    c.lineWidth = 12; c.lineJoin = 'round'; c.strokeStyle = '#0c1520';
    c.strokeText(text, 0, 0);
    c.fillStyle = color;
    c.fillText(text, 0, 0);
    c.restore();
  }
}

function captions(c, time, cues) {
  const cue = cues.find(item => time >= item.start && time < item.end);
  if (!cue) return;
  const words = cue.words && cue.words.length ? cue.words
    : cue.text.split(/\s+/).map(w => ({w, start: cue.start, end: cue.end}));
  let size = 80;
  const measure = s => {
    c.font = `${size}px Caption`;
    const widths = words.map(w => c.measureText(w.w).width);
    const space = c.measureText(' ').width;
    return {widths, space, total: widths.reduce((a, b) => a + b, 0) + space * (words.length - 1)};
  };
  let m = measure();
  while (m.total > 660 && size > 50) { size -= 4; m = measure(); }
  const x0 = (720 - m.total) / 2;
  const y = 1148;
  let active = words.length - 1;
  for (let i = 0; i < words.length; i++) {
    if (time >= words[i].start && time < words[i].end) { active = i; break; }
    if (time < words[i].start) { active = Math.max(0, i - 1); break; }
  }
  c.save();
  c.font = `${size}px Caption`;
  c.textBaseline = 'alphabetic';
  c.shadowColor = 'rgba(0,0,0,0.8)';
  c.shadowBlur = 7;
  c.shadowOffsetY = 3;
  let x = x0;
  words.forEach((word, i) => {
    c.fillStyle = i === active ? GOLD : INK;
    c.fillText(word.w, x, y);
    x += m.widths[i] + m.space;
  });
  c.restore();
}

function leader(c, camera, world, title, sub) {
  const p = new T.Vector3(...world).project(camera);
  if (p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.8) return;
  const x = (p.x + 1) * 360, y = (1 - p.y) * 640;
  const tx = Math.min(540, x + 96), ty = Math.max(150, y - 96);
  c.save();
  c.strokeStyle = '#8fd0ff'; c.lineWidth = 2.5;
  c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(x + 8, y - 6); c.lineTo(tx, ty + 8); c.stroke();
  c.font = '24px Caption';
  c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = '#0c1520';
  c.strokeText(title, tx, ty);
  c.fillStyle = '#eaf4ff'; c.fillText(title, tx, ty);
  if (sub) {
    c.font = '16px Caption';
    c.strokeText(sub, tx, ty + 24);
    c.fillStyle = '#9fc6e8'; c.fillText(sub, tx, ty + 24);
  }
  c.restore();
}

export function drawOverlay(c, width, state, camera, narration, cc) {
  const k = width / 720;
  c.save();
  c.scale(k, k);
  // vignette
  const vignette = c.createRadialGradient(360, 570, 300, 360, 640, 930);
  vignette.addColorStop(0, 'rgba(10,16,28,0)');
  vignette.addColorStop(1, 'rgba(10,16,28,0.30)');
  c.fillStyle = vignette; c.fillRect(0, 0, 720, 1280);

  // title chip (chapter/view labels removed on request — nothing else up top)
  c.fillStyle = 'rgba(12,24,40,0.90)';
  c.beginPath(); c.roundRect(29, 28, 372, 44, 7); c.fill();
  c.fillStyle = '#8fd0ff'; c.fillRect(29, 28, 5, 44);
  c.fillStyle = '#f2f7ff'; c.font = '21px Caption';
  c.fillText('HOW PETROL PUMPS KNOW', 45, 58);

  // science disclaimer during the mechanism chapters
  if (state.t >= 26.8 && state.t < 66.7) {
    c.fillStyle = 'rgba(12,24,40,0.72)';
    c.fillRect(29, 1196, 400, 25);
    c.fillStyle = '#9fc6e8'; c.font = '13px Caption';
    c.fillText('MECHANICAL SHUTOFF · NO ELECTRONICS INVOLVED', 39, 1214);
  }

  // hero word pops on the narrated exclamations
  pops(c, state.t);

  // leader labels on the narrated hero details
  if (state.holeLeader) {
    leader(c, camera, POINTS.outlet, 'MAIN FUEL OUTLET', 'where the fuel comes out');
    leader(c, camera, POINTS.hole, 'SENSING HOLE', 'the tiny passage behind the click');
  }
  if (state.venturiLeader) {
    leader(c, camera, POINTS.venturi, 'VENTURI THROAT', 'flowing fuel squeezes past');
  }
  if (state.endLeader) {
    leader(c, camera, POINTS.filler, 'THE SENSING OPENING', 'fuel reaches it — the pump clicks off');
  }
  // every part the NARRATION names gets a label exactly when the words say it
  if (state.t >= 34.9 && state.t < 36.7)
    leader(c, camera, POINTS.venturi, 'LOW PRESSURE REGION', 'this is what draws the air');
  if (state.t >= 36.7 && state.t < 41.5)
    leader(c, camera, [11.0, 6.0, 6.2], 'AIR IS DRAWN IN', 'through the sensing passage');
  if (state.t >= 47.2 && state.t < 50.8)
    leader(c, camera, POINTS.hole, 'FUEL COVERS THE HOLE', 'airflow gets blocked');
  if (state.t >= 54.6 && state.t < 57.6)
    leader(c, camera, POINTS.diaphragm, 'DIAPHRAGM', 'the pressure change moves it');
  if (state.t >= 58.7 && state.t < 61.6)
    leader(c, camera, POINTS.spring, 'SPRING', 'releases the trigger');
  if (state.t >= 62.1 && state.t < 64.1)
    leader(c, camera, POINTS.valve, 'VALVE SNAPS SHUT', 'fuel stops flowing');
  if (state.t >= 68.7 && state.t < 71.2)
    leader(c, camera, POINTS.nozzleSide, 'NOTHING ELECTRONIC', 'just a hole, air and pressure');

  if (cc) captions(c, state.t, narration.captions);

  // progress bar
  c.fillStyle = 'rgba(200,220,240,0.33)';
  c.fillRect(29, 1240, 662, 3);
  c.fillStyle = '#8fd0ff';
  c.fillRect(29, 1240, 662 * state.t / narration.duration, 3);
  c.restore();
}
