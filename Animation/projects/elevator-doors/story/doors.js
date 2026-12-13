// Door open fraction o(t) for every elevator: 1 = fully open, 0 = closed.
// Pure functions of time keyed to the beat sheet; the picture (leaf positions,
// beam lengths) and the sound design (motor whir, thuds) both read them.
import {TIMES as B} from './beats.js';

const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
// keys: [t, value, ease?]; holds between keys whose values are equal; ease 'lin' | 'out' | 'spring'.
function track(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i + 1 < keys.length; i++) {
    const [ta, va] = keys[i], [tb, vb, ease] = keys[i + 1];
    if (t <= tb) {
      const u = (t - ta) / (tb - ta);
      if (ease === 'lin') return va + (vb - va) * u;
      if (ease === 'out') return va + (vb - va) * (1 - (1 - u) * (1 - u));
      if (ease === 'spring') return va + (vb - va) * (1 - Math.cos(u * Math.PI * 2.5) * Math.exp(-u * 5.5));
      return va + (vb - va) * smooth(u);
    }
  }
  return keys.at(-1)[1];
}

export const DOOR_KEYS = {
  A: [[0, 1], [B.closeA, 1], [B.hand + .45, .31], [B.freeze, .30, 'lin'], [B.boom, .30],    // dramatic hand: closes, freezes on the hand
    [B.boom + .55, 1, 'spring'],                                                                // BOOM: bounces open
    [B.hug - .1, 1], [B.hug + .75, .57], [B.hugEnd, .57], [B.hugEnd + .55, 1],                 // the "hug": creeps in, stops, backs off
    [B.nothing - .1, 1], [B.closeNormal + .45, 0], [B.walk - .15, 0], [B.walk + .7, 1],          // closes normally, hero calls it back
    [B.walk + 1.75, 1], [B.interrupt + .12, .72, 'out'], [B.stopReopen, .72], [B.reopen, 1],     // body breaks the beams: stop, reopen
    [B.prevent + .1, 1], [B.prevent + 1.2, .62, 'out'], [B.you + .9, .62], [B.you + 1.6, 1],      // test dummy: stop short
    [B.nextTime - .3, 1], [B.nextTime + .75, .64, 'out'], [B.nextTime + 1.15, .64], [B.nextTime + 1.85, 1],
    [B.friends + .3, 1], [B.friends + 1.3, .6, 'out'], [B.friends + 1.65, .6], [B.friends + 2.35, 1]],
  B: [[0, 1], [B.beforeClose - 2.3, 1], [B.beforeClose - 1.1, .93, 'out'], [B.beforeClose, .93], [B.beforeClose + .8, 1], [B.beforeClose + 1.2, 1], [B.beforeClose + 2.4, 0]],
  C: [[0, 1], [B.closeC, 1], [B.closeC + 1.5, .08, 'out'], [B.reopenC, .08], [B.reopenC + 1.0, 1]],
  D: [[0, 1], [B.closeD, 1], [B.closeD + 2.4, 0], [B.careLess - .15, 0], [B.careLess + .3, .3, 'out'], [B.careLess + 2.9, .3], [B.careLess + 3.5, 0],   // cracks open: NOT TODAY, HUMAN!
    [B.older - 1.2, 0], [B.older - .2, 1],         // doesn't care; reopens for the demo
    [B.edges - .8, 1], [B.edges + .25, .2, 'out'], [B.edges + .7, .2], [B.edges + 1.5, 1],         // rubber edge squeezes the cone, reverses
    [B.button - .9, 1], [B.buttonPress, .56, 'out'], [B.buttonPress + .2, .56], [B.buttonPress + 1.0, 1]],
};
export const doorOpen = (id, t) => track(DOOR_KEYS[id], t);
/** Signed leaf speed (fraction/s), for motor sounds. */
export const doorSpeed = (id, t) => (doorOpen(id, t + 1 / 96) - doorOpen(id, t - 1 / 96)) * 48;
