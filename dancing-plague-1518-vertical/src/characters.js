// Expressive 2.5D Medieval Strasbourg Cast & Comedy Props (1518)
import { rrPath, drawText, clamp } from "./utils.js";

// ---------------------------------------------------------------------------
// 1. EXPRESSIVE MEDIEVAL DANCER (Hans, Frau Troffea, Crowd Villagers!)
//    Supports dancing arms, kicking medieval boots, eye bags, sweat, thumbs-up, flying hat!
// ---------------------------------------------------------------------------
export function drawMedievalDancer(ctx, x, y, opts = {}) {
  const {
    scale = 1,
    t = 0,
    phase = 0,
    danceSpeed = 10,
    tunicColor = "#2F5D50",
    skirt = false,
    hatColor = "#8C3B2B",
    hasHat = true,
    expr = "happy", // "happy" | "tired" | "shock" | "deadpan" | "calm"
    exhausted = 0, // 0..1 dark eye bags + sweat!
    thumbsUp = false,
    oneFootTap = false,
    sitting = false,
    facing = 1,
  } = opts;

  const beat = danceSpeed > 0 ? Math.sin(t * danceSpeed + phase) : 0;
  const beat2 = danceSpeed > 0 ? Math.cos(t * danceSpeed + phase) : 0;
  const hop = sitting ? 0 : Math.abs(beat) * (danceSpeed > 0 ? 15 : 0);

  ctx.save();
  ctx.translate(x, y - hop);
  ctx.scale(scale * facing, scale);
  ctx.rotate(sitting ? 0 : beat * 0.085);

  // Kicking Medieval Leather Boots!
  const leftKick = oneFootTap ? 0 : (danceSpeed > 0 ? Math.max(0, beat) * 26 : 0);
  const rightKick = oneFootTap ? Math.abs(Math.sin(t * 14)) * 22 : (danceSpeed > 0 ? Math.max(0, -beat) * 26 : 0);

  for (const [side, lx, kick] of [[-1, -20, leftKick], [1, 20, rightKick]]) {
    ctx.save();
    ctx.translate(lx, 108);
    ctx.rotate(side * (kick * 0.022));
    ctx.fillStyle = "#4A2E1B"; ctx.strokeStyle = "#1B100A"; ctx.lineWidth = 3.5;
    ctx.fillRect(-10, -4, 20, 34); ctx.strokeRect(-10, -4, 20, 34);
    // Pointy medieval turnshoe boot!
    ctx.beginPath();
    ctx.ellipse(side * 8, 30, 17, 10, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Articulated Dancing Arms!
  const armL = thumbsUp ? -0.25 : -0.7 + beat * 0.65;
  const armR = thumbsUp ? -1.15 : -0.7 - beat * 0.65;
  for (const [side, ang] of [[-1, armL], [1, armR]]) {
    ctx.save();
    ctx.translate(side * 44, 42);
    ctx.rotate(side * ang);
    ctx.fillStyle = tunicColor; ctx.strokeStyle = "#1B100A"; ctx.lineWidth = 3.5;
    rrPath(ctx, -10, -8, 20, 56, 10); ctx.fill(); ctx.stroke();
    // Hand (with tired Thumbs-Up option on right hand!)
    ctx.fillStyle = "#F5CCA6";
    ctx.beginPath(); ctx.arc(0, 50, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (thumbsUp && side === 1) {
      rrPath(ctx, -4, 30, 9, 20, 4); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // Medieval Tunic / Peasant Dress with leather belt & brass buckle!
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  ctx.fillStyle = tunicColor; ctx.strokeStyle = "#1B100A"; ctx.lineWidth = 4;
  if (skirt) {
    ctx.beginPath();
    ctx.moveTo(-34, 26); ctx.lineTo(34, 26);
    ctx.lineTo(54, 118); ctx.lineTo(-54, 118);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // White linen apron
    ctx.fillStyle = "#F7EED8";
    ctx.beginPath(); ctx.moveTo(-22, 62); ctx.lineTo(22, 62); ctx.lineTo(30, 118); ctx.lineTo(-30, 118); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else {
    rrPath(ctx, -44, 26, 88, 92, 22); ctx.fill(); ctx.stroke();
  }
  // Leather belt + gold buckle
  ctx.fillStyle = "#3E2313"; ctx.fillRect(-42, 68, 84, 14);
  ctx.strokeRect(-42, 68, 84, 14);
  ctx.fillStyle = "#E8AA33"; ctx.fillRect(-10, 66, 20, 18); ctx.strokeRect(-10, 66, 20, 18);
  // White peasant collar
  ctx.fillStyle = "#FFF8EA";
  ctx.beginPath(); ctx.moveTo(-18, 26); ctx.lineTo(0, 46); ctx.lineTo(18, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Head with warm 2.5D shading
  const hg = ctx.createRadialGradient(-10, -28, 6, 0, -14, 46);
  hg.addColorStop(0, "#FFE2C4"); hg.addColorStop(1, "#E3AA7E");
  ctx.fillStyle = hg; ctx.strokeStyle = "#1B100A"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, -14, 38, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Hair / Wimple
  if (skirt) {
    ctx.fillStyle = "#F6EDD8";
    ctx.beginPath(); ctx.arc(0, -20, 40, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.stroke();
  } else {
    ctx.fillStyle = "#4A2E1B";
    ctx.beginPath(); ctx.arc(0, -24, 37, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  }

  // Exhaustion dark eye bags!
  if (exhausted > 0.1) {
    ctx.strokeStyle = `rgba(90, 55, 110, ${(0.55 * clamp(exhausted)).toFixed(3)})`;
    ctx.lineWidth = 3.5;
    for (const ex of [-14, 14]) {
      ctx.beginPath(); ctx.arc(ex, -10, 11, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
  }

  // Expressive Eyes
  for (const ex of [-14, 14]) {
    ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#1B100A"; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(ex, -16, 10, expr === "tired" || expr === "deadpan" ? 7.5 : 10.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#140E0A";
    ctx.beginPath(); ctx.arc(ex + beat2 * 2, -16, 3.8, 0, Math.PI * 2); ctx.fill();
    // Heavy tired eyelids!
    if (expr === "tired" || expr === "deadpan" || exhausted > 0.45) {
      ctx.fillStyle = "#E8B388";
      ctx.fillRect(ex - 11, -28, 22, 10);
      ctx.beginPath(); ctx.moveTo(ex - 10, -18); ctx.lineTo(ex + 10, -18); ctx.stroke();
    }
  }

  // Mouth
  ctx.strokeStyle = "#1B100A"; ctx.lineWidth = 3.2;
  if (expr === "happy") {
    ctx.beginPath(); ctx.arc(0, 2, 12, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  } else if (expr === "shock") {
    ctx.fillStyle = "#521414";
    ctx.beginPath(); ctx.ellipse(0, 10, 9, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (expr === "tired") {
    ctx.beginPath(); ctx.arc(0, 14, 10, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-10, 9); ctx.lineTo(10, 9); ctx.stroke();
  }

  // Flying Sweat Drops when exhausted!
  if (exhausted > 0.2) {
    for (let i = 0; i < 2; i++) {
      const sy = -34 + ((t * 60 + i * 26) % 44);
      ctx.fillStyle = "#7CD8FF";
      ctx.beginPath(); ctx.arc(36 + i * 8, sy, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Medieval Feathered Peasant Cap!
  if (hasHat && !skirt) {
    drawMedievalHat(ctx, 0, -48, hatColor, 1);
  }

  ctx.restore();
}

export function drawMedievalHat(ctx, x, y, color = "#8C3B2B", scale = 1, rot = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
  // Feather plume!
  ctx.fillStyle = "#FFD166"; ctx.strokeStyle = "#1B100A"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(26, -18, 8, 22, 0.55, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Cap body
  ctx.fillStyle = color; ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-40, 6); ctx.quadraticCurveTo(-36, -24, 4, -22); ctx.quadraticCurveTo(38, -20, 42, 6);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#4A2218";
  ctx.beginPath(); ctx.ellipse(0, 7, 46, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 2. TINY EXHAUSTED MEDIEVAL LUTE MUSICIAN (Extra Funny Movement #5!)
// ---------------------------------------------------------------------------
export function drawLuteMusician(ctx, x, y, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  const tremble = Math.sin(t * 48) * 2.5; // Exhausted trembling arms!

  // Green bard tunic
  rrPath(ctx, -34, 24, 68, 84, 18);
  ctx.fillStyle = "#2A6B46"; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = "#14100C"; ctx.stroke();

  // Head with drooping exhausted eyes
  ctx.fillStyle = "#F5CCA6";
  ctx.beginPath(); ctx.arc(0, -10, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  drawMedievalHat(ctx, 0, -34, "#D97706", 0.85);

  for (const ex of [-11, 11]) {
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath(); ctx.ellipse(ex, -12, 8.5, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#140E0A"; ctx.beginPath(); ctx.arc(ex, -12, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#E8B388"; ctx.fillRect(ex - 9, -20, 18, 7);
  }
  ctx.beginPath(); ctx.arc(0, 8, 8, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();

  // Pear-shaped Medieval Lute trembling in his overworked arms!
  ctx.save();
  ctx.translate(tremble, 54);
  ctx.rotate(-0.28);
  ctx.fillStyle = "#B86E34"; ctx.strokeStyle = "#241308"; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(-12, 4, 32, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#3B2010"; ctx.beginPath(); ctx.arc(-8, 4, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5C351B"; ctx.fillRect(16, -4, 48, 12); ctx.strokeRect(16, -4, 48, 12);
  ctx.restore();

  // Exhausted steam puffs rising from his aching arms!
  for (let i = 0; i < 3; i++) {
    const p = (t * 1.4 + i * 0.33) % 1;
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.55 * (1 - p)).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(-32 + i * 32, 24 - p * 46, 5 + p * 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 3. BAFFLED TOWN OFFICIAL GIVING UP WITH SCROLL (Extra Funny Movement #3!)
// ---------------------------------------------------------------------------
export function drawTownOfficial(ctx, x, y, opts = {}) {
  const { scale = 1, giveUp = 0, t = 0 } = opts;
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);

  // Crimson velvet magistrate robe with ermine trim
  rrPath(ctx, -56, 28, 112, 134, 24);
  ctx.fillStyle = "#7D1E28"; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = "#1B0C0E"; ctx.stroke();
  ctx.fillStyle = "#FFF8EA"; ctx.fillRect(-16, 30, 32, 130); ctx.strokeRect(-16, 30, 32, 130);

  // Head + neat Renaissance magistrate beard + velvet cap!
  ctx.fillStyle = "#F5CCA6";
  ctx.beginPath(); ctx.ellipse(0, -14, 38, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Neat rounded grey beard & baffled frown
  ctx.fillStyle = "#DCD5C9";
  ctx.beginPath(); ctx.moveTo(-26, 2); ctx.quadraticCurveTo(0, 34, 26, 2); ctx.quadraticCurveTo(0, 14, -26, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#140E0A"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 4, 9, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();

  // Confused wide eyes + sweat drop when giving up!
  for (const ex of [-14, 14]) {
    ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(ex, -18, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#140E0A"; ctx.beginPath(); ctx.arc(ex + Math.sin(t * 4) * 2, -18, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  if (giveUp > 0.25) {
    ctx.fillStyle = "#7DD3FC"; ctx.strokeStyle = "#1E3A8A"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(30, -34); ctx.quadraticCurveTo(36, -24, 30, -18); ctx.quadraticCurveTo(24, -24, 30, -34); ctx.fill(); ctx.stroke();
  }
  // Flat Renaissance velvet cap
  ctx.fillStyle = "#2E1E2B"; ctx.strokeStyle = "#140E0A"; ctx.lineWidth = 3.5;
  rrPath(ctx, -46, -64, 92, 24, 11); ctx.fill(); ctx.stroke();

  // Arms thrown up in defeat when giving up!
  if (giveUp > 0.3) {
    ctx.strokeStyle = "#7D1E28"; ctx.lineWidth = 14; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-48, 48); ctx.lineTo(-82, -12); ctx.moveTo(48, 48); ctx.lineTo(82, -12); ctx.stroke();
    ctx.fillStyle = "#F5CCA6"; ctx.strokeStyle = "#1B0C0E"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-84, -18, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(84, -18, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Parchment "CITY ORDINANCES" scroll — tossed cleanly to the side when he gives up!
  ctx.save();
  ctx.translate(giveUp * 96, 68 - giveUp * 116);
  ctx.rotate(giveUp * 1.15);
  rrPath(ctx, -56, -30, 112, 60, 8);
  ctx.fillStyle = "#FFF4D8"; ctx.fill(); ctx.lineWidth = 3.2; ctx.strokeStyle = "#3A2212"; ctx.stroke();
  drawText(ctx, "CITY RULES", 0, -9, { size: 13.5, weight: 900, color: "#1E130B" });
  drawText(ctx, "NO DANCING?!", 0, 12, { size: 12, weight: 900, color: "#B82222" });
  ctx.restore();

  if (giveUp > 0.35) {
    rrPath(ctx, -74, -120, 148, 36, 18);
    ctx.fillStyle = "#B82222"; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "#FFD166"; ctx.stroke();
    drawText(ctx, "I GIVE UP!", 0, -101, { size: 20, weight: 900, color: "#FFF8EA" });
  }
  ctx.restore();
}
