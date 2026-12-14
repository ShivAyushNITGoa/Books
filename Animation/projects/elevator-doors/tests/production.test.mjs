// node --test projects/elevator-doors/tests/production.test.mjs   (pure: no browser)
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import * as T from '../../../engine/vendor/three.module.js';
import {stateAt, DURATION, FPS, CHAPTERS, SHOTS, WINDOWS} from '../direction/choreography.js';
import {setCamera, auditCamera, FOV} from '../direction/camera.js';
import {SOLIDS} from '../world/layout.js';
import {doorOpen} from '../story/doors.js';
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

test('voice-28 (narration clock) drives the film: six takes, 24 fps, ~3:22 authored / ~2:53 delivered', () => {
  assert.ok(Math.abs(DURATION - 201.875) < 1e-3);
  assert.equal(FPS, 24);
  assert.equal(narration.frames, Math.round(DURATION * FPS));
  assert.deepEqual(CHAPTERS.map(c => c.name ?? c.id), ['hook', 'sensor', 'curtain', 'backup', 'twist', 'payoff']);
  for (const c of narration.chapters) assert.ok(existsSync(file(c.source)), c.source);
  assert.match(narration.voice, /voice-28/);
  const film = readFileSync(file('film.js'), 'utf8');
  assert.match(film, /audio\.playbackRate = SPEED;/);
  assert.match(film, /render\(audio\.currentTime\)/);
});

test('captions: 2-3 words, readable, ordered, word-timed, no background; on-screen text as requested', () => {
  let end = 0;
  for (const c of narration.captions) {
    const n = c.text.split(/\s+/).length;
    assert.ok(n >= 1 && n <= 3, `"${c.text}" has ${n} words`);
    assert.ok(c.end - c.start >= .3, `"${c.text}" flashes`);
    assert.equal(c.words.length, n);
    assert.ok(c.start >= end - 1e-3 && c.end > c.start && c.end <= DURATION);
    end = c.end;
  }
  assert.ok(narration.captions.filter(c => c.text.split(/\s+/).length >= 2).length / narration.captions.length > .85);
  const overlay = readFileSync(file('ui/overlay.js'), 'utf8');
  assert.match(overlay, /let size = 82;/);
  assert.doesNotMatch(overlay, /caption band/);
  for (const text of ["'WHY DON\\'T ELEVATOR DOORS'", "'CLOSE ON YOU?'", "'THE SECRET:'", "'SAFETY SENSORS!'", "'STAY CURIOUS'", "'WITH MR. SYN!'"]) assert.ok(overlay.includes(text), text);
});

test('shots follow the narration: one shot per beat, in order, spot-checked on the spoken words', () => {
  assert.ok(SHOTS.length >= 36);
  SHOTS.forEach((s, i) => {
    assert.ok(s.label.length > 3 && s.kind && s.keys.length >= 1);
    for (let k = 1; k < s.keys.length; k++) assert.ok(s.keys[k][0] > s.keys[k - 1][0], `${s.id} keys ordered`);
    if (i) assert.ok(s.keys[0][0] > SHOTS[i - 1].keys.at(-1)[0], `${s.id} after ${SHOTS[i - 1].id}`);
  });
  for (const [t, id] of [[1, 'lobby'], [4.5, 'hand'], [11, 'eyes'], [16, 'guard'], [27.8, 'hug'], [34, 'sensor'], [40, 'beams'], [49.5, 'walk'],
    [54, 'wait'], [58, 'confetti'], [62.6, 'robots'], [71, 'curtain'], [73.8, 'ball'], [76.4, 'scan'], [83.2, 'bags'], [91, 'ghost'],
    [98, 'slip'], [109, 'operator'], [122, 'plans'], [126.5, 'keys'], [133, 'wave'], [137.5, 'notToday'], [146, 'edge'], [153, 'never'],
    [158.8, 'button'], [165, 'recap'], [183, 'dummy'], [194, 'friends'], [200, 'logo']]) assert.equal(stateAt(t).shot, id, `shot at ${t}s`);
  assert.throws(() => stateAt(NaN));
});

test('all camera poses: clear of solids, focus framed when settled, swing <= 4.5 deg/frame', () => {
  const a = auditCamera(9 / 16);
  assert.equal(a.frames, narration.frames);
  assert.deepEqual(a.issues, []);
  assert.deepEqual(a.framing, []);
  assert.ok(a.maximumOrientationStep <= 4.5, `swing ${a.maximumOrientationStep}`);
  assert.ok(a.minimumClearance > .5);
  assert.ok(SOLIDS.length >= 6);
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

test('door tracks act out the gags on the spoken words', () => {
  const o = doorOpen;
  assert.ok(o('A', TIMES.freeze + .3) < .35 && o('A', TIMES.boom + 1) > .95, 'hand: doors hang on the hand, BOOM reopens');
  assert.ok(o('A', TIMES.closeNormal + .42) < .02, 'nothing blocking: A closes normally');
  assert.ok(o('A', TIMES.interrupt + .5) > .7 && o('A', TIMES.reopen + 1.2) > .99, 'body breaks the beams: stop and reopen');
  assert.ok(o('C', TIMES.resistance) < .1 && o('C', TIMES.reopenC + 1.2) > .99, 'umbrella: C pinches, controller reopens');
  assert.ok(o('D', TIMES.waved + 3.6) < .05, 'vintage car D ignores the wave');
  assert.ok(o('D', TIMES.careLess + 1) > .25, 'D cracks open for NOT TODAY, HUMAN!');
  assert.ok(o('D', TIMES.edges + .5) > .15 && o('D', TIMES.edges + .5) < .25, 'mechanical edge stops on the cone');
  assert.ok(o('D', TIMES.buttonPress + 1.2) > .99, 'door-open button reopens D');
  assert.ok(o('A', 183.5) > .6 && o('A', 183.5) < .65, 'test dummy: A stops short');
  assert.ok(TIMES.bagsDet > TIMES.bags && TIMES.bagsDet < TIMES.bags + 2.5);
});

test('SFX are picture-locked, follow narration and visuals, and sit >= 16 dB under the voice', () => {
  const sfx = JSON.parse(readFileSync(file('audio/sfx.json'), 'utf8'));
  assert.ok(existsSync(file('delivery/mix.flac')) && existsSync(file('audio/sfx.flac')));
  const kinds = sfx.events.map(e => e.kind).join('|');
  for (const need of [/DRAMATIC PAUSE/, /BOOM/, /megaphone/, /beam break/, /party popper/, /DETECTED/, /airport-scanner/, /pinch the umbrella/,
    /STOP warning/, /keys jingle/, /NOT TODAY/, /rubber safety edge/, /door-open button/, /NOT CERTIFIED/, /brand chime/, /close thud/, /footsteps/]) assert.match(kinds, need);
  assert.match(sfx.beds.map(b => b.bed).join('|'), /motor whir.*leaf speed/);
  assert.ok(sfx.effectsUnderSpeechDb < -25, `bus ${sfx.effectsUnderSpeechDb}`);
  assert.ok(sfx.minimumMarginUnderVoiceDb >= 16, `min margin ${sfx.minimumMarginUnderVoiceDb}`);
  for (const e of sfx.events) {
    if (e.levelReSpeechDb !== undefined) assert.ok(e.levelReSpeechDb <= -18.9, `${e.kind} too loud`);
    if (e.marginUnderVoiceDb != null) assert.ok(e.marginUnderVoiceDb >= 16, `${e.kind} masks the voice`);
  }
  const cues = JSON.parse(readFileSync(file('audio/sfx-cues.json'), 'utf8'));
  for (const [k, v] of Object.entries(TIMES)) assert.equal(cues[k], v, `cue ${k} matches the picture`);
  for (const id of 'ABCD') assert.ok(Math.abs(cues.doors[id].speed[Math.round(TIMES.closeD * 100)] - (doorOpen(id, TIMES.closeD) - doorOpen(id, TIMES.closeD - .01)) * 100) < 1e-2);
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
  assert.match(finish, /atempo=\{SPEED\}/);
});

test('1.17x delivery speed is wired through player, camera audit, renderer and finalizer', async () => {
  const {SPEED, toVideoTime, videoFrames} = await import('../speed.js');
  assert.equal(SPEED, 1.17);
  assert.ok(Math.abs(toVideoTime(DURATION) - 172.543) < 1e-2);
  assert.equal(videoFrames(narration.frames), 4141);
  const film = readFileSync(file('film.js'), 'utf8'), render = readFileSync(file('tools/render.mjs'), 'utf8'), finish = readFileSync(file('tools/finish.py'), 'utf8');
  assert.match(film, /preservesPitch = true/);
  assert.match(film, /time \/ SPEED/);
  assert.match(film, /auditCamera\(WIDTH \/ HEIGHT, SPEED\)/);
  assert.match(render, /f\*SPEED\/fps/);
  assert.match(render, /fps\/SPEED/);
  assert.match(finish, /n\['frames'\] \/ SPEED/);
  const a = auditCamera(9 / 16, SPEED);   // delivered frames still swing <= 4.5 deg/frame
  assert.equal(a.frames, 4141);
  assert.ok(a.pass, `swing ${a.maximumOrientationStep}`);
});

test("the payoff uses the user's channel logo (assets/mr-syn-logo.png), loaded before the first frame", () => {
  assert.ok(existsSync(file('assets/mr-syn-logo.png')));
  assert.match(readFileSync(file('world/textures.js'), 'utf8'), /imageTex\('channel-logo', '\.\.\/assets\/mr-syn-logo\.png'\)/);
  assert.match(readFileSync(file('film.js'), 'utf8'), /await texturesReady\(\);/);
  assert.match(readFileSync(file('world.js'), 'utf8'), /map: TX\.channelLogo\(\)/);
});

test('player fits short preview panes: frame + controls inside the viewport, visible loading/error status', () => {
  const html = readFileSync(file('index.html'), 'utf8'), film = readFileSync(file('film.js'), 'utf8');
  assert.match(html, /main \{ width: min\(100%, 430px, calc\(\(100vh - 128px\) \* 9 \/ 16\)\)/);
  assert.match(html, /<div id="status" role="status">Loading film…<\/div>/);
  assert.match(html, /@media \(max-height: 820px\) \{ small \{ display: none; \} \}\n  <\/style>/);
  assert.match(film, /querySelector\('#status'\)\.hidden = true/);
  assert.match(readFileSync(file('world/textures.js'), 'utf8'), /Promise\.race\(\[Promise\.all\(pending\), new Promise\(r => setTimeout\(r, 15000\)\)\]\)/);
});

test('detail pass: explainer callouts, blinks inside the eye windows, pose blending, extra sound design', async () => {
  const {CALLOUTS} = await import('../story/callouts.js');
  const {BLINKS, BLINK_LEN} = await import('../story/blinks.js');
  const texts = CALLOUTS.map(c => c[0]);
  for (const k of ['EMITTERS', 'RECEIVERS', '30 INFRARED BEAMS', 'DOOR SENSOR', 'MECHANICAL SAFETY EDGE']) assert.ok(texts.includes(k), k);
  for (const [text, a, b] of CALLOUTS) assert.ok(b - a >= 1.8, `${text} stays up long enough to read`);
  // blinks only while that face is up (A: eyes / wait / dummy, B: bags, D: not today)
  const faces = {A: [[TIMES.eyes, 12.6], [TIMES.wait, 56.0], [181.8, 185.2]], B: [[TIMES.bagsDet - .4, 85.2]], D: [[TIMES.careLess, 139.7]]};
  for (const [id, list] of Object.entries(BLINKS)) for (const b of list) assert.ok(faces[id].some(([x, y]) => b > x && b + BLINK_LEN < y), `${id} blink at ${b}`);
  // stateless pose blending is wired through the cast
  const people = readFileSync(file('world/people.js'), 'utf8'), rig = readFileSync(file('world/characters.js'), 'utf8');
  assert.match(people, /blendSamples/); assert.match(rig, /opt\.blendSamples/);
  // sound design covers the new picture details and keeps every sound >= 16 dB under the voice
  const sfx = JSON.parse(readFileSync(file('audio/sfx.json'), 'utf8'));
  const kinds = sfx.events.map(e => e.kind).join('|');
  for (const k of ['callout labels draw on', 'cartoon elevator eyes blink', 'camera transfer whooshes', 'sensor pings', 'ENGINEERING! stamp', 'test dummy shrinks away', 'tiny guard slides back'])
    assert.ok(kinds.includes(k), k);
  assert.ok(sfx.beds.some(b => /murmur/.test(b.bed)) && sfx.beds.some(b => /clock/.test(b.bed)));
  assert.ok(sfx.events.reduce((s, e) => s + (e.count || 1), 0) >= 350, 'placed sounds');
  assert.ok(sfx.minimumMarginUnderVoiceDb >= 16, 'margin ' + sfx.minimumMarginUnderVoiceDb);
});
