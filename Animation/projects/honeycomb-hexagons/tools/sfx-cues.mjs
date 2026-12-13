#!/usr/bin/env node
// Picture-locked SFX cue times, computed with the SAME functions and constants the
// world uses (story/beats.js, world/layout.js, direction/math.js hash) -> audio/sfx-cues.json
import {writeFileSync} from 'node:fs';
import {TIMES as B} from '../story/beats.js';
import {latticeCells, isPantry, hexDistance, PUZZLE} from '../world/layout.js';
import {hash} from '../direction/math.js';

// shape-trial slots (same enumeration as stations.js)
const slots = [];
for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) if (Math.abs(q + r) <= 2) slots.push(Math.abs(q) + Math.abs(r) + Math.abs(q + r));
const circles = slots.map((d, i) => B.circles + d * .12 + hash(i, 1) * .25 + .3);
const misfits = slots.map((d, i) => B.misfits + d * .1 + hash(i, 2) * .3 + .3);
const hexes = slots.map((_, i) => B.hexIn + (18 - i) * ((B.nature1 - B.hexIn) / 19) + .3);
const boardRings = [];
for (let r = -2; r <= 2; r++) for (let q = -2; q <= 2; q++) if (Math.abs(q + r) <= 2) boardRings.push(Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)));
const board = [0, 1, 2].map(d => B.morphBoard + d * .12 + .55);
const cells = latticeCells();
const puzzle = cells.filter(c => hexDistance(c.col, c.row, PUZZLE.col, PUZZLE.row) <= PUZZLE.radius)
  .map(c => B.puzzle + hexDistance(c.col, c.row, PUZZLE.col, PUZZLE.row) * .32 + hash(c.col, c.row, 3) * .2);
const fills = cells.filter(isPantry).map(c => B.pantryFill + (c.x - 1) / 16.5 * 3.1 + hash(c.col, c.row, 5) * .35);
const plips = []; for (const f of fills.sort((a, b) => a - b)) if (!plips.length || f - plips.at(-1) > .2) plips.push(f);
const logoTiles = Array.from({length: 19}, (_, i) => B.logoLift + .2 + hash(i, 7) * 1.4 + 2.0);
const flakes = Array.from({length: 8}, (_, i) => B.waxFlakes - .2 + i * .14 + .55);
const cues = {...B, circleDrops: circles, misfitDrops: misfits, hexClicks: hexes, board, puzzleClicks: puzzle.sort((a, b) => a - b), pantryPlips: plips, logoTiles: logoTiles.sort((a, b) => a - b), flakes,
  logoMorph: B.backdrop - .15, logoCoin: B.backdrop - .15 + .3};  // same constants as stations.js MORPH / coin pop
writeFileSync(new URL('../audio/sfx-cues.json', import.meta.url), JSON.stringify(cues, null, 1) + '\n');
console.log(Object.entries(cues).map(([k, v]) => `${k}:${Array.isArray(v) ? v.length + 'x' : (+v).toFixed(2)}`).join(' '));
