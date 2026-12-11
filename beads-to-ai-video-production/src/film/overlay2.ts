import { CHAPTERS, DURATION, VO_END } from "./timeline";
import { clamp, easeOut } from "./util";
import type { Shot } from "./director0";

const SANS = "Inter, 'Helvetica Neue', Arial, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";

const CREDITS: [string, string][] = [
  ["h", "FROM BEADS TO AI"], ["s", "The Incredible History of Computers"], ["", ""],
  ["k", "NARRATION"], ["l", "Original voice-over · played at 1.0× speed"], ["", ""],
  ["k", "WORLDS"], ["l", "Ancient Mediterranean · The Mechanical Workshop · The Industrial Hall"], ["l", "The Census Office · Early Computing Laboratories · The Semiconductor Studio"], ["l", "The Personal Computer Era · The Connected World · The Architecture of AI"], ["", ""],
  ["k", "MACHINES"], ["l", "Abacus · Antikythera mechanism · Napier's bones · Slide rule · Schickard · Pascaline · Leibniz"], ["l", "Jacquard loom · Difference Engine · Analytical Engine · Hollerith tabulator · Turing machine"], ["l", "Z3 · Colossus · ENIAC · Manchester Baby · EDSAC · Vacuum tube · Transistor · Integrated circuit"], ["l", "Intel 4004 · Altair 8800 · Apple II · IBM PC · Macintosh · ARPANET · World Wide Web · Perceptron"], ["l", "Neural networks · GPUs · Transformer · Generative AI"], ["", ""],
  ["k", "BUILT WITH"], ["l", "Three.js · React · Vite · Procedural materials, geometry, music and sound design"], ["", ""],
  ["q", "From a handful of beads to billions of transistors."], ["q", "From bronze gears to neural networks."], ["", ""], ["q", "And somehow, we're still only getting started."],
];

export function drawOverlay2(c: CanvasRenderingContext2D, t: number, W: number, H: number, shot: Shot | undefined, show = true) {
  if (!show) return;
  c.save();
  c.scale(W / 2560, H / 1440);
  c.textBaseline = "alphabetic";
  const txt = (s: string, x: number, y: number, size: number, color: string, a: number, align: CanvasTextAlign = "left", font = SANS, weight = 600, sp = 0) => {
    c.save(); c.globalAlpha = clamp(a); c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.fillStyle = color; c.shadowColor = "rgba(0,0,0,0.75)"; c.shadowBlur = 22; (c as unknown as { letterSpacing: string }).letterSpacing = `${sp}px`; c.fillText(s, x, y); c.restore();
  };
  // ---- chapter title sequence (legacy: only if a chapter ever regains a silent gap; the continuous cut has none, titles ride as chips)
  for (let i = 0; i < CHAPTERS.length; i++) {
    const ch = CHAPTERS[i];
    if (!ch.gap || t < ch.gapStart || t >= ch.t0) continue;
    const p = t - ch.gapStart, q = ch.t0 - t;
    const a = clamp(Math.min(p / 1.2, q / 1.2));
    const g = c.createRadialGradient(1280, 700, 200, 1280, 700, 1400); g.addColorStop(0, `rgba(4,6,10,${0.58 * a})`); g.addColorStop(1, `rgba(4,6,10,${0.2 * a})`);
    c.fillStyle = g; c.fillRect(0, 0, 2560, 1440);
    const n = i + 1;
    txt(`CHAPTER ${String(n).padStart(2, "0")}`, 1280, 560, 44, "#f0b868", a, "center", SANS, 700, 18);
    const words = ch.title.split(" "); let lines: string[] = [ch.title];
    if (ch.title.length > 26) { const mid = Math.ceil(words.length / 2); lines = [words.slice(0, mid).join(" "), words.slice(mid).join(" ")]; }
    lines.forEach((l, k) => txt(l, 1280 + (1 - easeOut(clamp(p / 1.6))) * 60, 690 + k * 130 - (lines.length - 1) * 45, 120, "#fff6e4", a * easeOut(clamp(p / 1.4)), "center", SERIF, 700, 2));
    const yy = 690 + (lines.length - 1) * 85 + 90;
    c.save(); c.globalAlpha = a; c.fillStyle = "#f0b868"; const wdt = 760 * easeOut(clamp(p / 1.8)); c.fillRect(1280 - wdt / 2, yy - 70, wdt, 3); c.restore();
    txt(ch.sub, 1280, yy + 10, 48, "#e8d8b8", a * clamp((p - 0.6) / 1.0), "center", SANS, 500, 10);
  }
  // ---- chapter chip for a few seconds after each chapter begins narrating
  for (const ch of CHAPTERS) {
    if (ch.id === "C0") continue;
    const s0 = ch.t0 + 0.4, p = t - s0;
    if (p > 0 && p < 5 && !ch.gap) txt(`${ch.id.slice(1).padStart(2, "0")}  ${ch.title.toUpperCase()}`, 120, 120, 30, "#f0b868", Math.min(clamp(p / 0.6), clamp((5 - p) / 0.8)), "left", SANS, 700, 8);
    if (p > 0 && p < 5 && ch.gap) txt(`${ch.id.slice(1).padStart(2, "0")}  ${ch.title.toUpperCase()}`, 120, 120, 30, "#f0b868", Math.min(clamp(p / 0.6), clamp((5 - p) / 0.8)) * 0.8, "left", SANS, 700, 8);
  }
  // ---- lower-third for the shot's label
  if (shot?.label) {
    const [d, s] = shot.label.split("|");
    const p = t - shot.t0 - 0.3, dur = Math.min(4.6, shot.t1 - shot.t0 - 0.5);
    if (p > 0 && p < dur) {
      const a = Math.min(clamp(p / 0.5), clamp((dur - p) / 0.5)), sl = (1 - easeOut(clamp(p / 0.6))) * 70;
      c.save(); c.globalAlpha = a * 0.85; c.fillStyle = "rgba(6,8,12,0.55)"; const w = Math.max(560, Math.min(1500, (s ? s.length : 10) * 26 + 160)); c.fillRect(110 - sl, 1000, w, s ? 150 : 100); c.fillStyle = "#f0b868"; c.fillRect(110 - sl, 1000, 8, s ? 150 : 100); c.restore();
      txt(d, 146 - sl, 1070, 56, "#f6c27a", a, "left", SERIF, 700, 2);
      if (s) txt(s, 146 - sl, 1124, 36, "#f2ead8", a, "left", SANS, 500, 1);
    }
  }
  // ---- end credits
  const c0 = VO_END + 2.5, c1 = DURATION - 7;
  if (t > c0) {
    const u = clamp((t - c0) / (c1 - c0)), y0 = 1500 - u * (CREDITS.length * 92 + 1500);
    const a = Math.min(clamp((t - c0) / 1.5), clamp((DURATION - 1.5 - t) / 1.5));
    c.save(); c.globalAlpha = a * 0.78; c.fillStyle = "#05070b"; c.fillRect(0, 0, 2560, 1440); c.restore();
    CREDITS.forEach(([k, s], i) => {
      const y = y0 + i * 92; if (y < -100 || y > 1540 || !s) return;
      if (k === "h") txt(s, 1280, y, 110, "#fff2d8", a, "center", SERIF, 700, 12);
      else if (k === "s") txt(s, 1280, y, 44, "#f0b868", a, "center", SANS, 500, 8);
      else if (k === "k") txt(s, 1280, y, 30, "#f0b868", a, "center", SANS, 700, 16);
      else if (k === "q") txt(s, 1280, y, 52, "#fff6e4", a, "center", SERIF, 500, 2);
      else txt(s, 1280, y, 34, "#e4dcc8", a, "center", SANS, 400, 1);
    });
  }
  c.restore();
}
