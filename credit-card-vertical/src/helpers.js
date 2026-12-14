// Enhanced Canvas 2D cinematic primitives, volumetric lighting, rich 1949 NYC & noir backdrops, and pop-scale karaoke captions
export const W = 1080;
export const H = 1920;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => clamp((v - a) / Math.max(1e-6, b - a), 0, 1);
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeInOut = (t) => {
  t = clamp(t, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOutBack = (t) => {
  t = clamp(t, 0, 1);
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawOutlinedText(ctx, text, x, y, opts = {}) {
  const {
    font = '900 54px "Inter", sans-serif',
    fill = "#ffffff",
    stroke = "#040a18",
    strokeWidth = 10,
    align = "center",
    baseline = "middle",
    shadow = null,
  } = opts;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.lineJoin = "round";
  if (shadow) {
    ctx.shadowColor = shadow;
    ctx.shadowBlur = 24;
  }
  if (strokeWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeWidth;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawSparkle(ctx, x, y, r, color = "#ffdf6b") {
  if (r <= 0.5) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.26;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawSpeedLines(ctx, cx, cy, t, color = "rgba(255, 214, 92, 0.24)", count = 26) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.sin(t * 6 + i) * 0.03;
    const r0 = 260 + ((i * 53 + t * 280) % 160);
    const r1 = r0 + 480 + (i % 3) * 140;
    ctx.lineWidth = 4 + (i % 3) * 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSpotlightCone(ctx, topX, topY, botX, botY, botHalfW, color = "rgba(255, 224, 130, 0.22)") {
  ctx.save();
  const g = ctx.createLinearGradient(topX, topY, botX, botY);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(255, 224, 130, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(topX - 40, topY);
  ctx.lineTo(topX + 40, topY);
  ctx.lineTo(botX + botHalfW, botY);
  ctx.lineTo(botX - botHalfW, botY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawConfettiBurst(ctx, cx, cy, prog, count = 26) {
  if (prog <= 0 || prog >= 1.15) return;
  const cols = ["#ffbe3b", "#4de8ff", "#ff477e", "#38e878", "#ffffff"];
  ctx.save();
  ctx.translate(cx, cy);
  const alpha = clamp(1 - Math.max(0, prog - 0.65) / 0.45, 0, 1);
  ctx.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + (i % 3) * 0.14;
    const dist = easeOut(clamp(prog, 0, 1)) * (240 + (i % 5) * 95);
    const x = Math.cos(ang) * dist;
    const y = Math.sin(ang) * dist + prog * prog * 170;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(prog * 9 + i);
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(-10, -5, 20, 10);
    ctx.restore();
  }
  ctx.restore();
}

export function drawStamp(ctx, text, x, y, angle = -0.09, color = "#ff3b5c", scale = 1) {
  if (scale <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.font = '900 44px "Inter", sans-serif';
  const tw = ctx.measureText(text).width;
  const bw = tw + 74;
  const bh = 94;

  // Realistic comic ink-splatter dots around stamp impact!
  ctx.fillStyle = color;
  [[-bw * 0.54, -bh * 0.56, 7], [bw * 0.56, -bh * 0.44, 6], [bw * 0.52, bh * 0.55, 8], [-bw * 0.48, bh * 0.60, 5]].forEach(([sx, sy, sr]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "rgba(8, 14, 30, 0.94)";
  ctx.strokeStyle = color;
  ctx.lineWidth = 8;
  ctx.shadowColor = color;
  ctx.shadowBlur = 26;
  roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 18);
  ctx.fill();
  ctx.stroke();

  // Inner rubber-stamp double-border!
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.6;
  roundRect(ctx, -bw / 2 + 10, -bh / 2 + 10, bw - 20, bh - 20, 12);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

export function drawSpeechBubble(ctx, lines, x, y, w, h, tailX = 0, tailDir = "down", opts = {}) {
  const { bg = "#fffdf7", border = "#061024", textCol = "#08142b", font = '900 32px "Inter", sans-serif' } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = "rgba(0,0,0,0.42)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 8;
  roundRect(ctx, -w / 2, -h / 2, w, h, 28);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.stroke();

  ctx.beginPath();
  if (tailDir === "down") {
    ctx.moveTo(tailX - 24, h / 2 - 4);
    ctx.lineTo(tailX, h / 2 + 34);
    ctx.lineTo(tailX + 24, h / 2 - 4);
  } else {
    ctx.moveTo(tailX - 24, -h / 2 + 4);
    ctx.lineTo(tailX, -h / 2 - 34);
    ctx.lineTo(tailX + 24, -h / 2 + 4);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(tailX - 20, tailDir === "down" ? h / 2 - 10 : -h / 2, 40, 12);

  ctx.fillStyle = textCol;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lineH = 44;
  const startY = -((lines.length - 1) * lineH) / 2;
  lines.forEach((ln, i) => ctx.fillText(ln, 0, startY + i * lineH));
  ctx.restore();
}

export function drawArrow(ctx, x1, y1, x2, y2, opts = {}) {
  const { color = "#ffbe3b", width = 9, head = 24, glow = null } = opts;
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
  ctx.lineTo(x2 - Math.cos(ang - 0.5) * head, y2 - Math.sin(ang - 0.5) * head);
  ctx.lineTo(x2 - Math.cos(ang + 0.5) * head, y2 - Math.sin(ang + 0.5) * head);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// =========================================================================
// BACKDROP 1: ENHANCED 1949 UPSCALE NYC STEAKHOUSE (Chandelier + Skyline + Wine!)
// =========================================================================
export function drawNYCRestaurantBG(ctx, t, opts = {}) {
  const { dim = 0, tableY = 1215, showTable = true, showChandelier = true } = opts;
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#1c0a16");
  bg.addColorStop(0.55, "#301325");
  bg.addColorStop(1, "#120710");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Art-deco vertical gold wallpaper pinstripes & wainscot trim
  ctx.save();
  ctx.strokeStyle = "rgba(255, 198, 92, 0.09)";
  ctx.lineWidth = 3;
  for (let x = 40; x < W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }

  // Tall arched Manhattan night window (now utilizing full clean upper canvas!)
  const wx = 165, wy = 165, ww = 750, wh = 650;
  ctx.save();
  roundRect(ctx, wx, wy, ww, wh, 62);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
  sky.addColorStop(0, "#061129");
  sky.addColorStop(0.62, "#132957");
  sky.addColorStop(1, "#2c4478");
  ctx.fillStyle = sky;
  ctx.fillRect(wx, wy, ww, wh);

  // Twinkling Manhattan stars
  for (let s = 0; s < 16; s++) {
    const sx = wx + 40 + ((s * 137) % (ww - 80));
    const sy = wy + 35 + ((s * 67) % 210);
    const al = 0.4 + 0.6 * Math.sin(t * 2.5 + s * 1.3);
    ctx.fillStyle = `rgba(255, 245, 200, ${al})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 2.5 + (s % 2), 0, Math.PI * 2);
    ctx.fill();
  }

  // Glowing full moon
  ctx.fillStyle = "#fff1ba";
  ctx.shadowColor = "#ffdf78";
  ctx.shadowBlur = 38;
  ctx.beginPath();
  ctx.arc(wx + 575, wy + 125, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Classic 1949 NYC skyscrapers (Empire State + Chrysler spires!)
  const bldgs = [
    { x: 18, w: 96, h: 270 },
    { x: 122, w: 84, h: 335 },
    { x: 218, w: 118, h: 445, spire: true },
    { x: 350, w: 96, h: 315 },
    { x: 462, w: 114, h: 395, spire: true },
    { x: 590, w: 130, h: 285 },
  ];
  bldgs.forEach((b, bi) => {
    const bx = wx + b.x;
    const by = wy + wh - b.h;
    ctx.fillStyle = "#081226";
    ctx.fillRect(bx, by, b.w, b.h);
    if (b.spire) {
      ctx.beginPath();
      ctx.moveTo(bx + b.w * 0.25, by);
      ctx.lineTo(bx + b.w * 0.5, by - 88);
      ctx.lineTo(bx + b.w * 0.75, by);
      ctx.closePath();
      ctx.fill();
    }
    for (let r = 0; r < Math.floor(b.h / 28); r++) {
      for (let c = 0; c < 3; c++) {
        if (((bi * 7 + r * 3 + c) % 4) === 0) continue;
        const flick = 0.72 + 0.28 * Math.sin(t * 1.5 + bi + r * 0.7 + c);
        ctx.fillStyle = `rgba(255, 214, 118, ${0.48 * flick})`;
        ctx.fillRect(bx + 14 + c * 28, by + 18 + r * 26, 14, 14);
      }
    }
  });
  ctx.restore();

  // Golden Art-Deco window frame + mullions
  ctx.strokeStyle = "#e0a540";
  ctx.lineWidth = 10;
  roundRect(ctx, wx, wy, ww, wh, 62);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh * 0.52); ctx.lineTo(wx + ww, wy + wh * 0.52);
  ctx.stroke();

  // Deep crimson velvet curtains with gold tiebacks
  [0, 1].forEach((side) => {
    const cg = ctx.createLinearGradient(side ? W - 205 : 0, 0, side ? W : 205, 0);
    cg.addColorStop(0, side ? "#4a0e22" : "#7d183b");
    cg.addColorStop(0.5, "#61112d");
    cg.addColorStop(1, side ? "#7d183b" : "#3a0a1a");
    ctx.fillStyle = cg;
    ctx.beginPath();
    if (!side) {
      ctx.moveTo(0, 0); ctx.lineTo(200, 0);
      ctx.quadraticCurveTo(138, 460, 185, 960);
      ctx.lineTo(0, 960);
    } else {
      ctx.moveTo(W, 0); ctx.lineTo(W - 200, 0);
      ctx.quadraticCurveTo(W - 138, 460, W - 185, 960);
      ctx.lineTo(W, 960);
    }
    ctx.closePath();
    ctx.fill();
  });

  // Hanging Art-Deco Crystal Chandelier at top center (sways gently!)
  if (showChandelier) {
    ctx.save();
    ctx.translate(W / 2, 0);
    ctx.rotate(Math.sin(t * 1.1) * 0.014);
    ctx.strokeStyle = "#d99b38";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 86); ctx.stroke();
    // Brass arms
    ctx.beginPath();
    ctx.moveTo(-120, 92); ctx.quadraticCurveTo(0, 128, 120, 92);
    ctx.stroke();
    [-120, -45, 45, 120].forEach((lx) => {
      const ly = Math.abs(lx) > 80 ? 86 : 102;
      ctx.fillStyle = "#fff6cc";
      ctx.shadowColor = "#ffbe3b";
      ctx.shadowBlur = 26;
      ctx.beginPath();
      ctx.ellipse(lx, ly - 14, 12, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;
    ctx.restore();

    // Volumetric warm chandelier cone
    drawSpotlightCone(ctx, W / 2, 105, W / 2, 1250, 520, "rgba(255, 214, 125, 0.14)");
  }

  // Perspective Dining Table with crisp linen, candle glow, and ruby wine glass!
  if (showTable) {
    const tg = ctx.createLinearGradient(0, tableY, 0, H);
    tg.addColorStop(0, "#fff8ed");
    tg.addColorStop(0.18, "#efe2cc");
    tg.addColorStop(0.24, "#d6c0a0");
    tg.addColorStop(1, "#7c6248");
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-40, tableY + 55);
    ctx.quadraticCurveTo(W / 2, tableY - 40, W + 40, tableY + 55);
    ctx.lineTo(W + 40, H);
    ctx.lineTo(-40, H);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#b89c78";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Crystal Wine Glass on left side of tablecloth!
    const gx = 102, gy = tableY + 55;
    ctx.strokeStyle = "rgba(220, 238, 255, 0.85)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(gx - 22, gy + 10); ctx.lineTo(gx + 22, gy + 10);
    ctx.moveTo(gx, gy + 10); ctx.lineTo(gx, gy - 42);
    ctx.stroke();
    ctx.fillStyle = "rgba(220, 238, 255, 0.25)";
    ctx.beginPath();
    ctx.arc(gx, gy - 68, 26, 0, Math.PI);
    ctx.lineTo(gx - 26, gy - 102);
    ctx.lineTo(gx + 26, gy - 102);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#9f1239";
    ctx.beginPath();
    ctx.arc(gx, gy - 68, 21, 0, Math.PI);
    ctx.fill();

    // Flickering golden candle on right side of table
    const cx = 948, cy = tableY + 42;
    const halo = ctx.createRadialGradient(cx, cy - 110, 8, cx, cy - 110, 140);
    halo.addColorStop(0, "rgba(255, 200, 90, 0.42)");
    halo.addColorStop(1, "rgba(255, 200, 90, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy - 110, 140, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#d99b38";
    ctx.fillRect(cx - 24, cy, 48, 16);
    ctx.fillRect(cx - 8, cy - 36, 16, 36);
    ctx.fillStyle = "#fff8e8";
    ctx.fillRect(cx - 12, cy - 96, 24, 62);
    const fl = Math.sin(t * 15) * 3;
    ctx.fillStyle = "#ffbe3b";
    ctx.shadowColor = "#ff9f1c";
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.ellipse(cx + fl * 0.4, cy - 116, 11, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Warm floating golden restaurant dust motes
  for (let i = 0; i < 14; i++) {
    const mx = ((i * 191 + t * 18) % W);
    const my = ((i * 239 - t * 12) % 1200 + 1200) % 1200;
    ctx.fillStyle = "rgba(255, 224, 140, 0.22)";
    ctx.beginPath();
    ctx.arc(mx, my, 3 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  if (dim > 0) {
    ctx.fillStyle = `rgba(4, 8, 20, ${dim})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

// =========================================================================
// BACKDROP 2: 1950s NOIR PR OFFICE WITH EMERALD BANKER'S DESK LAMP!
// =========================================================================
export function drawNoirOfficeBG(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#120c18");
  g.addColorStop(0.55, "#1f1426");
  g.addColorStop(1, "#0b0710");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Subtle Venetian-blind noir light stripes across back wall!
  ctx.save();
  ctx.fillStyle = "rgba(255, 214, 130, 0.045)";
  for (let y = 120; y < 980; y += 44) {
    ctx.fillRect(90, y, W - 180, 18);
  }

  // Hanging Emerald-Green 1950s Banker's Lamp casting warm golden cone on desk!
  drawSpotlightCone(ctx, W / 2, 230, W / 2, 1380, 490, "rgba(255, 220, 135, 0.22)");
  ctx.strokeStyle = "#d99b38";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, 185); ctx.stroke();
  ctx.fillStyle = "#15803d";
  ctx.strokeStyle = "#062c14";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 125, 235);
  ctx.quadraticCurveTo(W / 2, 145, W / 2 + 125, 235);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff5b8";
  ctx.shadowColor = "#ffdf6b";
  ctx.shadowBlur = 24;
  ctx.fillRect(W / 2 - 96, 235, 192, 12);
  ctx.shadowBlur = 0;

  // Mahogany PR Desk surface at y = 1140 + crumpled paper balls!
  const dg = ctx.createLinearGradient(0, 1140, 0, H);
  dg.addColorStop(0, "#5c3018");
  dg.addColorStop(0.18, "#45210e");
  dg.addColorStop(1, "#1e0d05");
  ctx.fillStyle = dg;
  ctx.fillRect(0, 1140, W, H - 1140);
  ctx.strokeStyle = "#8a4d2a";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 1140); ctx.lineTo(W, 1140); ctx.stroke();

  // Cute crumpled rejected PR paper balls on desk corners!
  [[140, 1215, 26], [935, 1225, 30], [875, 1185, 20]].forEach(([px, py, pr]) => {
    ctx.fillStyle = "#f5ecd8";
    ctx.strokeStyle = "#1e1b18";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px - pr * 0.5, py - 4); ctx.lineTo(px + pr * 0.3, py + 6);
    ctx.stroke();
  });
  ctx.restore();
}

// =========================================================================
// BACKDROP 3: ENHANCED DYNAMIC STUDIO STAGE (Sunburst + Perspective Grid + Bokeh)
// =========================================================================
export function drawStudioStageBG(ctx, t, opts = {}) {
  const { palette = "navy", showGrid = false } = opts;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  if (palette === "noir") {
    grad.addColorStop(0, "#14101c");
    grad.addColorStop(0.55, "#231930");
    grad.addColorStop(1, "#0b0812");
  } else if (palette === "retro") {
    grad.addColorStop(0, "#0b1e36");
    grad.addColorStop(0.55, "#153759");
    grad.addColorStop(1, "#071322");
  } else if (palette === "emerald") {
    grad.addColorStop(0, "#061c29");
    grad.addColorStop(0.55, "#0c3140");
    grad.addColorStop(1, "#041018");
  } else {
    grad.addColorStop(0, "#061229");
    grad.addColorStop(0.55, "#0d254a");
    grad.addColorStop(1, "#040a17");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Rotating sunburst rays
  ctx.save();
  ctx.translate(W / 2, 820);
  ctx.rotate(t * 0.09);
  const rayCol = palette === "noir" ? "rgba(255, 82, 114, 0.06)" : "rgba(255, 190, 59, 0.065)";
  ctx.fillStyle = rayCol;
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    const a0 = (i * Math.PI * 2) / 16;
    ctx.arc(0, 0, 1500, a0, a0 + Math.PI / 16);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Optional glowing 3D fintech perspective floor grid for Scene 6!
  if (showGrid) {
    ctx.save();
    ctx.strokeStyle = "rgba(77, 232, 255, 0.14)";
    ctx.lineWidth = 2.5;
    const horY = 1220;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(W / 2 + i * 55, horY);
      ctx.lineTo(W / 2 + i * 240, H);
      ctx.stroke();
    }
    for (let r = 0; r < 8; r++) {
      const u = ((r / 8) + (t * 0.35) % (1 / 8));
      const y = lerp(horY, H, u * u);
      ctx.beginPath();
      ctx.moveTo(0, y); ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Floating bokeh particles
  ctx.save();
  for (let i = 0; i < 22; i++) {
    const px = ((i * 197 + t * (18 + (i % 4) * 7)) % (W + 80)) - 40;
    const py = ((i * 311 - t * (14 + (i % 3) * 6)) % (H + 80) + H + 80) % (H + 80) - 40;
    const rad = 3 + (i % 4) * 2.4;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255, 190, 59, 0.18)" : "rgba(77, 232, 255, 0.16)";
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// =========================================================================
// POP-SCALE KARAOKE CAPTIONS + SLEEK BOTTOM PROGRESS HAIRLINE!
// =========================================================================
export function drawKaraokeCaptions(ctx, words, t, totalDuration = 113) {
  // Ultra-subtle golden progress bar at very bottom edge
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  ctx.fillRect(0, H - 10, W, 10);
  ctx.fillStyle = "#ffbe3b";
  ctx.fillRect(0, H - 10, W * clamp(t / Math.max(1, totalDuration), 0, 1), 10);
  ctx.restore();

  if (!words || !words.length) return;
  let activeIdx = -1;
  for (let i = 0; i < words.length; i++) {
    if (t >= words[i].t0 - 0.04 && t <= words[i].t1 + 0.14) {
      activeIdx = i;
      break;
    }
  }
  if (activeIdx < 0) return;

  const beat = words[activeIdx].beat;
  const bWords = [];
  for (let i = 0; i < words.length; i++) {
    if (words[i].beat === beat) bWords.push({ ...words[i], idx: i });
  }
  const localIdx = bWords.findIndex((x) => x.idx === activeIdx);
  const chunkSize = 4;
  const cStart = Math.floor(localIdx / chunkSize) * chunkSize;
  const chunk = bWords.slice(cStart, cStart + chunkSize);

  ctx.save();
  ctx.font = '900 50px "Inter", sans-serif';
  ctx.textBaseline = "middle";
  const gap = 22;
  const widths = chunk.map((w) => {
    const base = ctx.measureText(w.w).width;
    return w.idx === activeIdx ? base * 1.07 + 10 : base;
  });
  const totalW = widths.reduce((a, b) => a + b, 0) + gap * (chunk.length - 1);
  const maxW = 950;
  const scale = totalW > maxW ? maxW / totalW : 1;

  const cy = 1650;
  ctx.translate(W / 2, cy);
  ctx.scale(scale, scale);

  // Sleek dark glass pill behind captions
  const padX = 36, padY = 20;
  ctx.fillStyle = "rgba(4, 10, 24, 0.78)";
  ctx.strokeStyle = "rgba(255, 190, 59, 0.36)";
  ctx.lineWidth = 3.5;
  roundRect(ctx, -totalW / 2 - padX, -40 - padY * 0.4, totalW + padX * 2, 80 + padY * 0.8, 24);
  ctx.fill();
  ctx.stroke();

  let x = -totalW / 2;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  for (let i = 0; i < chunk.length; i++) {
    const item = chunk[i];
    const isActive = item.idx === activeIdx;
    const cxW = x + widths[i] / 2;
    ctx.save();
    ctx.translate(cxW, 2);
    if (isActive) {
      ctx.scale(1.07, 1.07);
    }
    ctx.strokeStyle = "#040a18";
    ctx.lineWidth = 11;
    ctx.strokeText(item.w, 0, 0);
    ctx.fillStyle = isActive ? "#ffbe3b" : "#ffffff";
    ctx.fillText(item.w, 0, 0);
    ctx.restore();
    x += widths[i] + gap;
  }
  ctx.restore();
}
