import { clamp, easeInOut, lerp, range } from "./util";

/** Narration-synced abacus computation (hero abacus, 'agora' world). */
export interface AbSeg {
  t0: number;
  t1: number;
  from: number;
  to: number;
  label: string;
}
export const AB_SEGS: AbSeg[] = [
  { t0: 58.9, t1: 62.2, from: 0, to: 1247, label: "SET" },
  { t0: 64.8, t1: 66.2, from: 1247, to: 1603, label: "+ 356" },
  { t0: 66.9, t1: 68.6, from: 1603, to: 1355, label: "− 248" },
];
export const digitsOf = (v: number) => Array.from({ length: 7 }, (_, r) => Math.floor(v / 10 ** r) % 10);

export interface AbState {
  digits: number[];
  value: number;
  activeRod: number; // rod currently moving (-1 none)
  label: string;
  op: number; // 0..1 progress of the active op
}
export function abacusState(t: number): AbState {
  let digits = digitsOf(0).map(Number);
  let active = -1;
  let label = "";
  let op = 0;
  for (const s of AB_SEGS) {
    if (t < s.t0) break;
    const df = digitsOf(s.from),
      dt = digitsOf(s.to);
    const span = s.t1 - s.t0;
    const w = span / 2.6;
    const rods = 4;
    digits = digits.map((_, r) => {
      if (r >= rods) return dt[r];
      const st = s.t0 + (r * (span - w)) / (rods - 1);
      const p = easeInOut(clamp((t - st) / w));
      if (p > 0.001 && p < 0.999 && active < 0) active = r;
      return lerp(df[r], dt[r], p);
    });
    if (t >= s.t0 && t < s.t1 + 0.6) {
      label = s.label;
      op = range(t, s.t0, s.t1);
    }
  }
  const value = digits.reduce((a, d, r) => a + Math.round(d) * 10 ** r, 0);
  return { digits, value, activeRod: active, label, op };
}
