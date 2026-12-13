import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from '../../../engine/vendor/three.module.js';
import {stateAt, KEYS, DURATION, FPS, FRAMES, CHAPTERS, T as TIMES} from '../direction/choreography.js';
import {setCamera, focusPoints, projectedEnvelope, FOCUS_SIZE} from '../direction/camera.js';
import {BEATS, beatAt} from '../story/shots.js';
import {heightAt, insideSolid, SOLIDS, POINTS} from '../world/layout.js';

const file = name => new URL('../' + name, import.meta.url);
const narration = JSON.parse(readFileSync(file('narration.json'), 'utf8'));
const scriptBody = readFileSync(file('script.txt'), 'utf8').split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
const normalize = s => s.replace(/\s+/g, ' ').trim();

test('script, chapters and captions carry the exact supplied words in order', () => {
  const body = scriptBody.join(' ');
  assert.equal(narration.chapters.length, 5);
  assert.equal(normalize(narration.chapters.map(c => c.text).join(' ')), normalize(body));
  assert.equal(normalize(narration.captions.map(c => c.text).join(' ')), normalize(body));
  assert.equal(normalize(body).split(' ').length, 226);
});

test('full-duration 30 fps delivery clock with one reused voice take', () => {
  assert.equal(DURATION, 86.7);
  assert.equal(FPS, 30);
  assert.equal(FRAMES, 2601);
  assert.equal(narration.duration, DURATION);
  assert.equal(narration.frames, FRAMES);
  assert.equal(narration.fps, FPS);
  assert.equal(CHAPTERS.length, narration.chapters.length);
  for (const c of narration.chapters) assert.ok(c.text.length > 20);
  assert.ok(existsSync(file('delivery/voiceover.wav')));
  const sha = createHash('sha256').update(readFileSync(file('delivery/voiceover.wav'))).digest('hex');
  assert.equal(narration.voiceover.sha256, sha);
  assert.equal(narration.voiceover.seconds, 86.673);
});

test('captions: short phrases, finite, ordered, non-overlapping, inside the programme', () => {
  assert.ok(narration.captions.length >= 70 && narration.captions.length <= 85);
  let end = 0;
  for (const cue of narration.captions) {
    assert.ok(Number.isFinite(cue.start) && Number.isFinite(cue.end));
    assert.ok(cue.start >= end - 1e-6, `overlap at ${cue.text}`);
    assert.ok(cue.end > cue.start && cue.end <= DURATION + 1e-6);
    const words = cue.text.split(/\s+/);
    assert.ok(words.length >= 1 && words.length <= 3, `${cue.text}: ${words.length} words`);
    assert.ok(cue.end - cue.start >= 0.34, `${cue.text} too short`);
    assert.equal(cue.words.length, words.length);
    end = cue.end;
  }
});

test('word-level times are finite and inside their cue', () => {
  for (const cue of narration.captions) {
    for (const w of cue.words) {
      assert.ok(w.start >= cue.start - 1e-6 && w.end <= cue.end + 1e-6, `${w.w} outside ${cue.text}`);
      assert.ok(w.end > w.start);
    }
  }
});

test('beat sheet covers every sentence with a focus, kind and key word', () => {
  assert.equal(BEATS.length, 26);
  assert.equal(BEATS[0].start, 0.11);
  assert.ok(BEATS.at(-1).end >= DURATION - 0.01);
  for (let i = 0; i < BEATS.length; i++) {
    const b = BEATS[i];
    assert.ok(b.focus.every(Number.isFinite));
    assert.ok(FOCUS_SIZE[b.kind], `unknown kind ${b.kind}`);
    if (i) assert.equal(b.start, BEATS[i - 1].end, `${b.id} must chain`);
    assert.ok(b.end > b.start);
    assert.ok(b.word && b.label);
  }
  assert.equal(beatAt(0.5).id, 'question');
  assert.equal(beatAt(64.3).id, 'click');
  assert.equal(beatAt(86).id, 'detecting');
});

test('authored rail: strictly increasing times, finite keys, no implicit teleports', () => {
  assert.equal(KEYS[0][0], 0);
  assert.equal(KEYS.at(-1)[0], DURATION);
  KEYS.forEach((k, i) => {
    assert.equal(k.length, 7);
    assert.ok(k.every(Number.isFinite));
    if (i) assert.ok(k[0] > KEYS[i - 1][0], `key ${i} time`);
  });
  assert.throws(() => stateAt(NaN));
});

test('stateAt is a pure finite function of time with picture-driven flags', () => {
  for (let t = 0; t <= DURATION; t += 0.7) {
    const s = stateAt(t);
    assert.ok([...s.eye, ...s.aim, ...s.focus].every(Number.isFinite), `t=${t}`);
    assert.ok(s.chapter >= 1 && s.chapter <= 5);
    assert.ok(FOCUS_SIZE[s.focusKind]);
    assert.equal(s.settled, s.focusWeight > 0.999);
  }
  assert.equal(stateAt(TIMES.rise - 1).riser < 0.05, true);
  assert.ok(stateAt(TIMES.riser ?? 48).riser > 0.01);
  assert.equal(stateAt(49).covered, true);
  assert.equal(stateAt(64.5).clicked, true);
  assert.equal(stateAt(66).stopped, true);
  assert.equal(stateAt(20).flow, true);
  assert.equal(stateAt(70).flow, false);
});

test('every delivery pose: finite, clear of ground and solids, focus framed when settled', () => {
  const c = new T.PerspectiveCamera(50, 9 / 16, 0.1, 3000);
  let previous, maxAngle = 0, maxStep = 0, settled = 0, minClearance = Infinity;
  const bearings = {};
  for (let frame = 0; frame < FRAMES; frame++) {
    const s = stateAt(frame / FPS);
    setCamera(c, s);
    const p = c.position;
    const pose = [...p.toArray(), ...c.quaternion.toArray()];
    assert.ok(pose.every(Number.isFinite), `finite pose at ${s.t}`);
    const clearance = p.y - heightAt(p.x, p.z);
    minClearance = Math.min(minClearance, clearance);
    assert.ok(clearance > 0.7, `terrain clearance ${s.t}: ${clearance}`);
    const solid = insideSolid(p.toArray());
    assert.equal(solid, null, `solid ${solid} at t=${s.t}`);
    if (previous) {
      maxAngle = Math.max(maxAngle, c.quaternion.angleTo(previous.quaternion) * 180 / Math.PI);
      maxStep = Math.max(maxStep, p.distanceTo(previous.position));
    }
    previous = c.clone();
    if (s.focusWeight > 0.02) {
      // the protected extent must not change while the fit-dolly is engaged
      assert.equal(stateAt(Math.max(0, s.t - 0.05)).focusKind, s.focusKind, `kind flip at ${s.t}`);
      assert.equal(stateAt(Math.min(DURATION, s.t + 0.05)).focusKind, s.focusKind, `kind flip at ${s.t}`);
    }
    if (s.settled) {
      settled++;
      const b = projectedEnvelope(focusPoints(s), c);
      assert.ok(b.inFront, `focus behind camera at ${s.t}`);
      assert.ok(b.min[0] >= -0.94 && b.max[0] <= 0.94, `focus h-crop ${s.t}`);
      assert.ok(b.min[1] >= -0.59 && b.max[1] <= 0.80, `focus v-crop ${s.t}`);
    }
    // settled frames only: transfers are allowed to sweep, settled shots must not orbit
    if (s.settled) (bearings[s.focusKind] ??= []).push(Math.atan2(p.x - s.focus[0], p.z - s.focus[2]));
  }
  assert.ok(settled > 900, `settled frames ${settled}`);
  assert.ok(maxAngle < 3.0, `orientation step ${maxAngle}`);
  assert.ok(maxStep < 2.0, `position step ${maxStep}`);
  assert.ok(minClearance > 0.7);
  for (const [kind, values] of Object.entries(bearings)) {
    const range = (Math.max(...values) - Math.min(...values)) * 180 / Math.PI;
    assert.ok(range <= 90, `${kind} settled bearing range ${range.toFixed(1)}° (no circling)`);
  }
});

test('named picture points are where the leaders expect them', () => {
  assert.ok(POINTS.outlet[0] < 7.6 && POINTS.outlet[0] > 6.8);
  assert.ok(POINTS.hole[2] > 6.1 && POINTS.hole[1] < 5.6, 'hole sits low on the south wall');
  assert.ok(POINTS.venturi[0] > 13 && POINTS.venturi[0] < 14.3);
  assert.ok(POINTS.valve[0] > 20.5);
  assert.equal(SOLIDS.length >= 24, true);
  assert.equal(heightAt(0, 0), 0);
  assert.ok(heightAt(200, 200) !== undefined);
});

test('render gate is locked until the user authorizes a render', () => {
  const policy = JSON.parse(readFileSync(file('render-policy.json'), 'utf8'));
  assert.equal(policy.mode, 'preview-only');
});
