// Engineering callouts [text, start, end, anchor (world m) | (S) => anchor, side] and comic speech bubbles
// [text, start, end, anchor | (S) => anchor, shout]. Shared by the picture (world.js → overlay) and the
// sound design (tools/sfx-cues.mjs: a soft tick as each label draws on, a pop for each bubble).
// Each label lands ≈0.1 s before the word that names the part and leaves right after its phrase.
import {TIMES as B, until} from './beats.js';
import {at} from './words.js';
import {ANCHORS as A} from '../world/machine.js';
import * as K from '../world/kinematics.js';
import {N, BED_Y, FAB_TOP, FAB_MID, TAKEUP, HOOK, SPOOL, DOGS} from '../world/layout.js';

const X0 = N[0];
const eye = S => [X0, K.needle(S).eye, 0];
const takeUp = S => [TAKEUP.x, K.takeUpY(S), TAKEUP.z];
const hookTip = S => K.hookPoint(S);
const loopAt = S => [X0, K.needle(S).eye + .0014, -.0026];
const dogTop = S => [DOGS.xs[1], K.dogs(S).y + .0004, DOGS.zc + K.dogs(S).dz];
const freshStitch = S => [X0, FAB_MID, K.holeZ(Math.floor(S - K.PH.done), S)];
export const CALLOUTS = [
  ['NEEDLE', B.needle - .1, until('up') + .25, A.needle, 1],
  ['UPPER THREAD', B.threads - .05, until('cloth') + .1, [X0, FAB_TOP + .0002, -.0195], -1],
  ['BOBBIN THREAD', B.lock - .05, until('cloth') + .1, [X0 + .0006, BED_Y + .0002, -.0225], 1],
  ['NEEDLE PLATE', B.plate - .15, until('plate') + .3, A.plate, 1],
  ['SPOOL', B.spool - .1, until('top') + .2, [SPOOL.x, 1.112, SPOOL.z], 1],
  ['THREAD GUIDES', B.guides - .1, until('guides') + .15, A.guide, -1],
  ['TENSION DISCS', B.tension - .1, until('discs') + .4, A.discs, 1],
  ['TAKE-UP LEVER', B.takeup - .1, until('lever') + .3, takeUp, -1],
  ['NEEDLE EYE', B.reaching - .05, until('needle', 29) + .2, eye, 1],
  ['BOBBIN', B.bobbin - .45, Math.min(until('bobbin', 33) + .4, 34.05), A.bobbin, 1],   // gone before the camera climbs out
  ['CASE TENSION SPRING', B.waits - .1, B.bobbin - .2, A.spring, -1],
  ['MOTOR', B.motor - .1, until('turns') + .3, A.motor, 1],
  ['BELT', B.turns - .05, B.shaft - .25, A.belt, -1],
  ['MAIN SHAFT', B.shaft - .02, until('shaft') + .3, A.shaft, 1],
  ['CRANK + LINK', B.linkages - .1, until('rotation') + .15, A.link, -1],
  ['NEEDLE BAR', until('rotation') + .2, until('motion', 41) + .2, A.needleBar, 1],
  ['LOOP', B.loop - .15, until('underneath', 48) + .45, loopAt, -1],
  ['ROTARY HOOK', B.rotating - .1, B.catches - .1, hookTip, 1],
  ['BOBBIN CASE', at('bobbin', 54) - .15, until('case') + .35, A.case, -1],
  ['TAKE-UP LEVER', B.takeup2 - .1, Math.min(until('tight') + .2, 61.47), takeUp, -1],
  ['INTERLOCK', B.lock2 - .1, until('fabric', 63) + .2, freshStitch, 1],
  ['FEED DOGS', B.feedDogs - .1, until('dogs') + .55, dogTop, 1],
  ['NEEDLE PLATE', at('needle', 73) - .1, until('plate', 73) + .2, [X0 + .006, BED_Y - .0012, -.0035], -1],
  ['PRESSER FOOT', B.presser - .1, B.holds + .15, A.foot, 1],
];
// [text, start, end, anchor, shout, place?]  place = fixed spot index (overlay bubble() tries) for the whole life
export const BUBBLES = [
  ['I\'M RED — THE UPPER THREAD!', B.upper - .05, B.guides - .3, [SPOOL.x, 1.13, SPOOL.z], false],
  ['AND I\'M BLUE — DOWN HERE!', B.second - .1, B.bobbin - .25, [HOOK.cx, BED_Y - .006, HOOK.cz], false, 1],   // pinned below: the CASE TENSION SPRING label arrives mid-line and used to make it jump
  ['AND… A-ONE, A-TWO!', at('main') - .05, B.linkages + .1, [.03, 1.06, 0], true],
  ['GOTCHA!', B.catches - .02, until('loop', 53) + .3, hookTip, true],
  ['WHEEE!', B.carries + .05, until('case') - .05, hookTip, false],
  ['WE\'RE LINKED!', B.lock2 - .05, until('fabric', 63) + .3, freshStitch, false],
  ['WOOF! LEFT, RIGHT…', B.feedDogs + .05, at('needle', 73) - .2, dogTop, true],   // clears before the NEEDLE PLATE label
  ['I\'M OUT!', at('while', 78) - .05, Math.min(until('way') + .2, B.presser - .3), eye, false],   // gone before the foot shot
  ['STAY PUT!', B.holds + .1, until('down', 81) + .25, A.foot, false],   // after the PRESSER FOOT label
];
