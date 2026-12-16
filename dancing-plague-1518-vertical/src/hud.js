// Medieval Illuminated HUD, Circular AnimationJsx Watermark & Word-Synced Kinetic Captions
import { W, H, clamp, smooth, invLerp, rrPath, drawText } from "./utils.js";

export const SCENE_META = [
  { id: "01-endless",   badge: "JULY 1518",          title: "ENDLESS DANCE PARTY", color: "#B82222" },
  { id: "02-woman",     badge: "STRASBOURG",         title: "IT BEGINS WITH ONE",  color: "#D97706" },
  { id: "03-crowd",     badge: "WEEKS LATER",        title: "HUNDREDS JOIN IN",    color: "#B83B2A" },
  { id: "04-serious",   badge: "EXHAUSTION",         title: "NOT A FLASH MOB",     color: "#475569" },
  { id: "05-curse",     badge: "SAINT VITUS",        title: "THE CURSE THEORY",    color: "#7209B7" },
  { id: "06-stress",    badge: "PSYCHOLOGY",         title: "HARDSHIP & STRESS",   color: "#C2410C" },
  { id: "07-ergot",     badge: "MICROSCOPY",         title: "THE ERGOT THEORY",    color: "#15803D" },
  { id: "08-shrine",    badge: "SEPT 1518",          title: "HILLTOP SHRINE",      color: "#2A7B50" },
  { id: "09-punchline", badge: "UNSOLVED",           title: "VIRAL CHALLENGE?",    color: "#D49B2A" },
];

export function getSceneIndex(t, timeline) {
  const secs = timeline.sections;
  for (let i = secs.length - 1; i >= 0; i--) {
    if (t >= secs[i].t0 - 0.12) return i;
  }
  return 0;
}

export function drawHUD(ctx, t, timeline, words, logoImg) {
  const sIdx = getSceneIndex(t, timeline);
  const meta = SCENE_META[sIdx] || SCENE_META[0];
  const outroHide = 1 - smooth(invLerp(timeline.duration - 4.7, timeline.duration - 4.0, t));

  // 1. Top-Left Medieval Chapter Badge
  if (outroHide > 0.02) {
    ctx.save();
    ctx.globalAlpha = outroHide;
    rrPath(ctx, 28, 30, 412, 50, 25);
    ctx.fillStyle = "rgba(16, 11, 12, 0.80)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255, 209, 102, 0.48)";
    ctx.stroke();

    rrPath(ctx, 35, 36, 152, 38, 19);
    ctx.fillStyle = meta.color;
    ctx.fill();
    drawText(ctx, meta.badge, 111, 56, { size: 13.5, weight: 900, color: "#FFF8EA" });
    drawText(ctx, meta.title, 312, 56, { size: 15, weight: 900, color: "#FFD166" });
    ctx.restore();
  }

  // 2. Top-Right Circular AnimationJsx Watermark (CIRCULAR PART ONLY!)
  if (outroHide > 0.02 && logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
    const cx = W - 56, cy = 55, r = 27;
    ctx.save();
    ctx.globalAlpha = 0.92 * outroHide;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    ctx.drawImage(logoImg, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = "#FFD166";
    ctx.stroke();
    ctx.restore();
  }

  // 3. Word-by-Word Kinetic Bottom Captions (4 words per chunk)
  if (words && words.length) {
    let activeIdx = -1;
    for (let i = 0; i < words.length; i++) {
      if (t >= words[i].t0 - 0.04 && t <= words[i].t1 + 0.14) {
        activeIdx = i;
        break;
      }
    }
    if (activeIdx >= 0) {
      const activeBeat = words[activeIdx].beat;
      const beatWords = [];
      let localActive = 0;
      for (let i = 0; i < words.length; i++) {
        if (words[i].beat === activeBeat) {
          if (i === activeIdx) localActive = beatWords.length;
          beatWords.push(words[i]);
        }
      }
      const chunkSize = 4;
      const chunkStart = Math.floor(localActive / chunkSize) * chunkSize;
      const chunk = beatWords.slice(chunkStart, chunkStart + chunkSize);
      const activeInChunk = localActive - chunkStart;

      ctx.save();
      ctx.font = "900 30px Inter, system-ui, sans-serif";
      const gap = 14;
      const widths = chunk.map((w) => ctx.measureText(w.w).width);
      const totalW = widths.reduce((a, b) => a + b, 0) + gap * (chunk.length - 1);
      const pillW = Math.min(W - 44, totalW + 46);
      const pillX = (W - pillW) / 2;
      const pillY = 1106;

      rrPath(ctx, pillX, pillY, pillW, 68, 18);
      ctx.fillStyle = "rgba(14, 10, 11, 0.88)";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "rgba(255, 209, 102, 0.48)";
      ctx.stroke();

      const scaleX = totalW > pillW - 36 ? (pillW - 36) / totalW : 1;
      let curX = W / 2 - (totalW * scaleX) / 2;
      chunk.forEach((wd, idx) => {
        const ww = widths[idx] * scaleX;
        const isAct = idx === activeInChunk;
        if (isAct) {
          rrPath(ctx, curX - 8, pillY + 12, ww + 16, 44, 10);
          ctx.fillStyle = "#FFD166";
          ctx.fill();
        }
        drawText(ctx, wd.w, curX + ww / 2, pillY + 35, {
          size: Math.round(30 * scaleX),
          weight: 900,
          color: isAct ? "#16100C" : "#FFF8EA",
        });
        curX += ww + gap * scaleX;
      });
      ctx.restore();
    }
  }

  // 4. Bottom Cinema Timeline Progress Bar
  const prog = clamp(t / (timeline.duration || 94.2));
  ctx.save();
  rrPath(ctx, 28, H - 22, W - 56, 7, 3.5);
  ctx.fillStyle = "rgba(255, 248, 232, 0.16)";
  ctx.fill();
  rrPath(ctx, 28, H - 22, Math.max(8, (W - 56) * prog), 7, 3.5);
  const pg = ctx.createLinearGradient(28, 0, W - 28, 0);
  pg.addColorStop(0, "#E63946");
  pg.addColorStop(0.5, "#FFD166");
  pg.addColorStop(1, "#06D6A0");
  ctx.fillStyle = pg;
  ctx.fill();
  ctx.restore();
}
