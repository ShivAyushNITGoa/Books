// node --test projects/vending-machine/tests/production.test.mjs   (pure: no browser)
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {stateAt, DURATION, FPS, CHAPTERS, SHOTS, WINDOWS} from '../direction/choreography.js';
import {auditCamera, FOV} from '../direction/camera.js';
import {TIMES, SPIN} from '../story/beats.js';
import {WORDS} from '../story/words.js';
import {CALLOUTS, BUBBLES} from '../story/callouts.js';
import {heroBag, heroEvents, laneRev, stuckBag, replayBag, REPLAY, MAIN_END, STOCK, coilWire, bottleRadius, slotZ} from '../world/machine.js';
import {HERO, STUCK, BEAM, GLASS, BIN, CHUTE, ROWS, LANES, SPIRAL, TRAY} from '../world/layout.js';
import {SPEED} from '../speed.js';
const file = name => new URL('../' + name, import.meta.url);
const read = name => readFileSync(file(name), 'utf8');
const narration = JSON.parse(read('narration.json'));
const normalize = s => s.replace(/\s+/g, ' ').replace(/…/g, '...').trim();

test('every script word survives into narration and captions, in order', () => {
  const body = read('script.txt').split('\n').slice(1).join('\n');
  // the voice spoke the brand phonetically ("Animation J S X"); script + captions are spoken text; captions show the brand mark
  assert.equal(normalize(narration.chapters.map(c => c.text).join(' ')), normalize(body));
  assert.equal(normalize(narration.captions.map(c => c.text).join(' ')), normalize(body).replace('Animation J S X', 'AnimationJsx'));
  assert.match(narration.captions.at(-1).text, /This is AnimationJsx!/);
});

test('voice-28 drives the film: six takes, 24 fps, narration clock ~1:50 authored / ~1:40 delivered at 1.1x', () => {
  assert.ok(Math.abs(DURATION - 109.5417) < 1e-3);
  assert.equal(FPS, 24); assert.equal(SPEED, 1.1);
  assert.deepEqual(CHAPTERS.map(c => c.name), ['hook', 'payment', 'select', 'spiral', 'sensor', 'payoff']);
  for (const c of narration.chapters) assert.ok(existsSync(file(c.source)), c.source);
  assert.match(narration.voice, /voice-28/);
  const film = read('film.js');
  assert.match(film, /audio\.playbackRate = SPEED;/); assert.match(film, /preservesPitch = true/);
  assert.equal(WORDS.length, 276);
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
  const order = ['coins', 'button', 'drops', 'locked', 'which', 'much', 'fell', 'open', 'journey', 'payment', 'coinsIn', 'validator', 'physical', 'reject', 'bills', 'scanned',
    'card', 'approval', 'controller', 'signal', 'credit', 'choose', 'price', 'selection', 'available', 'power', 'motor', 'shelf', 'clever', 'spiral', 'rotates', 'nudging', 'edge',
    'loses', 'drop', 'slides', 'compartment', 'job', 'arrived', 'infrared', 'beam', 'falling', 'interrupts', 'registers', 'delivery', 'product', 'again', 'restore', 'design',
    'stock', 'coordinates', 'refrigerated', 'compressor', 'cooling', 'cold', 'glass', 'team', 'validators', 'computers', 'motors', 'spirals', 'sensors', 'together', 'deliver', 'brand'];
  for (let i = 1; i < order.length; i++) assert.ok(TIMES[order[i]] > TIMES[order[i - 1]], `${order[i]} after ${order[i - 1]}`);
  assert.ok(Math.abs(TIMES.validator - 20.18) < .05 && Math.abs(TIMES.motor - 40.75) < .05 && Math.abs(TIMES.brand - 105.59) < .05);
});

test('shots follow the narration (13-scene plan) and the camera audit passes at 1.1x', () => {
  for (let i = 1; i < SHOTS.length; i++) assert.ok(SHOTS[i].keys[0][0] > SHOTS[i - 1].keys.at(-1)[0], SHOTS[i].id);
  const at = t => stateAt(t).shot;
  for (const [t, id] of [[.5, 'room'], [5.3, 'freeze'], [14, 'open'], [20, 'coinpath'], [26.5, 'card'], [30, 'controller'], [37, 'brain'], [41.5, 'motor'],
    [49.5, 'rotates'], [54, 'edge'], [57, 'fall'], [59, 'chute'], [67.5, 'emitter'], [72, 'replay'], [77, 'stuck'], [92, 'fridge'], [99, 'team'], [107, 'brand']]) assert.equal(at(t), id, `t=${t}`);
  const a = auditCamera(9 / 16, SPEED);
  assert.ok(a.pass, JSON.stringify({issues: a.issues.slice(0, 3), framing: a.framing.slice(0, 3), max: a.maximumOrientationStep}));
  assert.equal(a.frames, Math.round(DURATION * FPS / SPEED));
});

test('mechanism is acted out on the words: only B3 turns for the vend, the snack breaks the beam, the stuck bag retries', () => {
  assert.equal(laneRev('A', 0, 60), 0);
  assert.ok(Math.abs(laneRev(HERO.row, HERO.lane, MAIN_END + .01) - 2) < 1e-6, 'B3: one turn in the hook + one explained turn (ends on the cam-switch home)');
  assert.ok(laneRev(HERO.row, HERO.lane, TIMES.drop) < 2 && MAIN_END > TIMES.drop, 'the bag drops before the coil completes its turn');
  // no pose jumps: second difference of position stays tiny (gravity alone is g·dt² ≈ 1 mm), incl. the drop instant
  const smoothPath = (f, a, b, name) => { for (let t = a; t < b; t += .01) { const [p, q, r] = [f(t), f(t + .01), f(t + .02)];
    assert.ok(Math.hypot(r.y - 2 * q.y + p.y, r.z - 2 * q.z + p.z) < .003, `${name} jumps at ${t.toFixed(2)}`); } };
  smoothPath(t => heroBag('main', t), SPIN.main[0], TIMES.drop + .5, 'hero bag');
  smoothPath(t => heroBag('hook', t), SPIN.hook[0], 4.83, 'hook bag');   // up to the deliberate freeze-frame at 4.86
  smoothPath(stuckBag, TIMES.product - 2, TIMES.again + .5, 'stuck bag');
  // tipping bags never reach the glass; vended bags end on the chute, against the pickup flap
  for (let t = SPIN.main[0]; t < TIMES.drop; t += .02) { const p = heroBag('main', t); assert.ok(p.z + .0875 * Math.sin(p.rx) + .022 * Math.cos(p.rx) < GLASS.z, 'hero bag clears the glass'); }
  for (const p of [heroBag('main', TIMES.job), stuckBag(TIMES.design)]) { assert.equal(p.phase, 'rest'); assert.ok(p.z > -.13 && p.z < 0 && p.y > BIN.y0 && p.y < BIN.y1, `bag rests at the flap (z ${p.z.toFixed(3)}, y ${p.y.toFixed(3)})`); }
  assert.ok(CHUTE.yTop > CHUTE.yBot && CHUTE.zBot > CHUTE.zTop, 'the delivery chute slopes down toward the pickup flap');
  assert.ok(Math.abs(laneRev(STUCK.row, STUCK.lane, TIMES.design) - 1) < 1e-6, 'stuck lane: first try + retry = exactly one turn');
  assert.equal(heroBag('main', TIMES.edge - 1).phase, 'shelf');
  assert.equal(heroBag('main', TIMES.drop + .2).phase, 'fall');
  const ev = heroEvents(); assert.ok(ev.beam > TIMES.drop && ev.rest > ev.chute && ev.rest < TIMES.job);
  // replay: the pack's body reaches the beam plane on "interrupts" and is still in it through "…that beam,"
  const inBeam = t => { const q = replayBag(t); return q && Math.abs(q.y - BEAM.y) < .175 / 2; };
  const first = [...Array(600).keys()].map(i => REPLAY.t0 + i * .01).find(inBeam);
  assert.ok(Math.abs(first - TIMES.interrupts) < .12, `replay reaches the beam on "interrupts" (${first})`);
  for (let t = TIMES.interrupts + .05; t < TIMES.interrupts + 1; t += .05) assert.ok(inBeam(t), `still blocking the beam at ${t.toFixed(2)}`);
  assert.equal(stuckBag(TIMES.product + 1).phase, 'cling'); assert.equal(stuckBag(TIMES.again + .5).phase, 'fall');
  assert.ok(stuckBag(TIMES.again + 1.5), 'the stuck bag stays visible after the retry (lands in the bin)');
  assert.equal(laneRev(STUCK.row, STUCK.lane, TIMES.product - 2), 0);
});

test('callouts and bubbles land inside the film, on their words', () => {
  for (const [text, a, b] of [...CALLOUTS, ...BUBBLES]) assert.ok(a >= 0 && b > a && b <= DURATION, text);
  assert.ok(CALLOUTS.find(c => c[0] === 'COIN VALIDATOR')[1] < TIMES.validator + .1);
  assert.ok(BUBBLES.some(b => /HOLD ON/.test(b[0])) && BUBBLES.some(b => /ANY DAY NOW/.test(b[0])), 'stuck-snack gag');
  const world = read('world.js');
  for (const s of ['REJECTED!', 'APPROVED', 'DELIVERED!', 'RETRY', 'PARACHUTE FAIL', 'WHICH SNACK?', 'HOW MUCH?', 'DID IT FALL?']) assert.ok(world.includes(s), s);
});

test('sound design follows SOUND_DESIGN_GUIDE.md: ducked music with comedy cuts, panned SFX >= 16 dB under the voice, -16 LUFS stereo master', () => {
  assert.ok(existsSync(file('SOUND_DESIGN_GUIDE.md')));
  const cues = JSON.parse(read('audio/sfx-cues.json')), sfx = JSON.parse(read('audio/sfx.json'));
  assert.ok(Math.abs(cues.times.coins - TIMES.coins) < 1e-6 && Math.abs(cues.times.brand - TIMES.brand) < 1e-6, 'cues regenerated from the current beats');
  const names = new Set(cues.events.map(e => e.name));
  for (const k of ['coinClink', 'nfcBeep', 'cashBells', 'stampThud', 'rejectBuzz', 'dropWhistle', 'parachutePuff', 'sadTrombone', 'beamBreak', 'footTap', 'brandChime', 'freezeHit']) assert.ok(names.has(k), k);
  assert.ok(cues.events.every(e => Math.abs(e.pan) <= .7));
  assert.ok(sfx.minimumMarginUnderVoiceDb >= 16, `margin ${sfx.minimumMarginUnderVoiceDb}`);
  assert.ok(sfx.musicUnderSpeechDb <= -18 && sfx.musicUnderSpeechDb >= -23, `music under speech ${sfx.musicUnderSpeechDb}`);
  assert.ok(cues.musicCuts.some(([a, b]) => a < 4.9 && b > 6), 'music hard-cut on the freeze frame');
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

test('the sign-off uses the AnimationJsx badge (circular crop) and no leftovers from the elevator film', () => {
  assert.ok(existsSync(file('assets/animationjsx-logo.png')));
  assert.match(read('world/textures.js'), /animationjsx-logo\.png/);
  for (const f of ['index.html', 'world.js', 'ui/overlay.js', 'story/shots.js', 'story/callouts.js', 'world/machine.js', 'world/room.js']) assert.doesNotMatch(read(f), /elevator|Mr\. Syn|mr-syn/i, f);
});

test('coil wire never cuts into a product: rigid packs and bottles clear, soft bags only dented (<= 5 mm) — also while riding and tipping', () => {
  const D = {chips: [.122, .175, .044], candy: [.1, .14, .036], choco: [.13, .085, .024], cookie: [.118, .118, .05], bottle: [.031, .2]}, R = SPIRAL.tube;
  const c5 = v => Math.max(-.5, Math.min(.5, v));
  const depth = (kind, [x, y, z]) => {   // >0 = the wire centreline is closer than its radius to (or inside) the product
    kind = kind.replace('chips2', 'chips').replace(/water|soda/, 'bottle');
    if (kind === 'bottle') { let dd = -1; const rho = Math.hypot(x, z); for (let k = -20; k <= 20; k++) { const dy = k * R / 20, rb = bottleRadius(y + dy); if (rb > 0) dd = Math.max(dd, rb + Math.sqrt(R * R - dy * dy) - rho); } return dd; }
    const [w, h, t] = D[kind];
    if (kind !== 'chips' && kind !== 'candy') return Math.min(w / 2 + R - Math.abs(x), h / 2 + R - Math.abs(y), t / 2 + R - Math.abs(z));
    const yn = c5(y / h), xw = w * (1 - .05 * Math.abs(yn)), xn = c5(x / xw);
    if (Math.abs(x) > xw / 2 + R || Math.abs(y) > h / 2 + R) return -1;
    const puff = Math.sqrt(Math.max(0, 1 - (2 * yn) ** 6)) * (Math.abs(yn) > .42 ? .12 : 1 - .55 * (2 * Math.abs(xn)) ** 3);
    return t / 2 * Math.max(.12, puff) + R - Math.abs(z);
  };
  const worst = (row, lane, kind, pose, rev) => { let w = -1; const c = Math.cos(-pose.rx), s = Math.sin(-pose.rx);
    for (const [X, Y, Z] of coilWire(row, lane, rev, 900)) { const dy = Y - pose.y, dz = Z - pose.z; if (Math.abs(dz) < .2) w = Math.max(w, depth(kind, [X - pose.x, dy * c - dz * s, dy * s + dz * c])); } return w; };
  for (const row of Object.keys(STOCK)) STOCK[row].kinds.forEach((kind, lane) => {
    const h = kind === 'water' || kind === 'soda' ? .2 : D[kind.replace('chips2', 'chips')][1];
    for (let k = 0; k < 2; k++) {
      const w = worst(row, lane, kind, {x: LANES[lane], y: ROWS[row] + h / 2, z: slotZ(row, k, 0), rx: 0}, 0);
      assert.ok(w <= (/chips/.test(kind) ? .005 : 0), `${row}${lane + 1} ${kind}: wire ${(w * 1000).toFixed(1)} mm into the pack`);
    }
    assert.ok(SPIRAL.r + SPIRAL.tube < .085 - .002 && SPIRAL.lift - SPIRAL.r - SPIRAL.tube > 0, 'coil fits its lane and sits on the tray');
  });
  const ride = (fn, row, lane, kind, t0, t1, lim) => { for (let t = t0; t < t1; t += .02) { const p = fn(t); if (!p || !['shelf', 'tip', 'cling'].includes(p.phase)) continue; const w = worst(row, lane, kind, p, laneRev(row, lane, t)); assert.ok(w <= lim, `${kind} riding at ${t.toFixed(2)}: ${(w * 1000).toFixed(1)} mm`); } };
  ride(t => heroBag('main', t), 'B', HERO.lane, 'chips', SPIN.main[0] - .2, TIMES.drop + .3, .005);
  ride(t => heroBag('hook', t), 'B', HERO.lane, 'chips', 3, 5, .005);
  ride(stuckBag, 'B', STUCK.lane, 'candy', TIMES.product - 1.5, TIMES.again + .5, 0);
});

test('2D explainer cards: on their word, only as long as the phrase, and pointing at something in frame', () => {
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((q, v, i) => q + v * b[i], 0), nrm = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const inFrame = (t, p) => { const st = stateAt(t), f = nrm(sub(st.aim, st.eye)), r = nrm(cross(f, [0, 1, 0])), u = cross(r, f), d = sub(p, st.eye), z = dot(d, f), th = Math.tan(FOV / 2 * Math.PI / 180);
    return z > .02 && Math.abs(dot(d, r) / z / (th * 9 / 16)) < .9 && Math.abs(dot(d, u) / z / th) < .9; };
  for (const [text, a, b, anchor] of CALLOUTS) {
    assert.ok(b - a >= .7 && b - a <= 2.4, `${text}: on screen ${(b - a).toFixed(2)} s`);
    let n = 0, k = 0; for (let t = a; t <= b; t += .02) { n++; if (inFrame(t, anchor)) k++; }
    assert.ok(k / n >= .75, `${text}: its part is in frame only ${Math.round(100 * k / n)}% of the time`);
  }
  for (let i = 0; i < CALLOUTS.length; i++) for (let j = i + 1; j < CALLOUTS.length; j++) {   // never more than two labels at once
    const [A0, a0, b0] = CALLOUTS[i], [, a1, b1] = CALLOUTS[j]; const third = CALLOUTS.find((c, m) => m !== i && m !== j && c[1] < Math.min(b0, b1) && c[2] > Math.max(a0, a1));
    assert.ok(!(a1 < b0 && a0 < b1 && third), `${A0}: three labels overlap`);
  }
});
