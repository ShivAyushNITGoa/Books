import words from "./words.json";
import { clamp, sstep } from "./util";

type W = [string, number, number];
const WORDS = words as W[];

/** caption phrases: sentence chunks (<= 12 words, split at punctuation) — Carrington-style clean captions */
interface Phrase {
  t0: number;
  t1: number;
  w: W[];
}
export const PHRASES: Phrase[] = (() => {
  const out: Phrase[] = [];
  let cur: W[] = [];
  const flush = () => {
    if (cur.length) out.push({ t0: cur[0][1], t1: cur[cur.length - 1][2] + 0.25, w: cur });
    cur = [];
  };
  WORDS.forEach((w, i) => {
    cur.push(w);
    const end = /[.?!]$/.test(w[0]);
    const soft = /[,:]$/.test(w[0]) && cur.length >= 6;
    const gap = WORDS[i + 1] ? WORDS[i + 1][1] - w[2] > 0.35 : true;
    if (end || soft || cur.length >= 12 || (gap && cur.length >= 4)) flush();
  });
  flush();
  return out;
})();

const SANS = "Inter, 'Helvetica Neue', Arial, sans-serif";

export interface OverlayOpts {
  captions: boolean;
  /** kept for API compatibility; the Carrington pass removed all HUD-style graphics */
  gfx?: boolean;
  project: (x: number, y: number, z: number) => [number, number] | null;
}

export function drawOverlay(c: CanvasRenderingContext2D, t: number, W: number, H: number, o: OverlayOpts) {
  // always start from a known transform so nothing from a previous frame survives
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.clearRect(0, 0, W, H);
  c.save();
  c.scale(W / 2560, H / 1440);
  const w = 2560,
    h = 1440;
  c.textBaseline = "alphabetic";

  /* --- Carrington vignette: a constant, subtle darkening toward the edges --- */
  const vg = c.createRadialGradient(1280, 660, 360, 1280, 660, 1480);
  vg.addColorStop(0, "rgba(3,12,24,0)");
  vg.addColorStop(1, "rgba(3,12,24,0.32)");
  c.fillStyle = vg;
  c.fillRect(0, 0, w, h);

  /* --- captions: whole-phrase cream on a quiet dark box, centred, no karaoke highlight --- */
  if (o.captions) {
    const ph = PHRASES.find((p) => t >= p.t0 - 0.05 && t < p.t1);
    if (ph) {
      c.save();
      c.font = `600 48px ${SANS}`;
      (c as unknown as { letterSpacing: string }).letterSpacing = "1px";
      const text = ph.w.map((x) => x[0]).join(" ");
      // wrap to at most two lines within 79% of the frame (Carrington's caption measure)
      const maxW = 2020;
      const rows: string[] = [];
      let line = "";
      for (const word of text.split(" ")) {
        const cand = line ? line + " " + word : word;
        if (line && c.measureText(cand).width > maxW) { rows.push(line); line = word; } else line = cand;
      }
      if (line) rows.push(line);
      const widths = rows.map((r) => c.measureText(r).width);
      const bw = Math.max(...widths) + 88,
        bh = rows.length * 62 + 48;
      const bx = (w - bw) / 2,
        by = 1364 - bh;
      const a = sstep(ph.t0 - 0.05, ph.t0 + 0.12, t) * (1 - sstep(ph.t1 - 0.12, ph.t1, t));
      c.globalAlpha = clamp(a);
      c.fillStyle = "rgba(5,19,31,0.91)";
      c.beginPath();
      c.roundRect(bx, by, bw, bh, 16);
      c.fill();
      c.fillStyle = "#f7f1e5";
      c.textAlign = "center";
      rows.forEach((r, i) => c.fillText(r, w / 2, by + 62 + i * 62));
      c.restore();
    }
  }
  c.restore();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
}
