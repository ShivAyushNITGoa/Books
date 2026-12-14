// Engineering callouts: [text, start, end, anchor (world metres), side]. Shared by the picture
// (world.js → overlay) and the sound design (sfx-cues → a soft UI tick as each label draws on).
import {TIMES as B} from './beats.js';
import {ELEV} from '../world/layout.js';
export const CALLOUTS = [
  ['DOOR SENSOR', B.doorSensor, 35.3, [-.62, 1.5, -.06], 1],
  ['INFRARED BEAMS', B.infrared + .8, 39.6, [-.2, .7, -.11], 1],
  ['EMITTERS', 39.9, 42.2, [-.6, 1.25, -.06], 1],
  ['RECEIVERS', 42.4, 44.7, [.6, 1.25, -.06], -1],
  ['30 INFRARED BEAMS', B.multiple + .3, 69.2, [ELEV.B.x - .35, 1.35, -.11], 1],
  ['LIGHT CURTAIN', B.curtain, 72.7, [ELEV.B.x - .2, 1.6, -.11], 1],
  ['DOOR OPERATOR', B.monitors + .6, 107.6, [ELEV.C.x + .78, 2.78, -.3], -1],
  ['RESISTANCE!', B.resistance, 111.9, [ELEV.C.x, 1.05, -.11], 1],
  ['CONTROLLER', B.controller, 115.2, [ELEV.C.x - .48, 2.86, -.25], 1],
  ['MECHANICAL SAFETY EDGE', B.edges + .1, 148.6, [ELEV.D.x - .13, 1.0, -.08], 1],
  ['DOOR-OPEN BUTTON', B.button, 160.6, [ELEV.D.x + .97, 1.08, -.91], -1],
  ['SAFETY SENSORS', 167.6, 171.3, [-.2, .9, -.11], 1],
  ['DOOR CONTROLLER', 171.9, 175.5, [-.48, 2.86, -.25], 1],
  ['LIGHT CURTAIN', 176.4, 180.4, [ELEV.B.x - .2, 1.6, -.11], 1],
];
