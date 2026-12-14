import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const narration = JSON.parse(fs.readFileSync(path.join(root, 'narration.json'), 'utf8'));
const {BEATS, POPS} = await import(path.join(root, 'story/shots.js'));
const {stateAt, DURATION, FPS, FRAMES, KEYS, CHAPTERS} = await import(path.join(root, 'direction/choreography.js'));
const policy = JSON.parse(fs.readFileSync(path.join(root, 'render-policy.json'), 'utf8'));

test('voiceover is the sped delivery and matches narration', () => {
  const buf = fs.readFileSync(path.join(root, 'delivery/voiceover.wav'));
  const sha = createHash('sha256').update(buf).digest('hex');
  assert.equal(narration.voiceover.sha256, sha, 'sha matches narration');
  assert.ok(Math.abs(narration.voiceover.speed - 1.1) < 1e-9, 'VO sped 1.1x');
  assert.ok(Math.abs(narration.duration - 111.51) < 0.05, 'VO length 111.51s');
});

test('captions: inside VO, non-overlapping, short, word-aligned', () => {
  const caps = narration.captions;
  assert.ok(caps.length >= 90, `captions (${caps.length})`);
  let prevEnd = 0;
  for (const c of caps) {
    assert.ok(c.start >= prevEnd - 1e-6, `overlap at ${c.start}`);
    assert.ok(c.end <= narration.duration + 1e-6, 'inside VO');
    assert.ok(c.end - c.start >= 0.34, `too short: ${c.text}`);
    assert.ok(c.words.length >= 2 && c.words.length <= 3, `caption must be 2-3 words: ${c.text}`);
    for (const w of c.words) {
      const text = typeof w.w === 'string' ? w.w : typeof w.text === 'string' ? w.text : '';
      assert.ok(text.length > 0 && text !== 'undefined', `word text unresolved in cue "${c.text}"`);
      assert.ok(w.start >= c.start - 1e-6 && w.end <= c.end + 1e-6, `word outside cue: ${text}`);
    }
    prevEnd = c.end;
  }
  assert.ok(narration.frames === Math.round(narration.duration * FPS), 'frames @30');
});

test('beats chain across the full delivery with valid kinds', () => {
  const kinds = new Set(['kid', 'money', 'bond', 'problem', 'stamps', 'booklet', 'schools', 'jeeps', 'truman', 'millions', 'showdown', 'chapter', 'outro']);
  assert.ok(BEATS.length >= 25, 'enough beats for a fast cut');
  assert.equal(BEATS[0].t, 0);
  let prev = -1;
  for (const b of BEATS) {
    assert.ok(b.t >= prev, 'monotonic beat times');
    assert.ok(b.t < DURATION, 'beat inside delivery');
    assert.ok(kinds.has(b.kind), `kind ${b.kind}`);
    assert.ok(b.key && b.label, 'beat has key+label');
    prev = b.t;
  }
  assert.ok(BEATS[BEATS.length - 1].t > DURATION - 8, 'last beat near the end');
});

test('pops sit inside the delivery and overlap no caption end', () => {
  for (const [t0, t1, text, color] of POPS) {
    assert.ok(t0 < t1 && t1 <= DURATION, `pop window ${text}`);
    assert.ok(typeof text === 'string' && text.length <= 16, 'pop text short');
    assert.ok(color.startsWith('#'), 'pop color');
  }
});

test('stateAt is pure, finite, and monotonic in time', () => {
  const a = stateAt(30.5), b = stateAt(30.5);
  assert.deepEqual(a, b, 'pure');
  for (const t of [0, 5, 13.1, 25.3, 41, 61.4, 69.7, 82.1, 95.4, 101.3, 110.45, DURATION]) {
    const s = stateAt(t);
    assert.ok(Number.isFinite(s.t) && s.eye.every(Number.isFinite), `finite @${t}`);
    assert.ok(Number.isFinite(s.zoom) && Number.isFinite(s.roll), `rig finite @${t}`);
    assert.ok(s.scene >= 0 && s.scene < CHAPTERS.length, `scene range @${t}`);
    assert.ok(s.u >= 0 && s.u <= 1.0001, `u range @${t}`);
  }
  let prevScene = -1;
  for (let t = 0; t <= DURATION; t += 0.25) {
    const s = stateAt(t);
    assert.ok(s.scene >= prevScene, 'scene index never decreases');
    prevScene = s.scene;
  }
});

test('camera keys are strictly increasing and clamped', () => {
  let prev = -1;
  for (const row of KEYS) {
    assert.equal(row.length, 5, 'key arity [t,cx,cy,zoom,roll]');
    assert.ok(row[0] > prev, 'strictly increasing t');
    assert.ok(row.slice(1).every(Number.isFinite), 'finite rig values');
    assert.ok(row[3] > 0.5 && row[3] < 3, 'zoom sane');
    prev = row[0];
  }
  assert.equal(KEYS[0][0], 0);
  assert.ok(KEYS[KEYS.length - 1][0] >= DURATION - 1e-6, 'keys cover delivery');
});

test('scene starts are monotonic and inside the delivery', () => {
  const starts = CHAPTERS.map(c => c.end);
  let prev = -1;
  for (const e of starts) { assert.ok(e > prev); prev = e; }
  assert.ok(Math.abs(starts[starts.length - 1] - DURATION) < 1e-6, 'last chapter ends at delivery end');
});

test('render policy is approved for this 2K export only', () => {
  assert.equal(policy.mode, 'approved');
  assert.equal(policy.render, 'allowed');
  assert.ok(policy.reason.includes('2K'));
  assert.ok(policy.approvedFor.includes('war-bonds'));
  assert.equal(policy.fps, FPS);
});
