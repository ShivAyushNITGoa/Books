import {DURATION, FPS, FRAMES, CHAPTERS, T} from './timing.js';
import {clamp, ramp, sample} from './math.js';
import {beatAt} from '../story/shots.js';
export {DURATION, FPS, FRAMES, CHAPTERS, T};

/**
 * One continuous authored take — establish → enter → reveal, with lens-led
 * transfers. No cuts, no teleports, no orbit controller. The camera visits
 * the station, the walk-through nozzle exhibit, its cutaway interior, the
 * filler neck, the handle mechanism, then returns home. Eye and aim are
 * authored independently: during every transfer the lens swings onto the
 * next subject before the eye arrives.
 *
 * Keys: [t, eyeX,eyeY,eyeZ, aimX,aimY,aimZ]
 *
 * Direction notes (pass 2 — arcs, staging, punctuation):
 *  - the establish is a drifting arc crane, not a straight push;
 *  - the transfer to the exhibit is a STAGED lens whip (7.4 → 7.65 → 7.9)
 *    that passes the wet-floor sign low, then rises over the forecourt;
 *  - the reveal floats an S (west → east → settle) instead of dolly-straight;
 *  - 'what happens' pulls back to open the venturi chapter;
 *  - the riser sways and cranes down with the fuel level;
 *  - the mechanism walk has five micro-keys; the CLICK punches in 0.25 s and
 *    settles back (plus a 4 cm deterministic camera pop in stateAt);
 *  - the return home cranes through an intermediate key with a staged aim.
 */
export const KEYS = [
  // — establish: high wide from the SOUTH-WEST of the tank (the opening ray
  //   must clear the exhibit: tank occupies x 4.5–9.5, z 3.5–8.5), accelerating
  //   dive, then a LOW SKIM across the forecourt (bay lines + pigeons whip
  //   past for parallax), acquiring the car's rear and the filler closeup —
  [0.0,   -6.0, 7.5, 19.0,  -6.0, 1.8, -7.0],
  [1.3,   -2.5, 4.5, 13.5,  -4.0, 1.6, -6.5],
  [2.5,    3.4, 1.4,  9.4,  -0.8, 1.2, -4.8],
  [3.6,    3.0, 1.9,  6.4,  -1.0, 1.2, -5.0],
  [4.6,    2.6, 2.2,  3.0,  -1.0, 1.1, -5.1],
  // — filler closeup: pushed in on the flap/nozzle (3 m), holds for the beat —
  [5.6,    1.6, 1.7, -1.6,  -0.75, 1.05, -5.25],
  [6.6,    1.1, 1.6, -2.0,  -1.0, 1.0, -5.06],
  // held +0.55 s total so the gaussian pre-roll keeps the car (and the red X
  // stamp) in frame while NOPE! pops at 7.27, then transfers before the S-arc
  [7.95,   2.4, 2.0,  1.6,  -1.3, 1.0, -5.1],
  // — transfer: staged lens whip, low past the A-frame, rise over the court —
  [8.2,    3.3, 2.7,  3.0,   3.5, 3.2,  0.8],
  [8.45,   3.9, 5.5,  5.0,  10.0, 5.4,  4.6],
  [8.85,   6.0, 6.3,  8.8,  11.5, 5.9,  6.0],
  // — reveal: floating S-approach from the south-west —
  [9.2,    7.4, 6.4, 16.5,  10.0, 5.9,  6.0],
  [10.1,   9.7, 6.65,14.8,   9.4, 5.87,6.0],
  [10.8,   8.9, 6.55,13.2,   9.0, 5.85,6.0],
  [12.2,   8.5, 6.45,12.2,   9.3, 5.88,6.0],
  [13.4,   8.7, 6.4, 11.5,   8.0, 5.9, 6.0],   // 'Look closely' — lens turns west onto the tip
  [14.6,   8.9, 6.25,10.3,   7.3, 5.82,6.0],
  // — outlet / hole beats: micro-drifts on the tip —
  [15.6,   9.0, 6.1,  9.4,   7.6, 5.75,6.0],
  [17.6,   8.2, 6.35, 8.7,   7.2, 5.55,6.05],
  [19.4,   8.4, 6.3,  8.75,  7.5, 5.6, 6.0],
  [21.0,   8.6, 6.2,  8.8,   7.7, 5.5, 6.1],
  [22.8,   8.75,6.15, 8.7,   7.72, 5.5, 6.1],
  [24.6,   8.9, 6.15, 8.6,   8.0, 5.6, 6.05],
  // — pull back to open the mechanism chapter —
  [26.6,  10.6, 6.6, 10.6,  10.6, 5.95,6.0],
  // — venturi: track east, dip to throat level on 'low-pressure' —
  [28.5,  11.6, 6.6,  8.3,  12.6, 6.05,6.0],
  [30.0,  12.6, 6.55, 8.2,  13.3, 6.08,6.0],
  [31.4,  13.2, 6.5,  8.15, 13.75,6.1, 6.0],
  [32.7,  13.5, 6.3,  7.85, 13.8, 6.05,6.0],
  [34.2,  13.6, 6.4,  7.95, 13.8, 6.1, 6.0],
  // — air beat: HOLD the throat through 'a low-pressure region' (caption runs
  //   to 36.67), then ease west so the chevron stream sweeps THROUGH the frame
  //   (hole → handle), then back for the riser —
  [36.4,  13.2, 6.4,  8.0,  13.7, 6.05,6.0],
  [39.0,  10.6, 6.35, 8.4,  11.6, 5.9, 6.0],
  [41.5,   9.4, 6.3,  8.7,  11.6, 5.9, 6.0],
  [43.2,   8.9, 6.4,  9.0,  11.4, 5.92,6.0],
  [44.6,   8.6, 6.5,  9.4,  10.6, 5.95,6.0],
  // — riser: crane UP to look into the tank while the fuel climbs, then settle —
  [46.8,   7.5, 6.5,  9.5,   7.0, 5.85,6.0],
  [47.9,   7.9, 9.3, 10.6,   7.15,5.5, 6.05],
  [48.6,   7.9, 6.4,  9.2,   7.05,5.8, 6.0],
  [50.4,   7.3, 6.25, 9.0,   7.05,5.7, 6.0],
  // 'pressure inside the sensing system changes' — stay on the covered hole
  // (where it starts) while the pressure pulse departs east, then chase it —
  [52.2,   7.5, 6.2,  8.8,   7.9, 5.6, 6.05],
  // — mechanism walk: five micro-keys to the valve —
  [53.8,   8.6, 6.6,  9.0,  15.0, 6.2, 6.0],
  [54.8,  12.6, 6.9,  8.7,  17.6, 6.4, 6.0],
  [55.8,  14.5, 6.9,  8.6,  17.8, 6.4, 6.0],
  [57.8,  17.7, 6.95, 8.3,  18.4, 6.5, 6.0],
  [59.0,  18.3, 6.95, 8.28, 19.0, 6.52,6.0],
  [60.0,  18.9, 6.9,  8.25, 19.6, 6.5, 6.0],
  [61.2,  19.6, 6.87, 8.15, 20.4, 6.55,6.0],
  [62.4,  20.2, 6.85, 8.0,  21.0, 6.6, 6.0],
  [63.6,  20.55,6.82, 7.9,  21.3, 6.61,6.0],
  // — the CLICK: punch in, hold, settle back —
  [64.1,  20.7, 6.8,  7.8,  21.35,6.62,6.0],
  [64.35, 20.9, 6.78, 7.7,  21.4, 6.63,6.0],
  [64.9,  20.8, 6.84, 7.9,  21.4, 6.64,6.0],
  [65.4,  20.9, 6.9,  8.2,  21.4, 6.65,6.0],
  // — crane out to the transparent demo —
  [66.5,  18.6, 7.7, 12.6,  17.5, 6.3, 6.0],
  [67.4,  15.5, 8.0, 17.0,  15.3, 6.15,6.0],
  [68.9,  13.6, 7.6, 16.0,  13.3, 6.0, 6.0],
  [70.4,  12.0, 7.2, 15.0,  11.5, 5.9, 6.0],
  // — answer sweep back to the tip —
  [73.4,   8.8, 6.5, 10.8,   7.35,5.6, 6.05],
  [75.0,   7.9, 6.25,10.3,   6.0, 5.2, 4.6],
  [76.4,   7.0, 6.0, 10.0,   4.4, 3.2, 3.4],
  // — return home: crane through the court with a staged aim —
  [77.5,   4.2, 5.1, 10.8,   0.6, 3.1,-1.4],
  [78.6,   1.5, 4.2, 10.5,  -3.5, 1.7,-6.4],
  [81.0,  -0.3, 3.3,  7.6,  -3.8, 1.6,-6.3],
  [82.4,  -1.0, 3.0,  6.2,  -3.4, 1.4,-5.9],
  [83.6,  -1.6, 2.7,  4.8,  -1.7, 1.1,-5.2],
  [85.2,  -1.3, 2.85, 5.5,  -1.9, 1.15,-5.3],
  [86.7,  -0.8, 3.1,  6.4,  -3.0, 1.5,-6.0],
];

/**
 * Compositional bias: metres of aim offset along the camera's right/up axes
 * at the focus distance, so subjects sit on the thirds instead of dead centre.
 * bx > 0 pushes the subject LEFT in frame, by > 0 pushes it DOWN.
 */
export const BIAS = [
  [0.0,   1.30,  0.25],   // station on the left third, horizon low
  [4.98,  0.30,  0.08],   // sensor closeup: subject near the left third
  [7.63,  0.30, -0.10],   // hand the hero the centre as we swing to it
  [15.89, 0.30, -0.22],   // hole upper-left third, leader line has room right
  [25.26, 0.35, -0.10],
  [36.67, -0.35, -0.15],  // air beat: subject right, flow has space left
  [45.19, 0.50, -0.20],   // neck high-left, fuel level crosses the lower frame
  [54.12, 0.30,  0.0],
  [63.85, 0.05,  0.0],    // the click gets the centre
  [66.73, 0.60,  0.10],
  [71.69, 0.45, -0.20],
  [76.93, 1.10,  0.20],   // closing station on the left third again
  [83.14, 0.70,  0.10],
  [86.7,  0.70,  0.10],
];

function biasAt(t) {
  if (t <= BIAS[0][0]) return [BIAS[0][1], BIAS[0][2]];
  for (let i = 1; i < BIAS.length; i++) {
    if (t < BIAS[i][0]) {
      const [t0, x0, y0] = BIAS[i - 1], [t1, x1, y1] = BIAS[i];
      const u = (t - t0) / (t1 - t0);
      return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u];
    }
  }
  const last = BIAS[BIAS.length - 1];
  return [last[1], last[2]];
}

/**
 * Settled windows: the focus-protection dolly only runs inside these.
 * Each window sits strictly inside one focusKind span (see story/shots.js),
 * so the protected extent never changes while the dolly is engaged.
 */
const WINDOWS = [
  [9.6, 13.3], [16.3, 20.7], [21.6, 25.6], [30.2, 35.0], [38.4, 44.4],
  [45.8, 52.8], [56.8, 61.1], [62.8, 66.2], [67.8, 70.2], [71.9, 75.8],
  [78.8, 80.4], [81.4, 82.9], [84.2, 86.7],
];

export function stateAt(time) {
  if (!Number.isFinite(time)) throw new Error('Finite time required');
  const t = clamp(time, 0, DURATION);
  const chapter = CHAPTERS.find(c => t < c.end)?.index || 5;
  const beat = beatAt(t);
  const eye = sample(KEYS, t, 1);
  const aim = sample(KEYS, t, 4);
  // deterministic click pop: 4 cm, decays in 0.45 s (pure function of t)
  const clickDt = t - T.click;
  if (clickDt >= 0 && clickDt < 0.45) {
    const decay = Math.exp(-clickDt * 9);
    eye[1] += 0.05 * decay * Math.sin(clickDt * 64);
    eye[2] += 0.04 * decay * Math.sin(clickDt * 51 + 1.7);
  }
  const focusWeight = Math.max(...WINDOWS.map(([a, b]) => ramp(a, a + 0.55, t) * (1 - ramp(b - 0.55, b, t))));
  return {
    t, chapter, eye, aim,
    bias: biasAt(t),
    focus: aim,                       // protected subject sits on the authored aim
    focusKind: beat.kind,
    beat: beat.id,
    viewLabel: beat.label,
    focusWeight,
    settled: focusWeight > 0.999,
    // picture-driven world state (pure functions of t)
    flow: t < T.stop,
    airDraw: t > T.drawAir - 0.6 && t < T.coverWord + 0.8,   // chevrons stop exactly on 'airflow gets blocked' (49.13)
    riser: clamp((t - (T.rise - 0.4)) / 3.4),
    covered: t >= T.coverWord,
    pressure: t >= T.press,
    diaphragm: t >= T.diaphragm,
    springRelease: t >= T.spring,
    triggerRelease: t >= T.trigger,
    valveShut: t >= T.snap,
    clicked: t >= T.click,
    stopped: t >= T.stop,
    holeLeader: t >= 15.6 && t <= 20.4,
    venturiLeader: t >= 30.4 && t <= 34.8,
    endLeader: t >= 84.4,
  };
}
