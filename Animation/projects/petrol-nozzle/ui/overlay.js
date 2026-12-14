/**
 * 2D overlay — rebuilt from scratch (pass 10).
 *
 * New chrome language: an ivory title plate with an amber tick, crosshair
 * leaders on horizontal elbows with amber-ruled label blocks, ink-outlined
 * gold word pops with a soft rise, a chapter-ticked progress rail, and no
 * duplicate vignette (the grade owns the frame falloff now).
 *
 * Frozen contracts kept exactly: caption cues/timing/gold word highlight,
 * the POPS list (times, words, colours), and the presence of a progress bar.
 * Drawn in a 720×1280 design space, scaled to the deliverable width.
 */
import * as T from '../../../engine/vendor/three.module.js';
import {POINTS} from '../world/layout.js';
import {POPS} from '../story/shots.js';

const GOLD = '#ffd97a';
const INK = '#fff8e7';
const AMBER = '#f0a11d';
const BONE = '#ece7db';
const GRAPHITE = '#141a20';

/** Word pops: scale-rise + upward drift, ink outline under the gold fill. */
function pops(c, time) {
  for (const [t0, t1, text, color] of POPS) {
    if (time < t0 || time >= t1) continue;
    const u = (time - t0) / (t1 - t0);
    const pop = u < 0.16 ? 0.78 + (u / 0.16) * 0.34 : 1.12 - ((u - 0.16) / 0.84) * 0.12;
    const alpha = u < 0.1 ? u / 0.1 : u > 0.78 ? (1 - u) / 0.22 : 1;
    const rise = (1 - Math.min(1, u / 0.3)) * 26;
    c.save();
    c.globalAlpha = Math.max(0, Math.min(1, alpha));
    c.translate(360, 336 - rise);
    c.scale(pop, pop);
    c.font = '96px Caption';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 14;
    c.lineJoin = 'round';
    c.strokeStyle = GRAPHITE;
    c.strokeText(text, 0, 0);
    c.lineWidth = 4;
    c.strokeStyle = GOLD;
    c.strokeText(text, 0, 0);
    c.fillStyle = color;
    c.fillText(text, 0, 0);
    c.restore();
  }
}

/** Caption line: gold word highlight, drop shadow, auto-fit to 660px. */
function captions(c, time, cues) {
  const cue = cues.find(item => time >= item.start && time < item.end);
  if (!cue) return;
  const words = cue.words && cue.words.length ? cue.words
    : cue.text.split(/\s+/).map(w => ({w, start: cue.start, end: cue.end}));
  let size = 80;
  const measure = () => {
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
  c.shadowColor = 'rgba(0,0,0,0.82)';
  c.shadowBlur = 8;
  c.shadowOffsetY = 3;
  let x = x0;
  words.forEach((word, i) => {
    c.fillStyle = i === active ? GOLD : INK;
    c.fillText(word.w, x, y);
    x += m.widths[i] + m.space;
  });
  c.restore();
}

/**
 * Crosshair leader: amber tick marks at the anchor, an elbow line to the
 * right, and a bone label block ruled in amber.
 */
function leader(c, camera, world, title, sub) {
  const p = new T.Vector3(...world).project(camera);
  if (p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.8) return;
  const x = (p.x + 1) * 360, y = (1 - p.y) * 640;
  const tx = Math.min(528, x + 110), ty = Math.max(146, y - 96);
  c.save();
  // crosshair ticks at the anchor
  c.strokeStyle = AMBER;
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(x - 14, y); c.lineTo(x - 5, y);
  c.moveTo(x + 5, y); c.lineTo(x + 14, y);
  c.moveTo(x, y - 14); c.lineTo(x, y - 5);
  c.moveTo(x, y + 5); c.lineTo(x, y + 14);
  c.stroke();
  c.fillStyle = AMBER;
  c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill();
  // elbow: out from the ticks, then flat into the label
  c.strokeStyle = 'rgba(236,231,219,0.9)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x + 16, y - 8);
  c.lineTo(x + 44, ty + 10);
  c.lineTo(tx - 8, ty + 10);
  c.stroke();
  // label block with amber rule
  c.font = '24px Caption';
  const w = Math.max(c.measureText(title).width, sub ? c.measureText(sub).width * 0.92 : 0) + 26;
  c.fillStyle = 'rgba(20,26,32,0.86)';
  c.beginPath();
  c.roundRect(tx - 4, ty - 12, w, sub ? 46 : 30, 5);
  c.fill();
  c.fillStyle = AMBER;
  c.fillRect(tx - 4, ty - 12, 4, sub ? 46 : 30);
  c.fillStyle = BONE;
  c.fillText(title, tx + 10, ty + 8);
  if (sub) {
    c.font = '16px Caption';
    c.fillStyle = '#a8b4c0';
    c.fillText(sub, tx + 10, ty + 27);
  }
  c.restore();
}

export function drawOverlay(c, width, state, camera, narration, cc) {
  const k = width / 720;
  c.save();
  c.scale(k, k);

  // ivory title plate with amber tick (new identity)
  c.fillStyle = 'rgba(236,231,219,0.94)';
  c.beginPath();
  c.roundRect(29, 28, 356, 42, 6);
  c.fill();
  c.fillStyle = AMBER;
  c.fillRect(29, 28, 7, 42);
  c.fillStyle = GRAPHITE;
  c.font = '800 21px Caption';
  c.textBaseline = 'alphabetic';
  c.fillText('HOW PETROL PUMPS KNOW', 48, 57);

  // mechanical-shutoff tag (right edge, amber-ruled)
  if (state.t >= 26.8 && state.t < 66.7) {
    c.fillStyle = 'rgba(20,26,32,0.82)';
    c.beginPath();
    c.roundRect(455, 1188, 236, 30, 5);
    c.fill();
    c.fillStyle = AMBER;
    c.fillRect(455, 1188, 4, 30);
    c.fillStyle = BONE;
    c.font = '14px Caption';
    c.fillText('MECHANICAL SHUTOFF · NO ELECTRONICS', 468, 1208);
  }

  pops(c, state.t);

  // leaders on the narrated hero details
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

  // progress rail: bone track, amber fill, chapter ticks
  const barX = 29, barY = 1240, barW = 662;
  c.fillStyle = 'rgba(236,231,219,0.30)';
  c.fillRect(barX, barY, barW, 3);
  c.fillStyle = AMBER;
  c.fillRect(barX, barY, barW * state.t / narration.duration, 3);
  c.fillStyle = 'rgba(236,231,219,0.65)';
  for (const ct of [7.51, 26.86, 45.07, 66.61]) {
    c.fillRect(barX + barW * ct / narration.duration - 1, barY - 3, 2, 9);
  }
  c.restore();
}
