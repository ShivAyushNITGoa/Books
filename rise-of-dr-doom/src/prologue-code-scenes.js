// 100% CODE-DRIVEN PROLOGUE ANIMATION ENGINE (FEATURE-GRADE DETAIL V4 — ZERO RASTER SCENE IMAGES!)
// Every single shot engineered with deep procedural 2.5D/3D architecture, volumetric lighting,
// particle physics, articulated 30fps lip-synced character rigs & cinematic camera choreography!

import {
  W, H, clamp, lerp, invLerp, smoothstep, easeOutCubic, easeInCubic, easeOutExpo,
  hash, rotY, rotX, project3D, drawCosmicStars, drawBolt, drawCinemaPost
} from "./cinema-engine.js?v=locked-v7";
import { drawWaltzingCouple, drawOBRig, drawLokiRig, drawDoomBust3D } from "./rigs-prologue.js?v=locked-v7";
import { renderDetailedYggdrasil3D } from "./world-tree-3d.js?v=locked-v7";

// ============================================================================
// PRECOMPUTED 3D ASSETS (Forge Sparks, Earth-828 Continents, Alpine Pines, Village Cottages)
// ============================================================================
const FORGE_SPARKS = Array.from({ length: 260 }, (_, i) => ({
  x0: (hash(i * 4.1) - 0.5) * 1850,
  y0: (hash(i * 8.3) - 0.5) * 760,
  vx: (hash(i * 12.7) - 0.5) * 1150,
  vy: -140 - hash(i * 16.9) * 680,
  size: 1.8 + hash(i * 25.3) * 4.2,
  isGreen: i % 4 === 0,
  delay: hash(i * 29.7) * 0.42
}));

// Procedural Earth-828 spherical continent point-clusters (Europe/Latveria, Africa, Americas, Asia)
const EARTH_CONTINENTS = (() => {
  const blobs = [
    // Europe + Carpathians / Latveria (highlighted!)
    { lon: 0.36, lat: 0.82, rad: 0.34, count: 48, isTarget: true },
    // Africa
    { lon: 0.38, lat: 0.08, rad: 0.46, count: 55, isTarget: false },
    // Asia
    { lon: 1.38, lat: 0.68, rad: 0.58, count: 72, isTarget: false },
    // North America
    { lon: -1.65, lat: 0.74, rad: 0.48, count: 58, isTarget: false },
    // South America
    { lon: -1.05, lat: -0.26, rad: 0.36, count: 44, isTarget: false },
    // Australia
    { lon: 2.35, lat: -0.45, rad: 0.28, count: 28, isTarget: false }
  ];
  const pts = [];
  let idx = 1;
  for (const b of blobs) {
    for (let i = 0; i < b.count; i++) {
      idx++;
      const a = hash(idx * 3.7) * Math.PI * 2;
      const d = Math.sqrt(hash(idx * 7.3)) * b.rad;
      pts.push({
        lon: b.lon + Math.cos(a) * d * 1.3,
        lat: clamp(b.lat + Math.sin(a) * d * 0.85, -1.42, 1.42),
        size: 3.2 + hash(idx * 11.1) * 5.2,
        isTarget: b.isTarget
      });
    }
  }
  return pts;
})();

// Precomputed Alpine Pine Trees carpeting the Carpathian foothills below Castle Doom
const ALPINE_PINES = Array.from({ length: 115 }, (_, i) => ({
  x: (i / 115) * (W + 140) - 70 + (hash(i * 4.7) - 0.5) * 24,
  y: H * 0.78 + hash(i * 9.1) * (H * 0.22),
  h: 28 + hash(i * 13.3) * 54,
  snow: hash(i * 17.9) > 0.35
}));

// Precomputed Medieval Latverian Village Cottages huddled below the fortress cliff
const VILLAGE_COTTAGES = Array.from({ length: 24 }, (_, i) => ({
  x: W * 0.48 - 440 + (i / 23) * 880 + (hash(i * 5.3) - 0.5) * 26,
  y: H * 0.77 + hash(i * 8.7) * 105,
  w: 22 + hash(i * 12.1) * 20,
  h: 16 + hash(i * 15.7) * 14,
  lit: hash(i * 19.3) > 0.18,
  smokePhase: hash(i * 23.1) * Math.PI * 2
}));

function sampleEnv(envelopes, key, t) {
  if (!envelopes || !envelopes[key]) return 0;
  const f = clamp(Math.floor(t * (envelopes.fps || 30)), 0, envelopes[key].length - 1);
  const a = envelopes[key][Math.max(0, f - 1)] || 0;
  const b = envelopes[key][f] || 0;
  const c = envelopes[key][Math.min(envelopes[key].length - 1, f + 1)] || 0;
  return a * 0.25 + b * 0.5 + c * 0.25;
}

// Feathered localized optical flare (never draws an ugly edge-to-edge bar!)
function drawFeatheredFlare(ctx, x, y, r, coreCol, midCol, alpha = 1) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, coreCol);
  g.addColorStop(0.28, midCol);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();

  const w = r * 2.8, h = Math.max(2.5, r * 0.08);
  const hg = ctx.createLinearGradient(x - w, y, x + w, y);
  hg.addColorStop(0, "rgba(255,255,255,0)");
  hg.addColorStop(0.32, midCol);
  hg.addColorStop(0.5, coreCol);
  hg.addColorStop(0.68, midCol);
  hg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ============================================================================
// SHOT P01 & P02: DEEPLY DETAILED 3D YGGDRASIL WORLD TREE & EARTH-616 FRACTURE
// ============================================================================
function renderYggdrasil3D(ctx, u, t, divergeMode = false) {
  renderDetailedYggdrasil3D(ctx, u, t, divergeMode);
}

// ============================================================================
// SHOT P03: 1949 SUNLIT PARLOR — RICH PERIOD INTERIOR, WALTZING COUPLE & SHATTER!
// ============================================================================
function renderP03Parlor(ctx, u, t, shotStart, c02Start) {
  const crackT = Math.max(0.72, invLerp(shotStart, shotStart + 6.17, c02Start));
  const crackU = smoothstep(invLerp(crackT - 0.02, 0.96, u));
  const shake = crackU > 0.01 ? (1 - crackU * 0.4) * 24 : 0;
  const sx = (hash(Math.floor(t * 60) * 3.7) - 0.5) * shake;
  const sy = (hash(Math.floor(t * 60) * 8.1) - 0.5) * shake;

  ctx.save();
  ctx.translate(sx, sy);

  // Smooth romantic dolly-in toward Steve & Peggy
  const zoom = lerp(1.0, 1.15, smoothstep(u));
  ctx.translate(W * 0.58, H * 0.54);
  ctx.scale(zoom, zoom);
  ctx.translate(-W * 0.58, -H * 0.54);

  // 1. Rich 1940s Parlor Walls with Subtle Damask Stripe Wallpaper, Crown Molding & Wainscoting!
  const wallG = ctx.createLinearGradient(0, 0, W, H);
  wallG.addColorStop(0, "#7d4c28");
  wallG.addColorStop(0.42, "#4f2c17");
  wallG.addColorStop(1, "#1e0f07");
  ctx.fillStyle = wallG;
  ctx.fillRect(-40, -40, W + 80, H + 80);

  // Subtle vintage vertical damask wallpaper stripes
  ctx.fillStyle = "rgba(255, 212, 150, 0.035)";
  for (let wx = 0; wx < W; wx += 56) ctx.fillRect(wx, 85, 24, 495);

  // Carved wood crown molding & lower wainscoting wall panels
  ctx.fillStyle = "#361c0d"; ctx.fillRect(-40, 82, W + 80, 22);
  ctx.fillStyle = "#5c341a"; ctx.fillRect(-40, 96, W + 80, 6);
  ctx.fillStyle = "#2b160b"; ctx.fillRect(-40, 565, W + 80, 195);
  ctx.fillStyle = "#5c341a"; ctx.fillRect(-40, 562, W + 80, 10); // chair rail
  ctx.strokeStyle = "rgba(128, 76, 40, 0.42)"; ctx.lineWidth = 3;
  for (let px = 40; px < W; px += 220) ctx.strokeRect(px, 592, 180, 130);

  // 2. Perspective Polished Hardwood Floorboards + Sunlit Window Reflection + Ornate Persian Rug!
  const floorG = ctx.createLinearGradient(0, 742, 0, H + 40);
  floorG.addColorStop(0, "#4a2713");
  floorG.addColorStop(0.55, "#2b1509");
  floorG.addColorStop(1, "#140903");
  ctx.fillStyle = floorG;
  ctx.fillRect(-40, 742, W + 80, H - 700);
  ctx.strokeStyle = "rgba(16, 7, 2, 0.52)"; ctx.lineWidth = 2;
  for (let i = -8; i <= 16; i++) {
    ctx.beginPath(); ctx.moveTo(W * 0.48 + i * 95, 742); ctx.lineTo(W * 0.48 + i * 240, H + 40); ctx.stroke();
  }
  for (let fy = 780; fy < H + 20; fy += 48) {
    ctx.beginPath(); ctx.moveTo(-40, fy); ctx.lineTo(W + 40, fy); ctx.stroke();
  }

  // Ornate Vintage Woven Persian Parlor Rug beneath Steve & Peggy!
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(740, 785); ctx.lineTo(1540, 785); ctx.lineTo(1710, 970); ctx.lineTo(570, 970); ctx.closePath();
  const rugG = ctx.createLinearGradient(740, 785, 1540, 970);
  rugG.addColorStop(0, "#752224"); rugG.addColorStop(0.5, "#59181b"); rugG.addColorStop(1, "#330d0f");
  ctx.fillStyle = rugG; ctx.fill();
  ctx.strokeStyle = "rgba(235, 186, 108, 0.55)"; ctx.lineWidth = 5; ctx.stroke();
  // Inner gold geometric border & floral medallion
  ctx.beginPath();
  ctx.moveTo(800, 804); ctx.lineTo(1480, 804); ctx.lineTo(1615, 948); ctx.lineTo(665, 948); ctx.closePath();
  ctx.strokeStyle = "rgba(225, 174, 96, 0.35)"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "rgba(218, 162, 82, 0.16)";
  ctx.beginPath(); ctx.ellipse(1140, 876, 185, 38, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Golden sunlight patch pooled diagonally across the floorboards & rug
  const patchG = ctx.createLinearGradient(160, 750, 980, 960);
  patchG.addColorStop(0, "rgba(255, 224, 152, 0.32)");
  patchG.addColorStop(0.7, "rgba(255, 200, 118, 0.14)");
  patchG.addColorStop(1, "rgba(255, 180, 90, 0)");
  ctx.fillStyle = patchG;
  ctx.beginPath(); ctx.moveTo(150, 745); ctx.lineTo(520, 745); ctx.lineTo(1060, 960); ctx.lineTo(420, 960); ctx.closePath(); ctx.fill();

  // 3. Detailed Multi-Pane Sunlit Window with Golden-Hour Autumn Tree Silhouette Outside!
  const winG = ctx.createLinearGradient(150, 110, 470, 670);
  winG.addColorStop(0, "#fff8dc"); winG.addColorStop(0.42, "#ffd98c"); winG.addColorStop(1, "#e89f4e");
  ctx.fillStyle = winG;
  ctx.fillRect(150, 110, 320, 560);
  // Soft backlit autumn tree foliage & branch silhouettes outside the 1949 window!
  ctx.save();
  ctx.beginPath(); ctx.rect(150, 110, 320, 560); ctx.clip();
  ctx.fillStyle = "rgba(182, 108, 46, 0.32)";
  ctx.beginPath(); ctx.arc(210, 210, 95, 0, Math.PI * 2); ctx.arc(340, 175, 110, 0, Math.PI * 2); ctx.arc(430, 265, 85, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(130, 72, 32, 0.34)"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(160, 440); ctx.quadraticCurveTo(260, 340, 380, 200); ctx.stroke();
  ctx.restore();
  // Carved window muntins & deep sunlit sill
  ctx.strokeStyle = "#4d2c18"; ctx.lineWidth = 10;
  ctx.strokeRect(150, 110, 320, 560);
  for (let wy = 250; wy <= 530; wy += 140) { ctx.beginPath(); ctx.moveTo(150, wy); ctx.lineTo(470, wy); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(310, 110); ctx.lineTo(310, 670); ctx.stroke();
  ctx.fillStyle = "#6e4022"; ctx.fillRect(134, 666, 352, 18); // sill
  // Brass curtain rod + swaying sunlit sheer lace curtains!
  ctx.fillStyle = "#9c7238"; ctx.fillRect(112, 92, 396, 8);
  const breeze = Math.sin(t * 1.4) * 18;
  ctx.fillStyle = "rgba(255, 246, 225, 0.44)";
  ctx.beginPath();
  ctx.moveTo(126, 98); ctx.lineTo(245, 98); ctx.quadraticCurveTo(218 + breeze, 390, 264 + breeze * 1.4, 715); ctx.lineTo(116, 715); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(496, 98); ctx.lineTo(395, 98); ctx.quadraticCurveTo(420 + breeze, 390, 446 + breeze * 1.2, 715); ctx.lineTo(506, 715); ctx.closePath(); ctx.fill();

  // 4. Built-In Wooden Bookshelf (with varied leather spines & gilded bands) + Spinning Brass Gramophone!
  ctx.fillStyle = "#2b160a"; ctx.fillRect(615, 198, 350, 500);
  ctx.strokeStyle = "#5c3318"; ctx.lineWidth = 6; ctx.strokeRect(615, 198, 350, 500);
  for (let sy = 285; sy <= 600; sy += 95) {
    ctx.fillStyle = "#472612"; ctx.fillRect(625, sy, 330, 12);
    for (let b = 0; b < 11; b++) {
      const bh = 56 + (b % 3) * 9;
      const bx = 638 + b * 28;
      ctx.fillStyle = b % 4 === 0 ? "#7a2520" : b % 4 === 1 ? "#28473c" : b % 4 === 2 ? "#735022" : "#3a294d";
      ctx.fillRect(bx, sy - bh, 22, bh);
      // Gilded leather book spine bands!
      ctx.fillStyle = "rgba(255, 220, 138, 0.45)";
      ctx.fillRect(bx + 2, sy - bh + 10, 18, 2.5);
      ctx.fillRect(bx + 2, sy - 14, 18, 2.5);
    }
  }
  // Ornate Sideboard Cabinet + Spinning Vinyl + Gleaming Brass Gramophone Horn + Floating Golden Music Waves!
  ctx.fillStyle = "#4a2410"; ctx.fillRect(686, 558, 148, 188);
  ctx.strokeStyle = "#7a4420"; ctx.lineWidth = 3; ctx.strokeRect(698, 574, 124, 154);
  ctx.fillStyle = "#141010";
  ctx.beginPath(); ctx.ellipse(760, 554, 48, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ffe08c"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(760, 554, 18, t * 5, t * 5 + 1.5); ctx.stroke();
  const hornG = ctx.createLinearGradient(730, 435, 835, 525);
  hornG.addColorStop(0, "#fff0b2"); hornG.addColorStop(0.45, "#cf8f32"); hornG.addColorStop(1, "#57340d");
  ctx.fillStyle = hornG;
  ctx.beginPath();
  ctx.moveTo(778, 548); ctx.quadraticCurveTo(800, 495, 764, 456);
  ctx.lineTo(826, 420); ctx.quadraticCurveTo(852, 476, 796, 548); ctx.closePath(); ctx.fill();
  // Soft pulsing golden acoustic waves & drifting translucent musical notes floating from the gramophone!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let w = 0; w < 3; w++) {
    const wr = ((t * 48 + w * 26) % 78) + 14;
    ctx.strokeStyle = `rgba(255, 224, 142, ${(1 - wr / 95) * 0.44})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(822, 438, wr, -0.95, 0.35); ctx.stroke();
  }
  ctx.font = '700 22px Georgia, serif';
  for (let n = 0; n < 3; n++) {
    const nf = (t * 0.36 + n * 0.33) % 1;
    const nx = 835 + nf * 92 + Math.sin(t * 3 + n * 2) * 14;
    const ny = 424 - nf * 108;
    ctx.fillStyle = `rgba(255, 232, 165, ${Math.sin(nf * Math.PI) * 0.52})`;
    ctx.fillText(n % 2 ? "♪" : "♫", nx, ny);
  }
  ctx.restore();
  // Vinyl record sleeve leaning warmly beside the gramophone cabinet
  ctx.save(); ctx.translate(658, 706); ctx.rotate(-0.14);
  ctx.fillStyle = "#5c241b"; ctx.fillRect(-26, -34, 52, 68);
  ctx.fillStyle = "#d9a24c"; ctx.beginPath(); ctx.arc(0, -4, 14, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // 5. Right Wall Detailed Landscape Oil Painting, Vintage Ticking Pendulum Clock, Tufted Armchair & Lamp!
  // Framed 1940s sunset hills oil painting on right wall
  ctx.fillStyle = "#5c3f1d"; ctx.fillRect(1288, 186, 214, 158);
  ctx.strokeStyle = "#d4a450"; ctx.lineWidth = 5; ctx.strokeRect(1295, 193, 200, 144);
  const picG = ctx.createLinearGradient(1302, 200, 1302, 330);
  picG.addColorStop(0, "#e6a960"); picG.addColorStop(0.52, "#8f5530"); picG.addColorStop(1, "#2b1b12");
  ctx.fillStyle = picG; ctx.fillRect(1301, 199, 188, 132);
  // Miniature golden sunset sun & rolling mountain silhouettes inside the oil painting!
  ctx.fillStyle = "rgba(255, 240, 186, 0.72)"; ctx.beginPath(); ctx.arc(1425, 244, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4d2c1a";
  ctx.beginPath(); ctx.moveTo(1301, 331); ctx.quadraticCurveTo(1360, 266, 1418, 294); ctx.quadraticCurveTo(1455, 274, 1489, 296); ctx.lineTo(1489, 331); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#29160c";
  ctx.beginPath(); ctx.moveTo(1301, 331); ctx.quadraticCurveTo(1345, 295, 1396, 315); ctx.lineTo(1489, 304); ctx.lineTo(1489, 331); ctx.closePath(); ctx.fill();

  // Antique Brass Pendulum Wall Clock ticking gently between the painting & lamp!
  const clkX = 1568, clkY = 232;
  ctx.fillStyle = "#361d0e"; ctx.beginPath(); ctx.roundRect(clkX - 24, clkY - 26, 48, 108, 12); ctx.fill();
  ctx.strokeStyle = "#9c7036"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "#f5e6c8"; ctx.beginPath(); ctx.arc(clkX, clkY, 18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#24140a"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(clkX, clkY); ctx.lineTo(clkX + 7, clkY - 8); ctx.moveTo(clkX, clkY); ctx.lineTo(clkX - 4, clkY - 12); ctx.stroke();
  // Swinging golden clock pendulum!
  const pendA = Math.sin(t * 3.1) * 0.24;
  ctx.strokeStyle = "#d4a44a"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(clkX, clkY + 24); ctx.lineTo(clkX + Math.sin(pendA) * 44, clkY + 24 + Math.cos(pendA) * 44); ctx.stroke();
  ctx.fillStyle = "#ffd97d"; ctx.beginPath(); ctx.arc(clkX + Math.sin(pendA) * 44, clkY + 24 + Math.cos(pendA) * 44, 6, 0, Math.PI * 2); ctx.fill();
  // Warm Brass Floor Lamp with glowing shade halo & pleated lines
  const lampG = ctx.createRadialGradient(1624, 428, 12, 1624, 428, 260);
  lampG.addColorStop(0, "rgba(255, 224, 140, 0.52)");
  lampG.addColorStop(0.5, "rgba(255, 186, 86, 0.16)");
  lampG.addColorStop(1, "rgba(255, 180, 80, 0)");
  ctx.fillStyle = lampG; ctx.beginPath(); ctx.arc(1624, 428, 260, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#a3783e"; ctx.fillRect(1619, 460, 10, 315);
  ctx.fillStyle = "#785529"; ctx.beginPath(); ctx.ellipse(1624, 775, 38, 10, 0, 0, Math.PI * 2); ctx.fill();
  const shdG = ctx.createLinearGradient(1576, 384, 1672, 462);
  shdG.addColorStop(0, "#fff2bd"); shdG.addColorStop(0.6, "#ffd278"); shdG.addColorStop(1, "#c98b36");
  ctx.fillStyle = shdG;
  ctx.beginPath(); ctx.moveTo(1576, 462); ctx.lineTo(1672, 462); ctx.lineTo(1650, 382); ctx.lineTo(1598, 382); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(145, 88, 28, 0.35)"; ctx.lineWidth = 2;
  for (const lx of [1606, 1624, 1642]) { ctx.beginPath(); ctx.moveTo(lx, 384); ctx.lineTo(lx + (lx - 1624) * 0.4, 462); ctx.stroke(); }

  // Tufted Velvet Wingback Armchair beside lamp
  ctx.fillStyle = "#3f2216";
  ctx.beginPath(); ctx.roundRect(1476, 568, 184, 198, 28); ctx.fill();
  ctx.fillStyle = "#542f1e";
  ctx.beginPath(); ctx.roundRect(1460, 662, 216, 86, 20); ctx.fill();
  ctx.fillStyle = "#2b160c";
  ctx.fillRect(1488, 746, 14, 32); ctx.fillRect(1636, 746, 14, 32);

  // 6. ARTICULATED WALTZING STEVE ROGERS & PEGGY CARTER!
  drawWaltzingCouple(ctx, W * 0.61, H * 0.56, t, 1.15);

  // 7. Volumetric Afternoon Sunbeams + Drifting Golden Dust Motes
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let r = 0; r < 6; r++) {
    const g = ctx.createLinearGradient(200 + r * 60, 120, 740 + r * 145, H);
    g.addColorStop(0, "rgba(255, 238, 180, 0.20)");
    g.addColorStop(0.65, "rgba(255, 200, 108, 0.07)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(165 + r * 60, 110); ctx.lineTo(245 + r * 60, 110);
    ctx.lineTo(960 + r * 165, H); ctx.lineTo(770 + r * 165, H); ctx.closePath(); ctx.fill();
  }
  for (let m = 0; m < 85; m++) {
    const mx = ((hash(m * 11.3) * W + t * (14 + hash(m * 3.1) * 18)) % W);
    const my = ((hash(m * 19.7) * H - t * (9 + hash(m * 5.7) * 14)) % H + H) % H;
    ctx.fillStyle = `rgba(255, 242, 195, ${0.32 + 0.48 * Math.sin(t * 2 + m)})`;
    ctx.beginPath(); ctx.arc(mx, my, 1.4 + hash(m * 2.9) * 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  const enterBloom = 1 - smoothstep(invLerp(0, 0.14, u));
  if (enterBloom > 0.01) { ctx.fillStyle = `rgba(255, 236, 186, ${enterBloom})`; ctx.fillRect(-40, -40, W + 80, H + 80); }

  // 8. VIOLENT CRIMSON TEMPORAL GLASS SHATTER ON "THEY WERE WRONG."!
  if (crackU > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(175, 10, 32, ${crackU * 0.40})`;
    ctx.fillRect(-40, -40, W + 80, H + 80);
    const cx = W * 0.61, cy = H * 0.48;
    // Primary jagged crimson-white dimensional fissures + spiderweb cross-fractures!
    for (let r = 0; r < 16; r++) {
      const ang = (r / 16) * Math.PI * 2 + 0.15;
      const len = lerp(80, 1320, easeOutExpo(crackU));
      drawBolt(ctx, cx, cy, cx + Math.cos(ang) * len, cy + Math.sin(ang) * len, 42, 10, r * 29 + 3, "#ff2a4d", 4.6, 24);
      if (r % 2 === 0) drawBolt(ctx, cx, cy, cx + Math.cos(ang) * len * 0.85, cy + Math.sin(ang) * len * 0.85, 26, 8, r * 41 + 9, "#ffe8ee", 2.0, 12);
    }
    // Translucent refracting 3D glass shards bursting outward
    for (let s = 0; s < 48; s++) {
      const ang = (s / 48) * Math.PI * 2 + hash(s * 7.1) * 0.3;
      const dist = easeOutCubic(crackU) * (200 + hash(s * 11.7) * 1020);
      const px = cx + Math.cos(ang) * dist;
      const py = cy + Math.sin(ang) * dist;
      const sz = (12 + hash(s * 5.3) * 30) * (0.6 + crackU * 0.9);
      ctx.save(); ctx.translate(px, py); ctx.rotate(ang + crackU * 3.6);
      ctx.fillStyle = s % 3 === 0 ? "rgba(255, 236, 188, 0.78)" : "rgba(255, 48, 86, 0.72)";
      ctx.beginPath(); ctx.moveTo(-sz, -sz * 0.38); ctx.lineTo(sz, 0); ctx.lineTo(-sz * 0.25, sz * 0.62); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.7)"; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();
    }
    drawFeatheredFlare(ctx, cx, cy, 210 * crackU, "rgba(255,225,235,0.96)", "rgba(255,34,72,0.72)", crackU);
    ctx.restore();
  }
  ctx.restore();
}

// ============================================================================
// SHOT P04 / P05c: DEEPLY DETAILED 3D RETRO-BRUTALIST TVA LOOM CONTROL ROOM & O.B.!
// ============================================================================
function renderTVARoom(ctx, u, t, obMouth, tight = false) {
  const alarmPulse = Math.pow(0.5 + 0.5 * Math.sin(t * 6.5), 1.8);
  const shake = tight ? 6.0 : 3.2;
  const sx = Math.sin(t * 23) * shake * 0.45 + (hash(Math.floor(t * 30) * 5.1) - 0.5) * shake;
  const sy = Math.cos(t * 19) * shake * 0.45 + (hash(Math.floor(t * 30) * 9.7) - 0.5) * shake;

  ctx.save();
  ctx.translate(sx, sy);

  const zoom = tight ? lerp(1.22, 1.36, smoothstep(u)) : lerp(1.0, 1.12, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.46);
  ctx.scale(zoom, zoom);
  ctx.translate(-W * 0.5, -H * 0.46);

  // 1. Brutalist TVA War-Room Backdrop + Glowing Arched Temporal Loom Observation Window!
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.36, 60, W * 0.5, H * 0.5, W * 0.75);
  bg.addColorStop(0, `rgb(${92 + Math.round(alarmPulse * 62)}, 44, 24)`);
  bg.addColorStop(0.48, "#29170f");
  bg.addColorStop(1, "#0b0705");
  ctx.fillStyle = bg;
  ctx.fillRect(-40, -40, W + 80, H + 80);

  // Giant Arched Temporal Loom Window behind O.B. showing overloaded spinning orange-gold Loom rings!
  const loomX = W * 0.5, loomY = H * 0.39;
  const winGlow = ctx.createRadialGradient(loomX, loomY, 18, loomX, loomY, 340);
  winGlow.addColorStop(0, `rgba(255, ${Math.round(180 - alarmPulse * 60)}, 74, 0.42)`);
  winGlow.addColorStop(0.55, "rgba(180, 62, 24, 0.16)");
  winGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = winGlow;
  ctx.beginPath(); ctx.arc(loomX, loomY, 340, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255, 178, 78, 0.28)"; ctx.lineWidth = 3;
  for (let ri = 0; ri < 3; ri++) {
    ctx.save(); ctx.translate(loomX, loomY); ctx.rotate(t * (0.4 + ri * 0.22) * (ri % 2 ? -1 : 1));
    ctx.setLineDash([42, 16]);
    ctx.beginPath(); ctx.arc(0, 0, 140 + ri * 58, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // Vertical brutalist concrete pillars & amber architectural light-louvers
  for (let bx = 60; bx < W; bx += 290) {
    const pilG = ctx.createLinearGradient(bx, 0, bx + 54, 0);
    pilG.addColorStop(0, "#2e1c13"); pilG.addColorStop(0.4, "#1a0f0a"); pilG.addColorStop(1, "#3d2518");
    ctx.fillStyle = pilG; ctx.fillRect(bx, 60, 54, H * 0.68);
    // Warm recessed amber LED strip beside pillar
    ctx.fillStyle = `rgba(255, 172, 74, ${0.22 + 0.15 * alarmPulse})`;
    ctx.fillRect(bx + 54, 90, 4, H * 0.56);
  }

  // 2. Retro Analog Reel-to-Reel Tape Decks & Hanging Patch Cables on Mid-Wall Racks!
  for (const rx of [495, 1345]) {
    ctx.fillStyle = "#1f140e"; ctx.fillRect(rx - 68, 225, 136, 260);
    ctx.strokeStyle = "#5c3d28"; ctx.lineWidth = 3; ctx.strokeRect(rx - 68, 225, 136, 260);
    // Twin spinning aluminum magnetic tape reels!
    for (const dx of [-34, 34]) {
      ctx.save(); ctx.translate(rx + dx, 286); ctx.rotate(t * 2.6 * (dx > 0 ? 1 : -1));
      ctx.fillStyle = "#7a6652"; ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1a110c"; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#261810"; ctx.lineWidth = 3;
      for (let sp = 0; sp < 3; sp++) {
        const a = (sp / 3) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); ctx.stroke();
      }
      ctx.restore();
    }
    // Bouncing analog VU meters in the red zone!
    for (let m = 0; m < 2; m++) {
      const mx = rx - 52 + m * 56, my = 344;
      ctx.fillStyle = "#f2d896"; ctx.fillRect(mx, my, 46, 30);
      ctx.fillStyle = "#d92b3a"; ctx.fillRect(mx + 30, my + 2, 14, 10);
      const needleA = -0.3 + Math.sin(t * 14 + m * 3 + rx) * 0.45 + alarmPulse * 0.35;
      ctx.strokeStyle = "#1a0c08"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(mx + 23, my + 28); ctx.lineTo(mx + 23 + Math.sin(needleA) * 22, my + 28 - Math.cos(needleA) * 22); ctx.stroke();
    }
    // Blinking status matrix LEDs + draping curved analog patch-bay cables!
    for (let l = 0; l < 12; l++) {
      const lx = rx - 48 + (l % 4) * 28, ly = 400 + Math.floor(l / 4) * 24;
      ctx.fillStyle = Math.sin(t * 10 + l * 1.9 + rx) > 0 ? (l % 3 === 0 ? "#ff3b56" : "#ffbe44") : "#3b1c14";
      ctx.beginPath(); ctx.arc(lx, ly, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = "#140b08"; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(rx - 40, 485); ctx.quadraticCurveTo(rx - 20, 565, rx + 26, 485);
    ctx.moveTo(rx + 42, 485); ctx.quadraticCurveTo(rx + 85, 625, rx + (rx < W * 0.5 ? 160 : -160), H * 0.76);
    ctx.stroke();
  }

  // Overhead Dual Spinning Red Alarm Klaxon Beacons with Volumetric Light Cones!
  for (const lx of [W * 0.22, W * 0.78]) {
    const rotBeam = Math.sin(t * 6.5 + lx) * 195;
    const cone = ctx.createLinearGradient(lx, 110, lx + rotBeam, 560);
    cone.addColorStop(0, `rgba(255, 42, 66, ${0.44 + 0.34 * alarmPulse})`);
    cone.addColorStop(1, "rgba(255, 20, 40, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.moveTo(lx - 18, 110); ctx.lineTo(lx + 18, 110); ctx.lineTo(lx + rotBeam + 210, 600); ctx.lineTo(lx + rotBeam - 210, 600); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ff3250"; ctx.beginPath(); ctx.arc(lx, 114, 16, 0, Math.PI * 2); ctx.fill();
  }

  // 3. Detailed 3D Curved Retro CRT Monitor Banks (Scanlines, Grid Graticules, Live Branch-616 Redline Graphs!)
  function drawCRTBank(side) {
    for (let row = 0; row < 2; row++) {
      const x0 = side < 0 ? 58 : W - 434;
      const y0 = 205 + row * 242;
      const w = 376, h = 216;
      // Heavy brushed metal CRT casing
      const caseG = ctx.createLinearGradient(x0, y0, x0, y0 + h);
      caseG.addColorStop(0, "#3b261b"); caseG.addColorStop(1, "#1a100b");
      ctx.fillStyle = caseG;
      ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 16); ctx.fill();
      ctx.strokeStyle = "#785336"; ctx.lineWidth = 4; ctx.stroke();

      const isAlert = (row === 0 && side > 0) || (row === 1 && side < 0);
      const sx0 = x0 + 18, sy0 = y0 + 18, sw = w - 36, sh = h - 36;
      const scG = ctx.createRadialGradient(sx0 + sw * 0.5, sy0 + sh * 0.5, 10, sx0 + sw * 0.5, sy0 + sh * 0.5, sw * 0.65);
      scG.addColorStop(0, isAlert ? "#66141d" : "#4f3212"); scG.addColorStop(1, "#120705");
      ctx.fillStyle = scG;
      ctx.beginPath(); ctx.roundRect(sx0, sy0, sw, sh, 10); ctx.fill();

      // CRT graticule grid + subtle phosphor scanlines
      ctx.strokeStyle = isAlert ? "rgba(255, 86, 102, 0.16)" : "rgba(255, 196, 86, 0.15)";
      ctx.lineWidth = 1;
      for (let gx = sx0 + 34; gx < sx0 + sw; gx += 34) { ctx.beginPath(); ctx.moveTo(gx, sy0); ctx.lineTo(gx, sy0 + sh); ctx.stroke(); }
      for (let gy = sy0 + 30; gy < sy0 + sh; gy += 30) { ctx.beginPath(); ctx.moveTo(sx0, gy); ctx.lineTo(sx0 + sw, gy); ctx.stroke(); }

      // Redline threshold dashed line + live bifurcating Branch 616-A timeline waveform!
      if (isAlert) {
        ctx.strokeStyle = "rgba(255, 62, 82, 0.68)"; ctx.setLineDash([8, 6]); ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(sx0 + 8, sy0 + 42); ctx.lineTo(sx0 + sw - 8, sy0 + 42); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.strokeStyle = isAlert ? "#ff4d66" : "#ffbe4f"; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let px = 0; px <= sw - 16; px += 6) {
        const f = px / (sw - 16);
        const spike = Math.sin(f * 18 - t * 11 + row * 2) * (isAlert ? 30 : 18) * (0.45 + 0.55 * Math.sin(f * Math.PI));
        const breach = isAlert && f > 0.45 ? (f - 0.45) * -95 : 0;
        const py = sy0 + sh * 0.58 + spike + breach;
        if (px === 0) ctx.moveTo(sx0 + 8 + px, py); else ctx.lineTo(sx0 + 8 + px, py);
      }
      ctx.stroke();

      // Curved CRT glass specular reflection + pulsing red warning icon on alert monitors (no clutter text!)
      if (isAlert && alarmPulse > 0.38) {
        ctx.strokeStyle = "#ff4d66"; ctx.lineWidth = 2.6;
        const tx = sx0 + sw - 34, ty = sy0 + 28;
        ctx.beginPath(); ctx.moveTo(tx, ty - 12); ctx.lineTo(tx + 14, ty + 11); ctx.lineTo(tx - 14, ty + 11); ctx.closePath(); ctx.stroke();
      }
      ctx.fillStyle = "rgba(255, 248, 228, 0.06)";
      ctx.beginPath(); ctx.moveTo(sx0 + 8, sy0 + 8); ctx.lineTo(sx0 + sw * 0.65, sy0 + 8); ctx.lineTo(sx0 + sw * 0.25, sy0 + sh * 0.55); ctx.lineTo(sx0 + 8, sy0 + sh * 0.55); ctx.closePath(); ctx.fill();
    }
  }
  drawCRTBank(-1);
  drawCRTBank(1);

  // 4. ARTICULATED LIP-SYNCED O.B. RIGHT BEHIND THE BRASS CONSOLE!
  drawOBRig(ctx, W * 0.5, H * 0.57, t, obMouth, alarmPulse, 1.18);

  // 5. Detailed Foreground Sloped Brass Control Console (Dials, Toggle Levers, Illuminated Keys & Coiled Cable!)
  const deskG = ctx.createLinearGradient(0, H * 0.74, 0, H);
  deskG.addColorStop(0, "#634126"); deskG.addColorStop(0.35, "#362214"); deskG.addColorStop(1, "#140b06");
  ctx.fillStyle = deskG;
  ctx.beginPath(); ctx.moveTo(130, H); ctx.lineTo(290, H * 0.74); ctx.lineTo(W - 290, H * 0.74); ctx.lineTo(W - 130, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#ad7844"; ctx.lineWidth = 4; ctx.stroke();

  // Illuminated console switch banks + brass toggle levers + pressure gauges + TVA ceramic mug!
  for (let b = 0; b < 18; b++) {
    const bx = 370 + b * 64;
    const by = H * 0.785 + (b % 2) * 26;
    const lit = Math.sin(t * 9 + b * 1.7) > 0;
    ctx.fillStyle = b % 3 === 0 ? (lit ? "#ff3b56" : "#59141d") : (lit ? "#ffbf47" : "#593f14");
    ctx.beginPath(); ctx.roundRect(bx, by, 38, 15, 3); ctx.fill();
    ctx.strokeStyle = "rgba(255, 240, 200, 0.25)"; ctx.lineWidth = 1.2; ctx.stroke();
  }
  for (const gx of [325, W - 325]) {
    ctx.fillStyle = "#26170d"; ctx.beginPath(); ctx.arc(gx, H * 0.83, 28, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c99248"; ctx.lineWidth = 3; ctx.stroke();
    const na = Math.sin(t * 16 + gx) * 0.9;
    ctx.strokeStyle = "#ff5266"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(gx, H * 0.83); ctx.lineTo(gx + Math.sin(na) * 20, H * 0.83 - Math.cos(na) * 20); ctx.stroke();
  }
  // Warm ceramic TVA coffee mug sitting on the right console lip with tiny curling steam!
  ctx.fillStyle = "#c96e2c"; ctx.beginPath(); ctx.roundRect(W - 442, H * 0.715, 36, 42, 6); ctx.fill();
  ctx.strokeStyle = "#c96e2c"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(W - 404, H * 0.736, 10, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  ctx.strokeStyle = "rgba(255, 232, 198, 0.26)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W - 424, H * 0.71); ctx.quadraticCurveTo(W - 424 + Math.sin(t * 3) * 8, H * 0.67, W - 418, H * 0.635); ctx.stroke();
  // Floating dusty air motes illuminated by red klaxon cones
  ctx.save(); ctx.globalCompositeOperation = "screen";
  for (let d = 0; d < 42; d++) {
    const dx = ((hash(d * 13.1) * W + t * (10 + (d % 4) * 6)) % W);
    const dy = ((hash(d * 21.7) * H * 0.72 - t * 8) % (H * 0.72) + H * 0.72) % (H * 0.72);
    ctx.fillStyle = d % 3 === 0 ? "rgba(255, 92, 104, 0.34)" : "rgba(255, 212, 138, 0.26)";
    ctx.beginPath(); ctx.arc(dx, dy, 1.4 + (d % 3) * 0.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Clean pulsing golden radio arcs off O.B.'s brass desk microphone
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let w = 0; w < 3; w++) {
    const r = ((t * 90 + w * 28) % 85) + 18;
    ctx.strokeStyle = `rgba(255, 214, 110, ${(1 - r / 105) * (0.3 + obMouth * 0.6)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(W * 0.49, H * 0.65, r, -Math.PI * 0.85, -Math.PI * 0.15); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// SHOT P04b: DETAILED TVA TACTICAL HOLOGRAPHIC PRUNE-LOCK RADAR INSERT!
// ============================================================================
function renderTVARadar(ctx, u, t) {
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.48, 40, W * 0.5, H * 0.48, W * 0.65);
  bg.addColorStop(0, "#24080c"); bg.addColorStop(0.6, "#120407"); bg.addColorStop(1, "#060203");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // Perspective tactical grid + phosphor scanlines
  ctx.strokeStyle = "rgba(255, 78, 92, 0.13)"; ctx.lineWidth = 1.2;
  for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  const cx = W * 0.5, cy = H * 0.48;
  const pulse = 0.5 + 0.5 * Math.sin(t * 15);

  // Polar range rings & degree ticks + sweeping crimson radar beam with fading phosphor wake!
  ctx.save();
  ctx.translate(cx, cy);
  for (const rr of [150, 260, 370, 480]) {
    ctx.strokeStyle = "rgba(255, 92, 108, 0.18)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.stroke();
  }
  for (let d = 0; d < 36; d++) {
    const a = (d / 36) * Math.PI * 2;
    ctx.strokeStyle = "rgba(255, 130, 120, 0.3)"; ctx.lineWidth = d % 3 === 0 ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 358, Math.sin(a) * 358);
    ctx.lineTo(Math.cos(a) * (d % 3 === 0 ? 382 : 372), Math.sin(a) * (d % 3 === 0 ? 382 : 372));
    ctx.stroke();
  }
  // Rotating radar sweep sector
  const swA = t * 1.65;
  ctx.globalCompositeOperation = "screen";
  for (let s = 0; s < 14; s++) {
    ctx.fillStyle = `rgba(255, 58, 82, ${(1 - s / 14) * 0.09})`;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 470, swA - s * 0.055, swA - (s - 1) * 0.055); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Warm illuminated temporal globe cradling animated Steve, Peggy & baby James
  const gB = ctx.createRadialGradient(cx, cy, 18, cx, cy, 265);
  gB.addColorStop(0, "rgba(255, 238, 178, 0.94)");
  gB.addColorStop(0.45, "rgba(255, 150, 86, 0.50)");
  gB.addColorStop(0.78, "rgba(255, 38, 66, 0.24)");
  gB.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gB; ctx.beginPath(); ctx.arc(cx, cy, 265, 0, Math.PI * 2); ctx.fill();

  // Gently rocking tender family silhouette + floating golden memory dust inside the globe!
  const rock = Math.sin(t * 2.2) * 4;
  ctx.save();
  ctx.translate(cx, cy + rock);
  ctx.fillStyle = "#2b120b";
  ctx.beginPath(); ctx.ellipse(-52, -32, 24, 28, 0.18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-98, 95); ctx.quadraticCurveTo(-96, 8, -54, -4); ctx.quadraticCurveTo(-18, 4, -8, 95); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(48, -24, 22, 26, -0.18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(92, 95); ctx.quadraticCurveTo(92, 12, 52, 2); ctx.quadraticCurveTo(16, 10, 6, 95); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff2d4"; ctx.beginPath(); ctx.ellipse(0, 34, 34, 18, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4d2316"; ctx.beginPath(); ctx.arc(-14, 24, 12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Precision Clamping Mechanical Iris Brackets & Triple Crimson Crosshairs!
  const lockR = lerp(345, 208, easeOutCubic(u));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = `rgba(255, 58, 80, ${0.76 + 0.24 * pulse})`; ctx.lineWidth = 4.5;
  ctx.rotate(t * 1.05);
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(0, 0, lockR, a - 0.44, a + 0.44); ctx.stroke();
    // Mechanical clamping tooth pointing inward
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * (lockR + 22), Math.sin(a) * (lockR + 22)); ctx.lineTo(Math.cos(a) * (lockR - 14), Math.sin(a) * (lockR - 14)); ctx.stroke();
  }
  ctx.rotate(-t * 2.2);
  ctx.setLineDash([16, 12]); ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, 0, lockR + 42, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  // Pure graphic tactical signal-bar gauges flanking the radar (zero clutter text!)
  for (const side of [-1, 1]) {
    const gx = side < 0 ? 110 : W - 270;
    const gy = H * 0.34;
    ctx.fillStyle = "rgba(42, 10, 14, 0.55)";
    ctx.strokeStyle = "rgba(255, 88, 104, 0.35)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(gx, gy, 160, 220, 8); ctx.fill(); ctx.stroke();
    for (let b = 0; b < 8; b++) {
      const level = clamp(0.35 + 0.55 * Math.sin(t * 7 + b * 0.9 + side) + u * 0.35, 0.15, 1);
      ctx.fillStyle = b < 3 ? "rgba(255, 62, 84, 0.85)" : "rgba(255, 192, 92, 0.72)";
      ctx.fillRect(gx + 18, gy + 22 + b * 23, 124 * level, 11);
    }
  }
}

// ============================================================================
// SHOT P04c & P05: CATHEDRAL THRONE OF STORIES — YGGDRASIL VAULT + RUNIC THRONE + LOKI!
// ============================================================================
function renderLokiScene(ctx, u, t, lokiMouth, tight = false) {
  const zoom = tight ? lerp(1.28, 1.42, smoothstep(u)) : lerp(1.0, 1.12, smoothstep(u));
  ctx.save();
  ctx.translate(W * 0.5, tight ? H * 0.38 : H * 0.50);
  ctx.scale(zoom, zoom);
  ctx.translate(-W * 0.5, -(tight ? H * 0.38 : H * 0.50));

  // 1. Deep End-of-Time Emerald-Obsidian Sanctuary Backdrop + Parallax Stars
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.5, W * 0.76);
  bg.addColorStop(0, "#124d37"); bg.addColorStop(0.42, "#051b18"); bg.addColorStop(1, "#020508");
  ctx.fillStyle = bg; ctx.fillRect(-40, -40, W + 80, H + 80);
  drawCosmicStars(ctx, -300 - u * 260, t, "#8affca", 320, 5);

  // 2. Soaring Translucent Background Yggdrasil Cathedral Vault Boughs & Weeping Golden Willows!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let b = 0; b < 10; b++) {
    const side = b < 5 ? -1 : 1;
    const idx = b % 5;
    const archH = 120 + idx * 85;
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(44, 232, 152, 0.16)" : "rgba(255, 214, 112, 0.13)";
    ctx.lineWidth = 18 - idx * 2.4;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + side * (160 + idx * 35), H + 40);
    ctx.bezierCurveTo(W * 0.5 + side * (360 + idx * 70), H * 0.55, W * 0.5 + side * (560 + idx * 120), archH, W * 0.5 + side * (980 + idx * 80), archH - 120);
    ctx.stroke();
  }
  // Rotating Golden Astrolabe Sanctuary Halo directly behind the Obsidian Throne!
  const tx = W * 0.5, ty = H * 0.56;
  for (let r = 0; r < 2; r++) {
    ctx.save(); ctx.translate(tx, ty - 140); ctx.rotate(t * (r === 0 ? 0.12 : -0.18));
    ctx.strokeStyle = r === 0 ? "rgba(255, 224, 128, 0.34)" : "rgba(74, 255, 184, 0.28)";
    ctx.lineWidth = r === 0 ? 2.6 : 1.8;
    ctx.setLineDash(r === 0 ? [34, 14] : [14, 10]);
    ctx.beginPath(); ctx.arc(0, 0, 275 + r * 68, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // 3. Deeply Sculpted Beveled Obsidian & Gold Citadel Throne with Glowing Carved Norse Runes!
  const thG = ctx.createLinearGradient(tx - 245, ty - 355, tx + 245, ty + 320);
  thG.addColorStop(0, "#2b473a"); thG.addColorStop(0.45, "#0e1d18"); thG.addColorStop(1, "#030706");
  ctx.fillStyle = thG;
  ctx.beginPath();
  ctx.moveTo(tx - 220, ty + 380); ctx.lineTo(tx - 246, ty - 145); ctx.lineTo(tx - 172, ty - 318);
  ctx.lineTo(tx - 84, ty - 236); ctx.lineTo(tx, ty - 362); ctx.lineTo(tx + 84, ty - 236);
  ctx.lineTo(tx + 172, ty - 318); ctx.lineTo(tx + 246, ty - 145); ctx.lineTo(tx + 220, ty + 380);
  ctx.closePath(); ctx.fill();
  // Inner recessed beveled basalt panel + glowing gold trim & etched Asgardian Norse rune glyphs!
  ctx.strokeStyle = "rgba(238, 198, 102, 0.62)"; ctx.lineWidth = 3.2; ctx.stroke();
  ctx.strokeStyle = "rgba(68, 255, 178, 0.28)"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tx - 186, ty + 200); ctx.lineTo(tx - 204, ty - 128); ctx.lineTo(tx - 150, ty - 262);
  ctx.lineTo(tx, ty - 312); ctx.lineTo(tx + 150, ty - 262); ctx.lineTo(tx + 204, ty - 128); ctx.lineTo(tx + 186, ty + 200);
  ctx.stroke();
  // Pulsing carved procedural vector emerald Norse runes etched along both obsidian throne spires (zero font dependency!)
  ctx.save();
  ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 2;
  for (let r = 0; r < 5; r++) {
    const rAlpha = 0.28 + 0.28 * Math.sin(t * 2.2 + r * 1.1);
    ctx.strokeStyle = `rgba(92, 255, 190, ${rAlpha})`;
    for (const sx of [tx - 178, tx + 178]) {
      const ry = ty - 205 + r * 62;
      ctx.beginPath();
      if (r % 3 === 0) {
        // Othala-style diamond + legs
        ctx.moveTo(sx, ry - 10); ctx.lineTo(sx + 7, ry - 2); ctx.lineTo(sx - 6, ry + 10);
        ctx.moveTo(sx, ry - 10); ctx.lineTo(sx - 7, ry - 2); ctx.lineTo(sx + 6, ry + 10);
      } else if (r % 3 === 1) {
        // Algiz-style trident rune
        ctx.moveTo(sx, ry - 10); ctx.lineTo(sx, ry + 10);
        ctx.moveTo(sx - 7, ry - 8); ctx.lineTo(sx, ry); ctx.lineTo(sx + 7, ry - 8);
      } else {
        // Tiwaz-style spear arrow rune
        ctx.moveTo(sx, ry - 10); ctx.lineTo(sx, ry + 10);
        ctx.moveTo(sx - 7, ry - 2); ctx.lineTo(sx, ry - 10); ctx.lineTo(sx + 7, ry - 2);
      }
      ctx.stroke();
    }
  }
  ctx.restore();

  // 4. ARTICULATED LIP-SYNCED LOKI RIG!
  const hands = drawLokiRig(ctx, tx, ty - 20, t, lokiMouth, 0.15, 1.06);

  // 5. Foreground Undulating 3D Multi-Strand Luminous Timeline Rivers + Drifting Foreground Cosmic Spores!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 20; i++) {
    const side = i < 10 ? -1 : 1;
    const idx = i % 10;
    const hPt = side < 0 ? hands.leftHand : hands.rightHand;
    const spreadY = (idx - 4.5) * 58;
    const wave = Math.sin(t * 2.4 + i * 0.7) * 44;
    const c1x = hPt.x + side * 260, c1y = hPt.y + spreadY * 0.35 + wave;
    const c2x = hPt.x + side * 580, c2y = hPt.y + spreadY * 0.95 - wave;
    const ex = hPt.x + side * 1050, ey = hPt.y + spreadY * 1.42 + wave * 0.5;
    ctx.beginPath(); ctx.moveTo(hPt.x, hPt.y); ctx.bezierCurveTo(c1x, c1y, c2x, c2y, ex, ey);
    const isGold = i % 4 === 0;
    ctx.strokeStyle = isGold ? "#ffe48a" : "#3effaf";
    ctx.lineWidth = isGold ? 4.0 : 2.1;
    ctx.globalAlpha = 0.38 + 0.34 * Math.sin(t * 2.6 + i);
    ctx.stroke();

    const pf = (t * (0.45 + (i % 3) * 0.12) + i * 0.17) % 1;
    const inv = 1 - pf;
    const px = inv ** 3 * hPt.x + 3 * inv ** 2 * pf * c1x + 3 * inv * pf ** 2 * c2x + pf ** 3 * ex;
    const py = inv ** 3 * hPt.y + 3 * inv ** 2 * pf * c1y + 3 * inv * pf ** 2 * c2y + pf ** 3 * ey;
    ctx.fillStyle = "#ffffff"; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(px, py, isGold ? 3.5 : 2.4, 0, Math.PI * 2); ctx.fill();
  }
  // Soft bokeh foreground golden & emerald stardust motes floating in front of Loki's cloak!
  for (let m = 0; m < 36; m++) {
    const mx = ((hash(m * 17.3) * W + Math.sin(t * 0.6 + m) * 45) % W + W) % W;
    const my = ((hash(m * 29.1) * H - t * (16 + (m % 4) * 7)) % H + H) % H;
    ctx.fillStyle = m % 3 === 0 ? "rgba(255, 226, 134, 0.45)" : "rgba(104, 255, 198, 0.42)";
    ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2.8 + m);
    ctx.beginPath(); ctx.arc(mx, my, 1.8 + (m % 3) * 1.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// SHOT P05d: DEEPLY DETAILED 3D HOLOGRAPHIC EARTH-828 MASS-DISPLACEMENT SIM!
// ============================================================================
function renderShockwaveSim(ctx, u, t) {
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.48, 30, W * 0.5, H * 0.48, W * 0.72);
  bg.addColorStop(0, "#081c2b"); bg.addColorStop(0.55, "#040d15"); bg.addColorStop(1, "#020509");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  drawCosmicStars(ctx, -200, t, "#78d8ff", 220, 7);

  // Subtle holographic tactical grid background
  ctx.strokeStyle = "rgba(64, 198, 255, 0.08)"; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  const cx = W * 0.52, cy = H * 0.50;
  const r = 265;
  const cam = { x: 0, y: 0, z: -880, fov: 880, cx, cy };
  const spin = t * 0.28;

  // 1. Shaded Volumetric Atmospheric Fresnel Sphere Glow for Earth-828!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const atmoG = ctx.createRadialGradient(cx, cy, r * 0.55, cx, cy, r * 1.24);
  atmoG.addColorStop(0, "rgba(18, 96, 148, 0.24)");
  atmoG.addColorStop(0.74, "rgba(48, 206, 255, 0.34)");
  atmoG.addColorStop(0.86, "rgba(128, 240, 255, 0.52)");
  atmoG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = atmoG; ctx.beginPath(); ctx.arc(cx, cy, r * 1.24, 0, Math.PI * 2); ctx.fill();

  // Tilted 3D Orbital Inclination Rings with Moving Orbital Beacon Satellites!
  for (let ri = 0; ri < 2; ri++) {
    const rr = r * (1.35 + ri * 0.16);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ri === 0 ? -0.28 : 0.34);
    ctx.scale(1, 0.28);
    ctx.strokeStyle = ri === 0 ? "rgba(92, 224, 255, 0.34)" : "rgba(255, 198, 96, 0.30)";
    ctx.lineWidth = 2; ctx.setLineDash([22, 12]);
    ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    const sa = t * (ri === 0 ? 0.9 : -0.7) + ri * 2.1;
    ctx.fillStyle = ri === 0 ? "#a6f0ff" : "#ffe28a";
    ctx.beginPath(); ctx.arc(Math.cos(sa) * rr, Math.sin(sa) * rr, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 2. 3D Wireframe Longitude & Latitude Graticule
  ctx.strokeStyle = "rgba(84, 214, 255, 0.36)"; ctx.lineWidth = 1.5;
  for (let lon = 0; lon < 14; lon++) {
    const a = (lon / 14) * Math.PI + spin;
    ctx.beginPath();
    for (let lat = -16; lat <= 16; lat++) {
      const th = (lat / 16) * Math.PI * 0.5;
      const pr = project3D(rotX({ x: Math.cos(th) * Math.cos(a) * r, y: Math.sin(th) * r, z: Math.cos(th) * Math.sin(a) * r }, 0.28), cam);
      if (pr) { if (lat === -16) ctx.moveTo(pr.x, pr.y); else ctx.lineTo(pr.x, pr.y); }
    }
    ctx.stroke();
  }
  for (let lat = -3; lat <= 3; lat++) {
    const th = (lat / 4) * Math.PI * 0.5;
    const rr = Math.cos(th) * r, yy = Math.sin(th) * r;
    ctx.beginPath();
    for (let s = 0; s <= 40; s++) {
      const a = (s / 40) * Math.PI * 2;
      const pr = project3D(rotX({ x: Math.cos(a) * rr, y: yy, z: Math.sin(a) * rr }, 0.28), cam);
      if (pr) { if (s === 0) ctx.moveTo(pr.x, pr.y); else ctx.lineTo(pr.x, pr.y); }
    }
    ctx.stroke();
  }

  // 3. Projected 3D Holographic Continental Landmasses (Europe/Latveria glowing hot amber-crimson!)
  for (const pt of EARTH_CONTINENTS) {
    const a = pt.lon + spin;
    const raw = rotX({ x: Math.cos(pt.lat) * Math.cos(a) * r, y: -Math.sin(pt.lat) * r, z: Math.cos(pt.lat) * Math.sin(a) * r }, 0.28);
    if (raw.z > 40) continue; // back hemisphere faded/culled
    const pr = project3D(raw, cam);
    if (!pr) continue;
    const frontFade = clamp(1 - (raw.z + r) / (r * 1.45), 0.15, 0.95);
    ctx.fillStyle = pt.isTarget
      ? `rgba(255, 178, 86, ${0.82 * frontFade})`
      : `rgba(104, 240, 255, ${0.56 * frontFade})`;
    ctx.beginPath(); ctx.arc(pr.x, pr.y, pt.size * pr.scale, 0, Math.PI * 2); ctx.fill();
  }

  // 4. Source Node ("EARTH-616") -> Parabolic Incoming Temporal Mass Spike slamming "EARTH-828"!
  const srcX = W * 0.16, srcY = H * 0.28;
  ctx.fillStyle = "rgba(255, 224, 128, 0.85)";
  ctx.beginPath(); ctx.arc(srcX, srcY, 16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255, 224, 128, 0.55)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(srcX, srcY, 28 + Math.sin(t * 8) * 4, 0, Math.PI * 2); ctx.stroke();
  ctx.font = '700 15px "Inter", monospace'; ctx.fillStyle = "#ffe28a";
  ctx.fillText("EARTH-616", srcX - 42, srcY - 38);

  const hit = smoothstep(invLerp(0.10, 0.88, u));
  const ix = cx + 28, iy = cy - 98;
  const beamFrac = Math.min(1, hit * 1.45);
  const bx = lerp(srcX, ix, beamFrac), by = lerp(srcY, iy, beamFrac) - Math.sin(beamFrac * Math.PI) * 65;
  drawBolt(ctx, srcX, srcY, bx, by, 24, 12, Math.floor(t * 28), "#ffe896", 5.5, 22);
  drawBolt(ctx, srcX, srcY, bx, by, 40, 10, Math.floor(t * 28) + 9, "#ff6248", 2.4, 12);

  // Clean target reticle locked on Earth-828 (minimal essential label only!)
  ctx.strokeStyle = "rgba(255, 86, 104, 0.82)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ix, iy, 22, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ix + 26, iy - 10); ctx.lineTo(ix + 108, iy - 46); ctx.lineTo(ix + 220, iy - 46); ctx.stroke();
  ctx.font = '700 15px "Inter", monospace'; ctx.fillStyle = "#ff8494";
  ctx.fillText("EARTH-828", ix + 116, iy - 54);

  if (hit > 0.34) {
    const w = invLerp(0.34, 1.0, hit);
    for (let k = 0; k < 4; k++) {
      const rw = ((w + k * 0.24) % 1) * 460;
      ctx.strokeStyle = k % 2 ? `rgba(255, 68, 92, ${1 - rw / 460})` : `rgba(255, 214, 96, ${1 - rw / 460})`;
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.ellipse(ix, iy, rw, rw * 0.68, -0.25, 0, Math.PI * 2); ctx.stroke();
    }
    drawFeatheredFlare(ctx, ix, iy, 115 * w, "rgba(255,244,218,0.96)", "rgba(255,70,95,0.72)", w);
  }
  ctx.restore();
}

// ============================================================================
// SHOT P06: LOKI'S GOLDEN MERCY — 3D HELICAL GOLDEN RIBBONS & SHATTERING PRUNE RINGS!
// ============================================================================
function renderP06GoldenMercy(ctx, u, t, lokiMouth) {
  const bg = ctx.createRadialGradient(W * 0.56, H * 0.48, 30, W * 0.5, H * 0.5, W * 0.76);
  bg.addColorStop(0, "#2b200a"); bg.addColorStop(0.42, "#071a16"); bg.addColorStop(1, "#020508");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  drawCosmicStars(ctx, -300 - u * 400, t, "#ffe184", 290, 8);

  const orbX = W * 0.63, orbY = H * 0.49;
  const surge = smoothstep(invLerp(0.18, 0.92, u));

  // Soft swirling golden-emerald cosmic nebula waves bridging Loki to the family orb
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let n = 0; n < 5; n++) {
    const nx = lerp(W * 0.22, W * 0.78, n / 4);
    const ny = H * 0.48 + Math.sin(t * 0.9 + n) * 65;
    const ng = ctx.createRadialGradient(nx, ny, 10, nx, ny, 280);
    ng.addColorStop(0, n > 1 ? "rgba(255, 206, 86, 0.16)" : "rgba(44, 235, 152, 0.14)");
    ng.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(nx, ny, 280, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Heroic Loki on left third weaving golden fate + glowing spinning Norse runic casting mandala!
  const hands = drawLokiRig(ctx, W * 0.25, H * 0.56, t, lokiMouth, smoothstep(invLerp(0.08, 0.85, u)), 0.98);

  // Braided 3D Helical Golden Timeline Ribbons + Spinning Golden Arcane Seal at Loki's casting hand!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.save(); ctx.translate(hands.rightHand.x, hands.rightHand.y); ctx.rotate(t * 1.4);
  ctx.strokeStyle = "rgba(255, 226, 128, 0.55)"; ctx.lineWidth = 2; ctx.setLineDash([10, 6]);
  ctx.beginPath(); ctx.arc(0, 0, 56 + surge * 18, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(0, 0, 38 + surge * 12, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  for (let s = 0; s < 5; s++) {
    const wv = Math.sin(t * 3.5 + s * 1.4) * (24 + s * 10);
    ctx.beginPath();
    ctx.moveTo(hands.rightHand.x, hands.rightHand.y);
    ctx.bezierCurveTo(W * 0.42, H * 0.34 + wv, W * 0.52, H * 0.64 - wv, orbX, orbY);
    ctx.strokeStyle = s === 0 ? "#fff7d2" : (s % 2 ? "#ffd86e" : "#44ffad");
    ctx.lineWidth = s === 0 ? lerp(8, 16, surge) : 3.2;
    ctx.globalAlpha = s === 0 ? 0.95 : 0.62;
    ctx.stroke();
  }
  // Refracting Golden Crystal Protective Sphere + Orbital Mercy Halo Rings!
  const orbR = lerp(165, 310, surge);
  const og = ctx.createRadialGradient(orbX, orbY, 15, orbX, orbY, orbR);
  og.addColorStop(0, "rgba(255, 252, 228, 0.98)");
  og.addColorStop(0.36, "rgba(255, 208, 86, 0.60)");
  og.addColorStop(0.70, "rgba(245, 164, 48, 0.18)");
  og.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = og; ctx.beginPath(); ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2); ctx.fill();
  for (let r = 0; r < 2; r++) {
    ctx.save(); ctx.translate(orbX, orbY); ctx.rotate(t * (r === 0 ? 0.65 : -0.85)); ctx.scale(1, 0.34);
    ctx.strokeStyle = "rgba(255, 240, 176, 0.68)"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, lerp(148, 195, surge) + r * 26, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Tender sculpted family silhouette peacefully cradled inside the golden sphere
  ctx.save();
  ctx.translate(orbX, orbY + Math.sin(t * 2.1) * 4);
  ctx.fillStyle = "#2b120b";
  ctx.beginPath(); ctx.ellipse(-44, -28, 20, 24, 0.18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-84, 78); ctx.quadraticCurveTo(-82, 4, -46, -4); ctx.quadraticCurveTo(-16, 4, -6, 78); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(42, -20, 18, 22, -0.18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(80, 78); ctx.quadraticCurveTo(80, 8, 44, 0); ctx.quadraticCurveTo(14, 8, 4, 78); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff4d9"; ctx.beginPath(); ctx.ellipse(0, 26, 28, 15, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4d2316"; ctx.beginPath(); ctx.arc(-11, 18, 10, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Shattering 3D Beveled Crimson TVA Prune Ring Shards + Trailing Golden Embers!
  ctx.save();
  for (let s = 0; s < 42; s++) {
    const ang = (s / 42) * Math.PI * 2 + 0.25;
    const dist = lerp(135, 820, easeOutCubic(u)) * (0.68 + hash(s * 9.1) * 0.48);
    const px = orbX + Math.cos(ang) * dist;
    const py = orbY + Math.sin(ang) * dist;
    const sz = 8 + hash(s * 4.3) * 16;
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang + u * 4.5);
    ctx.fillStyle = s % 3 === 0 ? "rgba(255, 230, 138, 0.88)" : "rgba(255, 42, 72, 0.86)";
    ctx.beginPath(); ctx.moveTo(-sz, -sz * 0.42); ctx.lineTo(sz, 0); ctx.lineTo(-sz * 0.3, sz * 0.58); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255, 245, 215, 0.65)"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
  }
  if (u > 0.55) {
    const bu = smoothstep(invLerp(0.55, 1.0, u));
    ctx.globalCompositeOperation = "screen";
    drawBolt(ctx, orbX, orbY, W + 80, H * 0.36, 36, 12, Math.floor(t * 28), "#fff2b5", 11 * bu, 30);
    drawFeatheredFlare(ctx, orbX, orbY, 195 * bu + 55, "rgba(255,255,235,0.98)", "rgba(255,204,74,0.78)", bu);
  }
  ctx.restore();

  const exitFlash = smoothstep(invLerp(0.88, 1.0, u));
  if (exitFlash > 0.01) { ctx.fillStyle = `rgba(255, 246, 206, ${exitFlash})`; ctx.fillRect(0, 0, W, H); }
}

// ============================================================================
// SHOT P07: VOLUMETRIC 3D HEXAGONAL & SPIRAL HYPERSPACE RIFT TUNNEL!
// ============================================================================
function renderP07Hyperspace(ctx, u, t) {
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 20, W * 0.5, H * 0.5, W * 0.7);
  bg.addColorStop(0, "#1c362c"); bg.addColorStop(0.35, "#061414"); bg.addColorStop(1, "#020507");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  // Rotating faceted hexagonal & plasma warp tunnel rings!
  for (let i = 0; i < 42; i++) {
    const f = ((i / 42) + u * 2.9) % 1;
    const r = Math.pow(f, 2.05) * W * 0.88 + 14;
    const rot = u * 2.4 + i * 0.16;
    ctx.strokeStyle = i % 3 === 0 ? "#ffe282" : (i % 3 === 1 ? "#2effa0" : "#5ed4ff");
    ctx.lineWidth = 2 + f * 10;
    ctx.globalAlpha = Math.sin(f * Math.PI) * 0.86;
    ctx.beginPath();
    for (let v = 0; v <= 6; v++) {
      const a = (v / 6) * Math.PI * 2 + rot;
      const vx = W * 0.5 + Math.cos(a) * r * 1.24;
      const vy = H * 0.5 + Math.sin(a) * r * 0.76;
      if (v === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
    }
    ctx.stroke();
  }
  // High-speed longitudinal chromatic warp streaks + crackling conduit arcs!
  for (let s = 0; s < 110; s++) {
    const ang = (s / 110) * Math.PI * 2 + u * 0.75;
    const r1 = 38 + hash(s * 7.1) * 260;
    const r2 = r1 + 380 + hash(s * 13.7) * 620;
    ctx.strokeStyle = s % 3 === 0 ? "#fff4c2" : (s % 3 === 1 ? "#5effb4" : "#8ae0ff");
    ctx.lineWidth = 2.4; ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + Math.cos(ang) * r1, H * 0.5 + Math.sin(ang) * r1 * 0.7);
    ctx.lineTo(W * 0.5 + Math.cos(ang) * r2, H * 0.5 + Math.sin(ang) * r2 * 0.7);
    ctx.stroke();
  }
  drawFeatheredFlare(ctx, W * 0.5, H * 0.5, 165, "rgba(255,255,245,0.95)", "rgba(86,255,188,0.62)", 0.92);
  ctx.restore();

  const flash = Math.max(1 - smoothstep(invLerp(0, 0.2, u)), smoothstep(invLerp(0.76, 1.0, u)));
  if (flash > 0.01) { ctx.fillStyle = `rgba(255, 248, 218, ${flash})`; ctx.fillRect(0, 0, W, H); }
}

// ============================================================================
// SHOT P08: FEATURE-GRADE CARPATHIAN ALPS, GOTHIC CASTLE DOOM & SKY-WOUND DETONATION!
// ============================================================================
function renderP08Latveria(ctx, u, t) {
  const impactShake = u > 0.65 ? (u - 0.65) * 54 : 0;
  const sx = (hash(Math.floor(t * 60) * 5.3) - 0.5) * impactShake;
  const sy = (hash(Math.floor(t * 60) * 9.1) - 0.5) * impactShake;

  ctx.save();
  ctx.translate(sx, sy);

  const zoom = lerp(1.0, 1.24, smoothstep(u));
  ctx.translate(W * 0.48, H * 0.56);
  ctx.scale(zoom, zoom);
  ctx.translate(-W * 0.48, -H * 0.56);

  // 1. Deep Starry Winter Alpine Night Sky + Crescent Moon + Churning Storm Clouds!
  const skyG = ctx.createLinearGradient(0, 0, 0, H);
  skyG.addColorStop(0, "#07101c");
  skyG.addColorStop(0.42, "#0d2136");
  skyG.addColorStop(0.78, "#133046");
  skyG.addColorStop(1, "#060e16");
  ctx.fillStyle = skyG; ctx.fillRect(-40, -40, W + 80, H + 80);
  drawCosmicStars(ctx, -100, t * 0.5, "#cbeeff", 210, 9);

  // True transparent crescent moon inside soft winter atmospheric halo (no dark occluder circle!)
  const moonX = W * 0.83, moonY = H * 0.19;
  const moonG = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 110);
  moonG.addColorStop(0, "rgba(220, 240, 255, 0.32)"); moonG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = moonG; ctx.beginPath(); ctx.arc(moonX, moonY, 110, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff6de";
  ctx.beginPath();
  ctx.arc(moonX, moonY, 26, -Math.PI * 0.35, Math.PI * 0.72, false);
  ctx.bezierCurveTo(moonX + 10, moonY + 18, moonX + 18, moonY - 6, moonX + Math.cos(-Math.PI * 0.35) * 26, moonY + Math.sin(-Math.PI * 0.35) * 26);
  ctx.closePath(); ctx.fill();

  // Drifting layered Carpathian winter storm cloud banks
  for (let c = 0; c < 9; c++) {
    const cx0 = ((c * 280 + t * (12 + (c % 3) * 6)) % (W + 460)) - 230;
    const cy0 = 160 + (c % 3) * 62;
    const cg = ctx.createRadialGradient(cx0, cy0, 18, cx0, cy0, 220);
    cg.addColorStop(0, "rgba(38, 72, 102, 0.32)"); cg.addColorStop(1, "rgba(8, 18, 30, 0)");
    ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(cx0, cy0, 240, 68, 0, 0, Math.PI * 2); ctx.fill();
  }

  // 2. Multi-Plane Jagged Snow-Streaked Carpathian Mountain Ranges (True Alpine Ridge Geometry!)
  function drawAlpineRange(peaks, litCol, midCol, darkCol, snowAlpha) {
    for (const [px, py, wl, wr, h] of peaks) {
      // Left moonlit & sky-wound-lit slope
      const lg = ctx.createLinearGradient(px - wl, py + h, px, py);
      lg.addColorStop(0, midCol); lg.addColorStop(1, litCol);
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - wl * 0.45, py + h * 0.42);
      ctx.lineTo(px - wl * 0.72, py + h * 0.68);
      ctx.lineTo(px - wl, py + h);
      ctx.lineTo(px + wr * 0.14, py + h);
      ctx.lineTo(px + wr * 0.06, py + h * 0.48);
      ctx.closePath(); ctx.fill();

      // Right shadowed steep alpine crag face
      ctx.fillStyle = darkCol;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + wr * 0.06, py + h * 0.48);
      ctx.lineTo(px + wr * 0.14, py + h);
      ctx.lineTo(px + wr, py + h);
      ctx.lineTo(px + wr * 0.56, py + h * 0.52);
      ctx.closePath(); ctx.fill();

      // Bright glacial snowcap streaks clinging to the jagged upper ridge!
      ctx.fillStyle = `rgba(210, 238, 255, ${snowAlpha})`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - wl * 0.24, py + h * 0.24);
      ctx.lineTo(px - wl * 0.10, py + h * 0.19);
      ctx.lineTo(px - wl * 0.02, py + h * 0.29);
      ctx.lineTo(px + wr * 0.05, py + h * 0.21);
      ctx.closePath(); ctx.fill();
    }
  }
  // Distant misty blue Alps
  drawAlpineRange([[160, 395, 360, 340, 560], [540, 360, 380, 420, 600], [1020, 390, 390, 390, 560], [1460, 345, 420, 440, 620], [1820, 385, 360, 340, 580]], "#376082", "#1a354d", "#0c1c2c", 0.42);
  // Mid-ground dramatic snow-streaked Carpathian peaks
  drawAlpineRange([[280, 455, 380, 360, 540], [660, 430, 390, 350, 560], [1340, 415, 410, 400, 580], [1710, 465, 380, 360, 540]], "#284c69", "#13293d", "#081420", 0.34);

  // Soft valley mist band separating distant peaks from Castle Doom's cliff!
  const mistG = ctx.createLinearGradient(0, H * 0.62, 0, H * 0.85);
  mistG.addColorStop(0, "rgba(120, 184, 224, 0)"); mistG.addColorStop(0.5, "rgba(116, 182, 224, 0.16)"); mistG.addColorStop(1, "rgba(10, 24, 36, 0)");
  ctx.fillStyle = mistG; ctx.fillRect(0, H * 0.62, W, H * 0.25);

  // 3. Central Craggy Fortress Cliff + Arched Stone Viaduct Bridge + Gothic Castle Doom!
  const cx = W * 0.48, cy = H * 0.72;
  ctx.fillStyle = "#081420";
  ctx.beginPath();
  ctx.moveTo(cx - 560, H + 40); ctx.lineTo(cx - 320, cy + 48); ctx.lineTo(cx - 210, cy - 12);
  ctx.lineTo(cx + 210, cy - 12); ctx.lineTo(cx + 330, cy + 48); ctx.lineTo(cx + 580, H + 40);
  ctx.closePath(); ctx.fill();
  // Illuminated snow ledges along cliff crags
  ctx.fillStyle = "rgba(188, 228, 250, 0.28)";
  ctx.beginPath(); ctx.moveTo(cx - 320, cy + 48); ctx.lineTo(cx - 210, cy - 12); ctx.lineTo(cx - 125, cy + 32); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 150, cy - 6); ctx.lineTo(cx + 210, cy - 12); ctx.lineTo(cx + 295, cy + 38); ctx.closePath(); ctx.fill();

  // Arched Gothic Stone Viaduct Bridge with Flickering Warm Torchlight Braziers!
  ctx.fillStyle = "#0e2030";
  ctx.fillRect(cx - 420, cy - 26, 225, 16);
  for (let a = 0; a < 4; a++) {
    const bx = cx - 405 + a * 52;
    ctx.fillRect(bx, cy - 10, 12, 85);
    ctx.strokeStyle = "#19354d"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx - 374 + a * 52, cy + 4, 20, Math.PI, 0); ctx.stroke();
    // Tiny flickering golden torch brazier perched atop each stone viaduct pier!
    const fl = 0.75 + 0.25 * Math.sin(t * 14 + a * 2.3);
    const tg = ctx.createRadialGradient(bx + 6, cy - 34, 1, bx + 6, cy - 34, 22 * fl);
    tg.addColorStop(0, "rgba(255, 232, 152, 0.95)"); tg.addColorStop(0.5, "rgba(255, 148, 48, 0.35)"); tg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(bx + 6, cy - 34, 22 * fl, 0, Math.PI * 2); ctx.fill();
  }

  // Multi-Tiered Gothic Fortress Keep, Crenellated Battlements, Flying Buttresses & Spires!
  ctx.fillStyle = "#102334"; ctx.fillRect(cx - 190, cy - 76, 380, 78);
  ctx.fillStyle = "#162f45"; ctx.fillRect(cx - 146, cy - 130, 292, 58);
  // Crenellated castle merlons along wall top
  for (let mx = cx - 186; mx < cx + 186; mx += 18) ctx.fillRect(mx, cy - 86, 10, 12);
  // Flying buttresses flanking the keep
  ctx.strokeStyle = "#1c3a54"; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 186, cy - 18); ctx.quadraticCurveTo(cx - 165, cy - 92, cx - 132, cy - 118);
  ctx.moveTo(cx + 186, cy - 18); ctx.quadraticCurveTo(cx + 165, cy - 92, cx + 132, cy - 118);
  ctx.stroke();

  const spires = [
    [-194, -158, 36, 158, 62], [-134, -224, 44, 224, 86], [-64, -176, 34, 176, 56],
    [82, -196, 40, 196, 70], [148, -150, 36, 150, 56]
  ];
  for (const [dx, dy, tw, th, sh] of spires) {
    ctx.fillStyle = "#12283a"; ctx.fillRect(cx + dx, cy + dy, tw, th);
    ctx.fillStyle = "#224561"; ctx.fillRect(cx + dx, cy + dy, tw * 0.36, th); // moonlit facet
    ctx.beginPath(); ctx.moveTo(cx + dx - 6, cy + dy); ctx.lineTo(cx + dx + tw * 0.5, cy + dy - sh); ctx.lineTo(cx + dx + tw + 6, cy + dy); ctx.closePath(); ctx.fill();
    // Pointed iron lightning finial atop every spire
    ctx.strokeStyle = "#8bc8e8"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx + dx + tw * 0.5, cy + dy - sh); ctx.lineTo(cx + dx + tw * 0.5, cy + dy - sh - 18); ctx.stroke();
    // Glowing warm Gothic lancet windows
    ctx.fillStyle = "rgba(255, 212, 124, 0.90)";
    ctx.fillRect(cx + dx + tw * 0.42, cy + dy + 28, 5, 22);
    ctx.fillRect(cx + dx + tw * 0.42, cy + dy + 66, 5, 22);
  }
  // Glowing Gothic Cathedral Rose Window below the dome!
  ctx.fillStyle = "rgba(255, 216, 134, 0.85)";
  ctx.beginPath(); ctx.arc(cx + 12, cy - 42, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#0e2030"; ctx.lineWidth = 2; ctx.stroke();

  // 4. Victor's Intricate Ribbed Glass Quantum Observatory Dome with Multi-Ring Reactor Core!
  const domeX = cx + 12, domeY = cy - 126;
  const domeBoom = smoothstep(invLerp(0.75, 0.99, u));
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const dG = ctx.createRadialGradient(domeX, domeY, 10, domeX, domeY, lerp(175, 980, domeBoom));
  dG.addColorStop(0, domeBoom > 0.15 ? "rgba(255,255,255,1)" : "rgba(190, 252, 255, 0.98)");
  dG.addColorStop(0.32, domeBoom > 0.15 ? "rgba(85, 255, 175, 0.92)" : "rgba(46, 210, 255, 0.62)");
  dG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = dG; ctx.beginPath(); ctx.arc(domeX, domeY, lerp(175, 980, domeBoom), 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.fillStyle = domeBoom > 0.15 ? "#ccffe8" : "#8aefff";
  ctx.beginPath(); ctx.arc(domeX, domeY + 12, 62, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(domeX, domeY - 12, 38, 10, Math.sin(t * 4) * 0.4, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(domeX, domeY - 12, 26, 8, -Math.cos(t * 5) * 0.6, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(8, 26, 38, 0.80)"; ctx.lineWidth = 2.6;
  for (const rx of [-38, -14, 14, 38]) {
    ctx.beginPath(); ctx.ellipse(domeX, domeY + 12, Math.abs(rx), 62, 0, Math.PI, 0); ctx.stroke();
  }

  // 5. Snowy Medieval Alpine Village Cottages (warm lit windows + rising chimney smoke!) + 115 Pine Trees!
  for (const c of VILLAGE_COTTAGES) {
    ctx.fillStyle = "#0b1a28"; ctx.fillRect(c.x, c.y, c.w, c.h);
    ctx.fillStyle = "#cce8fa"; // snowy pitched roof!
    ctx.beginPath(); ctx.moveTo(c.x - 4, c.y); ctx.lineTo(c.x + c.w * 0.5, c.y - c.h * 0.72); ctx.lineTo(c.x + c.w + 4, c.y); ctx.closePath(); ctx.fill();
    if (c.lit) {
      ctx.fillStyle = "rgba(255, 210, 122, 0.92)";
      ctx.fillRect(c.x + c.w * 0.28, c.y + c.h * 0.35, 4.5, 5);
      if (c.w > 30) ctx.fillRect(c.x + c.w * 0.62, c.y + c.h * 0.35, 4.5, 5);
      // Curling wisps of chimney smoke
      ctx.strokeStyle = "rgba(180, 215, 240, 0.16)"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(c.x + c.w * 0.7, c.y - c.h * 0.5);
      ctx.quadraticCurveTo(c.x + c.w * 0.7 + Math.sin(t * 2 + c.smokePhase) * 8, c.y - c.h * 1.4, c.x + c.w * 0.7 + 12, c.y - c.h * 2.2);
      ctx.stroke();
    }
  }
  for (const p of ALPINE_PINES) {
    ctx.fillStyle = "#06111b";
    ctx.beginPath(); ctx.moveTo(p.x, p.y - p.h); ctx.lineTo(p.x - p.h * 0.34, p.y); ctx.lineTo(p.x + p.h * 0.34, p.y); ctx.closePath(); ctx.fill();
    if (p.snow) {
      ctx.fillStyle = "rgba(192, 228, 250, 0.22)";
      ctx.beginPath(); ctx.moveTo(p.x, p.y - p.h); ctx.lineTo(p.x - p.h * 0.20, p.y - p.h * 0.48); ctx.lineTo(p.x + p.h * 0.14, p.y - p.h * 0.52); ctx.closePath(); ctx.fill();
    }
  }

  // 6. CATACLYSMIC JAGGED GOLDEN-EMERALD SKY WOUND & ATMOSPHERIC SHOCKWAVE CONE!
  const riftX = W * 0.58, riftY = H * 0.18;
  const riftOpen = easeOutExpo(invLerp(0.05, 0.36, u));
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  if (riftOpen > 0.01) {
    const rg = ctx.createRadialGradient(riftX, riftY, 15, riftX, riftY, 620 * riftOpen);
    rg.addColorStop(0, "rgba(255, 252, 230, 0.98)");
    rg.addColorStop(0.24, "rgba(255, 202, 74, 0.66)");
    rg.addColorStop(0.55, "rgba(42, 252, 154, 0.28)");
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(riftX, riftY, 620 * riftOpen, 0, Math.PI * 2); ctx.fill();

    const rx1 = riftX - 320 * riftOpen, ry1 = riftY + 86 * riftOpen;
    const rx2 = riftX + 320 * riftOpen, ry2 = riftY - 86 * riftOpen;
    drawBolt(ctx, rx1, ry1, rx2, ry2, 44, 14, 88, "#fff9e4", 10, 32);
    drawBolt(ctx, rx1, ry1, rx2, ry2, 32, 12, 144 + Math.floor(t * 22), "#ffcb4c", 4.5, 20);
    drawBolt(ctx, rx1, ry1, rx2, ry2, 26, 10, 210 + Math.floor(t * 26), "#3dffaa", 3.5, 16);
  }
  const waveU = easeInCubic(invLerp(0.18, 0.88, u));
  if (waveU > 0.01) {
    const rad = lerp(40, 780, waveU);
    const wg = ctx.createRadialGradient(riftX, riftY, rad * 0.72, riftX, riftY, rad);
    wg.addColorStop(0, "rgba(0,0,0,0)"); wg.addColorStop(0.75, "rgba(64, 255, 168, 0.28)");
    wg.addColorStop(0.94, "rgba(255, 224, 120, 0.80)"); wg.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(riftX, riftY, rad, 0, Math.PI * 2); ctx.fill();
    if (waveU > 0.36) {
      const reach = smoothstep(invLerp(0.36, 0.84, waveU));
      drawBolt(ctx, riftX, riftY, lerp(riftX, domeX, reach), lerp(riftY, domeY, reach), 55, 14, Math.floor(t * 30), "#fff6cc", 7, 28);
      drawBolt(ctx, riftX - 40, riftY + 12, lerp(riftX - 40, domeX - 15, reach), lerp(riftY + 12, domeY, reach), 42, 11, Math.floor(t * 30) + 7, "#3dffaa", 4, 18);
    }
  }
  ctx.restore();

  // Wind-driven 3D blizzard snow flurries in foreground
  ctx.fillStyle = "rgba(232, 248, 255, 0.78)";
  for (let f = 0; f < 105; f++) {
    const speed = 175 + hash(f * 3.1) * 210;
    const fx = ((hash(f * 13.7) * W + t * speed) % (W + 80)) - 40;
    const fy = ((hash(f * 29.3) * H + t * (65 + hash(f * 5.9) * 75)) % (H + 40)) - 20;
    ctx.beginPath(); ctx.arc(fx, fy, 1.3 + hash(f * 7.3) * 2.6, 0, Math.PI * 2); ctx.fill();
  }

  const flash = Math.max((1 - smoothstep(invLerp(0, 0.12, u))) * 0.85, smoothstep(invLerp(0.86, 1.0, u)));
  if (flash > 0.01) { ctx.fillStyle = `rgba(238, 255, 246, ${flash})`; ctx.fillRect(-40, -40, W + 80, H + 80); }
  ctx.restore();
}

// ============================================================================
// SHOT P09: MOLTEN FORGE TITLE SMASH — GOTHIC FORGE ARCH, 3D DOOM BUST & STEEL TITLE!
// ============================================================================
function renderP09TitleSmash(ctx, u, t) {
  const hitRecoil = Math.exp(-u * 13) * 32;
  const rx = (hash(Math.floor(t * 60) * 11.3) - 0.5) * hitRecoil;
  const ry = (hash(Math.floor(t * 60) * 19.7) - 0.5) * hitRecoil;

  ctx.save();
  ctx.translate(rx, ry);

  // Deep Emerald-and-Molten-Forge Cathedral Backdrop!
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.44, 40, W * 0.5, H * 0.5, W * 0.72);
  bg.addColorStop(0, "#174b34"); bg.addColorStop(0.38, "#071d15");
  bg.addColorStop(0.78, "#030807"); bg.addColorStop(1, "#010202");
  ctx.fillStyle = bg; ctx.fillRect(-40, -40, W + 80, H + 80);

  // Subtle Gothic Latverian Iron Cathedral Arches & Glowing Molten Forge Furnace Hearth Below!
  ctx.strokeStyle = "rgba(44, 130, 92, 0.20)"; ctx.lineWidth = 10;
  for (let a = 0; a < 3; a++) {
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.62, 420 + a * 185, Math.PI, 0); ctx.stroke();
  }
  const hearthG = ctx.createRadialGradient(W * 0.5, H * 0.96, 20, W * 0.5, H * 0.96, 620);
  hearthG.addColorStop(0, "rgba(255, 140, 34, 0.34)");
  hearthG.addColorStop(0.45, "rgba(185, 62, 16, 0.14)");
  hearthG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = hearthG; ctx.fillRect(-40, H * 0.45, W + 80, H * 0.6);

  // Rolling volumetric emerald & amber forge smoke clouds drifting behind Doom!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let sm = 0; sm < 9; sm++) {
    const sx = W * (0.12 + sm * 0.10) + Math.sin(t * 0.6 + sm) * 48;
    const sy = H * (0.34 + (sm % 3) * 0.18) - u * 44;
    const sg = ctx.createRadialGradient(sx, sy, 20, sx, sy, 280);
    sg.addColorStop(0, sm % 3 === 0 ? "rgba(255, 152, 54, 0.12)" : "rgba(32, 195, 118, 0.19)");
    sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 280, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // HEROIC 3D-SCULPTED DOCTOR DOOM BUST + CRACKLING ARCANE EMERALD LIGHTNING ON SHOULDERS!
  const bustAlpha = smoothstep(invLerp(0.06, 0.45, u));
  if (bustAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = bustAlpha;
    drawDoomBust3D(ctx, W * 0.5, H * 0.49, t, smoothstep(invLerp(0.18, 0.58, u)), lerp(0.92, 1.06, smoothstep(u)));
    if (u > 0.25) {
      ctx.globalCompositeOperation = "screen";
      drawBolt(ctx, W * 0.30, H * 0.68, W * 0.38, H * 0.56, 22, 7, Math.floor(t * 20), "rgba(86, 255, 182, 0.65)", 2.2, 12);
      drawBolt(ctx, W * 0.70, H * 0.68, W * 0.62, H * 0.56, 22, 7, Math.floor(t * 20) + 19, "rgba(86, 255, 182, 0.65)", 2.2, 12);
    }
    ctx.restore();
  }

  // 3D Extruded Forged Steel Title Card: "RISE OF DR. DOOM"
  const slam = easeOutExpo(invLerp(0.0, 0.22, u));
  const titleScale = lerp(2.2, 1.0, slam) * (1 + u * 0.04);
  const titleAlpha = smoothstep(invLerp(0.0, 0.12, u));
  const titleY = H * 0.69;

  ctx.save();
  ctx.translate(W * 0.5, titleY);
  ctx.scale(titleScale, titleScale);
  ctx.globalAlpha = titleAlpha;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = '900 126px "Cinzel", "Trajan Pro", Georgia, serif';

  const titleStr = "RISE OF DR. DOOM";
  for (let d = 14; d >= 1; d--) {
    ctx.fillStyle = d > 10 ? "rgba(2, 12, 8, 0.96)" : `rgb(${15 + d * 2}, ${24 + d * 2}, ${20 + d * 2})`;
    ctx.fillText(titleStr, 0, d * 1.45);
  }
  const sweepX = lerp(-940, 940, smoothstep(invLerp(0.16, 0.88, u)));
  const faceG = ctx.createLinearGradient(sweepX - 280, -75, sweepX + 280, 75);
  faceG.addColorStop(0, "#758c84"); faceG.addColorStop(0.35, "#cfe4dc");
  faceG.addColorStop(0.5, "#ffffff"); faceG.addColorStop(0.65, "#9cf7c8"); faceG.addColorStop(1, "#5d726b");
  ctx.fillStyle = faceG;
  ctx.shadowColor = "rgba(42, 255, 152, 0.62)"; ctx.shadowBlur = 32;
  ctx.fillText(titleStr, 0, 0);
  ctx.strokeStyle = "rgba(225, 255, 240, 0.82)"; ctx.lineWidth = 2.2;
  ctx.strokeText(titleStr, 0, 0);
  ctx.restore();

  // Wide-tracked subtitle
  const subA = smoothstep(invLerp(0.28, 0.56, u));
  if (subA > 0.01) {
    ctx.save();
    ctx.globalAlpha = subA;
    const bandG = ctx.createLinearGradient(W * 0.25, H * 0.815, W * 0.75, H * 0.815);
    bandG.addColorStop(0, "rgba(0,0,0,0)"); bandG.addColorStop(0.5, "rgba(2,10,7,0.78)"); bandG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bandG; ctx.fillRect(W * 0.25, H * 0.785, W * 0.5, 52);

    ctx.textAlign = "center";
    ctx.font = '700 26px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.fillStyle = "#c8ffe2"; ctx.shadowColor = "rgba(0, 0, 0, 1)"; ctx.shadowBlur = 18;
    ctx.fillText("T H E   B R I D G E   T O   D O O M S D A Y", W * 0.5, H * 0.815);

    const lineW = 210 * subA;
    ctx.strokeStyle = "rgba(145, 255, 200, 0.72)"; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 375 - lineW, H * 0.815 - 7); ctx.lineTo(W * 0.5 - 375, H * 0.815 - 7);
    ctx.moveTo(W * 0.5 + 375, H * 0.815 - 7); ctx.lineTo(W * 0.5 + 375 + lineW, H * 0.815 - 7);
    ctx.stroke();
    ctx.restore();
  }

  // 260 Blazing Molten Orange & Emerald Forge Sparks
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const sp of FORGE_SPARKS) {
    const dt = u * 4.45 - sp.delay;
    if (dt < 0) continue;
    const x = W * 0.5 + sp.x0 * 0.55 + sp.vx * dt;
    const y = H * 0.65 + sp.y0 * 0.45 + sp.vy * dt + 260 * dt * dt;
    const life = clamp(1 - dt / 3.3, 0, 1);
    if (life <= 0.02 || x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
    ctx.globalAlpha = life * 0.96;
    ctx.strokeStyle = sp.isGreen ? "#5bffb2" : "#ffbe4f";
    ctx.lineWidth = sp.size;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - sp.vx * 0.028, y - (sp.vy + 520 * dt) * 0.028); ctx.stroke();
  }
  ctx.restore();

  const anvilFlash = Math.exp(-u * 9.5) * 0.95;
  if (anvilFlash > 0.01) drawFeatheredFlare(ctx, W * 0.5, titleY, 240 * anvilFlash + 70, "rgba(255,255,255,0.98)", "rgba(85,255,175,0.7)", anvilFlash);
  const fadeOut = smoothstep(invLerp(0.86, 1.0, u));
  if (fadeOut > 0.01) { ctx.fillStyle = `rgba(0,0,0,${fadeOut})`; ctx.fillRect(-40, -40, W + 80, H + 80); }
  ctx.restore();
}

// ============================================================================
// MAIN 100%-CODE PROLOGUE DISPATCHER (16 FAST-PACED ARTICULATED ANIMATION CUTS!)
// ============================================================================
export function renderPrologueCodeFrame(ctx, t, timeline, envelopes) {
  const shots = timeline.shots;
  let active = shots[shots.length - 1];
  for (const s of shots) {
    if (t >= s.start && t < s.end) { active = s; break; }
  }
  const u = invLerp(active.start, active.end, t);
  const obMouth = sampleEnv(envelopes, "ob", t);
  const lokiMouth = sampleEnv(envelopes, "loki", t);
  let subLabel = active.name;

  if (active.id === "P01") {
    renderYggdrasil3D(ctx, u, t, false);
  } else if (active.id === "P02") {
    renderYggdrasil3D(ctx, u, t, true);
  } else if (active.id === "P03") {
    const c02 = timeline.cues.find((c) => c.id === "C02");
    renderP03Parlor(ctx, u, t, active.start, c02 ? c02.start : active.end - 1.4);
  } else if (active.id === "P04") {
    if (u < 0.27) {
      renderTVARoom(ctx, u / 0.27, t, obMouth, false);
      subLabel = "P04a · TVA Control (O.B. Lip-Synced)";
    } else if (u < 0.54) {
      renderTVARadar(ctx, (u - 0.27) / 0.27, t);
      subLabel = "P04b · Prune-Lock Radar (Animated)";
    } else if (u < 0.77) {
      renderLokiScene(ctx, (u - 0.54) / 0.23, t, lokiMouth, true);
      subLabel = "P04c · Loki Listening (Reaction)";
    } else {
      renderTVARoom(ctx, (u - 0.77) / 0.23, t, obMouth, true);
      subLabel = "P04d · O.B. Close-Up (Lip-Synced)";
    }
  } else if (active.id === "P05") {
    if (u < 0.58) {
      renderLokiScene(ctx, u / 0.58, t, lokiMouth, false);
      subLabel = "P05a · Loki Speaking on Throne";
    } else {
      renderLokiScene(ctx, (u - 0.58) / 0.42, t, lokiMouth, true);
      subLabel = "P05b · Loki Vow Close-Up";
    }
  } else if (active.id === "P05b") {
    if (u < 0.50) {
      renderTVARoom(ctx, u / 0.50, t, obMouth, true);
      subLabel = "P05c · O.B. Shockwave Warning";
    } else {
      renderShockwaveSim(ctx, (u - 0.50) / 0.50, t);
      subLabel = "P05d · 3D Earth-828 Shockwave Sim";
    }
  } else if (active.id === "P06") {
    renderP06GoldenMercy(ctx, u, t, lokiMouth);
  } else if (active.id === "P07") {
    renderP07Hyperspace(ctx, u, t);
  } else if (active.id === "P08") {
    renderP08Latveria(ctx, u, t);
  } else {
    renderP09TitleSmash(ctx, u, t);
  }

  drawCinemaPost(ctx, t, timeline, { letterbox: 86, showWatermark: true, locator: null });
  return { ...active, displayName: subLabel };
}
