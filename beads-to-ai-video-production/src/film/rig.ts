import { CamKey } from "./util";

export type V3 = [number, number, number];
/** point of interest in a world: look-at centre, base distance, preferred azimuth, camera height */
export interface POI {
  c: V3;
  r: number;
  az?: number;
  hgt?: number;
  fov?: number;
}
export type Move =
  | "push" | "pull" | "orbit" | "orbitR" | "crane" | "low" | "top" | "track" | "trackR" | "reveal" | "macro" | "hold" | "drift" | "dolly" | "whipTo" | "fall";
export interface RigOpts {
  az?: number;
  k?: number;
  h?: number;
  fov?: number;
  /** vertical look offset (fraction of r) */
  ly?: number;
}
const pos = (c: V3, az: number, d: number, h: number): V3 => [c[0] + Math.sin(az) * d, c[1] + h, c[2] + Math.cos(az) * d];
const key = (u: number, p: V3, l: V3, fov: number): CamKey => [u, p[0], p[1], p[2], l[0], l[1], l[2], fov];

/** camera path generator: each move is a short, motivated camera path around a POI */
export function rig(p: POI, move: Move, o: RigOpts = {}): CamKey[] {
  const c = p.c;
  const az = o.az ?? p.az ?? 0.5;
  const r = p.r * (o.k ?? 1);
  const hh = (p.hgt ?? 0.3 * p.r) * (o.h ?? 1);
  const fov = o.fov ?? p.fov ?? 34;
  const L: V3 = [c[0], c[1] + (o.ly ?? 0) * p.r, c[2]];
  switch (move) {
    case "push": return [key(0, pos(c, az, r * 1.9, hh * 1.5), L, fov * 1.05), key(1, pos(c, az + 0.1, r * 0.82, hh * 0.9), L, fov)];
    case "pull": return [key(0, pos(c, az + 0.1, r * 0.8, hh * 0.9), L, fov), key(1, pos(c, az, r * 1.9, hh * 1.6), L, fov * 1.05)];
    case "orbit": return [key(0, pos(c, az, r, hh), L, fov), key(0.5, pos(c, az + 0.6, r * 0.95, hh * 1.1), L, fov), key(1, pos(c, az + 1.2, r, hh), L, fov)];
    case "orbitR": return [key(0, pos(c, az, r, hh), L, fov), key(0.5, pos(c, az - 0.6, r * 0.95, hh * 1.1), L, fov), key(1, pos(c, az - 1.2, r, hh), L, fov)];
    case "crane": return [key(0, pos(c, az, r * 1.05, -hh * 0.2), L, fov), key(1, pos(c, az + 0.45, r * 1.45, hh * 3.4), L, fov)];
    case "fall": return [key(0, pos(c, az, r * 1.2, hh * 3.6), L, fov), key(1, pos(c, az - 0.25, r * 0.9, hh * 0.3), L, fov)];
    case "low": return [key(0, pos(c, az, r * 1.15, -hh * 0.35), [L[0], L[1] + p.r * 0.12, L[2]], fov), key(1, pos(c, az + 0.16, r * 0.88, -hh * 0.12), [L[0], L[1] + p.r * 0.1, L[2]], fov)];
    case "top": return [key(0, [c[0] + Math.sin(az) * r * 0.45, c[1] + r * 1.35, c[2] + Math.cos(az) * r * 0.45], L, fov), key(1, [c[0] + Math.sin(az + 0.5) * r * 0.3, c[1] + r * 1.05, c[2] + Math.cos(az + 0.5) * r * 0.3], L, fov * 0.95)];
    case "track": case "trackR": {
      const s = move === "track" ? 1 : -1;
      const tx = Math.cos(az), tz = -Math.sin(az);
      const a = pos(c, az, r, hh), W = r * 0.7;
      return [key(0, [a[0] - tx * W * s, a[1], a[2] - tz * W * s], [L[0] - tx * W * 0.35 * s, L[1], L[2] - tz * W * 0.35 * s], fov), key(1, [a[0] + tx * W * s, a[1], a[2] + tz * W * s], [L[0] + tx * W * 0.35 * s, L[1], L[2] + tz * W * 0.35 * s], fov)];
    }
    case "reveal": return [key(0, pos(c, az + 0.55, r * 0.45, hh * 0.35), L, fov * 0.9), key(1, pos(c, az, r * 1.7, hh * 2.0), L, fov)];
    case "macro": return [key(0, pos(c, az, r * 0.55, hh * 0.5), L, fov * 0.85), key(1, pos(c, az + 0.2, r * 0.36, hh * 0.3), L, fov * 0.8)];
    case "dolly": return [key(0, pos(c, az - 0.25, r * 1.25, hh), L, fov), key(1, pos(c, az + 0.25, r * 0.95, hh * 1.1), L, fov)];
    case "whipTo": return [key(0, pos(c, az - 0.9, r * 1.2, hh), [L[0], L[1], L[2]], fov), key(1, pos(c, az, r, hh), L, fov)];
    case "drift": return [key(0, pos(c, az, r, hh), L, fov), key(1, pos(c, az + 0.07, r * 0.96, hh * 1.06), L, fov)];
    default: return [key(0, pos(c, az, r, hh), L, fov), key(1, pos(c, az + 0.025, r * 0.99, hh * 1.01), L, fov)];
  }
}
