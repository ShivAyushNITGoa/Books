// Engineering callouts [text, start, end, anchor (world m), side] and comic speech bubbles
// [text, start, end, anchor | (t) => anchor, shout]. Shared by the picture (world.js → overlay) and the
// sound design (tools/sfx-cues.mjs: a soft tick as each label draws on, a pop for each bubble).
import {TIMES as B} from './beats.js';
import {ANCHORS as A, heroBag, stuckBag} from '../world/machine.js';
import {ROWS, LANES, HERO} from '../world/layout.js';

export const CALLOUTS = [
  ['COIN VALIDATOR', B.validator - .1, B.physical - .2, A.coinCoils, -1],
  ['SENSOR COILS', B.physical - .15, B.reject - .2, [A.coinCoils[0], A.coinCoils[1] + .03, A.coinCoils[2] - .01], -1],
  ['BILL VALIDATOR', B.bills + .05, B.card - .3, A.billScan, -1],
  ['CARD READER', B.card - .2, B.approval - .2, A.card, -1],
  ['CONTROLLER', B.controller - .1, B.signal + .4, A.board, -1],
  ['VEND MOTOR B3', B.motor - .05, B.motor + .75, A.motorB3, 1],
  ['DC MOTOR · ROTOR + STATOR', B.motor + .8, B.shelf + .4, A.motorB3, 1],
  ['GEARBOX → SPIRAL', B.shelf + .1, B.clever - .7, A.gearB3, -1],
  ['METAL SPIRAL', B.spiral - 1.6, B.spiral + .9, A.spiralB3, 1],
  ['TIGHTER COIL · THIN BARS', B.spiral + .95, B.rotates - .3, A.spiralC, 1],
  ['DELIVERY CHUTE', B.slides + .2, B.compartment - .2, A.chute, 1],
  ['PICKUP COMPARTMENT', B.compartment - .15, B.compartment + 1.15, A.bin, 1],
  ['IR EMITTERS', B.infrared - .1, B.beam + .9, A.emitter, 1],
  ['IR RECEIVERS', B.infrared + .45, B.beam + .9, A.receiver, -1],
  ['COMPRESSOR', B.compressor - .1, B.cooling + .3, A.compressor, 1],
  ['CONDENSER · HEAT OUT', B.cooling - .2, B.cold - .9, A.condenser, -1],
  ['EVAPORATOR + FAN', B.cold - 1.4, B.glass - .3, A.fan, 1],
  ['VALIDATORS', B.validators - .1, B.computers - .1, A.coinCoils, -1],
  ['COMPUTER', B.computers - .1, B.motors - .1, A.board, -1],
  ['MOTORS', B.motors - .1, B.spirals - .1, A.motorB3, 1],
  ['SPIRALS', B.spirals - .1, B.sensors - .1, A.spiralB3, 1],
  ['SENSORS', B.sensors - .1, B.together - .1, A.emitter, 1],
];
const bagTop = which => t => { const p = which === 'stuck' ? stuckBag(t) : heroBag('main', t); return p ? [p.x, p.y + .1, p.z] : [LANES[HERO.lane], ROWS.B + .2, -.1]; };
export const BUBBLES = [
  ['HEY! I\'M LEGIT!', B.reject - .15, B.bills + .2, [.38, .86, .02], false],
  ['B3? CHECKING…', B.price - .3, B.selection - .1, [A.board[0], A.board[1] + .1, A.board[2]], false],
  ['MOTOR B3 — SPIN!', B.power - .1, B.motor + .9, [A.board[0], A.board[1] + .1, A.board[2]], true],
  ['UH-OH…', B.edge + .1, B.loses + .9, bagTop('hero'), false],
  ['WHEEEE!', B.drop + .02, B.slides - .1, bagTop('hero'), true],
  ['HOLD ON!!', B.product - .1, B.again - .35, bagTop('stuck'), true],
  ['ANY DAY NOW…', B.product + 1.0, B.again - .2, [A.board[0], A.board[1] + .1, A.board[2]], false],
];
