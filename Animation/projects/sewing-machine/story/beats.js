// Every visual beat, locked to the forced-aligned word that motivates it (narration seconds).
// Picture (world.js), overlay (ui/overlay.js), camera (story/shots.js), the stitch clock (story/stitch.js)
// and sound (tools/sfx-cues.mjs) all read these numbers, so a needle hit, a stamp and its word share a frame.
import {at, CHAPTERS, WORDS} from './words.js';
/** End time of the first spoken `word` at/after `after`. */
export function until(word, after = 0) {
  const w = WORDS.find(x => x[1] >= after && x[0].replace(/[^A-Za-z0-9']/g, '').toLowerCase() === word.toLowerCase());
  if (!w) throw new Error(`word ${word} after ${after}`); return w[2];
}
const ch = name => CHAPTERS.find(c => c.name === name);
export const TIMES = {
  // HOOK
  stitch: at('stitch'),                    // 1.43  needle blurs, seam grows
  together: at('together'),                // 2.93
  without: at('without'),                  // 4.20
  knot: at('knot'),                        // 5.61  "0 KNOTS" gag
  hand: at('hand'),                        // 6.10
  needle: at('needle'),                    // 7.33  slow-motion stroke
  down: at('down'),                        // 7.87
  up: at('up'),                            // 9.04
  threads: at('threads'),                  // 10.99 freeze + x-ray of one stitch
  lock: at('lock'),                        // 11.48
  cloth: at('cloth'),                      // 12.68
  underneath: at('underneath'),            // 14.48
  plate: at('plate'),                      // 15.93
  open: at('open'),                        // 16.90 casing flies apart (exploded view)
  follow: at('follow'),                    // 18.47
  // THREADS
  first: at('first'),                      // 20.38
  upper: at('upper'),                      // 21.41
  spool: at('spool'),                      // 22.57
  guides: at('guides'),                    // 24.74
  tension: at('tension'),                  // 25.62
  discs: at('discs'),                      // 26.00
  moving: at('moving'),                    // 27.01
  takeup: at('takeup'),                   // 27.41
  reaching: at('reaching'),                // 28.87
  needle2: at('needle', 29),               // 29.29
  under: at('under'),                      // 30.03 dive under the plate
  second: at('second'),                    // 31.11
  waits: at('waits'),                      // 31.83
  bobbin: at('bobbin'),                    // 33.70
  // NEEDLE
  now: at('now'),                          // 34.91 foot on the pedal
  motor: at('motor'),                      // 35.44
  turns: at('turns'),                      // 35.80
  shaft: at('shaft'),                      // 37.14 maestro shaft
  linkages: at('linkages'),                // 38.07
  rotation: at('rotation'),                // 39.32
  rapid: at('rapid'),                      // 40.77
  pushes: at('pushes'),                    // 43.40 hero stitch: needle enters the fabric
  fabric1: at('fabric', 44),               // 44.86
  rise: at('rise'),                        // 46.32
  loop: at('loop'),                        // 48.09
  // HOOK + LOOP
  clever: at('clever'),                    // 50.88
  rotating: at('rotating'),                // 52.00
  hook: at('hook', 52),                    // 52.58
  catches: at('catches'),                  // 53.00 GOTCHA
  carries: at('carries'),                  // 54.13
  bcase: at('case'),                       // 55.21
  bringing: at('bringing'),                // 55.87
  lower: at('lower'),                      // 57.48
  takeup2: at('takeup', 59),              // 59.31
  pulls: at('pulls'),                      // 60.07
  tight: at('tight'),                      // 61.32 YANK
  lock2: at('lock', 62),                   // 63.01
  inside2: at('inside', 63),               // 63.69
  forming: at('forming'),                  // 64.90
  oneStitch: at('stitch', 65),             // 65.50 LOCKSTITCH ✓
  // FEED
  straight: at('straight'),                // 68.64
  look: at('look'),                        // 69.78
  tiny: at('tiny', 70),                    // 70.81
  feedDogs: at('feed'),                    // 72.33 WOOF
  riseDogs: at('rise', 72),                // 73.16
  grip: at('grip'),                        // 74.76
  move: at('move'),                        // 76.03
  controlled: at('controlled'),            // 77.04
  distance: at('distance'),                // 77.59
  out: at('out', 78),                      // 79.16
  presser: at('presser'),                  // 80.20
  holds: at('holds'),                      // 80.74
  cycle: at('cycle'),                      // 82.38
  needleDown: at('needle', 83),            // 83.60
  caught: at('caught'),                    // 84.72
  tightened: at('tightened'),              // 85.70
  moved: at('moved'),                      // 86.95
  // PAYOFF
  just: at('just'),                        // 88.38
  stitches: at('stitches'),                // 90.34
  strong: at('strong'),                    // 91.26
  seam: at('seam'),                        // 91.67
  hear: at('hear'),                        // 93.47
  rattling: at('rattling'),                // 94.43
  remember: at('remember'),                // 95.43
  dance: at('dance'),                      // 96.93
  above: at('above'),                      // 97.69
  below: at('below'),                      // 98.31
  brand: at('animation'),                  // 100.17 AnimationJsx medallion
  end: ch('payoff').end,
};
