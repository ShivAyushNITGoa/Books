// node --test projects/honeycomb-hexagons/tests/production.test.mjs   (pure: no browser)
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import * as T from '../../../engine/vendor/three.module.js';
import {stateAt, DURATION, FPS, CHAPTERS, SHOTS, WINDOWS} from '../direction/choreography.js';
import {setCamera, auditCamera, FOV} from '../direction/camera.js';
import {heightAt, SOLIDS, latticeCells, isPantry} from '../world/layout.js';
import {TIMES} from '../story/beats.js';
const file = name => new URL('../' + name, import.meta.url);
const narration = JSON.parse(readFileSync(file('narration.json'), 'utf8'));
const normalize = s => s.replace(/\s+/g, ' ').trim();

test('every supplied script word survives into narration and captions, in order', () => {
  const body = readFileSync(file('script.txt'), 'utf8').split('\n').slice(1).join('\n');
  assert.equal(normalize(narration.chapters.map(c => c.text).join(' ')), normalize(body));
  // The script spells the brand phonetically ("Mister Syn") for the voice; captions show the brand mark "Mr. Syn".
  assert.equal(normalize(narration.captions.map(c => c.text).join(' ')), normalize(body).replace('Mister Syn', 'Mr. Syn'));
});

test('voice-28 at original speed is the clock: six takes, 24 fps, ~87 s', () => {
  assert.ok(Math.abs(DURATION - 87.2917) < 1e-3);
  assert.equal(FPS, 24);
  assert.equal(narration.frames, Math.round(DURATION * FPS));
  assert.equal(CHAPTERS.length, 6);
  assert.deepEqual(CHAPTERS.map(c => c.name ?? c.id), ['hook', 'mystery', 'reveal', 'twist', 'payoff', 'ending']);
  for (const c of narration.chapters) assert.ok(existsSync(file(c.source)), c.source);
  assert.match(narration.voice, /voice-28/);
  const film = readFileSync(file('film.js'), 'utf8');
  assert.match(film, /audio\.playbackRate = 1;/);
  assert.match(film, /render\(audio\.currentTime\)/);
});

test('captions: 2-3 words, readable, ordered, word-timed, no background', () => {
  let end = 0;
  for (const c of narration.captions) {
    const n = c.text.split(/\s+/).length;
    assert.ok(n >= 1 && n <= 3, `"${c.text}" has ${n} words`);
    assert.ok(c.end - c.start >= .3, `"${c.text}" flashes`);
    assert.equal(c.words.length, n);
    assert.ok(c.start >= end - 1e-3 && c.end > c.start && c.end <= DURATION);
    for (const w of c.words) assert.ok(w.start >= c.start - 1e-6 && w.start < c.end && w.end > w.start);
    end = c.end;
  }
  assert.ok(narration.captions.filter(c => c.text.split(/\s+/).length >= 2).length / narration.captions.length > .9);
  const overlay = readFileSync(file('ui/overlay.js'), 'utf8');
  assert.match(overlay, /let size = 82;/);
  assert.match(overlay, /on \? '#ffd97a'/);
  assert.doesNotMatch(overlay, /fillRect\([^)]*\)\s*;\s*\/\/\s*caption band/);
  assert.match(overlay, /Why Are Honeycombs Hexagons\?/);
});

test('shots follow the narration: one shot per beat, in order, spot-checked on the spoken words', () => {
  assert.equal(SHOTS.length, 23);
  SHOTS.forEach((s, i) => {
    assert.ok(s.label.length > 3 && s.kind && s.keys.length >= 1);
    for (let k = 1; k < s.keys.length; k++) assert.ok(s.keys[k][0] > s.keys[k - 1][0], `${s.id} keys ordered`);
    if (i) assert.ok(s.keys[0][0] > SHOTS[i - 1].keys.at(-1)[0], `${s.id} after ${SHOTS[i - 1].id}`);
  });
  for (const [t, id] of [[1, 'meadow'], [3.5, 'comb'], [6.5, 'architect'], [9.5, 'cap'], [16.5, 'trials'], [20, 'calc'],
    [23, 'board'], [26, 'puzzle'], [30, 'meter'], [33.5, 'wax'], [38, 'pantry'], [41.5, 'wait'], [46, 'ruler'], [52, 'build'],
    [55.8, 'build'], [59, 'nature'], [63.3, 'pose'], [65.5, 'rooms'], [68.2, 'efficient'], [71, 'team'], [73.8, 'loan'],
    [77.5, 'smart'], [84, 'logo']]) assert.equal(stateAt(t).shot, id, `shot at ${t}s`);
  assert.throws(() => stateAt(NaN));
});

test('all 2095 camera poses: clear of solids and ground, focus framed when settled, swing <= 4.5 deg/frame', () => {
  const a = auditCamera(9 / 16);
  assert.equal(a.frames, 2095);
  assert.deepEqual(a.issues, []);
  assert.deepEqual(a.framing, []);
  assert.ok(a.maximumOrientationStep <= 4.5, `swing ${a.maximumOrientationStep}`);
  assert.ok(a.minimumClearance > .5);
  assert.ok(SOLIDS.length >= 3);
});

test('camera never rolls and settles on every beat (establish -> enter -> reveal, transfer -> settle)', () => {
  const c = new T.PerspectiveCamera(FOV, 9 / 16, .05, 20000);
  let settled = 0;
  for (let f = 0; f < narration.frames; f++) {
    const s = stateAt(f / FPS); setCamera(c, s);
    assert.ok(Math.abs(new T.Vector3(1, 0, 0).applyQuaternion(c.quaternion).y) < 1e-4, `roll at ${s.t}`);
    if (s.settled) settled++;
  }
  assert.ok(settled > narration.frames * .5, `settled frames ${settled}`);
  assert.equal(WINDOWS.length, SHOTS.length);
});

test('golden hour arrives for the ending only', () => {
  assert.ok(stateAt(30).env.golden < .01);
  assert.ok(stateAt(70).env.golden < .01);
  assert.ok(stateAt(80).env.golden > .95);
});

test('one continuous comb lattice: pantry cells are a real subset and the puzzle beat sits in the reveal', () => {
  const cells = latticeCells();
  assert.ok(cells.length > 300);
  const pantry = cells.filter(isPantry);
  assert.ok(pantry.length > 10 && pantry.length < cells.length);
  assert.ok(TIMES.capLand > 9 && TIMES.capLand < 9.6, 'cap lands on "school"');
  assert.ok(TIMES.hexSettle > 54 && TIMES.hexSettle < 56.4, 'wax settles on "help shape ... hexagonal pattern"');
  assert.ok(TIMES.puzzle > 24 && TIMES.puzzle < 26.5);
});

test('SFX are picture-locked, cover the brief and sit >= 16 dB under the voice', () => {
  const sfx = JSON.parse(readFileSync(file('audio/sfx.json'), 'utf8'));
  assert.ok(existsSync(file('delivery/mix.flac')) && existsSync(file('audio/sfx.flac')));
  const kinds = sfx.events.map(e => e.kind).join('|');
  for (const need of [/cartoon POP/, /hexagons click/, /puzzle pieces snap/, /dramatic reveal/, /brand chime/]) assert.match(kinds, need);
  assert.match(sfx.beds.map(b => b.bed).join('|'), /buzz/);
  assert.ok(sfx.effectsUnderSpeechDb < -25, `bus ${sfx.effectsUnderSpeechDb}`);
  for (const e of sfx.events) {
    if (e.levelReSpeechDb !== undefined) assert.ok(e.levelReSpeechDb <= -18.9, `${e.kind} too loud`);
    if (e.marginUnderVoiceDb != null) assert.ok(e.marginUnderVoiceDb >= 16, `${e.kind} masks the voice`);
  }
  const cues = JSON.parse(readFileSync(file('audio/sfx-cues.json'), 'utf8'));
  for (const [k, v] of Object.entries(TIMES)) assert.equal(cues[k], v, `cue ${k} matches the picture`);
  assert.ok(Math.abs(cues.logoMorph - (TIMES.backdrop - .15)) < 1e-9, 'logo morph cue = stations.js MORPH');
  assert.match(readFileSync(file('world/stations.js'), 'utf8'), /const MORPH = TIMES\.backdrop - \.15;/);
  assert.equal(sfx.voiceoverSha256.length, 64);
  assert.match(readFileSync(file('index.html'), 'utf8'), /src="delivery\/mix\.flac"/);
});

test('render stays gated until the user authorizes this film; 2K wired through render and finish', () => {
  const policy = JSON.parse(readFileSync(file('render-policy.json'), 'utf8'));
  assert.equal(policy.mode, 'preview-only');
  const render = readFileSync(file('tools/render.mjs'), 'utf8'), finish = readFileSync(file('tools/finish.py'), 'utf8');
  assert.match(render, /policy\.mode!=='authorized-full-2k'/);
  assert.match(render, /Number\(o\.width\|\|1080\)/);
  assert.match(finish, /'2k' if W == 1440/);
  assert.doesNotMatch(finish, /atempo=/);
});

test("the outro uses the user's channel logo (assets/mr-syn-logo.png), loaded before the first frame", () => {
  assert.ok(existsSync(file('assets/mr-syn-logo.png')));
  const png = readFileSync(file('assets/mr-syn-logo.png'));
  assert.equal(png.readUInt32BE(16), 1024); assert.equal(png.readUInt32BE(20), 1024);
  assert.match(readFileSync(file('world/textures.js'), 'utf8'), /imageTex\('channel-logo', '\.\.\/assets\/mr-syn-logo\.png'\)/);
  assert.match(readFileSync(file('film.js'), 'utf8'), /await texturesReady\(\);/);
  assert.match(readFileSync(file('world/stations.js'), 'utf8'), /coin\.name = 'channel-logo'/);
});

test('player fits short preview panes: frame + controls inside the viewport, visible loading/error status', () => {
  const html = readFileSync(file('index.html'), 'utf8'), film = readFileSync(file('film.js'), 'utf8');
  assert.match(html, /main \{ width: min\(100%, 430px, calc\(\(100vh - 128px\) \* 9 \/ 16\)\)/);
  assert.match(html, /<div id="status" role="status">Loading film…<\/div>/);
  assert.match(html, /@media \(max-height: 820px\) \{ small \{ display: none; \} \}\n  <\/style>/);
  assert.match(film, /querySelector\('#status'\)\.hidden = true/);
  assert.match(readFileSync(file('world/textures.js'), 'utf8'), /Promise\.race\(\[Promise\.all\(pending\), new Promise\(r => setTimeout\(r, 15000\)\)\]\)/);
});
