#!/usr/bin/env node
// Picture-locked sound cues for the vending-machine Short -> audio/sfx-cues.json
// Every time is computed with the SAME functions the picture uses (story/beats.js TIMES, world/machine.js
// coil + bag timelines, story/callouts.js, the camera in direction/choreography.js), so a clink, a stamp
// and its word land on the same frame. Times are on the NARRATION clock (delivery plays 1.1× faster).
// Each event carries a constant-power pan derived from where its prop sits on screen at that moment
// (SOUND_DESIGN_GUIDE: "panned L / C / R to match on-screen prop positions").
//   events[]  : {name, t, pan}         one-shots (add_sfx.py maps name -> recipe + level)
//   curves    : 100 Hz control signals (motor speed, beams on, cooling, sensor-coil scan, bill feed…)
//   musicCuts : [a, b] hard-mute windows for the music bed (comedy dead-air)
//   transfers : big camera moves (whoosh size from eye travel)
import {writeFileSync} from 'node:fs';
import {TIMES as B, SPIN} from '../story/beats.js';
import {DURATION, at} from '../story/words.js';
import {laneRev, heroBag, heroEvents, replayBag, stuckBag, REPLAY, ANCHORS as A, PATHS, MAIN_END, RETRY_TURN, TEAM_EYES} from '../world/machine.js';
import {HERO, STUCK, PAY, BEAM, ROWS, LANES} from '../world/layout.js';
import {CALLOUTS, BUBBLES} from '../story/callouts.js';
import {stateAt, TRANSFERS} from '../direction/choreography.js';
import {CUSTOMER_HIDDEN} from '../world.js';

const R = 100, n = Math.ceil(DURATION * R) + 1;
const r3 = x => +x.toFixed(3);
// ── screen pan of a world point at time t (camera from the real choreography, FOV 46, 9:16)
const TANX = Math.tan(23 * Math.PI / 180) * 9 / 16;
function panAt(t, p) {
  if (!p) return 0;
  const s = stateAt(Math.min(DURATION, Math.max(0, t))), e = s.eye, a = s.aim;
  const f = norm(sub(a, e)), rgt = norm(cross(f, [0, 1, 0])), rel = sub(p, e);
  const z = dot(rel, f); if (z <= .02) return 0;
  return +Math.max(-.7, Math.min(.7, .7 * dot(rel, rgt) / (z * TANX))).toFixed(2);
}
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };

const events = [];
const ev = (name, t, p = null, extra = {}) => { if (t >= 0 && t < DURATION) events.push({name, t: r3(t), pan: panAt(t, p), ...extra}); };
const P = (x, y, z = .01) => [x, y, z];
const bagPos = q => q ? [q.x, q.y, q.z] : null;
function firstWhere(f, a, b, dt = .005) { for (let t = a; t < b; t += dt) if (f(t)) return t; return null; }

// ── 1 · HOOK
ev('titlePop', .12);
ev('coinClink', B.coins + .1, P(PAY.coin[0], PAY.coin[1])); ev('coinClink', B.coins + .4, P(PAY.coin[0], PAY.coin[1]));
ev('coinRattle', B.coins + .55, P(PAY.coin[0], .9, -.2));
ev('keyClick', B.button - .17, A.keypad); ev('keyBeep', B.button - .12, A.keypad);
const hookTip = firstWhere(t => heroBag('hook', t).phase !== 'shelf', SPIN.hook[0], B.drops + 1);
const hookChute = firstWhere(t => heroBag('hook', t).phase === 'slide', B.drops, B.drops + 4);
const hookRest = firstWhere(t => heroBag('hook', t).phase === 'rest', B.drops, B.drops + 5);
ev('tipCreak', hookTip, bagPos(heroBag('hook', hookTip)));
ev('dropWhistle', B.drops - .02, bagPos(heroBag('hook', B.drops)));
ev('freezeHit', 4.86 - .03);                                     // dramatic freeze: impact pre-rolled 30 ms
ev('unfreeze', 6.05 - .02);
ev('binThud', hookChute - .03, A.bin); ev('binSettle', hookRest, A.bin);
ev('lockClunk', B.locked - .1 - .03, P(-.05, 1.1)); ev('chainRattle', B.locked - .02, P(-.05, 1.1));
for (const [q, at] of [[B.which, P(.38, 1.24)], [B.much, P(PAY.coin[0], PAY.coin[1])], [B.fell - .55, P(-.15, .3)]]) ev('tagPop', q, at);
ev('xraySweep', B.open - .1); ev('explode', B.open, P(0, 1, -.4)); ev('reassembleSoft', B.journey - .25, P(0, 1, -.4));
// ── 3 · PAYMENT
const coinAt = P(.3, .95, -.16);
ev('coinDrop', B.coinsIn - .25, P(PAY.coin[0], PAY.coin[1])); ev('coinRoll', B.coinsIn - .2, coinAt, {len: B.validator + .25 - B.coinsIn + .2});
for (let i = 0; i < 3; i++) ev('readTick', B.physical - .1 + .15 + i * .28, coinAt);
ev('acceptGate', B.physical + .65, coinAt); ev('cashboxClink', B.physical + .65 + .38, A.cashbox);
ev('fakeRoll', B.physical + .05, coinAt, {len: .45});
ev('rejectBuzz', B.reject - .1, coinAt); ev('stampThud', B.reject + .05 - .03, null);
ev('escortWhoosh', B.reject - .02, A.ret); ev('returnClink', B.reject - .02 + .78, A.ret);   // washer lands in the return cup
ev('legitPop', B.reject - .15, P(.38, .86));                      // "HEY! I'M LEGIT!" bubble
ev('sadHorn', B.reject + .55 + .15, A.ret);                       // reaction, after the gag
ev('billFeed', B.bills - .05, A.billScan, {len: 1.4}); ev('scanBeep', B.scanned, A.billScan);
ev('stackerThunk', B.bills - .05 + 2.2, A.billScan);   // push plate bottoms out on the stack
 ev('stampThud', B.scanned + .9 - .03, null);
ev('phoneSwish', B.card - .5, A.card); ev('phoneTap', B.card, A.card);
ev('nfcBeep', B.approval, A.card); ev('stampThud', B.approval - .03, null);
for (const [d, path] of [[-.7, PATHS.coin], [-.55, PATHS.bill], [-.35, PATHS.card]]) ev('signalBlip', B.signal + d, path[0]);
for (let i = 0; i < 6; i++) ev('creditTick', B.credit - .3 + i * .2, A.board);
ev('cashBells', B.credit + .9 + .12, A.board);
// ── 4 · SELECT
ev('keyClick', B.choose - .1, A.keypad); ev('keyBeep', B.choose - .05, A.keypad);
ev('keyClick', B.choose + .33, A.keypad); ev('keyBeep', B.choose + .38, A.keypad);
ev('cardPop', at('checks', 34) - .1); ev('cardPop', B.selection - .15); ev('checkDing', B.available, A.board);
ev('powerZap', B.power, A.board); ev('relayClick', B.motor - .12, A.motorB3);
// ── 5–7 · SPIRALS + HERO DROP
const ev2 = heroEvents();
const tipMain = firstWhere(t => heroBag('main', t).phase === 'tip', SPIN.main[0], B.drop + 1);
ev('tipCreak', tipMain, bagPos(heroBag('main', tipMain)));
ev('nervousGulp', B.edge + .25, bagPos(heroBag('main', B.edge)));
ev('dropWhistle', B.drop - .02, bagPos(heroBag('main', B.drop)), {slow: 1});
ev('parachutePuff', B.drop + .12, bagPos(heroBag('main', B.drop + .2)));
ev('stampThud', B.drop + .62 - .03, null); ev('sadTrombone', B.drop + .62 + .15, null);
ev('chuteLand', ev2.chute - .03, bagPos(heroBag('main', ev2.chute))); ev('slideScrape', ev2.chute + .02, A.chute, {len: ev2.rest - ev2.chute - .1});
ev('binThud', ev2.rest - .03, A.bin);
ev('homeClick', MAIN_END, A.motorB3);                             // the coil finishes its turn, cam switch clicks home
// ── 9 · IR SENSOR
ev('cardPop', B.job - .1); ev('beamOn', B.beam - .15, A.emitter);
ev('rewind', REPLAY.t0 - .45);
const repBeam = firstWhere(t => { const q = replayBag(t); return q && q.y - .175 / 2 < BEAM.y; }, REPLAY.t0, REPLAY.t0 + 4);   // pack's leading edge reaches the beams
const repLand = firstWhere(t => { const q = replayBag(t); return q && q.phase === 'slide'; }, REPLAY.t0, REPLAY.t0 + 5);
ev('binThud', repLand - .03, A.bin);
ev('beamBreak', repBeam - .02, [LANES[HERO.lane], BEAM.y, BEAM.z]);
ev('signalBlip', B.interrupts + .25, PATHS.beam[0]); ev('signalBlip', B.interrupts + 1.5, A.board);
ev('stampThud', B.delivery - .05 - .03, null); ev('successDing', B.delivery + .1, null);
// ── 10 · STUCK SNACK
ev('clingCreak', B.product - .05, A.stuck); ev('clingCreak', B.product + 1.2, A.stuck); ev('clingCreak', B.product + 2.3, A.stuck);
for (let s = B.product + 1.0; s < B.again - .3; s += .36) ev('footTap', s, A.board);
ev('stampThud', at('try', 78) - .1 - .03, null);
const stuckLand = firstWhere(t => stuckBag(t).phase === 'slide', B.again, B.again + 3);
ev('dropWhistleShort', B.again + .28, A.stuck); ev('binThud', stuckLand - .03, A.bin);
ev('homeClick', RETRY_TURN[1], A.stuck);                          // retry completes the turn: cam switch home
ev('refundClink', B.restore, A.ret); ev('cardPop', at('some', 77) - .1); ev('cardPop', at('exact') - .1);
// ── 11 · STOCK + COOLING
ev('cardPop', at('tracks') - .1); ev('counterTick', B.stock, null);
for (let i = 0; i < 20; i++) ev('motorBlip', B.coordinates - .1 + i * .05, [LANES[i % 4], ROWS['ABCDE'[Math.floor(i / 4)]] + .1, -.78]);
ev('compressorStart', B.compressor - .1, A.compressor); ev('frostSparkle', B.cold - .3, P(-.2, 1.0, -.3));
// ── 12–13 · TEAM, REASSEMBLE, PICKUP, LOGO
const teams = {...TEAM_EYES, sensors: [[BEAM.x0, BEAM.y, BEAM.z], [BEAM.x1, BEAM.y, BEAM.z]]};
for (const [k, list] of Object.entries(teams)) list.forEach((p, i) => ev('eyePop', B[k] - .1 + i * .06, p, {i}));
ev('computerBlips', B.computers, A.board);
ev('reassemble', B.together - .2, P(0, 1, -.4)); ev('shellClunk', B.together + .55, P(0, 1, -.4));
ev('flapCreak', B.together + .25, A.bin); ev('grabRustle', B.deliver - .1, A.bin); ev('flapClap', B.deliver + .55, A.bin);
ev('walkInSteps', CUSTOMER_HIDDEN[1] - .1, P(1.2, .1, .56), {len: B.together + .2 - CUSTOMER_HIDDEN[1]});
ev('logoWhoosh', B.brand - .45); ev('brandChime', B.brand - .45 + .32);
// labels + bubbles
for (const [, a, , at] of CALLOUTS) ev('calloutTick', a - .1, at);
for (const [text, a, , at, shout] of BUBBLES) ev(shout ? 'shoutPop' : 'bubblePop', a - .1, typeof at === 'function' ? at(a) : at);

// ── control curves (100 Hz)
const T = i => i / R;
const speed = (row, lane) => Array.from({length: n}, (_, i) => Math.abs(laneRev(row, lane, T(i) + .005) - laneRev(row, lane, T(i) - .005)) * 100);
const vHero = speed(HERO.row, HERO.lane), vStuck = speed(STUCK.row, STUCK.lane);
const w = (a, b, f = .2) => t => Math.max(0, Math.min(1, (t - (a - f)) / f, (b + f - t) / f));
const curve = f => Array.from({length: n}, (_, i) => +f(T(i)).toFixed(3));
const curves = {
  motor: vHero.map((v, i) => +(v + vStuck[i]).toFixed(3)),                       // coil rev/s (whirr pitch + level)
  motorPan: Array.from({length: n}, (_, i) => panAt(T(i), vStuck[i] > vHero[i] ? A.stuck : A.motorB3)),
  coilScan: curve(w(B.validator + .2, B.physical + .6, .1)),
  beams: curve(t => Math.max(w(B.beam - .15, B.design, .3)(t), w(B.sensors - .1, B.together, .2)(t), .6 * w(B.drop + .2, B.compartment, .15)(t))),
  cooling: curve(w(B.refrigerated - .2, B.glass + .5, .4)),
  hum: curve(w(B.controller, B.credit + 1, .3)),                                    // controller "thinking" hum
  powerFlow: curve(w(B.power, B.motor + .2, .1)),
  bagRustle: curve(t => Math.min(1, vHero[Math.round(t * R)] * 1.4 * (t > SPIN.main[0] - .2 ? 1 : 0) + vStuck[Math.round(t * R)] * 1.4)),
};
const musicCuts = [[4.82, 6.05], [B.reject - .08, B.reject + .55], [B.drop + .55, B.drop + 1.45], [B.product + .9, B.again + .25]];
const transfers = TRANSFERS.map(x => ({ta: r3(x.ta), tb: r3(x.tb), size: +x.total.toFixed(2)})).filter(x => x.size > 1.6);
writeFileSync(new URL('../audio/sfx-cues.json', import.meta.url), JSON.stringify({rate: R, duration: DURATION, times: B, spin: SPIN, heroEvents: ev2, events: events.sort((a, b) => a.t - b.t), curves, musicCuts, transfers}));
console.log(`${events.length} events, ${transfers.length} transfers, curves ${Object.keys(curves).join(',')}`);
