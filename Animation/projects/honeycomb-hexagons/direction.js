// Carrington-Event-style authored camera direction for Honeycomb Hexagons Short
// Bounded local-tangent Hermite spline + opticalParameter + 25 narration-synced world-space shots.
// Zero periodic sine wobble; every shot is authored to match the exact narration beat.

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

// 6 parts mapped to normalized global timeline [0..6]
// Each entry: [fractionInPart, cameraPosition, cameraTarget]
export const PART_SHOTS = [
  // PART 0 — THE HOOK (Zone 1: z = 0, Sunlit Meadow & Bee Architect)
  [
    [0.00, [-4.8, 2.8, 16.5], [0.5, -0.2, 0.0]],     // Wide sunlit meadow establishing shot
    [0.24, [2.6, 1.0, 6.2], [2.2, 0.2, -1.6]],       // Push in on glowing 3D hexagonal cells
    [0.50, [-3.6, 0.5, 5.4], [-1.35, -0.1, 1.4]],    // Swing to close-up of Bee Architect's glasses
    [0.78, [-2.4, -0.4, 4.4], [-1.35, 0.35, 1.4]],   // Low-angle hero shot as graduation cap drops
    [0.96, [0.0, 4.2, -6.5], [0.0, 1.2, -26.0]],     // Lift UP through hive arch toward Zone 2
  ],
  // PART 1 — THE MYSTERY (Zone 2: z = -34, Geometry Lab)
  [
    [0.04, [-2.8, 2.9, -23.5], [0.0, 1.8, -34.0]],   // Descend facing blue cylinders & red gaps
    [0.36, [2.2, -0.4, -24.2], [0.0, -1.6, -34.0]],  // Tilt down to golden hexagons snapping together
    [0.68, [4.6, -2.8, -26.8], [2.8, -3.5, -32.8]],  // Frame crossed-out 3D calculator
    [0.95, [0.0, 3.6, -44.0], [0.0, 1.0, -64.0]],    // Transfer forward into Pantry Hall
  ],
  // PART 2 — THE BIG REVEAL (Zone 3: z = -68, Towering Honeycomb Pantry Hall)
  [
    [0.04, [-4.5, 2.2, -55.5], [0.0, 1.2, -68.0]],   // Sweeping wide angle across pantry vaults
    [0.44, [3.2, 1.8, -58.0], [0.0, 1.4, -68.0]],    // Diagonal push along golden honey cells
    [0.78, [0.2, 0.4, -54.5], [0.0, 0.6, -68.0]],    // Balanced frame for Wax-Saving Meter
    [0.96, [0.0, 3.2, -79.0], [0.0, 0.4, -100.0]],   // Glide into Warm Wax Physics Chamber
  ],
  // PART 3 — THE SCIENCE TWIST (Zone 4: z = -104, Warm Wax Morph Chamber)
  [
    [0.04, [-3.0, 1.2, -92.5], [0.0, 0.0, -104.0]],  // Medium shot of rounded wax tubes + worker bee
    [0.40, [0.8, 0.4, -95.8], [0.0, 0.0, -104.0]],   // Macro push-in as warm amber glow rises
    [0.76, [-1.4, -0.3, -97.2], [0.0, 0.0, -104.0]], // Slow hero inspect of crisp 120° hexagonal walls
    [0.96, [0.0, 2.8, -116.0], [0.0, -0.6, -138.0]], // Sweep toward Grand Honeycomb Cathedral
  ],
  // PART 4 — THE PAYOFF (Zone 5: z = -142, Grand Cathedral + Proud Bee Architect)
  [
    [0.04, [-1.8, -0.9, -135.2], [0.0, -1.4, -139.8]], // Intimate close-up on proud Bee Architect
    [0.46, [1.6, 0.4, -129.0], [0.0, -0.5, -142.0]],   // Sweeping pull-back revealing giant cathedral
    [0.82, [0.0, -0.8, -125.5], [0.0, -0.8, -142.0]],  // Heroic wide frame with $0 Debt stamp
    [0.97, [0.0, 2.4, -155.0], [0.0, 0.2, -178.0]],    // Final glide into Mr. Syn Sanctuary
  ],
  // PART 5 — THE ENDING (Zone 6: z = -182, Mr. Syn Branded Sanctuary)
  [
    [0.05, [-2.6, 1.2, -169.0], [0.0, 0.2, -182.0]],   // Smooth arrival on rotating hexagonal emblem
    [0.52, [0.0, 0.2, -170.5], [0.0, 0.2, -182.0]],    // Centered iconic hero frame for Mr. Syn
    [1.00, [0.0, 0.2, -168.0], [0.0, 0.2, -182.0]],    // Gentle continuous pull-back outro
  ],
];

// Flatten into global keys on timeline t in [0..6]
const KEYS = PART_SHOTS.flatMap((shots, partIdx) =>
  shots.map(([frac, position, target]) => ({ t: partIdx + frac, position, target }))
);

// Carrington Event bounded local tangents (prevents fast-transfer overshoot)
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
