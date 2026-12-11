import { captionAt, vt } from "./voices";
import { shotAt } from "./director";
import { clamp } from "./util";

export interface OverlayOpts {
  captions: boolean;
  project: (x: number, y: number, z: number) => [number, number] | null;
}

const SANS = "'Inter', 'Helvetica Neue', Arial, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";

/**
 * Burned-in layer: the chapter title cards, the shot's own title (dates and
 * names that the narration says), projected labels and the caption.
 * Everything is laid out in a fixed 2560×1440 space and scaled to the canvas.
 */
export function drawOverlay(c: CanvasRenderingContext2D, t: number, W: number, H: number, o: OverlayOpts) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.clearRect(0, 0, W, H);
  c.save();
  c.scale(W / 2560, H / 1440);
  const w = 2560;
  const h = 1440;
  c.textBaseline = "alphabetic";

  const text = (
    s: string,
    x: number,
    y: number,
    a: number,
    size: number,
    color = "#f4e6c8",
    align: CanvasTextAlign = "left",
    font = SANS,
    spacing = 6,
    weight = 600,
  ) => {
    if (a <= 0.002 || !s) return;
    c.save();
    c.globalAlpha = clamp(a);
    c.font = `${weight} ${size}px ${font}`;
    c.textAlign = align;
    c.fillStyle = color;
    c.shadowColor = "rgba(0,0,0,0.75)";
    c.shadowBlur = size * 0.6;
    (c as unknown as { letterSpacing: string }).letterSpacing = `${spacing}px`;
    c.fillText(s, x, y);
    c.restore();
  };

  const shot = shotAt(t);

  /* ---------- shot-owned titles (dates, names, places) ---------- */
  if (shot.title) {
    const a = clamp((t - shot.t0) / 0.4) * clamp((shot.t1 - t) / 0.4);
    const lines = shot.title.split("\n");
    lines.forEach((ln, i) => {
      const isSub = i > 0;
      text(
        ln,
        132,
        h - 198 - (lines.length - 1 - i) * 62,
        a * (isSub ? 0.85 : 1),
        isSub ? 40 : 62,
        isSub ? "#d8c9a8" : "#f6e6c4",
        "left",
        isSub ? SERIF : SANS,
        isSub ? 2 : 10,
        isSub ? 400 : 650,
      );
    });
    // thin rule
    c.save();
    c.globalAlpha = a * 0.5;
    c.fillStyle = "#e6c88a";
    c.fillRect(130, h - 236 - (lines.length - 1) * 62, 3, 74 + (lines.length - 1) * 62);
    c.restore();
  }

  /* ---------- caption ---------- */
  if (o.captions) {
    const cap = captionAt(vt(t));
    if (cap) {
      const lines = cap.split("\n");
      const size = 46;
      c.save();
      c.font = `500 ${size}px ${SANS}`;
      c.textAlign = "center";
      c.textBaseline = "alphabetic";
      (c as unknown as { letterSpacing: string }).letterSpacing = "0.5px";
      const fade = Math.min(clamp((t - shot.t0) / 0.18), 1) * 0.96;
      lines.forEach((ln, i) => {
        const y = h - 104 - (lines.length - 1 - i) * (size * 1.28);
        const m = c.measureText(ln).width;
        c.globalAlpha = fade * 0.42;
        c.fillStyle = "#000";
        const bh = size * 0.72;
        roundRect(c, w / 2 - m / 2 - 22, y - bh, m + 44, bh + 16, 10);
        c.fill();
        c.globalAlpha = fade;
        c.shadowColor = "rgba(0,0,0,0.9)";
        c.shadowBlur = 12;
        c.fillStyle = "#f2ece2";
        c.fillText(ln, w / 2, y);
      });
      c.restore();
    }
  }
  c.restore();
}

function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
