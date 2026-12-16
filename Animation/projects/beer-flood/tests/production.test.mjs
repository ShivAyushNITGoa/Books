import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const narration = JSON.parse(fs.readFileSync(path.join(root, 'narration.json'), 'utf8'));
const script = fs.readFileSync(path.join(root, 'script.txt'), 'utf8');
const policy = JSON.parse(fs.readFileSync(path.join(root, 'render-policy.json'), 'utf8'));
const timing = await import(path.join(root, 'direction/timing.js'));
const choreo = await import(path.join(root, 'direction/choreography.js'));
const shots = await import(path.join(root, 'direction/shots.js'));

const { DURATION, FRAMES, FPS, VO_SECONDS, TAIL, SCENE_STARTS, SCENE_NAMES, WIPES, CHAPTERS } = timing;
const { stateAt, auditCamera, CAM, PROBES } = choreo;

test('timing contract: frames, VO + tail, scenes, wipes', () => {
  assert.equal(FPS, 30);
  assert.ok(Math.abs(VO_SECONDS + TAIL - DURATION) < 0.02, 'VO + tail = duration');
  assert.ok(Math.abs(FRAMES - DURATION * FPS) <= 1, 'frames @30');
  assert.equal(SCENE_STARTS.length, SCENE_NAMES.length, 'scene names match starts');
  assert.ok(SCENE_STARTS.length >= 40, `fast-paced scene count (${SCENE_STARTS.length})`);
  let prev = -1;
  for (const s of SCENE_STARTS) {
    assert.ok(s > prev, 'scene starts monotonic');
    assert.ok(s < DURATION, 'scene inside delivery');
    prev = s;
  }
  assert.ok(prev > DURATION - 7, 'last scene near the end');
  // wipes sit on scene boundaries and are sorted
  let pw = -1;
  for (const w of WIPES) {
    assert.ok(SCENE_STARTS.includes(w), `wipe on scene boundary: ${w}`);
    assert.ok(w > pw, 'wipes sorted');
    pw = w;
  }
  assert.ok(WIPES.length >= 3, 'some wipes');
  // chapters monotonic
  let pc = -1;
  for (const c of CHAPTERS) {
    assert.ok(c.t > pc, 'chapters monotonic');
    assert.ok(c.t < DURATION, 'chapter inside delivery');
    pc = c.t;
  }
  assert.ok(TAIL >= 3 && DURATION > VO_SECONDS, 'end-card tail after VO');
});

test('stateAt: stable, in-range, scene/chapter monotonic over a sweep', () => {
  let lastScene = -1, lastChapter = -1;
  for (let t = 0; t <= DURATION; t += 0.5) {
    const a = stateAt(t);
    const b = stateAt(t);
    assert.deepEqual(a, b, 'stateAt is pure');
    assert.ok(a.scene >= 0 && a.scene < SCENE_STARTS.length, 'scene range');
    assert.ok(a.u >= 0 && a.u <= 1 + 1e-9, `u in range at ${t}`);
    assert.ok(Number.isFinite(a.cam.pos[0]) && Number.isFinite(a.cam.target[1]), 'cam finite');
    assert.ok(Math.abs(a.cam.roll) <= 3, 'roll bounded');
    assert.ok(a.scene >= lastScene, 'scene monotonic');
    const chapIdx = CHAPTERS.findIndex((c) => c.name === a.chapter);
    assert.ok(chapIdx >= lastChapter, 'chapter monotonic');
    lastScene = a.scene;
    lastChapter = chapIdx;
  }
});

test('camera frames ALL content — nothing cropped at any time', () => {
  // user direction (pass 3): keep the camera far enough that nothing is cut off
  for (let t = 0; t < DURATION; t += 0.2) {
    const a = auditCamera(t);
    assert.ok(a.ok, `crop at t=${t.toFixed(2)} scene=${a.scene} inside=${a.inside}/${a.probes} missing=${a.missing}`);
  }
  assert.ok(PROBES.length >= 60, `content probes cover the build (${PROBES.length})`);
  assert.ok(Math.abs(CAM.aspect - 1440 / 2560) < 1e-9, 'portrait aspect');
});

test('narration: VO sha/speed, captions 2-3 words, word-aligned to script', () => {
  const buf = fs.readFileSync(path.join(root, 'delivery/voiceover.wav'));
  const sha = createHash('sha256').update(buf).digest('hex');
  assert.equal(narration.voiceover.sha256, sha, 'sha matches narration');
  assert.ok(Math.abs(narration.voiceover.speed - 1.1) < 1e-9, 'VO sped 1.1x');
  assert.ok(Math.abs(narration.duration - VO_SECONDS) < 0.02, 'VO length matches timing');
  assert.equal(narration.fps, FPS);

  const caps = narration.captions;
  assert.ok(caps.length >= 90, `captions (${caps.length})`);
  let prevEnd = 0;
  for (const c of caps) {
    assert.ok(c.start >= prevEnd - 1e-6, `overlap at ${c.start}`);
    assert.ok(c.end <= narration.duration + 1e-6, 'inside VO');
    // acoustic timing (pocketsphinx): fast 2-word cues are real speech
    assert.ok(c.end - c.start >= 0.15, `too short: ${c.text}`);
    assert.ok(c.words.length >= 2 && c.words.length <= 3, `caption must be 2-3 words: ${c.text}`);
    for (const w of c.words) {
      assert.ok(w.w && w.w !== 'undefined', `bad word in ${c.text}`);
      assert.ok(w.start >= c.start - 1e-6 && w.end <= c.end + 1e-6, `word outside cue: ${w.w}`);
      // word overlaps a VAD segment (forced-align edges may straddle the
      // energy-VAD boundary by a few tens of ms — the word is in speech)
      assert.ok(narration.segments.some(([a, b]) => w.start < b && w.end > a),
        `word outside speech: ${w.w} @${w.start}-${w.end}`);
    }
    prevEnd = c.end;
  }
  // exact word sequence vs script
  const scriptWords = script.split(/\s+/).filter(Boolean);
  const cueWords = caps.flatMap((c) => c.words.map((w) => w.w));
  assert.equal(cueWords.length, scriptWords.length, 'every script word captioned');
  for (let i = 0; i < scriptWords.length; i++) {
    assert.equal(cueWords[i], scriptWords[i], `word ${i} mismatch`);
  }
  assert.ok(narration.frames === Math.round(narration.duration * FPS), 'frames @30');
});

test('pops: inside delivery, short comic text, sane positions', () => {
  assert.ok(shots.POPS.length >= 10, 'enough comic beats');
  for (const p of shots.POPS) {
    assert.ok(p.t > 0 && p.t < DURATION - 1, `pop time ${p.t} ${p.text}`);
    assert.ok(typeof p.text === 'string' && p.text.length <= 24, `pop text short: ${p.text}`);
    assert.ok(['top', 'upper'].includes(p.pos), 'pop position');
    assert.ok(['gold', 'red', 'cream'].includes(p.color), 'pop color');
  }
  // popAt returns inside its window only
  assert.equal(shots.popAt(shots.POPS[0].t + 0.5).text, shots.POPS[0].text);
  assert.equal(shots.popAt(shots.POPS[0].t + 2.5), null);
});

test('render policy: approved — user explicitly ordered the 2K render', () => {
  // user 2026-11-25: "render the video at 2K and continuously monitor until it finishes"
  assert.equal(policy.mode, 'approved');
  assert.equal(policy.render, 'allowed');
  assert.ok(policy.reason.includes('render the video at 2K'), 'reason cites the render order');
  assert.equal(policy.fps, FPS);
  // the exporter exists and refuses to run unless the policy stays approved
  assert.ok(fs.existsSync(path.join(root, 'tools/render2k.mjs')));
});
