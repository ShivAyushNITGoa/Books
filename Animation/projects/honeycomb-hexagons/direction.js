// Upgraded Carrington-Event-style authored camera direction for the Vast 3D World
// Opens with a sweeping aerial crane shot over the sunlit valley, mountains, forest,
// and apiary barn before diving smoothly into the monumental honeycomb canyon.

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const len = a => Math.hypot(a[0], a[1], a[2]);
const dist = (a, b) => len(sub(a, b));
const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const smooth = t => t * t * (3 - 2 * t);

function hermite(p0, p1, m0, m1, u, dt) {
  const u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;
  return [
    h00 * p0[0] + h10 * dt * m0[0] + h01 * p1[0] + h11 * dt * m1[0],
    h00 * p0[1] + h10 * dt * m0[1] + h01 * p1[1] + h11 * dt * m1[1],
    h00 * p0[2] + h10 * dt * m0[2] + h01 * p1[2] + h11 * dt * m1[2],
  ];
}

function opticalParameter(u, near, far) {
  const ratio = far / (near || 0.001);
  if (Math.max(ratio, 1 / ratio) < 2.2) return u;
  return Math.expm1(Math.log(ratio) * u) / (ratio - 1);
}

export const PART_SHOTS = [
  // PART 0 — THE HOOK: Sweeping aerial valley crane -> dive to Bee Architect & Honeycomb
  [
    [0.00, [-14.0, 9.5, 32.0], [0.0, 0.5, 0.0]],     // High sweeping aerial over sunlit valley, barn & forest
    [0.24, [3.2, 1.4, 7.0], [2.0, 0.2, -1.6]],       // Swoop in on glowing 3D hexagonal cells
    [0.50, [-3.8, 0.6, 5.2], [-1.35, -0.1, 1.4]],    // Intimate close-up on Bee Architect's glasses
    [0.78, [-2.2, -0.5, 4.3], [-1.35, 0.35, 1.4]],   // Low-angle hero shot as graduation cap drops
    [0.96, [2.4, 4.8, -8.0], [0.0, 1.2, -28.0]],     // Banked lift through grand hive arch into Zone 2
  ],
  // PART 1 — THE MYSTERY: Geometry Lab (Circles, Squares, Triangles vs Hexagons + Calculator)
  [
    [0.04, [-3.4, 3.0, -23.0], [0.0, 1.8, -34.0]],   // Descend facing blue cylinders, squares & triangles
    [0.36, [2.6, -0.4, -24.0], [0.0, -1.6, -34.0]],  // Tilt down to golden hexagons snapping together
    [0.68, [4.6, -2.7, -26.8], [2.8, -3.5, -32.8]],  // Swing right to frame crossed-out 3D calculator
    [0.95, [-2.6, 4.2, -45.0], [0.0, 1.0, -64.0]],   // Sweeping banked flight down the honeycomb canyon
  ],
  // PART 2 — THE BIG REVEAL: Towering Honeycomb Pantry Hall
  [
    [0.04, [-5.2, 2.6, -54.5], [0.0, 1.2, -68.0]],   // Wide dramatic angle across towering pantry vaults
    [0.44, [3.6, 1.9, -57.5], [0.0, 1.4, -68.0]],    // Diagonal push along glistening honey cells
    [0.78, [0.2, 0.4, -54.2], [0.0, 0.6, -68.0]],    // Balanced frame for Wax-Saving Meter
    [0.96, [2.8, 3.8, -80.0], [0.0, 0.4, -100.0]],   // Banked glide into Warm Wax Physics Chamber
  ],
  // PART 3 — THE SCIENCE TWIST: Warm Wax Morph Chamber
  [
    [0.04, [-3.4, 1.4, -92.0], [0.0, 0.0, -104.0]],  // Medium shot of rounded wax tubes + worker bee
    [0.40, [1.0, 0.4, -95.5], [0.0, 0.0, -104.0]],   // Macro push-in as warm amber glow rises
    [0.76, [-1.5, -0.3, -97.0], [0.0, 0.0, -104.0]], // Hero inspect of crisp 120° hexagonal walls
    [0.96, [-2.6, 3.2, -116.0], [0.0, -0.6, -138.0]],// Sweep toward Grand Honeycomb Cathedral
  ],
  // PART 4 — THE PAYOFF: Grand Honeycomb Cathedral + Proud Bee Architect
  [
    [0.04, [-1.9, -0.9, -135.0], [0.0, -1.4, -139.8]], // Intimate close-up on proud Bee Architect
    [0.46, [2.2, 0.6, -128.0], [0.0, -0.5, -142.0]],   // Sweeping pull-back revealing giant cathedral
    [0.82, [0.0, -0.8, -124.8], [0.0, -0.8, -142.0]],  // Heroic wide frame with $0 Debt stamp
    [0.97, [2.2, 2.8, -155.0], [0.0, 0.2, -178.0]],    // Final glide into Mr. Syn Sanctuary
  ],
  // PART 5 — THE ENDING: Mr. Syn Branded Sanctuary
  [
    [0.05, [-3.0, 1.4, -168.5], [0.0, 0.2, -182.0]],   // Smooth arrival on rotating hexagonal emblem
    [0.52, [0.0, 0.2, -170.2], [0.0, 0.2, -182.0]],    // Centered iconic hero frame for Mr. Syn
    [1.00, [0.0, 0.3, -167.2], [0.0, 0.2, -182.0]],    // Gentle continuous pull-back outro
  ],
];

const KEYS = PART_SHOTS.flatMap((shots, partIdx) =>
  shots.map(([frac, position, target]) => ({ t: partIdx + frac, position, target }))
);

function computeTangent(i) {
  const k = KEYS[i];
  const left = KEYS[Math.max(0, i - 1)];
  const right = KEYS[Math.min(KEYS.length - 1, i + 1)];
  const incoming = scale(sub(k.position, left.position), 1 / (k.t - left.t || 1));
  const outgoing = scale(sub(right.position, k.position), 1 / (right.t - k.t || 1));
  if (i === 0) return outgoing;
  if (i === KEYS.length - 1) return incoming;
  let dir = add(norm(incoming), norm(outgoing));
  if (len(dir) < 0.01) dir = norm(outgoing);
  return scale(norm(dir), Math.min(len(incoming), len(outgoing)) * 0.85);
}

const TANGENTS = KEYS.map((_, i) => computeTangent(i));

export function cameraAt(partIdx, prog) {
  const t = clamp(partIdx + clamp(prog), 0, PART_SHOTS.length);
  let i = KEYS.findIndex((k, j) => j < KEYS.length - 1 && t < KEYS[j + 1].t);
  if (i < 0) i = KEYS.length - 2;
  const a = KEYS[i], b = KEYS[i + 1];
  const dt = b.t - a.t || 0.001;
  const clock = clamp((t - a.t) / dt);
  const da = dist(a.position, a.target);
  const db = dist(b.position, b.target);
  const u = opticalParameter(clock, da, db);

  const target = lerp3(a.target, b.target, smooth(u));
  const position = hermite(a.position, b.position, TANGENTS[i], TANGENTS[i + 1], u, dt);
  return { position, target };
}
