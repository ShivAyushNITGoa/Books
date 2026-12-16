// node --test projects/sewing-machine/tests/production.test.mjs   (pure: no browser)
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {stateAt, DURATION, FPS, CHAPTERS, SHOTS} from '../direction/choreography.js';
import {auditCamera, FOV} from '../direction/camera.js';
import {TIMES} from '../story/beats.js';
import {WORDS} from '../story/words.js';
import {CALLOUTS, BUBBLES} from '../story/callouts.js';
import {stitches, rate, HERO_STITCH} from '../story/stitch.js';
import * as K from '../world/kinematics.js';
import {FAB, FAB_TOP, HOOK, N, BED_Y} from '../world/layout.js';
import {SPEED} from '../speed.js';
const file = name => new URL('../' + name, import.meta.url);
const read = name => readFileSync(file(name), 'utf8');
const narration = JSON.parse(read('narration.json'));
const normalize = s => s.replace(/\s+/g, ' ').replace(/…/g, '...').trim();
const anchorAt = (p, t) => typeof p === 'function' ? p(stitches(t)) : p;

test('every script word survives into narration and captions, in order', () => {
  const body = read('script.txt').split('\n').slice(1).join('\n');
  // the voice spoke the brand phonetically ("Animation J S X"); captions show the brand mark
  assert.equal(normalize(narration.chapters.map(c => c.text).join(' ')), normalize(body));
  assert.equal(normalize(narration.captions.map(c => c.text).join(' ')).replace(/AnimationJsx/g, 'Animation J S X'), normalize(body));
  assert.match(narration.captions.at(-1).text, /AnimationJsx!/);
});

test('voice-28 drives the film: six takes, 24 fps, ~1:45 narration clock / ~1:35 delivered at 1.1x', () => {
  assert.ok(Math.abs(DURATION - 104.7083) < 1e-3);
  assert.equal(FPS, 24); assert.equal(SPEED, 1.1);
  assert.deepEqual(CHAPTERS.map(c => c.name), ['hook', 'threads', 'needle', 'hookloop', 'feed', 'payoff']);
  for (const c of narration.chapters) assert.ok(existsSync(file(c.source)), c.source);
  assert.match(narration.voice, /voice-28/);
  const film = read('film.js');
  assert.match(film, /audio\.playbackRate = SPEED;/); assert.match(film, /preservesPitch = true/);
  assert.equal(WORDS.length, 279);
});

test('captions: 2-3 words, no background, large type, word-timed', () => {
  let end = 0;
  for (const c of narration.captions) {
    const n = c.text.split(/\s+/).length;
    assert.ok(n >= 1 && n <= 3, `"${c.text}" has ${n} words`);
    assert.equal(c.words.length, n);
    assert.ok(c.start >= end - 1e-3 && c.end > c.start && c.end <= DURATION + .01);
    end = c.end;
  }
  const overlay = read('ui/overlay.js');
  assert.match(overlay, /let size = 82;/); assert.doesNotMatch(overlay, /caption band/);
});

test('beats are locked to spoken words, in story order', () => {
  const order = ['stitch', 'knot', 'needle', 'threads', 'underneath', 'open', 'follow', 'spool', 'guides', 'discs', 'takeup', 'reaching', 'bobbin', 'now', 'motor', 'shaft',
    'linkages', 'rapid', 'pushes', 'rise', 'loop', 'clever', 'rotating', 'catches', 'carries', 'bcase', 'takeup2', 'tight', 'lock2', 'oneStitch', 'straight', 'feedDogs',
    'grip', 'controlled', 'presser', 'holds', 'cycle', 'needleDown', 'caught', 'tightened', 'moved', 'just', 'strong', 'seam', 'rattling', 'dance', 'brand'];
  for (let i = 1; i < order.length; i++) assert.ok(TIMES[order[i]] > TIMES[order[i - 1]], `${order[i]} after ${order[i - 1]}`);
  assert.ok(Math.abs(TIMES.catches - 52.99) < .05 && Math.abs(TIMES.feedDogs - 71.86) < .05 && Math.abs(TIMES.brand - 100.29) < .05);
});

test('shots follow the narration (14-scene plan) and the camera audit passes at 1.1x', () => {
  for (let i = 1; i < SHOTS.length; i++) assert.ok(SHOTS[i].keys[0][0] > SHOTS[i - 1].keys.at(-1)[0], SHOTS[i].id);
  const at = t => stateAt(t).shot;
  for (const [t, id] of [[3, 'needle'], [8.5, 'stroke'], [12, 'xray'], [18.5, 'open'], [22.5, 'spool'], [26.4, 'discs'], [31, 'bobbin'], [36.8, 'motor'], [44, 'pierce'],
    [48.5, 'loop'], [53.2, 'catch'], [57, 'around'], [64, 'lock'], [72, 'dogs'], [81, 'foot'], [85, 'cycle'], [91, 'seam'], [97, 'dance'], [102, 'brand']]) assert.equal(at(t), id, `t=${t}`);
  const a = auditCamera(9 / 16, SPEED);
  assert.ok(a.pass, JSON.stringify({issues: a.issues.slice(0, 3), framing: a.framing.slice(0, 3), max: a.maximumOrientationStep}));
  assert.equal(a.frames, Math.round(DURATION * FPS / SPEED));
});

test('lockstitch mechanics: needle, rotary hook, take-up and feed dogs keep a real timing relationship', () => {
  assert.equal(HOOK.ratio, 2, 'rotary hook turns twice per stitch');
  for (let i = 0; i < 400; i++) {
    const S = 40 + i / 400, p = K.frac(S), tip = K.needle(S).tip;
    const inCloth = tip < FAB_TOP;
    // the needle is only in the cloth between the pierce and (well before) the feed: fabric never moves while pierced
    if (inCloth) assert.ok(Math.abs(K.feedCount(S + .001) - K.feedCount(S - .001)) < 1e-9, `fabric moves while the needle is in it (phase ${p.toFixed(3)})`);
    if (p > PHfeed().a && p < PHfeed().b) assert.ok(!inCloth, `needle in cloth during feed (phase ${p.toFixed(3)})`);
  }
  // the loop forms as the needle starts to rise, and the hook point meets it right at the needle
  const bottom = 40 + K.PH.bottom; assert.ok(K.needle(bottom).tip <= K.needle(bottom - .02).tip && K.needle(bottom).tip <= K.needle(bottom + .02).tip, 'needle bottom dead centre at PH.bottom');
  assert.ok(K.PH.loop0 > K.PH.bottom && K.PH.catch > K.PH.loop0 && K.PH.catch < K.PH.loop1 + .05, 'catch just after the loop forms');
  const hp = K.hookPoint(40 + K.PH.catch);
  assert.ok(Math.hypot(hp[0] - N[0], hp[2] - N[2]) < .0015, `hook point meets the needle (${hp.map(v => v.toFixed(4))})`);
  // take-up lever: lowest while the hook carries the loop (slack), back at the top when the stitch is pulled tight
  assert.ok(K.takeUpY(40.6) < K.takeUpY(40.3) && K.takeUpY(40.99) > K.takeUpY(40.86), 'take-up gives slack then pulls tight');
  // feed dogs rise above the plate only to carry the fabric, then drop below and return
  const d = s => K.dogs(s); assert.ok(d(40 + 1).y > BED_Y && d(40 + .4).y < BED_Y, 'dogs above the plate while feeding, below while the needle is down');
  assert.ok(Math.abs(K.feedCount(41.2) - K.feedCount(40.2) - 1) < 1e-9, 'one stitch length of feed per stitch');
  assert.ok(FAB.L >= .002 && FAB.L <= .004, 'stitch length 2-4 mm');
  // hero stitch: slow enough to read on the catch, fast enough at "the cycle repeats"
  assert.ok(rate(TIMES.catches) < .3, `hero catch rate ${rate(TIMES.catches)}`);
  assert.ok(rate(83) < .3 && rate(91) > 3, 'one slow walk-through of the cycle on its four words, then full speed');
  assert.ok(Math.floor(stitches(TIMES.catches)) === HERO_STITCH, 'the hero stitch is the one being caught');
});
function PHfeed() { return {a: K.PH.feed0 + .02, b: Math.min(.999, K.PH.feed1 - .02)}; }

test('callouts and bubbles land inside the film, on their words', () => {
  for (const [text, a, b] of [...CALLOUTS, ...BUBBLES]) assert.ok(a >= 0 && b > a && b <= DURATION, text);
  assert.ok(Math.abs(CALLOUTS.find(c => c[0] === 'ROTARY HOOK')[1] - (TIMES.rotating - .1)) < .01);
  assert.ok(Math.abs(CALLOUTS.find(c => c[0] === 'FEED DOGS')[1] - (TIMES.feedDogs - .1)) < .01);
  assert.ok(BUBBLES.some(b => /GOTCHA/.test(b[0])) && BUBBLES.some(b => /WOOF/.test(b[0])) && BUBBLES.some(b => /A-ONE/.test(b[0])), 'hook, feed-dog and conductor gags');
  const world = read('world.js');
  for (const s of ['NO KNOTS!', 'YANK!', 'LOCKSTITCH ✓', 'STRONG SEAM ✓']) assert.ok(world.includes(s), s);
  assert.match(read('ui/overlay.js'), /taken\.some/, 'bubbles steer clear of callout labels');
});

test('sound design follows SOUND_DESIGN_GUIDE.md: needle taps on every pierce, ducked music with gag cuts, SFX >= 16 dB under the voice, -16 LUFS stereo master', () => {
  assert.ok(existsSync(file('SOUND_DESIGN_GUIDE.md')));
  const cues = JSON.parse(read('audio/sfx-cues.json')), sfx = JSON.parse(read('audio/sfx.json'));
  assert.ok(Math.abs(cues.times.catches - TIMES.catches) < 1e-6 && Math.abs(cues.times.brand - TIMES.brand) < 1e-6, 'cues regenerated from the current beats');
  const names = new Set(cues.events.map(e => e.name));
  for (const k of ['motorStart', 'needleTap', 'hookSwish', 'takeupSnap', 'feedClick', 'threadZip', 'discSqueeze', 'gotcha', 'yankZip', 'woof', 'stampThud', 'freezeHit', 'brandChime']) assert.ok(names.has(k), k);
  const taps = cues.events.filter(e => e.name === 'needleTap').map(e => e.t);
  const pierced = Math.floor(stitches(DURATION) - K.PH.pierce) - Math.floor(stitches(0) - K.PH.pierce);
  assert.ok(Math.abs(taps.length - pierced) <= 1, `a needle tap for every pierce (${taps.length} vs ${pierced})`);
  assert.ok(cues.events.every(e => Math.abs(e.pan) <= .7));
  assert.ok(sfx.minimumMarginUnderVoiceDb >= 16, `margin ${sfx.minimumMarginUnderVoiceDb}`);
  assert.ok(sfx.musicUnderSpeechDb <= -18 && sfx.musicUnderSpeechDb >= -23, `music under speech ${sfx.musicUnderSpeechDb}`);
  assert.ok(cues.musicCuts.some(([a, b]) => a < TIMES.catches && b > TIMES.catches), 'music hard-cut on GOTCHA!');
  assert.ok(Math.abs(sfx.master.integratedLufs + 16) < .5 && sfx.master.truePeakDb <= -1.5 && sfx.master.channels === 2);
  assert.ok(existsSync(file('delivery/mix.flac')));
  assert.equal(read('index.html').match(/<audio id="vo" src="([^"]+)"/)[1], 'delivery/mix.flac');
});

test('render stays gated (user: "dont render until i say"); 2K target wired', () => {
  const policy = JSON.parse(read('render-policy.json'));
  assert.equal(policy.mode, 'preview-only');
  assert.equal(policy.target.frames, Math.round(DURATION * FPS / SPEED));
  assert.equal(policy.target.speed, SPEED);
  assert.match(read('tools/render.mjs'), /authorized-full-2k/);
  assert.match(read('tools/finish.py'), /atempo=\{SPEED\}/);
});

test('the sign-off uses the AnimationJsx badge (circular crop) and no leftovers from earlier films', () => {
  assert.ok(existsSync(file('assets/animationjsx-logo.png')));
  assert.match(read('world/textures.js'), /animationjsx-logo\.png/);
  for (const f of ['index.html', 'world.js', 'ui/overlay.js', 'story/shots.js', 'story/callouts.js', 'world/machine.js', 'world/room.js', 'tools/add_sfx.py', 'tools/sfx-cues.mjs'])
    assert.doesNotMatch(read(f), /elevator|Mr\. Syn|mr-syn|vending|snack|coin/i, f);
});

test('2D explainer cards: on their word, only as long as the phrase, and pointing at something in frame', () => {
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((q, v, i) => q + v * b[i], 0), nrm = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const inFrame = (t, p) => { const st = stateAt(t), f = nrm(sub(st.aim, st.eye)), r = nrm(cross(f, [0, 1, 0])), u = cross(r, f), d = sub(p, st.eye), z = dot(d, f), th = Math.tan(FOV / 2 * Math.PI / 180);
    return z > .002 && Math.abs(dot(d, r) / z / (th * 9 / 16)) < .9 && Math.abs(dot(d, u) / z / th) < .9; };
  for (const [text, a, b, anchor] of CALLOUTS) {
    assert.ok(b - a >= .7 && b - a <= 2.6, `${text}: on screen ${(b - a).toFixed(2)} s`);
    let n = 0, k = 0; for (let t = a; t <= b; t += .02) { n++; if (inFrame(t, anchorAt(anchor, t))) k++; }
    assert.ok(k / n >= .75, `${text}: its part is in frame only ${Math.round(100 * k / n)}% of the time`);
  }
  for (let i = 0; i < CALLOUTS.length; i++) for (let j = i + 1; j < CALLOUTS.length; j++) {   // never more than two labels at once
    const [A0, a0, b0] = CALLOUTS[i], [, a1, b1] = CALLOUTS[j]; const third = CALLOUTS.find((c, m) => m !== i && m !== j && c[1] < Math.min(b0, b1) && c[2] > Math.max(a0, a1));
    assert.ok(!(a1 < b0 && a0 < b1 && third), `${A0}: three labels overlap`);
  }
});
