#!/usr/bin/env node
// Picture-locked sound cues for the sewing-machine Short -> audio/sfx-cues.json
// Every time is computed with the SAME functions the picture uses (story/beats.js TIMES, the stitch clock in
// story/stitch.js + world/kinematics.js, story/callouts.js, the camera in direction/choreography.js), so a
// needle tap, a stamp and its word land on the same frame. Times are on the NARRATION clock (delivery 1.1×).
// Each event carries a constant-power pan from where its part sits on screen at that moment.
//   events[]  : {name, t, pan}     one-shots (add_sfx.py maps name -> recipe + level)
//   curves    : 100 Hz control signals (motor speed = stitches/s, machine rattle, x-ray hum)
//   musicCuts : [a, b] hard-mute windows for the music bed (comedy dead-air)
//   transfers : big camera moves (whoosh size from eye travel)
import {writeFileSync} from 'node:fs';
import {TIMES as B, until} from '../story/beats.js';
import {DURATION, at} from '../story/words.js';
import {stitches, rate, HERO_STITCH} from '../story/stitch.js';
import * as K from '../world/kinematics.js';
import {ANCHORS as A} from '../world/machine.js';
import {CALLOUTS, BUBBLES} from '../story/callouts.js';
import {stateAt, TRANSFERS} from '../direction/choreography.js';
import {lookAt} from '../world.js';

const R = 100, n = Math.ceil(DURATION * R) + 1;
const r3 = x => +x.toFixed(3);
const TANX = Math.tan(23 * Math.PI / 180) * 9 / 16;
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
function panAt(t, p) {
  if (!p) return 0;
  const s = stateAt(Math.min(DURATION, Math.max(0, t))), e = s.eye, a = s.aim;
  const f = norm(sub(a, e)), rgt = norm(cross(f, [0, 1, 0])), rel = sub(p, e);
  const z = dot(rel, f); if (z <= .002) return 0;
  return +Math.max(-.7, Math.min(.7, .7 * dot(rel, rgt) / (z * TANX))).toFixed(2);
}
const events = [];
const ev = (name, t, p = null, extra = {}) => { if (t >= 0 && t < DURATION) events.push({name, t: r3(t), pan: panAt(t, p), ...extra}); };

// ── the machine itself: one event per mechanical moment, found by scanning the stitch clock
const crossings = (phase) => { const out = []; let prev = stitches(0); for (let t = .005; t < DURATION; t += .005) { const s = stitches(t); for (let k = Math.ceil(prev - phase); k + phase <= s; k++) if (k + phase > prev) out.push({t, k, rate: rate(t)}); prev = s; } return out; };
for (const c of crossings(K.PH.pierce)) ev('needleTap', c.t - .01, A.needle, {fast: c.rate > 3 ? 1 : 0, i: c.k});
for (const c of crossings(K.PH.catch)) if (c.rate < 3) ev('hookSwish', c.t - .02, A.hookPoint, {slow: c.rate < .5 ? 1 : 0});
for (const c of crossings(.9)) if (c.rate < 3) ev('takeupSnap', c.t, A.takeup);
for (const c of crossings(K.PH.feed0)) if (c.rate < 3) ev('feedClick', c.t, A.dogs);
// ── 1 · HOOK
ev('titlePop', .12);
ev('cardPop', B.without - .1); ev('stampThud', B.knot - .03);
ev('slowDown', B.needle - .35, A.needle);
ev('freezeHit', B.threads - .08); ev('xraySweep', 11.0); ev('unfreeze', 13.3);
ev('tagPop', B.underneath - .1, A.plate);
ev('explode', B.open + .4, [0, .95, 0]); for (let i = 0; i < 4; i++) ev('screwPop', B.open + .45 + i * .07, [0, .95, 0], {i});
ev('powerZap', 18.45, A.shaft); ev('linkGlow', 19.05, A.bobbin);
ev('reassembleSoft', 19.65, [0, .95, 0]);
// ── 2 · THREAD PATH
ev('spoolSpin', B.spool - .05, A.spool); ev('threadZip', B.guides - .05, A.guide, {len: .5}); ev('discSqueeze', B.discs - .05, A.discs);
ev('takeupSnap', B.takeup + .05, A.takeup); ev('threadZip', B.reaching - .05, A.needle, {len: .6}); ev('bobbinPlip', B.bobbin - .05, A.bobbin);
// ── 3 · POWER
ev('pedalClick', B.now - .03, A.pedal); ev('motorStart', B.motor - .15, A.motor);
for (let i = 0; i < 3; i++) ev('batonTap', at('main') - .55 + i * .18, A.shaft, {i});
// ── 4 · ONE STITCH, SLOWLY
ev('riser', B.clever - .9); ev('gotcha', B.catches - .03, A.hookPoint); ev('carryWhoosh', B.carries, A.case, {len: 1.4});
ev('slipOff', until('thread', 58) - .12, A.case);
ev('yankZip', B.tight - .25, A.takeup); ev('stampThud', B.tight - .08);
ev('lockClick', B.lock2 + .05, A.needle); ev('successDing', B.oneStitch);
// ── 5 · FEED
ev('woof', B.feedDogs + .05, A.dogs);
for (let t = B.feedDogs + .3; t < 79.59; t += .26) ev('tinyStep', t, A.dogs, {i: Math.round(t * 10)});
ev('cardPop', at('controlled') - .1); ev('pressDown', B.holds - .03, A.foot);
ev('cardPop', B.cycle - .1);
for (const w of [at('needle', 83), at('loop', 84), at('threads', 85), at('fabric', 86)]) ev('stepDing', w - .05, null, {i: Math.round(w)});
// ── 6 · PAYOFF
ev('speedRiser', B.just - .3); ev('stampThud', B.strong - .08); ev('cardPop', B.just - .1);
ev('shellClunk', 93.27, [0, .95, 0]); ev('xraySweep', 95.47); ev('shellClunk', 99.37, [0, .95, 0]);
ev('powerDown', 99.47, A.needle);
ev('logoWhoosh', B.brand - .45); ev('brandChime', B.brand - .45 + .32);
// labels + bubbles
for (const [, a, , p] of CALLOUTS) ev('calloutTick', a - .1, typeof p === 'function' ? p(stitches(a)) : p);
for (const [, a, , p, shout] of BUBBLES) ev(shout ? 'shoutPop' : 'bubblePop', a - .1, typeof p === 'function' ? p(stitches(a)) : p);

// ── control curves (100 Hz)
const T = i => i / R;
const curve = f => Array.from({length: n}, (_, i) => +f(T(i)).toFixed(3));
const w = (a, b, f = .2) => t => Math.max(0, Math.min(1, (t - (a - f)) / f, (b + f - t) / f));
const curves = {
  motor: curve(t => rate(t)),                                                     // stitches/s: whirr pitch + level
  motorPan: curve(t => panAt(t, A.motor)),
  rattle: curve(t => Math.max(lookAt(t).fast, w(93, 95.27, .3)(t))),               // the machine rattling away
  xray: curve(t => Math.max(w(11.05, 13.3, .25)(t), w(95.57, 98.87, .3)(t), .6 * w(17.0, 19.7, .3)(t))),
};
const musicCuts = [[B.threads - .08, B.threads + .75], [B.catches - .05, B.catches + .55], [B.tight - .08, B.tight + .4]];
const transfers = TRANSFERS.map(x => ({ta: r3(x.ta), tb: r3(x.tb), size: +x.total.toFixed(2)})).filter(x => x.size > 1.6);
writeFileSync(new URL('../audio/sfx-cues.json', import.meta.url), JSON.stringify({rate: R, duration: DURATION, times: B, events: events.sort((a, b) => a.t - b.t), curves, musicCuts, transfers}));
console.log(`${events.length} events, ${transfers.length} transfers, curves ${Object.keys(curves).join(',')}`);
