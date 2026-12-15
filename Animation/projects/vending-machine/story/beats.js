// Every visual beat, locked to the forced-aligned word that motivates it (narration seconds).
// Picture (world.js), overlay (ui/overlay.js), camera (story/shots.js) and sound (tools/sfx-cues.mjs)
// all read these numbers, so a coin clink, a stamp and its word land on the same frame.
import {at, CHAPTERS, WORDS} from './words.js';
/** End time of the first spoken `word` at/after `after` — used so 2D cards leave right after their phrase. */
export function until(word, after = 0) {
  const w = WORDS.find(x => x[1] >= after && x[0].replace(/[^A-Za-z0-9']/g, '').toLowerCase() === word.toLowerCase());
  if (!w) throw new Error(`word ${word} after ${after}`); return w[2];
}

const ch = name => CHAPTERS.find(c => c.name === name);
export const TIMES = {
  // HOOK
  coins: at('coins'),                      // 1.48  coins drop into the slot
  button: at('button'),                    // 2.79  B3 lights up
  drops: at('drops'),                      // 4.70  chips vanish from the shelf…
  land: at('drops') + .62,                 //       …and land in the pickup bin (freeze)
  locked: at('locked'),                    // 5.40  padlock + chains pop on
  which: at('which'), much: at('much'), fell: at('fell'),   // 8.11 / 9.72 / 12.26 question tags
  open: at('open'),                        // 13.42 the casing explodes open
  journey: at('journey'),                  // 15.39 dive inside
  // PAYMENT
  payment: at('payment', 16),              // 17.41
  coinsIn: at('coins', 18),                // 19.13 coin rolls into the validator
  validator: at('validator', 19),          // 20.18
  physical: at('physical'),                // 21.38 sensor coils read the coin
  reject: at('properties') + .55,          // 22.33 fake coin escorted out
  bills: at('bills'),                      // 22.86
  scanned: at('scanned'),                  // 23.31 scan bar sweeps the bill
  card: at('card'),                        // 25.34 phone taps the reader
  approval: at('approval'),                // 26.92 APPROVED
  controller: at('controller', 27),        // 28.22
  signal: at('signal'),                    // 29.75 pulses run to the board
  credit: at('credit', 30),                // 31.37 credit counter
  // SELECT
  choose: at('choose'),                    // 33.15 finger presses B…3
  price: at('price'),                      // 35.51 price card
  selection: at('selection'),              // 36.87 shelf map
  available: at('available'),              // 37.66 IN STOCK
  power: at('power'),                      // 39.49 current leaves the board
  motor: at('motor'),                      // 40.75 the one B3 motor lights
  shelf: at('shelf'),                      // 42.04
  // SPIRAL
  clever: at('clever'),                    // 43.72 fly-through of the shelves
  spiral: at('spiral', 44),                // 47.23
  rotates: at('rotates'),                  // 48.72 motor + gearbox spin
  nudging: at('nudging'),                  // 50.37 products advance
  edge: at('edge'),                        // 53.48 front bag reaches the edge
  loses: at('loses'),                      // 54.35 tips…
  drop: at('drops', 56),                   // 56.49 …and drops (parachute fails)
  slides: at('slides'),                    // 57.58 down the chute
  compartment: at('compartment'),          // 60.05 lands in the pickup bin
  // SENSOR
  job: at('job'),                          // 63.29
  arrived: at('arrived'),                  // 65.84
  infrared: at('infrared'),                // 66.89
  beam: at('beam', 68),                    // 68.52 beams switch on
  falling: at('falling'),                  // 70.63 replay: bag falls through the beams
  interrupts: at('interrupts'),            // 71.43 beams broken
  registers: at('registers'),              // 73.55
  delivery: at('delivery', 74),            // 74.81 DELIVERED stamp
  product: at('product', 75),              // 75.90 a bag hangs on for dear life
  again: at('again'),                      // 78.99 retry spin → drops
  restore: at('restore'),                  // 79.98 credit restored
  design: at('design'),                    // 83.76
  // PAYOFF
  stock: at('stock'),                      // 86.58 stock counter 7 → 6
  coordinates: at('coordinates'),          // 87.36 motors pulse in turn
  refrigerated: at('refrigerated'),        // 89.39
  compressor: at('compressor'),            // 90.95
  cooling: at('cooling'),                  // 91.80 refrigerant loop flows
  cold: at('cold'),                        // 94.52 frost on the drinks
  glass: at('glass'),                      // 96.11
  team: at('team'),                        // 97.11
  validators: at('validators'),            // 97.52
  computers: at('computers'),              // 98.57
  motors: at('motors', 99),                // 99.50
  spirals: at('spirals'),                  // 100.37
  sensors: at('sensors', 100),             // 101.19
  together: at('together'),                // 102.75 casing closes again
  deliver: at('deliver', 103),             // 103.35 customer grabs the snack
  brand: at('Animation', 105),             // 105.59 logo medallion
  end: CHAPTERS.at(-1).end,
};
// Hero lane B3 spiral turns (revolutions) — one per vend
export const SPIN = {
  hook: [TIMES.button + .35, TIMES.drops - .05],           // hook vend (fast)
  main: [TIMES.rotates - .15, TIMES.drop - .02],           // explained vend
};
export const CH = {hook: ch('hook'), payment: ch('payment'), select: ch('select'), spiral: ch('spiral'), sensor: ch('sensor'), payoff: ch('payoff')};
