import {DURATION, FPS, FRAMES, CHAPTERS, T} from './timing.js';
import {clamp, ramp, sample} from './math.js';
import {beatAt} from '../story/shots.js';
export {DURATION, FPS, FRAMES, CHAPTERS, T};

/**
 * One continuous authored take — FROM SCRATCH (pass 10).
 *
 * New rhythm vs the old rail: the film OPENS at ground level behind the
 * filling car (intimate, not a high crane), rises straight up over the roof,
 * flies to the tip from the south-east, then trucks the south corridor
 * (outlet → hole → venturi → air → tank crane), walks the mechanism from a
 * LOW hero angle, punches the click from the east, reverses out to the demo,
 * dives back to the tip, and settles to ground level behind the pumps.
 * Eye and aim are authored independently: the lens always leads the eye.
 *
 * Keys: [t, eyeX,eyeY,eyeZ, aimX,aimY,aimZ]
 */
export const KEYS = [
  // — open LOW on the forecourt, pushing at the car mid-fill —
  [0.0,    5.8, 1.7,  0.8,  -1.5, 1.2, -6.0],   // wide: car AND pump both in frame
  [1.0,    5.0, 1.68, -0.4, -6.0, 1.5, -7.2],   // push-in swings ONTO the pump
  [1.6,    4.4, 1.65, -0.9, -5.0, 1.45, -7.8],
  [2.2,    3.6, 1.6, -1.6,  -0.4, 1.1, -5.2],
  [4.4,    1.6, 1.5, -2.6,  -0.9, 1.05, -5.1],
  // — filler closeup, held through NOPE! —
  [6.4,    0.5, 1.45, -3.0, -1.0, 1.0, -5.06],
  [7.6,    0.4, 1.5, -2.9,  -1.0, 1.0, -5.06],
  // — rise straight up over the roof, aim leading east (z-plane kept stable) —
  [8.5,    1.4, 4.4, -3.2,  -0.3, 2.5, -6.8],
  [9.1,    3.0, 6.0, -0.9,   2.1, 4.4, -5.3],
  [9.9,    4.8, 6.6,  3.6,   5.5, 5.4, -1.4],
  // — arrive at the tip from the south-east (new approach) —
  [10.6,   6.8, 6.6,  9.6,   7.4, 5.7,  6.0],
  [12.4,   7.9, 6.4,  9.0,   7.5, 5.6,  6.1],
  [14.4,   8.0, 6.2,  8.5,   7.15, 5.5, 6.1],
  [15.8,   8.1, 6.1,  8.4,   7.2, 5.5,  6.15],
  // — tip zone: slow westward drift off the outlet onto the hole —
  [17.6,   8.0, 6.3,  8.6,   7.35, 5.55, 6.1],
  [19.6,   7.9, 6.35, 8.7,   7.55, 5.4,  6.2],
  [21.6,   8.0, 6.25, 8.65,  7.6,  5.4,  6.25],
  [23.6,   8.1, 6.2,  8.55,  7.7,  5.45, 6.2],
  [25.4,   8.4, 6.2,  8.5,   8.0,  5.6,  6.1],
  // — pull back wide south-east to open the flow chapter —
  [26.0,   8.5, 6.35, 10.3,  9.0, 5.75, 6.05],
  [26.7,  10.6, 6.5, 10.7,  10.6, 5.9,  6.0],
  // — venturi: east truck, dip to the throat, HOLD through 'low-pressure' —
  [28.6,  11.8, 6.6,  8.7,  12.8, 6.05, 6.0],
  [30.4,  12.9, 6.5,  8.4,  13.5, 6.1,  6.0],
  [31.8,  13.4, 6.4,  8.2,  13.7, 6.1,  6.0],
  [33.4,  13.7, 6.3,  8.0,  13.8, 6.05, 6.0],
  [35.2,  13.6, 6.4,  8.1,  13.75, 6.1, 6.0],
  [36.6,  13.2, 6.45, 8.2,  13.3, 6.05, 6.0],
  // — air beat: ease west so the chevrons sweep THROUGH the frame —
  [38.6,  11.4, 6.4,  8.5,  11.6, 5.95, 6.0],
  [40.6,  10.2, 6.35, 8.6,  11.4, 5.9,  6.0],
  [42.6,   9.4, 6.3,  8.7,  11.3, 5.9,  6.0],
  [44.6,   8.8, 6.4,  8.9,  10.8, 5.95, 6.0],
  // — tank: crane straight up over the south rim while the fuel climbs —
  [46.6,   7.9, 6.6,  9.6,   7.3, 5.6, 6.1],
  [47.9,   7.6, 9.4, 10.8,   7.2, 5.2, 6.1],
  [49.2,   7.7, 7.2,  9.8,   7.3, 5.4, 6.15],
  [51.0,   7.9, 6.6,  9.2,   7.6, 5.5, 6.2],
  [52.8,   8.6, 6.5,  8.9,   9.6, 5.8, 6.1],   // chase the pressure wave east
  // — mechanism: LOW hero angle looking up the rail —
  [54.4,  13.8, 6.1,  8.5,  17.4, 6.5, 6.0],
  [56.2,  15.6, 6.0,  8.4,  18.2, 6.5, 6.0],
  [58.2,  17.2, 6.0,  8.3,  19.3, 6.4, 6.0],
  [60.2,  19.7, 6.0,  8.25,  19.9, 6.3, 6.0],
  [62.2,  19.8, 6.1,  8.1,  21.1, 6.6, 6.0],
  [63.8,  20.4, 6.15, 8.0,  21.3, 6.6, 6.0],
  // — THE CLICK: punch in from the east, settle back —
  [64.15, 20.7, 6.2,  7.9,  21.35, 6.6, 6.0],
  [64.4,  21.0, 6.2,  7.8,  21.4, 6.6, 6.0],
  [65.0,  20.7, 6.3,  8.1,  21.4, 6.6, 6.0],
  [66.4,  19.6, 6.6,  9.4,  16.8, 6.4, 6.0],
  // — demo: reverse crane straight back and up the corridor —
  [67.6,  17.0, 7.4, 12.4,  14.2, 6.2, 6.0],
  [69.2,  14.6, 7.8, 14.6,  13.6, 6.0, 6.0],
  [70.8,  12.6, 7.4, 14.8,  11.8, 5.9, 6.0],
  // — answer: descending dive back to the tip, farewell on the outlet —
  [73.4,   9.6, 6.6, 11.4,   7.6, 5.6, 6.1],
  [75.2,   8.6, 6.3, 10.4,   7.3, 5.7, 6.0],
  [76.6,   7.9, 6.0, 10.0,   7.1, 5.6, 5.9],
  // — return home: swing west and DESCEND to ground level behind the pumps —
  [78.0,   5.4, 4.8,  9.4,   1.2, 2.4, -1.6],
  [78.7,   4.0, 4.2,  9.0,   0.0, 2.1, -3.4],   // swing wide of the tank corner
  [79.6,   2.6, 3.4,  7.2,  -2.2, 1.8, -6.0],
  [81.4,   0.6, 2.6,  5.6,  -2.4, 1.4, -5.8],
  [83.4,  -1.4, 2.2,  4.2,  -1.8, 1.2, -5.4],
  [85.2,  -2.2, 2.0,  3.6,  -1.4, 1.1, -5.2],
  [86.7,  -1.6, 2.3,  4.6,  -2.6, 1.4, -5.8],
];

/**
 * Compositional bias: metres of aim offset along the camera's right/up axes
 * at the focus distance, so subjects sit on the thirds instead of dead centre.
 * bx > 0 pushes the subject LEFT in frame, by > 0 pushes it DOWN.
 */
export const BIAS = [
  [0.0,    0.42,  0.15],   // car/pump share the wide, low horizon
  [3.0,    0.30,  0.10],   // let the filler drift toward centre on approach
  [3.8,    0.52,  0.10],
  [4.98,   0.25,  0.05],   // sensor closeup near the left third
  [7.63,   0.30, -0.10],   // hand the hero the centre as we swing east
  [15.89,  0.30, -0.20],   // hole upper-left third, leader has room right
  [25.26,  0.30, -0.10],
  [36.67, -0.30, -0.12],   // air beat: subject right, flow has space left
  [45.19,  0.40, -0.18],   // neck high-left, fuel crosses the lower frame
  [54.12,  0.25,  0.0],
  [63.85,  0.05,  0.0],    // the click gets the centre
  [66.73,  0.50,  0.08],
  [71.69,  0.40, -0.15],
  [76.93,  0.90,  0.15],   // closing court on the left third again
  [83.14,  0.60,  0.08],
  [86.7,   0.60,  0.08],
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
    airDraw: t > T.drawAir - 0.6 && t < T.coverWord + 0.8,   // chevrons stop on 'airflow gets blocked'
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
