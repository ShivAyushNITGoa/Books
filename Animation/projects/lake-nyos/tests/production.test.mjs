import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import * as T from '../../../engine/vendor/three.module.js';
import {stateAt, KEYS, DURATION, FPS, CHAPTERS} from '../direction/choreography.js';
import {setCamera, focusPoints, projectedEnvelope} from '../direction/camera.js';
import {heightAt, SECTION, BOTTLE, gapFactor} from '../environment/geography.js';
const file = name => new URL('../' + name, import.meta.url);
const narration = JSON.parse(readFileSync(file('narration.json'), 'utf8'));
const normalize = s => s.replace(/\s+/g, ' ').trim();

test('all supplied body words survive narration and captions in order', () => {
  const body = readFileSync(file('script.txt'), 'utf8').split('\n').slice(1).join('\n');
  assert.equal(normalize(narration.chapters.map(c => c.text).join(' ')), normalize(body));
  assert.equal(normalize(narration.captions.map(c => c.text).join(' ')), normalize(body));
  assert.equal(normalize(body).split(' ').length, 373);
});

test('full-duration 24 fps delivery with ten selected-voice takes', () => {
  assert.ok(Math.abs(DURATION - 127.45833333333333) < 1e-9);
  assert.equal(FPS, 24);
  assert.equal(narration.frames, Math.round(DURATION * FPS));
  assert.equal(CHAPTERS.length, 10);
  assert.equal(narration.chapters.length, 10);
  for (const c of narration.chapters) assert.ok(existsSync(file(c.source)));
});

test('caption timing is finite, ordered, non-overlapping and in the programme', () => {
  let end = 0;
  assert.equal(narration.captions.length, 56);
  for (const c of narration.captions) {
    assert.ok(Number.isFinite(c.start) && Number.isFinite(c.end));
    assert.ok(c.start >= end - 0.001);
    assert.ok(c.end > c.start && c.end <= DURATION);
    end = c.end;
  }
});

test('crater geometry: deep bowl, high rim, village valleys, grounded props', () => {
  assert.ok(heightAt(0, 0) < -50, 'lake bed is deep');
  assert.ok(heightAt(0, 370) > 60, 'crater rim rises above the lake');
  assert.ok(gapFactor(-470, -465) > 0.8, 'south-west valley gap exists');
  assert.ok(gapFactor(0, 370) < 0.2, 'the rim away from gaps stays solid');
  assert.ok(Number.isFinite(heightAt(-350, -350)));
  assert.ok(Number.isFinite(heightAt(365, -370)));
  assert.ok(SECTION.base > 10 && SECTION.base < 60, 'section wall stands on the outer slope');
  assert.ok(BOTTLE.base > 10);
});

test('authored rail has strictly increasing times, no implicit teleport keys', () => {
  assert.equal(KEYS[0][0], 0);
  assert.equal(KEYS.at(-1)[0], DURATION);
  KEYS.forEach((k, i) => {
    assert.equal(k.length, 7);
    assert.ok(k.every(Number.isFinite));
    if (i) assert.ok(k[0] > KEYS[i - 1][0]);
  });
  assert.throws(() => stateAt(NaN));
});

test('all 3059 delivery poses protect focus, ground, lake and props', () => {
  const c = new T.PerspectiveCamera(46, 9 / 16, 0.15, 13000);
  let previous, maxAngle = 0, maxStep = 0, settled = 0;
  const ranges = {section: [], valley: [], ending: []};
  for (let frame = 0; frame < narration.frames; frame++) {
    const s = stateAt(frame / FPS); setCamera(c, s);
    const [x, y, z] = c.position.toArray();
    assert.ok([x, y, z, ...c.quaternion.toArray()].every(Number.isFinite));
    assert.ok(y - heightAt(x, z) > 0.7, `terrain ${s.t}`);
    const d = Math.hypot(x, z * 1.06);
    if (d < 272) assert.ok(y > 1.5, `lake surface ${s.t}`);
    if (x > -178 && x < 178 && z > 615 && z < 625 && y > SECTION.base && y < SECTION.base + 74) {
      assert.fail(`section wall ${s.t}`);
    }
    if (Math.hypot(x - BOTTLE.x, z - BOTTLE.z) < 10 && y > BOTTLE.base && y < BOTTLE.base + 34) {
      assert.fail(`bottle ${s.t}`);
    }
    if (previous) {
      maxAngle = Math.max(maxAngle, c.quaternion.angleTo(previous.quaternion) * 180 / Math.PI);
      maxStep = Math.max(maxStep, c.position.distanceTo(previous.position));
    }
    previous = c.clone();
    if (s.settled) {
      settled++;
      const b = projectedEnvelope(focusPoints(s), c);
      assert.ok(b.inFront && b.min[0] >= -0.94 && b.max[0] <= 0.94 && b.min[1] >= -0.59 && b.max[1] <= 0.8,
        `portrait crop ${s.t} ${JSON.stringify(b)}`);
    }
    if (s.t > 29.9 && s.t < 47) ranges.section.push(Math.atan2(x, z - 618) * 180 / Math.PI);
    if (s.t > 71.5 && s.t < 79.4) ranges.valley.push(Math.atan2(x + 360, z + 360) * 180 / Math.PI);
    if (s.t > 117) ranges.ending.push(Math.atan2(x, z) * 180 / Math.PI);
  }
  assert.ok(settled > 1550, `settled frames ${settled}`); // eruption window trimmed for wall clearance
  assert.ok(maxAngle < 3.1, `max angle ${maxAngle}`);
  assert.ok(maxStep < 11, `max step ${maxStep}`);
  // One-way sweeps per long scene; never turntable or reverse.
  const budgets = {section: 95, valley: 70, ending: 60};
  for (const [name, a] of Object.entries(ranges)) {
    const span = Math.max(...a) - Math.min(...a);
    assert.ok(span <= budgets[name], `${name} sweep ${span.toFixed(1)}° exceeds ${budgets[name]}°`);
    let variation = 0;
    for (let i = 1; i < a.length; i++) variation += Math.abs(a[i] - a[i - 1]);
    const net = Math.abs(a.at(-1) - a[0]);
    assert.ok(variation <= net + 18, `${name} reverses: variation ${variation.toFixed(1)}° vs net ${net.toFixed(1)}°`);
  }
});

test('rendered camera motion is smooth: bounded acceleration through every scene', () => {
  const c = new T.PerspectiveCamera(46, 9 / 16, 0.15, 13000);
  const positions = [];
  for (let t = 0; t <= DURATION + 0.001; t += 0.1) {
    const s = stateAt(Math.min(t, DURATION)); setCamera(c, s); positions.push(c.position.clone());
  }
  let maxA = 0;
  for (let i = 1; i < positions.length - 1; i++) {
    const a = positions[i + 1].clone().add(positions[i - 1]).addScaledVector(positions[i], -2).length() / 0.01;
    if (a > maxA) maxA = a;
  }
  // Bound covers fast geographic TRANSITS (step cap <11 m/frame still limits
  // per-frame motion); settles and sweeps stay far below this.
  assert.ok(maxA < 1100, `peak acceleration ${maxA.toFixed(0)} m/s²`);
});

test('camera never parks: the rendered position keeps moving in every scene', () => {
  const c = new T.PerspectiveCamera(46, 9 / 16, 0.15, 13000);
  let previous = null, run = null;
  for (let t = 0; t <= DURATION + 0.001; t += 0.25) {
    const s = stateAt(Math.min(t, DURATION)); setCamera(c, s);
    if (previous) {
      const speed = c.position.distanceTo(previous) / 0.25;
      if (speed < 0.2) {
        run = run ? {start: run.start, end: t} : {start: t - 0.25, end: t};
        if (run.end - run.start >= 1.5) throw new Error(`camera parks at ${run.start.toFixed(2)}→${run.end.toFixed(2)}s`);
      } else run = null;
    }
    previous = c.position.clone();
  }
});

test('scene state carries time-of-day and overlay schedule', () => {
  assert.ok(stateAt(5).env.night > 0.9, 'cold open is night');
  assert.ok(stateAt(30).env.night < 0.1 && stateAt(30).env.dawn < 0.1, 'midday chapters are day');
  assert.ok(stateAt(60).env.night > 0.9, 'the release happens at night');
  assert.ok(stateAt(86).env.dawn > 0.5, 'morning after is dawn');
  assert.ok(stateAt(124).env.dusk > 0.9, 'the ending is dusk');
  for (const t of [5, 22, 32, 43, 52, 62, 75, 90, 108, 122]) {
    const s = stateAt(t);
    assert.ok(s.viewLabel.length > 3);
    for (const v of Object.values(s.env)) assert.ok(v >= 0 && v <= 1);
  }
});

test('1.15x delivery speed is wired through player, renderer and finalizer', async () => {
  const {SPEED, toVideoTime, videoFrames} = await import('../speed.js');
  assert.equal(SPEED, 1.15);
  assert.equal(videoFrames(3059), 2660);
  assert.equal(Math.round(toVideoTime(127.45833333333333) * 100) / 100, 110.83);
  const film = readFileSync(file('film.js'), 'utf8');
  assert.match(film, /audio\.playbackRate = SPEED/);
  assert.match(film, /time \/ SPEED/);
  const render = readFileSync(file('tools/render.mjs'), 'utf8');
  assert.match(render, /f\s*\*\s*SPEED\s*\/\s*fps/);
  assert.match(render, /fps\/SPEED/);
  const finish = readFileSync(file('tools/finish.py'), 'utf8');
  assert.match(finish, /atempo=\{SPEED\}/);
  assert.match(finish, /n\['duration'\]\/SPEED/);
  const overlay = readFileSync(file('ui/overlay.js'), 'utf8');
  assert.match(overlay, /isActive \? '#ffd97a'/);
  assert.match(overlay, /const spans = weights\.map/);
});
