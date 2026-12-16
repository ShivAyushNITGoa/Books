// Ultra-Detailed 2.5D Medieval Strasbourg (1518) Rendering Primitives & Helpers
export const W = 720;
export const H = 1280;

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => clamp((v - a) / (b - a || 1));
export const smooth = (t) => { const c = clamp(t); return c * c * (3 - 2 * c); };
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeOutBack = (t, s = 1.45) => {
  const c = clamp(t) - 1;
  return 1 + (s + 1) * c * c * c + s * c * c;
};

export function rrPath(ctx, x, y, w, h, r = 16) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function drawParchmentCard(ctx, x, y, w, h, opts = {}) {
  const {
    bg = "#F5E6C8", bg2 = "#E3CCA0", border = "#3A2212",
    accent = null, radius = 18, bw = 4, shadow = "rgba(0,0,0,0.42)",
  } = opts;
  ctx.save();
  if (shadow) { ctx.shadowColor = shadow; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; }
  rrPath(ctx, x, y, w, h, radius);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, bg); g.addColorStop(1, bg2);
  ctx.fillStyle = g; ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = bw; ctx.strokeStyle = border; ctx.stroke();

  if (accent) {
    ctx.save();
    rrPath(ctx, x + 10, y + 10, w - 20, h - 20, Math.max(4, radius - 8));
    ctx.lineWidth = 2; ctx.strokeStyle = accent; ctx.stroke();
    ctx.restore();
    // Subtle ornamental corner dots
    ctx.fillStyle = accent;
    for (const [cx, cy] of [[x + 18, y + 18], [x + w - 18, y + 18], [x + 18, y + h - 18], [x + w - 18, y + h - 18]]) {
      ctx.beginPath(); ctx.arc(cx, cy, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawText(ctx, text, x, y, opts = {}) {
  const {
    size = 32, weight = 900, color = "#FFF8EA", align = "center", baseline = "middle",
    stroke = null, strokeW = 4, shadow = null, italic = false, maxW = null,
  } = opts;
  ctx.save();
  ctx.font = `${italic ? "italic " : ""}${weight} ${size}px Inter, system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = baseline;
  if (shadow) { ctx.shadowColor = shadow; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4; }
  if (stroke) {
    ctx.lineWidth = strokeW; ctx.strokeStyle = stroke; ctx.lineJoin = "round";
    if (maxW) ctx.strokeText(text, x, y, maxW); else ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  if (maxW) ctx.fillText(text, x, y, maxW); else ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawSpeechBubble(ctx, x, y, w, h, tailX, tailY, opts = {}) {
  const { bg = "#FFF8EA", border = "#2A180C", r = 20 } = opts;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.34)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  ctx.fillStyle = bg; ctx.strokeStyle = border; ctx.lineWidth = 4;
  rrPath(ctx, x, y, w, h, r); ctx.fill(); ctx.shadowColor = "transparent"; ctx.stroke();
  const cx = clamp(tailX, x + 36, x + w - 36);
  const cy = tailY > y + h / 2 ? y + h - 2 : y + 2;
  ctx.beginPath(); ctx.moveTo(cx - 16, cy); ctx.lineTo(tailX, tailY); ctx.lineTo(cx + 16, cy); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillRect(cx - 15, cy - 3, 30, 6);
  ctx.restore();
}

export function drawStamp(ctx, x, y, text, opts = {}) {
  const { color = "#B82222", angle = -0.09, scale = 1, size = 34 } = opts;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  ctx.font = `900 ${size}px Inter, system-ui, sans-serif`;
  const tw = ctx.measureText(text).width + 44;
  const th = size + 24;
  rrPath(ctx, -tw / 2, -th / 2, tw, th, 10);
  ctx.fillStyle = "rgba(255, 248, 232, 0.96)"; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = color; ctx.stroke();
  rrPath(ctx, -tw / 2 + 6, -th / 2 + 6, tw - 12, th - 12, 6);
  ctx.lineWidth = 2; ctx.stroke();
  drawText(ctx, text, 0, 1, { size, weight: 900, color });
  ctx.restore();
}

export function drawComicBurst(ctx, x, y, outerR, innerR, points = 14, color = "#FFD166", stroke = "#1E140E") {
  ctx.save(); ctx.translate(x, y); ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = stroke; ctx.stroke();
  ctx.restore();
}

export function drawLightRay(ctx, x, y, angle, len, spread, color = "255, 224, 150", alpha = 0.22) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  const g = ctx.createLinearGradient(0, 0, 0, len);
  g.addColorStop(0, `rgba(${color}, ${alpha})`);
  g.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-spread * 0.12, 0); ctx.lineTo(-spread, len); ctx.lineTo(spread, len); ctx.lineTo(spread * 0.12, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawSpeedLines(ctx, cx, cy, t, opts = {}) {
  const { count = 34, color = "255, 215, 110", alpha = 0.24, innerR = 145 } = opts;
  ctx.save(); ctx.translate(cx, cy);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.sin(t * 9 + i) * 0.04;
    const r0 = innerR + ((i * 37) % 60);
    ctx.strokeStyle = `rgba(${color}, ${(alpha * (0.45 + 0.55 * ((i % 3) / 2))).toFixed(3)})`;
    ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * 950, Math.sin(a) * 950); ctx.stroke();
  }
  ctx.restore();
}

export function drawDustMotes(ctx, t, count = 24, color = "255, 225, 165", alpha = 0.42) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const px = ((i * 193.7 + t * (16 + (i % 5) * 7)) % (W + 60)) - 30;
    const py = ((i * 127.3 - t * (11 + (i % 4) * 5)) % H + H) % H;
    const r = 1.6 + (i % 4) * 0.85;
    const a = alpha * (0.4 + 0.6 * Math.sin(t * 2.5 + i));
    ctx.fillStyle = `rgba(${color}, ${a.toFixed(3)})`;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawCinemaVignette(ctx, strength = 0.42) {
  const g = ctx.createRadialGradient(W / 2, H * 0.46, W * 0.28, W / 2, H * 0.5, H * 0.68);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, `rgba(10, 6, 8, ${strength})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

// =========================================================================
// ULTRA-DETAILED 2.5D ALSATIAN STRASBOURG SKYLINE + PROPS (3 PARALLAX LAYERS!)
// =========================================================================
export function drawStrasbourgStreet(ctx, camX = 0, groundY = 790, nightAmt = 0, scale = 1, opts = {}) {
  const { t = 0, banners = true, lanterns = true, barrels = true, birds = true } = opts;
  ctx.save();
  ctx.translate(W / 2, groundY); ctx.scale(scale, scale); ctx.translate(-W / 2, -groundY);

  // --- LAYER 0: Distant Vosges Hills + Drifting Clouds + Flying Birds ---
  const farShift = -(camX * 0.14);
  ctx.fillStyle = nightAmt > 0.5 ? "#17182B" : "#5D6B7D";
  ctx.beginPath();
  ctx.moveTo(-200, groundY);
  ctx.quadraticCurveTo(160 + farShift, groundY - 210, 420 + farShift, groundY - 120);
  ctx.quadraticCurveTo(680 + farShift, groundY - 230, W + 240, groundY);
  ctx.closePath(); ctx.fill();

  // Drifting stylized clouds
  if (nightAmt < 0.7) {
    ctx.fillStyle = `rgba(255, 246, 226, ${(0.34 * (1 - nightAmt)).toFixed(3)})`;
    for (let i = 0; i < 4; i++) {
      const cx = (((i * 250 + t * 14 + farShift) % (W + 300)) + W + 300) % (W + 300) - 150;
      const cy = 175 + (i % 2) * 58;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 68, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 28, cy - 10, 34, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 26, cy - 8, 30, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Soaring Gothic Strasbourg Cathedral Spire + Flying Buttresses!
  const spireX = 515 - camX * 0.22;
  ctx.fillStyle = nightAmt > 0.5 ? "#1E1A2D" : "#5D4B54";
  ctx.strokeStyle = "#181018"; ctx.lineWidth = 2.5;
  // Cathedral nave & twin buttresses
  ctx.fillRect(spireX - 52, groundY - 245, 104, 245); ctx.strokeRect(spireX - 52, groundY - 245, 104, 245);
  // Ornate rose window on distant cathedral
  ctx.fillStyle = nightAmt > 0.5 ? "#FFD166" : "#8E6F64";
  ctx.beginPath(); ctx.arc(spireX, groundY - 190, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Iconic single towering openwork spire
  ctx.fillStyle = nightAmt > 0.5 ? "#262038" : "#6E5860";
  ctx.beginPath();
  ctx.moveTo(spireX - 30, groundY - 245); ctx.lineTo(spireX - 18, groundY - 355);
  ctx.lineTo(spireX, groundY - 475); ctx.lineTo(spireX + 18, groundY - 355);
  ctx.lineTo(spireX + 30, groundY - 245); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Spire cross finial
  ctx.strokeStyle = "#FFD166"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(spireX, groundY - 475); ctx.lineTo(spireX, groundY - 498);
  ctx.moveTo(spireX - 7, groundY - 488); ctx.lineTo(spireX + 7, groundY - 488); ctx.stroke();

  // Animated birds circling the cathedral spire
  if (birds) {
    ctx.strokeStyle = nightAmt > 0.5 ? "#8D99AE" : "#2B2024"; ctx.lineWidth = 2;
    for (let b = 0; b < 4; b++) {
      const bx = spireX - 95 + ((t * 28 + b * 70) % 240);
      const by = groundY - 420 + Math.sin(t * 4 + b * 2) * 14 + b * 12;
      const flap = Math.sin(t * 14 + b * 1.8) * 5;
      ctx.beginPath(); ctx.moveTo(bx - 7, by + flap); ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 4, bx + 7, by + flap); ctx.stroke();
    }
  }

  // --- LAYER 1: Detailed Alsatian Half-Timbered Houses (Chimneys, Tiles, Flowerboxes, Signs!) ---
  const houses = [
    { x: -135, w: 175, h: 255, roof: "#8C3224", wall: "#EED6AE", sign: "TAVERN" },
    { x: 35,   w: 185, h: 295, roof: "#6E2E22", wall: "#F4E2C1", sign: null },
    { x: 215,  w: 170, h: 245, roof: "#9B3D26", wall: "#E5C89B", sign: "BAKERY" },
    { x: 380,  w: 195, h: 315, roof: "#5E2A28", wall: "#F3DEC0", sign: null },
    { x: 570,  w: 185, h: 265, roof: "#863122", wall: "#EBD3A8", sign: "GUILD" },
    { x: 750,  w: 175, h: 250, roof: "#783124", wall: "#F2DFC0", sign: null },
  ];

  const shift = -(camX * 0.55) % 180;
  for (let idx = 0; idx < houses.length; idx++) {
    const hs = houses[idx];
    const hx = hs.x + shift;
    const hy = groundY - hs.h;

    // Stone Chimney + Animated Puffing Smoke Rings!
    const chX = hx + hs.w * 0.72;
    const chY = hy - 92;
    ctx.fillStyle = "#5C473C"; ctx.strokeStyle = "#1E120C"; ctx.lineWidth = 2.5;
    ctx.fillRect(chX, chY, 22, 48); ctx.strokeRect(chX, chY, 22, 48);
    for (let s = 0; s < 3; s++) {
      const sp = (t * 0.45 + idx * 0.27 + s * 0.33) % 1;
      ctx.fillStyle = `rgba(235, 228, 220, ${(0.32 * (1 - sp)).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(chX + 11 + sp * 28 + Math.sin(t * 2 + s) * 6, chY - 6 - sp * 46, 5 + sp * 11, 0, Math.PI * 2); ctx.fill();
    }

    // Overhanging 2nd-story jetty facade (classic 1518 Strasbourg architecture!)
    ctx.fillStyle = nightAmt > 0.5 ? "#5A4B3F" : hs.wall;
    ctx.strokeStyle = "#24150C"; ctx.lineWidth = 3.5;
    ctx.fillRect(hx + 6, groundY - 96, hs.w - 12, 96); ctx.strokeRect(hx + 6, groundY - 96, hs.w - 12, 96);
    ctx.fillRect(hx, hy, hs.w, hs.h - 92); ctx.strokeRect(hx, hy, hs.w, hs.h - 92);

    // Rich Dark Oak Half-Timber Framing + Diagonal X-Bracing!
    ctx.strokeStyle = "#3E2313"; ctx.lineWidth = 6.5;
    ctx.strokeRect(hx + 4, hy + 4, hs.w - 8, hs.h - 98);
    ctx.beginPath();
    ctx.moveTo(hx, hy + 88); ctx.lineTo(hx + hs.w, hy + 88);
    ctx.moveTo(hx + hs.w / 2, hy); ctx.lineTo(hx + hs.w / 2, hy + hs.h - 94);
    // Diagonal Alsatian braces!
    ctx.moveTo(hx + 6, hy + 88); ctx.lineTo(hx + 34, hy + 122);
    ctx.moveTo(hx + hs.w - 6, hy + 88); ctx.lineTo(hx + hs.w - 34, hy + 122);
    ctx.stroke();

    // Steep Terracotta Gable Roof + Tile Scallop Rows!
    ctx.fillStyle = nightAmt > 0.5 ? "#381B1D" : hs.roof;
    ctx.beginPath();
    ctx.moveTo(hx - 14, hy + 4); ctx.lineTo(hx + hs.w / 2, hy - 112); ctx.lineTo(hx + hs.w + 14, hy + 4);
    ctx.closePath(); ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = "#24120B"; ctx.stroke();
    // Subtle roof shingle ridges
    ctx.strokeStyle = "rgba(25, 10, 8, 0.25)"; ctx.lineWidth = 2;
    for (let ry = 1; ry <= 4; ry++) {
      const frac = ry / 5;
      const rw = (hs.w + 20) * frac;
      ctx.beginPath(); ctx.moveTo(hx + hs.w / 2 - rw / 2, hy - 112 + frac * 114);
      ctx.lineTo(hx + hs.w / 2 + rw / 2, hy - 112 + frac * 114); ctx.stroke();
    }

    // Attic dormer window under gable!
    ctx.fillStyle = nightAmt > 0.35 ? "#FFD166" : "#3E4C5E";
    ctx.beginPath(); ctx.arc(hx + hs.w / 2, hy - 34, 13, Math.PI, 0); ctx.lineTo(hx + hs.w / 2 + 13, hy - 16);
    ctx.lineTo(hx + hs.w / 2 - 13, hy - 16); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#24120B"; ctx.lineWidth = 2.5; ctx.stroke();

    // Glowing Leaded Windows + Open Shutters + Red Geranium Flower Boxes!
    const winCol = nightAmt > 0.32 ? "#FFD166" : "#4A6178";
    for (const wy of [hy + 26, hy + 106]) {
      for (const wx of [hx + 24, hx + hs.w - 60]) {
        // Wooden shutters flanking window
        ctx.fillStyle = "#5C351E"; ctx.strokeStyle = "#24120B"; ctx.lineWidth = 2;
        ctx.fillRect(wx - 10, wy, 10, 40); ctx.strokeRect(wx - 10, wy, 10, 40);
        ctx.fillRect(wx + 36, wy, 10, 40); ctx.strokeRect(wx + 36, wy, 10, 40);
        // Window glass
        ctx.fillStyle = winCol; ctx.fillRect(wx, wy, 36, 40); ctx.strokeRect(wx, wy, 36, 40);
        // Diamond muntin cross
        ctx.beginPath(); ctx.moveTo(wx + 18, wy); ctx.lineTo(wx + 18, wy + 40);
        ctx.moveTo(wx, wy + 20); ctx.lineTo(wx + 36, wy + 20); ctx.stroke();
        // Flower box with blooming red geraniums!
        ctx.fillStyle = "#4A2914"; ctx.fillRect(wx - 4, wy + 38, 44, 10);
        ctx.fillStyle = "#D62828";
        for (const fx of [wx + 4, wx + 18, wx + 31]) {
          ctx.beginPath(); ctx.arc(fx, wy + 36, 4.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // Arched Medieval Ground-Floor Doorway!
    const dx = hx + hs.w / 2 - 22;
    ctx.fillStyle = "#543018"; ctx.strokeStyle = "#201109"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(dx + 22, groundY - 52, 22, Math.PI, 0);
    ctx.lineTo(dx + 44, groundY); ctx.lineTo(dx, groundY); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FFD166"; ctx.beginPath(); ctx.arc(dx + 34, groundY - 26, 3, 0, Math.PI * 2); ctx.fill();

    // Swinging Wrought-Iron Tavern/Shop Sign!
    if (hs.sign) {
      const sw = Math.sin(t * 2.8 + idx) * 0.08;
      ctx.save(); ctx.translate(hx + hs.w - 14, groundY - 92);
      ctx.strokeStyle = "#1E1614"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(34, 0); ctx.stroke();
      ctx.translate(22, 2); ctx.rotate(sw);
      rrPath(ctx, -20, 0, 40, 26, 4); ctx.fillStyle = "#F4E2BE"; ctx.fill(); ctx.stroke();
      drawText(ctx, hs.sign, 0, 13, { size: 7.5, weight: 900, color: "#4A2012" });
      ctx.restore();
    }

    // Warm Flickering Wrought-Iron Street Lantern!
    if (lanterns && idx % 2 === 1) {
      const lx = hx + 14, ly = groundY - 96;
      const flick = 0.72 + Math.sin(t * 14 + idx * 3) * 0.14;
      const lg = ctx.createRadialGradient(lx, ly + 12, 4, lx, ly + 12, nightAmt > 0.3 ? 85 : 38);
      lg.addColorStop(0, `rgba(255, 200, 85, ${(flick * (nightAmt > 0.3 ? 0.65 : 0.25)).toFixed(3)})`);
      lg.addColorStop(1, "rgba(255, 180, 60, 0)");
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly + 12, nightAmt > 0.3 ? 85 : 38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#201614"; ctx.fillRect(lx - 8, ly, 16, 4);
      ctx.fillStyle = "#FFE08A"; ctx.fillRect(lx - 5, ly + 4, 10, 14);
      ctx.strokeStyle = "#201614"; ctx.lineWidth = 2; ctx.strokeRect(lx - 5, ly + 4, 10, 14);
    }
  }

  // --- LAYER 2: Overhead Festival Pennants + Street-Edge Oak Wine Barrels ---
  if (banners) {
    const droop = 34 + Math.sin(t * 2.5) * 4;
    ctx.strokeStyle = "#2E1C11"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-20, groundY - 245); ctx.quadraticCurveTo(W / 2, groundY - 245 + droop, W + 20, groundY - 235); ctx.stroke();
    const flagCols = ["#D62828", "#FFD166", "#2A9D8F", "#F77F00", "#3A86FF"];
    for (let f = 0; f < 11; f++) {
      const u = (f + 0.5) / 11;
      const fx = lerp(-10, W + 10, u);
      const fy = (1 - u) * (1 - u) * (groundY - 245) + 2 * (1 - u) * u * (groundY - 245 + droop) + u * u * (groundY - 235);
      ctx.fillStyle = flagCols[f % flagCols.length]; ctx.strokeStyle = "#24140C"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(fx - 13, fy); ctx.lineTo(fx + 13, fy);
      ctx.lineTo(fx + Math.sin(t * 6 + f) * 5, fy + 28); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  if (barrels) {
    for (const bx of [54 + shift * 0.4, W - 64 + shift * 0.4]) {
      ctx.save(); ctx.translate(bx, groundY - 22);
      ctx.fillStyle = "#7D4822"; ctx.strokeStyle = "#24120A"; ctx.lineWidth = 3;
      rrPath(ctx, -20, -24, 40, 48, 12); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#2F3542"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-19, -10); ctx.lineTo(19, -10); ctx.moveTo(-19, 10); ctx.lineTo(19, 10); ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();
}

// Detailed Perspective Cobblestone Street with Stone Curb & Warm Glow
export function drawCobblestones(ctx, topY = 790, camX = 0, tint = "#685E55") {
  const g = ctx.createLinearGradient(0, topY, 0, H);
  g.addColorStop(0, tint); g.addColorStop(1, "#2A2420");
  ctx.fillStyle = g; ctx.fillRect(0, topY, W, H - topY);

  // Raised stone sidewalk curb at topY
  ctx.fillStyle = "rgba(255,245,225,0.16)"; ctx.fillRect(0, topY, W, 10);
  ctx.fillStyle = "rgba(0,0,0,0.34)"; ctx.fillRect(0, topY + 10, W, 5);

  const shift = -(camX * 0.9) % 72;
  ctx.strokeStyle = "rgba(18, 12, 10, 0.34)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 12; row++) {
    const ry = topY + 18 + row * 40;
    const w = 52 + row * 4.5;
    const offset = (row % 2) * (w / 2) + shift;
    for (let cx = -w; cx < W + w; cx += w + 8) {
      rrPath(ctx, cx + offset, ry, w, 28, 8);
      ctx.fillStyle = ((row + Math.floor(cx / 30)) % 3 === 0) ? "rgba(255, 240, 215, 0.08)" : "rgba(0, 0, 0, 0.07)";
      ctx.fill(); ctx.stroke();
    }
  }
}

// Towering Luminous Stained-Glass Rose Window of Saint Vitus!
export function drawStainedGlassSaintVitus(ctx, cx, cy, r, t) {
  ctx.save();
  ctx.translate(cx, cy);
  const halo = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.65);
  halo.addColorStop(0, "rgba(255, 220, 120, 0.62)");
  halo.addColorStop(0.55, "rgba(180, 90, 255, 0.24)");
  halo.addColorStop(1, "rgba(40, 15, 70, 0)");
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2); ctx.fill();

  const colors = ["#E63946", "#FFB703", "#2A9D8F", "#3A86FF", "#9B5DE5", "#FB8500"];
  const petals = 16;
  for (let i = 0; i < petals; i++) {
    const a0 = (i / petals) * Math.PI * 2 + t * 0.04;
    const a1 = ((i + 1) / petals) * Math.PI * 2 + t * 0.04;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a0, a1); ctx.closePath();
    ctx.fillStyle = colors[i % colors.length]; ctx.fill();
    ctx.lineWidth = 4.5; ctx.strokeStyle = "#140E1A"; ctx.stroke();
    // Decorative outer trefoil pearl dot
    const am = (a0 + a1) / 2;
    ctx.fillStyle = "rgba(255, 248, 220, 0.55)";
    ctx.beginPath(); ctx.arc(Math.cos(am) * r * 0.82, Math.sin(am) * r * 0.82, r * 0.06, 0, Math.PI * 2); ctx.fill();
  }

  // Concentric Gothic stone tracery rings
  ctx.strokeStyle = "#140E1A"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#1A1228";
  ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = "#140E1A"; ctx.stroke();

  // Golden Halo & Stained-Glass Saint Vitus Figure inside center medallion
  ctx.fillStyle = "#FFD166";
  ctx.beginPath(); ctx.arc(0, -r * 0.16, r * 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#D62828";
  ctx.beginPath(); ctx.moveTo(-r * 0.24, r * 0.34); ctx.lineTo(-r * 0.14, -r * 0.04);
  ctx.lineTo(r * 0.14, -r * 0.04); ctx.lineTo(r * 0.24, r * 0.34); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = "#140E1A"; ctx.stroke();
  ctx.fillStyle = "#F5CCA6";
  ctx.beginPath(); ctx.arc(0, -r * 0.15, r * 0.13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Heavy outer gothic stone frame
  ctx.lineWidth = 14; ctx.strokeStyle = "#1E1729";
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = "#FFD166";
  ctx.beginPath(); ctx.arc(0, 0, r + 6, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

// =========================================================================
// NEW EXTRA-DETAIL MEDIEVAL PROPS: CLOCK TOWER, 1518 MAP, HEAT SHIMMER, PAPERS!
// =========================================================================
export function drawClockTower(ctx, cx, cy, r, t, speed = 8) {
  ctx.save(); ctx.translate(cx, cy);
  // Stone Gothic tower surround
  ctx.fillStyle = "#5B4A42"; ctx.strokeStyle = "#221610"; ctx.lineWidth = 5;
  rrPath(ctx, -r * 1.28, -r * 1.28, r * 2.56, r * 3.1, 22); ctx.fill(); ctx.stroke();
  // Ornate brass clock rim
  ctx.fillStyle = "#D49B2A";
  ctx.beginPath(); ctx.arc(0, 0, r + 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Astronomical deep navy & ivory dial
  ctx.fillStyle = "#FFF5DC";
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#1B264F";
  ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.fill();
  // Roman numeral tick marks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = "#1E130B"; ctx.lineWidth = i % 3 === 0 ? 5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
    ctx.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92);
    ctx.stroke();
  }
  // Racing golden clock hands!
  const hrA = t * speed * 0.35 - Math.PI / 2;
  const mnA = t * speed * 2.2 - Math.PI / 2;
  ctx.strokeStyle = "#FFD166"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hrA) * r * 0.52, Math.sin(hrA) * r * 0.52); ctx.stroke();
  ctx.strokeStyle = "#B82222"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(mnA) * r * 0.80, Math.sin(mnA) * r * 0.80); ctx.stroke();
  ctx.fillStyle = "#FFD166"; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawMedievalMapStrasbourg(ctx, t, zoom = 0) {
  ctx.save();
  ctx.translate(385, 560);
  ctx.scale(1 + zoom * 0.42, 1 + zoom * 0.42);
  ctx.translate(-385, -560);

  // Aged parchment cartography base
  const g = ctx.createRadialGradient(W / 2, H * 0.46, 50, W / 2, H * 0.46, 760);
  g.addColorStop(0, "#F3DFB4"); g.addColorStop(0.7, "#D9BC84"); g.addColorStop(1, "#9E7C4B");
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);

  // Cartographic rhumb grid lines
  ctx.strokeStyle = "rgba(85, 52, 24, 0.16)"; ctx.lineWidth = 1.5;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(385, 560); ctx.lineTo(385 + Math.cos(a) * 900, 560 + Math.sin(a) * 900); ctx.stroke();
  }

  // Winding Rhine River running North-South past Strasbourg!
  ctx.strokeStyle = "#4A7C9B"; ctx.lineWidth = 34; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(430, 80); ctx.bezierCurveTo(395, 310, 465, 540, 385, 790); ctx.bezierCurveTo(340, 950, 410, 1080, 370, 1240);
  ctx.stroke();
  ctx.strokeStyle = "#88B5CE"; ctx.lineWidth = 14; ctx.stroke();

  // Drawn Vosges Mountain Peaks to the west!
  ctx.strokeStyle = "#5C3D24"; ctx.lineWidth = 3;
  for (const [mx, my] of [[155, 420], [195, 470], [140, 540], [200, 610], [150, 690]]) {
    ctx.beginPath(); ctx.moveTo(mx - 26, my + 20); ctx.lineTo(mx, my - 18); ctx.lineTo(mx + 26, my + 20); ctx.stroke();
  }
  drawText(ctx, "RHINE RIVER", 500, 395, { size: 15, weight: 800, color: "#2A5470", italic: true });
  drawText(ctx, "HOLY ROMAN EMPIRE • 1518", 385, 325, { size: 18, weight: 900, color: "#5C3D24" });

  // Compass Rose safely visible inside zoomed viewport
  ctx.save(); ctx.translate(185, 775); ctx.rotate(Math.sin(t) * 0.04);
  ctx.strokeStyle = "#4A2C16"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.stroke();
  drawComicBurst(ctx, 0, 0, 32, 11, 8, "#C99A49", "#3A2010");
  drawText(ctx, "N", 0, -49, { size: 15, weight: 900, color: "#3A2010" });
  ctx.restore();

  // Pulsing Red Map Pin right on STRASBOURG!
  const pulse = (t * 2.2) % 1;
  ctx.strokeStyle = `rgba(184, 34, 34, ${(0.85 * (1 - pulse)).toFixed(3)})`;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(385, 560, 18 + pulse * 68, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#B82222"; ctx.strokeStyle = "#FFF8EA"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(385, 560, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  drawStamp(ctx, 385, 495, "STRASBOURG", { color: "#B82222", angle: -0.03, scale: 0.9, size: 28 });

  ctx.restore();
}

export function drawHeatShimmer(ctx, t, alpha = 0.25) {
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const y = 160 + i * 110 + Math.sin(t * 5 + i) * 14;
    ctx.strokeStyle = `rgba(255, 220, 130, ${alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 40) {
      const wy = y + Math.sin(x * 0.025 + t * 8 + i) * 9;
      if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFlyingPapers(ctx, t, count = 12) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const px = ((i * 117 + t * (85 + (i % 4) * 30)) % (W + 140)) - 70;
    const py = 140 + ((i * 173 + Math.sin(t * 3 + i) * 70) % 780);
    ctx.save(); ctx.translate(px, py); ctx.rotate(t * (2.5 + (i % 3)) + i);
    rrPath(ctx, -18, -24, 36, 48, 3);
    ctx.fillStyle = "#FFF5DE"; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = "#4A2E1A"; ctx.stroke();
    ctx.strokeStyle = "#9C7A54"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-11, -10); ctx.lineTo(11, -10); ctx.moveTo(-11, 0); ctx.lineTo(9, 0); ctx.moveTo(-11, 10); ctx.lineTo(11, 10); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
