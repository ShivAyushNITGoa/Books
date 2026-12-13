#!/usr/bin/env node
// Picture-locked sound cues for tools/add_sfx.py. Every time here is read
// from the same modules the picture uses (story/paths.js, the peck clocks of
// world/*.js), so each effect lands on its frame. Narration seconds.
// Usage (from Animation/): node projects/pigeon-missile/tools/sfx-cues.mjs
import {writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {HOOK, HOOK_GUSTS, hookPeckPhase, BOMB_RUN, IMPACTS, DEMO, CONVOY} from '../story/paths.js';

const P = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const narration = JSON.parse((await import('node:fs')).readFileSync(path.join(P, 'narration.json'), 'utf8'));
const peckWave = (t, rate = 2.2, phase = 0) => { const c = (t * rate + phase) % 1; return c < 0.3 ? Math.sin(c / 0.3 * Math.PI) : 0; };
const STEP = 1 / 480;
/** Moments a peck stroke reaches the screen (peckWave peak), for a time-varying rate. */
function strikes(t0, t1, wave) {
  const out = []; let prev = 0, rising = false;
  for (let t = t0; t < t1; t += STEP) { const v = wave(t); if (v < prev && rising && prev > 0.8) out.push(+(t - STEP).toFixed(3)); rising = v > prev; prev = v; }
  return out;
}
const JETTISON = HOOK.launch + 2.0; // world/base.js HOOK_JETTISON

// Hook: the three nose-cone birds peck faster the further the ship image is off centre.
const hookPecks = [0, 1, 2].map(i => strikes(9.9, 11.5, t => peckWave(hookPeckPhase(t), 1, i * 0.37)));

const cues = {
  duration: narration.duration,
  hook: {launch: HOOK.launch, railEnd: HOOK.railEnd, jettison: JETTISON, impact: HOOK.impact, gusts: HOOK_GUSTS, pecks: hookPecks},
  loft: {refuse: [4.0, 5.6]},
  bombers: {t0: BOMB_RUN.t0, release: BOMB_RUN.release, fall: BOMB_RUN.fall, impacts: IMPACTS.map(b => +b.t.toFixed(3))},
  lab: {
    projector: [28.5, 34.6], slides: [32.85, 33.7],
    heroPecks: strikes(34.9, 37.3, t => peckWave(t, 1.8)), reward: 37.3,
    rowPecks: [0, 1, 3, 4, 5].map(i => strikes(38.9, 43.6, t => peckWave(t, 2.3 + 0.1 * i, i * 0.23))).flat().sort((a, b) => a - b),
    payPecks: strikes(43.6, 45.8, t => peckWave(t, 2.6)),
  },
  mockup: {
    seat: [54.33, 68.48, 68.95],
    pecks: [[57.15, 64.7], [68.48 + 0.7, 75.2], [68.95 + 0.7, 75.2]].map(([a, b], i) => strikes(a, b, t => peckWave(t, 2.3, i * 0.31))),
    signals: [[60.0, 64.7], [72.2, 75.2]], servo: [60.6, 72.6], green: 72.5,
  },
  demo: {stand: [80.6, 94.5], convoy: [CONVOY.t0, CONVOY.t1], launch: DEMO.launch, railEnd: DEMO.railEnd, end: DEMO.end,
    pecks: strikes(84.9, 94, t => peckWave(t, 2.4)), reels: [84.6, 94.5], hungry: 92.5, general: [90.15, 92.4]},
  hq: {room: [94.5, 99.5], stampDown: 98.05, calendar: 98.6},
  city: {show: 100.15, coos: [104.95, 108.4, 111.6], payPecks: strikes(110.85, 112.5, t => peckWave(t, 2.6)), hop: [110.3, 112.6], seeds: 112.15, flock: 112.8},
};
writeFileSync(path.join(P, 'audio/sfx-cues.json'), JSON.stringify(cues, null, 1));
console.log('hook pecks', hookPecks.map(p => p.length), 'row pecks', cues.lab.rowPecks.length, 'demo pecks', cues.demo.pecks.length);
