// THE DIRECTOR'S SCRIPT: one entry per narration beat (narration clock; delivery plays it 1.1× faster).
// keys: [t, eye[x,y,z], aim[x,y,z], 'via'?]. Between the last key of one shot and the first key of the
// next, the camera makes a fast eased transfer (establish → enter → reveal; fast transfer → settle).
// Machine front face z = 0, centred on x = 0, 1.85 m tall; the customer stands at (0.02, 0.56) facing it.
// The vend motors sit at the BACK (z ≈ -0.78): the motor beats are shot from behind, the coils and the
// drop path from the front, and the camera swoops over the top in between ("here's the clever part!").
import {TIMES as B} from './beats.js';
import {ANCHORS as A} from '../world/machine.js';

const W = (id, label, kind, keys) => ({id, label, kind, focus: 'aim', keys});
export const SHOTS = [
  // ───────── 1 · HOOK: the mystery box
  W('room', 'Break room · a snack machine', 'wide', [[0, [1.7, 1.45, 2.4], [0, 1.0, 0]], [.95, [1.35, 1.38, 2.0], [.08, 1.02, 0]]]),
  W('coin', 'Coins clink in', 'detail', [[1.45, [.92, 1.18, .44], A.coinSlot], [2.3, [.86, 1.17, .4], A.coinSlot]]),
  W('button', 'One button: B3', 'detail', [[2.75, [.74, 1.33, .36], A.keypad], [2.95, [.71, 1.32, .34], A.keypad]]),
  W('chips', 'The chips behind the glass (over the shoulder)', 'detail', [[3.75, [.18, 1.78, .8], [-.065, 1.41, -.12]], [4.42, [.13, 1.74, .74], [-.065, 1.39, -.12]]]),
  W('freeze', 'It drops! · FREEZE', 'hero', [[4.86, [.07, 1.6, .64], [-.065, 1.27, -.07]], [5.1, [.06, 1.59, .63], [-.065, 1.265, -.07]]]),
  W('locked', 'A locked metal box', 'wide', [[5.9, [-1.3, 1.4, 2.4], [-.05, 1.05, 0]], [7.35, [-1.26, 1.38, 2.3], [-.05, 1.05, 0]]]),
  W('questions', 'Which? How much? Did it fall?', 'wide', [[8.1, [-1.25, 1.28, 2.2], [0, 1.0, 0]], [12.9, [-1.05, 1.22, 1.95], [0, .98, 0]]]),
  // ───────── 2 · OPEN IT UP: transparent casing, exploded view (orbit left → right)
  W('open', 'Casing goes transparent · exploded view', 'wide', [[13.55, [-1.3, 1.5, 2.6], [0, .95, -.4]], [14.45, [.6, 1.6, 2.95], [0, .95, -.4]], [15.45, [2.5, 1.62, .55], [0, .95, -.4]]]),
  // ───────── 3 · PAYMENT
  W('coinpath', 'Coin validator', 'detail', [[16.4, [.9, 1.1, .45], [.3, .98, -.15]], [19.2, [.64, 1.02, .16], A.coinCoils], [21.3, [.6, 1.0, .12], A.coinCoils]]),
  W('reject', 'Fake coin escorted out', 'detail', [[21.75, [.72, .96, .34], [.34, .88, -.06]], [22.65, [.7, .95, .31], [.34, .88, -.06]]]),
  W('bill', 'Bill validator scans', 'detail', [[23.05, [.84, 1.13, .26], [.43, 1.03, -.1]], [24.9, [.8, 1.11, .22], [.43, 1.03, -.1]]]),
  W('card', 'Phone taps the card reader', 'detail', [[25.35, [.66, 1.52, .56], A.card], [27.65, [.62, 1.5, .5], A.card]]),
  W('controller', 'The controller keeps your credit', 'detail', [[28.25, [.88, 1.73, .15], A.board], [32.3, [.82, 1.71, .08], A.board]]),
  // ───────── 4 · SELECT: the tiny office manager
  W('choose', 'Choose B3', 'detail', [[33.0, [.64, 1.31, .46], A.keypad], [34.6, [.6, 1.3, .42], A.keypad]]),
  W('brain', 'Price + stock check', 'detail', [[35.4, [.62, 1.74, .34], A.board], [37.2, [.6, 1.72, .3], A.board], [38.6, [1.0, 1.77, -.2], A.board]]),
  W('motor', 'Power to ONE motor (from behind)', 'detail', [[39.5, [1.0, 2.15, -1.3], [.15, 1.5, -.55]], [40.95, [.2, 1.62, -1.2], A.motorB3], [41.8, [.16, 1.6, -1.12], A.motorB3]]),
  // ───────── 5–7 · SPIRALS (swoop over the top → front)
  W('aisle', 'The giant mechanical supermarket', 'wide', [[42.9, [.95, 2.15, -1.25], [-.05, 1.4, -.55], 'via'], [43.75, [1.45, 2.35, -.3], [-.1, 1.35, -.4], 'via'], [44.6, [.6, 2.0, 1.0], [-.15, 1.32, -.35], 'via'], [45.65, [-.78, 1.55, .55], [-.2, 1.3, -.35]], [47.0, [.02, 1.45, .45], [-.1, 1.36, -.3]]]),
  W('pitch', 'Coil pitch fits the product', 'detail', [[47.45, [.2, 1.32, .42], [-.15, 1.25, -.3]], [48.3, [.18, 1.31, .39], [-.15, 1.25, -.3]]]),
  W('rotates', 'The spiral turns · products advance', 'detail', [[48.85, [.32, 1.64, .42], [-.065, 1.4, -.4]], [50.8, [.28, 1.62, .38], [-.065, 1.4, -.36]]]),
  W('edge', 'HERO · the front snack reaches the edge', 'hero', [[51.95, [-.42, 1.46, .46], [-.065, 1.38, -.15]], [55.9, [-.32, 1.42, .32], [-.065, 1.37, -.12]]]),
  W('fall', 'It drops! (parachute fails)', 'hero', [[56.3, [-.42, 1.4, .5], [-.065, 1.33, -.07]], [56.95, [-.44, 1.26, .56], [-.065, 1.17, -.07]], [57.45, [-.46, .9, .72], [-.065, .68, -.1]]]),
  // ───────── 8 · CHUTE
  W('chute', 'Down the delivery chute', 'detail', [[57.95, [-.2, 1.05, .9], [-.12, .32, -.15]], [59.65, [-.95, .56, .66], [-.1, .27, -.12]]]),
  W('bin', 'Pickup compartment', 'detail', [[60.15, [-.55, .5, .72], A.bin], [61.0, [-.52, .5, .68], A.bin]]),
  // ───────── 9 · IR DROP SENSOR
  W('job', 'One more job: did it arrive?', 'wide', [[61.8, [.62, 1.12, 1.9], [0, .8, -.1]], [66.0, [.55, 1.08, 1.75], [0, .8, -.1]]]),
  W('emitter', 'Infrared emitters', 'detail', [[66.95, [.12, .7, .26], [-.4, .585, -.07]], [67.55, [.1, .69, .23], [-.4, .585, -.07]]]),
  W('beam', 'The beam across the drop path', 'detail', [[68.7, [-.13, .84, 1.6], [-.14, .585, -.07]], [70.15, [-.14, .83, 1.52], [-.14, .585, -.07]]]),
  W('replay', 'Replay: the snack breaks the beam', 'hero', [[70.6, [-.28, 1.05, .82], [-.065, 1.22, -.07]], [71.4, [-.26, .8, .76], [-.065, .64, -.07]], [74.6, [-.2, .72, .62], [-.065, .62, -.07]]]),
  // ───────── 10 · STUCK SNACK
  W('stuck', 'Hanging on for dear life', 'detail', [[75.8, [.56, 1.5, .76], [.22, 1.46, -.2]], [79.6, [.52, 1.48, .7], [.2, 1.44, -.2]]]),
  W('options', 'Retry or restore credit', 'wide', [[80.4, [.62, 1.16, 1.62], [0, 1.0, -.2]], [84.75, [.5, 1.12, 1.45], [0, 1.0, -.2]]]),
  // ───────── 11 · STOCK + COOLING
  W('stock', 'Stock + motor coordination', 'wide', [[85.75, [-1.2, 1.42, 1.78], [-.1, 1.15, -.35]], [86.7, [-1.14, 1.42, 1.66], [-.1, 1.15, -.35]], [88.75, [-1.3, 1.78, -1.55], [-.1, 1.3, -.7]]]),
  W('fridge', 'Refrigerated models: the cooling loop', 'detail', [[89.85, [-1.18, .56, -.32], [-.12, .35, -.65]], [95.0, [-1.02, .6, -.58], [-.12, .36, -.68]]]),
  // ───────── 12–13 · THE TEAM, REASSEMBLE, PICKUP, LOGO
  W('team', 'A little team, all working together', 'wide', [[97.0, [-.95, 1.36, 2.6], [0, 1.0, -.1]], [102.4, [-.8, 1.32, 2.3], [0, 1.0, -.05]]]),
  W('pickup', 'The customer grabs the snack', 'person', [[103.05, [-1.6, .9, 1.4], [-.12, .55, .2]], [104.9, [-1.5, 1.0, 1.5], [-.05, .75, .3]]]),
  W('brand', 'This is AnimationJsx!', 'logo', [[105.75, [-.3, 1.6, 2.45], [.12, 1.62, .45]], [109.5, [-.26, 1.6, 2.3], [.12, 1.62, .45]]]),
];
