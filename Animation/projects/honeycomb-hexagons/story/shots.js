// Narration-driven shot list following the pigeon-missile house grammar:
// establish -> enter -> reveal; fast transfer -> settle.
// Keys are in subject-space: [t, distance (m), bearing (deg), elevation (deg), lift (m)]
// Bearing 0 = due south (+z) looking north (-z); +90 = east (+x).

export const DURATION = 82.155;

// World focus points (one continuous world map, metres)
export const P = {
  valley:    [0.0, 0.2, 2.0],
  comb1:     [2.2, 0.4, -1.8],
  bee1:      [-1.35, 0.0, 1.4],
  bee1Cap:   [-1.35, 0.35, 1.4],
  circles:   [0.0, 1.8, -34.0],
  hexSnap:   [0.0, -1.8, -34.0],
  calc:      [2.8, -3.5, -32.8],
  pantry:    [0.0, 1.2, -68.0],
  pantryLow: [0.0, 0.4, -68.0],
  waxRound:  [0.0, 0.0, -104.0],
  waxMorph:  [0.0, 0.0, -104.0],
  bee5:      [0.0, -1.3, -139.8],
  cathedral: [0.0, -0.4, -142.0],
  outroLogo: [0.0, 0.2, -182.0],
};

// 16 narration-timed beats covering the entire 82.155s continuous film
export const SHOTS = [
  // PART 1 — THE HOOK (0.00 - 9.56s)
  { id: 'valley',   start: 0.00,  end: 2.80,  focus: P.valley,    keys: [[0.00, 26.0, -24, 22, -0.5], [2.80, 13.0, -12, 12, -0.4]] },
  { id: 'comb1',    start: 2.80,  end: 5.20,  focus: P.comb1,     keys: [[2.80, 8.5, 22, 8, -0.35],   [5.20, 6.2, 12, 5, -0.35]] },
  { id: 'bee1',     start: 5.20,  end: 7.40,  focus: P.bee1,      keys: [[5.20, 5.2, -32, 8, -0.35],  [7.40, 4.1, -18, 4, -0.35]] },
  { id: 'gradcap',  start: 7.40,  end: 9.56,  focus: P.bee1Cap,   keys: [[7.40, 4.2, -16, -4, -0.30], [9.56, 4.8, -8, -8, -0.30]] },

  // PART 2 — THE MYSTERY (9.56 - 19.64s)
  { id: 'circles',  start: 9.56,  end: 13.50, focus: P.circles,   keys: [[9.56, 11.0, -18, 10, -0.45],[13.50, 8.6, -8, 6, -0.45]] },
  { id: 'hexsnap',  start: 13.50, end: 16.80, focus: P.hexSnap,   keys: [[13.50, 10.2, 16, 6, -0.45], [16.80, 8.2, 6, 2, -0.45]] },
  { id: 'calc',     start: 16.80, end: 19.64, focus: P.calc,      keys: [[16.80, 6.8, 22, 8, -0.30],  [19.64, 5.4, 14, 4, -0.30]] },

  // PART 3 — THE BIG REVEAL (19.64 - 38.77s)
  { id: 'pantry1',  start: 19.64, end: 27.00, focus: P.pantry,    keys: [[19.64, 14.5, -24, 10, -0.5],[27.00, 11.2, 14, 6, -0.5]] },
  { id: 'pantry2',  start: 27.00, end: 38.77, focus: P.pantryLow, keys: [[27.00, 12.8, 12, 4, -0.65], [38.77, 13.8, -4, 2, -0.65]] },

  // PART 4 — THE SCIENCE TWIST (38.77 - 58.96s)
  { id: 'wax1',     start: 38.77, end: 46.80, focus: P.waxRound,  keys: [[38.77, 12.2, -18, 8, -0.40],[46.80, 9.2, -6, 4, -0.40]] },
  { id: 'wax2',     start: 46.80, end: 58.96, focus: P.waxMorph,  keys: [[46.80, 8.6, 8, 2, -0.35],   [58.96, 6.8, -12, -2, -0.35]] },

  // PART 5 — THE PAYOFF (58.96 - 73.48s)
  { id: 'bee5',     start: 58.96, end: 64.50, focus: P.bee5,      keys: [[58.96, 5.6, -20, 6, -0.35], [64.50, 6.8, -8, 2, -0.35]] },
  { id: 'cathedral',start: 64.50, end: 73.48, focus: P.cathedral, keys: [[64.50, 13.0, 14, 6, -0.55], [73.48, 17.5, 0, -2, -0.55]] },

  // PART 6 — THE ENDING (73.48 - 82.16s)
  { id: 'outro1',   start: 73.48, end: 77.50, focus: P.outroLogo, keys: [[73.48, 13.8, -18, 8, -0.45],[77.50, 11.4, -4, 2, -0.45]] },
  { id: 'outro2',   start: 77.50, end: 82.16, focus: P.outroLogo, keys: [[77.50, 11.4, -4, 2, -0.45], [82.16, 13.6, 0, 2, -0.45]] },
];
