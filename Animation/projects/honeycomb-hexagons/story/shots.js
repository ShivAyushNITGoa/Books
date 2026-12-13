// THE DIRECTOR'S SCRIPT — one entry per narration beat.
// keys: [t, eye[x,y,z], aim[x,y,z]] on the delivered clock. Between the last key of
// one shot and the first key of the next the camera makes a fast eased transfer
// with the lens already swinging to the next subject (establish → enter → reveal;
// fast transfer → readable settle). `focus` must stay framed while settled.
import {TIMES as B} from './beats.js';
import {STATIONS as S, DECK_Y as Y, LEAF, LOGO, PUZZLE, BUILD, cellCenter} from '../world/layout.js';

const [px, py] = cellCenter(PUZZLE.col, PUZZLE.row);
const [bx, by] = cellCenter(BUILD.col, BUILD.row);
const [nx, ny] = cellCenter(16, 39);

export const SHOTS = [
  // ───────── HOOK
  {id: 'meadow', label: 'Meadow oak · wild colony', kind: 'wide', focus: [10, 205, 0], keys: [
    [0, [46, 150, 300], [8, 206, 0]], [1.55, [24, 213, 62], [8, 210, 0]]]},
  {id: 'comb', label: 'Perfect little hexagons', kind: 'comb', focus: [6.5, 214, .6], keys: [
    [B.honeycombs + .1, [13, 214.2, 17], [8, 212.6, 0]], [B.hookWave + .75, [8.2, 214.6, 7.4], [6.4, 214, .4]]]},
  {id: 'architect', label: 'Architect bee examines the comb', kind: 'person', focus: [-41.0, Y + 1.15, .15], keys: [
    [B.seriously + .55, [-38.3, Y + 2.1, 5.1], [-41.0, Y + 1.05, .1]], [B.geometry - .1, [-39.2, Y + 1.85, 4.0], [-41.3, Y + 1.15, .2]]]},
  {id: 'cap', label: 'Architecture school? (cap drops)', kind: 'face', focus: [-41.85, Y + 1.4, .45], keys: [
    [B.capDrop - .3, [-39.95, Y + 1.62, 3.05], [-41.8, Y + 1.38, .4]], [10.2, [-40.15, Y + 1.66, 2.75], [-41.85, Y + 1.4, .45]]]},
  // ───────── MYSTERY
  {id: 'trials', label: 'Shape trials: circles, squares, triangles', kind: 'tray', focus: [-30.1, Y + .85, .1], keys: [
    [B.circles + .45, [-29.3, Y + 4.7, 4.6], [-30.05, Y + .95, -.15]], [B.hexIn - .2, [-30.5, Y + 4.4, 4.3], [-30.1, Y + .95, -.1]],
    [B.calcPush - .75, [-30.9, Y + 4.0, 3.8], [-30.1, Y + .95, -.05]]]},
  {id: 'calc', label: "Bees don't need calculators", kind: 'person', focus: [-28.3, Y + 1.05, .1], keys: [
    [B.calcPush + .05, [-26.7, Y + 2.55, 4.3], [-28.3, Y + 1.05, .05]], [B.why - .45, [-26.2, Y + 2.2, 4.9], [-28.3, Y + .7, .4]]]},
  // ───────── REVEAL
  {id: 'board', label: 'Why hexagons? Gaps vanish', kind: 'board', focus: [-18.5, Y + 2.3, -1.3], keys: [
    [B.why + .6, [-18.35, Y + 2.45, 6.2], [-18.6, Y + 2.15, -1.2]], [B.morphBoard - .3, [-18.45, Y + 2.35, 5.0], [-18.5, Y + 2.15, -1.3]],
    [B.puzzle - .85, [-18.5, Y + 2.3, 4.5], [-18.5, Y + 2.15, -1.35]]]},
  {id: 'puzzle', label: 'A giant natural puzzle', kind: 'comb', focus: [px, py, .6], keys: [
    [B.puzzle + .35, [px + .8, py + .6, 10.4], [px, py, .3]], [B.storage - 1.25, [px + .4, py + .4, 9.2], [px, py, .3]]]},
  {id: 'meter', label: 'Same storage, least wax', kind: 'board', focus: [-8.4, Y + 1.5, -.2], keys: [
    [B.storage - .3, [-8.2, Y + 4.1, 6.6], [-8.45, Y + 1.55, -.1]], [B.important - .45, [-8.6, Y + 3.7, 5.8], [-8.5, Y + 1.5, -.15]]]},
  {id: 'wax', label: 'Making wax takes energy', kind: 'person', focus: [1.2, Y + 1.0, .1], keys: [
    [B.important + .25, [1.7, Y + 2.0, 6.8], [1.1, Y + 1.05, .1]], [B.eatHoney + .9, [1.45, Y + 1.7, 4.6], [1.0, Y + 1.05, .2]],
    [B.energy + .2, [2.0, Y + 1.75, 5.2], [1.55, Y + 1.15, .0]]]},
  {id: 'pantry', label: 'The biggest pantry', kind: 'comb', focus: 'aim', keys: [
    [B.pantryFill + .35, [5.6, 219.8, 9.6], [6.4, 218.4, 0]], [B.pantry + .2, [10.4, 217.6, 8.0], [10.6, 217.0, 0]],
    [B.wait - .9, [15.2, 217.3, 7.4], [15.0, 216.9, .2]]]},
  // ───────── TWIST
  {id: 'wait', label: 'But wait…', kind: 'face', focus: [19.0, 217.6, 2.4], keys: [
    [B.wait + .05, [17.2, 217.6, 6.5], [18.7, 217.3, 1.9]], [B.wait + 1.05, [17.4, 217.6, 6.1], [18.8, 217.35, 2.0]]]},
  {id: 'ruler', label: 'No tiny rulers', kind: 'person', focus: [12, Y + 1.05, 0], keys: [
    [B.wait + 1.85, [15.8, Y - .6, 12.5], [12.1, Y + .8, 0], 'via'], [B.ruler - .4, [13.3, Y + 2.55, 4.7], [12.0, Y + 1.15, 0]], [B.rulerNo + .25, [12.9, Y + 2.25, 3.9], [12.0, Y + 1.15, .05]]]},
  {id: 'build', label: 'Bees build round wax cells', kind: 'macro', focus: [bx, by, .4], keys: [
    [B.buildCells + 1.0, [12.0, by + 1.5, 8.6], [10.4, by + .1, 0]], [B.warmWax - .4, [11.0, by + 1.0, 5.6], [10.2, by, .2]],
    [B.hexSettle - .2, [10.45, by + .5, 3.9], [10.05, by, .3]], [B.natureEng - .4, [10.7, by + .7, 4.6], [10.1, by + .05, .3]]]},
  {id: 'nature', label: 'Nature does the engineering', kind: 'comb', focus: [bx - 1, by + .6, .6], keys: [
    [B.natureEng + .6, [13.0, by + 2.6, 11.5], [9.4, by + 1.0, 0]], [B.payoff - .1, [14.0, by + 3.2, 13.0], [9.2, by + 1.2, 0]]]},
  // ───────── PAYOFF
  {id: 'reveal', label: 'Pull back: the giant comb', kind: 'wide', focus: [12, 206, 0], keys: [
    [B.payoff + 1.7, [58, 213, 74], [14, 206, 0]]]},
  {id: 'pose', label: 'Architect bee poses beside it', kind: 'person', focus: [37.6, 206.0, 1.4], keys: [
    [B.payoff + 2.8, [41.9, 206.6, 4.3], [35.2, 205.95, .7]], [B.rooms - 1.05, [42.1, 206.65, 4.7], [35.3, 205.95, .7]]]},
  {id: 'rooms', label: 'Tiny rooms filled with honey', kind: 'face', focus: [nx + .6, ny - .3, .7], keys: [
    [B.rooms + .2, [25.7, ny + .4, 4.7], [nx + .6, ny - .3, .6]], [B.efficient - .4, [25.4, ny + .3, 4.0], [nx + .6, ny - .3, .6]]]},
  {id: 'efficient', label: 'An incredibly efficient structure', kind: 'wide', focus: [10, 205, 0], keys: [
    [B.efficient + .9, [18, 207, 66], [10, 205, 0]], [B.teamwork - .35, [17, 206.5, 60], [10, 205, 0]]]},
  {id: 'team', label: 'Wings and teamwork', kind: 'group', focus: [17.6, 196.2, 3.2], keys: [
    [B.teamwork + .5, [22, 199, 15.5], [17.6, 196.2, 3]], [B.loan - .7, [21.0, 198.6, 13.4], [17.6, 196.2, 3]]]},
  {id: 'loan', label: 'No student loan debt', kind: 'face', focus: [37.95, 206.6, 1.5], keys: [
    [B.loan + .5, [40.5, 206.3, 5.2], [37.7, 205.85, 1.5]], [B.smart - .2, [40.3, 206.25, 4.8], [37.7, 205.9, 1.5]]]},
  // ───────── ENDING
  {id: 'smart', label: 'Nature builds smart (golden hour)', kind: 'wide', focus: [8, 206, 0], keys: [
    [B.smart + 1.7, [80, 178, 196], [6, 208, 0]], [B.logoLift + .2, [62, 188, 150], [8, 207, 6]]]},
  {id: 'logo', label: 'Cells become the Mr. Syn logo', kind: 'logo', focus: [LOGO.x, LOGO.y + .9, LOGO.z], keys: [
    [B.logoLift + 2.3, [12, 207.4, 44], [10, 206.4, 10]], [B.logoDone + .1, [10, 207.0, 31.6], [10, 206.4, 15]],
    [B.end, [10, 206.95, 30.6], [10, 206.4, 15]]]},
];

// Wider framing for the establishing / wide beats and the cramped medium beats (rev 2 notes:
// "a bit more zoom out"). Each key's eye is pushed back along its own line of sight, so the
// composition and the subject stay the same, only the lens distance grows.
export const WIDEN = {meadow: 1.2, reveal: 1.18, efficient: 1.55, smart: 1.12, board: 1.12, meter: 1.1, trials: 1.08, nature: 1.12, team: 1.12, puzzle: 1.08};
for (const shot of SHOTS) {
  const s = WIDEN[shot.id]; if (!s) continue;
  shot.keys = shot.keys.map(([t, eye, aim, tag]) => [t, eye.map((v, i) => aim[i] + (v - aim[i]) * s), aim, ...(tag ? [tag] : [])]);
}

