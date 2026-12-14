// Core Canvas 2D helpers, engineering blueprint backdrops, AnimationJsx HUD, and crisp Inter 900 captions
export const W = 1080;
export const H = 1920;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => clamp((v - a) / (b - a || 1e-6), 0, 1);
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeInOut = (t) => {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutBack = (t) => {
  const x = clamp(t, 0, 1);
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const easeElastic = (t) => {
  const x = clamp(t, 0, 1);
  if (x === 0 || x === 1) return x;
  return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
};

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function drawOutlinedText(ctx, text, x, y, opts = {}) {
  const {
    font = '900 58px "Inter", sans-serif',
    fill = "#ffffff",
    stroke = "#040b18",
    strokeWidth = 12,
    align = "center",
    baseline = "middle",
    shadow = "rgba(0,0,0,0.45)",
  } = opts;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (shadow) {
    ctx.shadowColor = shadow;
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
  }
  if (strokeWidth > 0) {
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = stroke;
    ctx.strokeText(text, x, y);
  }
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawStamp(ctx, text, cx, cy, angle = -0.1, color = "#ff3b5c", scale = 1) {
  if (scale <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.font = '900 54px "Inter", sans-serif';
  const tw = ctx.measureText(text).width;
  const pw = tw + 68;
  const ph = 104;
  ctx.fillStyle = "rgba(4, 10, 22, 0.86)";
  roundRect(ctx, -pw / 2 + 8, -ph / 2 + 10, pw, ph, 18);
  ctx.fill();
  ctx.fillStyle = "#fff9ef";
  roundRect(ctx, -pw / 2, -ph / 2, pw, ph, 18);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 3);
  ctx.restore();
}

export function drawSparkle(ctx, cx, cy, r = 16, fill = "#ffbe3b") {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.32;
    const a = (i * Math.PI) / 4;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawCheckBadge(ctx, cx, cy, ok = true, r = 30) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = ok ? "#2ee59d" : "#ff3b5c";
  ctx.strokeStyle = "#040b18";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#040b18";
  ctx.lineWidth = r * 0.28;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  if (ok) {
    ctx.moveTo(-r * 0.48, 0);
    ctx.lineTo(-r * 0.12, r * 0.36);
    ctx.lineTo(r * 0.52, -r * 0.38);
  } else {
    ctx.moveTo(-r * 0.38, -r * 0.38);
    ctx.lineTo(r * 0.38, r * 0.38);
    ctx.moveTo(r * 0.38, -r * 0.38);
    ctx.lineTo(-r * 0.38, r * 0.38);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawArrow(ctx, x1, y1, x2, y2, opts = {}) {
  const { color = "#ffbe3b", width = 10, head = 26, glow = null } = opts;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  if (glow) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = 18;
  }
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(ang) * head * 0.65, y2 - Math.sin(ang) * head * 0.65);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(ang - 0.52) * head, y2 - Math.sin(ang - 0.52) * head);
  ctx.lineTo(x2 - Math.cos(ang + 0.52) * head, y2 - Math.sin(ang + 0.52) * head);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawGear(ctx, cx, cy, outerR, teeth = 10, rot = 0, fill = "rgba(255,190,59,0.12)", stroke = "rgba(255,190,59,0.28)") {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const innerR = outerR * 0.78;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i * Math.PI) / teeth;
    const a1 = ((i + 0.6) * Math.PI) / teeth;
    const r = i % 2 === 0 ? outerR : innerR;
    if (i === 0) ctx.moveTo(Math.cos(a0) * r, Math.sin(a0) * r);
    else ctx.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
    ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, outerR * 0.38, 0, Math.PI * 2);
  ctx.fillStyle = "#061126";
  ctx.fill();
  if (stroke) ctx.stroke();
  ctx.restore();
}

// Sleek AnimationJsx midnight-navy & warm-gold engineering blueprint backdrop
export function drawBlueprintBG(ctx, t, opts = {}) {
  const { shiftX = 0, shiftY = 0, accent = "gold", gears = true } = opts;
  const g = ctx.createRadialGradient(W * 0.5, H * 0.42, 100, W * 0.5, H * 0.5, 1300);
  if (accent === "cyan") {
    g.addColorStop(0, "#102d54");
    g.addColorStop(0.6, "#081933");
    g.addColorStop(1, "#040a18");
  } else {
    g.addColorStop(0, "#12264a");
    g.addColorStop(0.58, "#08152e");
    g.addColorStop(1, "#040a18");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Crisp subtle blueprint major + minor grid
  ctx.save();
  const step = 72;
  const ox = ((-shiftX % step) + step) % step;
  const oy = ((-shiftY % step) + step) % step;
  ctx.strokeStyle = "rgba(110, 185, 255, 0.065)";
  ctx.lineWidth = 1.5;
  for (let x = ox; x < W; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = oy; y < H; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Subtle CAD ruler ticks along far left & right edges + faint compass arcs
  ctx.strokeStyle = "rgba(255, 190, 59, 0.14)";
  ctx.lineWidth = 2;
  for (let y = 120; y < H - 140; y += 36) {
    const major = (y - 120) % 144 === 0;
    const len = major ? 20 : 10;
    ctx.beginPath();
    ctx.moveTo(12, y);
    ctx.lineTo(12 + len, y);
    ctx.moveTo(W - 12, y);
    ctx.lineTo(W - 12 - len, y);
    ctx.stroke();
  }

  // Faint floating golden drafting arcs & luminous engineering dust motes
  ctx.strokeStyle = "rgba(77, 232, 255, 0.07)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(W * 0.5, H * 0.44, 480 + Math.sin(t * 0.6) * 14, t * 0.15, t * 0.15 + Math.PI * 1.15);
  ctx.stroke();
  for (let p = 0; p < 18; p++) {
    const px = ((p * 197 + t * (14 + (p % 3) * 6)) % W);
    const py = ((p * 271 - t * 10 + H) % H);
    const a = 0.12 + 0.16 * Math.sin(t * 2.8 + p);
    ctx.fillStyle = p % 2 === 0 ? `rgba(255, 190, 59, ${a})` : `rgba(77, 232, 255, ${a})`;
    ctx.beginPath();
    ctx.arc(px, py, 2.5 + (p % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  if (gears) {
    drawGear(ctx, 110, 290, 135, 12, t * 0.22, "rgba(255,190,59,0.05)", "rgba(255,190,59,0.14)");
    drawGear(ctx, 250, 390, 72, 9, -t * 0.38, "rgba(77,232,255,0.04)", "rgba(77,232,255,0.13)");
    drawGear(ctx, 980, 1320, 165, 14, -t * 0.18, "rgba(77,232,255,0.04)", "rgba(77,232,255,0.12)");
  }
  ctx.restore();
}

// Scenic golden-hour mountain railway sky, snow-capped peaks, pine forest, birds & signals!
export function drawScenicSkyBG(ctx, t, opts = {}) {
  const { golden = false } = opts;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (golden) {
    g.addColorStop(0, "#102348");
    g.addColorStop(0.30, "#2b4a7d");
    g.addColorStop(0.52, "#ee8e48");
    g.addColorStop(0.70, "#1c3354");
    g.addColorStop(1, "#071022");
  } else {
    g.addColorStop(0, "#091d3d");
    g.addColorStop(0.34, "#194a7a");
    g.addColorStop(0.54, "#4b91c2");
    g.addColorStop(0.66, "#172d4a");
    g.addColorStop(1, "#060e1f");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Glowing sun + warm light rays
  ctx.save();
  const sunY = golden ? 650 : 470;
  const sg = ctx.createRadialGradient(W * 0.5, sunY, 30, W * 0.5, sunY, 440);
  sg.addColorStop(0, golden ? "rgba(255, 238, 155, 0.82)" : "rgba(220, 248, 255, 0.48)");
  sg.addColorStop(0.45, golden ? "rgba(255, 160, 68, 0.30)" : "rgba(120, 210, 255, 0.16)");
  sg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W, H);

  // Drifting stylized clouds
  for (let c = 0; c < 6; c++) {
    const cx = ((c * 290 + t * (16 + c * 4)) % (W + 380)) - 190;
    const cy = 190 + (c % 3) * 112;
    ctx.fillStyle = golden ? "rgba(255, 222, 180, 0.24)" : "rgba(215, 242, 255, 0.18)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 118, 28, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 46, cy - 12, 68, 24, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 48, cy - 8, 60, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soaring birds gliding gently across the sky
  ctx.strokeStyle = golden ? "rgba(20, 24, 42, 0.55)" : "rgba(220, 244, 255, 0.45)";
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  for (let b = 0; b < 4; b++) {
    const bx = ((b * 260 + t * (34 + b * 7)) % (W + 180)) - 90;
    const by = 280 + b * 55 + Math.sin(t * 3 + b) * 12;
    const flap = Math.sin(t * 8 + b * 1.6) * 8;
    ctx.beginPath();
    ctx.moveTo(bx - 18, by - flap);
    ctx.quadraticCurveTo(bx - 8, by - 8, bx, by);
    ctx.quadraticCurveTo(bx + 8, by - 8, bx + 18, by - flap);
    ctx.stroke();
  }

  // Distant snow-capped alpine mountain range
  ctx.fillStyle = golden ? "#192b4d" : "#143559";
  ctx.beginPath();
  ctx.moveTo(0, 960);
  ctx.lineTo(155, 570);
  ctx.lineTo(355, 760);
  ctx.lineTo(575, 535);
  ctx.lineTo(805, 745);
  ctx.lineTo(985, 595);
  ctx.lineTo(W, 710);
  ctx.lineTo(W, 1100);
  ctx.lineTo(0, 1100);
  ctx.closePath();
  ctx.fill();

  // Snow caps catching sunlight
  ctx.fillStyle = golden ? "rgba(255, 224, 180, 0.45)" : "rgba(215, 240, 255, 0.42)";
  [[155, 570, 52], [575, 535, 66], [985, 595, 44]].forEach(([px, py, s]) => {
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - s, py + s * 1.15);
    ctx.lineTo(px - s * 0.3, py + s * 0.9);
    ctx.lineTo(px + s * 0.15, py + s * 1.1);
    ctx.lineTo(px + s * 0.9, py + s * 1.05);
    ctx.closePath();
    ctx.fill();
  });

  // Closer dark forested foothills
  ctx.fillStyle = golden ? "#111e38" : "#0b213b";
  ctx.beginPath();
  ctx.moveTo(0, 980);
  ctx.lineTo(240, 740);
  ctx.lineTo(480, 865);
  ctx.lineTo(760, 735);
  ctx.lineTo(W, 840);
  ctx.lineTo(W, 1200);
  ctx.lineTo(0, 1200);
  ctx.closePath();
  ctx.fill();

  // Flanking tall stylized pine trees along both embankment edges!
  const drawPine = (px, py, sc) => {
    ctx.fillStyle = golden ? "#0b1a2e" : "#092638";
    for (let k = 0; k < 3; k++) {
      const w = (48 - k * 10) * sc;
      const y = py - k * 36 * sc;
      ctx.beginPath();
      ctx.moveTo(px, y - 58 * sc);
      ctx.lineTo(px - w, y);
      ctx.lineTo(px + w, y);
      ctx.closePath();
      ctx.fill();
    }
  };
  [45, 115, 175, 905, 965, 1035].forEach((tx, idx) => {
    drawPine(tx, 1080 + (idx % 2) * 35, 1.05 + (idx % 3) * 0.18);
  });

  // Blinking railway signal post on the right embankment!
  {
    const blink = Math.floor(t * 2.5) % 2 === 0;
    ctx.strokeStyle = "#5d7491";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(925, 1180);
    ctx.lineTo(925, 935);
    ctx.stroke();
    ctx.fillStyle = "#081224";
    roundRect(ctx, 903, 910, 44, 86, 14);
    ctx.fill();
    ctx.fillStyle = blink ? "#2ee59d" : "#154233";
    if (blink) { ctx.shadowColor = "#2ee59d"; ctx.shadowBlur = 18; }
    ctx.beginPath();
    ctx.arc(925, 935, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = !blink ? "#ffbe3b" : "#4a3814";
    ctx.beginPath();
    ctx.arc(925, 970, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Top-right AnimationJsx circular badge watermark ONLY (zero top-left text pill!)
export function drawChannelHUD(ctx, t, logoImg, opts = {}) {
  const { showWatermark = true } = opts;
  ctx.save();
  const vg = ctx.createRadialGradient(W / 2, H / 2, 540, W / 2, H / 2, 1280);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(2, 6, 16, 0.48)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  if (showWatermark && logoImg && logoImg.complete) {
    const size = 128;
    const x = W - size - 34;
    const y = 36;
    ctx.save();
    ctx.shadowColor = "rgba(255, 178, 38, 0.55)";
    ctx.shadowBlur = 22;
    ctx.drawImage(logoImg, x, y, size, size);
    ctx.restore();
  }
  ctx.restore();
}

// Crisp karaoke lower-third captions in Inter 900 with generous word spacing
export function buildCaptionChunks(words) {
  const chunks = [];
  let cur = [];
  const flush = () => {
    if (!cur.length) return;
    chunks.push({ words: cur, t0: cur[0][1], t1: cur[cur.length - 1][2] });
    cur = [];
  };
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (cur.length > 0) {
      const prev = cur[cur.length - 1];
      const gap = w[1] - prev[2];
      const charCount = cur.reduce((s, x) => s + x[0].length + 1, 0) + w[0].length;
      if (gap > 0.34 || cur.length >= 4 || charCount > 25 || /[.!?]$/.test(prev[0])) {
        flush();
      }
    }
    cur.push(w);
  }
  flush();
  return chunks;
}

export function drawCaptions(ctx, t, chunks) {
  let active = null;
  for (let i = 0; i < chunks.length; i++) {
    if (t >= chunks[i].t0 - 0.04 && t <= chunks[i].t1 + 0.14) {
      active = chunks[i];
      break;
    }
  }
  if (!active) return;

  const y = 1645;
  ctx.save();
  ctx.font = '900 62px "Inter", sans-serif';
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const spaceW = ctx.measureText(" ").width + 12;
  const widths = active.words.map((w) => ctx.measureText(w[0]).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + spaceW * (widths.length - 1);

  const bgW = Math.min(W - 64, totalW + 76);
  ctx.fillStyle = "rgba(4, 10, 22, 0.72)";
  roundRect(ctx, W / 2 - bgW / 2, y - 56, bgW, 112, 28);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 190, 59, 0.25)";
  ctx.lineWidth = 3;
  ctx.stroke();

  let x = W / 2 - totalW / 2;
  active.words.forEach((w, idx) => {
    const ww = widths[idx];
    const isNow = t >= w[1] - 0.03 && t <= w[2] + 0.06;
    const isPast = t > w[2] + 0.06;
    const pop = isNow ? 1 + 0.08 * Math.sin(clamp((t - w[1]) / Math.max(0.08, w[2] - w[1]), 0, 1) * Math.PI) : 1;

    ctx.save();
    ctx.translate(x + ww / 2, y);
    ctx.scale(pop, pop);
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#040a18";
    ctx.textAlign = "center";
    ctx.strokeText(w[0], 0, 0);
    ctx.fillStyle = isNow ? "#ffbe3b" : isPast ? "#ffe6a3" : "#ffffff";
    ctx.fillText(w[0], 0, 0);
    ctx.restore();
    x += ww + spaceW;
  });
  ctx.restore();
}
