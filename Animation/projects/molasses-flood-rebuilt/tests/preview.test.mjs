import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {
  quantizeFrame,
  formatTimecode,
  sampleReviewTime,
  groupFastRegions,
  countOver,
  buildRenderCommand,
} from '../preview.js';
import {manifest} from '../tools/source-manifest.mjs';
import {DURATION, FPS} from '../direction/camera.js';

const read = (p) => readFile(new URL(p, import.meta.url), 'utf8');

test('quantizeFrame snaps onto the 24 fps grid and clamps to the film', () => {
  assert.equal(quantizeFrame(0), 0);
  assert.equal(quantizeFrame(-5), 0);
  assert.equal(quantizeFrame(9999), DURATION);
  assert.equal(quantizeFrame(1 / FPS), 1 / FPS);
  // 0.02 s rounds down to frame 0, 0.03 s rounds up to frame 1
  assert.equal(quantizeFrame(0.02), 0);
  assert.equal(quantizeFrame(0.03), 1 / FPS);
  // every quantized time is an exact frame boundary
  const q = quantizeFrame(41.67);
  assert.ok(Math.abs(q * FPS - Math.round(q * FPS)) < 1e-9);
});

test('formatTimecode renders SMPTE at 24 fps', () => {
  assert.equal(formatTimecode(0), '00:00:00:00');
  assert.equal(formatTimecode(1), '00:00:01:00');
  assert.equal(formatTimecode(61.5), '00:01:01:12');
  // DURATION = 5344/24 → frame 5344 → ff 16, 222 s → 03:42
  assert.equal(formatTimecode(DURATION), '00:03:42:16');
});

test('sampleReviewTime matches render.mjs --review for all 41 beats', async () => {
  const beats = JSON.parse(await read('../direction/beats.json'));
  assert.equal(beats.length, 41);
  for (const b of beats) {
    // byte-for-byte the formula render.mjs evaluates in page.evaluate
    const renderMjs = Math.min(b.end - 0.06, b.start + Math.min(2, (b.end - b.start) * 0.7));
    assert.equal(sampleReviewTime(b), renderMjs, `drift at ${b.id}`);
    assert.ok(sampleReviewTime(b) >= b.start && sampleReviewTime(b) <= b.end, `${b.id} sample inside beat`);
  }
});

test('groupFastRegions and countOver bucket contiguous hot frames', () => {
  const speeds = [0, 5, 10, 8, 0, 12, 13, 0];
  assert.deepEqual(groupFastRegions(speeds, 1, 9), [
    { from: 2, to: 2, peak: 10, count: 1 },
    { from: 5, to: 6, peak: 13, count: 2 },
  ]);
  assert.equal(countOver(speeds, 9), 3);
  assert.equal(countOver(speeds, 100), 0);
  assert.deepEqual(groupFastRegions(new Float32Array(0), 24, 9), []);
});

test('buildRenderCommand emits the exact shell line for a valid range', () => {
  assert.equal(
    buildRenderCommand({ start: 10, end: 20, width: 720, aa: 'on', captions: 'on', out: 'output/molasses-flood-rebuilt/x.mp4' }),
    'node Animation/projects/molasses-flood-rebuilt/tools/render.mjs --start 10 --end 20 --width 720 --aa on --captions on --out output/molasses-flood-rebuilt/x.mp4',
  );
  // full-film end (222.667 from toFixed(3)) must not push --end past narration.duration
  const full = buildRenderCommand({ start: 0, end: Number(DURATION.toFixed(3)), out: 'output/molasses-flood-rebuilt/x.mp4' });
  assert.ok(!full.includes('--end'), 'full-film command omits --end (render.mjs defaults to duration)');
  assert.ok(!full.includes('--start'), 'start 0 omits --start');
  // start-only range keeps --start and omits --end
  const tail = buildRenderCommand({ start: 10, end: DURATION, out: 'output/molasses-flood-rebuilt/x.mp4' });
  assert.ok(tail.includes('--start 10') && !tail.includes('--end'));
});

test('buildRenderCommand rejects invalid options like render.mjs', () => {
  assert.throws(() => buildRenderCommand({ width: 100 }), /divisible by 18/);
  assert.throws(() => buildRenderCommand({ width: 108 }), /divisible by 18/); // 108 < 180 anyway
  assert.throws(() => buildRenderCommand({ start: 10, end: 10 }), /greater than start/);
  assert.throws(() => buildRenderCommand({ start: 0, end: 300 }), /exceeds film duration/);
  assert.throws(() => buildRenderCommand({ out: 'C:/tmp/x.mp4' }), /under output\//);
  assert.throws(() => buildRenderCommand({ out: 'output/../escape.mp4' }), /under output\//);
  assert.throws(() => buildRenderCommand({ aa: 'maybe' }), /on\/off/);
  assert.throws(() => buildRenderCommand({ mode: 'bogus' }), /unknown mode/);
});

test('buildRenderCommand still and review modes', () => {
  const still = buildRenderCommand({ mode: 'still', start: 41.67, width: 540 });
  assert.ok(still.includes('--still 41.666666666666664') || still.includes('--still 41.66666666666666'), still);
  assert.ok(still.includes('--width 540') && still.includes('still.png'));
  // still time at the rounded-up full duration clamps instead of rejecting
  assert.ok(buildRenderCommand({ mode: 'still', still: Number(DURATION.toFixed(3)) }).includes('--still'));
  const review = buildRenderCommand({ mode: 'review', out: 'output/molasses-flood-rebuilt/x.mp4' });
  assert.ok(review.includes('--review output/molasses-flood-rebuilt/review'));
  assert.ok(review.includes('--out output/molasses-flood-rebuilt/x.mp4'));
});

test('preview.html wires the unchanged film runtime and the studio', async () => {
  const html = await read('../preview.html');
  // required transport contract shared with index.html
  for (const id of ['film', 'vo', 'play', 'seek', 'cc', 'clock', 'tl', 'beatRows', 'fastRows', 'cmdOut', 'sheet', 'ref', 'refOn', 'chip']) {
    assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  }
  assert.ok(html.includes('../molasses-flood/delivery/voiceover.flac'), 'shared voiceover, no duplicate 19 MB file');
  // film.js must load before preview.js so boot() owns the surface first
  assert.ok(html.indexOf('src="film.js"') < html.indexOf('src="preview.js"'), 'film.js before preview.js');
  assert.equal((html.match(/<script type="module"/g) || []).length, 2, 'exactly two module scripts, no inline engine');
  // the studio must not re-host the renderer
  assert.ok(!html.includes('WebGLRenderer'), 'no second WebGL renderer');
  assert.ok(!html.includes('buildWorld('), 'no second world builder');
});

test('preview.js imports only project-local modules', async () => {
  const src = await read('../preview.js');
  const specifiers = [...src.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1]);
  assert.ok(specifiers.length >= 2, 'expected at least the camera + geography imports');
  for (const spec of specifiers) {
    assert.ok(spec.startsWith('./') || spec.startsWith('../'), `bare import "${spec}" — preview must stay dependency-free`);
  }
  // pure modules only: no three.js anywhere in the preview's import graph
  assert.ok(!src.includes("from 'three'") && !src.includes('three/build'), 'no three.js import');
});

test('source manifest excludes preview tooling from render fingerprints', async () => {
  const hashes = await manifest();
  assert.ok('film.js' in hashes && 'index.html' in hashes, 'runtime inputs still hashed');
  assert.ok('speed.js' in hashes, 'playback rate is a render input');
  assert.ok(!('preview.html' in hashes), 'preview.html must not enter render-source.json');
  assert.ok(!('preview.js' in hashes), 'preview.js must not enter render-source.json');
  assert.ok(!('README.md' in hashes), 'docs are not picture inputs');
  // captions.srt is an output written by finalize.py, not a render input —
  // render.mjs derives cues from narration.json so the sidecar can be
  // re-scaled for the 1.2x delivery without double-scaling on re-render.
  assert.ok(!('delivery/captions.srt' in hashes), 'sidecar is an output, not a source');
  // exactly the 6 named files + .js under the five runtime dirs (20 with this tree, world/enclosures.js added)
  assert.equal(Object.keys(hashes).length, 20, 'fingerprint set unchanged by the studio');
});

test('1.2x delivery speed is wired through player, renderer and finalizer', async () => {
  const { SPEED, toVideoTime, videoFrames } = await import('../speed.js');
  assert.equal(SPEED, 1.2);
  assert.equal(videoFrames(5344), 4453, '222.667s narration → 185.556s video at 24fps');
  assert.ok(Math.abs(toVideoTime(DURATION) - DURATION / 1.2) < 1e-9);
  // film.js plays the shared FLAC faster and shows video-time on the clock
  const film = await read('../film.js');
  assert.match(film, /audio\.playbackRate=SPEED/);
  assert.match(film, /time\/SPEED/);
  // render.mjs samples narration time f*SPEED/fps and shortens the encode
  const render = await read('../tools/render.mjs');
  assert.match(render, /start\+f\*SPEED\/fps/);
  assert.match(render, /fps\/SPEED/);
  // finalize.py muxes the mix with atempo=SPEED and derives the constant
  // from speed.js itself (no second literal to drift)
  const finalize = await read('../tools/finalize.py');
  assert.match(finalize, /export const SPEED=/);
  assert.match(finalize, /atempo=\{SPEED\}/);
});

test('narration.voiceoverSha256 matches the shared FLAC on disk', async () => {
  const narration = JSON.parse(await read('../narration.json'));
  const flac = await readFile(new URL('../../molasses-flood/delivery/voiceover.flac', import.meta.url));
  const digest = createHash('sha256').update(flac).digest('hex');
  assert.equal(digest, narration.voiceoverSha256, 'shared voiceover drifted from the recorded hash');
  assert.equal(narration.frames, 5344);
  assert.equal(narration.fps, FPS);
});
