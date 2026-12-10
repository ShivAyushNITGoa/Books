import * as THREE from "three";

/**
 * Master production settings.
 *
 * 2K = 2560x1440, 16:9 landscape, 30 fps.
 * `duration` is the length of the picture; it is always >= the narration length
 * (see docs/DECISIONS.md D1: the VO runs at its original speed, so the film
 * gains its extra minutes from a cold open, inter-chapter holds and a coda).
 */
export const FILM = {
  title: "From Beads to AI — The Incredible History of Computers",
  width: 2560,
  height: 1440,
  fps: 30,
  /** seconds; set from the director once the shot list is timed */
  duration: 90,
  aspect: 16 / 9,
  /** Rendering is LOCKED until the director gives the go-ahead. */
  renderArmed: false,
  /** length of the supplied narration at original speed (verified from words.json) */
  voDuration: 885.28,
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const sstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const smoother = (t: number) => {
  t = clamp(t);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t: number) => clamp(t) * clamp(t) * clamp(t);
export const range = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(x: number, y: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
}
export function vnoise(x: number, y: number, seed = 1) {
  const xi = Math.floor(x),
    yi = Math.floor(y);
  const xf = x - xi,
    yf = y - yi;
  const u = xf * xf * (3 - 2 * xf),
    v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, seed),
    b = hash2(xi + 1, yi, seed),
    c = hash2(xi, yi + 1, seed),
    d = hash2(xi + 1, yi + 1, seed);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}
export function fbm(x: number, y: number, seed = 1, oct = 4) {
  let s = 0,
    a = 0.5,
    f = 1,
    n = 0;
  for (let i = 0; i < oct; i++) {
    s += a * vnoise(x * f, y * f, seed + i * 17);
    n += a;
    a *= 0.5;
    f *= 2;
  }
  return s / n;
}
/** smooth 1D temporal noise for handheld */
export const tnoise = (t: number, seed = 0) => vnoise(t, seed * 7.31, seed + 3) * 2 - 1;

export type V3 = [number, number, number];

/** Key: [u, px,py,pz, lx,ly,lz, fov] */
export type CamKey = [number, number, number, number, number, number, number, number];

function cr(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t,
    t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}
/** Catmull-Rom through keys, u in 0..1 */
export function sampleKeys(keys: CamKey[], u: number, out: number[]) {
  const n = keys.length;
  if (n === 1) {
    for (let i = 0; i < 7; i++) out[i] = keys[0][i + 1];
    return out;
  }
  u = clamp(u);
  let i = 0;
  while (i < n - 2 && u > keys[i + 1][0]) i++;
  const k1 = keys[i],
    k2 = keys[i + 1];
  const k0 = keys[Math.max(0, i - 1)],
    k3 = keys[Math.min(n - 1, i + 2)];
  const span = k2[0] - k1[0] || 1;
  const t = clamp((u - k1[0]) / span);
  for (let j = 1; j < 8; j++) out[j - 1] = cr(k0[j], k1[j], k2[j], k3[j], t);
  return out;
}

export const COL = (hex: number, s = 1) => new THREE.Color(hex).multiplyScalar(s);

export function mat(color: number, opts: Partial<THREE.MeshStandardMaterialParameters> = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...opts });
}

/**
 * Depth-based depth-of-field parameters.
 * `focus` is the distance (metres) that should be sharp; `range` the depth band that
 * stays sharp; `max` the blur radius at full defocus, in units of frame height.
 */
export interface DofSpec {
  focus: number;
  range: number;
  max: number;
  /** optional: start/end of the focus pull within the shot (u) */
  pullTo?: number;
}

/** Shot-level colour identity. Every era gets its own; the filmic curve stays shared. */
export interface GradeSpec {
  /** shadow tint multiplier */
  shadow: V3;
  /** highlight tint multiplier */
  high: V3;
  contrast: number;
  sat: number;
  /** additive lift in the toe */
  lift: number;
  /** halation strength 0..1 */
  halation: number;
  /** grain 0..1 */
  grain: number;
  vig: number;
}
export const GRADE_DEFAULT: GradeSpec = {
  shadow: [0.94, 0.99, 1.08],
  high: [1.07, 1.0, 0.92],
  contrast: 1.05,
  sat: 1,
  lift: 0.006,
  halation: 0.3,
  grain: 0.019,
  vig: 0.34,
};
