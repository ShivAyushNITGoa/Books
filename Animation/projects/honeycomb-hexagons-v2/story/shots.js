// Narration-Driven Shot List (Project Pigeon subject-space grammar: [t, dist, bearing°, elev°, lift])
import { ZONES } from '../world/layout.js';

export const DURATION = 82.155;

export const P = {
  meadowWide: [ZONES.meadow.x, 2.2, ZONES.meadow.z],
  comb1:      [ZONES.meadow.x + 0.2, 2.55, ZONES.meadow.z],
  bee1:       [ZONES.meadow.x - 1.1, 2.45, ZONES.meadow.z + 1.35],
  geomCirc:   [ZONES.geometry.x - 1.5, 2.1, ZONES.geometry.z],
  geomHex:    [ZONES.geometry.x + 1.4, 2.0, ZONES.geometry.z],
  calc:       [ZONES.geometry.x + 2.5, 1.5, ZONES.geometry.z + 0.75],
  pantry:     [ZONES.pantry.x, 2.6, ZONES.pantry.z],
  waxLab:     [ZONES.waxLab.x, 2.65, ZONES.waxLab.z],
  bee5:       [ZONES.cathedral.x, 1.9, ZONES.cathedral.z + 1.8],
  cathedral:  [ZONES.cathedral.x, 3.0, ZONES.cathedral.z - 1.0],
  plazaLogo:  [ZONES.plaza.x, 3.2, ZONES.plaza.z],
};

export const SHOTS = [
  { id: 'meadow',    start: 0.00,  end: 3.00,  focus: P.meadowWide, keys: [[0.00, 15.0, -26, 20, -0.4], [3.00, 8.2, -14, 12, -0.3]] },
  { id: 'comb1',     start: 3.00,  end: 5.40,  focus: P.comb1,      keys: [[3.00, 5.4, 16, 8, -0.25],   [5.40, 4.2, 6, 4, -0.25]] },
  { id: 'bee1',      start: 5.40,  end: 9.56,  focus: P.bee1,       keys: [[5.40, 3.4, -24, 6, -0.2],   [9.56, 2.8, -10, -2, -0.2]] },
  { id: 'circles',   start: 9.56,  end: 13.50, focus: P.geomCirc,   keys: [[9.56, 6.8, -16, 12, -0.35], [13.50, 4.8, -6, 6, -0.35]] },
  { id: 'hexsnap',   start: 13.50, end: 16.80, focus: P.geomHex,    keys: [[13.50, 5.6, 14, 8, -0.35],  [16.80, 4.4, 4, 4, -0.35]] },
  { id: 'calc',      start: 16.80, end: 19.64, focus: P.calc,       keys: [[16.80, 3.8, 18, 10, -0.2],  [19.64, 3.0, 10, 6, -0.2]] },
  { id: 'pantry',    start: 19.64, end: 38.77, focus: P.pantry,     keys: [[19.64, 9.8, -20, 10, -0.5], [38.77, 8.6, 10, 4, -0.5]] },
  { id: 'waxRound',  start: 38.77, end: 47.00, focus: P.waxLab,     keys: [[38.77, 7.2, -16, 8, -0.3],  [47.00, 5.4, -6, 4, -0.3]] },
  { id: 'waxMorph',  start: 47.00, end: 58.96, focus: P.waxLab,     keys: [[47.00, 5.2, 6, 4, -0.3],    [58.96, 4.2, -10, 0, -0.3]] },
  { id: 'bee5',      start: 58.96, end: 64.50, focus: P.bee5,       keys: [[58.96, 4.2, -16, 6, -0.25], [64.50, 5.0, -6, 2, -0.25]] },
  { id: 'cathedral', start: 64.50, end: 73.48, focus: P.cathedral,  keys: [[64.50, 10.5, 12, 8, -0.45], [73.48, 14.0, 0, 2, -0.45]] },
  { id: 'outro',     start: 73.48, end: 82.16, focus: P.plazaLogo,  keys: [[73.48, 9.6, -14, 8, -0.35], [82.16, 8.4, 0, 2, -0.35]] },
];
