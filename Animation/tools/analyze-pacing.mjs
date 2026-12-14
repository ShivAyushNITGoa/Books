#!/usr/bin/env node
/**
 * Pacing / direction audit for the authored WebGL films.
 *
 * Reads a project's own timeline module (never a render, never the network) and
 * reports the structural numbers that the research document treats as gates:
 * average shot length, shot-length coefficient of variation, longest hold,
 * percentage of frames where the camera is effectively still, and aim rotation
 * per frame.
 *
 * Usage (from Animation/):
 *   node tools/analyze-pacing.mjs projects/aral-sea
 *   node tools/analyze-pacing.mjs projects/carrington-event --json
 *
 * Exit code is 1 when a gate fails, so it can be used as a pre-delivery check.
 * It is intentionally NOT wired into `npm test`: existing delivered films are
 * frozen evidence, and this tool describes them rather than re-litigating them.
 */
import {readFileSync, existsSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const GATES = {
  maxShotSeconds: 9,        // hard ceiling for a single shot
  minVariation: 0.25,       // shot-length CV below this reads as a metronome
  stillFraction: 0.10,      // >=10% of frames should be effectively still
  stillEpsilon: 0.01,       // world units per frame that counts as "still"
  aimEpsilon: 0.02,         // degrees per frame that counts as "still aim"
};

const dir = process.argv[2];
const asJson = process.argv.includes('--json');
if (!dir) {
  console.error('Usage: node tools/analyze-pacing.mjs <project-dir> [--json]');
  process.exit(2);
}
const root = path.resolve(dir);
const imp = file => import(pathToFileURL(path.join(root, file)).href);
const readJson = file => JSON.parse(readFileSync(path.join(root, file), 'utf8'));

function quantiles(values, ps) {
  const v = [...values].sort((a, b) => a - b);
  return Object.fromEntries(ps.map(p => [p, v[Math.floor((v.length - 1) * p)]]));
}
function stats(values) {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
  return {mean, sd, cv: mean ? sd / mean : 0};
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Carrington-style: one continuous spline through `keys`, sampled per frame. */
async function fromContinuousCamera() {
  if (!existsSync(path.join(root, 'direction/camera.js'))) return null;
  const cam = await imp('direction/camera.js');
  if (typeof cam.cameraAt !== 'function' || !Number.isFinite(cam.DURATION)) return null;
  const {cameraAt, DURATION, FPS} = cam;
  const total = Math.round(DURATION * FPS);
  const eyes = [], aims = [], motion = [], rotation = [];
  for (let f = 0; f < total; f++) {
    const a = cameraAt(f / FPS), b = cameraAt((f + 1) / FPS);
    eyes.push(a.position); aims.push(a.target);
    const step = dist(a.position, b.position);
    motion.push(step);
    const va = [a.target[0] - a.position[0], a.target[1] - a.position[1], a.target[2] - a.position[2]];
    const vb = [b.target[0] - b.position[0], b.target[1] - b.position[1], b.target[2] - b.position[2]];
    const na = Math.hypot(...va), nb = Math.hypot(...vb);
    const cos = Math.max(-1, Math.min(1, (va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]) / (na * nb)));
    rotation.push(Math.acos(cos) * 180 / Math.PI);
  }
  // "Shots" for a continuous camera are the authored keys, not cuts.
  const times = cam.keys ? cam.keys.map(k => k.t) : [];
  const shotLengths = times.slice(1).map((t, i) => t - times[i]);
  return {
    mode: 'continuous-spline', duration: DURATION, fps: FPS, frames: total,
    shotLengths, eyeTravel: motion, aimRotation: rotation, stillEpsilon: GATES.stillEpsilon,
    note: 'Shot lengths are key-to-key spans on one continuous camera; the film has no cuts.',
  };
}

/** Aral/Beringia-style: discrete shots with an explicit start/end and camera lerp. */
async function fromShotList() {
  if (!existsSync(path.join(root, 'direction/timeline.js'))) return null;
  const timeline = await imp('direction/timeline.js');
  const narration = existsSync(path.join(root, 'narration.json')) ? readJson('narration.json') : null;
  if (!narration || typeof timeline.buildShots !== 'function') return null;
  const shots = timeline.buildShots(narration);
  const fps = timeline.FPS || narration.fps || 24;
  const shotLengths = shots.map(s => s.end - s.start);
  const travel = shots.map(s => dist(s.from, s.to));
  const rotation = shots.map(s => {
    const a = [s.aim[0] - s.from[0], s.aim[1] - s.from[1], s.aim[2] - s.from[2]];
    const b = [s.endAim[0] - s.to[0], s.endAim[1] - s.to[1], s.endAim[2] - s.to[2]];
    const na = Math.hypot(...a), nb = Math.hypot(...b);
    if (!na || !nb) return 0;
    const cos = Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (na * nb)));
    return Math.acos(cos) * 180 / Math.PI;
  });
  return {
    mode: 'discrete-shots', duration: narration.duration, fps,
    frames: Math.round(narration.duration * fps), shots: shots.length,
    shotLengths, eyeTravel: travel, aimRotationPerShot: rotation,
    note: 'Shot lengths are cut-to-cut. Each shot lerps its own eye/aim, so stillness can only come from a static corridor.',
  };
}

function report(r) {
  const s = stats(r.shotLengths);
  const q = quantiles(r.shotLengths, [0, 0.25, 0.5, 0.75, 0.9, 1]);
  const longest = Math.max(...r.shotLengths);
  const out = {
    mode: r.mode,
    durationSeconds: +r.duration.toFixed(3),
    fps: r.fps,
    frames: r.frames,
    shots: r.shots ?? r.shotLengths.length,
    averageShotLength: +s.mean.toFixed(3),
    shotLengthCV: +s.cv.toFixed(3),
    shotPercentiles: Object.fromEntries(Object.entries(q).map(([k, v]) => [k, +v.toFixed(3)])),
    longestShot: +longest.toFixed(3),
    note: r.note,
  };

  if (r.mode === 'continuous-spline') {
    const still = r.eyeTravel.filter(d => d < GATES.stillEpsilon).length;
    const stillAim = r.aimRotation.filter(d => d < GATES.aimEpsilon).length;
    out.framesEffectivelyStill = +(100 * still / r.frames).toFixed(1);
    out.framesWithStillAim = +(100 * stillAim / r.frames).toFixed(1);
    out.aimRotationDeg = Object.fromEntries(
      Object.entries(quantiles(r.aimRotation, [0.1, 0.5, 0.9, 1]))
        .map(([k, v]) => [k, +v.toFixed(3)]));
  } else {
    const staticShots = r.eyeTravel.filter(d => d < GATES.stillEpsilon).length;
    out.shotsWithNoEyeTravel = staticShots;
    out.framesEffectivelyStill = +(100 * (staticShots * s.mean) / r.duration).toFixed(1);
    out.eyeTravelPerShot = Object.fromEntries(
      Object.entries(quantiles(r.eyeTravel, [0, 0.5, 1])).map(([k, v]) => [k, +v.toFixed(2)]));
  }

  out.gates = {
    longestShotOk: longest <= GATES.maxShotSeconds,
    variationOk: s.cv >= GATES.minVariation,
    stillnessOk: out.framesEffectivelyStill >= 100 * GATES.stillFraction,
  };
  out.pass = Object.values(out.gates).every(Boolean);
  return out;
}

const continuous = await fromContinuousCamera();
const result = continuous ?? await fromShotList();
if (!result) {
  console.error(`No supported timeline module found in ${dir}`);
  process.exit(2);
}
const out = report(result);
if (asJson) console.log(JSON.stringify(out, null, 2));
else {
  console.log(`\n${path.basename(root)}  (${out.mode})`);
  console.log(`  duration ${out.durationSeconds}s · ${out.fps} fps · ${out.shots} shots · ASL ${out.averageShotLength}s`);
  console.log(`  shot length  min ${out.shotPercentiles[0]} · p50 ${out.shotPercentiles[0.5]} · p90 ${out.shotPercentiles[0.9]} · max ${out.longestShot}`);
  console.log(`  shot-length CV ${out.shotLengthCV}   (gate >= ${GATES.minVariation})`);
  console.log(`  frames effectively still ${out.framesEffectivelyStill}%   (gate >= ${100 * GATES.stillFraction}%)`);
  if (out.aimRotationDeg) console.log(`  aim rotation deg/frame  p10 ${out.aimRotationDeg[0.1]} · p50 ${out.aimRotationDeg[0.5]} · max ${out.aimRotationDeg[1]}`);
  console.log(`  ${out.pass ? 'PASS' : 'FAIL'}  ${JSON.stringify(out.gates)}`);
  console.log(`  ${out.note}`);
}
process.exit(out.pass ? 0 : 1);
