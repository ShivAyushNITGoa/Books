// ACT II SCULPTED PROCEDURAL CHARACTER & PROP RIGS — CINEMA V4 (MCU DOOMSDAY ARMOR + MASK RITUAL!)
// Authentic 2026 MCU *Avengers: Doomsday* Doctor Doom Armor:
//   - Heavily engraved silver/gunmetal Latverian filigree chestplate & fluted pauldrons
//   - Weathered antique-bronze lower abdomen armor plate above waist
//   - Deep forest-green hexagonal-weave hooded cloak & fitted tunic
//   - Twin ornate circular embossed shoulder medallions + sculpted draped metal chain clasp
//   - Wide chunky medieval leather belt with ornate squared rectangular crest buckle
//   - Translucent emerald flame + black arcane krackle energy (ZERO rings/circles around Doom!)
// Ultra-detailed Beat 03 Mask-Wearing Ritual showing scarred Victor sealing the white-hot iron mask!

import { clamp, lerp, smoothstep, hash } from "./cinema-engine.js?v=locked-v8";

// Helper: Sculpted Metal Link Chain Curve (Used for MCU Cloak Clasp!)
function drawMetalChainCurve(ctx, x1, y1, cx, cy, x2, y2, links = 14) {
  for (let i = 0; i <= links; i++) {
    const u = i / links;
    const inv = 1 - u;
    const px = inv * inv * x1 + 2 * inv * u * cx + u * u * x2;
    const py = inv * inv * y1 + 2 * inv * u * cy + u * u * y2;
    const tx = 2 * inv * (cx - x1) + 2 * u * (x2 - cx);
    const ty = 2 * inv * (cy - y1) + 2 * u * (y2 - cy);
    const ang = Math.atan2(ty, tx);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.strokeStyle = i % 2 === 0 ? "#dce6ec" : "#8b9aa4";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, i % 2 === 0 ? 9.5 : 5.5, i % 2 === 0 ? 5.2 : 3.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

// Helper: Subtle Hexagonal Fabric Weave Overlay (MCU *Avengers: Doomsday* Cloak & Tunic!)
function drawHexWeaveOverlay(ctx, xMin, yMin, xMax, yMax, step = 18, alpha = 0.11) {
  ctx.save();
  ctx.strokeStyle = `rgba(110, 210, 155, ${alpha})`;
  ctx.lineWidth = 1.0;
  const r = step * 0.56;
  const dy = step * 0.86;
  for (let row = 0, y = yMin; y < yMax; row++, y += dy) {
    const xOff = (row % 2) * (step * 0.5);
    for (let x = xMin + xOff; x < xMax; x += step) {
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
        const hx = x + Math.cos(a) * r, hy = y + Math.sin(a) * r;
        if (k === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
      }
      ctx.closePath(); ctx.stroke();
    }
  }
  ctx.restore();
}

// ============================================================================
// 1. ICONIC MCU *AVENGERS: DOOMSDAY* SILVER IRON MASK (White-Hot -> Brushed Silver-Steel)
// Angular expressionless brow, sculpted nose bridge, recessed cheeks, Latverian filigree,
// vertical grille vents, crisp temple rivets!
// ============================================================================
export function drawWhiteHotIronMask(ctx, cx, cy, t, heat = 1.0, scale = 1.0, showTongs = false) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Heavy Forged Iron Scissor Tongs Gripping Upper Temple Rim (Beat 02)
  if (showTongs) {
    ctx.save();
    ctx.rotate(-0.46 + Math.sin(t * 2.1) * 0.015);
    const tG = ctx.createLinearGradient(-340, -25, 0, 25);
    tG.addColorStop(0, "#0e1015"); tG.addColorStop(0.62, "#3c4550"); tG.addColorStop(1, "#ffa24c");
    ctx.fillStyle = tG;
    ctx.beginPath();
    ctx.moveTo(-380, -32); ctx.lineTo(-108, -18); ctx.lineTo(-42, -52); ctx.lineTo(-32, -40);
    ctx.lineTo(-98, -5); ctx.lineTo(-380, -14); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-372, 24); ctx.lineTo(-104, 12); ctx.lineTo(-42, 36); ctx.lineTo(-32, 24);
    ctx.lineTo(-96, 0); ctx.lineTo(-372, 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255, 206, 132, 0.42)"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = "#94a4b2";
    ctx.beginPath(); ctx.arc(-104, -2, 11.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#161b22"; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.restore();
  }

  // Incandescent Radiant Aura When Molten White-Hot
  if (heat > 0.06) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const glow = ctx.createRadialGradient(0, -10, 14, 0, 0, 235);
    glow.addColorStop(0, `rgba(255, 253, 236, ${heat * 0.92})`);
    glow.addColorStop(0.30, `rgba(255, 144, 34, ${heat * 0.65})`);
    glow.addColorStop(0.68, `rgba(205, 52, 10, ${heat * 0.26})`);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 235, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Sculpted Angular MCU Doctor Doom Silver Mask Silhouette
  const drawMaskPath = () => {
    ctx.beginPath();
    ctx.moveTo(0, -109);
    ctx.bezierCurveTo(64, -109, 85, -68, 83, -14);
    ctx.lineTo(75, 45); ctx.lineTo(46, 89); ctx.lineTo(0, 115);
    ctx.lineTo(-46, 89); ctx.lineTo(-75, 45); ctx.lineTo(-83, -14);
    ctx.bezierCurveTo(-85, -68, -64, -109, 0, -109);
    ctx.closePath();
  };

  const cCore = heat > 0.55 ? "#fff9e4" : (heat > 0.15 ? "#ffb458" : "#d8e3ea");
  const cMid  = heat > 0.55 ? "#ff902a" : (heat > 0.15 ? "#7a4c32" : "#778791");
  const cEdge = heat > 0.55 ? "#751e06" : (heat > 0.15 ? "#2b1914" : "#273138");

  const mG = ctx.createRadialGradient(-24, -40, 10, 0, 8, 134);
  mG.addColorStop(0, cCore); mG.addColorStop(0.50, cMid); mG.addColorStop(1, cEdge);
  drawMaskPath(); ctx.fillStyle = mG; ctx.fill();

  // Clipped Internal Sculpted Metal Facets, Latverian Micro-Engraving & Brushed Steel Grain
  ctx.save();
  drawMaskPath(); ctx.clip();

  // Dramatic 3D terminator shadow plane along right side
  const shG = ctx.createLinearGradient(-4, 0, 92, 0);
  shG.addColorStop(0, "rgba(0,0,0,0)");
  shG.addColorStop(0.08, "rgba(8, 12, 16, 0.34)");
  shG.addColorStop(0.76, "rgba(6, 10, 14, 0.52)");
  shG.addColorStop(1, "rgba(0,0,0,0.68)");
  ctx.fillStyle = shG; ctx.fillRect(0, -115, 96, 235);

  // Sculpted Sunken Cheek Hollows (Menacing Metallic Jawline!)
  ctx.fillStyle = heat > 0.4 ? "rgba(110, 24, 4, 0.34)" : "rgba(10, 16, 22, 0.45)";
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 82, -2); ctx.lineTo(s * 34, 16); ctx.lineTo(s * 44, 64); ctx.lineTo(s * 74, 48);
    ctx.closePath(); ctx.fill();
  }

  // Sharp Central Nasal Crest & Specular Brow Highlight
  ctx.fillStyle = heat > 0.4 ? "rgba(255,255,238,0.52)" : "rgba(242, 250, 255, 0.36)";
  ctx.beginPath();
  ctx.moveTo(-4, -98); ctx.lineTo(0, -98); ctx.lineTo(0, 18); ctx.lineTo(-11, 11);
  ctx.closePath(); ctx.fill();

  // Fine Brushed Steel Micro-Grain
  ctx.strokeStyle = heat > 0.4 ? "rgba(255,240,185,0.16)" : "rgba(220, 238, 248, 0.08)";
  ctx.lineWidth = 1.0;
  for (let y = -96; y <= 98; y += 6.5) {
    ctx.beginPath(); ctx.moveTo(-84, y); ctx.lineTo(84, y); ctx.stroke();
  }

  // Subtle Latverian Forehead Filigree Engraving on MCU Cooled Silver Mask
  if (heat > 0.45) {
    ctx.strokeStyle = `rgba(255, 250, 210, ${heat * 0.45})`; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-58, -68); ctx.lineTo(-42, -52); ctx.lineTo(-26, -58);
    ctx.moveTo(54, -44); ctx.lineTo(36, -34); ctx.lineTo(44, -18);
    ctx.stroke();
  } else {
    ctx.strokeStyle = "rgba(235, 246, 255, 0.22)"; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-42, -74); ctx.lineTo(0, -86); ctx.lineTo(42, -74);
    ctx.moveTo(-30, -64); ctx.lineTo(0, -72); ctx.lineTo(30, -64);
    ctx.stroke();
    // Subtle emerald ambient bounce under chin
    const emRim = ctx.createLinearGradient(0, 42, 0, 115);
    emRim.addColorStop(0, "rgba(48, 255, 168, 0)"); emRim.addColorStop(1, "rgba(48, 255, 168, 0.22)");
    ctx.fillStyle = emRim; ctx.fillRect(-90, 42, 180, 78);
  }
  ctx.restore();

  drawMaskPath();
  ctx.strokeStyle = heat > 0.5 ? "#ffeba8" : "#98abb6"; ctx.lineWidth = 2.6; ctx.stroke();

  // Heavy Scowling Brow Plate & Cheek Seam Lines
  ctx.strokeStyle = heat > 0.5 ? "rgba(255,244,195,0.88)" : "#c2d2dc"; ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-78, -28); ctx.lineTo(-16, -12); ctx.lineTo(0, -34); ctx.lineTo(16, -12); ctx.lineTo(78, -28);
  ctx.moveTo(-72, 24); ctx.lineTo(-40, 42); ctx.lineTo(-38, 66);
  ctx.moveTo(72, 24); ctx.lineTo(40, 42); ctx.lineTo(38, 66);
  ctx.stroke();

  // Deeply Recessed Piercing Eye Sockets
  for (const s of [-1, 1]) {
    ctx.fillStyle = heat > 0.5 ? "#2e0902" : "#04070a";
    ctx.beginPath();
    ctx.moveTo(s * 14, -10); ctx.lineTo(s * 58, -22); ctx.lineTo(s * 54, -2); ctx.lineTo(s * 17, 4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = heat > 0.5 ? "#ffdc88" : "#a4b8c4"; ctx.lineWidth = 1.8; ctx.stroke();
    if (heat > 0.45) {
      ctx.fillStyle = "rgba(255, 202, 96, 0.55)";
      ctx.beginPath(); ctx.ellipse(s * 36, -9, 13, 4.5, s * -0.18, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Armored Mouth Grille Plate with Individual Beveled Vertical Slats
  ctx.fillStyle = heat > 0.5 ? "#380c02" : "#05090c";
  ctx.beginPath(); ctx.roundRect(-38, 42, 76, 36, 5); ctx.fill();
  ctx.strokeStyle = heat > 0.5 ? "#ffe29e" : "#a2b6c2"; ctx.lineWidth = 2.0; ctx.stroke();
  for (let gx = -28; gx <= 28; gx += 9.3) {
    ctx.fillStyle = heat > 0.5 ? "#ffc05c" : "#6c7f8c";
    ctx.fillRect(gx - 1.6, 44, 3.2, 32);
  }

  // Forged Steel Rivets
  const rivets = [[-62, -52], [62, -52], [-66, -10], [66, -10], [-56, 38], [56, 38], [-34, 86], [34, 86]];
  for (const [rx, ry] of rivets) {
    ctx.fillStyle = heat > 0.5 ? "#fff6d2" : "#b8cad6";
    ctx.beginPath(); ctx.arc(rx, ry, 3.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#161f26"; ctx.lineWidth = 1.2; ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// 2. ARTICULATED MUSCULAR MASTER SMITH WIELDING THE WAR-HAMMER (Beat 01)
// ============================================================================
export function drawMasterSmithWithHammer(ctx, x, y, swingPhase, t) {
  ctx.save();
  ctx.translate(x, y);

  const torsoTilt = lerp(-0.14, 0.14, swingPhase);
  ctx.save();
  ctx.rotate(torsoTilt);

  const bG = ctx.createLinearGradient(-85, -70, 95, 290);
  bG.addColorStop(0, "#0d0a09"); bG.addColorStop(0.55, "#241812"); bG.addColorStop(1, "#452312");
  ctx.fillStyle = bG;
  ctx.beginPath();
  ctx.moveTo(-82, 295); ctx.lineTo(-76, -10);
  ctx.quadraticCurveTo(-56, -72, 10, -76);
  ctx.quadraticCurveTo(64, -70, 76, -4);
  ctx.lineTo(86, 295); ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#1c120d";
  ctx.beginPath(); ctx.moveTo(-36, -54); ctx.lineTo(54, -46); ctx.lineTo(74, 285); ctx.lineTo(-26, 285); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255, 168, 86, 0.48)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(54, -46); ctx.lineTo(74, 285); ctx.stroke();
  ctx.fillStyle = "#3a2214"; ctx.fillRect(-68, 72, 146, 22);
  ctx.fillStyle = "#a87a38"; ctx.fillRect(18, 69, 24, 28);

  ctx.fillStyle = "#120e0d";
  ctx.beginPath();
  ctx.moveTo(-46, -68); ctx.bezierCurveTo(-54, -142, 8, -162, 48, -128);
  ctx.bezierCurveTo(64, -108, 56, -66, 30, -58); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a5a3e";
  ctx.beginPath(); ctx.ellipse(30, -102, 16, 22, 0.14, -Math.PI * 0.45, Math.PI * 0.55); ctx.fill();
  ctx.strokeStyle = "rgba(255, 192, 108, 0.78)"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(22, -140); ctx.quadraticCurveTo(58, -118, 46, -72); ctx.stroke();

  const pivotX = 36, pivotY = -14;
  const angle = lerp(-0.98, 0.36, swingPhase);
  const cosA = Math.cos(angle), sinA = Math.sin(angle);
  const h1x = pivotX + cosA * 38, h1y = pivotY + sinA * 38;
  const h2x = pivotX + cosA * 116, h2y = pivotY + sinA * 116;

  const drawMuscularArm = (shX, shY, handX, handY, bendDir, col1, col2) => {
    const mx = (shX + handX) * 0.5, my = (shY + handY) * 0.5;
    const dx = handX - shX, dy = handY - shY;
    const len = Math.max(1, Math.hypot(dx, dy));
    const elX = mx + (-dy / len) * bendDir * 34;
    const elY = my + (dx / len) * bendDir * 34;
    const drawSeg = (x1, y1, x2, y2, w1, w2) => {
      const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a), ny = Math.cos(a);
      const g = ctx.createLinearGradient(x1 + nx * w1, y1 + ny * w1, x1 - nx * w1, y1 - ny * w1);
      g.addColorStop(0, col1); g.addColorStop(1, col2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x1 + nx * w1, y1 + ny * w1); ctx.lineTo(x2 + nx * w2, y2 + ny * w2);
      ctx.lineTo(x2 - nx * w2, y2 - ny * w2); ctx.lineTo(x1 - nx * w1, y1 - ny * w1);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(255, 178, 92, 0.40)"; ctx.lineWidth = 1.6; ctx.stroke();
    };
    drawSeg(shX, shY, elX, elY, 22, 18);
    drawSeg(elX, elY, handX, handY, 18, 14);
  };

  drawMuscularArm(44, -44, h2x, h2y, 1, "#6b422d", "#1e120d");

  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(angle);
  const handleG = ctx.createLinearGradient(0, -11, 0, 11);
  handleG.addColorStop(0, "#6e472b"); handleG.addColorStop(1, "#24150c");
  ctx.fillStyle = handleG; ctx.fillRect(-26, -10, 355, 20);
  ctx.strokeStyle = "#966842"; ctx.lineWidth = 2; ctx.strokeRect(-26, -10, 355, 20);
  const hG = ctx.createLinearGradient(294, -74, 388, 74);
  hG.addColorStop(0, "#8e9ea8"); hG.addColorStop(0.45, "#2f3840"); hG.addColorStop(0.84, "#663a1e"); hG.addColorStop(1, "#ffb654");
  ctx.fillStyle = hG;
  ctx.beginPath();
  ctx.moveTo(300, -76); ctx.lineTo(378, -76); ctx.lineTo(394, -52); ctx.lineTo(394, 52);
  ctx.lineTo(378, 76); ctx.lineTo(300, 76); ctx.lineTo(290, 48); ctx.lineTo(290, -48);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#ffe4a8"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = "#2b1d16";
  ctx.beginPath(); ctx.roundRect(22, -16, 34, 32, 8); ctx.roundRect(98, -16, 34, 32, 8); ctx.fill();
  ctx.strokeStyle = "rgba(255, 194, 114, 0.55)"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();

  drawMuscularArm(-14, -36, h1x, h1y, 1, "#9e6646", "#2a1912");

  ctx.restore();
  ctx.restore();
}

// ============================================================================
// 3. SCULPTED LATVERIAN FORGE SMITH (Beat 02 & Beat 04 Background)
// ============================================================================
export function drawForgeSmith(ctx, x, y, t, facing = 1, recoil = 0, scale = 1.0) {
  ctx.save();
  ctx.translate(x - facing * recoil * 55, y);
  ctx.scale(facing * scale, scale);

  ctx.save();
  ctx.rotate(-0.08 - recoil * 0.18);

  const bG = ctx.createLinearGradient(-50, -64, 58, 165);
  bG.addColorStop(0, "#0e0a09"); bG.addColorStop(0.55, "#281b15"); bG.addColorStop(1, "#542a15");
  ctx.fillStyle = bG;
  ctx.beginPath();
  ctx.moveTo(-48, -44); ctx.quadraticCurveTo(0, -68, 50, -40);
  ctx.lineTo(68, 162); ctx.lineTo(-60, 162); ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#1c120d";
  ctx.beginPath();
  ctx.moveTo(-28, -32); ctx.lineTo(32, -32); ctx.lineTo(44, 156); ctx.lineTo(-38, 156); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255, 174, 92, 0.45)"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(32, -32); ctx.lineTo(44, 156); ctx.stroke();
  ctx.fillStyle = "#3a2416"; ctx.fillRect(-48, 38, 96, 16);
  ctx.fillStyle = "#b5853c"; ctx.fillRect(4, 35, 18, 22);

  ctx.fillStyle = "#120e0d";
  ctx.beginPath();
  ctx.moveTo(-30, -56); ctx.bezierCurveTo(-36, -118, 12, -134, 38, -104);
  ctx.bezierCurveTo(46, -84, 38, -56, 16, -50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a5c42";
  ctx.beginPath(); ctx.ellipse(18, -84, 15, 20, 0.1, -Math.PI * 0.45, Math.PI * 0.55); ctx.fill();
  ctx.strokeStyle = "rgba(255, 188, 102, 0.78)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(10, -86, 28, -Math.PI * 0.52, Math.PI * 0.28); ctx.stroke();

  const armG = ctx.createLinearGradient(8, -42, 54, -88);
  armG.addColorStop(0, "#3a2318"); armG.addColorStop(1, "#8c573c");
  ctx.fillStyle = armG;
  ctx.beginPath();
  ctx.moveTo(14, -26); ctx.lineTo(54, -44); ctx.lineTo(44, -92); ctx.lineTo(22, -88); ctx.lineTo(28, -48); ctx.lineTo(-2, -32);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255, 202, 118, 0.72)"; ctx.lineWidth = 2.0; ctx.stroke();

  ctx.fillStyle = "#261a14";
  ctx.beginPath(); ctx.moveTo(-32, -8); ctx.lineTo(-56, 72); ctx.lineTo(-42, 76); ctx.lineTo(-18, -2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#626d78"; ctx.lineWidth = 4.2; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-48, 72); ctx.lineTo(-92, 154); ctx.stroke();

  ctx.restore();
  ctx.restore();
}

// ============================================================================
// 4. ULTRA-DETAILED MASK-WEARING RITUAL (Beat 03 — V4 FEATURE-FILM CLOSE-UP!)
// Scarred Victor in engraved MCU armor + pulled-back hex-weave hood + twin medallions & chain,
// articulated engraved MCU gauntlets pulling the blazing white-hot iron mask onto his face,
// tempering from incandescent white-hot -> brushed MCU silver as cold emerald eyes ignite!
// ============================================================================
export function drawScarredVictorMaskPress(ctx, cx, cy, t, pressU = 0, coolU = 0, scale = 1.0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // 1. PULLED-BACK HEX-WEAVE FOREST-GREEN MCU HOOD & HEAVY CLOAK DRAPED OVER SHOULDERS!
  const hoodBackG = ctx.createLinearGradient(0, 48, 0, 340);
  hoodBackG.addColorStop(0, "#0f3d26"); hoodBackG.addColorStop(0.55, "#072115"); hoodBackG.addColorStop(1, "#020b07");
  ctx.fillStyle = hoodBackG;
  ctx.beginPath();
  ctx.moveTo(-285, 340); ctx.bezierCurveTo(-245, 118, -145, 76, -86, 74);
  ctx.quadraticCurveTo(0, 96, 86, 74);
  ctx.bezierCurveTo(145, 76, 245, 118, 285, 340);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  drawHexWeaveOverlay(ctx, -290, 65, 290, 345, 20, 0.14);
  ctx.restore();

  // Heavy draped cloth hood folds gathered behind neck
  ctx.fillStyle = "#082919";
  ctx.beginPath();
  ctx.moveTo(-125, 96); ctx.quadraticCurveTo(-90, 42, 0, 56); ctx.quadraticCurveTo(90, 42, 125, 96);
  ctx.quadraticCurveTo(0, 126, -125, 96); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255, 178, 92, 0.30)"; ctx.lineWidth = 2.0; ctx.stroke();

  // 2. ENGRAVED MCU SILVER-STEEL UPPER BREASTPLATE, FLUTED PAULDRONS & CHAIN CLASP!
  const chestG = ctx.createLinearGradient(-150, 92, 150, 320);
  chestG.addColorStop(0, "#2f3a42"); chestG.addColorStop(0.32, "#c8d6df");
  chestG.addColorStop(0.55, "#74848e"); chestG.addColorStop(1, "#1e262c");
  ctx.fillStyle = chestG;
  ctx.beginPath();
  ctx.moveTo(-148, 112); ctx.quadraticCurveTo(0, 86, 148, 112);
  ctx.lineTo(132, 340); ctx.lineTo(-132, 340); ctx.closePath(); ctx.fill();
  // Engraved Latverian chest filigree & central sternum ridge
  ctx.strokeStyle = "rgba(18, 26, 32, 0.72)"; ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(0, 104); ctx.lineTo(0, 340);
  ctx.moveTo(-122, 185); ctx.lineTo(-18, 206); ctx.lineTo(0, 194); ctx.lineTo(18, 206); ctx.lineTo(122, 185);
  ctx.stroke();
  ctx.strokeStyle = "rgba(235, 246, 255, 0.32)"; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-98, 154); ctx.quadraticCurveTo(-52, 170, -16, 158);
  ctx.moveTo(98, 154); ctx.quadraticCurveTo(52, 170, 16, 158);
  ctx.stroke();

  // Riveted Lamellar Titanium Gorget Collar
  const gorG = ctx.createLinearGradient(-88, 80, 88, 146);
  gorG.addColorStop(0, "#26313a"); gorG.addColorStop(0.45, "#b5c6d0"); gorG.addColorStop(1, "#1c252c");
  ctx.fillStyle = gorG;
  ctx.beginPath(); ctx.moveTo(-88, 92); ctx.quadraticCurveTo(0, 128, 88, 92); ctx.lineTo(74, 146); ctx.quadraticCurveTo(0, 172, -74, 146); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255, 194, 106, 0.48)"; ctx.lineWidth = 1.8; ctx.stroke();

  // Twin Ornate MCU Circular Shoulder Medallions & Heavy Sculpted Silver Link Chain Clasp!
  drawMetalChainCurve(ctx, -118, 134, 0, 176, 118, 134, 12);
  for (const s of [-1, 1]) {
    const mg = ctx.createRadialGradient(s * 124 - 6, 130, 3, s * 124, 134, 28);
    mg.addColorStop(0, "#fff2bd"); mg.addColorStop(0.55, "#b89044"); mg.addColorStop(1, "#4a3310");
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(s * 124, 134, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#261908"; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = "rgba(255, 244, 196, 0.65)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(s * 124, 134, 17, 0, Math.PI * 2); ctx.stroke();
  }

  // 3. SCULPTED NECK & PAINTERLY SCARRED VICTOR VON DOOM FACE (Lit by Molten Orange Radiance!)
  const nkG = ctx.createLinearGradient(-38, 48, 38, 110);
  nkG.addColorStop(0, "#46291c"); nkG.addColorStop(0.45, "#a66c50"); nkG.addColorStop(1, "#2a160e");
  ctx.fillStyle = nkG; ctx.fillRect(-35, 48, 70, 58);

  ctx.save();
  // Warm molten heat reflection intensifies on Victor's face as mask approaches!
  const glowMix = clamp(pressU * (1 - coolU), 0, 1);
  const faceG = ctx.createRadialGradient(-16, -24, 16, 0, -8, 128);
  faceG.addColorStop(0, glowMix > 0.3 ? "#ffc696" : "#e5ac8a");
  faceG.addColorStop(0.52, "#a36344");
  faceG.addColorStop(1, "#381c12");
  ctx.fillStyle = faceG;
  ctx.beginPath();
  ctx.moveTo(0, -122);
  ctx.bezierCurveTo(72, -122, 85, -52, 76, 12);
  ctx.lineTo(48, 74); ctx.lineTo(0, 96); ctx.lineTo(-48, 74);
  ctx.lineTo(-76, 12); ctx.bezierCurveTo(-85, -52, -72, -122, 0, -122);
  ctx.closePath(); ctx.fill();

  // Chiseled Cheekbones, Right-Side Terminator Shadow, Sculpted Nose & Determined Set Mouth!
  ctx.fillStyle = "rgba(38, 14, 8, 0.36)";
  ctx.beginPath(); ctx.moveTo(14, -112); ctx.lineTo(78, -30); ctx.lineTo(72, 18); ctx.lineTo(46, 74); ctx.lineTo(10, 88); ctx.closePath(); ctx.fill();
  // Sculpted ears
  ctx.fillStyle = "#7c4932";
  ctx.beginPath(); ctx.ellipse(-78, -14, 9, 22, -0.1, 0, Math.PI * 2); ctx.ellipse(78, -14, 9, 22, 0.1, 0, Math.PI * 2); ctx.fill();
  // Nose ridge & nostrils
  ctx.strokeStyle = "rgba(255, 218, 164, 0.45)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-4, -46); ctx.lineTo(-7, 14); ctx.lineTo(3, 18); ctx.stroke();
  // Grim clenched mouth & chin cleft
  ctx.strokeStyle = "#3a1b12"; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(-24, 46); ctx.quadraticCurveTo(0, 42, 24, 46); ctx.stroke();

  // Layered Swept Dark Aristocratic Latverian Hair With Subtle Silver Temple Streaks!
  ctx.fillStyle = "#0b0d12";
  ctx.beginPath();
  ctx.moveTo(-82, -24); ctx.bezierCurveTo(-98, -130, -36, -156, 16, -144);
  ctx.bezierCurveTo(74, -150, 100, -104, 82, -24);
  ctx.quadraticCurveTo(58, -82, 18, -94); ctx.lineTo(4, -76);
  ctx.quadraticCurveTo(-24, -100, -56, -86); ctx.quadraticCurveTo(-72, -62, -82, -24);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(180, 194, 206, 0.28)"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-78, -56); ctx.quadraticCurveTo(-70, -82, -52, -96); ctx.moveTo(78, -56); ctx.quadraticCurveTo(70, -82, 52, -96); ctx.stroke();

  // Visceral Jagged Blistered Crimson-Charred Reactor Burn Scar Across Left Brow & Cheekbone!
  ctx.strokeStyle = "#480a06"; ctx.lineWidth = 9.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-54, -72); ctx.lineTo(-34, -24); ctx.lineTo(-47, 22); ctx.lineTo(-26, 56); ctx.stroke();
  ctx.strokeStyle = "#b52418"; ctx.lineWidth = 4.6;
  ctx.beginPath(); ctx.moveTo(-54, -72); ctx.lineTo(-34, -24); ctx.lineTo(-47, 22); ctx.lineTo(-26, 56); ctx.stroke();
  ctx.strokeStyle = "#ff845c"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-52, -68); ctx.lineTo(-34, -24); ctx.lineTo(-45, 20); ctx.stroke();

  // Fierce Unblinking Focused Eyes Reflecting the Incandescent White-Hot Mask!
  for (const s of [-1, 1]) {
    ctx.fillStyle = "#180f0c";
    ctx.beginPath(); ctx.ellipse(s * 30, -28, 16, 7.2, s * -0.09, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff5d8";
    ctx.beginPath(); ctx.ellipse(s * 30, -28, 12, 5.0, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#223b3e";
    ctx.beginPath(); ctx.arc(s * 30, -28, 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffdfa4";
    ctx.beginPath(); ctx.arc(s * 30 - 1.5, -29.5, 2.0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#0e1014"; ctx.lineWidth = 5.0;
    ctx.beginPath(); ctx.moveTo(s * 11, -37); ctx.lineTo(s * 50, -44); ctx.stroke();
  }
  ctx.restore();

  // 4. WHITE-HOT -> COOLED MCU SILVER MASK BEING PRESSED RELENTLESSLY ONTO FACE!
  const maskScale = lerp(1.26, 1.03, pressU);
  const maskY = lerp(158, -16, pressU);
  const maskHeat = lerp(1.0, 0.08, coolU);

  // Articulated Engraved MCU Titanium Gauntlets & Curved Armored Fingers Gripping Mask Edges!
  for (const s of [-1, 1]) {
    const gx = s * lerp(114, 92, pressU);
    const gy = maskY + 6;
    const elbowX = s * 224, elbowY = 236;

    const armG = ctx.createLinearGradient(gx - s * 24, gy, elbowX, elbowY);
    armG.addColorStop(0, maskHeat > 0.3 ? "#ffd8a8" : "#d0dde5");
    armG.addColorStop(0.45, "#60707a");
    armG.addColorStop(1, "#1c242a");
    ctx.fillStyle = armG;
    ctx.beginPath();
    ctx.moveTo(elbowX + s * 36, 345); ctx.lineTo(elbowX - s * 36, 345);
    ctx.lineTo(elbowX - s * 28, elbowY);
    ctx.lineTo(gx - s * 18, gy + 28); ctx.lineTo(gx + s * 28, gy + 16);
    ctx.lineTo(elbowX + s * 28, elbowY - 12);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = maskHeat > 0.3 ? "rgba(255, 206, 122, 0.72)" : "rgba(180, 210, 224, 0.50)";
    ctx.lineWidth = 2.2; ctx.stroke();

    // Engraved MCU wrist cuff ridges along vambrace
    ctx.strokeStyle = "rgba(18, 26, 32, 0.72)"; ctx.lineWidth = 2.2;
    for (let r = 0; r < 3; r++) {
      const ru = 0.22 + r * 0.14;
      const rx1 = lerp(gx - s * 16, elbowX - s * 24, ru), ry1 = lerp(gy + 26, elbowY, ru);
      const rx2 = lerp(gx + s * 26, elbowX + s * 26, ru), ry2 = lerp(gy + 16, elbowY - 10, ru);
      ctx.beginPath(); ctx.moveTo(rx1, ry1); ctx.lineTo(rx2, ry2); ctx.stroke();
    }

    // Articulated Plated Armored Fingers & Knuckles Curled Tightly Around Mask Cheek Edges!
    for (let f = 0; f < 4; f++) {
      const fy = gy - 26 + f * 15;
      const fw = 30 - Math.abs(f - 1.5) * 3;
      const fg = ctx.createLinearGradient(gx - 15, fy, gx + 15, fy + 11);
      fg.addColorStop(0, maskHeat > 0.3 ? "#ffe4b8" : "#dae6ee"); fg.addColorStop(1, "#44545e");
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.roundRect(gx - (s > 0 ? 18 : fw - 18), fy, fw, 11.5, 5); ctx.fill();
      ctx.strokeStyle = "#162028"; ctx.lineWidth = 1.6; ctx.stroke();
    }
  }

  drawWhiteHotIronMask(ctx, 0, maskY, t, maskHeat, maskScale, false);

  // Stage 4: Cold Emerald Eyes Ignite Inside Dark Eye Slits as Iron Tempers to MCU Silver!
  if (coolU > 0.25) {
    const eA = smoothstep((coolU - 0.25) / 0.75);
    ctx.save(); ctx.globalCompositeOperation = "screen";
    for (const s of [-1, 1]) {
      const ex = s * 36 * maskScale, ey = maskY - 9 * maskScale;
      const eg = ctx.createRadialGradient(ex, ey, 1, ex, ey, 28);
      eg.addColorStop(0, `rgba(235, 255, 245, ${eA})`);
      eg.addColorStop(0.45, `rgba(48, 255, 162, ${eA * 0.90})`);
      eg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#eafff5";
      ctx.beginPath(); ctx.ellipse(ex, ey, 11, 3.6, s * -0.18, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// 5. AUTHENTIC 2026 MCU *AVENGERS: DOOMSDAY* DOCTOR DOOM ARMOR (V4!)
//   - Heavily Engraved Silver-Titanium Latverian Breastplate & Fluted Pauldrons
//   - Weathered Antique-Bronze Lower Abdomen Plate Above Waist (CinemaCon 2026 update!)
//   - Deep Forest-Green Hexagonal-Weave Hooded Cloak & Fitted Surcoat
//   - Twin Ornate Embossed Circular Shoulder Medallions + Heavy Sculpted Silver Link Chain Clasp
//   - Wide Chunky Medieval Brown Leather Belt + Ornate Squared Rectangular Crest Buckle
//   - Translucent Emerald Flame + Dark Arcane Krackle Energy (ZERO three circles!)
// ============================================================================
export function drawFullArmoredDoom(ctx, x, y, t, opts = {}) {
  const {
    scale = 1.0,
    pose = "command",       // "seal" | "command" | "analyze" | "summon"
    mouth = 0,
    eyeIntensity = 1.0,
    lightTint = "emerald"   // "emerald" | "cyan" | "arcane"
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const sway = Math.sin(t * 1.45) * 6;
  const breath = Math.sin(t * 2.1) * 3;
  const rimCol = lightTint === "cyan" ? "rgba(92, 228, 255, 0.44)" : (lightTint === "arcane" ? "rgba(186, 134, 255, 0.42)" : "rgba(74, 238, 156, 0.42)");

  // 1. DEEP FOREST-GREEN HEXAGONAL-WEAVE MCU CLOAK (Heavily Draped Over Shoulders!)
  const capeG = ctx.createLinearGradient(0, -180, 0, 395);
  capeG.addColorStop(0, "#0e3d26"); capeG.addColorStop(0.55, "#062014"); capeG.addColorStop(1, "#020a07");
  ctx.fillStyle = capeG;
  ctx.beginPath();
  ctx.moveTo(-132, -134);
  ctx.bezierCurveTo(-194, -28, -246 + sway, 175, -274 + sway * 1.4, 392);
  ctx.lineTo(274 + sway * 1.4, 392);
  ctx.bezierCurveTo(246 + sway, 175, 194, -28, 132, -134);
  ctx.closePath(); ctx.fill();

  // Subtle MCU Hexagonal Weave Pattern Clipped Inside Cloak
  ctx.save(); ctx.clip();
  drawHexWeaveOverlay(ctx, -280, -140, 280, 395, 22, 0.11);
  // Deep Shaded Velvet Drapery Folds
  ctx.fillStyle = "rgba(0, 0, 0, 0.40)";
  for (const fx of [-184, -126, 126, 184]) {
    ctx.beginPath();
    ctx.moveTo(fx * 0.65, -80);
    ctx.quadraticCurveTo(fx + sway * 0.6, 130, fx * 1.2 + sway, 392);
    ctx.lineTo(fx * 0.98 + sway, 392);
    ctx.quadraticCurveTo(fx * 0.84 + sway * 0.5, 130, fx * 0.56, -80);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = rimCol; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-132, -134); ctx.bezierCurveTo(-194, -28, -246 + sway, 175, -274 + sway * 1.4, 392);
  ctx.moveTo(132, -134); ctx.bezierCurveTo(194, -28, 246 + sway, 175, 274 + sway * 1.4, 392);
  ctx.stroke();

  // 2. FITTED HEX-WEAVE FOREST-GREEN MCU TUNIC / SURCOAT WITH MEDIEVAL GOLD-BRONZE TRIM!
  const tunG = ctx.createLinearGradient(-102, 128, 102, 390);
  tunG.addColorStop(0, "#0b3a24"); tunG.addColorStop(0.5, "#135636"); tunG.addColorStop(1, "#04170e");
  ctx.fillStyle = tunG;
  ctx.beginPath();
  ctx.moveTo(-98, 128); ctx.lineTo(98, 128); ctx.lineTo(132, 392); ctx.lineTo(-132, 392); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  drawHexWeaveOverlay(ctx, -135, 128, 135, 395, 16, 0.14);
  ctx.fillStyle = "rgba(0,0,0,0.30)";
  ctx.beginPath(); ctx.moveTo(-36, 140); ctx.lineTo(-16, 140); ctx.lineTo(-30, 392); ctx.lineTo(-56, 392); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(36, 140); ctx.lineTo(16, 140); ctx.lineTo(30, 392); ctx.lineTo(56, 392); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Embroidered antique bronze-gold vertical tunic hem border
  ctx.strokeStyle = "#c99e4c"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(-88, 142); ctx.lineTo(-116, 392); ctx.moveTo(88, 142); ctx.lineTo(116, 392); ctx.stroke();

  // 3. HEAVILY ENGRAVED SILVER-STEEL MCU BREASTPLATE + ANTIQUE BRONZE LOWER ABDOMEN PLATE!
  const torsoG = ctx.createLinearGradient(-122, -118, 122, 118);
  torsoG.addColorStop(0, "#414e57");
  torsoG.addColorStop(0.28, "#dce6ec");
  torsoG.addColorStop(0.52, "#8998a3");
  torsoG.addColorStop(0.82, "#38454e");
  torsoG.addColorStop(1, "#182026");
  ctx.fillStyle = torsoG;
  ctx.beginPath();
  ctx.moveTo(-122, -116 + breath); ctx.lineTo(122, -116 + breath);
  ctx.lineTo(98, 22 + breath); ctx.lineTo(86, 128); ctx.lineTo(-86, 128); ctx.lineTo(-98, 22 + breath);
  ctx.closePath(); ctx.fill();

  // Distinct MCU 2026 CinemaCon Weathered Antique-Bronze Lower Abdomen Armor Plate Above Belt!
  const brzG = ctx.createLinearGradient(-90, 48, 90, 126);
  brzG.addColorStop(0, "#4a3822"); brzG.addColorStop(0.35, "#b89056");
  brzG.addColorStop(0.65, "#785a32"); brzG.addColorStop(1, "#2e2214");
  ctx.fillStyle = brzG;
  ctx.beginPath();
  ctx.moveTo(-94, 48); ctx.lineTo(0, 62); ctx.lineTo(94, 48);
  ctx.lineTo(86, 126); ctx.lineTo(-86, 126); ctx.closePath(); ctx.fill();

  // Chiseled Pectoral Plates, Sternum Ridge & Ornate Latverian Filigree Engravings!
  ctx.strokeStyle = "rgba(16, 24, 30, 0.80)"; ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, -108 + breath); ctx.lineTo(0, 124);
  ctx.moveTo(-108, -28 + breath); ctx.lineTo(-14, -12 + breath); ctx.lineTo(0, -24 + breath);
  ctx.lineTo(14, -12 + breath); ctx.lineTo(108, -28 + breath);
  ctx.stroke();
  // Specular highlight bevels
  ctx.strokeStyle = "rgba(242, 250, 255, 0.52)"; ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-100, -32 + breath); ctx.lineTo(-14, -16 + breath);
  ctx.moveTo(14, -16 + breath); ctx.lineTo(100, -32 + breath);
  ctx.stroke();
  // Intricate Latverian Filigree Scrollwork Etched Onto Upper Silver Chestplate!
  ctx.strokeStyle = "rgba(24, 36, 44, 0.45)"; ctx.lineWidth = 1.6;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 20, -82 + breath); ctx.bezierCurveTo(s * 54, -92 + breath, s * 86, -68 + breath, s * 96, -42 + breath);
    ctx.moveTo(s * 18, -56 + breath); ctx.bezierCurveTo(s * 48, -62 + breath, s * 74, -44 + breath, s * 84, -26 + breath);
    ctx.moveTo(s * 16, 2 + breath); ctx.lineTo(s * 78, -6 + breath);
    ctx.stroke();
  }
  // Segmented horizontal lamellar ribs across lower bronze-silver abdomen
  for (let r = 0; r < 3; r++) {
    const ry = 22 + r * 30;
    ctx.strokeStyle = "rgba(20, 26, 28, 0.72)"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-89 + r * 3, ry); ctx.lineTo(0, ry + 13); ctx.lineTo(89 - r * 3, ry); ctx.stroke();
  }

  // 4. CHUNKY MEDIEVAL BROWN LEATHER WAIST BELT + MCU SQUARED RECTANGULAR ORNATE CREST BUCKLE!
  ctx.fillStyle = "#331e12"; ctx.fillRect(-98, 114, 196, 36);
  ctx.strokeStyle = "#8a6230"; ctx.lineWidth = 2.2; ctx.strokeRect(-98, 114, 196, 36);
  // Stitched medieval leather pouches
  for (const s of [-1, 1]) {
    ctx.fillStyle = "#3f2616";
    ctx.beginPath(); ctx.roundRect(s * 66 - 15, 114, 30, 42, 4); ctx.fill();
    ctx.strokeStyle = "#b88a3e"; ctx.lineWidth = 1.6; ctx.stroke();
  }
  // Ornate Squared Rectangular Medieval Filigree Crest Buckle (CinemaCon 2026 MCU signature!)
  const bkG = ctx.createLinearGradient(-38, 106, 38, 158);
  bkG.addColorStop(0, "#ffe89a"); bkG.addColorStop(0.45, "#c49438"); bkG.addColorStop(1, "#5c3c0c");
  ctx.fillStyle = bkG;
  ctx.beginPath(); ctx.roundRect(-38, 106, 76, 52, 4); ctx.fill();
  ctx.strokeStyle = "#2e1c06"; ctx.lineWidth = 2.6; ctx.stroke();
  // Inner recessed engraved Latverian diamond crest plate inside buckle
  ctx.fillStyle = "#3b2710"; ctx.fillRect(-24, 116, 48, 32);
  ctx.strokeStyle = "#f2cf72"; ctx.lineWidth = 2.0;
  ctx.beginPath(); ctx.moveTo(0, 118); ctx.lineTo(16, 132); ctx.lineTo(0, 146); ctx.lineTo(-16, 132); ctx.closePath(); ctx.stroke();

  // 5. HELPER: ENGRAVED SILVER-STEEL ARTICULATED MCU ARM + LAYERED PAULDRONS + EMERALD FLAME/BLACK KRACKLE!
  const drawArm = (side, elbowX, elbowY, handX, handY, glowCol = null, openHand = false) => {
    const shX = side * 126, shY = -98 + breath;
    const drawLimbSeg = (x1, y1, x2, y2, w1, w2) => {
      const ang = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(ang), ny = Math.cos(ang);
      const lg = ctx.createLinearGradient(x1 + nx * w1, y1 + ny * w1, x1 - nx * w1, y1 - ny * w1);
      lg.addColorStop(0, "#dce6ec"); lg.addColorStop(0.45, "#6b7b86"); lg.addColorStop(1, "#192128");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(x1 + nx * w1, y1 + ny * w1); ctx.lineTo(x2 + nx * w2, y2 + ny * w2);
      ctx.lineTo(x2 - nx * w2, y2 - ny * w2); ctx.lineTo(x1 - nx * w1, y1 - ny * w1);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#141d24"; ctx.lineWidth = 2; ctx.stroke();
    };

    drawLimbSeg(shX, shY, elbowX, elbowY, 28, 22);
    ctx.fillStyle = "#8a9ca8";
    ctx.beginPath(); ctx.arc(elbowX, elbowY, 23, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#162028"; ctx.lineWidth = 2; ctx.stroke();
    drawLimbSeg(elbowX, elbowY, handX, handY, 22, 17);

    // Heavily Engraved Fluted MCU Pauldron (3 Layered Silver-Titanium Plates With Gold-Trim Border!)
    for (let p = 2; p >= 0; p--) {
      const pg = ctx.createRadialGradient(shX - side * 10, shY - 16 + p * 10, 6, shX, shY + p * 12, 60 - p * 5);
      pg.addColorStop(0, "#e6f0f5"); pg.addColorStop(0.55, "#748692"); pg.addColorStop(1, "#1a232a");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(shX + side * (9 + p * 3), shY + p * 16, 55 - p * 6, 38 - p * 4, side * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = p === 0 ? "#c8a04e" : "#141c24"; ctx.lineWidth = 2.2; ctx.stroke();
    }

    // Articulated Armored Gauntlet Hand With Separate Thumb, Fingers & MCU Translucent Emerald Flame + Black Krackle!
    ctx.save();
    ctx.translate(handX, handY);
    const wristAng = Math.atan2(handY - elbowY, handX - elbowX) + Math.PI * 0.5;
    ctx.rotate(clamp(wristAng, -0.55, 0.55));
    const palmG = ctx.createRadialGradient(-4, -4, 3, 0, 0, 26);
    palmG.addColorStop(0, "#dce8ef"); palmG.addColorStop(0.6, "#5e707d"); palmG.addColorStop(1, "#192229");
    ctx.fillStyle = palmG;
    ctx.beginPath(); ctx.roundRect(-17, -15, 34, 30, 8); ctx.fill();
    ctx.strokeStyle = "#141d24"; ctx.lineWidth = 1.9; ctx.stroke();

    ctx.fillStyle = "#94a6b3";
    ctx.save(); ctx.translate(-side * 16, -2); ctx.rotate(-side * 0.52);
    ctx.beginPath(); ctx.roundRect(-4, -15, 8, 16, 3.5); ctx.fill(); ctx.stroke();
    ctx.restore();

    for (let f = 0; f < 4; f++) {
      const fx = -13 + f * 8.6;
      const spreadA = openHand ? (f - 1.5) * 0.16 : 0;
      const flen = openHand ? (20 - Math.abs(f - 1.5) * 2.5) : 13;
      ctx.save(); ctx.translate(fx, -14); ctx.rotate(spreadA);
      ctx.fillStyle = "#9fb2bf";
      ctx.beginPath(); ctx.roundRect(-3.4, -flen, 6.8, flen + 3, 3); ctx.fill();
      ctx.strokeStyle = "#141d24"; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.restore();
    }

    if (glowCol) {
      ctx.save(); ctx.globalCompositeOperation = "screen";
      const eg = ctx.createRadialGradient(0, -14, 4, 0, -14, 92);
      eg.addColorStop(0, "#ffffff"); eg.addColorStop(0.28, glowCol); eg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(0, -14, 92, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Subtle Kirby/MCU black krackle energy dots crackling inside the translucent emerald flame!
      ctx.fillStyle = "rgba(4, 10, 8, 0.72)";
      for (let k = 0; k < 7; k++) {
        const ka = t * 3.5 + k * 0.92;
        const kr = 22 + (k % 3) * 14;
        ctx.beginPath(); ctx.arc(Math.cos(ka) * kr, -14 + Math.sin(ka) * kr, 2.8 + (k % 2), 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  };

  if (pose === "summon") {
    drawArm(-1, -196, -54, -242, -162, "rgba(62, 255, 168, 0.92)", true);
    drawArm( 1,  196, -54,  242, -162, "rgba(255, 214, 92, 0.92)", true);
  } else if (pose === "command") {
    drawArm(-1, -168, 28, -144, 134, null, false);
    drawArm( 1,  188, -16,  218, -118, "rgba(62, 255, 168, 0.92)", true);
  } else if (pose === "analyze") {
    drawArm(-1, -166, 32, -142, 128, null, false);
    drawArm( 1,  182, -12,  228, -56, "rgba(84, 224, 255, 0.78)", true);
  } else {
    drawArm(-1, -168, 22, -144, 126, "rgba(62, 255, 168, 0.72)", false);
    drawArm( 1,  168, 22,  144, 126, "rgba(62, 255, 168, 0.72)", false);
  }

  // 6. TWIN ORNATE MCU CIRCULAR SHOULDER MEDALLIONS (EMB. INSIGNIA!) + HEAVY METAL CHAIN CLASP ON TOP OF PAULDRONS!
  drawMetalChainCurve(ctx, -96, -98 + breath, 0, -56 + breath, 96, -98 + breath, 12);
  for (const s of [-1, 1]) {
    const mx = s * 102, my = -98 + breath;
    const mg = ctx.createRadialGradient(mx - 6, my - 6, 3, mx, my, 24);
    mg.addColorStop(0, "#fff2be"); mg.addColorStop(0.50, "#bfa058"); mg.addColorStop(1, "#4a3918");
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#281e0c"; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = "#fff6d4"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(mx, my, 16, 0, Math.PI * 2); ctx.stroke();
    if (s < 0) {
      ctx.fillStyle = "#fff2c2";
      ctx.fillRect(mx - 7, my - 8, 14, 7); ctx.fillRect(mx - 2, my - 1, 4, 11);
    } else {
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(a) * 11, my + Math.sin(a) * 11);
      }
      ctx.stroke();
    }
  }

  // 7. DEEP SHADOWED HEX-WEAVE FOREST-GREEN MCU HOOD COWL FRAMING THE SILVER IRON MASK!
  const hoodG = ctx.createRadialGradient(0, -210 + breath, 18, 0, -195 + breath, 144);
  hoodG.addColorStop(0, "#124c30"); hoodG.addColorStop(0.65, "#072416"); hoodG.addColorStop(1, "#020b07");
  ctx.fillStyle = hoodG;
  ctx.beginPath();
  ctx.moveTo(-108, -102 + breath);
  ctx.bezierCurveTo(-128, -225 + breath, -76, -312 + breath, 0, -318 + breath);
  ctx.bezierCurveTo(76, -312 + breath, 128, -225 + breath, 108, -102 + breath);
  ctx.quadraticCurveTo(0, -84 + breath, -108, -102 + breath);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  drawHexWeaveOverlay(ctx, -130, -320, 130, -85, 16, 0.13);
  ctx.restore();
  ctx.strokeStyle = rimCol; ctx.lineWidth = 2.4; ctx.stroke();

  // Pitch-Black Inner Hood Shadow Recess
  ctx.fillStyle = "#020505";
  ctx.beginPath(); ctx.ellipse(0, -196 + breath, 80, 96, 0, 0, Math.PI * 2); ctx.fill();

  drawWhiteHotIronMask(ctx, 0, -196 + breath, t, 0.0, 0.80, false);

  // Piercing Cold Emerald Eyes Beneath Heavy Silver Brow + Subtle Vent Pulse on Speech
  if (eyeIntensity > 0.05) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    for (const s of [-1, 1]) {
      const ex = s * 28, ey = -203 + breath;
      const eg = ctx.createRadialGradient(ex, ey, 1, ex, ey, 22);
      eg.addColorStop(0, `rgba(225, 255, 242, ${eyeIntensity})`);
      eg.addColorStop(0.45, `rgba(48, 255, 162, ${eyeIntensity * 0.88})`);
      eg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#eafff5";
      ctx.beginPath(); ctx.moveTo(ex - s * 10, ey + 1); ctx.lineTo(ex + s * 10, ey - 3.5); ctx.lineTo(ex + s * 8, ey + 3); ctx.lineTo(ex - s * 9, ey + 4.5); ctx.closePath(); ctx.fill();
    }
    if (mouth > 0.08) {
      const mg = ctx.createRadialGradient(0, -150 + breath, 2, 0, -150 + breath, 36);
      mg.addColorStop(0, `rgba(88, 255, 184, ${clamp(mouth * 0.56, 0, 0.65)})`);
      mg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(0, -150 + breath, 36, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// 6. THE HAAZARETH THREE — GOTHIC HIGH-FANTASY SORCERESSES
// ============================================================================
export function drawHaazarethSorceress(ctx, x, y, t, aspect = "emerald", opts = {}) {
  const { scale = 1.0, riseU = 1.0, kneeling = false } = opts;
  if (riseU <= 0.01) return;

  const palettes = {
    emerald:  { core: "#e2fff2", bright: "#48ffac", mid: "#128c58", dark: "#052618", robe: "#061b12", glow: "rgba(62,255,168," },
    amethyst: { core: "#f8eaff", bright: "#cf7cff", mid: "#722baa", dark: "#220a38", robe: "#140724", glow: "rgba(202,118,255," },
    heliodor: { core: "#fffbe0", bright: "#ffdc64", mid: "#bc7e1c", dark: "#382106", robe: "#1f1406", glow: "rgba(255,214,96," }
  };
  const pal = palettes[aspect] || palettes.emerald;

  ctx.save();
  const hover = kneeling ? 0 : Math.sin(t * 2.4 + (aspect === "amethyst" ? 1.4 : aspect === "heliodor" ? 2.8 : 0)) * 10;
  const riseOffset = (1 - smoothstep(riseU)) * 270;
  ctx.translate(x, y + hover + riseOffset);
  ctx.scale(scale, scale);
  ctx.globalAlpha = clamp(riseU * 1.25, 0, 1);

  const sway = Math.sin(t * 2.0 + x * 0.01) * 9;

  ctx.save(); ctx.globalCompositeOperation = "screen";
  const aura = ctx.createRadialGradient(0, kneeling ? -65 : -90, 12, 0, kneeling ? -45 : -65, 200);
  aura.addColorStop(0, `${pal.glow}0.50)`); aura.addColorStop(0.5, `${pal.glow}0.16)`); aura.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, kneeling ? -55 : -75, 200, 0, Math.PI * 2); ctx.fill();

  if (!kneeling) {
    ctx.strokeStyle = `${pal.glow}0.38)`; ctx.lineWidth = 10; ctx.lineCap = "round";
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 52, -74);
      ctx.bezierCurveTo(s * 116 + sway, 10, s * 86 - sway, 130, s * 138 + sway * 1.3, 230);
      ctx.stroke();
    }
  }

  ctx.save();
  ctx.translate(0, kneeling ? -110 : -156);
  ctx.rotate(t * (aspect === "amethyst" ? -0.45 : 0.38));
  ctx.strokeStyle = `${pal.glow}0.62)`; ctx.lineWidth = 2.0;
  ctx.beginPath(); ctx.arc(0, 0, 76, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * 62, Math.sin(a) * 62); ctx.lineTo(Math.cos(a) * 84, Math.sin(a) * 84); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  const robeTopY = kneeling ? -58 : -94;
  const robeBotY = kneeling ? 148 : 258;
  const robeW = kneeling ? 134 : 114;

  const rG = ctx.createLinearGradient(0, robeTopY, 0, robeBotY);
  rG.addColorStop(0, pal.dark); rG.addColorStop(0.55, pal.robe); rG.addColorStop(1, "rgba(3, 5, 8, 0.94)");
  ctx.fillStyle = rG;
  ctx.beginPath();
  ctx.moveTo(-48, robeTopY);
  ctx.quadraticCurveTo(-84, robeTopY + 55, -robeW + sway * 0.6, robeBotY);
  if (kneeling) {
    ctx.quadraticCurveTo(0, robeBotY + 18, robeW + sway * 0.6, robeBotY);
  } else {
    ctx.quadraticCurveTo(-58 + sway, robeBotY - 38, -22 + sway * 0.8, robeBotY + 12);
    ctx.quadraticCurveTo(0 + sway, robeBotY - 28, 28 + sway * 0.9, robeBotY + 8);
    ctx.quadraticCurveTo(64 + sway, robeBotY - 36, robeW + sway * 0.6, robeBotY);
  }
  ctx.quadraticCurveTo(84, robeTopY + 55, 48, robeTopY);
  ctx.closePath(); ctx.fill();

  ctx.fillStyle = "rgba(0, 0, 0, 0.40)";
  for (const fx of [-56, 56]) {
    ctx.beginPath();
    ctx.moveTo(fx * 0.45, robeTopY + 14);
    ctx.quadraticCurveTo(fx * 0.9, (robeTopY + robeBotY) * 0.5, fx * 1.15 + sway * 0.5, robeBotY);
    ctx.lineTo(fx * 0.72 + sway * 0.5, robeBotY);
    ctx.closePath(); ctx.fill();
  }
  const stG = ctx.createLinearGradient(0, robeTopY, 0, robeBotY - 18);
  stG.addColorStop(0, pal.bright); stG.addColorStop(0.55, pal.mid); stG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = stG; ctx.globalAlpha *= 0.78;
  ctx.beginPath();
  ctx.moveTo(-14, robeTopY + 8); ctx.lineTo(14, robeTopY + 8); ctx.lineTo(20 + sway * 0.4, robeBotY - 24); ctx.lineTo(-20 + sway * 0.4, robeBotY - 24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = pal.core;
  for (let d = 0; d < (kneeling ? 3 : 5); d++) {
    const dy = robeTopY + 56 + d * 34;
    ctx.beginPath(); ctx.moveTo(0, dy - 7); ctx.lineTo(6, dy); ctx.lineTo(0, dy + 7); ctx.lineTo(-6, dy); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = clamp(riseU * 1.25, 0, 1);

  ctx.fillStyle = pal.dark;
  ctx.beginPath();
  ctx.moveTo(-68, robeTopY + 26); ctx.quadraticCurveTo(-54, robeTopY - 24, 0, robeTopY - 8);
  ctx.quadraticCurveTo(54, robeTopY - 24, 68, robeTopY + 26);
  ctx.quadraticCurveTo(0, robeTopY + 58, -68, robeTopY + 26);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = pal.bright; ctx.lineWidth = 2.0; ctx.stroke();

  ctx.fillStyle = pal.core;
  ctx.beginPath(); ctx.moveTo(0, robeTopY + 12); ctx.lineTo(11, robeTopY + 26); ctx.lineTo(0, robeTopY + 42); ctx.lineTo(-11, robeTopY + 26); ctx.closePath(); ctx.fill();

  const armY = kneeling ? -24 : -56;
  for (const s of [-1, 1]) {
    ctx.fillStyle = pal.robe;
    ctx.beginPath();
    ctx.moveTo(s * 44, armY - 12);
    ctx.quadraticCurveTo(s * 86, armY + 16, s * (kneeling ? 58 : 90), armY + (kneeling ? 48 : 8));
    ctx.quadraticCurveTo(s * 74, armY + 64, s * 36, armY + 44);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `${pal.glow}0.48)`; ctx.lineWidth = 1.6; ctx.stroke();

    if (!kneeling) {
      const hx = s * 88, hy = armY - 4;
      ctx.fillStyle = pal.core;
      ctx.beginPath(); ctx.ellipse(hx, hy, 7, 10, s * -0.35, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = "screen";
      const og = ctx.createRadialGradient(hx, hy - 18, 2, hx, hy - 18, 44);
      og.addColorStop(0, "#ffffff"); og.addColorStop(0.42, pal.bright); og.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(hx, hy - 18, 44, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = pal.core; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(hx, hy - 18, 26, 9, t * 2.4 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  const headY = kneeling ? -112 : -158;
  const headTilt = kneeling ? 14 : 0;

  const hG = ctx.createRadialGradient(0, headY, 8, 0, headY + 10, 76);
  hG.addColorStop(0, pal.mid); hG.addColorStop(0.65, pal.dark); hG.addColorStop(1, "#040608");
  ctx.fillStyle = hG;
  ctx.beginPath();
  ctx.moveTo(-54, headY + 56);
  ctx.bezierCurveTo(-68, headY - 12, -38, headY - 68, 0, headY - 82);
  ctx.bezierCurveTo(38, headY - 68, 68, headY - 12, 54, headY + 56);
  ctx.quadraticCurveTo(0, headY + 70, -54, headY + 56);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = pal.bright; ctx.lineWidth = 2.1; ctx.stroke();

  ctx.fillStyle = "#030408";
  ctx.beginPath(); ctx.ellipse(0, headY + 4 + headTilt * 0.4, 36, 48, 0, 0, Math.PI * 2); ctx.fill();

  const mG = ctx.createLinearGradient(-24, headY - 26, 24, headY + 44);
  mG.addColorStop(0, pal.core); mG.addColorStop(0.55, pal.bright); mG.addColorStop(1, pal.mid);
  ctx.fillStyle = mG;
  ctx.beginPath();
  ctx.moveTo(0, headY - 30 + headTilt);
  ctx.bezierCurveTo(26, headY - 26 + headTilt, 28, headY + 14 + headTilt, 0, headY + 42 + headTilt);
  ctx.bezierCurveTo(-28, headY + 14 + headTilt, -26, headY - 26 + headTilt, 0, headY - 30 + headTilt);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(8, 4, 16, 0.22)";
  ctx.beginPath();
  ctx.moveTo(0, headY - 30 + headTilt);
  ctx.bezierCurveTo(26, headY - 26 + headTilt, 28, headY + 14 + headTilt, 0, headY + 42 + headTilt);
  ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#ffffff";
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(s * 11, headY + 2 + headTilt, 6.8, 2.7, s * -0.22, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = pal.dark;
  ctx.beginPath(); ctx.moveTo(0, headY - 19 + headTilt); ctx.lineTo(4.5, headY - 9 + headTilt); ctx.lineTo(0, headY - 2 + headTilt); ctx.lineTo(-4.5, headY - 9 + headTilt); ctx.closePath(); ctx.fill();

  ctx.strokeStyle = pal.core; ctx.fillStyle = pal.bright; ctx.lineWidth = 2.6;
  if (aspect === "emerald") {
    ctx.beginPath(); ctx.moveTo(0, headY - 98); ctx.lineTo(15, headY - 62); ctx.lineTo(0, headY - 46); ctx.lineTo(-15, headY - 62); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (aspect === "amethyst") {
    ctx.beginPath(); ctx.arc(0, headY - 70, 19, 0.25 * Math.PI, 0.75 * Math.PI, true); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, headY - 79, 5.5, 0, Math.PI * 2); ctx.fill();
  } else {
    for (let r = -3; r <= 3; r++) {
      const a = -Math.PI * 0.5 + r * 0.24;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 44, headY - 10 + Math.sin(a) * 44); ctx.lineTo(Math.cos(a) * 78, headY - 10 + Math.sin(a) * 78); ctx.stroke();
    }
  }
  ctx.restore();
}

// ============================================================================
// 7. CYNTHIA VON DOOM'S FORBIDDEN IRONBOUND GRIMOIRE (Beat 06)
// ============================================================================
export function drawForbiddenGrimoire(ctx, x, y, t, openU = 1.0, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const spread = lerp(0.32, 1.0, smoothstep(openU));

  ctx.fillStyle = "#1b0d1e";
  ctx.beginPath();
  ctx.moveTo(-176 * spread, 58); ctx.lineTo(-152 * spread, -58);
  ctx.lineTo(0, -34); ctx.lineTo(152 * spread, -58);
  ctx.lineTo(176 * spread, 58); ctx.lineTo(0, 76); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#deb04c"; ctx.lineWidth = 4.2; ctx.stroke();

  ctx.fillStyle = "#ecc266";
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 174 * spread, 56); ctx.lineTo(s * 144 * spread, 60); ctx.lineTo(s * 166 * spread, 28);
    ctx.closePath(); ctx.fill();
  }

  ctx.fillStyle = "#b89f74";
  ctx.beginPath();
  ctx.moveTo(-156 * spread, 48); ctx.lineTo(0, 66); ctx.lineTo(156 * spread, 48);
  ctx.lineTo(154 * spread, 40); ctx.lineTo(0, 56); ctx.lineTo(-154 * spread, 40);
  ctx.closePath(); ctx.fill();

  const pG = ctx.createLinearGradient(-152 * spread, 0, 152 * spread, 0);
  pG.addColorStop(0, "#e2cc9c"); pG.addColorStop(0.42, "#faefd6");
  pG.addColorStop(0.50, "#967e58"); pG.addColorStop(0.58, "#faefd6"); pG.addColorStop(1, "#d8bf8e");
  ctx.fillStyle = pG;
  ctx.beginPath();
  ctx.moveTo(-154 * spread, 42); ctx.lineTo(-134 * spread, -50);
  ctx.quadraticCurveTo(-55 * spread, -60, 0, -34);
  ctx.quadraticCurveTo(55 * spread, -60, 134 * spread, -50);
  ctx.lineTo(154 * spread, 42);
  ctx.quadraticCurveTo(55 * spread, 34, 0, 58);
  ctx.quadraticCurveTo(-55 * spread, 34, -154 * spread, 42);
  ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#8a2232"; ctx.fillRect(-118 * spread, -40, 22 * spread, 16);
  ctx.strokeStyle = "rgba(68, 30, 44, 0.74)"; ctx.lineWidth = 1.9;
  for (let row = 0; row < 6; row++) {
    const ry = -32 + row * 12;
    const xStart = row < 2 ? -90 * spread : -118 * spread;
    ctx.beginPath(); ctx.moveTo(xStart, ry); ctx.lineTo(-22 * spread, ry + 5); ctx.stroke();
  }

  ctx.strokeStyle = "#16a86a"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(72 * spread, -4, 31 * spread, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(72 * spread, -33); ctx.lineTo(97 * spread, 14); ctx.lineTo(47 * spread, 14); ctx.closePath();
  ctx.moveTo(72 * spread, 25); ctx.lineTo(97 * spread, -20); ctx.lineTo(47 * spread, -20); ctx.closePath();
  ctx.stroke();

  ctx.save(); ctx.globalCompositeOperation = "screen";
  const g = ctx.createRadialGradient(0, -18, 12, 0, -56, 178);
  g.addColorStop(0, `rgba(110, 255, 188, ${0.46 * openU})`);
  g.addColorStop(0.5, `rgba(186, 102, 255, ${0.30 * openU})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -48, 178, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}
