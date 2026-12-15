// Engineering callouts [text, start, end, anchor (world m), side] and comic speech bubbles
// [text, start, end, anchor | (t) => anchor, shout]. Shared by the picture (world.js → overlay) and the
// sound design (tools/sfx-cues.mjs: a soft tick as each label draws on, a pop for each bubble).
import {TIMES as B, until} from './beats.js';
import {at} from './words.js';
import {ANCHORS as A, heroBag, stuckBag} from '../world/machine.js';
import {ROWS, LANES, HERO} from '../world/layout.js';

// Each label appears on the word that names the part (≈0.1 s early so it is fully drawn on the word) and
// leaves right after that phrase ends (until(word) + ~0.25 s) — the picture explains, it never lingers.
export const CALLOUTS = [
  ['COIN VALIDATOR', B.validator - .1, B.physical - .15, A.coinCoils, -1],                        // "a validator that checks"
  ['SENSOR COILS', B.physical - .1, until('properties') - .05, [A.coinCoils[0], A.coinCoils[1] + .03, A.coinCoils[2] - .01], -1],   // "physical properties"
  ['BILL VALIDATOR', B.bills - .05, until('validator', 24) + .2, A.billScan, -1],                 // "Bills … bill validator"
  ['CARD READER', B.card - .1, until('reader') + .35, A.card, -1],                                // "card reader"
  ['CONTROLLER', B.controller - .1, until('signal') + .25, A.board, -1],                          // "controller receives the payment signal"
  ['VEND MOTOR B3', B.motor - .1, until('motor', 40) + .4, A.motorB3, 1],                          // "one tiny motor"
  ['GEARBOX → SPIRAL', until('motor', 40) + .45, until('shelf') + .25, A.gearB3, -1],             // "behind the correct shelf"
  ['METAL SPIRAL', B.spiral - .45, until('spiral', 47) - .25, A.spiralB3, 1],                      // "a metal spiral"
  ['TIGHTER COIL · THIN BARS', until('spiral', 47) - .2, B.rotates - .1, A.spiralC, 1],            // pitch shot (spiral pitch fits the product)
  ['DELIVERY CHUTE', at('delivery', 58) - .1, until('chute') + .35, A.chute, 1],                   // "a delivery chute"
  ['PICKUP COMPARTMENT', at('pickup', 59) - .1, until('compartment') + .3, A.bin, 1],              // "pickup compartment"
  ['IR EMITTERS', B.infrared - .1, until('beam', 68) + .15, A.emitter, 1],                         // "infrared sensor can send a beam"
  ['IR RECEIVERS', until('beam', 68) + .15, until('path') + .2, A.receiver, -1],                    // "across the drop path"
  ['COMPRESSOR', B.compressor - .1, until('compressor') + .25, A.compressor, 1],                   // "a compressor"
  ['CONDENSER · HEAT OUT', B.cooling - .1, until('system', 92) + .2, A.condenser, -1],            // "and cooling system"
  ['EVAPORATOR + FAN', until('system', 92) + .25, until('cold', 94) + .25, A.fan, 1],              // "keep drinks … cold"
  ['VALIDATORS', B.validators - .1, B.computers - .1, A.coinCoils, -1],
  ['COMPUTER', B.computers - .1, B.motors - .1, A.board, -1],
  ['MOTORS', B.motors - .1, B.spirals - .1, A.motorB3, 1],
  ['SPIRALS', B.spirals - .1, B.sensors - .1, A.spiralB3, 1],
  ['SENSORS', B.sensors - .1, until('sensors', 100) + .3, A.emitter, 1],
];
const bagTop = which => t => { const p = which === 'stuck' ? stuckBag(t) : heroBag('main', t); return p ? [p.x, p.y + .1, p.z] : [LANES[HERO.lane], ROWS.B + .2, -.1]; };
export const BUBBLES = [
  ['HEY! I\'M LEGIT!', B.reject - .15, B.bills - .02, [.38, .86, .02], false],
  ['B3? CHECKING…', B.price - .3, B.selection - .1, [A.board[0], A.board[1] + .1, A.board[2]], false],
  ['MOTOR B3 — SPIN!', B.power - .1, B.motor + .9, [A.board[0], A.board[1] + .1, A.board[2]], true],
  ['UH-OH…', B.edge + .1, B.loses + .9, bagTop('hero'), false],
  ['WHEEEE!', B.drop + .02, B.drop + .5,   // clears before the PARACHUTE FAIL stamp slams in
    bagTop('hero'), true],
  ['HOLD ON!!', B.product - .1, B.again - .35, bagTop('stuck'), true],
  ['ANY DAY NOW…', B.product + 1.0, B.again - .2, [A.board[0], A.board[1] + .1, A.board[2]], false],
];
