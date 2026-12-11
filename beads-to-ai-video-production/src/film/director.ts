import { SHOTS0, Shot } from "./director0";
import { BEATS_A, BEATS_B, Beat } from "./beats";
import { rig, Move } from "./rig";
import { POIS, LOOKS } from "./pois";
import { WORDS, CHAPTERS, DURATION, VO_END, findIdx } from "./timeline";
export type { Shot };

const TYPE: Record<string, string> = {
  push: "Push-in", pull: "Pull-back", orbit: "Orbit", orbitR: "Orbit", crane: "Crane", low: "Low angle", top: "Overhead", track: "Tracking",
  trackR: "Tracking", reveal: "Reveal", macro: "Macro", hold: "Medium", drift: "Medium", dolly: "Dolly", whipTo: "Dolly", fall: "Crane",
};
/** Narration-led direction: a phrase earns one calm, continuous move. Long phrases are not re-cut into a new
 *  angle every few seconds; they continue as a near-imperceptible drift from the same framing, and whip
 *  transitions are softened into short settles so cuts land on the words instead of calling attention to themselves. */
function calmShot(sh: Shot) {
  if (sh.whipIn !== undefined) { sh.fadeIn = Math.max(sh.fadeIn ?? 0, Math.min(0.32, sh.whipIn * 2.4)); delete sh.whipIn; }
  if (sh.whipOut !== undefined) { sh.fadeOut = Math.max(sh.fadeOut ?? 0, Math.min(0.32, sh.whipOut * 2.4)); delete sh.whipOut; }
  if (sh.shake !== undefined) sh.shake = Math.min(sh.shake, 0.18);
}

/** turn the phrase-anchored beats into timed shots (anchors are looked up in the VO word timing) */
function build(): Shot[] {
  // chapters now butt directly against each other (no silent title gaps), so the
  // @C title-sequence beats have no window to fill and drop out; chapters open
  // straight on their first narration beat, announced by the overlay chip.
  const all: Beat[] = [...BEATS_A, ...BEATS_B].filter((x) => {
    if (typeof x.at !== "string" || !x.at.startsWith("@C")) return true;
    const c = CHAPTERS.find((c) => "@" + c.id === x.at);
    return c ? c.t0 - c.gapStart >= 1 : false;
  });
  const groups: Record<string, number> = {};
  all.forEach((x) => { if (typeof x.at === "string" && x.at.startsWith("@")) groups[x.at] = (groups[x.at] ?? 0) + 1; });
  const seen: Record<string, number> = {};
  let cursor = 0, prev = 89.5;
  const items: { t0: number; bt: Beat }[] = [];
  for (const bt of all) {
    let t0: number;
    if (typeof bt.at === "number") t0 = bt.at;
    else if (bt.at.startsWith("@")) {
      const i = (seen[bt.at] = (seen[bt.at] ?? -1) + 1), n = groups[bt.at];
      let a: number, z: number;
      if (bt.at === "@outro") { a = VO_END + 1.0; z = DURATION; } else { const c = CHAPTERS.find((c) => "@" + c.id === bt.at)!; a = c.gapStart; z = c.t0; }
      t0 = a + ((z - a) * i) / n;
    } else {
      const idx = findIdx(bt.at, cursor);
      if (idx < 0) { console.warn("[director] anchor not found:", bt.at); t0 = prev + 1.5; } else { t0 = WORDS[idx][1] - 0.08; cursor = idx + 1; }
    }
    if (t0 < prev + 0.5) t0 = prev + 0.5;
    prev = t0;
    items.push({ t0, bt });
  }
  const shots: Shot[] = [...SHOTS0];
  items.forEach(({ t0, bt }, i) => {
    const end = i + 1 < items.length ? items[i + 1].t0 : DURATION;
    const dur = end - t0, max = bt.o?.max ?? 11.5, n = Math.max(1, Math.ceil(dur / max));
    const poi = POIS[bt.w]?.[bt.p];
    if (!poi) { console.warn("[director] unknown POI", bt.w, bt.p); return; }
    for (let k = 0; k < n; k++) {
      const s0 = t0 + (dur * k) / n, s1 = t0 + (dur * (k + 1)) / n;
      let move: Move = k === 0 ? bt.m : "drift";
      const az = (bt.o?.az ?? poi.az ?? 0.5) + k * 0.08;
      // Carrington grammar: a chapter is arrived at — the first shot descends into the new
      // place (their transfers climb, then descend to work) instead of cutting in mid-height.
      if (k === 0 && move !== "macro" && move !== "track" && move !== "trackR" && poi.r >= 1.2 && CHAPTERS.some((c) => c.id !== "C0" && Math.abs(t0 - (c.t0 - 0.08)) < 0.75)) move = "fall";
      const cam = rig(poi, move, { az, k: bt.o?.k, h: bt.o?.h, fov: bt.o?.fov, ly: bt.o?.ly });
      const r = poi.r * (bt.o?.k ?? 1);
      const sh: Shot = {
        id: `B${String(i).padStart(3, "0")}${k ? "." + k : ""}`, t0: s0, t1: s1, world: bt.w, cam, type: TYPE[move] ?? "Medium",
        note: (k === 0 && bt.o?.label ? bt.o.label.replace("|", " — ") : `${bt.w} · ${bt.p}`),
        near: r < 1.2 ? 0.01 : r < 4 ? 0.03 : 0.08, far: 600, ...LOOKS[bt.w],
        ease: move === "track" || move === "trackR" ? "lin" : "io",
        dof: move === "macro" ? [0.45, 0.28, 0.85] : /reveal|crane|fall|pull|hold|drift|whipTo/.test(move) ? [0.2, 0.42, 1.15] : [0.4, 0.32, 1.0],
        label: k === 0 ? bt.o?.label : undefined,
        ...(k === 0 ? bt.o?.fx : {}),
      };
      shots.push(sh);
    }
  });
  // dip to black at every chapter title
  CHAPTERS.forEach((c) => {
    if (!c.gap) return;
    const i = shots.findIndex((s) => s.t0 >= c.gapStart - 1e-3);
    if (i > 0) { shots[i].fadeIn = shots[i].fadeIn ?? 0.8; shots[i - 1].fadeOut = Math.max(shots[i - 1].fadeOut ?? 0, 0.7); }
  });
  shots.forEach(calmShot);
  shots[shots.length - 1].t1 = DURATION;
  return shots;
}
export const SHOTS: Shot[] = build();

export function shotAt(t: number): Shot {
  let lo = 0, hi = SHOTS.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SHOTS[m].t0 <= t) lo = m; else hi = m - 1; }
  return SHOTS[lo];
}
