// FEATURE-GRADE 100% CODE-DRIVEN CHARACTER RIGS FOR ACT I: "THE MAN BEFORE THE IRON" (V5 DEEP DETAIL)
// Sculpted volumetric lighting, layered hair strands, cloth folds, gold filigree, expressive eyelids & 30fps lip-sync!
// Zero glowing orb on Malachi (Doom's child) per user direction.

import { clamp, lerp } from "./cinema-engine.js?v=locked-v8";

// ============================================================================
// 1. UNMASKED VICTOR VON DOOM (Sculpted Noble Genius -> Frantic -> Burn-Scarred)
// ============================================================================
export function drawUnmaskedVictor(ctx, cx, cy, t, mouth = 0, opts = {}) {
  const {
    scale = 1.0,
    facing = 1,          // -1 left, 0 front, 1 right
    mood = "warm",       // "warm" | "proud" | "focused" | "panic" | "scream"
    armMode = "idle",    // "idle" | "gesture" | "tune" | "slam" | "reach" | "kneelWarm"
    scarAlpha = 0,
    rimColor = "rgba(255, 224, 150, 0.68)"
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const breath = Math.sin(t * 2.1) * 2.8;
  const isPanic = mood === "panic" || mood === "scream";
  const jitterX = isPanic ? Math.sin(t * 36) * 2.3 : 0;
  const jitterY = isPanic ? Math.cos(t * 31) * 1.8 : 0;
  const headTilt = mood === "warm" ? 0.025 * Math.sin(t * 1.1) : (mood === "proud" ? -0.035 : (isPanic ? Math.sin(t * 10) * 0.05 : 0));

  // --- TORSO: Sculpted Tailored Dark-Emerald Velvet Coat with Gold Brocade & Shoulder Epaulettes ---
  const coatG = ctx.createLinearGradient(-140, 60, 140, 340);
  coatG.addColorStop(0, "#296950");
  coatG.addColorStop(0.32, "#174232");
  coatG.addColorStop(0.72, "#0d291e");
  coatG.addColorStop(1, "#04100b");
  ctx.fillStyle = coatG;
  ctx.beginPath();
  ctx.moveTo(-138, 355);
  ctx.bezierCurveTo(-144, 195, -135, 114 + breath, -76, 82 + breath);
  ctx.lineTo(76, 82 + breath);
  ctx.bezierCurveTo(135, 114 + breath, 144, 195, 138, 355);
  ctx.closePath();
  ctx.fill();

  // Deep tailored velvet seam folds & chest drapery
  ctx.strokeStyle = "rgba(4, 16, 11, 0.52)"; ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-94, 108 + breath); ctx.quadraticCurveTo(-82, 212, -98, 348);
  ctx.moveTo(94, 108 + breath); ctx.quadraticCurveTo(82, 212, 98, 348);
  ctx.moveTo(-66, 215 + breath); ctx.quadraticCurveTo(-60, 280, -68, 348);
  ctx.moveTo(66, 215 + breath); ctx.quadraticCurveTo(60, 280, 68, 348);
  ctx.stroke();

  // Ornate Gilded Latverian Shoulder Epaulette Piping
  ctx.strokeStyle = "rgba(226, 182, 88, 0.58)"; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-116, 114 + breath); ctx.quadraticCurveTo(-96, 98 + breath, -72, 90 + breath);
  ctx.moveTo(116, 114 + breath); ctx.quadraticCurveTo(96, 98 + breath, 72, 90 + breath);
  ctx.stroke();

  // Crisp directional rim light along shoulders
  ctx.strokeStyle = rimColor; ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-134, 218); ctx.quadraticCurveTo(-130, 110 + breath, -72, 82 + breath);
  ctx.moveTo(134, 218); ctx.quadraticCurveTo(130, 110 + breath, 72, 82 + breath);
  ctx.stroke();

  // High-Collar Ivory Shirt, Folded Collar Tips & Sculpted Silk Emerald Cravat
  const shirtG = ctx.createLinearGradient(-40, 82, 40, 212);
  shirtG.addColorStop(0, "#faf6ec"); shirtG.addColorStop(1, "#c4bba8");
  ctx.fillStyle = shirtG;
  ctx.beginPath();
  ctx.moveTo(-42, 80 + breath); ctx.lineTo(42, 80 + breath);
  ctx.lineTo(20, 214 + breath); ctx.lineTo(-20, 214 + breath);
  ctx.closePath(); ctx.fill();
  // Crisp collar wings
  ctx.strokeStyle = "rgba(130, 118, 98, 0.45)"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-36, 84 + breath); ctx.lineTo(-14, 112 + breath);
  ctx.moveTo(36, 84 + breath); ctx.lineTo(14, 112 + breath);
  ctx.stroke();

  // Layered Emerald Silk Cravat with subtle diagonal silk highlight
  const cravG = ctx.createLinearGradient(-18, 98, 18, 222);
  cravG.addColorStop(0, "#2b825f"); cravG.addColorStop(0.5, "#17543c"); cravG.addColorStop(1, "#0a291c");
  ctx.fillStyle = cravG;
  ctx.beginPath();
  ctx.moveTo(-16, 98 + breath); ctx.lineTo(16, 98 + breath);
  ctx.lineTo(24, 198 + breath); ctx.lineTo(0, 224 + breath); ctx.lineTo(-24, 198 + breath);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(120, 232, 185, 0.22)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-10, 112 + breath); ctx.lineTo(10, 185 + breath); ctx.stroke();

  // Double-Breasted Sculpted Velvet Lapels with Gold Brocade Trim & Engraved Brass Coat Buttons
  ctx.fillStyle = "#0b241a";
  ctx.beginPath();
  ctx.moveTo(-66, 84 + breath); ctx.lineTo(-34, 84 + breath); ctx.lineTo(-18, 216 + breath); ctx.lineTo(-56, 178 + breath); ctx.closePath();
  ctx.moveTo(66, 84 + breath); ctx.lineTo(34, 84 + breath); ctx.lineTo(18, 216 + breath); ctx.lineTo(56, 178 + breath); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#e3b85e"; ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-64, 86 + breath); ctx.lineTo(-54, 178 + breath); ctx.lineTo(-20, 216 + breath); ctx.lineTo(-28, 355);
  ctx.moveTo(64, 86 + breath); ctx.lineTo(54, 178 + breath); ctx.lineTo(20, 216 + breath); ctx.lineTo(28, 355);
  ctx.stroke();
  // Subtle inner gold filigree stitch along lapels
  ctx.strokeStyle = "rgba(255, 228, 148, 0.36)"; ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-58, 94 + breath); ctx.lineTo(-49, 174 + breath); ctx.lineTo(-24, 206 + breath);
  ctx.moveTo(58, 94 + breath); ctx.lineTo(49, 174 + breath); ctx.lineTo(24, 206 + breath);
  ctx.stroke();

  // Gilded Latverian Diamond Cravat Clasp & Engraved Double-Breasted Coat Buttons
  ctx.fillStyle = "#ffe596";
  ctx.beginPath(); ctx.moveTo(0, 118 + breath); ctx.lineTo(8, 130 + breath); ctx.lineTo(0, 142 + breath); ctx.lineTo(-8, 130 + breath); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#9e7224"; ctx.lineWidth = 1.3; ctx.stroke();
  for (const by of [244, 292]) {
    for (const bx of [-45, 45]) {
      ctx.fillStyle = "#dfb256";
      ctx.beginPath(); ctx.arc(bx, by, 5.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff1c2";
      ctx.beginPath(); ctx.arc(bx - 1.5, by - 1.5, 2.0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // --- ARTICULATED ARMS & EXPRESSIVE HANDS WITH GOLD CUFFS ---
  if (armMode === "gesture") {
    const wave = Math.sin(t * 2.6) * 8 + mouth * 10;
    ctx.strokeStyle = "#164030"; ctx.lineWidth = 36; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(100, 134 + breath); ctx.quadraticCurveTo(138, 194, 94 + facing * 14, 216 - wave); ctx.stroke();
    ctx.strokeStyle = "#e0b356"; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(86 + facing * 12, 205 - wave); ctx.lineTo(106 + facing * 12, 223 - wave); ctx.stroke();
    ctx.fillStyle = "#e3b598";
    ctx.beginPath(); ctx.ellipse(89 + facing * 16, 214 - wave, 18, 12, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#cc9678"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(78 + facing * 16, 212 - wave); ctx.lineTo(96 + facing * 16, 208 - wave); ctx.stroke();
  } else if (armMode === "tune") {
    const f1 = Math.sin(t * 3.1) * 7, f2 = Math.cos(t * 2.7) * 7;
    ctx.strokeStyle = "#164030"; ctx.lineWidth = 34; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-102, 136 + breath); ctx.quadraticCurveTo(-136, 198, -76, 186 + f1);
    ctx.moveTo(102, 136 + breath); ctx.quadraticCurveTo(136, 198, 76, 180 + f2);
    ctx.stroke();
    // Gold sleeve cuffs
    ctx.strokeStyle = "#dfb356"; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-88, 178 + f1); ctx.lineTo(-76, 196 + f1);
    ctx.moveTo(88, 172 + f2); ctx.lineTo(76, 190 + f2);
    ctx.stroke();
    ctx.fillStyle = "#e3b598";
    ctx.beginPath(); ctx.ellipse(-70, 182 + f1, 17, 11, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(70, 176 + f2, 17, 11, -0.3, 0, Math.PI * 2); ctx.fill();
  } else if (armMode === "kneelWarm" || armMode === "kneelOrb") {
    // Warm fatherly outstretched open hand reaching tenderly toward Malachi's tiny hand (NO glowing orb!)
    const bob = Math.sin(t * 2.2) * 5;
    ctx.strokeStyle = "#164030"; ctx.lineWidth = 34; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(100, 134 + breath); ctx.quadraticCurveTo(146, 166, 188, 132 + bob); ctx.stroke();
    ctx.strokeStyle = "#e0b356"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(176, 124 + bob); ctx.lineTo(188, 144 + bob); ctx.stroke();
    ctx.fillStyle = "#e6b89c";
    ctx.beginPath(); ctx.ellipse(202, 126 + bob, 19, 11, -0.22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e6b89c"; ctx.lineWidth = 4.5;
    for (let f = -1; f <= 1; f++) {
      ctx.beginPath(); ctx.moveTo(214, 124 + bob + f * 3); ctx.lineTo(228, 119 + bob + f * 5); ctx.stroke();
    }
  } else if (armMode === "slam") {
    const slamY = 234 + Math.abs(Math.sin(t * 11)) * 28;
    ctx.strokeStyle = "#153d2e"; ctx.lineWidth = 40; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-106, 132 + breath); ctx.quadraticCurveTo(-144, 196, -88, slamY);
    ctx.moveTo(106, 132 + breath); ctx.quadraticCurveTo(144, 196, 88, slamY);
    ctx.stroke();
    ctx.strokeStyle = "#dfb356"; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-102, slamY - 12); ctx.lineTo(-78, slamY - 4);
    ctx.moveTo(102, slamY - 12); ctx.lineTo(78, slamY - 4);
    ctx.stroke();
    ctx.fillStyle = "#e0b092";
    ctx.beginPath(); ctx.ellipse(-86, slamY + 6, 22, 16, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(86, slamY + 6, 22, 16, -0.15, 0, Math.PI * 2); ctx.fill();
  } else if (armMode === "reach") {
    const reachX = 175 + Math.sin(t * 4) * 8;
    const reachY = 122 - Math.sin(t * 3) * 10;
    ctx.strokeStyle = "#153f2f"; ctx.lineWidth = 38; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(96, 124 + breath); ctx.quadraticCurveTo(140, 134, reachX, reachY); ctx.stroke();
    ctx.fillStyle = "#e2b294";
    ctx.beginPath(); ctx.ellipse(reachX + 14, reachY - 4, 23, 15, -0.18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e2b294"; ctx.lineWidth = 5.5;
    for (let f = -2; f <= 2; f++) {
      ctx.beginPath(); ctx.moveTo(reachX + 26, reachY - 4 + f * 4);
      ctx.lineTo(reachX + 50, reachY - 11 + f * 8.5); ctx.stroke();
    }
  }

  // --- SCULPTED NECK & HEAD ---
  ctx.save();
  ctx.translate(jitterX, breath * 0.65 + jitterY);
  ctx.rotate(headTilt);

  const neckG = ctx.createLinearGradient(-24, 34, 24, 92);
  neckG.addColorStop(0, "#b57f62"); neckG.addColorStop(0.55, "#e2ae90"); neckG.addColorStop(1, "#99654c");
  ctx.fillStyle = neckG;
  ctx.fillRect(-23, 36, 46, 56);
  ctx.fillStyle = "rgba(85, 42, 28, 0.36)";
  ctx.beginPath(); ctx.ellipse(0, 56, 26, 12, 0, 0, Math.PI * 2); ctx.fill();

  // Ears with inner conch shading
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#cc9478";
    ctx.beginPath(); ctx.ellipse(side * 55, -2, 9.5, 17, side * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(115, 64, 44, 0.45)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(side * 54, -2, 5, 0, Math.PI * 2); ctx.stroke();
  }

  // Sharp aristocratic Eastern European face contour
  const faceG = ctx.createLinearGradient(-56, -72, 56, 56);
  faceG.addColorStop(0, "#f6ccb2");
  faceG.addColorStop(0.50, "#e3b092");
  faceG.addColorStop(1, "#ab7358");
  ctx.fillStyle = faceG;
  ctx.beginPath();
  ctx.moveTo(-53, -34);
  ctx.lineTo(-50, 14);
  ctx.quadraticCurveTo(-40, 44, -18, 56);
  ctx.quadraticCurveTo(0, 66, 18, 56);
  ctx.quadraticCurveTo(40, 44, 50, 14);
  ctx.lineTo(53, -34);
  ctx.quadraticCurveTo(53, -84, 0, -84);
  ctx.quadraticCurveTo(-53, -84, -53, -34);
  ctx.closePath();
  ctx.fill();

  // Smooth sculpted cheek & jaw contour shading
  const jawSh = ctx.createLinearGradient(-53, 0, 53, 0);
  jawSh.addColorStop(0, "rgba(105, 55, 38, 0.26)");
  jawSh.addColorStop(0.24, "rgba(105, 55, 38, 0)");
  jawSh.addColorStop(0.76, "rgba(105, 55, 38, 0)");
  jawSh.addColorStop(1, "rgba(92, 46, 32, 0.32)");
  ctx.fillStyle = jawSh;
  ctx.fill();

  // Layered Swept Dark Hair with Individual Hair Strands & Rim Sheen
  const hairG = ctx.createLinearGradient(-64, -104, 62, -16);
  hairG.addColorStop(0, "#422f24"); hairG.addColorStop(0.45, "#1d1310"); hairG.addColorStop(1, "#0a0605");
  ctx.fillStyle = hairG;
  ctx.beginPath();
  ctx.moveTo(-56, -4);
  ctx.quadraticCurveTo(-65, -56, -44, -86);
  ctx.quadraticCurveTo(-12, -104, 28, -94);
  ctx.quadraticCurveTo(64, -76, 56, -4);
  ctx.lineTo(49, -24);
  ctx.quadraticCurveTo(46, -54, 20, -60);
  ctx.lineTo(10, -48);
  ctx.quadraticCurveTo(-10, -64, -36, -52);
  ctx.quadraticCurveTo(-48, -44, -49, -18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 232, 188, 0.26)"; ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-38, -78); ctx.quadraticCurveTo(2, -92, 38, -72);
  ctx.moveTo(-26, -68); ctx.quadraticCurveTo(8, -78, 34, -62);
  ctx.stroke();

  // Piercing Intelligent Steel-Green Eyes + Sculpted Eyelid Creases & Catchlights
  const shiftX = facing * 5.5;
  const blink = isPanic ? 1 : (Math.sin(t * 0.85 + 1.2) > 0.968 ? 0.12 : 1);
  const eyeOpen = (isPanic ? 1.16 : 0.96) * blink;
  for (const ex of [-21 + shiftX, 21 + shiftX]) {
    ctx.strokeStyle = "rgba(115, 65, 48, 0.34)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(ex, -11, 13.5, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    if (eyeOpen > 0.25) {
      ctx.fillStyle = "#fcfaf5";
      ctx.beginPath(); ctx.ellipse(ex, -10, 12.2, 6.2 * eyeOpen, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2b5946";
      ctx.beginPath(); ctx.arc(ex + facing * 2, -10, 5.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#080d0b";
      ctx.beginPath(); ctx.arc(ex + facing * 2, -10, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(ex + facing * 2 - 1.7, -11.7, 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#261812"; ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.arc(ex, -9, 12.4, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    } else {
      // Natural closed skin-toned eyelid lash line during blink!
      ctx.strokeStyle = "#261812"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(ex - 11, -10); ctx.quadraticCurveTo(ex, -7, ex + 11, -10); ctx.stroke();
    }
  }

  // Sculpted Expressive Eyebrows
  ctx.strokeStyle = "#211510"; ctx.lineWidth = 4.0; ctx.lineCap = "round";
  if (isPanic) {
    ctx.beginPath();
    ctx.moveTo(-36 + shiftX, -20); ctx.lineTo(-10 + shiftX, -27);
    ctx.moveTo(36 + shiftX, -20); ctx.lineTo(10 + shiftX, -27);
    ctx.stroke();
  } else if (mood === "focused") {
    ctx.beginPath();
    ctx.moveTo(-35 + shiftX, -24); ctx.lineTo(-9 + shiftX, -21);
    ctx.moveTo(35 + shiftX, -24); ctx.lineTo(9 + shiftX, -21);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-35 + shiftX, -24); ctx.quadraticCurveTo(-21 + shiftX, -29, -9 + shiftX, -24);
    ctx.moveTo(9 + shiftX, -24); ctx.quadraticCurveTo(21 + shiftX, -29, 35 + shiftX, -24);
    ctx.stroke();
  }

  // Sculpted Nose Bridge Highlight & Shadow
  ctx.strokeStyle = "rgba(128, 78, 56, 0.58)"; ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(shiftX - 1, -12); ctx.lineTo(shiftX + facing * 3.5, 11); ctx.lineTo(shiftX - facing * 2.5, 13.5);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 234, 214, 0.35)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(shiftX - 3, -10); ctx.lineTo(shiftX + facing * 1.2, 8); ctx.stroke();

  // 30fps Lip-Synced Mouth
  const mOpen = clamp(mouth, 0, 1);
  const my = 31;
  if (mood === "scream" || (isPanic && mOpen > 0.25)) {
    const h = 7 + mOpen * 15;
    ctx.fillStyle = "#3b1014";
    ctx.beginPath(); ctx.ellipse(shiftX, my + 2, 16 + mOpen * 5, h, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2ebe4";
    ctx.fillRect(shiftX - 11, my - h + 4, 22, 4.5);
  } else if (mOpen > 0.08) {
    const h = 3.2 + mOpen * 10;
    ctx.fillStyle = "#4d1d1f";
    ctx.beginPath(); ctx.ellipse(shiftX, my, 13 + mOpen * 4, h, 0, 0, Math.PI * 2); ctx.fill();
    if (h > 5.8) { ctx.fillStyle = "#f2ebe4"; ctx.fillRect(shiftX - 9, my - h + 2.8, 18, 3.2); }
  } else if (mood === "warm" || mood === "proud") {
    ctx.strokeStyle = "#7a3e34"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-14 + shiftX, my - 1); ctx.quadraticCurveTo(shiftX, my + 6.5, 15 + shiftX, my - 2); ctx.stroke();
  } else {
    ctx.strokeStyle = "#7a3e34"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-12 + shiftX, my + 1); ctx.lineTo(12 + shiftX, my + 1); ctx.stroke();
  }

  // Searing Crimson-Emerald Plasma Scars (detonation & aftermath)
  if (scarAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = clamp(scarAlpha, 0, 1);
    ctx.strokeStyle = "#8a121d"; ctx.lineWidth = 5.5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(14, -36); ctx.lineTo(28, -14); ctx.lineTo(22, 16); ctx.lineTo(36, 36);
    ctx.moveTo(28, -14); ctx.lineTo(44, 4);
    ctx.stroke();
    ctx.strokeStyle = "#ff684a"; ctx.lineWidth = 2.2;
    ctx.shadowColor = "#ff4030"; ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

// ============================================================================
// 2. SUE STORM (Sculpted Retro-Futuristic Future Foundation Jacket & Blonde Bob)
// ============================================================================
export function drawSueStorm(ctx, cx, cy, t, mouth = 0, opts = {}) {
  const {
    scale = 1.0,
    facing = -1,
    mood = "warm",
    holdTablet = false,
    handOnShoulder = false,
    rimColor = "rgba(180, 238, 255, 0.58)"
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const breath = Math.sin(t * 2.0 + 1.1) * 2.6;
  const headTilt = mood === "warm" ? -0.02 * Math.sin(t * 1.0 + 0.5) : 0.035;

  // --- TORSO: Tailored Cerulean & Ivory Future Foundation Uniform with Panel Seams ---
  const suitG = ctx.createLinearGradient(-114, 65, 114, 330);
  suitG.addColorStop(0, "#55b8eb");
  suitG.addColorStop(0.5, "#236c9c");
  suitG.addColorStop(1, "#0f3752");
  ctx.fillStyle = suitG;
  ctx.beginPath();
  ctx.moveTo(-114, 355);
  ctx.bezierCurveTo(-118, 195, -110, 116 + breath, -60, 84 + breath);
  ctx.lineTo(60, 84 + breath);
  ctx.bezierCurveTo(110, 116 + breath, 118, 195, 114, 355);
  ctx.closePath();
  ctx.fill();

  // Tailored seam paneling & subtle torso shading
  ctx.strokeStyle = "rgba(10, 38, 62, 0.42)"; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-76, 126 + breath); ctx.quadraticCurveTo(-68, 230, -82, 348);
  ctx.moveTo(76, 126 + breath); ctx.quadraticCurveTo(68, 230, 82, 348);
  ctx.stroke();

  // Crisp White Future Foundation Sculpted Shoulder Yoke & Ribbed Collar
  const yokeG = ctx.createLinearGradient(0, 78, 0, 146);
  yokeG.addColorStop(0, "#ffffff"); yokeG.addColorStop(1, "#d5e8f5");
  ctx.fillStyle = yokeG;
  ctx.beginPath();
  ctx.moveTo(-84, 96 + breath);
  ctx.quadraticCurveTo(0, 146 + breath, 84, 96 + breath);
  ctx.lineTo(60, 80 + breath); ctx.lineTo(-60, 80 + breath);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(38, 108, 152, 0.35)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-82, 98 + breath); ctx.quadraticCurveTo(0, 148 + breath, 82, 98 + breath); ctx.stroke();

  // Geometric Future Foundation Emblem with subtle silver bevel
  ctx.fillStyle = "#ebf7ff";
  ctx.beginPath(); ctx.arc(0, 154 + breath, 19.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#165278"; ctx.lineWidth = 2.8; ctx.stroke();
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(4, 164 + breath); ctx.lineTo(4, 144 + breath); ctx.lineTo(-7, 156 + breath); ctx.lineTo(8, 156 + breath);
  ctx.stroke();

  ctx.strokeStyle = rimColor; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-110, 200); ctx.quadraticCurveTo(-104, 112 + breath, -56, 84 + breath);
  ctx.moveTo(110, 200); ctx.quadraticCurveTo(104, 112 + breath, 56, 84 + breath);
  ctx.stroke();

  if (holdTablet) {
    const hover = Math.sin(t * 2.4) * 4;
    ctx.strokeStyle = "#206591"; ctx.lineWidth = 30; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-86, 140 + breath); ctx.quadraticCurveTo(-106, 206, -42, 224 + hover); ctx.stroke();
    ctx.fillStyle = "#f2c6ac";
    ctx.beginPath(); ctx.ellipse(-34, 224 + hover, 15, 10, -0.2, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.translate(facing * 26, 212 + hover);
    ctx.rotate(facing * -0.08);
    ctx.fillStyle = "rgba(68, 222, 255, 0.24)";
    ctx.strokeStyle = "rgba(155, 246, 255, 0.90)"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(-64, -40, 128, 78, 8); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(185, 250, 255, 0.35)"; ctx.lineWidth = 1;
    for (let gx = -48; gx <= 48; gx += 16) { ctx.beginPath(); ctx.moveTo(gx, -34); ctx.lineTo(gx, 32); ctx.stroke(); }
    ctx.strokeStyle = "rgba(195, 252, 255, 0.92)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -2, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -2, 38, 10, 0.4, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  } else if (handOnShoulder) {
    ctx.strokeStyle = "#206591"; ctx.lineWidth = 30; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(86, 140 + breath); ctx.quadraticCurveTo(138, 165, 178, 138); ctx.stroke();
    ctx.fillStyle = "#f2c6ac";
    ctx.beginPath(); ctx.ellipse(186, 136, 17, 11, -0.15, 0, Math.PI * 2); ctx.fill();
  }

  // --- NECK, SCULPTED RETRO BLONDE BOB & EXPRESSIVE FACE ---
  ctx.save();
  ctx.translate(0, breath * 0.65);
  ctx.rotate(headTilt);

  const backHairG = ctx.createLinearGradient(-68, -86, 68, 56);
  backHairG.addColorStop(0, "#fff2c2"); backHairG.addColorStop(0.5, "#d8a64f"); backHairG.addColorStop(1, "#8c5f20");
  ctx.fillStyle = backHairG;
  ctx.beginPath();
  ctx.moveTo(-64, 34);
  ctx.bezierCurveTo(-72, -32, -56, -88, 0, -88);
  ctx.bezierCurveTo(56, -88, 72, -32, 64, 34);
  ctx.quadraticCurveTo(52, 56, 30, 44);
  ctx.lineTo(-30, 44);
  ctx.quadraticCurveTo(-52, 56, -64, 34);
  ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#e6b89c"; ctx.fillRect(-17, 34, 34, 52);
  ctx.fillStyle = "rgba(130, 74, 56, 0.24)"; ctx.beginPath(); ctx.ellipse(0, 50, 20, 9, 0, 0, Math.PI * 2); ctx.fill();

  const faceG = ctx.createLinearGradient(-47, -64, 47, 52);
  faceG.addColorStop(0, "#fce4d2"); faceG.addColorStop(0.55, "#f0c6aa"); faceG.addColorStop(1, "#c99579");
  ctx.fillStyle = faceG;
  ctx.beginPath();
  ctx.moveTo(-46, -28);
  ctx.quadraticCurveTo(-46, 20, -23, 44);
  ctx.quadraticCurveTo(0, 57, 23, 44);
  ctx.quadraticCurveTo(46, 20, 46, -28);
  ctx.quadraticCurveTo(46, -74, 0, -74);
  ctx.quadraticCurveTo(-46, -74, -46, -28);
  ctx.closePath(); ctx.fill();

  // Sleek side-parted blonde bangs with soft golden strand highlights
  ctx.fillStyle = backHairG;
  ctx.beginPath();
  ctx.moveTo(-54, -14);
  ctx.bezierCurveTo(-56, -64, -36, -86, 0, -86);
  ctx.bezierCurveTo(38, -86, 56, -64, 54, -14);
  ctx.quadraticCurveTo(44, -46, 16, -54);
  ctx.quadraticCurveTo(-18, -48, -48, -22);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255, 250, 226, 0.48)"; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-30, -74); ctx.quadraticCurveTo(4, -84, 34, -70);
  ctx.moveTo(-24, -64); ctx.quadraticCurveTo(8, -72, 36, -58);
  ctx.stroke();

  const shiftX = facing * 4.5;
  const blink = Math.sin(t * 0.92 + 2.4) > 0.968 ? 0.12 : 1;
  for (const ex of [-19 + shiftX, 19 + shiftX]) {
    ctx.strokeStyle = "rgba(135, 86, 65, 0.30)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(ex, -9, 12.6, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    if (blink > 0.25) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(ex, -8, 11.4, 6.5 * blink, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2b7eb8";
      ctx.beginPath(); ctx.arc(ex + facing * 1.8, -8, 5.0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0a1622";
      ctx.beginPath(); ctx.arc(ex + facing * 1.8, -8, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(ex + facing * 1.8 - 1.6, -9.7, 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#3d281b"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(ex, -7, 11.6, Math.PI * 1.10, Math.PI * 1.90); ctx.stroke();
    } else {
      ctx.strokeStyle = "#3d281b"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(ex - 10.5, -8); ctx.quadraticCurveTo(ex, -5, ex + 10.5, -8); ctx.stroke();
    }
  }

  ctx.strokeStyle = "#8a6330"; ctx.lineWidth = 2.8; ctx.lineCap = "round";
  if (mood === "sad" || mood === "solemn") {
    ctx.beginPath();
    ctx.moveTo(-30 + shiftX, -19); ctx.quadraticCurveTo(-19 + shiftX, -22, -8 + shiftX, -26);
    ctx.moveTo(8 + shiftX, -26); ctx.quadraticCurveTo(19 + shiftX, -22, 30 + shiftX, -19);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-30 + shiftX, -22); ctx.quadraticCurveTo(-19 + shiftX, -27, -8 + shiftX, -22);
    ctx.moveTo(8 + shiftX, -22); ctx.quadraticCurveTo(19 + shiftX, -27, 30 + shiftX, -22);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(150, 102, 78, 0.45)"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(shiftX, -8); ctx.lineTo(shiftX + facing * 2, 10); ctx.stroke();

  const mOpen = clamp(mouth, 0, 1);
  const my = 27;
  if (mOpen > 0.08) {
    const h = 3.0 + mOpen * 9.5;
    ctx.fillStyle = "#8a363c";
    ctx.beginPath(); ctx.ellipse(shiftX, my, 11.5 + mOpen * 3.5, h, 0, 0, Math.PI * 2); ctx.fill();
    if (h > 5.2) { ctx.fillStyle = "#fcfaf5"; ctx.fillRect(shiftX - 8, my - h + 2.5, 16, 2.8); }
  } else if (mood === "warm") {
    ctx.strokeStyle = "#b55258"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-12 + shiftX, my - 1); ctx.quadraticCurveTo(shiftX, my + 6.5, 12 + shiftX, my - 1); ctx.stroke();
  } else {
    ctx.strokeStyle = "#a35056"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-11 + shiftX, my + 2); ctx.quadraticCurveTo(shiftX, my - 1, 11 + shiftX, my + 2); ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

// ============================================================================
// 3. VALERIA & YOUNG MALACHI (Sculpted Deep Detail — NO Glowing Orb on Child!)
// ============================================================================
export function drawValeriaAndMalachi(ctx, cx, cy, t, opts = {}) {
  const { scale = 1.0, waving = false, panic = false } = opts;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const sway = Math.sin(t * 1.9) * 4.0;
  const bounce = Math.sin(t * 3.0) * 3.0;

  ctx.save();
  ctx.translate(sway, 0);

  // Flowing Sculpted Auburn Hair Back with Warm Sunlit Rim Highlights
  const hairG = ctx.createLinearGradient(-52, -138, 52, 46);
  hairG.addColorStop(0, "#8f4026"); hairG.addColorStop(0.5, "#5e2514"); hairG.addColorStop(1, "#2e0f08");
  ctx.fillStyle = hairG;
  ctx.beginPath();
  ctx.moveTo(-50, -104);
  ctx.bezierCurveTo(-68, -40, -64, 10, -48, 44);
  ctx.lineTo(46, 44);
  ctx.bezierCurveTo(64, 10, 66, -40, 48, -104);
  ctx.quadraticCurveTo(0, -150, -50, -104);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255, 206, 140, 0.25)"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-36, -118); ctx.quadraticCurveTo(-54, -40, -42, 32); ctx.stroke();

  // Warm Golden-Amber Latverian Velvet Gown with Embroidered Gold Bodice Trim & Pleated Skirt
  const dressG = ctx.createLinearGradient(-84, -18, 86, 255);
  dressG.addColorStop(0, "#eda958"); dressG.addColorStop(0.45, "#bd6f28"); dressG.addColorStop(1, "#542a0d");
  ctx.fillStyle = dressG;
  ctx.beginPath();
  ctx.moveTo(-88, 258);
  ctx.quadraticCurveTo(-64, 126, -41, 62);
  ctx.quadraticCurveTo(-50, 24, -45, -10);
  ctx.lineTo(43, -10);
  ctx.quadraticCurveTo(50, 24, 41, 62);
  ctx.quadraticCurveTo(68, 126, 90, 258);
  ctx.closePath(); ctx.fill();

  // Ornate Gold Embroidered Collar Lace, Waist Sash & Pleat Shading
  ctx.strokeStyle = "#f7d484"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-42, -8); ctx.quadraticCurveTo(0, 18, 40, -8); ctx.stroke();
  ctx.fillStyle = "#f2c872"; ctx.fillRect(-41, 55, 82, 11);
  ctx.strokeStyle = "#9e651c"; ctx.lineWidth = 1.6; ctx.strokeRect(-41, 55, 82, 11);
  ctx.strokeStyle = "rgba(85, 36, 10, 0.34)"; ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-26, 68); ctx.lineTo(-50, 250);
  ctx.moveTo(0, 68); ctx.lineTo(-2, 252);
  ctx.moveTo(24, 68); ctx.lineTo(46, 250);
  ctx.stroke();

  // Neck & Gleaming Silver Heirloom Pendant (foreshadowing the crater scene!)
  ctx.fillStyle = "#f2c8ac"; ctx.fillRect(-13, -44, 26, 40);
  ctx.strokeStyle = "rgba(235, 245, 255, 0.90)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-13, -12); ctx.quadraticCurveTo(0, 14, 13, -12); ctx.stroke();
  ctx.fillStyle = "#f4faff";
  ctx.shadowColor = "rgba(220, 245, 255, 0.85)"; ctx.shadowBlur = 9;
  ctx.beginPath(); ctx.arc(0, 9, 5.4, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  // Valeria's Sculpted Face with Warm Features & Expressive Eyes
  const vFaceG = ctx.createLinearGradient(-34, -110, 34, -36);
  vFaceG.addColorStop(0, "#fce1cc"); vFaceG.addColorStop(0.6, "#f2c4a6"); vFaceG.addColorStop(1, "#c99476");
  ctx.fillStyle = vFaceG;
  ctx.beginPath(); ctx.ellipse(0, -76, 34, 41, 0.04, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#73321e";
  ctx.beginPath();
  ctx.moveTo(-39, -80); ctx.quadraticCurveTo(-28, -125, 6, -121);
  ctx.quadraticCurveTo(41, -117, 39, -74); ctx.quadraticCurveTo(14, -98, -12, -96); ctx.closePath(); ctx.fill();

  for (const ex of [-13, 10]) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(ex, -78, 6.2, 3.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3b2216";
    ctx.beginPath(); ctx.arc(ex - 0.8, -78, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(ex - 1.6, -79, 0.9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3a1e14"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(ex, -77.5, 6.4, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  }
  ctx.strokeStyle = "#5c2b1c"; ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-20, -86); ctx.quadraticCurveTo(-13, -89, -6, -86);
  ctx.moveTo(4, -86); ctx.quadraticCurveTo(10, -89, 17, -86);
  ctx.stroke();

  if (panic) {
    ctx.fillStyle = "#4d1418"; ctx.beginPath(); ctx.ellipse(-2, -56, 8, 7, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = "#a34a46"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-11, -59); ctx.quadraticCurveTo(-2, -51, 9, -60); ctx.stroke();
  }

  // Valeria's Arms Cradling / Shielding Malachi
  ctx.strokeStyle = "#d48a3d"; ctx.lineWidth = 22; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-40, 14); ctx.quadraticCurveTo(-78, 55, -54, 34 + bounce * 0.4);
  ctx.moveTo(40, 14); ctx.quadraticCurveTo(12, 68, -44, 52 + bounce * 0.4);
  ctx.stroke();

  // --- YOUNG MALACHI (Detailed Sculpted Toddler — ZERO Glowing Orb!) ---
  ctx.save();
  ctx.translate(panic ? -52 : -68, -26 + bounce);
  // Tailored miniature Latverian emerald toddler tunic with gold collar trim & tiny brass buttons
  const mCoatG = ctx.createLinearGradient(-24, 18, 24, 80);
  mCoatG.addColorStop(0, "#28805e"); mCoatG.addColorStop(1, "#134532");
  ctx.fillStyle = mCoatG;
  ctx.beginPath(); ctx.roundRect(-24, 18, 48, 62, 16); ctx.fill();
  ctx.strokeStyle = "#e6bc65"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-14, 20); ctx.quadraticCurveTo(0, 30, 14, 20); ctx.stroke();
  ctx.fillStyle = "#f2cc78";
  ctx.beginPath(); ctx.arc(0, 40, 2.5, 0, Math.PI * 2); ctx.arc(0, 54, 2.5, 0, Math.PI * 2); ctx.fill();

  // Sculpted toddler face & soft dark curls
  const mFaceG = ctx.createLinearGradient(-24, -28, 24, 18);
  mFaceG.addColorStop(0, "#fde3cf"); mFaceG.addColorStop(1, "#dfad8f");
  ctx.fillStyle = mFaceG;
  ctx.beginPath(); ctx.arc(0, -6, 25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#261812";
  ctx.beginPath(); ctx.arc(0, -13, 25, Math.PI * 1.05, Math.PI * 2.02); ctx.fill();
  // Soft baby curls along forehead
  ctx.beginPath(); ctx.arc(-10, -24, 6, 0, Math.PI * 2); ctx.arc(2, -26, 6.5, 0, Math.PI * 2); ctx.arc(13, -23, 5.5, 0, Math.PI * 2); ctx.fill();

  // Expressive bright toddler eyes with catchlights
  for (const ex of [-9, 8]) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(ex, -6, 4.6, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#211610";
    ctx.beginPath(); ctx.arc(ex - 0.5, -6, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(ex - 1.2, -6.9, 0.85, 0, Math.PI * 2); ctx.fill();
  }
  if (panic) {
    ctx.fillStyle = "#5c171c"; ctx.beginPath(); ctx.arc(0, 7, 5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = "#a34a46"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-7, 5); ctx.quadraticCurveTo(0, 12, 7, 5); ctx.stroke();
  }

  // Malachi's tiny arm reaching happily toward Victor or waving excitedly behind glass
  ctx.strokeStyle = "#1f6b4e"; ctx.lineWidth = 14; ctx.lineCap = "round";
  if (panic) {
    ctx.beginPath(); ctx.moveTo(12, 28); ctx.lineTo(44, 16); ctx.stroke();
    ctx.fillStyle = "#f7cfb5"; ctx.beginPath(); ctx.arc(46, 15, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    const armAng = waving ? Math.sin(t * 7.5) * 0.35 - 0.55 : -0.18 + Math.sin(t * 2.4) * 0.10;
    const hx = -20 - Math.cos(armAng) * 44, hy = 30 + Math.sin(armAng) * 44;
    ctx.beginPath(); ctx.moveTo(-20, 30); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = "#f7cfb5";
    ctx.beginPath(); ctx.arc(hx - Math.cos(armAng) * 5, hy + Math.sin(armAng) * 5, 7.6, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// 4. FRAMED UNIVERSITY PHOTOGRAPH (Ornate Baroque Brass Frame + Young Trio)
// ============================================================================
export function drawUniversityPhoto(ctx, cx, cy, scale = 1.0, rot = -0.05) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  // Soft cast drop shadow on mahogany desk
  ctx.fillStyle = "rgba(6, 3, 1, 0.62)";
  ctx.beginPath(); ctx.roundRect(-142, -96, 302, 216, 8); ctx.fill();

  // Ornate Beveled Brass Frame with Engraved Corner Finials
  const frG = ctx.createLinearGradient(-150, -108, 150, 108);
  frG.addColorStop(0, "#e8bd66"); frG.addColorStop(0.35, "#875f22"); frG.addColorStop(0.68, "#f2ce7c"); frG.addColorStop(1, "#6b4716");
  ctx.fillStyle = frG;
  ctx.beginPath(); ctx.roundRect(-150, -108, 300, 216, 6); ctx.fill();
  ctx.strokeStyle = "#fff0bf"; ctx.lineWidth = 1.8;
  ctx.strokeRect(-142, -100, 284, 200);
  // Corner floral brass medallions
  ctx.fillStyle = "#ffe296";
  for (const [fx, fy] of [[-140, -98], [140, -98], [-140, 98], [140, 98]]) {
    ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
  }

  // Cream Archival Matte Board & Inner Shadow Bevel
  ctx.fillStyle = "#f2e8d2";
  ctx.fillRect(-130, -88, 260, 176);
  ctx.strokeStyle = "rgba(110, 82, 48, 0.45)"; ctx.lineWidth = 2.5;
  ctx.strokeRect(-118, -76, 236, 152);

  // Warm Vintage Sepia Photograph Backdrop
  const bgG = ctx.createLinearGradient(-118, -76, -118, 76);
  bgG.addColorStop(0, "#ebd6b0"); bgG.addColorStop(0.62, "#bc9868"); bgG.addColorStop(1, "#684d32");
  ctx.fillStyle = bgG; ctx.fillRect(-118, -76, 236, 152);

  // Classical Ivy-Covered University Portico Arch & Columns
  ctx.fillStyle = "rgba(255, 246, 224, 0.36)";
  ctx.fillRect(-112, -72, 224, 14);
  for (const px of [-96, -52, 52, 96]) ctx.fillRect(px - 6, -58, 12, 94);

  // Young Victor (Left — emerald collegiate blazer & warm genuine smile)
  ctx.fillStyle = "#243b31"; ctx.beginPath(); ctx.roundRect(-92, 14, 54, 62, 14); ctx.fill();
  ctx.fillStyle = "#e6dcc8"; ctx.beginPath(); ctx.moveTo(-72, 14); ctx.lineTo(-58, 14); ctx.lineTo(-65, 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e0bfa0"; ctx.beginPath(); ctx.ellipse(-65, -10, 17, 21, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b1d15"; ctx.beginPath(); ctx.arc(-65, -16, 18, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#2b1d15"; ctx.beginPath(); ctx.arc(-70, -11, 1.8, 0, Math.PI * 2); ctx.arc(-60, -11, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#5c3b28"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-71, -2); ctx.quadraticCurveTo(-65, 4, -59, -2); ctx.stroke();

  // Young Reed Richards (Center — tweed jacket, tie & gleaming round spectacles)
  ctx.fillStyle = "#594330"; ctx.beginPath(); ctx.roundRect(-28, 10, 56, 66, 14); ctx.fill();
  ctx.fillStyle = "#e6dcc8"; ctx.beginPath(); ctx.moveTo(-8, 10); ctx.lineTo(8, 10); ctx.lineTo(0, 32); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e3c2a4"; ctx.beginPath(); ctx.ellipse(0, -16, 17, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3d2a1d"; ctx.beginPath(); ctx.arc(0, -23, 18, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = "#2b1e14"; ctx.lineWidth = 1.6;
  ctx.strokeRect(-11, -18, 9, 6); ctx.strokeRect(2, -18, 9, 6);
  ctx.beginPath(); ctx.moveTo(-2, -15); ctx.lineTo(2, -15); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, -6); ctx.quadraticCurveTo(0, 0, 6, -6); ctx.stroke();

  // Young Sue Storm (Right — blue collegiate cardigan & blonde bob)
  ctx.fillStyle = "#486e85"; ctx.beginPath(); ctx.roundRect(38, 16, 52, 60, 14); ctx.fill();
  ctx.fillStyle = "#c99a4d"; ctx.beginPath(); ctx.ellipse(64, -8, 22, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ebd0b4"; ctx.beginPath(); ctx.ellipse(64, -8, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b1d15"; ctx.beginPath(); ctx.arc(59, -9, 1.7, 0, Math.PI * 2); ctx.arc(69, -9, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6e4038"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(58, -1); ctx.quadraticCurveTo(64, 5, 70, -1); ctx.stroke();

  // Diagonal Reflective Glass Sheen across photograph
  ctx.fillStyle = "rgba(255, 250, 236, 0.16)";
  ctx.beginPath(); ctx.moveTo(-118, -76); ctx.lineTo(14, -76); ctx.lineTo(-52, 76); ctx.lineTo(-118, 76); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ============================================================================
// 5. KNEELING VICTOR IN SMOKING CRATER HOLDING VALERIA'S CHARRED SILVER PENDANT
// Sculpted anatomical kneeling figure: broad hunched shoulders, articulated arms & elbows,
// draped ragged emerald coat folds with gold trim remnants, seared facial scar & trembling hands!
// ============================================================================
export function drawKneelingVictorAsh(ctx, cx, cy, t, scale = 1.0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const tremor = Math.sin(t * 9.5) * 1.1;
  const sobBreath = Math.sin(t * 1.8) * 2.2;

  // Deep grounded contact shadow & ash mound pooled around kneeling legs
  const shG = ctx.createRadialGradient(0, 128, 18, 0, 128, 225);
  shG.addColorStop(0, "rgba(0, 0, 0, 0.94)");
  shG.addColorStop(0.65, "rgba(4, 8, 10, 0.55)");
  shG.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = shG; ctx.beginPath(); ctx.ellipse(0, 128, 225, 62, 0, 0, Math.PI * 2); ctx.fill();

  // Kneeling Dark Wool Trousers & Scorched Leather Boots tucked beneath coat tail
  ctx.fillStyle = "#0a0e10";
  ctx.beginPath();
  ctx.ellipse(-72, 118, 48, 22, -0.15, 0, Math.PI * 2);
  ctx.ellipse(72, 118, 48, 22, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Flowing Torn Dark-Emerald Velvet Coat Draped Over Knees with Ragged Scorched Hems & Fold Ridges!
  const coatG = ctx.createLinearGradient(-138, -58, 138, 138);
  coatG.addColorStop(0, "#244738");
  coatG.addColorStop(0.32, "#132920");
  coatG.addColorStop(0.72, "#0a1712");
  coatG.addColorStop(1, "#040907");
  ctx.fillStyle = coatG;
  ctx.beginPath();
  ctx.moveTo(-142, 128);
  ctx.bezierCurveTo(-134, 62, -124, 6 + sobBreath, -92, -32 + sobBreath);
  ctx.quadraticCurveTo(-52, -56 + sobBreath, 0, -54 + sobBreath);
  ctx.quadraticCurveTo(52, -56 + sobBreath, 92, -32 + sobBreath);
  ctx.bezierCurveTo(124, 6 + sobBreath, 134, 62, 144, 128);
  // Ragged scorched coat bottom edge
  ctx.lineTo(106, 138); ctx.lineTo(82, 124); ctx.lineTo(44, 142); ctx.lineTo(0, 132);
  ctx.lineTo(-42, 140); ctx.lineTo(-86, 124); ctx.lineTo(-114, 136);
  ctx.closePath(); ctx.fill();

  // Sculpted Velvet Coat Drapery Fold Shadows & Tarnished Gold Lapel Remnants
  ctx.strokeStyle = "rgba(3, 8, 6, 0.65)"; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-88, -10 + sobBreath); ctx.quadraticCurveTo(-96, 60, -112, 130);
  ctx.moveTo(88, -10 + sobBreath); ctx.quadraticCurveTo(96, 60, 112, 130);
  ctx.moveTo(-46, 20 + sobBreath); ctx.quadraticCurveTo(-52, 82, -58, 134);
  ctx.moveTo(46, 20 + sobBreath); ctx.quadraticCurveTo(52, 82, 58, 134);
  ctx.stroke();

  // Tarnished Gold Lapel Piping glimpsed around bowed chest
  ctx.strokeStyle = "rgba(196, 154, 76, 0.45)"; ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-42, -38 + sobBreath); ctx.lineTo(-22, 30 + sobBreath);
  ctx.moveTo(42, -38 + sobBreath); ctx.lineTo(22, 30 + sobBreath);
  ctx.stroke();

  // Cold Overhead Moonlight Rim + Ash Dusting across broad hunched shoulders!
  ctx.strokeStyle = "rgba(205, 232, 250, 0.48)"; ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-104, -18 + sobBreath); ctx.quadraticCurveTo(-68, -56 + sobBreath, -24, -54 + sobBreath);
  ctx.moveTo(24, -54 + sobBreath); ctx.quadraticCurveTo(68, -56 + sobBreath, 104, -18 + sobBreath);
  ctx.stroke();
  ctx.fillStyle = "rgba(220, 236, 245, 0.16)";
  ctx.beginPath();
  ctx.ellipse(-60, -34 + sobBreath, 34, 9, -0.30, 0, Math.PI * 2);
  ctx.ellipse(60, -34 + sobBreath, 34, 9, 0.30, 0, Math.PI * 2);
  ctx.fill();

  // Articulated Bent Upper Arms, Elbows & Sleeves reaching inward to cradle the pendant!
  ctx.strokeStyle = "#163327"; ctx.lineWidth = 30; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-88, -18 + sobBreath); ctx.quadraticCurveTo(-110, 34 + sobBreath, -34, 62 + sobBreath);
  ctx.moveTo(88, -18 + sobBreath); ctx.quadraticCurveTo(110, 34 + sobBreath, 34, 62 + sobBreath);
  ctx.stroke();
  // Gold sleeve cuff piping near wrists
  ctx.strokeStyle = "rgba(218, 174, 86, 0.55)"; ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(-46, 52 + sobBreath); ctx.lineTo(-34, 72 + sobBreath);
  ctx.moveTo(46, 52 + sobBreath); ctx.lineTo(34, 72 + sobBreath);
  ctx.stroke();

  // Deeply Bowed Sculpted Head, Full Face, Tousled Ash-Dusted Hair & Subtle Plasma Burn Scar!
  ctx.save();
  ctx.translate(0, -48 + sobBreath);
  // Soft shadow cast by bowed chin onto coat chest
  ctx.fillStyle = "rgba(2, 6, 5, 0.58)";
  ctx.beginPath(); ctx.ellipse(0, 38, 38, 14, 0, 0, Math.PI * 2); ctx.fill();
  // Sculpted ears
  ctx.fillStyle = "#9c705b";
  ctx.beginPath(); ctx.ellipse(-36, 4, 6, 11, -0.1, 0, Math.PI * 2); ctx.ellipse(36, 4, 6, 11, 0.1, 0, Math.PI * 2); ctx.fill();
  // FULL Sculpted Bowed Face & Jawline (Zero green gap!)
  const bFaceG = ctx.createRadialGradient(-6, 4, 4, 0, 10, 44);
  bFaceG.addColorStop(0, "#d4aa8f"); bFaceG.addColorStop(0.55, "#ab7f66"); bFaceG.addColorStop(1, "#6e4c3b");
  ctx.fillStyle = bFaceG;
  ctx.beginPath();
  ctx.moveTo(-34, -14);
  ctx.quadraticCurveTo(-36, 18, -18, 34);
  ctx.quadraticCurveTo(0, 42, 18, 34);
  ctx.quadraticCurveTo(36, 18, 34, -14);
  ctx.quadraticCurveTo(0, -34, -34, -14);
  ctx.closePath(); ctx.fill();
  // Subtle soot smudge & nose bridge shadow
  ctx.fillStyle = "rgba(38, 28, 24, 0.20)";
  ctx.beginPath(); ctx.ellipse(-14, 18, 11, 7, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(74, 46, 34, 0.45)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(-2, 16); ctx.lineTo(3, 18); ctx.stroke();
  // Furrowed grieving brows, tightly shut eyelids & solemn downcast mouth
  ctx.strokeStyle = "#291a12"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-22, 2); ctx.quadraticCurveTo(-13, -3, -5, 2);
  ctx.moveTo(5, 2); ctx.quadraticCurveTo(13, -3, 22, 2);
  ctx.stroke();
  ctx.strokeStyle = "#3a2219"; ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-20, 10); ctx.quadraticCurveTo(-13, 15, -6, 10);
  ctx.moveTo(6, 10); ctx.quadraticCurveTo(13, 15, 20, 10);
  ctx.stroke();
  ctx.strokeStyle = "rgba(88, 48, 38, 0.72)"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-9, 27); ctx.quadraticCurveTo(0, 24, 9, 27); ctx.stroke();

  // Searing Jagged Crimson-Orange Plasma Burn Scar across right cheek
  ctx.strokeStyle = "#7a1419"; ctx.lineWidth = 4.4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(22, 14); ctx.lineTo(17, 29); ctx.stroke();
  ctx.strokeStyle = `rgba(255, 114, 62, ${0.72 + 0.22 * Math.sin(t * 3.6)})`; ctx.lineWidth = 1.8;
  ctx.shadowColor = "#ff3c24"; ctx.shadowBlur = 10; ctx.stroke();
  ctx.shadowBlur = 0;

  // Tousled Dark Hair Crown catching cold bluish moonlight rim & white ash specks
  const hG = ctx.createLinearGradient(0, -56, 0, 8);
  hG.addColorStop(0, "#382820"); hG.addColorStop(0.5, "#1b120e"); hG.addColorStop(1, "#0b0706");
  ctx.fillStyle = hG;
  ctx.beginPath();
  ctx.moveTo(-39, 0);
  ctx.bezierCurveTo(-45, -36, -26, -56, 0, -56);
  ctx.bezierCurveTo(26, -56, 45, -36, 39, 0);
  ctx.quadraticCurveTo(24, -18, 8, -10);
  ctx.quadraticCurveTo(-5, -22, -20, -10);
  ctx.quadraticCurveTo(-30, -16, -39, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(198, 228, 248, 0.38)"; ctx.lineWidth = 2.0;
  ctx.beginPath(); ctx.moveTo(-28, -40); ctx.quadraticCurveTo(0, -54, 28, -40); ctx.stroke();
  ctx.restore();

  // Trembling Cupped Hands & Articulated Fingers Cradling Valeria's Cracked Silver Heirloom Pendant!
  ctx.save();
  ctx.translate(tremor, 52 + sobBreath);
  const handG = ctx.createLinearGradient(-34, 0, 34, 24);
  handG.addColorStop(0, "#c8967e"); handG.addColorStop(1, "#8c5c48");
  ctx.fillStyle = handG;
  ctx.beginPath(); ctx.ellipse(-20, 12, 23, 13, 0.32, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(20, 12, 23, 13, -0.32, 0, Math.PI * 2); ctx.fill();
  // Articulated curled finger silhouettes gripping the chain
  ctx.strokeStyle = "#7a4d3a"; ctx.lineWidth = 1.6;
  for (let f = -1; f <= 1; f++) {
    ctx.beginPath();
    ctx.moveTo(-14 + f * 4, 6); ctx.lineTo(-4 + f * 3, 18);
    ctx.moveTo(14 + f * 4, 6); ctx.lineTo(4 + f * 3, 18);
    ctx.stroke();
  }

  // Delicate Linked Silver Chain draping from trembling fingers to the gleaming heirloom pendant!
  ctx.strokeStyle = "rgba(235, 248, 255, 0.92)"; ctx.lineWidth = 1.9;
  ctx.beginPath(); ctx.moveTo(-13, 7); ctx.quadraticCurveTo(0, 42, 13, 7); ctx.stroke();
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const pg = ctx.createRadialGradient(0, 26, 1, 0, 26, 48);
  pg.addColorStop(0, "rgba(255, 255, 255, 1)");
  pg.addColorStop(0.28, "rgba(175, 234, 255, 0.60)");
  pg.addColorStop(0.65, "rgba(86, 188, 235, 0.18)");
  pg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 26, 48, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#f4fbff"; ctx.beginPath(); ctx.arc(0, 26, 7.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#9ec8de"; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.restore();

  ctx.restore();
}
