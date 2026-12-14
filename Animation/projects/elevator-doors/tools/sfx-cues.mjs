#!/usr/bin/env node
// Picture-locked SFX cues, computed with the SAME functions the world uses
// (story/beats.js, story/doors.js door tracks, the cast paths in world.js) -> audio/sfx-cues.json
//   doors.<id>.speed : door leaf speed sampled at 100 Hz (motor whir bed)
//   doors.<id>.closes / stops / reopens : leaf hits closed, closing leaf stops, leaf starts reopening
//   steps.<who> : footfall times while that character walks
import {writeFileSync} from 'node:fs';
import {TIMES as B} from '../story/beats.js';
import {DURATION} from '../story/words.js';
import {doorOpen} from '../story/doors.js';
import {HERO, HERO_HIDDEN, TRAVELER, SHOPPER, BALL, heroScript} from '../world.js';
import {BLINKS} from '../story/blinks.js';
import {CALLOUTS} from '../story/callouts.js';
import {SHOTS} from '../story/shots.js';

const R = 100, n = Math.ceil(DURATION * R) + 1, doors = {};
for (const id of 'ABCD') {
  const o = Array.from({length: n}, (_, i) => doorOpen(id, i / R)), v = o.map((x, i) => i ? (x - o[i - 1]) * R : 0);
  const closes = [], stops = [], reopens = [];
  for (let i = 2; i < n; i++) {
    if (o[i] < .002 && o[i - 1] >= .002) closes.push(i / R);
    if (v[i - 1] < -.004 && v[i] >= -.004 && o[i] > .01) stops.push(i / R);         // closing leaf halts short of closed
    if (v[i - 1] < .05 && v[i] >= .05 && (i < 3 || v[i - 2] < .05)) reopens.push(i / R);
  }
  doors[id] = {speed: v.map(x => +x.toFixed(3)), closes, stops: stops.filter((t, k) => !k || t - stops[k - 1] > .3), reopens: reopens.filter((t, k) => !k || t - reopens[k - 1] > .3)};
}
function steps(keys, hidden = [], rate = 1.15) {   // walk cadence 7.2 rad/s -> footfall every pi/7.2 s
  const out = [];
  for (let i = 0; i + 1 < keys.length; i++) {
    const [ta, xa, za] = keys[i], [tb, xb, zb] = keys[i + 1];
    if (Math.hypot(xb - xa, zb - za) < .01) continue;
    for (let s = ta + .08; s < tb - .05; s += Math.PI / 7.2 * rate) if (!hidden.some(([a, b]) => s >= a && s < b)) out.push(+s.toFixed(3));
  }
  return out;
}
const cues = {...B, duration: DURATION, doors, rate: R,
  steps: {hero: steps(HERO, HERO_HIDDEN), traveler: steps(TRAVELER), shopper: steps(SHOPPER, [], 1.35)},
  ballPass: BALL.t0 + (BALL.t1 - BALL.t0) * ((BALL.a[1] + .11) / (BALL.a[1] - BALL.b[1])),
  bagTicks: Array.from({length: 12}, (_, k) => 82.3 + k * .14), checks: [0, 1, 2, 3].map(i => B.layer + .4 + i * .45),
  patTimes: Array.from({length: 14}, (_, k) => 124.95 + k * (Math.PI / 9) * 1.0).filter(x => x < B.keysEnd - .15)};
// detail-pass cues
cues.blinks = Object.values(BLINKS).flat().sort((a, b) => a - b);
cues.callouts = CALLOUTS.map(c => +c[1].toFixed(3));
// camera transfers: from the last key of one shot to the first key of the next, with eye travel (m)
cues.transfers = [];
for (let i = 0; i + 1 < SHOTS.length; i++) {
  const a = SHOTS[i].keys.at(-1), b = SHOTS[i + 1].keys[0];
  const d = Math.hypot(...a[1].map((v, k) => v - b[1][k]));
  cues.transfers.push({t0: +a[0].toFixed(3), t1: +b[0].toFixed(3), dist: +d.toFixed(2), to: SHOTS[i + 1].id});
}
// background walker (crosses the lobby at z = 5.4 during the hook and the recap)
cues.walkerSteps = [];
for (const [a, b] of [[0, 28.5], [163, 181]]) for (let s = a + .1; s < b - .05; s += Math.PI / 7.2 * 1.15) cues.walkerSteps.push(+s.toFixed(3));
// hero gesture changes (cloth "fwip"): pose / cape changes while visible and standing
cues.heroPoses = [];
let prev = null;
for (let i = 0; i < n; i++) {
  const t = i / R, s = heroScript(t), key = s.hidden ? null : (s.pose || '') + (s.cape ? 'C' : '');
  if (prev !== null && key !== null && key !== prev && !s.walk) cues.heroPoses.push({t: +t.toFixed(2), pose: s.pose || 'idle'});
  if (key !== null) prev = key;
}
writeFileSync(new URL('../audio/sfx-cues.json', import.meta.url), JSON.stringify(cues) + '\n');
for (const id of 'ABCD') console.log(id, 'closes', doors[id].closes.map(x => x.toFixed(2)).join(' '), '| stops', doors[id].stops.map(x => x.toFixed(2)).join(' '), '| reopens', doors[id].reopens.map(x => x.toFixed(2)).join(' '));
console.log('blinks', cues.blinks.length, 'callouts', cues.callouts.length, 'transfers', cues.transfers.length, 'walker', cues.walkerSteps.length, 'heroPoses', cues.heroPoses.map(p => p.t + p.pose).join(' '));
console.log('steps', Object.entries(cues.steps).map(([k, v]) => k + ':' + v.length).join(' '), 'ballPass', cues.ballPass.toFixed(2));
