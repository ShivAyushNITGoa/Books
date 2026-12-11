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
  // ---- opening premise card (Carrington: a small factual context card over the first seconds)
  if (t > 0.4 && t < 5.0) {
    const a = clamp(Math.min((t - 0.4) / 0.3, (5.0 - t) / 0.5));
    c.save(); c.globalAlpha = a; c.fillStyle = "rgba(4,15,28,0.70)"; c.fillRect(70, 150, 970, 166); c.restore();
    txt("FROM BEADS TO AI", 100, 210, 42, "#f2dcc0", a, "left", SANS, 650, 2);
    txt("Five thousand years of computing \u2014 from counting beads to generative AI", 100, 272, 28, "#d3dfe0", a, "left", SANS, 450, 1);
  }
  // ---- chapter title on arrival only (Carrington: title alone, cream, top-left, gone in 3.1 s;
  //      no ordinal, no navigation furniture over the action)
  for (const ch of CHAPTERS) {
    if (ch.id === "C0") continue;
    const age = t - ch.t0;
    if (age < 0 || age >= 3.1) continue;
    const a = clamp(Math.min(age / 0.3, (3.1 - age) / 0.5));
    // soft corner scrim so the title never fights bright set dressing behind it
    const sg = c.createLinearGradient(0, 0, 760, 190);
    sg.addColorStop(0, `rgba(3,8,16,${0.55 * a})`); sg.addColorStop(1, "rgba(3,8,16,0)");
    c.save(); c.fillStyle = sg; c.fillRect(0, 0, 760, 190); c.restore();
    txt(ch.title.toUpperCase(), 76, 96, ch.title.length > 30 ? 28 : ch.title.length > 24 ? 34 : 42, "#f5ead6", a, "left", SANS, 650, 4);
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
