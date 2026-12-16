// THE STITCH CLOCK: S(t) = stitches sewn at narration time t (shape-preserving monotone cubic through keys).
// Every mechanism, both threads, the fabric feed and the machine sounds are functions of S, so the needle, the
// hook, the take-up lever and the feed dogs can never drift apart. Fast runs read as a real machine; the hero
// stitch (#89) is slowed to a crawl so each word of the narration lands on its phase (see world/kinematics.js).
import {TIMES as B, until} from './beats.js';
import {DURATION} from './words.js';

export const HERO_STITCH = 89;
const H = HERO_STITCH;
export const STITCH_KEYS = [
  [0, 20],
  [6.7, 66.9],                         // "This machine can stitch…" ~7 stitches/s
  [B.needle, 68],                      // "A needle" — top of the stroke
  [B.down + .18, 68.5],                // "goes down" — bottom
  [B.up + .11, 69],                    // "comes back up" — top
  [B.open - .15, 69],                  // freeze / x-ray / "tiny metal plate?"
  [20.2, 72],                          // exploded view, running slowly
  [B.moving - .3, 72],                 // spool, guides, discs (still)
  [29.3, 73],                          // "a moving take-up lever" — one slow stitch
  [B.now, 73],                         // bobbin (still)
  [37.9, 76],                          // motor spins up
  [41.4, 86],                          // "rapid up-and-down motion"
  [42.9, H],                           // hero stitch begins at the top
  [until('pushes') - .02, H + .21],    // "pushes the upper thread through the fabric" — point enters the cloth
  [until('fabric', 44), H + .5],       // bottom of the stroke
  [until('rise'), H + .54],            // "As it begins to rise"
  [until('underneath', 48), H + .577], // "…leaves a small loop of thread underneath"
  [B.rotating - .2, H + .583],         // "And here's the clever part!" (loop waits)
  [B.catches + .25, H + .6],           // "A rotating hook CATCHES that loop"
  [until('case') - .05, H + .75],      // "…carries it around the bobbin case"
  [until('thread', 58) - .1, H + .878],// "…around the lower bobbin thread" — loop slips off
  [until('tight') - .1, H + .95],      // "the take-up lever pulls the upper thread tight"
  [until('inside', 63) + .1, H + .98], // "The two threads lock together inside the fabric"
  [65.94, H + 1],                       // "forming one stitch."
  [69.35, H + 3],                       // "keep sewing in a straight line?"
  [B.riseDogs, H + 3.74],              // "feed dogs rise through the needle plate"
  [until('plate', 73) + .05, H + 3.82],
  [B.grip + .95, H + 3.84],            // "grip the fabric"
  [until('distance'), H + 4.1],        // "move it forward by a controlled distance"
  [until('way'), H + 4.16],            // "while the needle is out of the way"
  [80.76, H + 4.22],                    // dogs drop
  [B.cycle, H + 4.32],                 // "The presser foot holds the fabric down"
  [until('down', 83) - .1, H + 4.5],   // "needle down"
  [until('caught') - .2, H + 4.6],     // "loop caught"
  [until('tightened') - .2, H + 4.97], // "threads tightened"
  [until('moved') - .2, H + 5.15],     // "fabric moved"
  [88.27, H + 7],
  [92.47, 126],                         // "a line of tiny stitches becomes a strong seam!"
  [95.47, 150],                         // "rattling away"
  [99.27, 158],                         // "a miniature dance…"
  [100.57, 160],
  [DURATION, 160],
];
for (let i = 1; i < STITCH_KEYS.length; i++) if (!(STITCH_KEYS[i][0] > STITCH_KEYS[i - 1][0]) || STITCH_KEYS[i][1] < STITCH_KEYS[i - 1][1]) throw new Error(`stitch key ${i} out of order`);
function slope(i) {
  const K = STITCH_KEYS; if (i <= 0 || i >= K.length - 1) return 0;
  const l = (K[i][1] - K[i - 1][1]) / (K[i][0] - K[i - 1][0]), r = (K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]);
  return l * r <= 0 ? 0 : 2 * l * r / (l + r);                       // harmonic mean: monotone, no overshoot
}
export function stitches(t) {
  const K = STITCH_KEYS; t = Math.max(0, Math.min(K.at(-1)[0], t));
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const [t0, s0] = K[i], [t1, s1] = K[i + 1], h = t1 - t0, u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * s0 + (u3 - 2 * u2 + u) * h * slope(i) + (-2 * u3 + 3 * u2) * s1 + (u3 - u2) * h * slope(i + 1);
}
/** stitches per second (numerical) — drives the motor sound and the motion-blur look */
export const rate = t => (stitches(t + .01) - stitches(t - .01)) / .02;
