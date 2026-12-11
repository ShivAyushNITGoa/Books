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

/** camera path generator: slow, motivated paths around a POI — the narration leads, the camera follows */
export function rig(p: POI, move: Move, o: RigOpts = {}): CamKey[] {
  const c = p.c;
  const az = o.az ?? p.az ?? 0.5;
  const r = p.r * (o.k ?? 1);
  const hh = (p.hgt ?? 0.3 * p.r) * (o.h ?? 1);
  const fov = o.fov ?? p.fov ?? 34;
  const L: V3 = [c[0], c[1] + (o.ly ?? 0) * p.r, c[2]];
  switch (move) {
    case "push": return [key(0, pos(c, az, r * 1.32, hh * 1.22), L, fov * 1.03), key(1, pos(c, az + 0.035, r * 0.9, hh * 0.96), L, fov)];
    case "pull": return [key(0, pos(c, az + 0.035, r * 0.88, hh * 0.95), L, fov), key(1, pos(c, az, r * 1.34, hh * 1.28), L, fov * 1.03)];
    case "orbit": return [key(0, pos(c, az, r, hh), L, fov), key(0.5, pos(c, az + 0.19, r * 0.98, hh * 1.04), L, fov), key(1, pos(c, az + 0.38, r, hh), L, fov)];
    case "orbitR": return [key(0, pos(c, az, r, hh), L, fov), key(0.5, pos(c, az - 0.19, r * 0.98, hh * 1.04), L, fov), key(1, pos(c, az - 0.38, r, hh), L, fov)];
    case "crane": return [key(0, pos(c, az, r * 1.02, hh * 0.15), L, fov), key(1, pos(c, az + 0.16, r * 1.22, hh * 2.15), L, fov)];
    case "fall": return [key(0, pos(c, az, r * 1.12, hh * 2.25), L, fov), key(1, pos(c, az - 0.09, r * 0.94, hh * 0.55), L, fov)];
    case "low": return [key(0, pos(c, az, r * 1.08, -hh * 0.28), [L[0], L[1] + p.r * 0.12, L[2]], fov), key(1, pos(c, az + 0.06, r * 0.96, -hh * 0.16), [L[0], L[1] + p.r * 0.1, L[2]], fov)];
    case "top": return [key(0, [c[0] + Math.sin(az) * r * 0.42, c[1] + r * 1.28, c[2] + Math.cos(az) * r * 0.42], L, fov), key(1, [c[0] + Math.sin(az + 0.18) * r * 0.34, c[1] + r * 1.12, c[2] + Math.cos(az + 0.18) * r * 0.34], L, fov * 0.97)];
    case "track": case "trackR": {
      const s = move === "track" ? 1 : -1;
      const tx = Math.cos(az), tz = -Math.sin(az);
      const a = pos(c, az, r, hh), W = r * 0.34;
      return [key(0, [a[0] - tx * W * s, a[1], a[2] - tz * W * s], [L[0] - tx * W * 0.35 * s, L[1], L[2] - tz * W * 0.35 * s], fov), key(1, [a[0] + tx * W * s, a[1], a[2] + tz * W * s], [L[0] + tx * W * 0.35 * s, L[1], L[2] + tz * W * 0.35 * s], fov)];
    }
    case "reveal": return [key(0, pos(c, az + 0.22, r * 0.72, hh * 0.62), L, fov * 0.94), key(1, pos(c, az, r * 1.32, hh * 1.45), L, fov)];
    case "macro": return [key(0, pos(c, az, r * 0.52, hh * 0.48), L, fov * 0.86), key(1, pos(c, az + 0.07, r * 0.43, hh * 0.4), L, fov * 0.83)];
    case "dolly": return [key(0, pos(c, az - 0.09, r * 1.14, hh), L, fov), key(1, pos(c, az + 0.09, r * 1.0, hh * 1.05), L, fov)];
    case "whipTo": return [key(0, pos(c, az - 0.12, r * 1.12, hh), [L[0], L[1], L[2]], fov), key(1, pos(c, az, r, hh), L, fov)];
    case "drift": return [key(0, pos(c, az, r, hh), L, fov), key(1, pos(c, az + 0.03, r * 0.985, hh * 1.03), L, fov)];
    default: return [key(0, pos(c, az, r, hh), L, fov), key(1, pos(c, az + 0.012, r * 0.995, hh * 1.005), L, fov)];
  }
}
