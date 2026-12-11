import words from "./words.json";
import { abacusState } from "./abacusLogic";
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
const SERIF = "Georgia, 'Times New Roman', serif";

export interface OverlayOpts {
  captions: boolean;
  /** draw the editorial graphics (keyword cards, abacus HUD, chips, swirl); captions are gated separately */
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

  /* --- editorial graphics (restored at the user's request; the chapter chyron stays removed) --- */
  if (o.gfx !== false) {
    const label = (text: string, x: number, y: number, a: number, size = 44, color = "#f6e2b8", align: CanvasTextAlign = "left", font = SANS, spacing = 8) => {
      c.save();
      c.globalAlpha = clamp(a);
      c.font = `600 ${size}px ${font}`;
      c.textAlign = align;
      c.fillStyle = color;
      c.shadowColor = "rgba(0,0,0,0.6)";
      c.shadowBlur = 18;
      (c as unknown as { letterSpacing: string }).letterSpacing = `${spacing}px`;
      c.fillText(text, x, y);
      c.restore();
    };
    const window = (t0: number, t1: number, fi = 0.4, fo = 0.4) => sstep(t0, t0 + fi, t) * (1 - sstep(t1 - fo, t1, t));
    /* --- keywords --- */
    const kws: [string, number, number][] = [
      ["CALCULATE", 35.95, 36.78],
      ["STORE", 36.75, 37.48],
      ["PROCESS", 37.45, 38.4],
    ];
    kws.forEach(([k, a, b]) => {
      const kk = window(a, b, 0.15, 0.2);
      if (kk > 0) label(k, 170, h - 330, kk, 110, "#fff3d8", "left", SERIF, 14);
    });
    /* --- abacus HUD --- */
    if (t > 58.6 && t < 71.4) {
      const a = window(58.8, 71.4, 0.5, 0.6);
      const st = abacusState(t);
      c.save();
      c.globalAlpha = a;
      c.fillStyle = "rgba(14,10,6,0.62)";
      c.strokeStyle = "rgba(233,179,90,0.8)";
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(w - 640, 130, 490, 230, 22);
      c.fill();
      c.stroke();
      c.restore();
      label("ABACUS \u00b7 VALUE", w - 600, 185, a, 30, "#e9b35a", "left", SANS, 8);
      label(st.value.toLocaleString("en-US"), w - 600, 290, a, 112, "#fff3d8", "left", SERIF, 4);
      if (st.label) label(st.label, w - 600, 340, a * (st.label === "SET" ? 0.7 : 1), 40, st.label.startsWith("\u2212") ? "#ff9a7a" : "#9fe0a0", "left", SANS, 6);
    }
    /* --- numerals swirling over the merchant's head (too much to track) --- */
    if (t > 50.3 && t < 54.4) {
      const head = o.project(-0.1, 1.95, -2.7);
      if (head) {
        const grow = sstep(50.3, 52.6, t);
        const over = sstep(52.8, 53.6, t);
        const n = Math.floor(8 + grow * 38);
        const fade = 1 - sstep(53.9, 54.4, t);
        for (let i = 0; i < n; i++) {
          const sd = i * 91.7;
          const ang = sd + t * (0.6 + (i % 5) * 0.12);
          const rad = 120 + (i % 7) * 46 + grow * 120;
          const jx = over * Math.sin(t * 40 + i) * 14,
            jy = over * Math.cos(t * 37 + i) * 14;
          const hx = head[0] * (2560 / W) + Math.cos(ang) * rad * 1.4 + jx;
          const hy = head[1] * (1440 / H) - 60 + Math.sin(ang) * rad * 0.7 + jy;
          const g = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "\u0391", "\u0392", "\u0393", "\u0394", "\u0395", "\u0399\u0399\u0399", "\u03a7\u03a7", "\u00f7", "\u00d7", "+"][(i * 7) % 20];
          c.save();
          c.globalAlpha = fade * (0.35 + 0.65 * ((i % 4) / 3)) * (0.3 + 0.7 * sstep(50.3 + i * 0.03, 50.9 + i * 0.03, t));
          c.font = `700 ${40 + (i % 5) * 10}px ${SERIF}`;
          c.fillStyle = over > 0.5 && i % 3 === 0 ? "#ff8a6a" : "#f6e2b8";
          c.shadowColor = "rgba(0,0,0,.7)";
          c.shadowBlur = 12;
          c.textAlign = "center";
          c.fillText(g, hx, hy);
          c.restore();
        }
      }
    }
    /* --- globe place chips --- */
    const places = ["MESOPOTAMIA", "GREECE", "EGYPT", "ROME", "CHINA"];
    const pt = [75.7, 76.3, 76.9, 77.5, 78.1];
    places.forEach((pl, i) => {
      const a = sstep(pt[i], pt[i] + 0.4, t) * (1 - sstep(80.0, 80.3, t));
      if (a > 0) label(pl, 170, h - 420 + i * 60, a, 36, "#fff3d8", "left", SANS, 10);
    });
    const qa = window(72.3, 75.6, 0.5, 0.5);
    if (qa > 0) label("ONE INVENTOR?  ONE PLACE?", w / 2, 190, qa, 56, "#f6e2b8", "center", SERIF, 12);
    /* --- sea card --- */
    const sa = window(87.4, 89.4, 0.4, 0.4);
    if (sa > 0) {
      label("ANTIKYTHERA \u00b7 AEGEAN SEA", 170, 200, sa, 56, "#fff3d8", "left", SERIF, 8);
      label("A SPONGE-DIVERS' DISCOVERY, 1900", 170, 255, sa, 32, "#9fe6f2", "left", SANS, 10);
    }
  }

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
