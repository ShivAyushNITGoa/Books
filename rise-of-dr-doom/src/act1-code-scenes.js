// 100% CODE-DRIVEN ACT I ANIMATION ENGINE (V5 DEEP CINEMA DETAIL — 19 NARRATION-LOCKED BEATS!)
// Deep architectural environments, volumetric lighting, tactile props & micro-motion across every shot!
// Zero raster scene images, zero glowing orb on Malachi, zero top-left text, transparent acoustic captions!

import {
  W, H, clamp, lerp, invLerp, smoothstep, easeOutCubic, easeInCubic, easeOutExpo,
  hash, rotY, rotX, project3D, drawCosmicStars, drawBolt, drawCinemaPost
} from "./cinema-engine.js?v=locked-v8";
import { drawDoomBust3D } from "./rigs-prologue.js?v=locked-v8";
import {
  drawUnmaskedVictor, drawSueStorm, drawValeriaAndMalachi,
  drawUniversityPhoto, drawKneelingVictorAsh
} from "./rigs-act1.js?v=act1-v12";

// ============================================================================
// PRECOMPUTED 3D PARTICLE POOLS
// ============================================================================
const GLASS_SHARDS = Array.from({ length: 175 }, (_, i) => ({
  x0: W * 0.64 + (hash(i * 3.1) - 0.5) * 350,
  y0: H * 0.48 + (hash(i * 7.3) - 0.5) * 540,
  vx: -390 - hash(i * 11.7) * 990,
  vy: (hash(i * 15.1) - 0.5) * 520,
  rot0: hash(i * 19.3) * Math.PI * 2,
  vrot: (hash(i * 23.7) - 0.5) * 5.2,
  sz: 11 + hash(i * 29.1) * 42,
  tint: i % 4 === 0 ? "rgba(170, 255, 224, 0.80)" : (i % 3 === 0 ? "rgba(255, 255, 255, 0.88)" : "rgba(170, 232, 255, 0.76)")
}));

const ASH_FLAKES = Array.from({ length: 185 }, (_, i) => ({
  x: hash(i * 5.3) * W,
  y: hash(i * 9.7) * H,
  vx: 14 + hash(i * 13.1) * 28,
  vy: 26 + hash(i * 17.9) * 46,
  r: 1.5 + hash(i * 21.3) * 3.8,
  phase: hash(i * 27.7) * Math.PI * 2
}));

const OVERHEAD_SPARKS = Array.from({ length: 140 }, (_, i) => ({
  x0: hash(i * 4.7) * W,
  y0: 70 + hash(i * 8.9) * 180,
  vx: (hash(i * 12.3) - 0.5) * 360,
  vy: 220 + hash(i * 16.7) * 580,
  phase: hash(i * 22.1),
  isGreen: i % 3 === 0
}));

const EMERALD_FLAMES = Array.from({ length: 78 }, (_, i) => ({
  x: hash(i * 6.7) * W,
  baseY: H * 0.88 + hash(i * 9.3) * 140,
  h: 190 + hash(i * 13.1) * 360,
  w: 44 + hash(i * 17.3) * 78,
  speed: 1.4 + hash(i * 21.7) * 2.2,
  phase: hash(i * 25.9) * Math.PI * 2
}));

function sampleEnv(envelopes, key, t) {
  if (!envelopes || !envelopes[key]) return 0;
  const f = clamp(Math.floor(t * (envelopes.fps || 30)), 0, envelopes[key].length - 1);
  const a = envelopes[key][Math.max(0, f - 1)] || 0;
  const b = envelopes[key][f] || 0;
  const c = envelopes[key][Math.min(envelopes[key].length - 1, f + 1)] || 0;
  return a * 0.25 + b * 0.5 + c * 0.25;
}

function drawFeatheredFlare(ctx, x, y, r, coreCol, midCol, alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = clamp(alpha, 0, 1);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, coreCol); g.addColorStop(0.3, midCol); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();

  const w = r * 2.8, h = Math.max(2.5, r * 0.08);
  const hg = ctx.createLinearGradient(x - w, y, x + w, y);
  hg.addColorStop(0, "rgba(255,255,255,0)"); hg.addColorStop(0.32, midCol);
  hg.addColorStop(0.5, coreCol); hg.addColorStop(0.68, midCol); hg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawQuantumRings3D(ctx, cx, cy, t, radius = 195, instability = 0, alpha = 1) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = clamp(alpha, 0, 1);
  const cam = { x: 0, y: 0, z: -900, fov: 900, cx, cy };

  // Luminous pulsing quantum plasma core + inner harmonic halo
  const coreR = radius * (0.34 + 0.05 * Math.sin(t * (4 + instability * 16)));
  const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, coreR * 2.5);
  if (instability > 0.35) {
    cg.addColorStop(0, "rgba(255, 255, 245, 1)");
    cg.addColorStop(0.28, "rgba(120, 255, 195, 0.90)");
    cg.addColorStop(0.60, "rgba(255, 68, 86, 0.52)");
    cg.addColorStop(1, "rgba(0,0,0,0)");
  } else {
    cg.addColorStop(0, "rgba(244, 254, 255, 0.98)");
    cg.addColorStop(0.32, "rgba(96, 234, 255, 0.72)");
    cg.addColorStop(0.68, "rgba(38, 150, 255, 0.24)");
    cg.addColorStop(1, "rgba(0,0,0,0)");
  }
  ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cx, cy, coreR * 2.5, 0, Math.PI * 2); ctx.fill();

  const rings = [
    { r: radius * 0.68, rx: 0.52, ry: t * (0.7 + instability * 2.4), col: instability > 0.35 ? "#ff5266" : "#88f2ff", lw: 4.6 },
    { r: radius * 0.92, rx: -0.46, ry: -t * (0.55 + instability * 1.9) + 1.1, col: instability > 0.35 ? "#ffe078" : "#ffe08c", lw: 3.5 },
    { r: radius * 1.14, rx: 0.82, ry: t * (0.38 + instability * 1.6) + 2.2, col: instability > 0.35 ? "#52ffad" : "#5cc8ff", lw: 2.8 },
    { r: radius * 1.32, rx: -0.78, ry: -t * (0.28 + instability * 1.2) + 0.6, col: instability > 0.35 ? "rgba(255,140,120,0.55)" : "rgba(145,235,255,0.42)", lw: 1.6 }
  ];

  for (let ri = 0; ri < rings.length; ri++) {
    const rg = rings[ri];
    ctx.strokeStyle = rg.col; ctx.lineWidth = rg.lw;
    ctx.beginPath();
    const segs = 68;
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      const buckle = instability * Math.sin(a * 3 + t * 18 + ri) * 26;
      let p = { x: Math.cos(a) * (rg.r + buckle), y: 0, z: Math.sin(a) * (rg.r + buckle) };
      p = rotX(p, rg.rx + Math.sin(t * 9 + ri) * instability * 0.25);
      p = rotY(p, rg.ry);
      const pr = project3D(p, cam);
      if (pr) { if (s === 0) ctx.moveTo(pr.x, pr.y); else ctx.lineTo(pr.x, pr.y); }
    }
    ctx.stroke();

    // Orbiting bright quantum photon nodes riding each ring!
    for (let n = 0; n < 3; n++) {
      const na = t * (1.8 + ri * 0.5) * (ri % 2 ? -1 : 1) + (n / 3) * Math.PI * 2;
      let p = { x: Math.cos(na) * rg.r, y: 0, z: Math.sin(na) * rg.r };
      p = rotX(p, rg.rx); p = rotY(p, rg.ry);
      const pr = project3D(p, cam);
      if (pr) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(pr.x, pr.y, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  if (instability > 0.25) {
    for (let b = 0; b < 5; b++) {
      const a = t * 5 + (b / 5) * Math.PI * 2;
      drawBolt(ctx, cx, cy, cx + Math.cos(a) * radius * 1.18, cy + Math.sin(a) * radius * 0.88, 28 * instability, 8, Math.floor(t * 28) + b * 17, b % 2 ? "#ff4e66" : "#62ffb4", 3.2, 18);
    }
  }
  ctx.restore();
}

// ============================================================================
// BEAT 1 (0.00 -> 5.15s): "Everyone remembers the iron mask and the emerald fire."
// Gothic Forged Castle Forge Arch + Burning Braziers + 3D Iron Mask in Roaring Emerald Fire!
// ============================================================================
function renderBeat01IronMaskAndFire(ctx, u, t) {
  ctx.save();
  const zoom = lerp(0.96, 1.14, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.48); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.48);

  // Dark obsidian-emerald castle forge backdrop
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.54, 40, W * 0.5, H * 0.5, W * 0.72);
  bg.addColorStop(0, "#166142"); bg.addColorStop(0.45, "#061e14"); bg.addColorStop(1, "#020504");
  ctx.fillStyle = bg; ctx.fillRect(-40, -40, W + 80, H + 80);

  // Silhouetted Gothic Latverian Iron & Stone Cathedral Arch + Flanking Ashlar Forge Pillars!
  ctx.fillStyle = "#040d09";
  ctx.fillRect(-40, 0, 260, H); ctx.fillRect(W - 220, 0, 260, H);
  // Carved Gothic ashlar stone courses & glowing emerald-etched Latverian sigil medallions on flanking pillars
  ctx.strokeStyle = "rgba(56, 185, 126, 0.14)"; ctx.lineWidth = 1.6;
  for (let sy = 90; sy < H; sy += 58) {
    ctx.beginPath(); ctx.moveTo(-20, sy); ctx.lineTo(215, sy); ctx.moveTo(W - 215, sy); ctx.lineTo(W + 20, sy); ctx.stroke();
  }
  for (const mx of [112, W - 112]) {
    ctx.strokeStyle = "rgba(88, 240, 168, 0.28)"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(mx, H * 0.42, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mx, H * 0.42 - 22); ctx.lineTo(mx + 18, H * 0.42); ctx.lineTo(mx, H * 0.42 + 22); ctx.lineTo(mx - 18, H * 0.42); ctx.closePath(); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(56, 200, 134, 0.28)"; ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(220, H); ctx.lineTo(220, 360); ctx.quadraticCurveTo(220, 70, W * 0.5, 42);
  ctx.quadraticCurveTo(W - 220, 70, W - 220, 360); ctx.lineTo(W - 220, H);
  ctx.stroke();
  // Ornate Gothic stone rib tracery & iron chains hanging in the vault
  ctx.strokeStyle = "rgba(38, 165, 108, 0.18)"; ctx.lineWidth = 2.5;
  for (let i = 0; i < 6; i++) {
    const lx = 260 + i * 280;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 240 + (i % 2) * 90); ctx.stroke();
  }
  // Flanking Forged Iron Fire Braziers on Stone Pedestals with Roaring Emerald Fire Plumes!
  for (const bx of [295, W - 295]) {
    ctx.fillStyle = "#0a1712";
    ctx.fillRect(bx - 36, H * 0.72, 72, H * 0.30);
    ctx.beginPath(); ctx.moveTo(bx - 74, H * 0.68); ctx.lineTo(bx + 74, H * 0.68); ctx.lineTo(bx + 44, H * 0.74); ctx.lineTo(bx - 44, H * 0.74); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(82, 238, 164, 0.48)"; ctx.lineWidth = 2.5; ctx.stroke();
    // Glowing emerald brazier flame hearth halo
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const bgFl = ctx.createRadialGradient(bx, H * 0.66, 8, bx, H * 0.58, 130);
    bgFl.addColorStop(0, "rgba(210, 255, 234, 0.75)"); bgFl.addColorStop(0.42, "rgba(44, 245, 154, 0.38)"); bgFl.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bgFl; ctx.beginPath(); ctx.arc(bx, H * 0.62, 130, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Drifting Volumetric Emerald Smoke Billows behind Doom
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let s = 0; s < 8; s++) {
    const sx = ((s * 290 + Math.sin(t * 0.7 + s) * 80) % (W + 200)) - 100;
    const sy = H * 0.72 - ((t * 48 + s * 110) % 460);
    const sg = ctx.createRadialGradient(sx, sy, 14, sx, sy, 190);
    sg.addColorStop(0, "rgba(46, 224, 142, 0.12)"); sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 190, 0, Math.PI * 2); ctx.fill();
  }

  // Roaring Organic Sinuous Emerald Fire Tongues (multi-layer bezier flame plumes + blazing hearth core!)
  const hearth = ctx.createRadialGradient(W * 0.5, H * 1.02, 40, W * 0.5, H * 0.92, W * 0.64);
  hearth.addColorStop(0, "rgba(205, 255, 232, 0.58)");
  hearth.addColorStop(0.4, "rgba(32, 234, 142, 0.36)");
  hearth.addColorStop(1, "rgba(0, 40, 22, 0)");
  ctx.fillStyle = hearth; ctx.fillRect(-40, H * 0.25, W + 80, H * 0.8);

  for (const fl of EMERALD_FLAMES) {
    const s1 = Math.sin(t * fl.speed * 1.6 + fl.phase) * 48;
    const s2 = Math.cos(t * fl.speed * 2.1 + fl.phase * 1.3) * 34;
    const fh = fl.h * (0.72 + 0.32 * Math.sin(t * (fl.speed * 1.4) + fl.phase));
    const fg = ctx.createLinearGradient(fl.x, fl.baseY, fl.x + s2, fl.baseY - fh);
    fg.addColorStop(0, "rgba(210, 255, 234, 0.44)");
    fg.addColorStop(0.42, "rgba(34, 240, 148, 0.24)");
    fg.addColorStop(0.82, "rgba(12, 165, 92, 0.08)");
    fg.addColorStop(1, "rgba(0, 60, 32, 0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(fl.x - fl.w * 0.72, fl.baseY + 20);
    ctx.bezierCurveTo(fl.x - fl.w * 0.85 + s1, fl.baseY - fh * 0.35, fl.x - fl.w * 0.25 - s2, fl.baseY - fh * 0.72, fl.x + s1 * 0.65, fl.baseY - fh);
    ctx.bezierCurveTo(fl.x + fl.w * 0.30 - s2, fl.baseY - fh * 0.70, fl.x + fl.w * 0.85 + s1, fl.baseY - fh * 0.35, fl.x + fl.w * 0.72, fl.baseY + 20);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // HEROIC 3D SCULPTED IRON MASK & HOODED DOOM BUST emerging from the emerald fire!
  drawDoomBust3D(ctx, W * 0.5, H * 0.50, t, smoothstep(invLerp(0.08, 0.42, u)), 1.06);

  // Crackling Emerald Arcane Fire Arcs & Rising Blazing Sparks in foreground
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  drawBolt(ctx, W * 0.24, H * 0.84, W * 0.36, H * 0.52, 30, 9, Math.floor(t * 22), "#58ffb2", 3.2, 18);
  drawBolt(ctx, W * 0.76, H * 0.84, W * 0.64, H * 0.52, 30, 9, Math.floor(t * 22) + 17, "#58ffb2", 3.2, 18);
  for (let e = 0; e < 85; e++) {
    const ex = ((hash(e * 8.1) * W + Math.sin(t * 1.8 + e) * 45) % W + W) % W;
    const ey = ((hash(e * 13.7) * H - t * (95 + (e % 5) * 32)) % H + H) % H;
    ctx.fillStyle = e % 4 === 0 ? "#d6ffea" : "#44ffa8";
    ctx.beginPath(); ctx.arc(ex, ey, 1.5 + (e % 3) * 1.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  const fadeIn = 1 - smoothstep(invLerp(0, 0.12, u));
  if (fadeIn > 0.01) { ctx.fillStyle = `rgba(0,0,0,${fadeIn})`; ctx.fillRect(-40, -40, W + 80, H + 80); }
  const goldFlash = smoothstep(invLerp(0.84, 1.0, u));
  if (goldFlash > 0.01) { ctx.fillStyle = `rgba(255, 240, 198, ${goldFlash})`; ctx.fillRect(-40, -40, W + 80, H + 80); }
  ctx.restore();
}

// ============================================================================
// BEAT 2a (5.15 -> 7.80s): "They forget the man who stood beside us before the sky broke."
// Deep Detailed Sunlit Doomstadt, Latveria: Carpathian Alps, Winding Golden River, Village & Castle Doom!
// ============================================================================
function renderBeat02Doomstadt(ctx, u, t) {
  ctx.save();
  const zoom = lerp(1.0, 1.18, smoothstep(u));
  ctx.translate(W * 0.49, H * 0.50); ctx.scale(zoom, zoom); ctx.translate(-W * 0.49, -H * 0.50);

  // Luminous Golden-Hour Alpine Sky Gradient
  const skyG = ctx.createLinearGradient(0, 0, 0, H);
  skyG.addColorStop(0, "#1f3e66"); skyG.addColorStop(0.30, "#706680");
  skyG.addColorStop(0.60, "#e39c58"); skyG.addColorStop(0.84, "#ffd585"); skyG.addColorStop(1, "#fff2c6");
  ctx.fillStyle = skyG; ctx.fillRect(-40, -40, W + 80, H + 80);

  // Sun Orb + Soft Volumetric Crepuscular God-Rays radiating across the Alps
  const sunX = W * 0.73, sunY = H * 0.30;
  const sunG = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 460);
  sunG.addColorStop(0, "rgba(255, 252, 234, 0.98)"); sunG.addColorStop(0.24, "rgba(255, 218, 128, 0.58)");
  sunG.addColorStop(0.65, "rgba(245, 148, 72, 0.16)"); sunG.addColorStop(1, "rgba(245, 148, 72, 0)");
  ctx.fillStyle = sunG; ctx.beginPath(); ctx.arc(sunX, sunY, 460, 0, Math.PI * 2); ctx.fill();

  // Diagonal Golden Crepuscular Sunbeams Radiating Across the Carpathian Alps!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let r = 0; r < 5; r++) {
    const ang = 2.15 + r * 0.18;
    const rg = ctx.createLinearGradient(sunX, sunY, sunX + Math.cos(ang) * 1150, sunY + Math.sin(ang) * 1150);
    rg.addColorStop(0, "rgba(255, 240, 185, 0.16)"); rg.addColorStop(1, "rgba(255, 200, 120, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(sunX, sunY);
    ctx.lineTo(sunX + Math.cos(ang - 0.05) * 1200, sunY + Math.sin(ang - 0.05) * 1200);
    ctx.lineTo(sunX + Math.cos(ang + 0.05) * 1200, sunY + Math.sin(ang + 0.05) * 1200);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Organic Multi-Puff Painterly Sunlit Cumulus Cloud Banks drifting lazily over Carpathia
  for (let c = 0; c < 7; c++) {
    const cx0 = ((c * 340 + t * (8 + (c % 3) * 3)) % (W + 560)) - 280;
    const cy0 = 155 + (c % 3) * 55;
    const puffs = [[-85, 10, 95, 32], [-20, -14, 118, 42], [65, -2, 102, 34], [125, 14, 78, 26]];
    for (const [dx, dy, rx, ry] of puffs) {
      const cg = ctx.createRadialGradient(cx0 + dx, cy0 + dy - ry * 0.25, 8, cx0 + dx, cy0 + dy, rx);
      cg.addColorStop(0, "rgba(255, 240, 200, 0.30)");
      cg.addColorStop(0.55, "rgba(235, 168, 112, 0.14)");
      cg.addColorStop(1, "rgba(235, 150, 92, 0)");
      ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(cx0 + dx, cy0 + dy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawGoldenAlps(peaks, litCol, midCol, darkCol, snowCol) {
    for (const [px, py, wl, wr, h] of peaks) {
      ctx.fillStyle = darkCol;
      ctx.beginPath();
      ctx.moveTo(px, py); ctx.lineTo(px - wl * 0.42, py + h * 0.36); ctx.lineTo(px - wl * 0.72, py + h * 0.64);
      ctx.lineTo(px - wl, py + h); ctx.lineTo(px + wr * 0.08, py + h); ctx.lineTo(px + wr * 0.03, py + h * 0.44); ctx.closePath(); ctx.fill();
      const lg = ctx.createLinearGradient(px, py, px + wr, py + h);
      lg.addColorStop(0, litCol); lg.addColorStop(1, midCol);
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(px, py); ctx.lineTo(px + wr * 0.03, py + h * 0.44); ctx.lineTo(px + wr * 0.08, py + h);
      ctx.lineTo(px + wr, py + h); ctx.lineTo(px + wr * 0.56, py + h * 0.46); ctx.lineTo(px + wr * 0.30, py + h * 0.24); ctx.closePath(); ctx.fill();
      ctx.fillStyle = snowCol;
      ctx.beginPath();
      ctx.moveTo(px, py); ctx.lineTo(px - wl * 0.14, py + h * 0.18); ctx.lineTo(px - wl * 0.03, py + h * 0.14);
      ctx.lineTo(px + wr * 0.05, py + h * 0.24); ctx.lineTo(px + wr * 0.24, py + h * 0.21); ctx.closePath(); ctx.fill();
    }
  }
  drawGoldenAlps([[160, 385, 390, 360, 580], [640, 335, 440, 420, 640], [1170, 355, 450, 390, 620], [1660, 325, 440, 420, 650]], "#ffd59e", "#9e6b68", "#4d3e5e", "rgba(255, 248, 232, 0.75)");
  drawGoldenAlps([[280, 468, 420, 390, 520], [900, 440, 450, 430, 550], [1500, 452, 430, 410, 540]], "#d99466", "#7a4c4b", "#31283d", "rgba(255, 238, 206, 0.52)");

  // Golden Valley Mist Layer + Winding Reflective Carpathian River snaking below the crag!
  const mistG = ctx.createLinearGradient(0, H * 0.60, 0, H * 0.90);
  mistG.addColorStop(0, "rgba(255, 214, 148, 0)"); mistG.addColorStop(0.5, "rgba(255, 214, 148, 0.36)"); mistG.addColorStop(1, "rgba(56, 40, 42, 0)");
  ctx.fillStyle = mistG; ctx.fillRect(0, H * 0.60, W, H * 0.32);

  // Winding Sunlit River across the lower valley floor + Shimmering Specular Water Glints!
  const rivG = ctx.createLinearGradient(W * 0.1, H * 0.80, W * 0.9, H * 0.98);
  rivG.addColorStop(0, "#d99e62"); rivG.addColorStop(0.5, "#ffe49e"); rivG.addColorStop(1, "#826b7a");
  ctx.fillStyle = rivG;
  ctx.beginPath();
  ctx.moveTo(-40, H * 0.86); ctx.bezierCurveTo(W * 0.25, H * 0.80, W * 0.42, H * 0.94, W * 0.66, H * 0.88);
  ctx.bezierCurveTo(W * 0.82, H * 0.84, W * 0.92, H * 0.90, W + 40, H * 0.94);
  ctx.lineTo(W + 40, H + 40); ctx.lineTo(-40, H + 40); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255, 250, 224, 0.65)"; ctx.lineWidth = 2.0;
  for (let sp = 0; sp < 14; sp++) {
    const sx = 90 + sp * 130 + Math.sin(t * 2.5 + sp) * 14, sy = H * 0.88 + (sp % 3) * 18;
    const len = 16 + (sp % 4) * 9;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + len, sy); ctx.stroke();
  }

  // Citadel Mountain Crag + Cascading Silver Alpine Waterfall & Terraced Medieval Latverian Village!
  const cx = W * 0.48, cy = H * 0.72;
  ctx.fillStyle = "#2b2530";
  ctx.beginPath();
  ctx.moveTo(cx - 580, H + 40); ctx.lineTo(cx - 290, cy + 28); ctx.lineTo(cx - 195, cy - 22);
  ctx.lineTo(cx + 210, cy - 22); ctx.lineTo(cx + 320, cy + 36); ctx.lineTo(cx + 580, H + 40); ctx.closePath(); ctx.fill();
  // Shimmering silver alpine waterfall plunging down right crag face into valley mist!
  const wfG = ctx.createLinearGradient(cx + 220, cy + 12, cx + 235, H * 0.92);
  wfG.addColorStop(0, "rgba(255, 248, 228, 0.72)"); wfG.addColorStop(0.7, "rgba(200, 232, 245, 0.42)"); wfG.addColorStop(1, "rgba(255, 240, 210, 0)");
  ctx.fillStyle = wfG;
  ctx.beginPath(); ctx.moveTo(cx + 218, cy + 10); ctx.lineTo(cx + 234, cy + 12); ctx.lineTo(cx + 252, H * 0.90); ctx.lineTo(cx + 224, H * 0.90); ctx.closePath(); ctx.fill();

  // Multi-Tiered Stone Arched Viaduct with Warm Bridge Lanterns
  ctx.fillStyle = "#8c7b7e"; ctx.fillRect(cx - 435, cy - 22, 245, 16);
  for (let a = 0; a < 4; a++) {
    const ax = cx - 412 + a * 54;
    ctx.fillStyle = "#78696e"; ctx.fillRect(ax, cy - 6, 12, 88);
    ctx.strokeStyle = "#c9b09a"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(ax + 32, cy + 6, 20, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = "#ffe596"; ctx.beginPath(); ctx.arc(ax + 6, cy - 26, 3.2, 0, Math.PI * 2); ctx.fill();
  }

  // Tiered Medieval Doomstadt Village Cottages with Glowing Amber Windows & Curling Chimney Smoke!
  for (let h = 0; h < 14; h++) {
    const hx = cx - 230 + h * 36 + (h % 2) * 8;
    const hy = cy + 16 + (h % 3) * 26;
    const hw = 24 + (h % 3) * 8, hh = 22 + (h % 2) * 10;
    ctx.fillStyle = h % 2 ? "#4a3e4d" : "#5e4c54"; ctx.fillRect(hx, hy, hw, hh);
    ctx.fillStyle = "#8f4534";
    ctx.beginPath(); ctx.moveTo(hx - 4, hy); ctx.lineTo(hx + hw * 0.5, hy - 14); ctx.lineTo(hx + hw + 4, hy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffdf8c"; ctx.fillRect(hx + 5, hy + 6, 5, 6); ctx.fillRect(hx + hw - 10, hy + 6, 5, 6);
    if (h % 4 === 0) {
      ctx.strokeStyle = "rgba(255, 240, 212, 0.30)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(hx + hw * 0.7, hy - 12);
      ctx.quadraticCurveTo(hx + hw * 0.7 + Math.sin(t * 2 + h) * 8, hy - 34, hx + hw * 0.7 + 12, hy - 54);
      ctx.stroke();
    }
  }

  // Layered Alpine Pine Forest Silhouette Framing the Bottom Edge
  ctx.fillStyle = "#181822";
  for (let p = 0; p < 78; p++) {
    const px = (p / 78) * (W + 80) - 40, py = H * 0.87 + hash(p * 7.1) * 155, ph = 28 + hash(p * 11.3) * 48;
    ctx.beginPath(); ctx.moveTo(px, py - ph); ctx.lineTo(px - ph * 0.36, py); ctx.lineTo(px + ph * 0.36, py); ctx.closePath(); ctx.fill();
  }

  // Castle Doom Citadel Ramparts, Battlements, Glowing Cathedral Windows & Fluttering Emerald Banners!
  const wallG = ctx.createLinearGradient(cx - 195, cy - 90, cx + 195, cy);
  wallG.addColorStop(0, "#63586b"); wallG.addColorStop(0.58, "#c2a896"); wallG.addColorStop(1, "#ffdfb2");
  ctx.fillStyle = wallG; ctx.fillRect(cx - 195, cy - 86, 390, 86); ctx.fillRect(cx - 145, cy - 140, 290, 56);
  // Stone crenellations along rampart parapet
  for (let cr = -190; cr < 190; cr += 22) ctx.fillRect(cx + cr, cy - 95, 12, 10);
  // Lit arched castle hall windows
  ctx.fillStyle = "#ffe596";
  for (let w = -120; w <= 120; w += 40) {
    ctx.beginPath(); ctx.roundRect(cx + w - 5, cy - 62, 10, 22, [5, 5, 0, 0]); ctx.fill();
  }

  const spires = [[-196, -168, 38, 168, 62], [-132, -234, 46, 234, 82], [92, -206, 42, 206, 72], [156, -158, 38, 158, 56]];
  for (let si = 0; si < spires.length; si++) {
    const [dx, dy, tw, th, sh] = spires[si];
    ctx.fillStyle = "#7a6f7e"; ctx.fillRect(cx + dx, cy + dy, tw, th);
    ctx.fillStyle = "#f2d6b3"; ctx.fillRect(cx + dx + tw * 0.55, cy + dy, tw * 0.45, th);
    ctx.fillStyle = "#d9a24a";
    ctx.beginPath(); ctx.moveTo(cx + dx - 6, cy + dy); ctx.lineTo(cx + dx + tw * 0.5, cy + dy - sh); ctx.lineTo(cx + dx + tw + 6, cy + dy); ctx.closePath(); ctx.fill();
    // Fluttering Emerald Latverian Pennant Flag atop every spire!
    const fx = cx + dx + tw * 0.5, fy = cy + dy - sh;
    const wave = Math.sin(t * 5.2 + si * 1.4) * 5;
    ctx.fillStyle = "#19754d";
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 26, fy + 4 + wave); ctx.lineTo(fx, fy + 10); ctx.closePath(); ctx.fill();
  }

  // Gleaming Cyan-Gold Quantum Observatory Glass Dome crowning Castle Doom!
  const domeX = cx + 10, domeY = cy - 134;
  drawFeatheredFlare(ctx, domeX, domeY - 22, 150, "rgba(255,252,235,0.92)", "rgba(116,232,255,0.48)", 0.90);
  const dG = ctx.createRadialGradient(domeX + 18, domeY - 18, 6, domeX, domeY, 72);
  dG.addColorStop(0, "#ffffff"); dG.addColorStop(0.45, "#a6f0ff"); dG.addColorStop(1, "#3885a8");
  ctx.fillStyle = dG; ctx.beginPath(); ctx.arc(domeX, domeY + 12, 68, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#d9a44a"; ctx.lineWidth = 3;
  for (const rx of [-42, -16, 16, 42]) { ctx.beginPath(); ctx.ellipse(domeX, domeY + 12, Math.abs(rx), 68, 0, Math.PI, 0); ctx.stroke(); }

  // Soaring Alpine Eagles Gliding Across Golden Sky
  ctx.strokeStyle = "rgba(58, 38, 42, 0.72)"; ctx.lineWidth = 2.4;
  for (let b = 0; b < 8; b++) {
    const bx = ((W * 0.22 + b * 95 + t * (48 + (b % 3) * 14)) % (W + 100)) - 50;
    const by = H * 0.22 + (b % 3) * 44 + Math.sin(t * 2 + b) * 10;
    const flap = Math.sin(t * 8 + b * 1.7) * 6;
    ctx.beginPath(); ctx.moveTo(bx - 12, by + flap); ctx.quadraticCurveTo(bx - 5, by - 5, bx, by); ctx.quadraticCurveTo(bx + 5, by - 5, bx + 12, by + flap); ctx.stroke();
  }

  const fromGold = 1 - smoothstep(invLerp(0, 0.24, u));
  if (fromGold > 0.01) { ctx.fillStyle = `rgba(255, 240, 198, ${fromGold})`; ctx.fillRect(-40, -40, W + 80, H + 80); }
  ctx.restore();
}

// ============================================================================
// SHARED BACKDROP: DEEP ARCHITECTURAL RENAISSANCE-QUANTUM OBSERVATORY INTERIOR
// Gothic leaded arched windows, vaulted ceiling ribs, brass vacuum conduits,
// carved mahogany bookcases with alchemy glassware & warm lamps, marble compass floor!
// ============================================================================
function drawGoldenObservatoryBG(ctx, t, nightMix = 0) {
  const isN = nightMix > 0.5;
  const bg = ctx.createLinearGradient(0, 0, W, H);
  if (isN) {
    bg.addColorStop(0, "#091729"); bg.addColorStop(0.55, "#10273e"); bg.addColorStop(1, "#060e18");
  } else {
    bg.addColorStop(0, "#382a20"); bg.addColorStop(0.45, "#664526"); bg.addColorStop(1, "#21130a");
  }
  ctx.fillStyle = bg; ctx.fillRect(-40, -40, W + 80, H + 80);

  // Subtle carved stone masonry courses along observatory walls
  ctx.strokeStyle = isN ? "rgba(68, 128, 168, 0.08)" : "rgba(255, 212, 140, 0.07)"; ctx.lineWidth = 1.6;
  for (let y = 110; y < 740; y += 54) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Three Monumental Gothic Leaded-Glass Arched Observatory Windows overlooking the Carpathian Alps!
  for (let w = 0; w < 3; w++) {
    const wx = 180 + w * 560;
    const wg = ctx.createLinearGradient(wx, 90, wx, 680);
    if (isN) {
      wg.addColorStop(0, "#061224"); wg.addColorStop(0.55, "#0f2b48"); wg.addColorStop(1, "#183e5e");
    } else {
      wg.addColorStop(0, "#fff6da"); wg.addColorStop(0.46, "#ffd182"); wg.addColorStop(1, "#d48446");
    }
    ctx.save();
    ctx.beginPath(); ctx.roundRect(wx, 96, 420, 564, [210, 210, 0, 0]);
    ctx.fillStyle = wg; ctx.fill(); ctx.clip();

    // Distant Carpathian snow peaks & night stars or golden clouds outside window
    if (isN) {
      ctx.fillStyle = "rgba(205, 240, 255, 0.72)";
      for (let st = 0; st < 18; st++) {
        ctx.beginPath(); ctx.arc(wx + 24 + hash(st * 7.3 + w * 19) * 372, 120 + hash(st * 11.7 + w * 31) * 280, 1.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = isN ? "rgba(8, 22, 36, 0.62)" : "rgba(155, 92, 48, 0.30)";
    ctx.beginPath();
    ctx.moveTo(wx - 20, 660); ctx.lineTo(wx + 95, 485 + w * 18); ctx.lineTo(wx + 215, 558);
    ctx.lineTo(wx + 340, 460 - w * 12); ctx.lineTo(wx + 440, 660); ctx.closePath(); ctx.fill();

    // Ornate Gothic Rose Tracery & Leaded Mullion Grid inside every arch!
    ctx.strokeStyle = isN ? "rgba(92, 165, 212, 0.28)" : "rgba(138, 88, 38, 0.42)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(wx + 210, 290, 145, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(wx + 210, 215, 52, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1.6;
    for (const mx of [105, 315]) { ctx.beginPath(); ctx.moveTo(wx + mx, 140); ctx.lineTo(wx + mx, 660); ctx.stroke(); }
    for (const my of [445, 555]) { ctx.beginPath(); ctx.moveTo(wx, my); ctx.lineTo(wx + 420, my); ctx.stroke(); }
    ctx.restore();

    // Heavy Sculpted Stone & Brass Arch Frame + Window Sill Ledge
    ctx.strokeStyle = isN ? "#305572" : "#8c6532"; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.roundRect(wx, 96, 420, 564, [210, 210, 0, 0]); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(wx + 210, 96); ctx.lineTo(wx + 210, 660); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx, 340); ctx.lineTo(wx + 420, 340); ctx.stroke();
    ctx.fillStyle = isN ? "#1e3a4f" : "#614121";
    ctx.fillRect(wx - 16, 658, 452, 18);
  }

  // Carved Mahogany Bookcases Between Arches with Leather-Bound Tomes, Alchemy Flasks, Brass Globes & Glowing Banker Lamps!
  for (const bx of [618, 1182]) {
    ctx.fillStyle = isN ? "#0c1926" : "#2b180c"; ctx.fillRect(bx, 168, 106, 562);
    ctx.strokeStyle = isN ? "#2e526d" : "#855a2c"; ctx.lineWidth = 4.5; ctx.strokeRect(bx, 168, 106, 562);
    // Decorative brass sconce lantern mounted above each bookcase
    const lx = bx + 53, ly = 138;
    ctx.fillStyle = isN ? "#355d78" : "#d9a94e"; ctx.fillRect(lx - 14, ly - 8, 28, 16);
    const lGlow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 72);
    lGlow.addColorStop(0, isN ? "rgba(110, 224, 255, 0.55)" : "rgba(255, 228, 148, 0.65)");
    lGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lGlow; ctx.beginPath(); ctx.arc(lx, ly, 72, 0, Math.PI * 2); ctx.fill();

    for (let si = 0; si < 6; si++) {
      const sy = 250 + si * 78;
      ctx.fillStyle = isN ? "#1b3042" : "#593419"; ctx.fillRect(bx + 6, sy, 94, 8);
      if (si === 1) {
        // Alchemy Glass Flask + Miniature Brass Orrery on Shelf 2!
        ctx.fillStyle = isN ? "rgba(86, 232, 255, 0.55)" : "rgba(92, 212, 178, 0.68)";
        ctx.beginPath(); ctx.arc(bx + 30, sy - 16, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(bx + 26, sy - 38, 8, 14);
        ctx.strokeStyle = "#e0b358"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx + 74, sy - 22, 14, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx + 74, sy - 8); ctx.lineTo(bx + 74, sy); ctx.stroke();
      } else {
        for (let b = 0; b < 5; b++) {
          const bh = 42 + ((b + si) % 3) * 8;
          ctx.fillStyle = isN ? "#1a3548" : (b % 3 === 0 ? "#732520" : b % 3 === 1 ? "#1f4d3c" : "#785322");
          ctx.fillRect(bx + 12 + b * 17, sy - bh, 14, bh);
          ctx.fillStyle = "rgba(242, 206, 118, 0.55)";
          ctx.fillRect(bx + 13 + b * 17, sy - bh + 8, 12, 2.5);
          ctx.fillRect(bx + 13 + b * 17, sy - 12, 12, 2.5);
        }
      }
    }
  }

  // Flanking Brass & Glass Vacuum Quantum Conduits on Outer Pilasters
  for (const px of [68, W - 68]) {
    ctx.fillStyle = isN ? "#102336" : "#3a2515"; ctx.fillRect(px - 22, 80, 44, 660);
    ctx.strokeStyle = isN ? "#3e6c8c" : "#a8793e"; ctx.lineWidth = 3; ctx.strokeRect(px - 22, 80, 44, 660);
    ctx.fillStyle = isN ? "rgba(86, 232, 255, 0.45)" : "rgba(110, 224, 245, 0.25)";
    ctx.fillRect(px - 5, 110, 10, 600);
    for (let cy0 = 150; cy0 < 700; cy0 += 95) {
      ctx.fillStyle = isN ? "#4d7f9e" : "#cfa04c"; ctx.fillRect(px - 18, cy0, 36, 10);
    }
  }

  // Vaulted Gothic Stone Ceiling Ribs & Carved Gilded Keystones Framing Upper Observatory Dome!
  ctx.strokeStyle = isN ? "rgba(44, 88, 120, 0.55)" : "rgba(155, 112, 54, 0.42)"; ctx.lineWidth = 8;
  for (const ax of [180, 740, 1300]) {
    ctx.beginPath(); ctx.moveTo(ax - 120, 80); ctx.quadraticCurveTo(ax + 210, 130, ax + 540, 80); ctx.stroke();
    ctx.fillStyle = isN ? "#28506e" : "#cfa04e";
    ctx.beginPath(); ctx.arc(ax + 210, 102, 10, 0, Math.PI * 2); ctx.fill();
  }

  // Hanging Articulated Brass Celestial Armillary Sphere & Zodiac Ring Overhead
  ctx.save();
  ctx.translate(W * 0.5, 168);
  ctx.strokeStyle = isN ? "rgba(120, 195, 235, 0.48)" : "rgba(228, 182, 92, 0.62)"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(0, -100); ctx.lineTo(0, -54); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 66, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 54, 18, Math.sin(t * 0.4) * 0.5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 18, 54, Math.cos(t * 0.35) * 0.4, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = isN ? "#88e6ff" : "#ffe08c"; ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.fill();
  // Tiny orbiting miniature planetary spheres along brass armillary meridian
  for (let p = 0; p < 3; p++) {
    const pa = t * (0.7 + p * 0.3) + p * 2.1;
    ctx.fillStyle = isN ? "#a8f2ff" : "#ffd97d";
    ctx.beginPath(); ctx.arc(Math.cos(pa) * 54, Math.sin(pa) * 18, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Polished Inlaid Marble & Brass Compass Rose Observatory Floor with Window Reflection Pools!
  const flG = ctx.createLinearGradient(0, 735, 0, H + 40);
  flG.addColorStop(0, isN ? "#0b1c2a" : "#3a281b"); flG.addColorStop(1, "#090d10");
  ctx.fillStyle = flG; ctx.fillRect(-40, 735, W + 80, H - 695);
  // Reflective sunlit / moonlit mirror pools cast across polished marble beneath each Gothic arch
  for (let w = 0; w < 3; w++) {
    const wx = 390 + w * 560;
    const refG = ctx.createRadialGradient(wx, 825, 16, wx, 835, 210);
    refG.addColorStop(0, isN ? "rgba(72, 188, 240, 0.14)" : "rgba(255, 224, 152, 0.20)");
    refG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = refG; ctx.beginPath(); ctx.ellipse(wx, 835, 210, 62, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = isN ? "rgba(88, 212, 255, 0.28)" : "rgba(235, 190, 105, 0.34)"; ctx.lineWidth = 2.4;
  for (const [rx, ry] of [[680, 94], [460, 62], [250, 34]]) {
    ctx.beginPath(); ctx.ellipse(W * 0.5, 865, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Radial brass perspective inlaid floor lines
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + Math.cos(a) * 250, 865 + Math.sin(a) * 34);
    ctx.lineTo(W * 0.5 + Math.cos(a) * 950, 865 + Math.sin(a) * 140);
    ctx.stroke();
  }

  // Sunbeams & Floating Golden Dust Motes (Daytime) OR Moonbeams & Cyan Quantum Pollen (Nighttime)!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  if (!isN) {
    for (let r = 0; r < 5; r++) {
      const sg = ctx.createLinearGradient(240 + r * 280, 120, 420 + r * 310, H);
      sg.addColorStop(0, "rgba(255, 236, 178, 0.19)"); sg.addColorStop(1, "rgba(255, 190, 96, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.moveTo(200 + r * 280, 100); ctx.lineTo(360 + r * 280, 100); ctx.lineTo(660 + r * 310, H); ctx.lineTo(440 + r * 310, H); ctx.closePath(); ctx.fill();
    }
    for (let m = 0; m < 88; m++) {
      const mx = ((hash(m * 11.3) * W + t * 14) % W);
      const my = ((hash(m * 17.7) * H - t * 10) % H + H) % H;
      ctx.fillStyle = `rgba(255, 240, 185, ${0.28 + 0.36 * Math.sin(t * 2 + m)})`;
      ctx.beginPath(); ctx.arc(mx, my, 1.4 + hash(m * 3.9) * 2.4, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    for (let m = 0; m < 58; m++) {
      const mx = ((hash(m * 13.7) * W + Math.sin(t * 0.7 + m) * 24) % W + W) % W;
      const my = ((hash(m * 19.3) * H - t * 16) % H + H) % H;
      ctx.fillStyle = `rgba(110, 234, 255, ${0.20 + 0.28 * Math.sin(t * 2.5 + m)})`;
      ctx.beginPath(); ctx.arc(mx, my, 1.3 + hash(m * 4.1) * 2.0, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

// ============================================================================
// BEAT 2b (7.65 -> 9.68s): "...before the sky broke."
// BESPOKE EXTERIOR CINEMA SCENE (NOT inside castle!): Panoramic Earth-828 Carpathian
// Horizon & Golden-Blue Sky Shattering Open with a Colossal Multiversal Emerald-Gold Rift!
// ============================================================================
function renderBeat02bBeforeTheSkyBroke(ctx, u, t) {
  // u=0.0 at 7.65s ("before"), u=0.30 at 8.26s ("sky"), u=0.45 at 8.56s ("broke.") -> colossal fracture!
  const crackU = smoothstep(invLerp(0.18, 0.72, u));
  const afterU = smoothstep(invLerp(0.28, 0.95, u));
  const shake = crackU > 0.02 ? (1 - afterU * 0.45) * 18 * crackU : 0;
  const sx = (hash(Math.floor(t * 60) * 5.3) - 0.5) * shake;
  const sy = (hash(Math.floor(t * 60) * 9.7) - 0.5) * shake;

  ctx.save();
  ctx.translate(sx, sy);
  const zoom = lerp(1.0, 1.15, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.36); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.36);

  // 1. EXPANSIVE EXTERIOR SKY SHIFTING FROM SERENE GOLDEN-BLUE TO OMINOUS EMERALD-STORM LIGHT!
  const skyG = ctx.createLinearGradient(0, 0, 0, H * 0.85);
  skyG.addColorStop(0, `rgb(${Math.round(lerp(24, 6, crackU))}, ${Math.round(lerp(56, 38, crackU))}, ${Math.round(lerp(106, 44, crackU))})`);
  skyG.addColorStop(0.38, `rgb(${Math.round(lerp(88, 18, crackU))}, ${Math.round(lerp(110, 74, crackU))}, ${Math.round(lerp(145, 70, crackU))})`);
  skyG.addColorStop(0.72, `rgb(${Math.round(lerp(228, 148, crackU))}, ${Math.round(lerp(164, 152, crackU))}, ${Math.round(lerp(104, 96, crackU))})`);
  skyG.addColorStop(1, `rgb(${Math.round(lerp(255, 198, crackU))}, ${Math.round(lerp(226, 220, crackU))}, ${Math.round(lerp(168, 158, crackU))})`);
  ctx.fillStyle = skyG; ctx.fillRect(-50, -50, W + 100, H + 100);

  // High-altitude wispy backlit cumulus & cirrus cloud layers splitting outward from the sky-rupture!
  for (let c = 0; c < 8; c++) {
    const baseSide = c % 2 === 0 ? -1 : 1;
    const cx0 = W * 0.5 + baseSide * (190 + (c * 165) % 740) + baseSide * crackU * 175;
    const cy0 = 155 + (c % 3) * 105 + (c % 2 ? -1 : 1) * crackU * 42;
    const puffs = [[-95, 10, 110, 26], [-20, -10, 130, 34], [75, 4, 105, 28]];
    for (const [dx, dy, rx, ry] of puffs) {
      const cg = ctx.createRadialGradient(cx0 + dx, cy0 + dy, 8, cx0 + dx, cy0 + dy, rx);
      cg.addColorStop(0, crackU > 0.35 ? "rgba(180, 255, 220, 0.20)" : "rgba(255, 236, 194, 0.22)");
      cg.addColorStop(0.55, crackU > 0.35 ? "rgba(62, 180, 138, 0.08)" : "rgba(220, 155, 105, 0.09)");
      cg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(cx0 + dx, cy0 + dy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // 2. THE COLOSSAL MULTIVERSAL SKY-FRACTURE TEARING WIDE OPEN ACROSS THE UPPER ATMOSPHERE!
  if (crackU > 0.01) {
    const rx = W * 0.50, ry = H * 0.34;
    const span = lerp(40, 880, easeOutExpo(crackU));

    // Deep Cosmic Abyssal Tear exposing stars & glowing Yggdrasil multiversal nebula inside the broken sky!
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(rx - span, ry + 75);
    ctx.quadraticCurveTo(rx - span * 0.42, ry - 48 - crackU * 58, rx, ry - 12 - crackU * 76);
    ctx.quadraticCurveTo(rx + span * 0.45, ry - 52 - crackU * 42, rx + span, ry - 85);
    ctx.quadraticCurveTo(rx + span * 0.42, ry + 32 + crackU * 52, rx, ry + 26 + crackU * 74);
    ctx.quadraticCurveTo(rx - span * 0.45, ry + 48 + crackU * 44, rx - span, ry + 75);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    const voidG = ctx.createRadialGradient(rx, ry, 10, rx, ry, span * 0.85);
    voidG.addColorStop(0, "#05261c"); voidG.addColorStop(0.55, "#030d16"); voidG.addColorStop(1, "#010306");
    ctx.fillStyle = voidG; ctx.fillRect(0, 0, W, H);
    drawCosmicStars(ctx, -200, t * 2, "#b8ffe0", 180, 19);
    // Glowing golden-emerald Yggdrasil timeline tendrils visible THROUGH the broken sky!
    ctx.globalCompositeOperation = "screen";
    for (let f = 0; f < 9; f++) {
      ctx.strokeStyle = f % 2 ? "rgba(82, 255, 178, 0.72)" : "rgba(255, 224, 128, 0.68)";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(rx - span * 0.9, ry + (f - 4) * 18);
      ctx.bezierCurveTo(rx - 180, ry + Math.sin(t * 4 + f) * 55, rx + 180, ry + Math.cos(t * 3.5 + f) * 55, rx + span * 0.9, ry - (f - 4) * 16);
      ctx.stroke();
    }
    ctx.restore();

    // Blazing Emerald-Gold Rift Halo + Atmospheric Mach Shockwave Cloud-Rings!
    ctx.globalCompositeOperation = "screen";
    const glowG = ctx.createRadialGradient(rx, ry, 12, rx, ry, span * 0.95);
    glowG.addColorStop(0, "rgba(255, 255, 242, 0.95)");
    glowG.addColorStop(0.24, "rgba(255, 220, 110, 0.68)");
    glowG.addColorStop(0.55, "rgba(42, 255, 158, 0.36)");
    glowG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glowG; ctx.beginPath(); ctx.ellipse(rx, ry, span * 1.05, span * 0.44, -0.09, 0, Math.PI * 2); ctx.fill();

    // Rippling Atmospheric Shockwave Rings expanding across the clouds
    for (let w = 0; w < 3; w++) {
      const wr = lerp(120, 1120, clamp(afterU * 1.2 - w * 0.18, 0, 1));
      const wa = clamp((1 - wr / 1120) * 0.58, 0, 0.58);
      ctx.strokeStyle = w === 0 ? `rgba(255, 242, 188, ${wa})` : `rgba(88, 255, 184, ${wa * 0.85})`;
      ctx.lineWidth = 4.5 - w;
      ctx.beginPath(); ctx.ellipse(rx, ry, wr, wr * 0.32, -0.08, 0, Math.PI * 2); ctx.stroke();
    }

    // Jagged Core Rift Bolts + Spiderweb Sky-Glass Fractures & Forking Ground Lightning!
    drawBolt(ctx, rx - span, ry + 75, rx + span, ry - 85, 48, 16, Math.floor(t * 24), "#fffbe6", 9, 28);
    drawBolt(ctx, rx - span * 0.92, ry + 64, rx + span * 0.92, ry - 74, 34, 14, Math.floor(t * 24) + 11, "#44ffa8", 4.5, 18);
    // Spiderwebbing fracture lines cracking outward across the blue sky!
    for (let c = 0; c < 12; c++) {
      const a = (c / 12) * Math.PI * 2 + 0.3;
      const len = (180 + (c % 3) * 145) * crackU;
      drawBolt(ctx, rx + Math.cos(a) * 40, ry + Math.sin(a) * 20, rx + Math.cos(a) * len, ry + Math.sin(a) * len * 0.55, 18, 6, c * 23, "rgba(218, 255, 238, 0.72)", 2.0, 8);
    }
    // Forking emerald-white lightning bolts striking the distant Carpathian mountain peaks!
    if (crackU > 0.45) {
      drawBolt(ctx, rx - 310, ry + 35, W * 0.23, H * 0.74, 36, 10, Math.floor(t * 22) + 5, "#8effcf", 3.2, 16);
      drawBolt(ctx, rx + 360, ry - 15, W * 0.80, H * 0.72, 36, 10, Math.floor(t * 22) + 17, "#ffe99e", 3.0, 14);
    }

    // Shimmering Fractured Sky-Shards & Cosmic Embers raining slowly down from the breach!
    for (let p = 0; p < 55; p++) {
      const px = rx + (hash(p * 7.3) - 0.5) * span * 1.6;
      const py = ry + (hash(p * 13.1) - 0.2) * 340 + afterU * 145;
      const sz = 4 + hash(p * 19.7) * 10;
      ctx.fillStyle = p % 3 === 0 ? "rgba(255, 244, 195, 0.82)" : "rgba(110, 255, 195, 0.76)";
      ctx.beginPath(); ctx.moveTo(px, py - sz); ctx.lineTo(px + sz * 0.7, py + sz * 0.4); ctx.lineTo(px - sz * 0.5, py + sz * 0.7); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // 3. CONTINUOUS MULTI-LAYERED CARPATHIAN ALPINE PANORAMA, REFLECTIVE VALLEY RIVER & DISTANT HORIZON!
  // Layer A: Far jagged misty mountain chain spanning edge-to-edge across the entire 16:9 horizon!
  function drawContinuousRidge(pts, fillDark, fillLit, rimAlpha) {
    ctx.fillStyle = fillDark;
    ctx.beginPath();
    ctx.moveTo(-60, H + 50);
    for (const [x, y] of pts) ctx.lineTo(x, y);
    ctx.lineTo(W + 60, H + 50);
    ctx.closePath(); ctx.fill();
    // Sculpted sunlit/emerald-lit facets descending from each major peak!
    for (let i = 1; i < pts.length - 1; i++) {
      const [px, py] = pts[i];
      if (py < pts[i - 1][1] && py < pts[i + 1][1]) {
        const [nx, ny] = pts[i + 1];
        ctx.fillStyle = fillLit;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (nx - px) * 0.25, H); ctx.lineTo(nx, H); ctx.lineTo(nx, ny); ctx.closePath(); ctx.fill();
      }
    }
    // Luminous horizon crest rim catching the golden sun / emerald sky-rupture glow!
    ctx.strokeStyle = crackU > 0.2 ? `rgba(150, 255, 208, ${rimAlpha * (0.4 + crackU * 0.6)})` : `rgba(255, 232, 178, ${rimAlpha})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]); else ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
  }

  // Far high snowy Carpathian Alps ridge
  drawContinuousRidge(
    [[-60, 748], [80, 668], [210, 725], [340, 635], [470, 708], [620, 658], [760, 730], [920, 675], [1080, 736], [1230, 648], [1390, 712], [1545, 628], [1705, 705], [1845, 655], [1980, 735]],
    crackU > 0.35 ? "#182d33" : "#403c59",
    crackU > 0.35 ? "rgba(86, 175, 148, 0.24)" : "rgba(255, 196, 134, 0.24)",
    0.58
  );

  // Atmospheric valley mist separating far Alps from mid foothills
  const vMist = ctx.createLinearGradient(0, 690, 0, 845);
  vMist.addColorStop(0, "rgba(255, 224, 172, 0)");
  vMist.addColorStop(0.55, crackU > 0.35 ? "rgba(110, 235, 185, 0.20)" : "rgba(255, 212, 152, 0.24)");
  vMist.addColorStop(1, "rgba(12, 22, 28, 0)");
  ctx.fillStyle = vMist; ctx.fillRect(-40, 690, W + 80, 160);

  // Mid foothills ridge + winding reflective valley river catching the emerald/gold sky-light!
  drawContinuousRidge(
    [[-60, 792], [150, 736], [380, 782], [580, 748], [820, 798], [1090, 796], [1340, 744], [1590, 778], [1780, 728], [1980, 785]],
    crackU > 0.35 ? "#0f1e24" : "#222030",
    crackU > 0.35 ? "rgba(62, 145, 122, 0.20)" : "rgba(180, 124, 88, 0.18)",
    0.42
  );

  // Winding luminous Alpine valley river reflecting the breaking sky above!
  const rivG = ctx.createLinearGradient(W * 0.35, H * 0.80, W * 0.65, H * 0.96);
  rivG.addColorStop(0, crackU > 0.3 ? "rgba(120, 255, 200, 0.58)" : "rgba(255, 224, 152, 0.55)");
  rivG.addColorStop(1, crackU > 0.3 ? "rgba(24, 98, 78, 0.32)" : "rgba(85, 72, 88, 0.35)");
  ctx.fillStyle = rivG;
  ctx.beginPath();
  ctx.moveTo(W * 0.44, H * 0.80); ctx.bezierCurveTo(W * 0.54, H * 0.83, W * 0.36, H * 0.88, W * 0.52, H * 0.96);
  ctx.lineTo(W * 0.62, H * 0.96); ctx.bezierCurveTo(W * 0.45, H * 0.88, W * 0.60, H * 0.83, W * 0.49, H * 0.80);
  ctx.closePath(); ctx.fill();

  // Warm twinkling distant valley town & viaduct lights along the left/right valley foothills
  for (let l = 0; l < 56; l++) {
    const lx = W * 0.10 + hash(l * 11.7) * W * 0.80;
    const ly = H * 0.80 + hash(l * 17.3) * 80;
    ctx.fillStyle = l % 5 === 0 ? "rgba(140, 255, 210, 0.78)" : "rgba(255, 224, 138, 0.82)";
    ctx.beginPath(); ctx.arc(lx, ly, 1.5 + (l % 2), 0, Math.PI * 2); ctx.fill();
  }

  // Foreground Dark Alpine Pine Ridge Framing Left & Right Bottom Corners (deep 3-plane parallax!)
  ctx.fillStyle = "#070d10";
  for (let p = 0; p < 64; p++) {
    const px = (p / 64) * (W + 80) - 40;
    const edgeLift = Math.pow(Math.abs((px - W * 0.5) / (W * 0.5)), 1.9) * 105;
    const py = H * 0.97 - edgeLift + hash(p * 6.3) * 42;
    const ph = 38 + hash(p * 9.7) * 58 + edgeLift * 0.42;
    ctx.beginPath(); ctx.moveTo(px, py - ph); ctx.lineTo(px - ph * 0.34, py + 45); ctx.lineTo(px + ph * 0.34, py + 45); ctx.closePath(); ctx.fill();
  }

  // Initial blinding crack flash right on "broke." (u ~ 0.32 -> 0.50)
  const impactFlash = Math.exp(-Math.pow((u - 0.36) * 9, 2)) * 0.42;
  if (impactFlash > 0.01) {
    ctx.fillStyle = `rgba(224, 255, 240, ${impactFlash})`;
    ctx.fillRect(-50, -50, W + 100, H + 100);
  }
  ctx.restore();
}

// ============================================================================
// BEAT 3 (9.68 -> 13.46s): "Victor was always the smartest mind in every room,"
// Focused Victor tuning a dazzling 3D holographic lattice over a detailed brass drafting console!
// ============================================================================
function renderBeat03SmartestMind(ctx, u, t) {
  ctx.save();
  const zoom = lerp(1.02, 1.12, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.48); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.48);
  drawGoldenObservatoryBG(ctx, t, 0);

  drawSueStorm(ctx, W * 0.22, H * 0.60, t, 0, { scale: 0.94, facing: 1, mood: "warm", holdTablet: true });
  drawUnmaskedVictor(ctx, W * 0.52, H * 0.55, t, 0, {
    scale: 1.24, facing: 0, mood: "focused", armMode: "tune",
    rimColor: "rgba(120, 238, 255, 0.80)"
  });

  // Detailed Mahogany & Brass Holographic Drafting Console with Illuminated Blueprint Grid & Brass Calipers
  ctx.fillStyle = "#362214";
  ctx.beginPath(); ctx.moveTo(W * 0.28, H + 20); ctx.lineTo(W * 0.35, H * 0.78); ctx.lineTo(W * 0.69, H * 0.78); ctx.lineTo(W * 0.76, H + 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e0b052"; ctx.lineWidth = 4; ctx.stroke();
  // Illuminated cyan blueprint surface on console
  ctx.fillStyle = "rgba(42, 148, 195, 0.34)";
  ctx.beginPath(); ctx.moveTo(W * 0.36, H * 0.94); ctx.lineTo(W * 0.39, H * 0.80); ctx.lineTo(W * 0.65, H * 0.80); ctx.lineTo(W * 0.68, H * 0.94); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(135, 240, 255, 0.55)"; ctx.lineWidth = 1.6; ctx.stroke();
  // Brass emitter lenses mounted on table corners
  ctx.fillStyle = "#ffe596";
  for (const ex of [W * 0.37, W * 0.67]) { ctx.beginPath(); ctx.arc(ex, H * 0.80, 7, 0, Math.PI * 2); ctx.fill(); }

  drawQuantumRings3D(ctx, W * 0.52, H * 0.69, t * 1.35, 122, 0, 0.96);

  // Floating Luminous Harmonic Sine-Wave Ribbons & Geometric Polyhedron Frames flanking Victor's hands!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.strokeStyle = "rgba(130, 242, 255, 0.62)"; ctx.lineWidth = 2.4;
  for (const sx of [W * 0.31, W * 0.73]) {
    ctx.beginPath();
    for (let x = -78; x <= 78; x += 5) {
      const y = H * 0.55 + Math.sin(x * 0.08 - t * 4.5) * 30 * Math.cos((x / 78) * Math.PI * 0.5);
      if (x === -78) ctx.moveTo(sx + x, y); else ctx.lineTo(sx + x, y);
    }
    ctx.stroke();
    // Secondary golden harmonic phase curve
    ctx.strokeStyle = "rgba(255, 224, 132, 0.42)"; ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let x = -70; x <= 70; x += 5) {
      const y = H * 0.55 + Math.cos(x * 0.09 + t * 3.8) * 18 * Math.cos((x / 70) * Math.PI * 0.5);
      if (x === -70) ctx.moveTo(sx + x, y); else ctx.lineTo(sx + x, y);
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(130, 242, 255, 0.62)"; ctx.lineWidth = 2.4;
  }
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// BEAT 4 (13.46 -> 16.55s): "...and back then, he used to be kind."
// Pure, Heartwarming Father-and-Son Family Moment — ZERO Glowing Orb on Malachi!
// ============================================================================
function renderBeat04UsedToBeKind(ctx, u, t) {
  ctx.save();
  const zoom = lerp(1.04, 1.15, smoothstep(u));
  ctx.translate(W * 0.54, H * 0.54); ctx.scale(zoom, zoom); ctx.translate(-W * 0.54, -H * 0.54);
  drawGoldenObservatoryBG(ctx, t, 0);

  // Soft Golden Sunbeam bathing Victor, Valeria & Malachi in warm afternoon light!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const spot = ctx.createRadialGradient(W * 0.55, H * 0.52, 30, W * 0.55, H * 0.52, 580);
  spot.addColorStop(0, "rgba(255, 232, 168, 0.30)"); spot.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = spot; ctx.fillRect(-40, -40, W + 80, H + 80);
  ctx.restore();

  // Woven Emerald & Gold Latverian Carpet Runner Under Victor & His Family
  ctx.fillStyle = "#0e2e21";
  ctx.beginPath(); ctx.moveTo(W * 0.22, H + 20); ctx.lineTo(W * 0.34, H * 0.78); ctx.lineTo(W * 0.84, H * 0.78); ctx.lineTo(W * 0.94, H + 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(224, 178, 86, 0.55)"; ctx.lineWidth = 3.5; ctx.stroke();

  // Warm smiling Victor reaching gently to hold Malachi's tiny outstretched hand — NO glowing orb!
  drawUnmaskedVictor(ctx, W * 0.44, H * 0.55, t, 0, {
    scale: 1.24, facing: 1, mood: "warm", armMode: "kneelWarm",
    rimColor: "rgba(255, 230, 165, 0.84)"
  });
  drawValeriaAndMalachi(ctx, W * 0.67, H * 0.58, t, { scale: 1.22 });

  // Soft foreground golden bokeh sun-motes framing this tender memory
  ctx.save(); ctx.globalCompositeOperation = "screen";
  for (let b = 0; b < 9; b++) {
    const bx = 160 + b * 205 + Math.sin(t * 0.6 + b) * 18, by = 180 + (b % 3) * 260;
    const br = 22 + (b % 4) * 14;
    const bg = ctx.createRadialGradient(bx, by, 2, bx, by, br);
    bg.addColorStop(0, "rgba(255, 240, 185, 0.14)"); bg.addColorStop(1, "rgba(255, 210, 120, 0)");
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// BEAT 5 (16.55 -> 23.08s): "Reed still says your containment harmonics are ten years ahead of the Baxter Building, Victor."
// Medium Two-Shot with Detailed 3D Holographic Harmonics Comparison!
// ============================================================================
function renderBeat05HarmonicsComparison(ctx, u, t, sueMouth, victorMouth) {
  ctx.save();
  const zoom = lerp(1.02, 1.12, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.50); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.50);
  drawGoldenObservatoryBG(ctx, t, 0);

  drawSueStorm(ctx, W * 0.28, H * 0.55, t, sueMouth, { scale: 1.28, facing: 1, mood: "warm", holdTablet: true });
  drawUnmaskedVictor(ctx, W * 0.72, H * 0.55, t, victorMouth, { scale: 1.28, facing: -1, mood: "warm", armMode: "idle" });

  // Detailed Holographic Comparison: Simpler Baxter Coil vs Victor's Multi-Ring Latverian Harmonic Sphere
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.strokeStyle = "rgba(120, 212, 255, 0.70)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(W * 0.42, H * 0.56, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(W * 0.42, H * 0.56, 56, 17, t * 0.9, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(150, 245, 255, 0.52)"; ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.moveTo(W * 0.46, H * 0.55); ctx.lineTo(W * 0.52, H * 0.49); ctx.stroke();
  ctx.setLineDash([]);
  // Subtle concentric calibration arc around Victor's advanced sphere
  ctx.strokeStyle = "rgba(255, 224, 138, 0.35)"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(W * 0.57, H * 0.49, 154, -0.8, 0.8); ctx.stroke();
  ctx.beginPath(); ctx.arc(W * 0.57, H * 0.49, 154, Math.PI - 0.8, Math.PI + 0.8); ctx.stroke();
  ctx.restore();
  drawQuantumRings3D(ctx, W * 0.57, H * 0.49, t * 1.15, 120, 0, 0.96);
  ctx.restore();
}

// ============================================================================
// BEAT 6 (23.08 -> 27.85s): "Are you sure you won't bring Valeria and Malachi to New York for the summit?"
// Tactile Mahogany Study Desk + Brass Fountain Pen, Pocket Watch, Blueprints & University Trio Photo -> Sue Close-Up!
// ============================================================================
function renderBeat06PhotoAndSue(ctx, u, t, sueMouth) {
  if (u < 0.48) {
    const lu = u / 0.48;
    ctx.save();
    const zoom = lerp(1.0, 1.16, smoothstep(lu));
    ctx.translate(W * 0.52, H * 0.52); ctx.scale(zoom, zoom); ctx.translate(-W * 0.52, -H * 0.52);

    // Polished Mahogany Study Desk with Rich Wood Grain & Green Leather Gold-Tooled Desk Blotter
    const deskG = ctx.createLinearGradient(0, 0, W, H);
    deskG.addColorStop(0, "#6e4222"); deskG.addColorStop(0.55, "#422410"); deskG.addColorStop(1, "#1c0e06");
    ctx.fillStyle = deskG; ctx.fillRect(-40, -40, W + 80, H + 80);
    ctx.strokeStyle = "rgba(255, 212, 148, 0.06)"; ctx.lineWidth = 3;
    for (let y = 60; y < H; y += 34) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(W * 0.35, y + 18, W * 0.7, y - 14, W, y + 6); ctx.stroke();
    }
    // Deep Emerald Leather Desk Blotter with Double Gold Border Tooling
    ctx.fillStyle = "#102e22"; ctx.beginPath(); ctx.roundRect(110, 140, W - 220, H - 240, 12); ctx.fill();
    ctx.strokeStyle = "#d4a44e"; ctx.lineWidth = 3.5; ctx.strokeRect(126, 156, W - 252, H - 272);
    ctx.strokeStyle = "rgba(235, 195, 108, 0.45)"; ctx.lineWidth = 1.4; ctx.strokeRect(136, 166, W - 272, H - 292);

    // Left: Cyan Quantum Containment Blueprint with Detailed Technical Grid & Compass Arcs
    ctx.fillStyle = "rgba(26, 84, 128, 0.90)";
    ctx.beginPath(); ctx.roundRect(160, 230, 470, 580, 8); ctx.fill();
    ctx.strokeStyle = "rgba(135, 232, 255, 0.20)"; ctx.lineWidth = 1.2;
    for (let gx = 190; gx < 620; gx += 36) { ctx.beginPath(); ctx.moveTo(gx, 240); ctx.lineTo(gx, 800); ctx.stroke(); }
    for (let gy = 260; gy < 800; gy += 36) { ctx.beginPath(); ctx.moveTo(170, gy); ctx.lineTo(620, gy); ctx.stroke(); }
    ctx.strokeStyle = "rgba(165, 244, 255, 0.75)"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(395, 520, 148, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(395, 520, 182, 58, 0.35, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(395, 520, 182, 58, -0.35, 0, Math.PI * 2); ctx.stroke();

    // Right: Gleaming Brass Drafting Calipers, Vintage Brass Pocket Watch on Chain & Crystal Inkwell + Fountain Pen!
    ctx.strokeStyle = "#e0b054"; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(1450, 260); ctx.lineTo(1380, 620); ctx.moveTo(1450, 260); ctx.lineTo(1540, 610); ctx.stroke();
    ctx.fillStyle = "#ffe292"; ctx.beginPath(); ctx.arc(1450, 260, 15, 0, Math.PI * 2); ctx.fill();
    // Pocket Watch with Roman dial hands & draped gold chain
    ctx.strokeStyle = "#d4a44a"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(1580, 700); ctx.bezierCurveTo(1680, 760, 1650, 860, 1520, 830); ctx.stroke();
    ctx.fillStyle = "#e2b65c"; ctx.beginPath(); ctx.arc(1545, 705, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f7eed6"; ctx.beginPath(); ctx.arc(1545, 705, 43, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2b2016"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(1545, 705); ctx.lineTo(1545, 678); ctx.moveTo(1545, 705); ctx.lineTo(1568, 712); ctx.stroke();
    // Fountain Pen resting diagonally near photo
    ctx.strokeStyle = "#162e24"; ctx.lineWidth = 10; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(1280, 760); ctx.lineTo(1465, 835); ctx.stroke();
    ctx.strokeStyle = "#f0c86e"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(1280, 760); ctx.lineTo(1262, 752); ctx.stroke();

    drawUniversityPhoto(ctx, W * 0.54, H * 0.52, 1.85, -0.05);
    drawFeatheredFlare(ctx, W * 0.68, H * 0.30, 230, "rgba(255,244,205,0.48)", "rgba(255,196,102,0.18)", 0.85);
    ctx.restore();
  } else {
    const lu = (u - 0.48) / 0.52;
    ctx.save();
    const zoom = lerp(1.0, 1.09, smoothstep(lu));
    ctx.translate(W * 0.48, H * 0.48); ctx.scale(zoom, zoom); ctx.translate(-W * 0.48, -H * 0.48);
    drawGoldenObservatoryBG(ctx, t, 0);
    // Valeria & Malachi visible warmly in the sunlit right background (NO glowing orb!)
    ctx.save(); ctx.globalAlpha = 0.80;
    drawValeriaAndMalachi(ctx, W * 0.80, H * 0.60, t, { scale: 0.90 });
    ctx.restore();
    drawSueStorm(ctx, W * 0.42, H * 0.54, t, sueMouth, { scale: 1.54, facing: 1, mood: "warm", holdTablet: false });
    ctx.restore();
  }
}

// ============================================================================
// BEAT 7 (27.85 -> 31.25s): "Tell Reed he can have the applause, Susan."
// ============================================================================
function renderBeat07VictorApplause(ctx, u, t, victorMouth) {
  ctx.save();
  const zoom = lerp(1.0, 1.09, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.48); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.48);
  drawGoldenObservatoryBG(ctx, t, 0);
  drawQuantumRings3D(ctx, W * 0.74, H * 0.40, t, 155, 0, 0.48);
  drawUnmaskedVictor(ctx, W * 0.48, H * 0.54, t, victorMouth, { scale: 1.58, facing: -1, mood: "warm", armMode: "gesture" });
  ctx.restore();
}

// ============================================================================
// BEAT 8 (31.25 -> 36.90s): "One clean ignition tonight, and Latveria will never fear the winter again."
// DEEP DETAIL 3D Holographic Winter Valley of Latveria Protected by Expanding Golden-Cyan Energy Dome!
// ============================================================================
function renderBeat08WinterDomeVision(ctx, u, t, victorMouth) {
  const warmU = smoothstep(invLerp(0.18, 0.88, u));
  ctx.save();
  const zoom = lerp(1.0, 1.12, smoothstep(u));
  ctx.translate(W * 0.54, H * 0.52); ctx.scale(zoom, zoom); ctx.translate(-W * 0.54, -H * 0.52);

  drawGoldenObservatoryBG(ctx, t, 1);
  ctx.fillStyle = "rgba(4, 14, 22, 0.58)"; ctx.fillRect(-40, -40, W + 80, H + 80);

  drawUnmaskedVictor(ctx, W * 0.22, H * 0.58, t, victorMouth, {
    scale: 1.20, facing: 1, mood: "proud", armMode: "gesture",
    rimColor: "rgba(130, 240, 255, 0.84)"
  });

  // Ornate Fluted Brass Holographic Projector Table with Rim Emitter Lenses!
  const cx = W * 0.62, cy = H * 0.63;
  const colG = ctx.createLinearGradient(cx - 140, cy + 75, cx + 140, H);
  colG.addColorStop(0, "#54381e"); colG.addColorStop(0.5, "#26180c"); colG.addColorStop(1, "#0d0804");
  ctx.fillStyle = colG;
  ctx.beginPath(); ctx.moveTo(cx - 145, cy + 95); ctx.lineTo(cx + 145, cy + 95); ctx.lineTo(cx + 215, H + 40); ctx.lineTo(cx - 215, H + 40); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#b88a3e"; ctx.lineWidth = 2.5;
  for (const fx of [-90, -30, 30, 90]) { ctx.beginPath(); ctx.moveTo(cx + fx, cy + 100); ctx.lineTo(cx + fx * 1.35, H); ctx.stroke(); }

  ctx.fillStyle = "#2b1e12";
  ctx.beginPath(); ctx.ellipse(cx, cy + 75, 380, 64, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#e2b254"; ctx.lineWidth = 4.5; ctx.stroke();
  // Glowing Rim Projector Emitter Nodes around table ellipse
  for (let e = 0; e < 8; e++) {
    const a = (e / 8) * Math.PI * 2;
    const ex = cx + Math.cos(a) * 356, ey = cy + 75 + Math.sin(a) * 56;
    ctx.fillStyle = "#88f0ff"; ctx.beginPath(); ctx.arc(ex, ey, 5, 0, Math.PI * 2); ctx.fill();
  }

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  // Upward Volumetric Projector Light Cone + Topographical Contour Rings
  const projG = ctx.createLinearGradient(cx, cy + 65, cx, cy - 280);
  projG.addColorStop(0, "rgba(86, 224, 255, 0.36)"); projG.addColorStop(1, "rgba(86, 224, 255, 0)");
  ctx.fillStyle = projG;
  ctx.beginPath(); ctx.moveTo(cx - 330, cy + 65); ctx.lineTo(cx + 330, cy + 65); ctx.lineTo(cx + 390, cy - 290); ctx.lineTo(cx - 390, cy - 290); ctx.closePath(); ctx.fill();

  const discG = ctx.createRadialGradient(cx, cy + 45, 20, cx, cy + 45, 355);
  discG.addColorStop(0, warmU > 0.35 ? "rgba(255, 214, 120, 0.50)" : "rgba(86, 210, 255, 0.44)");
  discG.addColorStop(1, "rgba(0, 60, 110, 0)");
  ctx.fillStyle = discG; ctx.beginPath(); ctx.ellipse(cx, cy + 45, 355, 68, 0, 0, Math.PI * 2); ctx.fill();
  // Holographic topographical elevation rings on terrain disc
  ctx.strokeStyle = "rgba(130, 232, 255, 0.28)"; ctx.lineWidth = 1.4;
  for (const r of [110, 200, 290]) { ctx.beginPath(); ctx.ellipse(cx, cy + 48, r, r * 0.18, 0, 0, Math.PI * 2); ctx.stroke(); }

  // Miniature Jagged 3D Holographic Carpathian Alpine Ridges + Tiny Citadel Towers & Pine Trees!
  ctx.strokeStyle = warmU > 0.5 ? "rgba(155, 245, 232, 0.56)" : "rgba(110, 205, 255, 0.56)"; ctx.lineWidth = 2.2;
  const miniPeaks = [[-295, 28, -220, -82, -165, -48, -100, 28], [-150, 24, -75, -122, -25, -66, 55, 24], [35, 26, 125, -112, 190, -58, 295, 26]];
  for (const [x1, y1, x2, y2, x3, y3, x4, y4] of miniPeaks) {
    ctx.fillStyle = "rgba(38, 126, 175, 0.26)";
    ctx.beginPath(); ctx.moveTo(cx + x1, cy + y1); ctx.lineTo(cx + x2, cy + y2); ctx.lineTo(cx + x3, cy + y3); ctx.lineTo(cx + x4, cy + y4); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Miniature Castle Doom Citadel Towers + Observatory Spire in center
  ctx.fillStyle = "rgba(145, 240, 255, 0.70)";
  ctx.fillRect(cx - 42, cy - 28, 14, 52); ctx.fillRect(cx + 28, cy - 28, 14, 52);
  ctx.fillRect(cx - 26, cy - 38, 52, 62);
  ctx.beginPath(); ctx.arc(cx, cy - 38, 22, Math.PI, 0); ctx.fill();

  // Miniature Latverian Village Cottages & Tiny Snow-Dusted Pines warming to GOLD beneath the shield!
  for (let v = 0; v < 13; v++) {
    const vx = cx - 245 + v * 41;
    const vy = cy + 20 + (v % 3) * 14;
    ctx.fillStyle = "rgba(96, 195, 235, 0.48)";
    ctx.fillRect(vx, vy, 18, 14);
    ctx.beginPath(); ctx.moveTo(vx - 3, vy); ctx.lineTo(vx + 9, vy - 10); ctx.lineTo(vx + 21, vy); ctx.closePath(); ctx.fill();
    if (warmU > 0.15) {
      ctx.fillStyle = `rgba(255, 224, 128, ${warmU * 0.96})`;
      ctx.fillRect(vx + 6, vy + 4, 6, 6);
    }
  }

  // Blizzarding icy snow streaks outside deflecting OFF the expanding dome!
  const domeR = lerp(45, 350, easeOutCubic(warmU));
  ctx.fillStyle = `rgba(195, 236, 255, ${0.76 - warmU * 0.35})`;
  for (let s = 0; s < 75; s++) {
    const sx = cx + ((hash(s * 7.1) - 0.5) * 760 + t * 145) % 760 - 380;
    const sy = cy - 230 + ((hash(s * 11.3) * 265 + t * 115) % 265);
    if (Math.hypot(sx - cx, sy - (cy + 32)) > domeR - 6) {
      ctx.beginPath(); ctx.arc(sx, sy, 2.0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // EXPANDING RADIANT GOLDEN-CYAN QUANTUM PROTECTIVE DOME WITH GEODESIC ENERGY MERIDIANS!
  const shieldG = ctx.createRadialGradient(cx, cy + 15, domeR * 0.15, cx, cy + 15, domeR);
  shieldG.addColorStop(0, "rgba(255, 242, 186, 0.38)");
  shieldG.addColorStop(0.68, "rgba(86, 238, 255, 0.25)");
  shieldG.addColorStop(0.94, "rgba(255, 222, 120, 0.76)");
  shieldG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = shieldG;
  ctx.beginPath(); ctx.arc(cx, cy + 32, domeR, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = `rgba(255, 232, 148, ${0.42 + warmU * 0.55})`; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.arc(cx, cy + 32, domeR, Math.PI, 0); ctx.stroke();
  // Subtle rotating holographic latitude/longitude grid ribs along dome
  ctx.strokeStyle = `rgba(130, 244, 255, ${0.18 + warmU * 0.22})`; ctx.lineWidth = 1.4;
  for (const mr of [0.35, 0.72]) {
    ctx.beginPath(); ctx.ellipse(cx, cy + 32, domeR * mr, domeR, 0, Math.PI, 0); ctx.stroke();
  }
  drawFeatheredFlare(ctx, cx, cy - 28, 88 + warmU * 74, "rgba(255,252,235,0.96)", "rgba(96,238,255,0.70)", 0.65 + warmU * 0.35);
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// BEAT 9 (36.90 -> 42.55s): "I'm not building this for glory. I'm building a safe world for my wife and my son."
// ============================================================================
function renderBeat09ForWifeAndSon(ctx, u, t, victorMouth) {
  ctx.save();
  const zoom = lerp(1.0, 1.11, smoothstep(u));
  ctx.translate(W * 0.52, H * 0.50); ctx.scale(zoom, zoom); ctx.translate(-W * 0.52, -H * 0.50);
  drawGoldenObservatoryBG(ctx, t, 0);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const halo = ctx.createRadialGradient(W * 0.75, H * 0.52, 20, W * 0.75, H * 0.52, 390);
  halo.addColorStop(0, "rgba(255, 232, 165, 0.36)"); halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(W * 0.75, H * 0.52, 390, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Warm sunlit Valeria & Malachi — NO glowing orb!
  drawValeriaAndMalachi(ctx, W * 0.76, H * 0.59, t, { scale: 1.08 });
  drawUnmaskedVictor(ctx, W * 0.34, H * 0.54, t, victorMouth, {
    scale: 1.54, facing: 1, mood: "proud", armMode: "idle",
    rimColor: "rgba(255, 232, 168, 0.80)"
  });
  ctx.restore();
}

// ============================================================================
// BEAT 10 (42.55 -> 49.03s): "Then let's see history made. I'll save Latveria's seat right beside ours."
// ============================================================================
function renderBeat10SuesPromise(ctx, u, t, sueMouth) {
  ctx.save();
  const zoom = lerp(1.0, 1.10, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.50); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.50);
  drawGoldenObservatoryBG(ctx, t, 0);
  ctx.fillStyle = `rgba(10, 22, 46, ${smoothstep(invLerp(0.55, 1.0, u)) * 0.45})`;
  ctx.fillRect(-40, -40, W + 80, H + 80);

  drawSueStorm(ctx, W * 0.38, H * 0.55, t, sueMouth, { scale: 1.32, facing: 1, mood: "warm", handOnShoulder: true });
  drawUnmaskedVictor(ctx, W * 0.65, H * 0.55, t, 0, { scale: 1.32, facing: -1, mood: "warm", armMode: "idle" });

  const fadeOut = smoothstep(invLerp(0.86, 1.0, u));
  if (fadeOut > 0.01) { ctx.fillStyle = `rgba(4, 9, 16, ${fadeOut})`; ctx.fillRect(-40, -40, W + 80, H + 80); }
  ctx.restore();
}

// ============================================================================
// BEAT 11 (49.03 -> 53.85s): THAT NIGHT — DEEP DETAIL QUANTUM REACTOR BAY IGNITION!
// Riveted steel gantry catwalks, coolant conduits, multi-gauge control bay & waving family!
// ============================================================================
function renderBeat11ReactorNight(ctx, u, t) {
  ctx.save();
  const zoom = lerp(1.0, 1.14, smoothstep(u));
  ctx.translate(W * 0.46, H * 0.48); ctx.scale(zoom, zoom); ctx.translate(-W * 0.46, -H * 0.48);
  drawGoldenObservatoryBG(ctx, t, 1);
  drawCosmicStars(ctx, -180, t * 0.5, "#a6e8ff", 140, 11);

  // Heavy Overhead Riveted Steel Reactor Gantry Truss, Draped Power Conduits & Coolant Pipes
  ctx.fillStyle = "#0e1d2b"; ctx.fillRect(-40, 88, W + 80, 32);
  ctx.strokeStyle = "#31546e"; ctx.lineWidth = 3;
  for (let gx = 0; gx < W; gx += 72) {
    ctx.beginPath(); ctx.moveTo(gx, 88); ctx.lineTo(gx + 36, 120); ctx.lineTo(gx + 72, 88); ctx.stroke();
  }
  // Draped heavy insulated high-voltage power cables spanning the upper bay
  ctx.strokeStyle = "#0c1824"; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 140); ctx.quadraticCurveTo(W * 0.25, 215, W * 0.57, 132);
  ctx.moveTo(W * 0.25, 132); ctx.quadraticCurveTo(W * 0.52, 228, W, 145);
  ctx.stroke();

  // Perspective Steel Grating Floor with Glowing Cyan Sub-Floor Plasma Coolant Conduit Trench!
  ctx.fillStyle = "rgba(86, 234, 255, 0.22)";
  ctx.beginPath(); ctx.moveTo(W * 0.36, 740); ctx.lineTo(W * 0.46, 740); ctx.lineTo(W * 0.56, H + 20); ctx.lineTo(W * 0.26, H + 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(120, 244, 255, 0.55)"; ctx.lineWidth = 2.4; ctx.stroke();

  for (const px of [W * 0.25, W * 0.57]) {
    const pg = ctx.createLinearGradient(px - 28, 0, px + 28, 0);
    pg.addColorStop(0, "#102030"); pg.addColorStop(0.5, "#2d516e"); pg.addColorStop(1, "#0b1622");
    ctx.fillStyle = pg; ctx.fillRect(px - 24, 112, 48, 675);
    // Pulsing plasma coolant core tube + bolted steel collar clamps
    ctx.fillStyle = "rgba(86, 234, 255, 0.62)"; ctx.fillRect(px - 4, 140, 8, 560);
    ctx.fillStyle = "#1d384d";
    for (let cy0 = 190; cy0 < 700; cy0 += 110) { ctx.fillRect(px - 30, cy0, 60, 14); }
  }

  const power = smoothstep(invLerp(0.05, 0.65, u));
  drawQuantumRings3D(ctx, W * 0.41, H * 0.46, t, 212, 0, 0.35 + power * 0.65);

  // Curved Bolted Observation Chamber Glass — Valeria & Malachi Smiling & Waving (NO orb!)
  ctx.save();
  ctx.fillStyle = "rgba(10, 28, 42, 0.54)"; ctx.fillRect(W * 0.65, 160, W * 0.32, 660);
  // Subtle warm interior observation room lamp glow behind Valeria & Malachi
  const roomG = ctx.createRadialGradient(W * 0.80, H * 0.44, 20, W * 0.80, H * 0.54, 280);
  roomG.addColorStop(0, "rgba(255, 224, 152, 0.24)"); roomG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = roomG; ctx.fillRect(W * 0.65, 160, W * 0.32, 660);

  drawValeriaAndMalachi(ctx, W * 0.80, H * 0.62, t, { scale: 1.05, waving: true });
  const glassG = ctx.createLinearGradient(W * 0.65, 160, W * 0.97, 820);
  glassG.addColorStop(0, "rgba(145, 235, 255, 0.18)"); glassG.addColorStop(0.5, "rgba(145, 235, 255, 0.04)"); glassG.addColorStop(1, "rgba(145, 235, 255, 0.20)");
  ctx.fillStyle = glassG; ctx.fillRect(W * 0.65, 160, W * 0.32, 660);
  ctx.strokeStyle = "#3c6582"; ctx.lineWidth = 11; ctx.strokeRect(W * 0.65, 160, W * 0.32, 660);
  // Heavy steel glass bolts along perimeter frame
  ctx.fillStyle = "#6b9ab8";
  for (let by = 190; by <= 790; by += 80) {
    ctx.beginPath(); ctx.arc(W * 0.65, by, 4, 0, Math.PI * 2); ctx.arc(W * 0.97, by, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  drawUnmaskedVictor(ctx, W * 0.21, H * 0.64, t, 0, {
    scale: 0.96, facing: 1, mood: "proud", armMode: "idle",
    rimColor: "rgba(110, 238, 255, 0.74)"
  });

  // Detailed Multi-Screen Brass & Steel Reactor Control Console with Live Oscilloscope & Analog Dials
  const deskG = ctx.createLinearGradient(80, H * 0.76, 80, H);
  deskG.addColorStop(0, "#1d384c"); deskG.addColorStop(1, "#09131c");
  ctx.fillStyle = deskG; ctx.beginPath(); ctx.roundRect(96, H * 0.76, 575, 240, 14); ctx.fill();
  ctx.strokeStyle = "#52d8ff"; ctx.lineWidth = 3.2; ctx.stroke();
  // Live clean harmonic sine screen on left console
  ctx.fillStyle = "#081824"; ctx.fillRect(126, H * 0.79, 210, 76);
  ctx.strokeStyle = "#5ceeff"; ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let x = 0; x <= 194; x += 6) {
    const y = H * 0.79 + 38 + Math.sin(x * 0.08 - t * 6) * 20;
    if (x === 0) ctx.moveTo(134 + x, y); else ctx.lineTo(134 + x, y);
  }
  ctx.stroke();
  // Illuminated status indicator switches & voltage dials on right console
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? "#5ce6ff" : "#5effb8";
    ctx.fillRect(365 + i * 44, H * 0.795, 28, 12);
    ctx.fillStyle = "#0d2230"; ctx.beginPath(); ctx.arc(379 + i * 44, H * 0.845, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#7adfff"; ctx.lineWidth = 1.8; ctx.stroke();
  }

  const fadeIn = 1 - smoothstep(invLerp(0, 0.16, u));
  if (fadeIn > 0.01) { ctx.fillStyle = `rgba(4, 9, 16, ${fadeIn})`; ctx.fillRect(-40, -40, W + 80, H + 80); }
  ctx.restore();
}

// ============================================================================
// BEAT 12 (53.85 -> 57.98s): "Wait! That radiation spike isn't coming from my core!"
// Rotating Crimson Warning Beacons, Violently Arcing Pylons, Seismographs & Hissing Steam Vents!
// ============================================================================
function renderBeat12RadiationSpike(ctx, u, t, victorMouth) {
  const shake = 8 + u * 10;
  const sx = (hash(Math.floor(t * 60) * 4.1) - 0.5) * shake;
  const sy = (hash(Math.floor(t * 60) * 9.3) - 0.5) * shake;
  ctx.save();
  ctx.translate(sx, sy);

  const alarm = 0.5 + 0.5 * Math.sin(t * 15);
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 50, W * 0.5, H * 0.5, W * 0.75);
  bg.addColorStop(0, `rgb(${115 + Math.round(alarm * 68)}, 20, 30)`);
  bg.addColorStop(0.55, "#260910"); bg.addColorStop(1, "#0a0305");
  ctx.fillStyle = bg; ctx.fillRect(-40, -40, W + 80, H + 80);

  // Sweeping Overhead Crimson Warning Beacon Cones!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const bx of [W * 0.25, W * 0.75]) {
    const sweep = Math.sin(t * 8 + (bx > W * 0.5 ? Math.PI : 0)) * 0.42;
    ctx.save(); ctx.translate(bx, 90); ctx.rotate(sweep);
    const cg = ctx.createLinearGradient(0, 0, 0, H);
    cg.addColorStop(0, "rgba(255, 56, 78, 0.42)"); cg.addColorStop(1, "rgba(255, 32, 54, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(24, 0); ctx.lineTo(260, H); ctx.lineTo(-260, H); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Heavy Vibrating Magnetic Coil Pylons in mid-background arcing wildly
  for (const px of [W * 0.30, W * 0.70]) {
    ctx.fillStyle = "#1c0a0f"; ctx.fillRect(px - 22, 90, 44, H - 120);
    ctx.strokeStyle = "rgba(255, 82, 98, 0.45)"; ctx.lineWidth = 3; ctx.strokeRect(px - 22, 90, 44, H - 120);
  }

  drawQuantumRings3D(ctx, W * 0.5, H * 0.42, t, 228, 0.65 + u * 0.35, 1.0);

  // Flanking Multi-Channel Crimson Seismograph & Analog Redlining Pressure Dials!
  for (const side of [-1, 1]) {
    const px = side < 0 ? 78 : W - 442;
    ctx.fillStyle = "rgba(36, 5, 11, 0.88)";
    ctx.strokeStyle = "#ff425c"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(px, 200, 364, 300, 12); ctx.fill(); ctx.stroke();
    // Subtle oscilloscope calibration grid
    ctx.strokeStyle = "rgba(255, 92, 112, 0.16)"; ctx.lineWidth = 1.2;
    for (let gy = 250; gy < 490; gy += 50) { ctx.beginPath(); ctx.moveTo(px + 12, gy); ctx.lineTo(px + 352, gy); ctx.stroke(); }
    for (let gx = 60; gx < 350; gx += 60) { ctx.beginPath(); ctx.moveTo(px + gx, 212); ctx.lineTo(px + gx, 488); ctx.stroke(); }
    // Violent Red + Emerald Foreign Harmonic Interference Trace!
    ctx.strokeStyle = "#ff5268"; ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let x = 0; x <= 324; x += 6) {
      const y = 350 + (hash(Math.floor(t * 30) * 13 + x + side * 99) - 0.5) * 215;
      if (x === 0) ctx.moveTo(px + 20 + x, y); else ctx.lineTo(px + 20 + x, y);
    }
    ctx.stroke();
    ctx.strokeStyle = "#52ffae"; ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let x = 0; x <= 324; x += 8) {
      const y = 350 + Math.sin(x * 0.16 - t * 24) * 65;
      if (x === 0) ctx.moveTo(px + 20 + x, y); else ctx.lineTo(px + 20 + x, y);
    }
    ctx.stroke();

    // Redlining Analog Pressure Gauge with Red Danger Zone Arc & Vibrating Needle
    const gx = px + 182, gy = 590;
    ctx.fillStyle = "#1f080d"; ctx.beginPath(); ctx.arc(gx, gy, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ff5266"; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = "#ff263d"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(gx, gy, 48, -0.35, 0.75); ctx.stroke();
    const na = 1.05 + Math.sin(t * 44) * 0.15;
    ctx.strokeStyle = "#ffe088"; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.sin(na) * 46, gy - Math.cos(na) * 46); ctx.stroke();
    ctx.fillStyle = "#ffcf70"; ctx.beginPath(); ctx.arc(gx, gy, 6, 0, Math.PI * 2); ctx.fill();
  }

  // Hissing Emergency Steam Plumes erupting from lower floor grates
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let s = 0; s < 6; s++) {
    const sx0 = 180 + s * 310, sy0 = H - ((t * 210 + s * 90) % 240);
    const sg = ctx.createRadialGradient(sx0, sy0, 8, sx0, sy0, 120);
    sg.addColorStop(0, "rgba(255, 195, 195, 0.16)"); sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx0, sy0, 120, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  drawUnmaskedVictor(ctx, W * 0.5, H * 0.64, t, victorMouth, {
    scale: 1.22, facing: 0, mood: "panic", armMode: "idle",
    rimColor: "rgba(255, 86, 102, 0.90)"
  });
  ctx.restore();
}

// ============================================================================
// BEAT 13 (57.98 -> 60.82s): "Something foreign just breached our atmosphere!"
// Bolted Forged-Iron Gothic Observatory Skylight, Churning Storm Clouds & Cracking Glass!
// ============================================================================
function renderBeat13AtmosphereBreach(ctx, u, t) {
  const shake = 14 + u * 12;
  const sx = (hash(Math.floor(t * 60) * 3.7) - 0.5) * shake;
  const sy = (hash(Math.floor(t * 60) * 8.1) - 0.5) * shake;
  ctx.save();
  ctx.translate(sx, sy);

  const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, W * 0.68);
  bg.addColorStop(0, "#122e47"); bg.addColorStop(0.65, "#081421"); bg.addColorStop(1, "#03070c");
  ctx.fillStyle = bg; ctx.fillRect(-40, -40, W + 80, H + 80);
  drawCosmicStars(ctx, -100, t, "#cbeeff", 240, 14);

  // Churning Night Storm Clouds swirling violently outside the dome glass
  for (let c = 0; c < 10; c++) {
    const a = (c / 10) * Math.PI * 2 + t * 0.35;
    const cx0 = W * 0.5 + Math.cos(a) * 480, cy0 = H * 0.5 + Math.sin(a) * 320;
    const cg = ctx.createRadialGradient(cx0, cy0, 20, cx0, cy0, 260);
    cg.addColorStop(0, "rgba(38, 92, 118, 0.34)"); cg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cx0, cy0, 260, 0, Math.PI * 2); ctx.fill();
  }

  // Heavy Bolted Forged-Iron Circular Observatory Skylight Dome + Brass Meridian Rings!
  ctx.strokeStyle = "#223b50"; ctx.lineWidth = 16;
  for (const rr of [210, 420, 650]) { ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, rr, 0, Math.PI * 2); ctx.stroke(); }
  ctx.strokeStyle = "rgba(218, 174, 88, 0.32)"; ctx.lineWidth = 3;
  for (const rr of [210, 420, 650]) { ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, rr, 0, Math.PI * 2); ctx.stroke(); }
  for (let s = 0; s < 12; s++) {
    const a = (s / 12) * Math.PI * 2;
    ctx.strokeStyle = "#1c3244"; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.5); ctx.lineTo(W * 0.5 + Math.cos(a) * 980, H * 0.5 + Math.sin(a) * 980); ctx.stroke();
    // Bolted iron gusset rivets where ribs intersect rings
    ctx.fillStyle = "#5d84a0";
    for (const rr of [210, 420, 650]) {
      ctx.beginPath(); ctx.arc(W * 0.5 + Math.cos(a) * rr, H * 0.5 + Math.sin(a) * rr, 5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // LOKI'S GOLDEN-EMERALD TEMPORAL SKY-WOUND TEARING OPEN THE ATMOSPHERE & SHATTERING GLASS!
  const open = easeOutExpo(invLerp(0.02, 0.72, u));
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const rg = ctx.createRadialGradient(W * 0.5, H * 0.5, 10, W * 0.5, H * 0.5, 740 * open);
  rg.addColorStop(0, "rgba(255, 255, 240, 1)");
  rg.addColorStop(0.28, "rgba(255, 212, 82, 0.82)");
  rg.addColorStop(0.60, "rgba(44, 255, 160, 0.42)");
  rg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 740 * open, 0, Math.PI * 2); ctx.fill();

  drawBolt(ctx, W * 0.5 - 500 * open, H * 0.5 + 150 * open, W * 0.5 + 500 * open, H * 0.5 - 150 * open, 52, 16, Math.floor(t * 26), "#fff8dd", 13, 36);
  drawBolt(ctx, W * 0.5 - 450 * open, H * 0.5 + 125 * open, W * 0.5 + 450 * open, H * 0.5 - 125 * open, 40, 14, Math.floor(t * 26) + 7, "#3dffad", 5.5, 22);
  if (u > 0.30) {
    const cr = smoothstep(invLerp(0.30, 0.95, u));
    for (let c = 0; c < 14; c++) {
      const a = (c / 14) * Math.PI * 2 + 0.25;
      drawBolt(ctx, W * 0.5, H * 0.5, W * 0.5 + Math.cos(a) * 680 * cr, H * 0.5 + Math.sin(a) * 680 * cr, 18, 6, c * 17, "rgba(220, 248, 255, 0.85)", 2.3, 8);
    }
  }
  const swR = lerp(50, 960, easeInCubic(u));
  ctx.strokeStyle = `rgba(255, 230, 130, ${1 - u * 0.35})`; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, swR, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// BEAT 14 (60.82 -> 64.90s): "Override the magnetic locks! Shut down the containment rings, now!"
// Master Emergency Breaker Console with Glowing Red Levers & Blowing Molten Fuses!
// ============================================================================
function renderBeat14OverrideBreakers(ctx, u, t, victorMouth) {
  const shake = 15 + u * 10;
  const sx = (hash(Math.floor(t * 60) * 6.7) - 0.5) * shake;
  const sy = (hash(Math.floor(t * 60) * 11.3) - 0.5) * shake;
  ctx.save();
  ctx.translate(sx, sy);
  const zoom = lerp(1.06, 1.22, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.48); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.48);

  const alarm = 0.5 + 0.5 * Math.sin(t * 16);
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.40, 40, W * 0.5, H * 0.5, W * 0.72);
  bg.addColorStop(0, `rgb(${120 + Math.round(alarm * 64)}, 34, 30)`);
  bg.addColorStop(0.5, "#1b0c10"); bg.addColorStop(1, "#070305");
  ctx.fillStyle = bg; ctx.fillRect(-40, -40, W + 80, H + 80);

  drawQuantumRings3D(ctx, W * 0.5, H * 0.36, t, 295, 1.0, 0.90);
  drawUnmaskedVictor(ctx, W * 0.5, H * 0.56, t, victorMouth, {
    scale: 1.44, facing: 0, mood: "panic", armMode: "slam",
    rimColor: "rgba(96, 255, 185, 0.88)"
  });

  // Detailed Master Steel & Brass Emergency Breaker Desk with Glowing Red Override Switches!
  const deskG = ctx.createLinearGradient(0, H * 0.77, 0, H);
  deskG.addColorStop(0, "#4f241c"); deskG.addColorStop(1, "#140807");
  ctx.fillStyle = deskG;
  ctx.beginPath(); ctx.moveTo(150, H + 20); ctx.lineTo(300, H * 0.77); ctx.lineTo(W - 300, H * 0.77); ctx.lineTo(W - 150, H + 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#ff4e66"; ctx.lineWidth = 4.5; ctx.stroke();

  // Illuminated Emergency Breaker Switches & Analog Overload Meters along console
  for (let i = 0; i < 10; i++) {
    const bx = 370 + i * 124;
    ctx.fillStyle = "#1c090a"; ctx.fillRect(bx - 22, H * 0.80, 44, 52);
    ctx.fillStyle = i % 2 ? "#ff384e" : "#ffb038";
    ctx.fillRect(bx - 14, H * 0.81 + (i % 3) * 8, 28, 16);
  }

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const sp of OVERHEAD_SPARKS) {
    const f = (t * 0.95 + sp.phase) % 1;
    const x = sp.x0 + sp.vx * f, y = sp.y0 + sp.vy * f + 420 * f * f;
    ctx.strokeStyle = sp.isGreen ? "#64ffba" : "#ffd266";
    ctx.lineWidth = 2.6; ctx.globalAlpha = (1 - f) * 0.92;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - sp.vx * 0.03, y - (sp.vy + 840 * f) * 0.03); ctx.stroke();
  }
  if (Math.sin(t * 21) > 0.68) {
    drawFeatheredFlare(ctx, W * 0.5 + (hash(Math.floor(t * 30)) - 0.5) * 440, H * 0.79, 138, "rgba(255,255,240,0.95)", "rgba(255,140,56,0.78)", 0.92);
  }
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// BEAT 15 (64.90 -> 71.10s): "Valeria! Malachi! Run! Get away from the glass!"
// Ripping Steel Frame Mullions, 175 Faceted Slow-Mo Crystal Shards & Plasma Shockwave!
// ============================================================================
function renderBeat15GlassAndPlasma(ctx, u, t, victorMouth) {
  const blastU = smoothstep(invLerp(0.66, 0.98, u));
  const shake = blastU > 0.01 ? blastU * 48 : 5;
  const sx = (hash(Math.floor(t * 60) * 5.1) - 0.5) * shake;
  const sy = (hash(Math.floor(t * 60) * 10.7) - 0.5) * shake;
  ctx.save();
  ctx.translate(sx, sy);

  const bg = ctx.createRadialGradient(W * 0.74, H * 0.48, 30, W * 0.5, H * 0.5, W * 0.85);
  bg.addColorStop(0, blastU > 0.1 ? "#d8ffef" : "#24ff9e");
  bg.addColorStop(0.35, "#0d3d2e"); bg.addColorStop(1, "#04080a");
  ctx.fillStyle = bg; ctx.fillRect(-40, -40, W + 80, H + 80);

  // Buckling Steel Observation Window Frame & Shattering Crossbar Mullions Ripping Apart in Mid-Air!
  ctx.strokeStyle = "#19303b"; ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(W * 0.64, 80); ctx.quadraticCurveTo(W * 0.64 - u * 98, H * 0.48, W * 0.64, H - 80);
  ctx.stroke();
  ctx.strokeStyle = "#2b4d5e"; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(W * 0.64 - u * 64, H * 0.32); ctx.lineTo(W * 0.96, H * 0.28 - u * 35);
  ctx.moveTo(W * 0.64 - u * 72, H * 0.64); ctx.lineTo(W * 0.96, H * 0.68 + u * 40);
  ctx.stroke();

  if (blastU < 0.78) {
    ctx.save();
    ctx.globalAlpha = 1 - smoothstep(invLerp(0.35, 0.78, blastU));
    drawValeriaAndMalachi(ctx, W * 0.79, H * 0.60, t, { scale: 1.08, panic: true });
    ctx.restore();
  }

  const lungeX = lerp(W * 0.30, W * 0.42, easeOutCubic(u));
  drawUnmaskedVictor(ctx, lungeX, H * 0.55, t, victorMouth, {
    scale: lerp(1.26, 1.44, u), facing: 1, mood: "scream", armMode: "reach",
    scarAlpha: smoothstep(invLerp(0.68, 0.90, u)),
    rimColor: "rgba(180, 255, 224, 0.96)"
  });

  // 175 Translucent Refracting Faceted 3D Crystal Shards framing Victor's face cleanly!
  const slowU = easeOutCubic(u) * 0.72;
  ctx.save();
  for (const sh of GLASS_SHARDS) {
    const px = sh.x0 + sh.vx * slowU, py = sh.y0 + sh.vy * slowU;
    if (px < -80 || px > W + 80 || py < -80 || py > H + 80) continue;
    const distFace = Math.hypot(px - lungeX, py - (H * 0.55 - 20));
    const faceFade = clamp((distFace - 78) / 85, 0.14, 1);
    ctx.save();
    ctx.globalAlpha = 0.60 * faceFade;
    ctx.translate(px, py); ctx.rotate(sh.rot0 + sh.vrot * slowU);
    ctx.fillStyle = sh.tint;
    ctx.beginPath(); ctx.moveTo(-sh.sz, -sh.sz * 0.30); ctx.lineTo(sh.sz * 0.85, -sh.sz * 0.10); ctx.lineTo(sh.sz * 0.15, sh.sz * 0.58); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.94)"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
  }
  ctx.globalCompositeOperation = "screen";
  for (let r = 0; r < 6; r++) {
    const ry = H * (0.14 + r * 0.14);
    const rg = ctx.createLinearGradient(W, ry, W * 0.15, ry + (r - 2.5) * 90);
    rg.addColorStop(0, "rgba(180, 255, 224, 0.30)"); rg.addColorStop(1, "rgba(32, 255, 148, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.moveTo(W, ry - 26); ctx.lineTo(W, ry + 26); ctx.lineTo(W * 0.12, ry + (r - 2.5) * 110 + 55); ctx.lineTo(W * 0.12, ry + (r - 2.5) * 110 - 55); ctx.closePath(); ctx.fill();
  }
  // Expanding Mach-Cone Plasma Shockwave Rings sweeping left across the frame
  if (blastU > 0.01) {
    const waveX = lerp(W * 0.95, -W * 0.25, easeInCubic(blastU));
    ctx.strokeStyle = `rgba(215, 255, 240, ${0.85 * (1 - blastU * 0.5)})`; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(waveX + 260, H * 0.5, 180, H * 0.65, 0, 0, Math.PI * 2); ctx.stroke();
    const wg = ctx.createRadialGradient(waveX + 420, H * 0.5, 40, waveX + 420, H * 0.5, 1380);
    wg.addColorStop(0, "rgba(255, 255, 255, 1)"); wg.addColorStop(0.32, "rgba(165, 255, 218, 0.95)");
    wg.addColorStop(0.68, "rgba(38, 255, 148, 0.65)"); wg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = wg; ctx.fillRect(-40, -40, W + 80, H + 80);
    drawBolt(ctx, W * 0.85, H * 0.45, lungeX + 20, H * 0.46, 55, 14, Math.floor(t * 30), "#ffffff", 9, 32);
    drawBolt(ctx, W * 0.85, H * 0.52, lungeX + 24, H * 0.50, 40, 12, Math.floor(t * 30) + 11, "#ff6848", 4.5, 18);
  }
  ctx.restore();

  const whiteout = smoothstep(invLerp(0.84, 0.99, u));
  if (whiteout > 0.01) { ctx.fillStyle = `rgba(246, 255, 250, ${whiteout})`; ctx.fillRect(-40, -40, W + 80, H + 80); }
  ctx.restore();
}

// ============================================================================
// BEAT 16 (71.10 -> 78.65s): "In a single heartbeat, everything Victor loved turned to ash."
// IMAX CINEMA RUINS: Broken Gothic Observatory Masonry Pillars, Jagged Fractured Floor
// Slabs, Melted Quantum Containment Ring, Smoldering Blueprint Pages, Moonlight & White Ash!
// ============================================================================
function renderBeat16SilenceAndAsh(ctx, u, t, shotStart) {
  ctx.save();
  const zoom = lerp(1.20, 1.0, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.55); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.55);

  // Cold Moonlit Carpathian Night Sky Revealed Through Blown-Out Observatory Dome
  const skyG = ctx.createLinearGradient(0, 0, 0, H);
  skyG.addColorStop(0, "#050d17"); skyG.addColorStop(0.32, "#101e2b");
  skyG.addColorStop(0.54, "#1c2731"); skyG.addColorStop(1, "#06090c");
  ctx.fillStyle = skyG; ctx.fillRect(-50, -50, W + 100, H + 100);
  drawCosmicStars(ctx, -180, t * 0.25, "#cbe6ff", 125, 29);

  // Distant Moonlit Carpathian Mountain Peaks Visible Beyond the Shattered Wall
  ctx.fillStyle = "#0b141d";
  ctx.beginPath();
  ctx.moveTo(-50, 420); ctx.lineTo(140, 295); ctx.lineTo(350, 355); ctx.lineTo(610, 260);
  ctx.lineTo(940, 340); ctx.lineTo(1260, 250); ctx.lineTo(1540, 325); ctx.lineTo(1780, 265);
  ctx.lineTo(W + 50, 340); ctx.lineTo(W + 50, 480); ctx.lineTo(-50, 480); ctx.closePath(); ctx.fill();

  // Shattered Gothic Stone Observatory Perimeter Wall & Jagged Broken Masonry Buttresses!
  const drawRuinedPier = (px, w, topH) => {
    const pG = ctx.createLinearGradient(px, topH, px + w, 470);
    pG.addColorStop(0, "#1d2934"); pG.addColorStop(0.5, "#111921"); pG.addColorStop(1, "#090e13");
    ctx.fillStyle = pG;
    ctx.beginPath();
    ctx.moveTo(px, 470); ctx.lineTo(px, topH + 35); ctx.lineTo(px + w * 0.25, topH);
    ctx.lineTo(px + w * 0.58, topH + 22); ctx.lineTo(px + w * 0.85, topH + 6);
    ctx.lineTo(px + w, topH + 45); ctx.lineTo(px + w, 470); ctx.closePath(); ctx.fill();
    // Carved stone ashlar courses & moonlight rim
    ctx.strokeStyle = "rgba(155, 200, 232, 0.16)"; ctx.lineWidth = 1.6;
    for (let sy = topH + 55; sy < 450; sy += 34) {
      ctx.beginPath(); ctx.moveTo(px + 4, sy); ctx.lineTo(px + w - 4, sy); ctx.stroke();
    }
  };
  drawRuinedPier(-20, 195, 110);
  drawRuinedPier(285, 145, 205);
  drawRuinedPier(W - 430, 145, 195);
  drawRuinedPier(W - 175, 195, 105);

  // Blown-Out Bent Steel Observatory Dome Ribs Silhouetted Against the Stars!
  ctx.strokeStyle = "#091017"; ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(85, 155); ctx.quadraticCurveTo(260, 115, 455, 175);
  ctx.moveTo(W - 85, 155); ctx.quadraticCurveTo(W - 260, 115, W - 455, 175);
  ctx.stroke();
  ctx.strokeStyle = "rgba(165, 210, 240, 0.18)"; ctx.lineWidth = 2; ctx.stroke();

  // Deep Perspective Ash-Blanketed Observatory Floor & Blast Crater Basin (y = 395 -> H)
  const floorG = ctx.createRadialGradient(W * 0.5, H * 0.60, 60, W * 0.5, H * 0.64, W * 0.72);
  floorG.addColorStop(0, "#2c3740"); floorG.addColorStop(0.42, "#172028"); floorG.addColorStop(1, "#05080b");
  ctx.fillStyle = floorG; ctx.fillRect(-50, 395, W + 100, H - 340);

  // Soft Drifted White Ash Dunes Across the Shattered Floor
  for (let d = 0; d < 7; d++) {
    const dx = 180 + d * 265, dy = 490 + (d % 3) * 140;
    const ag = ctx.createRadialGradient(dx, dy, 10, dx, dy, 220);
    ag.addColorStop(0, "rgba(198, 216, 228, 0.10)"); ag.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ag; ctx.beginPath(); ctx.ellipse(dx, dy, 220, 75, 0, 0, Math.PI * 2); ctx.fill();
  }

  // ORGANIC JAGGED FRACTURED FLOOR CRACKS & COOLING MOLTEN PLASMA FISSURES (Clipped Strictly to Floor Plane!)
  ctx.save();
  ctx.beginPath(); ctx.rect(-50, 395, W + 100, H - 340); ctx.clip();
  for (let f = 0; f < 14; f++) {
    const a = (f / 14) * Math.PI * 2 + 0.18;
    const pts = [];
    for (let s = 0; s <= 5; s++) {
      const dist = 125 + s * 145 + hash(f * 13 + s * 7) * 38;
      const jitter = (hash(f * 29 + s * 11) - 0.5) * 0.16;
      pts.push([W * 0.5 + Math.cos(a + jitter) * dist * 1.15, H * 0.62 + Math.sin(a + jitter) * dist * 0.44]);
    }
    ctx.strokeStyle = "rgba(3, 6, 9, 0.88)"; ctx.lineWidth = 4.2; ctx.lineJoin = "bevel";
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let s = 1; s < pts.length; s++) ctx.lineTo(pts[s][0], pts[s][1]);
    ctx.stroke();
    if (f % 3 === 0) {
      const pulse = 0.42 + 0.36 * Math.sin(t * 2.4 + f);
      ctx.strokeStyle = f % 6 === 0 ? `rgba(74, 255, 172, ${pulse * 0.42})` : `rgba(255, 112, 42, ${pulse * 0.52})`;
      ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.lineTo(pts[2][0], pts[2][1]); ctx.stroke();
    }
  }
  ctx.restore();

  // MASSIVE SNAPPED, HALF-MELTED QUANTUM CONTAINMENT RING WRECKAGE & COOLING GLOWING CORE TIPS!
  ctx.save();
  ctx.strokeStyle = "#16222c"; ctx.lineWidth = 26; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(W * 0.28, H * 0.59, 255, 0.38, 2.28); ctx.stroke();
  ctx.strokeStyle = "#314656"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(W * 0.28, H * 0.59, 255, 0.42, 2.24); ctx.stroke();
  const eGlow = 0.65 + 0.35 * Math.sin(t * 3.1);
  ctx.fillStyle = `rgba(255, 136, 56, ${eGlow})`;
  ctx.shadowColor = "#ff5c24"; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.arc(W * 0.28 + Math.cos(0.38) * 255, H * 0.59 + Math.sin(0.38) * 255, 9, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  // Right Foreground: Twisted Fallen Observation Balcony Rail & Shattered Steel Mullions
  ctx.strokeStyle = "#1b2934"; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(W * 0.72, H * 0.50); ctx.lineTo(W * 0.90, H * 0.59); ctx.lineTo(W * 0.84, H * 0.80); ctx.stroke();
  ctx.strokeStyle = "#354d5f"; ctx.lineWidth = 3.5; ctx.stroke();

  // Left Midground: Wrecked Quantum Control Console Frame + Dying Electric Sparks + Scorched Blueprint Pages!
  ctx.fillStyle = "#0e171f";
  ctx.beginPath(); ctx.moveTo(115, 680); ctx.lineTo(295, 645); ctx.lineTo(345, 755); ctx.lineTo(135, 785); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2b4252"; ctx.lineWidth = 3; ctx.stroke();
  if (Math.sin(t * 17.3) > 0.82) {
    drawBolt(ctx, 240, 685, 285, 632, 18, 5, Math.floor(t * 25), "#88e6ff", 2.4, 14);
  }
  // Scattered Singed Parchment Blueprints & Smoldering Timbers Lying in the Ash!
  for (const [bx, by, rot] of [[420, 745, -0.32], [585, 810, 0.25], [1345, 755, 0.44], [1485, 695, -0.18]]) {
    ctx.save(); ctx.translate(bx, by); ctx.rotate(rot);
    ctx.fillStyle = "rgba(182, 174, 156, 0.44)";
    ctx.fillRect(-26, -16, 52, 32);
    ctx.strokeStyle = "rgba(38, 28, 22, 0.65)"; ctx.lineWidth = 2; ctx.strokeRect(-26, -16, 52, 32);
    ctx.restore();
  }
  ctx.restore();

  // Sculpted Angular Broken Marble Slabs with Moonlight Top Bevels & Glowing Embers!
  for (let k = 0; k < 34; k++) {
    const a = (k / 34) * Math.PI * 2 + hash(k * 3.1) * 0.22;
    const dist = 260 + hash(k * 7.7) * 580;
    const rx = W * 0.5 + Math.cos(a) * dist * 1.18, ry = H * 0.62 + Math.sin(a) * dist * 0.48;
    if (ry < 425) continue;
    const sz = 16 + hash(k * 4.3) * 32;
    ctx.fillStyle = "#080d12";
    ctx.beginPath(); ctx.moveTo(rx - sz, ry + 6); ctx.lineTo(rx - sz * 0.1, ry - sz * 0.52); ctx.lineTo(rx + sz * 0.9, ry - sz * 0.08); ctx.lineTo(rx + sz * 0.55, ry + sz * 0.52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#202e3a";
    ctx.beginPath(); ctx.moveTo(rx - sz * 0.85, ry); ctx.lineTo(rx - sz * 0.1, ry - sz * 0.52); ctx.lineTo(rx + sz * 0.8, ry - sz * 0.10); ctx.closePath(); ctx.fill();
    if (k % 4 === 0) {
      const glow = 0.45 + 0.45 * Math.sin(t * 2.8 + k);
      ctx.fillStyle = k % 8 === 0 ? `rgba(82, 255, 178, ${glow * 0.65})` : `rgba(255, 128, 52, ${glow * 0.74})`;
      ctx.beginPath(); ctx.arc(rx, ry - 4, 4.0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Soft Volumetric Cold Moonlight Beam Pouring Through the Shattered Dome + Rising Smoke Plumes!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const moonShaft = ctx.createLinearGradient(W * 0.5, 50, W * 0.5, H * 0.92);
  moonShaft.addColorStop(0, "rgba(188, 224, 252, 0.20)");
  moonShaft.addColorStop(0.65, "rgba(155, 204, 238, 0.09)");
  moonShaft.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = moonShaft;
  ctx.beginPath(); ctx.moveTo(W * 0.34, 50); ctx.lineTo(W * 0.66, 50); ctx.lineTo(W * 0.78, H * 0.92); ctx.lineTo(W * 0.22, H * 0.92); ctx.closePath(); ctx.fill();

  for (let s = 0; s < 10; s++) {
    const sx = W * (0.12 + s * 0.09) + Math.sin(t * 0.55 + s * 1.4) * 42;
    const sy = H * 0.76 - ((t * 32 + s * 88) % 500);
    const sg = ctx.createRadialGradient(sx, sy, 14, sx, sy, 185);
    sg.addColorStop(0, "rgba(188, 208, 222, 0.11)"); sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 185, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // HEROIC HEARTBREAKING KNEELING VICTOR IN THE MOONLIGHT SHAFT CLUTCHING VALERIA'S PENDANT!
  drawKneelingVictorAsh(ctx, W * 0.5, H * 0.59, t, 1.24);

  // Multi-Depth Snowfall-Like Drifting White Ash Flakes
  for (let i = 0; i < ASH_FLAKES.length; i++) {
    const af = ASH_FLAKES[i];
    const isFore = i % 9 === 0;
    const spd = isFore ? 1.55 : 1.0;
    const x = ((af.x + t * af.vx * spd + Math.sin(t * 1.4 + af.phase) * 32) % (W + 60)) - 30;
    const y = ((af.y + t * af.vy * spd) % (H + 60)) - 30;
    ctx.fillStyle = isFore ? "rgba(235, 244, 250, 0.34)" : "rgba(232, 242, 248, 0.72)";
    ctx.beginPath(); ctx.ellipse(x, y, af.r * (isFore ? 2.4 : 1), af.r * (isFore ? 1.5 : 0.62), t + af.phase, 0, Math.PI * 2); ctx.fill();
  }

  // Subtle Crimson Heartbeat Pulse Vignette synced to visceral "lub-dub" audio!
  const hbPhase = ((t - (shotStart + 0.35)) % 1.35 + 1.35) % 1.35;
  const hbPulse = Math.exp(-hbPhase * 10) * 0.16 + Math.exp(-Math.pow(hbPhase - 0.22, 2) * 180) * 0.10;
  if (hbPulse > 0.01) {
    const hg = ctx.createRadialGradient(W * 0.5, H * 0.55, H * 0.22, W * 0.5, H * 0.55, W * 0.65);
    hg.addColorStop(0, "rgba(0,0,0,0)"); hg.addColorStop(1, `rgba(180, 34, 48, ${hbPulse})`);
    ctx.fillStyle = hg; ctx.fillRect(-50, -50, W + 100, H + 100);
  }

  const fromWhite = 1 - smoothstep(invLerp(0, 0.18, u));
  if (fromWhite > 0.01) { ctx.fillStyle = `rgba(242, 250, 246, ${fromWhite})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  ctx.restore();
}

// ============================================================================
// HELPER: TAILORED SEATED UN DIPLOMAT (Chair Back, Tailored Suit, Lapels, Tie, Hair & Subtle Face!)
// ============================================================================
function drawSeatedDiplomat(ctx, x, y, scale, dread, seedIdx) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const suitPalette = ["#233245", "#322938", "#1d3832", "#3b2929", "#253440"];
  const hairPalette = ["#241812", "#4a382c", "#8c8985", "#181412", "#5c3d28"];
  const skinPalette = ["#dbb296", "#c69473", "#e2bda4", "#9e6d50", "#d4a88b"];
  const skinBase = skinPalette[seedIdx % skinPalette.length];
  const skinCol = dread > 0.35
    ? `rgb(${Math.round(lerp(185, 18, dread))},${Math.round(lerp(148, 32, dread))},${Math.round(lerp(128, 28, dread))})`
    : skinBase;
  const suitCol = dread > 0.35
    ? `rgb(${Math.round(lerp(42, 9, dread))},${Math.round(lerp(52, 18, dread))},${Math.round(lerp(66, 15, dread))})`
    : suitPalette[seedIdx % suitPalette.length];

  // Upholstered Dark Mahogany & Leather Assembly Chair Backrest Behind Delegate
  ctx.fillStyle = dread > 0.4 ? "#07120e" : "#2f1e12";
  ctx.beginPath(); ctx.roundRect(-48, -12, 96, 95, 14); ctx.fill();
  ctx.strokeStyle = `rgba(210, 168, 86, ${0.42 - dread * 0.22})`; ctx.lineWidth = 2; ctx.stroke();

  // Tailored Broad Suit Shoulders & Jacket with Lapels, Crisp Shirt & Tie
  ctx.fillStyle = suitCol;
  ctx.beginPath();
  ctx.moveTo(-42, 86); ctx.bezierCurveTo(-44, 34, -36, 14, -14, 6);
  ctx.lineTo(14, 6); ctx.bezierCurveTo(36, 14, 44, 34, 42, 86);
  ctx.closePath(); ctx.fill();
  // Crisp dress shirt V & tie
  ctx.fillStyle = dread > 0.45 ? "rgba(175, 200, 195, 0.22)" : "#f0ede4";
  ctx.beginPath(); ctx.moveTo(-11, 8); ctx.lineTo(11, 8); ctx.lineTo(0, 38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = dread > 0.45 ? "#0b241a" : (seedIdx % 2 ? "#7a242c" : "#1d4b6e");
  ctx.beginPath(); ctx.moveTo(-3.2, 10); ctx.lineTo(3.2, 10); ctx.lineTo(4.2, 34); ctx.lineTo(0, 41); ctx.lineTo(-4.2, 34); ctx.closePath(); ctx.fill();

  // Neck, Sculpted Head, Hair & Refined Facial Features (Eyes, Brows & Solemn Mouth)
  ctx.fillStyle = skinCol;
  ctx.fillRect(-6.5, -4, 13, 14);
  ctx.beginPath(); ctx.ellipse(0, -20, 16.5, 20.5, 0, 0, Math.PI * 2); ctx.fill();
  // Subtle facial features (softly shadowed as dread rises)
  const fAlpha = clamp(0.68 - dread * 0.52, 0.14, 0.68);
  ctx.fillStyle = `rgba(38, 28, 24, ${fAlpha})`;
  ctx.beginPath(); ctx.arc(-6, -21, 1.8, 0, Math.PI * 2); ctx.arc(6, -21, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(62, 44, 36, ${fAlpha * 0.85})`; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-9, -25.5); ctx.lineTo(-3, -25.5);
  ctx.moveTo(3, -25.5); ctx.lineTo(9, -25.5);
  ctx.moveTo(-4.5, -11); ctx.lineTo(4.5, -11);
  ctx.stroke();

  // Hair Silhouette
  ctx.fillStyle = dread > 0.45 ? "#060e0b" : hairPalette[seedIdx % hairPalette.length];
  ctx.beginPath(); ctx.arc(0, -25, 17.5, Math.PI * 0.96, Math.PI * 2.04); ctx.fill();
  if (seedIdx % 3 === 1) {
    ctx.beginPath(); ctx.ellipse(-14.5, -14, 5.5, 13, 0.1, 0, Math.PI * 2); ctx.ellipse(14.5, -14, 5.5, 13, -0.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ============================================================================
// BEAT 17 (78.65 -> 82.00s): ULTRA-DETAILED GRAND UN / FUTURE FOUNDATION SUMMIT HALL!
// Sunlit Earth-828 Skyline through Arched Cathedral Windows, Fluted Marble Columns with
// Ionic Capitals, Draped Silk Flags, Tiered Mahogany Diplomat Amphitheater & Sue at Podium!
// ============================================================================
function renderBeat17SueAtUN(ctx, u, t, sueMouth) {
  ctx.save();
  const zoom = lerp(1.0, 1.09, smoothstep(u));
  ctx.translate(W * 0.48, H * 0.48); ctx.scale(zoom, zoom); ctx.translate(-W * 0.48, -H * 0.48);

  // Grand Warm Sunlit Neoclassical Cream-Marble Wall & Coffered Architectural Cornice
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#eef2f5"); bg.addColorStop(0.45, "#d8dfe6"); bg.addColorStop(1, "#8e9ba8");
  ctx.fillStyle = bg; ctx.fillRect(-50, -50, W + 100, H + 100);
  ctx.fillStyle = "#c1cbd4"; ctx.fillRect(-50, 75, W + 100, 38);
  ctx.fillStyle = "#d9ad54"; ctx.fillRect(-50, 108, W + 100, 5);
  ctx.fillStyle = "rgba(95, 110, 126, 0.25)"; ctx.fillRect(-50, 113, W + 100, 10);

  // Five Monumental Arched Cathedral Windows Revealing Sunlit Retro-Futuristic New York Skyline!
  const flagPalette = [
    ["#1e4e7a", "#e8c266"], ["#7d262b", "#f0e6d2"], ["#1e5c42", "#e8c266"],
    ["#2c3f6e", "#d64848"], ["#785922", "#f5ebd4"]
  ];
  for (let i = 0; i < 5; i++) {
    const wx = 110 + i * 380;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(wx, 124, 210, 420, [105, 105, 0, 0]); ctx.clip();
    const skyG = ctx.createLinearGradient(wx, 124, wx, 544);
    skyG.addColorStop(0, "#dceeff"); skyG.addColorStop(0.55, "#fff7df"); skyG.addColorStop(1, "#ffe5b8");
    ctx.fillStyle = skyG; ctx.fillRect(wx, 124, 210, 420);
    ctx.fillStyle = "rgba(155, 178, 198, 0.42)";
    ctx.fillRect(wx + 24, 350, 36, 200); ctx.fillRect(wx + 74, 305, 42, 245);
    ctx.beginPath(); ctx.moveTo(wx + 95, 270); ctx.lineTo(wx + 110, 305); ctx.lineTo(wx + 80, 305); ctx.closePath(); ctx.fill();
    ctx.fillRect(wx + 132, 338, 46, 212);
    ctx.strokeStyle = "rgba(168, 148, 114, 0.55)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(wx + 105, 124); ctx.lineTo(wx + 105, 544); ctx.moveTo(wx, 290); ctx.lineTo(wx + 210, 290); ctx.moveTo(wx, 415); ctx.lineTo(wx + 210, 415); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "#adb8c4"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(wx, 124, 210, 420, [105, 105, 0, 0]); ctx.stroke();

    // Towering 3D Shaded Fluted Marble Pilaster Column + Ornate Ionic Capital!
    const colX = wx - 62;
    const colG = ctx.createLinearGradient(colX, 0, colX + 54, 0);
    colG.addColorStop(0, "#9ba7b5"); colG.addColorStop(0.35, "#e6ecf2"); colG.addColorStop(0.7, "#c6d0da"); colG.addColorStop(1, "#8593a3");
    ctx.fillStyle = colG; ctx.fillRect(colX, 115, 54, 580);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.52)"; ctx.lineWidth = 1.6;
    for (let fl = 10; fl <= 44; fl += 8.5) { ctx.beginPath(); ctx.moveTo(colX + fl, 136); ctx.lineTo(colX + fl, 680); ctx.stroke(); }
    ctx.fillStyle = "#d9ad54"; ctx.fillRect(colX - 8, 114, 70, 14);
    ctx.fillStyle = "#eef3f7"; ctx.beginPath(); ctx.arc(colX - 4, 132, 9, 0, Math.PI * 2); ctx.arc(colX + 58, 132, 9, 0, Math.PI * 2); ctx.fill();

    // Draped Silk Ceremonial International Flag Banner with Gold Stripe!
    const fx = wx + 230, fy = 175;
    const [fMain, fAccent] = flagPalette[i % flagPalette.length];
    ctx.fillStyle = fMain;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 32, fy); ctx.lineTo(fx + 32, fy + 165); ctx.lineTo(fx + 16, fy + 185); ctx.lineTo(fx, fy + 165); ctx.closePath(); ctx.fill();
    ctx.fillStyle = fAccent; ctx.fillRect(fx + 12, fy, 8, 174);
    ctx.fillStyle = "#e0b356"; ctx.fillRect(fx - 4, fy - 4, 40, 5);
  }

  // Multi-Tiered Curved Mahogany & Brass UN Diplomat Amphitheater Gallery!
  const tierG = ctx.createLinearGradient(0, 520, 0, 820);
  tierG.addColorStop(0, "#5e3d24"); tierG.addColorStop(0.5, "#3e2615"); tierG.addColorStop(1, "#24150b");
  ctx.fillStyle = "#4d321e";
  ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.80, 1220, 240, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = "#d9ad54"; ctx.lineWidth = 4; ctx.stroke();

  // Tailored Seated Delegates in Row 2 (Chairs, Suits, Shirts, Ties & Subtle Faces!)
  for (let d = 0; d < 13; d++) {
    const dx = 115 + d * 142;
    if (Math.abs(dx - W * 0.48) < 235) continue;
    const dy = 562 + Math.pow((dx - W * 0.5) / 960, 2) * 58;
    drawSeatedDiplomat(ctx, dx, dy, 0.84, 0, d);
  }

  // Lower Main Curved Mahogany Delegate Bench Tier with Brass Desk Lamps, Leather Portfolios & Mics!
  ctx.fillStyle = tierG;
  ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.90, 1180, 235, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = "#e0b55c"; ctx.lineWidth = 5; ctx.stroke();
  for (let d = 0; d < 10; d++) {
    const dx = 160 + d * 176;
    if (Math.abs(dx - W * 0.48) < 250) continue;
    const dy = 665 + Math.pow((dx - W * 0.5) / 960, 2) * 50;
    // Open leather dossier portfolio + paper sheet
    ctx.fillStyle = "#26160c"; ctx.fillRect(dx - 52, dy + 16, 44, 20);
    ctx.fillStyle = "#f2ecde"; ctx.fillRect(dx - 48, dy + 18, 36, 15);
    // Gleaming brass desk nameplate + gooseneck microphone
    ctx.fillStyle = "#d8b058"; ctx.fillRect(dx + 2, dy + 18, 42, 13);
    ctx.strokeStyle = "#d9ad54"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(dx + 52, dy + 24); ctx.quadraticCurveTo(dx + 48, dy - 4, dx + 30, dy - 2); ctx.stroke();
  }

  // Sunlit Cathedral Window Light Shafts Streaming Diagonally Across the Assembly Hall!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let r = 0; r < 4; r++) {
    const sg = ctx.createLinearGradient(200 + r * 380, 120, 540 + r * 380, H);
    sg.addColorStop(0, "rgba(255, 250, 224, 0.26)"); sg.addColorStop(1, "rgba(255, 250, 224, 0)");
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.moveTo(130 + r * 380, 120); ctx.lineTo(290 + r * 380, 120); ctx.lineTo(660 + r * 380, H); ctx.lineTo(460 + r * 380, H); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // SUE STORM IN FOREGROUND AT THE FUTURE FOUNDATION PODIUM DESK!
  drawSueStorm(ctx, W * 0.48, H * 0.54, t, sueMouth, {
    scale: 1.48, facing: 1, mood: "sad", holdTablet: false,
    rimColor: "rgba(255, 250, 225, 0.88)"
  });

  // Polished Walnut & Brass Podium Console with Twin Gooseneck Mics!
  const podG = ctx.createLinearGradient(0, H * 0.77, 0, H);
  podG.addColorStop(0, "#5e3d24"); podG.addColorStop(0.35, "#3b2313"); podG.addColorStop(1, "#170c06");
  ctx.fillStyle = podG; ctx.fillRect(-40, H * 0.77, W + 80, H * 0.26);
  ctx.fillStyle = "#e0b358"; ctx.fillRect(-40, H * 0.77, W + 80, 6);
  ctx.strokeStyle = "#d9ad54"; ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.moveTo(W * 0.62, H * 0.78); ctx.quadraticCurveTo(W * 0.60, H * 0.67, W * 0.56, H * 0.66); ctx.stroke();
  ctx.fillStyle = "#2b2a28"; ctx.beginPath(); ctx.ellipse(W * 0.556, H * 0.66, 11, 6, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ============================================================================
// BEAT 18 (82.00 -> 91.01s): EMPTY LATVERIA CHAIR -> "WAR ON CREATION ITSELF"!
// Exact Same Grand UN Architecture Eclipsing into Obsidian-Emerald Dread: Earth-828
// Skyline Windows, Ornate Carved Mahogany & Diamond-Tufted Velvet Chair, Sculpted Brass
// Desk Plaque & Crystal Carafe, Embroidered Tapestry, Doom's Hooded Iron Mask & Yggdrasil!
// ============================================================================
function renderBeat18EmptyChairAndWarOnCreation(ctx, u, t) {
  const dread = smoothstep(invLerp(0.16, 0.86, u));
  ctx.save();
  const zoom = lerp(1.0, 1.24, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.52); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.52);

  // Grand Neoclassical Chamber Walls darkening smoothly from sunlit marble to obsidian-emerald eclipse!
  const rTop = Math.round(lerp(228, 8, dread)), gTop = Math.round(lerp(234, 26, dread)), bTop = Math.round(lerp(240, 20, dread));
  const rBot = Math.round(lerp(138, 3, dread)), gBot = Math.round(lerp(148, 10, dread)), bBot = Math.round(lerp(160, 8, dread));
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, `rgb(${rTop},${gTop},${bTop})`); bg.addColorStop(1, `rgb(${rBot},${gBot},${bBot})`);
  ctx.fillStyle = bg; ctx.fillRect(-50, -50, W + 100, H + 100);

  // Upper Marble Cornice Molding & Arched Cathedral Windows Showing Earth-828 Skyline Darkening into Emerald Storm!
  ctx.fillStyle = `rgba(${Math.round(lerp(185, 14, dread))},${Math.round(lerp(195, 28, dread))},${Math.round(lerp(205, 22, dread))}, 0.9)`;
  ctx.fillRect(-50, 74, W + 100, 32);
  ctx.fillStyle = `rgba(217, 173, 82, ${0.72 - dread * 0.30})`; ctx.fillRect(-50, 104, W + 100, 5);

  for (const wx of [105, 425, W - 595, W - 275]) {
    ctx.save();
    ctx.beginPath(); ctx.roundRect(wx, 118, 170, 415, [85, 85, 0, 0]); ctx.clip();
    const wSky = ctx.createLinearGradient(wx, 118, wx, 533);
    wSky.addColorStop(0, `rgba(${Math.round(lerp(220, 14, dread))},${Math.round(lerp(238, 56, dread))},${Math.round(lerp(255, 40, dread))}, 0.92)`);
    wSky.addColorStop(1, `rgba(${Math.round(lerp(255, 6, dread))},${Math.round(lerp(238, 28, dread))},${Math.round(lerp(202, 20, dread))}, 0.92)`);
    ctx.fillStyle = wSky; ctx.fillRect(wx, 118, 170, 415);
    // Matching Earth-828 Art-Deco NY Skyline Silhouette Outside the Chamber Windows!
    ctx.fillStyle = `rgba(${Math.round(lerp(150, 8, dread))},${Math.round(lerp(172, 26, dread))},${Math.round(lerp(192, 18, dread))}, ${0.46 + dread * 0.25})`;
    ctx.fillRect(wx + 18, 345, 32, 195); ctx.fillRect(wx + 62, 298, 38, 240);
    ctx.beginPath(); ctx.moveTo(wx + 81, 262); ctx.lineTo(wx + 94, 298); ctx.lineTo(wx + 68, 298); ctx.closePath(); ctx.fill();
    ctx.fillRect(wx + 114, 332, 38, 205);
    ctx.strokeStyle = `rgba(148, 138, 114, ${0.48 - dread * 0.18})`; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(wx + 85, 118); ctx.lineTo(wx + 85, 533); ctx.moveTo(wx, 290); ctx.lineTo(wx + 170, 290); ctx.moveTo(wx, 412); ctx.lineTo(wx + 170, 412); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = `rgba(${Math.round(lerp(165, 20, dread))},${Math.round(lerp(176, 42, dread))},${Math.round(lerp(188, 34, dread))}, 0.85)`; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(wx, 118, 170, 415, [85, 85, 0, 0]); ctx.stroke();
  }

  // Towering 3D Fluted Marble Columns with Ionic Capitals Framing the Latverian Seat!
  for (const cx0 of [315, W - 385]) {
    const cG = ctx.createLinearGradient(cx0, 0, cx0 + 70, 0);
    cG.addColorStop(0, `rgb(${Math.round(lerp(148, 10, dread))},${Math.round(lerp(160, 24, dread))},${Math.round(lerp(172, 18, dread))})`);
    cG.addColorStop(0.45, `rgb(${Math.round(lerp(222, 22, dread))},${Math.round(lerp(228, 44, dread))},${Math.round(lerp(235, 34, dread))})`);
    cG.addColorStop(1, `rgb(${Math.round(lerp(132, 8, dread))},${Math.round(lerp(144, 18, dread))},${Math.round(lerp(156, 14, dread))})`);
    ctx.fillStyle = cG; ctx.fillRect(cx0, 105, 70, H);
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.32 - dread * 0.22})`; ctx.lineWidth = 1.8;
    for (let fl = 14; fl <= 56; fl += 10.5) { ctx.beginPath(); ctx.moveTo(cx0 + fl, 124); ctx.lineTo(cx0 + fl, H); ctx.stroke(); }
    ctx.fillStyle = `rgba(217, 173, 82, ${0.78 - dread * 0.28})`; ctx.fillRect(cx0 - 8, 106, 86, 14);
  }

  // Carved Mahogany Gallery Rail & Neighboring Tailored Diplomats with Chairs & Faces!
  ctx.fillStyle = `rgba(${Math.round(lerp(96, 12, dread))}, ${Math.round(lerp(62, 20, dread))}, ${Math.round(lerp(36, 16, dread))}, 0.94)`;
  ctx.fillRect(-40, 520, W + 80, 16);
  ctx.fillStyle = `rgba(217, 173, 82, ${0.65 - dread * 0.22})`; ctx.fillRect(-40, 518, W + 80, 4);

  const dipPositions = [195, 520, W - 520, W - 195];
  for (let i = 0; i < dipPositions.length; i++) {
    drawSeatedDiplomat(ctx, dipPositions[i], 598, 1.18, dread, i + 2);
  }

  // Background Mahogany Side Delegate Benches + Brass Desk Nameplates & Mics
  ctx.fillStyle = `rgba(${Math.round(lerp(78, 10, dread))}, ${Math.round(lerp(49, 18, dread))}, ${Math.round(lerp(28, 14, dread))}, 0.96)`;
  ctx.fillRect(-40, 668, W + 80, 118);
  ctx.fillStyle = `rgba(217, 173, 82, ${0.72 - dread * 0.22})`; ctx.fillRect(-40, 668, W + 80, 4);
  for (const dx of dipPositions) {
    ctx.fillStyle = `rgba(214, 172, 86, ${0.65 - dread * 0.35})`;
    ctx.fillRect(dx - 34, 686, 68, 14);
  }

  // ==========================================================================
  // CHILLING MULTIVERSAL PAYOFF ON "...declared war on creation itself."
  // Fractal 3D Yggdrasil Multiverse Canopy Branches + Hooded Shadow of Doctor Doom
  // with Sculpted Metallic Iron Mask Brow/Cheek Glints & Burning Twin Emerald Eyes!
  // ==========================================================================
  if (dread > 0.14) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const brA = smoothstep(invLerp(0.28, 0.86, dread));
    if (brA > 0.01) {
      const mHalo = ctx.createRadialGradient(W * 0.5, H * 0.50, 30, W * 0.5, H * 0.50, 760);
      mHalo.addColorStop(0, `rgba(68, 255, 176, ${brA * 0.28})`);
      mHalo.addColorStop(0.5, `rgba(18, 155, 98, ${brA * 0.13})`);
      mHalo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mHalo; ctx.fillRect(-50, -50, W + 100, H + 100);

      for (let b = 0; b < 12; b++) {
        const side = b < 6 ? -1 : 1, idx = b % 6;
        const isGold = idx === 2 || idx === 4;
        ctx.strokeStyle = isGold ? `rgba(255, 224, 130, ${brA * 0.28})` : `rgba(54, 255, 168, ${brA * (0.36 - idx * 0.035)})`;
        ctx.lineWidth = 3.8 - idx * 0.42;
        const cp1x = W * 0.5 + side * (210 + idx * 70), cp1y = H * (0.38 - idx * 0.055);
        const cp2x = W * 0.5 + side * (550 + idx * 80), cp2y = H * (0.18 + idx * 0.11);
        const ex = W * 0.5 + side * 990, ey = H * (0.10 + idx * 0.145);
        ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.58); ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, ex, ey); ctx.stroke();

        const tx = W * 0.5 + side * (400 + idx * 62), ty = H * (0.28 + idx * 0.075);
        const tx2 = W * 0.5 + side * (740 + idx * 55), ty2 = H * (0.06 + idx * 0.105);
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo((tx + tx2) * 0.5, ty - 45, tx2, ty2); ctx.stroke();
        ctx.fillStyle = isGold ? `rgba(255, 240, 175, ${brA * 0.78})` : `rgba(145, 255, 212, ${brA * 0.78})`;
        ctx.beginPath(); ctx.arc(tx2, ty2, 3.0, 0, Math.PI * 2); ctx.fill();
      }
      drawBolt(ctx, W * 0.5 - 265, H * 0.64, W * 0.5 - 115, H * 0.40, 22, 8, Math.floor(t * 20), `rgba(88, 255, 184, ${brA * 0.80})`, 2.6, 16);
      drawBolt(ctx, W * 0.5 + 265, H * 0.64, W * 0.5 + 115, H * 0.40, 22, 8, Math.floor(t * 20) + 19, `rgba(88, 255, 184, ${brA * 0.80})`, 2.6, 16);
    }
    ctx.restore();

    // Towering Hooded Silhouette of Doctor Doom Looming Over the Empty Seat + Iron Mask Contours!
    ctx.save();
    ctx.globalAlpha = clamp((dread - 0.12) * 0.80, 0, 0.76);
    ctx.fillStyle = "#020906";
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 395, H);
    ctx.bezierCurveTo(W * 0.5 - 325, H * 0.48, W * 0.5 - 222, H * 0.22, W * 0.5, H * 0.08);
    ctx.bezierCurveTo(W * 0.5 + 222, H * 0.22, W * 0.5 + 325, H * 0.48, W * 0.5 + 395, H);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(68, 232, 152, ${dread * 0.38})`; ctx.lineWidth = 3; ctx.stroke();

    // Faint Sculpted Metallic Iron Mask Brow Ridges, Cheek Plates & Burning Twin Emerald Eyes!
    if (dread > 0.40) {
      const ea = smoothstep(invLerp(0.40, 0.86, dread));
      ctx.strokeStyle = `rgba(182, 226, 212, ${ea * 0.26})`; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - 72, H * 0.44); ctx.lineTo(W * 0.5 - 12, H * 0.465);
      ctx.moveTo(W * 0.5 + 72, H * 0.44); ctx.lineTo(W * 0.5 + 12, H * 0.465);
      ctx.moveTo(W * 0.5 - 66, H * 0.495); ctx.lineTo(W * 0.5 - 52, H * 0.535);
      ctx.moveTo(W * 0.5 + 66, H * 0.495); ctx.lineTo(W * 0.5 + 52, H * 0.535);
      ctx.stroke();
      ctx.fillStyle = `rgba(98, 255, 188, ${ea * 0.96})`;
      ctx.shadowColor = "#38ff9e"; ctx.shadowBlur = 28;
      ctx.beginPath();
      ctx.ellipse(W * 0.5 - 38, H * 0.472, 16, 4.5, 0.14, 0, Math.PI * 2);
      ctx.ellipse(W * 0.5 + 38, H * 0.472, 16, 4.5, -0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // RICHLY EMBROIDERED DARK-EMERALD & GOLD "LATVERIA" TAPESTRY BANNER WITH LAUREL CREST!
  const bx = W * 0.5, by = 110;
  const banG = ctx.createLinearGradient(bx - 135, by, bx + 135, by + 355);
  banG.addColorStop(0, "#124732"); banG.addColorStop(0.5, "#0b2e20"); banG.addColorStop(1, "#051710");
  ctx.fillStyle = banG;
  ctx.beginPath();
  ctx.moveTo(bx - 132, by); ctx.lineTo(bx + 132, by);
  ctx.lineTo(bx + 132, by + 292); ctx.lineTo(bx, by + 352); ctx.lineTo(bx - 132, by + 292);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e0b356"; ctx.lineWidth = 4.8; ctx.stroke();
  ctx.strokeStyle = "rgba(248, 218, 138, 0.46)"; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(bx - 118, by + 14); ctx.lineTo(bx + 118, by + 14);
  ctx.lineTo(bx + 118, by + 282); ctx.lineTo(bx, by + 336); ctx.lineTo(bx - 118, by + 282);
  ctx.closePath(); ctx.stroke();
  ctx.fillStyle = "#e6ba5e"; ctx.fillRect(bx - 158, by - 8, 316, 13);
  ctx.beginPath(); ctx.arc(bx - 162, by - 1, 11, 0, Math.PI * 2); ctx.arc(bx + 162, by - 1, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ecc56e"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(bx, by + 112, 38, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(bx, by + 112, 46, Math.PI * 0.72, Math.PI * 1.28); ctx.stroke();
  ctx.beginPath(); ctx.arc(bx, by + 112, 46, -Math.PI * 0.28, Math.PI * 0.28); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx, by + 84); ctx.lineTo(bx + 23, by + 112); ctx.lineTo(bx, by + 140); ctx.lineTo(bx - 23, by + 112); ctx.closePath(); ctx.stroke();
  ctx.font = '800 32px "Cinzel", "Trajan Pro", Georgia, serif';
  ctx.textAlign = "center"; ctx.fillStyle = "#f5d78a"; ctx.fillText("LATVERIA", bx, by + 234);

  // ORNATE CARVED MAHOGANY & DIAMOND-TUFTED EMERALD VELVET CEREMONIAL CHAIR (EMPTY!)
  const chX = W * 0.5, chY = H * 0.64;
  ctx.fillStyle = "#362012"; ctx.beginPath(); ctx.roundRect(chX - 104, chY - 134, 208, 244, 20); ctx.fill();
  ctx.fillStyle = "#e0b356";
  ctx.beginPath(); ctx.arc(chX - 96, chY - 136, 10, 0, Math.PI * 2); ctx.arc(chX + 96, chY - 136, 10, 0, Math.PI * 2); ctx.fill();
  const velG = ctx.createLinearGradient(chX - 88, chY - 118, chX + 88, chY + 75);
  velG.addColorStop(0, "#1d523b"); velG.addColorStop(0.5, "#103324"); velG.addColorStop(1, "#071a12");
  ctx.fillStyle = velG; ctx.beginPath(); ctx.roundRect(chX - 88, chY - 118, 176, 194, 12); ctx.fill();
  ctx.strokeStyle = "#d9ad54"; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.strokeStyle = "rgba(217, 173, 82, 0.24)"; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(chX - 74, chY - 100); ctx.lineTo(chX + 74, chY + 56);
  ctx.moveTo(chX + 74, chY - 100); ctx.lineTo(chX - 74, chY + 56);
  ctx.moveTo(chX, chY - 104); ctx.lineTo(chX + 74, chY - 22); ctx.lineTo(chX, chY + 58); ctx.lineTo(chX - 74, chY - 22); ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = "#e6bc64";
  for (const [tx, ty] of [[0, -22], [-38, -60], [38, -60], [-38, 16], [38, 16]]) {
    ctx.beginPath(); ctx.arc(chX + tx, chY + ty, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#2b1a0e"; ctx.fillRect(chX - 120, chY + 22, 24, 98); ctx.fillRect(chX + 96, chY + 22, 24, 98);

  // POLISHED MAHOGANY DELEGATE DESK IN FOREGROUND + UNTOUCHED DIPLOMATIC PROPS!
  const dkG = ctx.createLinearGradient(0, H * 0.76, 0, H);
  dkG.addColorStop(0, `rgb(${Math.round(lerp(110, 18, dread))},${Math.round(lerp(72, 28, dread))},${Math.round(lerp(44, 22, dread))})`);
  dkG.addColorStop(1, `rgb(${Math.round(lerp(46, 5, dread))},${Math.round(lerp(28, 11, dread))},${Math.round(lerp(16, 9, dread))})`);
  ctx.fillStyle = dkG;
  ctx.beginPath(); ctx.moveTo(165, H + 20); ctx.lineTo(330, H * 0.76); ctx.lineTo(W - 330, H * 0.76); ctx.lineTo(W - 165, H + 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e0b356"; ctx.lineWidth = 4.2; ctx.stroke();

  // Untouched Sealed Diplomatic Dossier Folder (left of desk) + Sculpted Tapered Crystal Glass (right) + Brass Mic!
  ctx.fillStyle = `rgba(${Math.round(lerp(235, 32, dread))},${Math.round(lerp(228, 48, dread))},${Math.round(lerp(210, 42, dread))}, 0.85)`;
  ctx.beginPath(); ctx.moveTo(chX - 335, H * 0.83); ctx.lineTo(chX - 215, H * 0.79); ctx.lineTo(chX - 195, H * 0.85); ctx.lineTo(chX - 315, H * 0.89); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#c99c46"; ctx.lineWidth = 1.6; ctx.stroke();

  // Sculpted Tapered Crystal Water Tumbler Resting Cleanly ON the Desk Surface (with meniscus & specular highlight!)
  const gx = chX + 265, gy = H * 0.80;
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)"; ctx.beginPath(); ctx.ellipse(gx, gy + 16, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(175, 232, 255, ${0.30 - dread * 0.12})`;
  ctx.beginPath(); ctx.moveTo(gx - 15, gy - 24); ctx.lineTo(gx + 15, gy - 24); ctx.lineTo(gx + 11, gy + 14); ctx.lineTo(gx - 11, gy + 14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(145, 218, 250, ${0.36 - dread * 0.14})`;
  ctx.beginPath(); ctx.moveTo(gx - 13, gy - 6); ctx.lineTo(gx + 13, gy - 6); ctx.lineTo(gx + 11, gy + 14); ctx.lineTo(gx - 11, gy + 14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = `rgba(235, 248, 255, ${0.58 - dread * 0.20})`; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(gx, gy - 24, 15, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(gx - 15, gy - 24); ctx.lineTo(gx - 11, gy + 14); ctx.quadraticCurveTo(gx, gy + 18, gx + 11, gy + 14); ctx.lineTo(gx + 15, gy - 24); ctx.stroke();

  // Brass Gooseneck Delegate Microphone
  ctx.strokeStyle = "#b5924a"; ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.moveTo(chX + 145, H * 0.77); ctx.quadraticCurveTo(chX + 132, H * 0.70, chX + 94, H * 0.71); ctx.stroke();
  ctx.fillStyle = "#2b2a26"; ctx.beginPath(); ctx.ellipse(chX + 90, H * 0.71, 10.5, 6.2, -0.2, 0, Math.PI * 2); ctx.fill();

  const fadeOut = smoothstep(invLerp(0.86, 1.0, u));
  if (fadeOut > 0.01) { ctx.fillStyle = `rgba(0,0,0,${fadeOut})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  ctx.restore();
}

// ============================================================================
// MAIN 19-BEAT NARRATION-LOCKED ACT I DISPATCHER (V5 DEEP DETAIL!)
// ============================================================================
export function renderAct1CodeFrame(ctx, t, timeline, envelopes) {
  const shots = timeline.shots;
  let active = shots[shots.length - 1];
  for (const s of shots) {
    if (t >= s.start && t < s.end) { active = s; break; }
  }
  const sueMouth = sampleEnv(envelopes, "sue", t);
  const victorMouth = sampleEnv(envelopes, "victor", t);
  let subLabel = active.name;

  if (t < 5.15) {
    renderBeat01IronMaskAndFire(ctx, invLerp(0, 5.15, t), t);
    subLabel = "01 · Iron Mask & Emerald Fire (Cold Open)";
  } else if (t < 7.65) {
    renderBeat02Doomstadt(ctx, invLerp(5.15, 7.65, t), t);
    subLabel = "02 · Sunlit Doomstadt, Latveria";
  } else if (t < 9.68) {
    renderBeat02bBeforeTheSkyBroke(ctx, invLerp(7.65, 9.68, t), t);
    subLabel = "03 · Before The Sky Broke (Exterior Sky Fracture)";
  } else if (t < 13.46) {
    renderBeat03SmartestMind(ctx, invLerp(9.68, 13.46, t), t);
    subLabel = "04 · Victor Tuning Quantum Lattice";
  } else if (t < 16.55) {
    renderBeat04UsedToBeKind(ctx, invLerp(13.46, 16.55, t), t);
    subLabel = "05 · Kind Victor, Valeria & Malachi";
  } else if (t < 23.08) {
    renderBeat05HarmonicsComparison(ctx, invLerp(16.55, 23.08, t), t, sueMouth, victorMouth);
    subLabel = "06 · Sue & Victor (3D Harmonics Comparison)";
  } else if (t < 27.85) {
    renderBeat06PhotoAndSue(ctx, invLerp(23.08, 27.85, t), t, sueMouth);
    subLabel = "07 · University Trio Photo & Sue Close-Up";
  } else if (t < 31.25) {
    renderBeat07VictorApplause(ctx, invLerp(27.85, 31.25, t), t, victorMouth);
    subLabel = "08 · Victor Close-Up (Unmasked)";
  } else if (t < 36.90) {
    renderBeat08WinterDomeVision(ctx, invLerp(31.25, 36.90, t), t, victorMouth);
    subLabel = "09 · 3D Latveria Winter Shield Vision";
  } else if (t < 42.55) {
    renderBeat09ForWifeAndSon(ctx, invLerp(36.90, 42.55, t), t, victorMouth);
    subLabel = "10 · Victor Looking at Valeria & Malachi";
  } else if (t < 49.03) {
    renderBeat10SuesPromise(ctx, invLerp(42.55, 49.03, t), t, sueMouth);
    subLabel = "11 · Sue's Promise (Twilight)";
  } else if (t < 53.85) {
    renderBeat11ReactorNight(ctx, invLerp(49.03, 53.85, t), t);
    subLabel = "12 · Night Reactor Ignition & Family";
  } else if (t < 57.98) {
    renderBeat12RadiationSpike(ctx, invLerp(53.85, 57.98, t), t, victorMouth);
    subLabel = "13 · Radiation Spike Redline Blowout";
  } else if (t < 60.82) {
    renderBeat13AtmosphereBreach(ctx, invLerp(57.98, 60.82, t), t);
    subLabel = "14 · Sky-Wound Breaches Observatory Dome";
  } else if (t < 64.90) {
    renderBeat14OverrideBreakers(ctx, invLerp(60.82, 64.90, t), t, victorMouth);
    subLabel = "15 · Victor Slams Emergency Override";
  } else if (t < 71.10) {
    renderBeat15GlassAndPlasma(ctx, invLerp(64.90, 71.10, t), t, victorMouth);
    subLabel = "16 · Slow-Mo Glass Shatter & Plasma Wave";
  } else if (t < 78.65) {
    renderBeat16SilenceAndAsh(ctx, invLerp(71.10, 78.65, t), t, 71.10);
    subLabel = "17 · Dead Silence, Heartbeat & Ash Crater";
  } else if (t < 82.00) {
    renderBeat17SueAtUN(ctx, invLerp(78.65, 82.00, t), t, sueMouth);
    subLabel = "18 · UN Summit Hall (Sue Storm)";
  } else {
    renderBeat18EmptyChairAndWarOnCreation(ctx, invLerp(82.00, timeline.duration, t), t);
    subLabel = "19 · Empty Latveria Chair & War on Creation";
  }

  drawCinemaPost(ctx, t, timeline, { letterbox: 86, showWatermark: true, locator: null });
  return { ...active, displayName: subLabel };
}
