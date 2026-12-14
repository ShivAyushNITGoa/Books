// THE DIRECTOR'S SCRIPT: one entry per narration beat.
// keys: [t, eye[x,y,z], aim[x,y,z], 'via'?] on the delivered clock. Between the last key of
// one shot and the first key of the next, the camera makes a fast eased transfer
// with the lens already swinging to the next subject (establish → enter → reveal;
// fast transfer → readable settle). `focus` must stay framed while settled.
// Elevators: D x=-8 (vintage), A x=0 (hero), B x=5 (light curtain), C x=10 (operator).
import {TIMES as B} from './beats.js';

const D = -8, Bx = 5, C = 10;
export const SHOTS = [
  // ───────── HOOK: elevator A
  {id: 'lobby', label: 'Lobby · doors start closing', kind: 'wide', focus: [0, 1.3, 0], keys: [
    [0, [-1.6, 2.1, 8.4], [0, 1.35, 0]], [2.6, [-1.15, 1.75, 5.7], [0, 1.25, 0]]]},
  {id: 'hand', label: 'Dramatic hand · freeze', kind: 'hand', focus: [0, 1.25, -.1], keys: [
    [3.4, [-1.0, 1.5, 1.45], [0, 1.2, -.08]], [5.0, [-.88, 1.46, 1.3], [0, 1.2, -.08]]]},
  {id: 'boom', label: 'BOOM · doors reopen', kind: 'door', focus: [0, 1.3, 0], keys: [
    [5.7, [-1.2, 1.6, 3.8], [0, 1.3, 0]], [9.4, [-.9, 1.58, 3.4], [0, 1.3, 0]]]},
  {id: 'eyes', label: 'Does it have eyes?', kind: 'face', focus: [0, 2.62, .05], keys: [
    [10.3, [.25, 2.32, 2.05], [0, 2.55, 0]], [12.7, [.15, 2.38, 1.8], [0, 2.56, 0]]]},
  {id: 'guard', label: 'Tiny security guard', kind: 'face', focus: [.47, 2.62, .08], keys: [
    [13.4, [.9, 2.4, 1.2], [.46, 2.58, 0]], [18.6, [.82, 2.42, 1.06], [.46, 2.6, 0]]]},
  {id: 'system', label: 'A clever little safety system', kind: 'door', focus: [0, 1.3, 0], keys: [
    [19.5, [-.85, 1.65, 4.1], [0, 1.3, 0]], [26.3, [-.6, 1.6, 3.6], [0, 1.3, 0]]]},
  {id: 'hug', label: "World's worst hug", kind: 'person', focus: [0, 1.2, -.08], keys: [
    [27.0, [.95, 1.5, 2.8], [0, 1.25, -.1]], [28.2, [.88, 1.5, 2.65], [0, 1.25, -.1]]]},
  // ───────── SENSOR: the invisible bodyguard on A
  {id: 'entrance', label: 'Look closely at the entrance', kind: 'door', focus: [0, 1.2, -.1], keys: [
    [29.2, [1.3, 1.6, 3.3], [0, 1.2, -.1]], [32.6, [.85, 1.45, 2.55], [-.1, 1.2, -.1]]]},
  {id: 'sensor', label: 'The door sensor', kind: 'detail', focus: [-.6, 1.3, -.08], keys: [
    [33.3, [-.12, 1.35, 1.15], [-.6, 1.25, -.1]], [35.0, [-.18, 1.33, 1.05], [-.6, 1.25, -.1]]]},
  {id: 'beams', label: 'Infrared beams · laser tripwires', kind: 'door', focus: [0, 1.0, -.11], keys: [
    [35.9, [1.05, 1.3, 2.5], [0, 1.0, -.11]], [44.8, [.72, 1.22, 2.05], [0, 1.0, -.11]]]},
  {id: 'walk', label: 'You walk through · beams break', kind: 'door', focus: [.2, 1.1, .1], keys: [
    [45.6, [2.0, 1.55, 3.9], [.3, 1.1, .2]], [51.6, [1.75, 1.5, 3.5], [.15, 1.1, .1]]]},
  {id: 'wait', label: "WAIT! SOMETHING'S THERE!", kind: 'face', focus: [0, 2.2, 0], keys: [
    [52.4, [.5, 2.0, 3.5], [0, 2.12, 0]], [56.6, [.45, 2.0, 3.3], [0, 2.12, 0]]]},
  {id: 'confetti', label: 'Congratulations!', kind: 'wide', focus: [0, 1.5, 0], keys: [
    [57.3, [.95, 1.75, 4.1], [0, 1.55, 0]], [60.9, [.8, 1.7, 3.8], [0, 1.5, 0]]]},
  {id: 'robots', label: 'Take that, robots!', kind: 'person', focus: [0, 1.35, -.08], keys: [
    [61.6, [.5, 1.5, 2.0], [0, 1.32, -.08]], [63.5, [.45, 1.5, 1.85], [0, 1.32, -.08]]]},
  // ───────── CURTAIN: elevator B
  {id: 'toB', label: 'Multiple beams · elevator B', kind: 'door', focus: [Bx, 1.3, 0], keys: [
    [64.9, [Bx + 1.4, 1.9, 5.4], [Bx, 1.3, 0]], [68.7, [Bx + 1.1, 1.8, 4.6], [Bx, 1.25, 0]]]},
  {id: 'curtain', label: 'A light curtain', kind: 'door', focus: [Bx, 1.05, -.11], keys: [
    [69.7, [Bx + .75, 1.38, 2.55], [Bx, 1.05, -.11]], [72.3, [Bx + .65, 1.32, 2.35], [Bx, 1.0, -.11]]]},
  {id: 'ball', label: 'Low objects too', kind: 'detail', focus: [Bx, .3, -.1], keys: [
    [72.95, [Bx + .8, .62, 1.75], [Bx + .05, .28, -.1]], [74.5, [Bx + .7, .6, 1.6], [Bx + .05, .28, -.1]]]},
  {id: 'scan', label: 'A person? A suitcase? Detected!', kind: 'door', focus: [Bx, 1.05, 0], keys: [
    [75.2, [Bx + 1.25, 1.55, 3.75], [Bx, 1.05, 0]], [80.4, [Bx + 1.1, 1.5, 3.4], [Bx, 1.05, 0]]]},
  {id: 'bags', label: 'Twelve shopping bags', kind: 'door', focus: [Bx, 1.15, 0], keys: [
    [81.1, [Bx + .95, 1.6, 3.15], [Bx, 1.15, 0]], [86.3, [Bx + .8, 1.55, 2.9], [Bx, 1.12, 0]]]},
  {id: 'ghost', label: "Invisible guard · no lunch breaks", kind: 'person', focus: [Bx + .3, 1.2, .45], keys: [
    [87.2, [Bx + 1.0, 1.6, 4.3], [Bx + .3, 1.25, .4]], [93.3, [Bx + .9, 1.55, 3.9], [Bx + .35, 1.22, .4]]]},
  // ───────── BACKUP: elevator C
  {id: 'slip', label: 'An umbrella slips past the beams', kind: 'door', focus: [C, 1.0, -.1], keys: [
    [94.7, [C - 1.35, 1.4, 2.6], [C + .1, 1.0, -.1]], [102.9, [C - 1.05, 1.35, 2.1], [C + .1, 1.0, -.1]]]},
  {id: 'operator', label: 'Door operator feels the resistance', kind: 'door', focus: [C, 2.0, -.1], keys: [
    [103.7, [C - .9, 2.2, 3.15], [C, 2.0, -.1]], [115.0, [C - .75, 2.15, 2.95], [C, 1.95, -.1]]]},
  {id: 'layers', label: 'Another layer of protection', kind: 'door', focus: [C + .4, 1.4, 0], keys: [
    [115.8, [C + 1.6, 1.7, 4.4], [C + .4, 1.4, 0]], [118.6, [C + 1.4, 1.65, 4.1], [C + .5, 1.35, .2]]]},
  {id: 'plans', label: 'Backup plans for its backup plans', kind: 'board', focus: [C + 1.55, 1.3, 1.3], keys: [
    [119.4, [C + 1.1, 1.55, 3.65], [C + 1.45, 1.28, 1.2]], [124.3, [C + 1.15, 1.52, 3.4], [C + 1.45, 1.28, 1.2]]]},
  {id: 'keys', label: "Can't remember where I put my keys", kind: 'person', focus: [8.8, 1.45, 2.1], keys: [
    [124.95, [9.35, 1.7, 3.75], [8.8, 1.45, 2.1]], [127.95, [9.3, 1.68, 3.55], [8.8, 1.45, 2.1]]]},
  // ───────── TWIST: elevator D (vintage)
  {id: 'wave', label: 'Waved your hand · doors keep closing', kind: 'door', focus: [D, 1.3, .4], keys: [
    [130.65, [D + 1.5, 1.65, 5.0], [D, 1.25, .3]], [135.6, [D + 1.3, 1.6, 4.4], [D, 1.25, .2]]]},
  {id: 'notToday', label: 'NOT TODAY, HUMAN!', kind: 'face', focus: [D, 2.8, .1], keys: [
    [136.25, [D + .45, 2.3, 2.7], [D, 2.55, 0]], [140.6, [D + .4, 2.3, 2.5], [D, 2.55, 0]]]},
  {id: 'older', label: 'Older systems', kind: 'wide', focus: [D, 1.6, 0], keys: [
    [141.4, [D + 1.8, 1.75, 4.9], [D, 1.6, 0]], [143.8, [D + 1.6, 1.7, 4.6], [D, 1.55, 0]]]},
  {id: 'edge', label: 'Mechanical safety edge', kind: 'detail', focus: [D, .6, -.1], keys: [
    [144.6, [D + .7, .95, 1.55], [D, .62, -.1]], [150.1, [D + .6, .92, 1.42], [D, .62, -.1]]]},
  {id: 'never', label: 'NEVER rely on your hand', kind: 'person', focus: [D, 1.4, 1.0], keys: [
    [151.0, [D + 1.0, 1.75, 4.3], [D, 1.6, .9]], [154.7, [D + .9, 1.75, 4.1], [D, 1.6, .9]]]},
  {id: 'button', label: 'Use the door-open button', kind: 'detail', focus: [D + .97, 1.15, -.91], keys: [
    // enters AFTER the hero, aimed at the back-left of the car (the hero steps right, out of frame), then swings to the button
    [155.8, [D - .4, 1.75, 1.7], [D + .15, 1.35, -1.4], 'via'], [156.8, [D - .36, 1.6, -.3], [D + 1.0, 1.3, -1.7], 'via'],   // follows the hero toward the panel (was 1 s of bare back wall)
    [158.45, [D - .62, 1.5, -1.62], [D + 3.35, .63, .15]], [160.1, [D - .55, 1.5, -1.55], [D + 3.4, .63, .2]]]},
  // ───────── PAYOFF: the bank, recap, the friends gag, the logo car
  {id: 'recap', label: 'So why? · the whole bank', kind: 'wide', focus: [-1.5, 1.6, 0], keys: [
    [161.25, [D - .1, 1.5, -.8], [D + .65, 1.25, -2.0], 'via'], [162.6, [D + .05, 1.6, 1.3], [D + .5, 1.4, -1.8], 'via'],
    [164.3, [-4.8, 2.5, 8.6], [-1.5, 1.55, 0]], [166.9, [-3.6, 2.4, 8.0], [-1.0, 1.55, 0]]]},
  {id: 'sensorsA', label: 'Safety sensors detect objects', kind: 'door', focus: [0, 1.15, -.1], keys: [
    [167.7, [.95, 1.7, 4.5], [0, 1.2, -.1]], [171.0, [.8, 1.65, 4.1], [0, 1.2, -.1]]]},
  {id: 'controllerA', label: 'The door controller', kind: 'detail', focus: [0, 2.7, -.15], keys: [
    [171.9, [.55, 2.3, 3.0], [0, 2.6, -.15]], [175.4, [.45, 2.3, 2.8], [0, 2.6, -.15]]]},
  {id: 'curtains', label: 'Light curtains & other arrangements', kind: 'door', focus: [Bx, 1.2, -.1], keys: [
    [176.4, [Bx + .9, 1.65, 4.1], [Bx, 1.2, -.1]], [180.4, [Bx + .75, 1.6, 3.8], [Bx, 1.2, -.1]]]},
  {id: 'dummy', label: 'YOU becoming part of the door', kind: 'door', focus: [0, 1.1, -.1], keys: [
    [181.6, [1.05, 1.45, 3.0], [0, 1.1, -.1]], [185.4, [.95, 1.45, 2.8], [0, 1.1, -.1]]]},
  {id: 'magic', label: "It's not magic, it's engineering", kind: 'door', focus: [0, 1.4, 0], keys: [
    [186.0, [-.75, 1.65, 3.7], [0, 1.4, 0]], [191.2, [-.6, 1.6, 3.4], [0, 1.4, 0]]]},
  {id: 'friends', label: 'Better at noticing you than your friends', kind: 'group', focus: [.95, 1.5, 1.4], keys: [
    [192.0, [-.3, 1.85, 5.9], [.95, 1.5, 1.4]], [196.3, [-.2, 1.82, 5.5], [.95, 1.5, 1.4]]]},
  {id: 'logo', label: 'Stay curious with Mr. Syn', kind: 'logo', focus: [0, 1.42, -2.4], keys: [
    [197.3, [0, 1.55, 2.8], [0, 1.47, -2.4]], [201.88, [0, 1.5, 1.6], [0, 1.45, -2.4]]]},
];

// Per-shot lens distance multipliers (eye pushed back along its own line of sight).
export const WIDEN = {};
for (const shot of SHOTS) {
  const s = WIDEN[shot.id]; if (!s) continue;
  shot.keys = shot.keys.map(([t, eye, aim, tag]) => [t, eye.map((v, i) => aim[i] + (v - aim[i]) * s), aim, ...(tag ? [tag] : [])]);
}
