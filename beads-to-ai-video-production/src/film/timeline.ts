import words from "./words.json";
import ch from "./chapters.json";

/** word timings in FILM time (continuous cut: chapter gaps removed, film time == VO time) */
export const WORDS = words as unknown as [string, number, number][];
export const DURATION: number = (ch as any).duration;
export const VO_END: number = (ch as any).voEnd;
export interface Chapter { id: string; title: string; sub: string; gap: number; vo: number; gapStart: number; t0: number }
export const CHAPTERS = (ch as any).chapters as Chapter[];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const NW = WORDS.map((w) => norm(w[0]));

/** find the first occurrence of a phrase at/after word index `from`; returns word index */
export function findIdx(phrase: string, from = 0): number {
  const p = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = from; i <= NW.length - p.length; i++) {
    let ok = true;
    for (let k = 0; k < p.length; k++) if (NW[i + k] !== p[k]) { ok = false; break; }
    if (ok) return i;
  }
  return -1;
}
/** film time at which a phrase starts being spoken (search from the beginning) */
export function T(phrase: string): number {
  const i = findIdx(phrase, 0);
  if (i < 0) { console.error("[timeline] phrase not found:", phrase); return 0; }
  return WORDS[i][1];
}
export function chapterAt(t: number): Chapter {
  let c = CHAPTERS[0];
  for (const x of CHAPTERS) if (t >= (x.gap ? x.gapStart : x.t0) - 1e-6) c = x;
  return c;
}
export const inGap = (t: number) => CHAPTERS.find((c) => c.gap && t >= c.gapStart && t < c.t0);
