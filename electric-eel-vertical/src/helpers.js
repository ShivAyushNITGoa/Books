// Cartoon rendering utilities, lightning FX, water worlds, comic props & karaoke captions
export const W = 1080;
export const H = 1920;

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => clamp((v - a) / Math.max(1e-6, b - a), 0, 1);
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutBack = (t, s = 1.75) => {
  const x = clamp(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};
export const easeElastic = (t) => {
  const x = clamp(t);
  if (x === 0 || x === 1) return x;
  return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
};

// Deterministic hash for stable per-frame jitter/sparks
export function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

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

// Multi-layer glowing cartoon lightning bolt
export function drawLightning(ctx, x1, y1, x2, y2, seed, opts = {}) {
  const {
    segments = 9,
    jitter = 42,
    width = 9,
    color = "#4de8ff",
    core = "#ffffff",
    glow = "#00aaff",
    branches = 1,
  } = opts;

  const pts = [{ x: x1, y: y1 }];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  for (let i = 1; i < segments; i++) {
    const u = i / segments;
    const off = (hash(seed * 31.7 + i * 17.3) - 0.5) * 2 * jitter * Math.sin(Math.PI * u);
    pts.push({ x: x1 + dx * u + nx * off, y: y1 + dy * u + ny * off });
  }
  pts.push({ x: x2, y: y2 });

  const strokePath = (pList, lw, col, blur = 0) => {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = lw;
    ctx.strokeStyle = col;
    if (blur > 0) {
      ctx.shadowColor = glow;
      ctx.shadowBlur = blur;
    }
    ctx.beginPath();
    ctx.moveTo(pList[0].x, pList[0].y);
    for (let i = 1; i < pList.length; i++) ctx.lineTo(pList[i].x, pList[i].y);
    ctx.stroke();
    ctx.restore();
  };

  strokePath(pts, width * 2.2, glow, 26);
  strokePath(pts, width * 1.15, color, 10);
  strokePath(pts, Math.max(2.5, width * 0.48), core, 0);

  // Secondary cartoon branches
  for (let b = 0; b < branches; b++) {
    const bi = Math.max(1, Math.min(pts.length - 2, Math.floor(hash(seed + b * 9.1) * (pts.length - 2)) + 1));
    const bp = pts[bi];
    const ang = Math.atan2(dy, dx) + (hash(seed * 3 + b * 5.7) > 0.5 ? 0.65 : -0.65);
    const blen = len * (0.22 + 0.18 * hash(seed * 7 + b));
    const bx2 = bp.x + Math.cos(ang) * blen;
    const by2 = bp.y + Math.sin(ang) * blen;
    drawLightning(ctx, bp.x, bp.y, bx2, by2, seed + 100 + b * 19, {
      segments: 4,
      jitter: jitter * 0.45,
      width: width * 0.52,
      color,
      core,
      glow,
      branches: 0,
    });
  }
}

// Comic starburst badge ("ZAP!", "BOOM!", "NOPE!", "PLOT TWIST!")
export function drawStarburst(ctx, cx, cy, rOuter, rInner, points, fill, stroke = "#081226", lw = 9) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = (i * Math.PI) / points - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = stroke;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}

export function drawComicStamp(ctx, text, cx, cy, rot = -0.14, color = "#ff3b5c", scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.font = '900 76px "Arial Black", "Inter", system-ui, sans-serif';
  const tw = ctx.measureText(text).width;
  const pw = tw + 66;
  const ph = 114;
  ctx.fillStyle = "rgba(10, 14, 28, 0.88)";
  roundRect(ctx, -pw / 2 + 8, -ph / 2 + 10, pw, ph, 18);
  ctx.fill();
  ctx.fillStyle = "#fff8ee";
  roundRect(ctx, -pw / 2, -ph / 2, pw, ph, 18);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 4);
  ctx.restore();
}

export function drawOutlinedText(ctx, text, x, y, opts = {}) {
  const {
    font = '900 64px "Arial Black", "Inter", system-ui, sans-serif',
    fill = "#ffffff",
    stroke = "#081226",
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

// Lush cartoon underwater river background with sunbeams, swaying weeds & rising bubbles
export function drawRiverBG(ctx, t, opts = {}) {
  const {
    top = "#0c4b75",
    mid = "#083052",
    bot = "#04162b",
    sun = true,
    weeds = true,
    bubbles = true,
    electricTint = 0,
  } = opts;

  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Subtle sunlit water surface caustics at top
  if (sun) {
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const bx = 90 + i * 185 + Math.sin(t * 0.7 + i * 1.4) * 45;
      const bw = 95 + (i % 3) * 35;
      const rg = ctx.createLinearGradient(bx, 0, bx + 110, H * 0.68);
      rg.addColorStop(0, "rgba(130, 240, 255, 0.16)");
      rg.addColorStop(0.6, "rgba(60, 200, 255, 0.05)");
      rg.addColorStop(1, "rgba(0, 180, 255, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(bx - bw * 0.5, 0);
      ctx.lineTo(bx + bw * 0.5, 0);
      ctx.lineTo(bx + bw * 1.2 + 90, H * 0.72);
      ctx.lineTo(bx - bw * 0.4 + 40, H * 0.72);
      ctx.closePath();
      ctx.fill();
    }
    // Wavy river surface ribbon at y ~ 95..140
    ctx.fillStyle = "rgba(120, 238, 255, 0.13)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let x = 0; x <= W; x += 40) {
      const y = 78 + Math.sin(x * 0.012 + t * 2.4) * 14 + Math.cos(x * 0.025 - t * 1.6) * 6;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Sandy river bed silhouette + cartoon rocks at bottom
  if (weeds) {
    ctx.save();
    ctx.fillStyle = "rgba(6, 22, 42, 0.75)";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H - 240);
    for (let x = 0; x <= W; x += 90) {
      ctx.lineTo(x, H - 235 + Math.sin(x * 0.008) * 32);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Swaying cartoon river weeds
    const weedXs = [70, 145, 220, 860, 945, 1015];
    weedXs.forEach((wx, idx) => {
      const wh = 260 + (idx % 3) * 85;
      ctx.strokeStyle = idx % 2 === 0 ? "#0f6e62" : "#168a73";
      ctx.lineWidth = 22;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(wx, H - 150);
      for (let s = 1; s <= 5; s++) {
        const u = s / 5;
        const sway = Math.sin(t * 2.1 + idx * 1.3 + u * 2.6) * 26 * u;
        ctx.lineTo(wx + sway, H - 150 - wh * u);
      }
      ctx.stroke();
    });
    ctx.restore();
  }

  // Ambient rising cartoon bubbles
  if (bubbles) {
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const speed = 70 + (i % 5) * 32;
      const y = H - (((t * speed + i * 193) % (H + 120)) - 60);
      const x = ((i * 157 + 70) % (W - 80)) + 40 + Math.sin(t * 1.8 + i) * 18;
      const r = 6 + (i % 4) * 5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(165, 240, 255, 0.18)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(210, 250, 255, 0.38)";
      ctx.stroke();
      // specular highlight dot
      ctx.beginPath();
      ctx.arc(x - r * 0.32, y - r * 0.32, r * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.fill();
    }
    ctx.restore();
  }

  // Optional electric discharge ambient flash tint
  if (electricTint > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(90, 235, 255, ${clamp(electricTint, 0, 0.65)})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

// Microscopic biological organ background (for Section 2: Electrocytes)
export function drawMicroBG(ctx, t) {
  const g = ctx.createRadialGradient(W * 0.5, H * 0.45, 80, W * 0.5, H * 0.45, 1150);
  g.addColorStop(0, "#192b5a");
  g.addColorStop(0.55, "#0d1636");
  g.addColorStop(1, "#060a1c");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Subtle biological hexagonal / cellular grid glow
  ctx.save();
  ctx.strokeStyle = "rgba(64, 210, 255, 0.09)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const cx = ((i * 211 + 80) % W);
    const cy = ((i * 293 + t * 18) % (H + 200)) - 100;
    const r = 45 + (i % 4) * 28;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// Crisp vector lightning bolt icon (no font emoji dependence!)
export function drawBoltIcon(ctx, cx, cy, size = 24, fill = "#ffe14d", stroke = "#071024") {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 24;
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(4, -22);
  ctx.lineTo(-14, 4);
  ctx.lineTo(-1, 4);
  ctx.lineTo(-6, 22);
  ctx.lineTo(14, -4);
  ctx.lineTo(1, -4);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSparkleStar(ctx, cx, cy, r = 16, fill = "#ffe14d") {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.34;
    const a = (i * Math.PI) / 4;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Continuous multi-layer parallax Amazon River world (worldX: -600 .. 9400)
// Camera transforms world coords -> screen coords: screen = (world - cam) * zoom + (W/2, H/2)
export function drawContinuousRiverWorld(ctx, t, cam, opts = {}) {
  const { electricTint = 0, microBlend = 0 } = opts;
  const cx = cam.x;

  // Smooth biome palette shifting continuously along the spacious 21,100px river
  const zoneBlend = (x0, x1) => clamp((cx - x0) / Math.max(1, x1 - x0), 0, 1);
  const deepU = zoneBlend(4200, 6200);
  const grottoU = zoneBlend(11900, 12950) * (1 - zoneBlend(15900, 16900));
  const finaleU = zoneBlend(20100, 21100);

  const mixCol = (c1, c2, u) => [
    Math.round(lerp(c1[0], c2[0], u)),
    Math.round(lerp(c1[1], c2[1], u)),
    Math.round(lerp(c1[2], c2[2], u)),
  ];
  const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

  let cTop = mixCol([14, 92, 138], [9, 58, 98], deepU);
  let cMid = mixCol([8, 52, 88], [6, 36, 68], deepU);
  let cBot = mixCol([4, 22, 44], [3, 15, 32], deepU);

  cTop = mixCol(cTop, [28, 36, 86], grottoU);
  cMid = mixCol(cMid, [14, 20, 54], grottoU);
  cBot = mixCol(cBot, [6, 8, 24], grottoU);

  cTop = mixCol(cTop, [11, 72, 168], finaleU);
  cMid = mixCol(cMid, [7, 28, 76], finaleU);
  cBot = mixCol(cBot, [3, 9, 28], finaleU);

  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, rgb(cTop));
  g.addColorStop(0.55, rgb(cMid));
  g.addColorStop(1, rgb(cBot));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Far-background parallax sunlit shafts (0.25x speed)
  ctx.save();
  const shaftAlpha = lerp(0.15, 0.08, grottoU) * (1 - microBlend * 0.85);
  if (shaftAlpha > 0.01) {
    for (let i = -2; i < 24; i++) {
      const sx = i * 260 - cx * 0.25 + Math.sin(t * 0.65 + i * 1.3) * 35;
      if (sx < -260 || sx > W + 260) continue;
      const bw = 95 + (Math.abs(i) % 3) * 32;
      const rg = ctx.createLinearGradient(sx, 0, sx + 120, H * 0.72);
      rg.addColorStop(0, `rgba(135, 242, 255, ${shaftAlpha})`);
      rg.addColorStop(0.65, `rgba(60, 200, 255, ${shaftAlpha * 0.3})`);
      rg.addColorStop(1, "rgba(0, 180, 255, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(sx - bw * 0.5, 0);
      ctx.lineTo(sx + bw * 0.5, 0);
      ctx.lineTo(sx + bw * 1.25 + 95, H * 0.76);
      ctx.lineTo(sx - bw * 0.35 + 45, H * 0.76);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Far parallax underwater rocky hills (0.28x)
  ctx.globalAlpha = 1 - microBlend * 0.9;
  ctx.fillStyle = "rgba(4, 18, 38, 0.55)";
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = -40; x <= W + 40; x += 40) {
    const wx = x + cx * 0.28;
    const hy = H - 390 + Math.sin(wx * 0.0028) * 85 + Math.cos(wx * 0.0061) * 42;
    ctx.lineTo(x, hy);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  // Mid-ground parallax drifting background minnows + neon tetra schools (0.48x)
  for (let m = 0; m < 22; m++) {
    const mx = ((m * 430 + t * (32 + (m % 4) * 14) - cx * 0.48) % (W + 340) + (W + 340)) % (W + 340) - 170;
    const my = 280 + ((m * 197) % 940) + Math.sin(t * 2.4 + m) * 16;
    const isNeon = m % 3 === 0;
    ctx.fillStyle = isNeon ? "rgba(65, 245, 255, 0.34)" : "rgba(115, 215, 245, 0.16)";
    ctx.beginPath();
    ctx.ellipse(mx, my, isNeon ? 17 : 20, isNeon ? 7 : 9, 0, 0, Math.PI * 2);
    ctx.fill();
    if (isNeon) {
      ctx.fillStyle = "rgba(255, 75, 110, 0.36)";
      ctx.fillRect(mx - 12, my, 14, 4);
    }
    ctx.fillStyle = isNeon ? "rgba(65, 245, 255, 0.28)" : "rgba(115, 215, 245, 0.14)";
    ctx.beginPath();
    ctx.moveTo(mx - 15, my);
    ctx.lineTo(mx - 28, my - 8);
    ctx.lineTo(mx - 28, my + 8);
    ctx.closePath();
    ctx.fill();
  }

  // Paddling Spotted River Turtles (0.55x mid-ground wildlife!)
  for (let tr = 0; tr < 4; tr++) {
    const tx = (((tr * 920 + t * (26 + tr * 5) - cx * 0.55) % (W + 640)) + (W + 640)) % (W + 640) - 320;
    const ty = 340 + (tr % 3) * 280 + Math.sin(t * 1.9 + tr * 2) * 18;
    const flip = Math.sin(t * 5 + tr) * 0.45;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.globalAlpha = (1 - microBlend) * 0.42;
    ctx.fillStyle = "#226b5c";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 4;
    // Flippers
    ctx.save();
    ctx.translate(12, 16);
    ctx.rotate(flip);
    ctx.beginPath();
    ctx.ellipse(0, 8, 18, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Head
    ctx.beginPath();
    ctx.ellipse(42, -2, 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(46, -5, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // Domed spotted shell
    ctx.fillStyle = "#2e856e";
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, 22, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#76d9a8";
    ctx.beginPath();
    ctx.arc(-12, -10, 5, 0, Math.PI * 2);
    ctx.arc(6, -12, 6, 0, Math.PI * 2);
    ctx.arc(20, -7, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Gliding Freshwater Stingray silhouettes along deep river floor (0.58x)
  for (let sr = 0; sr < 2; sr++) {
    const rx = (((sr * 1100 - t * 38 - cx * 0.58) % (W + 700)) + (W + 700)) % (W + 700) - 350;
    const ry = H - 360 + sr * 55 + Math.sin(t * 2.3 + sr * 2) * 14;
    const flap = Math.sin(t * 4.5 + sr) * 12;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.globalAlpha = (1 - microBlend) * 0.36;
    ctx.fillStyle = "#184766";
    ctx.beginPath();
    ctx.moveTo(-58, 0);
    ctx.quadraticCurveTo(-10, -28 + flap, 34, -8);
    ctx.lineTo(95, 2 + Math.sin(t * 6) * 5);
    ctx.lineTo(34, 10);
    ctx.quadraticCurveTo(-10, 22 - flap * 0.5, -58, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Glowing golden-cyan drifting river plankton / firefly motes (0.7x)
  for (let p = 0; p < 24; p++) {
    const px = (((p * 179 - cx * 0.7 + Math.sin(t * 0.9 + p) * 35) % W) + W) % W;
    const py = 180 + ((p * 131 + t * 12) % 1350);
    const pa = (0.18 + 0.25 * Math.sin(t * 3.5 + p * 1.7)) * (1 - microBlend);
    ctx.fillStyle = p % 3 === 0 ? `rgba(255, 230, 120, ${pa})` : `rgba(110, 245, 255, ${pa})`;
    ctx.beginPath();
    ctx.arc(px, py, 2.5 + (p % 3) * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mid-ground parallax swaying kelp & coral river fans (0.62x)
  const kelpSpacing = 210;
  const kStart = Math.floor((cx * 0.62 - 200) / kelpSpacing);
  const kEnd = Math.ceil((cx * 0.62 + W + 200) / kelpSpacing);
  for (let k = kStart; k <= kEnd; k++) {
    const sx = k * kelpSpacing - cx * 0.62;
    const wh = 240 + Math.abs((k * 97) % 210);
    ctx.strokeStyle = k % 3 === 0 ? "rgba(18, 120, 102, 0.58)" : k % 3 === 1 ? "rgba(22, 140, 118, 0.48)" : "rgba(168, 66, 98, 0.36)";
    ctx.lineWidth = 16 + Math.abs(k % 3) * 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx, H - 140);
    for (let s = 1; s <= 5; s++) {
      const u = s / 5;
      const sway = Math.sin(t * 2.0 + k * 1.4 + u * 2.5) * 24 * u;
      ctx.lineTo(sx + sway, H - 140 - wh * u);
    }
    ctx.stroke();
  }

  // World-space river surface ribbon + floating lily pads (follows camY!)
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);

  // Shimmering water surface ribbon around worldY = 120
  const wx0 = cam.x - (W / cam.zoom) * 0.65;
  const wx1 = cam.x + (W / cam.zoom) * 0.65;
  ctx.fillStyle = "rgba(135, 242, 255, 0.16)";
  ctx.beginPath();
  ctx.moveTo(wx0, -400);
  for (let x = Math.floor(wx0 / 60) * 60; x <= wx1 + 60; x += 60) {
    const sy = 120 + Math.sin(x * 0.011 + t * 2.5) * 16 + Math.cos(x * 0.023 - t * 1.7) * 7;
    ctx.lineTo(x, sy);
  }
  ctx.lineTo(wx1 + 60, -400);
  ctx.closePath();
  ctx.fill();

  // Floating lily pads + pink lotus blossoms + hanging roots along surface
  for (let lp = Math.floor(wx0 / 460); lp <= Math.ceil(wx1 / 460); lp++) {
    const lx = lp * 460 + 180;
    const ly = 125 + Math.sin(lx * 0.011 + t * 2.5) * 12;
    // Hanging soft lily roots
    ctx.strokeStyle = "rgba(42, 148, 110, 0.32)";
    ctx.lineWidth = 3;
    for (let r = -1; r <= 1; r++) {
      ctx.beginPath();
      ctx.moveTo(lx + r * 18, ly + 10);
      ctx.quadraticCurveTo(lx + r * 22 + Math.sin(t * 2 + lp + r) * 12, ly + 70, lx + r * 15, ly + 120 + (r + 1) * 18);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(28, 148, 92, 0.78)";
    ctx.strokeStyle = "rgba(7, 16, 36, 0.65)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 70, 17, 0, 0.25, Math.PI * 1.9);
    ctx.lineTo(lx, ly);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Occasional pink Amazon lotus blossom!
    if (Math.abs(lp) % 2 === 1) {
      ctx.fillStyle = "#ff7eb6";
      ctx.beginPath();
      ctx.ellipse(lx - 14, ly - 10, 16, 9, -0.35, 0, Math.PI * 2);
      ctx.ellipse(lx + 14, ly - 10, 16, 9, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffb3d9";
      ctx.beginPath();
      ctx.ellipse(lx, ly - 14, 14, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe14d";
      ctx.beginPath();
      ctx.arc(lx, ly - 11, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Continuous sandy riverbed floor around worldY = 1520 + shimmering light caustics
  ctx.fillStyle = "rgba(7, 24, 46, 0.88)";
  ctx.beginPath();
  ctx.moveTo(wx0, 2400);
  for (let x = Math.floor(wx0 / 90) * 90; x <= wx1 + 90; x += 90) {
    const by = 1490 + Math.sin(x * 0.0055) * 44 + Math.cos(x * 0.013) * 18;
    ctx.lineTo(x, by);
  }
  ctx.lineTo(wx1 + 90, 2400);
  ctx.closePath();
  ctx.fill();

  // Soft sunlit caustic sand highlights along floor
  ctx.strokeStyle = "rgba(110, 238, 255, 0.14)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  for (let x = Math.floor(wx0 / 70) * 70; x <= wx1 + 70; x += 70) {
    const by = 1502 + Math.sin(x * 0.0055) * 44 + Math.cos(x * 0.013 + t * 1.4) * 12;
    if (x === Math.floor(wx0 / 70) * 70) ctx.moveTo(x, by);
    else ctx.lineTo(x, by);
  }
  ctx.stroke();

  // Waving red river crab helper for boulders!
  const drawRiverCrab = (crx, cry, phase) => {
    if (crx < wx0 - 150 || crx > wx1 + 150) return;
    ctx.save();
    ctx.translate(crx, cry);
    const wave = Math.sin(t * 7 + phase) * 0.35;
    // Little legs
    ctx.strokeStyle = "#d93b3b";
    ctx.lineWidth = 5;
    for (let s = -1; s <= 1; s += 2) {
      for (let l = 0; l < 2; l++) {
        ctx.beginPath();
        ctx.moveTo(s * 18, 4 + l * 6);
        ctx.lineTo(s * 34, 14 + l * 6);
        ctx.stroke();
      }
      // Snapping claws up!
      ctx.save();
      ctx.translate(s * 24, -8);
      ctx.rotate(s * (-0.4 + wave));
      ctx.fillStyle = "#ff4a4a";
      ctx.strokeStyle = "#071024";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -14, 12, 0.3, Math.PI * 1.85);
      ctx.lineTo(0, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // Shell
    ctx.fillStyle = "#ff4a4a";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Stalk eyes
    [-9, 9].forEach((ex) => {
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(ex, -19, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#071024";
      ctx.beginPath();
      ctx.arc(ex, -19, 2.8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  };

  // Landmark props anchored permanently in the continuous river!
  const drawBoulder = (bx, by, rx, ry, hasCrab = false) => {
    if (bx < wx0 - 300 || bx > wx1 + 300) return;
    ctx.save();
    ctx.fillStyle = "#163552";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1c8068";
    ctx.beginPath();
    ctx.ellipse(bx - rx * 0.15, by - ry * 0.68, rx * 0.62, ry * 0.26, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (hasCrab) drawRiverCrab(bx + rx * 0.25, by - ry * 0.92, bx * 0.01);
  };
  drawBoulder(160, 1520, 165, 130, true);
  drawBoulder(1350, 1525, 145, 105, false);
  drawBoulder(3250, 1525, 190, 120, true);
  drawBoulder(4850, 1520, 155, 100, false);
  drawBoulder(7450, 1510, 240, 145, true);  // Crab laughing by the wet extension cord!
  drawBoulder(9100, 1515, 165, 115, false);
  drawBoulder(14600, 1525, 175, 110, true);
  drawBoulder(17000, 1520, 180, 125, true);
  drawBoulder(19400, 1525, 170, 115, false);

  // Floating Yellow/Red River Warning Buoy (bobbing near Outlet & Hunting zones!)
  const drawWarningBuoy = (bx) => {
    if (bx < wx0 - 300 || bx > wx1 + 300) return;
    const by = 165 + Math.sin(t * 2.8 + bx * 0.01) * 14;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.sin(t * 2.2 + bx) * 0.1);
    // Anchor chain down to floor
    ctx.strokeStyle = "rgba(100, 130, 160, 0.45)";
    ctx.lineWidth = 6;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(0, 42);
    ctx.lineTo(0, 1340);
    ctx.stroke();
    ctx.setLineDash([]);
    // Buoy body
    ctx.fillStyle = "#ffe14d";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 6;
    roundRect(ctx, -44, -22, 88, 66, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ff3b5c";
    ctx.fillRect(-40, 8, 80, 16);
    drawBoltIcon(ctx, 0, -4, 14, "#071024", null);
    ctx.restore();
  };
  drawWarningBuoy(2550);
  drawWarningBuoy(5380);
  drawWarningBuoy(19180);

  // Sunken Pirate Treasure Chest spilling gold coins (near Power Outlet x = 3580)
  if (3580 > wx0 - 400 && 3580 < wx1 + 400) {
    ctx.save();
    ctx.translate(3580, 1465);
    ctx.fillStyle = "#6e3d1e";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 7;
    roundRect(ctx, -95, -52, 190, 96, 14);
    ctx.fill();
    ctx.stroke();
    // Open lid
    ctx.fillStyle = "#8a4f28";
    ctx.beginPath();
    ctx.ellipse(0, -56, 94, 28, -0.14, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Gold bands & coins
    ctx.fillStyle = "#ffe14d";
    ctx.fillRect(-58, -50, 18, 92);
    ctx.fillRect(40, -50, 18, 92);
    for (let c = -3; c <= 3; c++) {
      ctx.beginPath();
      ctx.arc(c * 20, -46 + Math.abs(c) * 3, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Sunken Rusty Bicycle Wheel on riverbed (near Wi-Fi / Hunting transition x = 4200)
  if (4200 > wx0 - 300 && 4200 < wx1 + 300) {
    ctx.save();
    ctx.translate(4200, 1470);
    ctx.strokeStyle = "#5c4338";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * 65, Math.sin(ang) * 65);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2) Giant Sunken River Log at Zone 3 hunting grounds (x = 5900)
  if (5900 > wx0 - 500 && 5900 < wx1 + 500) {
    ctx.save();
    ctx.translate(5900, 1445);
    ctx.rotate(-0.08);
    ctx.fillStyle = "#3a2718";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 8;
    roundRect(ctx, -340, -56, 680, 112, 46);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1f8a6e";
    ctx.beginPath();
    ctx.ellipse(-110, -54, 95, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(120, -52, 75, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3) Sunken Grotto Archway sunbeam + Mossy Stone Totem Pillars framing Mirror (x = 12950)
  if (12950 > wx0 - 700 && 12950 < wx1 + 700) {
    ctx.save();
    const sg = ctx.createLinearGradient(12950, 120, 12950, 1480);
    sg.addColorStop(0, "rgba(255, 232, 145, 0.26)");
    sg.addColorStop(1, "rgba(255, 232, 145, 0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(12780, 120);
    ctx.lineTo(13120, 120);
    ctx.lineTo(13400, 1480);
    ctx.lineTo(12500, 1480);
    ctx.closePath();
    ctx.fill();
    // Ancient mossy stone pillars on left & right of grotto
    [-465, 465].forEach((dx) => {
      ctx.fillStyle = "#1c2d4a";
      ctx.strokeStyle = "#071024";
      ctx.lineWidth = 7;
      roundRect(ctx, 12950 + dx - 38, 420, 76, 1120, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#268c74";
      roundRect(ctx, 12950 + dx - 44, 410, 88, 34, 10);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }

  ctx.restore(); // end world transform

  // Screen-space rising ambient bubbles (parallax 0.85x)
  for (let i = 0; i < 20; i++) {
    const speed = 72 + (i % 5) * 30;
    const y = H - (((t * speed + i * 193) % (H + 120)) - 60);
    const x = (((i * 211 - cx * 0.85) % W) + W) % W + Math.sin(t * 1.8 + i) * 16;
    const r = 6 + (i % 4) * 5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(165, 240, 255, 0.18)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(210, 250, 255, 0.36)";
    ctx.stroke();
  }

  // Smooth translucent cellular backdrop tint ONLY while zoomed deep inside the eel!
  if (microBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = clamp(microBlend, 0, 0.92);
    const mg = ctx.createRadialGradient(W * 0.5, H * 0.45, 80, W * 0.5, H * 0.45, 1100);
    mg.addColorStop(0, "#182c5e");
    mg.addColorStop(0.6, "#0b1433");
    mg.addColorStop(1, "#05091a");
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(64, 210, 255, 0.10)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const mx = (i * 217 + 80) % W;
      const my = ((i * 293 + t * 18) % (H + 200)) - 100;
      ctx.beginPath();
      ctx.arc(mx, my, 46 + (i % 4) * 26, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();

  if (electricTint > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(90, 235, 255, ${clamp(electricTint, 0, 0.65)})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

// Foreground 1.24x parallax reeds & soft corner depth framing (never obscures captions!)
export function drawForegroundParallax(ctx, t, cam, microBlend = 0) {
  if (microBlend > 0.85) return;
  const cx = cam.x;
  ctx.save();
  ctx.globalAlpha = (1 - microBlend) * 0.42;
  const spacing = 580;
  const i0 = Math.floor((cx * 1.24 - 240) / spacing);
  const i1 = Math.ceil((cx * 1.24 + W + 240) / spacing);
  for (let i = i0; i <= i1; i++) {
    const fx = i * spacing - cx * 1.24;
    ctx.strokeStyle = "#041424";
    ctx.lineWidth = 28;
    ctx.lineCap = "round";
    for (let b = -1; b <= 1; b++) {
      const h = 145 + Math.abs((i * 53 + b * 41) % 85);
      ctx.beginPath();
      ctx.moveTo(fx + b * 24, H + 20);
      ctx.quadraticCurveTo(
        fx + b * 36 + Math.sin(t * 2.2 + i + b) * 18,
        H - h * 0.55,
        fx + b * 48 + Math.sin(t * 2.2 + i + b) * 28,
        H - h
      );
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Subtle top-right Mr. Syn channel watermark badge ONLY (no top-left text pill!)
export function drawChannelHUD(ctx, t, logoImg, opts = {}) {
  const { showWatermark = true } = opts;

  // Soft cinematic edge vignette so vertical center pops
  const vg = ctx.createRadialGradient(W / 2, H * 0.46, 360, W / 2, H * 0.5, 1160);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(2,6,18,0.40)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  if (showWatermark && logoImg && logoImg.complete) {
    const cx = W - 108;
    const cy = 108;
    const r = 56;
    ctx.save();
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.4);
    ctx.shadowColor = "#00d4ff";
    ctx.shadowBlur = 14 + pulse * 10;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 3, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(77, 232, 255, ${0.55 + pulse * 0.3})`;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.drawImage(logoImg, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
  }
}

// =========================================================================
// PUNCHY VERTICAL KARAOKE CAPTIONS (3–5 WORD CHUNKS, SAFE ZONE y=1565..1680)
// =========================================================================
export function buildCaptionChunks(words) {
  const chunks = [];
  let cur = [];
  for (let i = 0; i < words.length; i++) {
    const [w, s, e, tag] = words[i];
    const prev = cur[cur.length - 1];
    const bigGap = prev && s - prev.e > 0.34;
    const tagChange = prev && prev.tag !== tag;
    const prevPunct = prev && /[.!?]$/.test(prev.w);
    const charLen = cur.reduce((acc, x) => acc + x.w.length + 1, 0) + w.length;
    if (cur.length > 0 && (cur.length >= 5 || charLen > 26 || bigGap || tagChange || prevPunct)) {
      chunks.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e });
      cur = [];
    }
    cur.push({ w, s, e, tag });
  }
  if (cur.length) chunks.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e });
  return chunks;
}

export function drawCaptions(ctx, t, chunks) {
  // Find active chunk (with tiny 0.12s linger tail)
  let active = null;
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const nextS = i + 1 < chunks.length ? chunks[i + 1].s : c.e + 0.5;
    const endShow = Math.min(nextS - 0.02, c.e + 0.16);
    if (t >= c.s - 0.04 && t <= endShow) {
      active = c;
      break;
    }
  }
  if (!active) return;

  // Wrap chunk into at most 2 crisp centered rows (max width 910px, generous word gap!)
  const fontBase = '900 58px "Inter", system-ui, sans-serif';
  ctx.save();
  ctx.font = fontBase;
  const maxW = 910;
  const spaceW = ctx.measureText(" ").width + 10;

  const rows = [];
  let row = [];
  let rowW = 0;
  for (const item of active.words) {
    const ww = ctx.measureText(item.w).width;
    if (row.length > 0 && rowW + spaceW + ww > maxW) {
      rows.push({ items: row, w: rowW });
      row = [];
      rowW = 0;
    }
    row.push({ ...item, ww });
    rowW += (row.length > 1 ? spaceW : 0) + ww;
  }
  if (row.length) rows.push({ items: row, w: rowW });

  const baseY = rows.length === 1 ? 1620 : 1580;
  const rowStep = 76;

  rows.forEach((r, rIdx) => {
    let x = W / 2 - r.w / 2;
    const y = baseY + rIdx * rowStep;
    for (const item of r.items) {
      const isNow = t >= item.s - 0.02 && t <= item.e + 0.06;
      const spoken = t > item.e + 0.06;
      const cx = x + item.ww / 2;
      const pop = isNow ? 1 + 0.075 * Math.sin(clamp((t - item.s) / Math.max(0.08, item.e - item.s)) * Math.PI) : 1;

      ctx.save();
      ctx.translate(cx, y);
      ctx.scale(pop, pop);
      ctx.font = fontBase;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // Soft dark drop shadow + thick cartoon outline (no heavy box!)
      ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      ctx.lineWidth = 13;
      ctx.strokeStyle = "#061024";
      ctx.strokeText(item.w, 0, 0);

      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.fillStyle = isNow ? "#ffe14d" : spoken ? "#e8f7ff" : "#ffffff";
      ctx.fillText(item.w, 0, 0);
      ctx.restore();

      x += item.ww + spaceW;
    }
  });
  ctx.restore();
}
