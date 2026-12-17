// 100% PROCEDURAL CODE-DRIVEN ARTICULATED CHARACTER RIGS (FEATURE-GRADE V2)
// Features: 30fps syllable lip-sync, natural eye blinks, articulated fingers, hair locks,
// embroidered Norse & 1940s wardrobe details, cloth wave physics & deep painterly chiaroscuro!

import { clamp, lerp } from "./cinema-engine.js";

function getBlink(t, period = 3.6, offset = 0.7) {
  const phase = (t + offset) % period;
  if (phase > 0.14) return 0;
  return Math.sin((phase / 0.14) * Math.PI);
}

// Soft feathered flare helper (no harsh full-width bars!)
function drawSoftGlint(ctx, x, y, r, coreCol, midCol, alpha = 1) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, coreCol);
  g.addColorStop(0.32, midCol);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  const w = r * 2.4, h = Math.max(2, r * 0.08);
  const hg = ctx.createLinearGradient(x - w, y, x + w, y);
  hg.addColorStop(0, "rgba(255,255,255,0)");
  hg.addColorStop(0.5, coreCol);
  hg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ============================================================================
// 1. ARTICULATED 1949 WALTZING COUPLE (STEVE ROGERS & PEGGY CARTER) — HIGH DETAIL
// ============================================================================
export function drawWaltzingCouple(ctx, cx, cy, t, scale = 1.0) {
  const waltzPhase = t * 1.45;
  const swayX = Math.sin(waltzPhase) * 26;
  const bobY = Math.abs(Math.cos(waltzPhase)) * -10;
  const tilt = Math.sin(waltzPhase) * 0.045;
  const skirtSway = Math.sin(waltzPhase - 0.55) * 20;
  const stepL = Math.sin(waltzPhase) * 14;

  ctx.save();
  ctx.translate(cx + swayX, cy + bobY);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  // Soft warm floor contact shadow + sunlight reflection shadow stretching right
  const shG = ctx.createRadialGradient(20, 255, 10, 20, 255, 175);
  shG.addColorStop(0, "rgba(18, 7, 2, 0.72)");
  shG.addColorStop(0.6, "rgba(24, 10, 4, 0.35)");
  shG.addColorStop(1, "rgba(28, 12, 4, 0)");
  ctx.fillStyle = shG;
  ctx.beginPath(); ctx.ellipse(24, 256, 175, 30, 0, 0, Math.PI * 2); ctx.fill();

  // --- BACK LAYER: STEVE'S FAR (RAISED) ARM EXTENDING CLEANLY BEHIND PEGGY TO CLASP HER HAND! ---
  const stX = 34;
  const pgX = -32;
  const handX = -104 + Math.sin(waltzPhase * 1.1) * 12;
  const handY = -66 + Math.cos(waltzPhase) * 9;

  ctx.save();
  // Steve's far shoulder sleeve extending BEHIND Peggy out to the clasped ballroom hold (never crossing her neck!)
  ctx.strokeStyle = "#1a2538"; ctx.lineWidth = 20; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(stX - 38, -82);
  ctx.quadraticCurveTo(-56, -48, handX + 8, handY + 4);
  ctx.stroke();
  // Crisp white shirt cuff peek at Steve's far wrist
  ctx.strokeStyle = "#f2e7d3"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(handX + 12, handY + 6); ctx.lineTo(handX + 19, handY + 9); ctx.stroke();
  ctx.restore();

  // --- STEVE ROGERS (Tailored 1940s double-breasted navy wool suit, lapels, pocket square & sunlit rim!) ---
  ctx.save();
  // Pressed trousers with crease highlight
  ctx.fillStyle = "#141c2b";
  ctx.beginPath();
  ctx.moveTo(stX - 24, 52); ctx.lineTo(stX - 1, 52); ctx.lineTo(stX - 10 + stepL, 244); ctx.lineTo(stX - 36 + stepL, 244); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1c273b";
  ctx.beginPath();
  ctx.moveTo(stX + 2, 52); ctx.lineTo(stX + 34, 52); ctx.lineTo(stX + 36 - stepL * 0.7, 248); ctx.lineTo(stX + 6 - stepL * 0.7, 248); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(120, 148, 188, 0.28)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(stX - 14, 62); ctx.lineTo(stX - 22 + stepL, 240); ctx.stroke();

  // Polished leather Oxford shoes with toe highlight
  ctx.fillStyle = "#0e0907";
  ctx.beginPath();
  ctx.ellipse(stX - 24 + stepL, 250, 21, 8.5, 0, 0, Math.PI * 2);
  ctx.ellipse(stX + 22 - stepL * 0.7, 252, 21, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 224, 180, 0.25)";
  ctx.beginPath(); ctx.ellipse(stX - 31 + stepL, 248, 7, 2.5, 0, 0, Math.PI * 2); ctx.fill();

  // Broad tailored suit jacket with warm afternoon window rim light
  const suitG = ctx.createLinearGradient(stX - 60, -110, stX + 66, 80);
  suitG.addColorStop(0, "#5c6f8e");
  suitG.addColorStop(0.24, "#24324c");
  suitG.addColorStop(0.72, "#141d2e");
  suitG.addColorStop(1, "#0a0f19");
  ctx.fillStyle = suitG;
  ctx.beginPath();
  ctx.moveTo(stX - 56, -96);
  ctx.quadraticCurveTo(stX, -120, stX + 60, -92);
  ctx.lineTo(stX + 48, 72);
  ctx.quadraticCurveTo(stX + 4, 78, stX - 44, 70);
  ctx.closePath();
  ctx.fill();

  // Crisp white collar, burgundy silk tie, sculpted jacket lapels, brass buttons & folded pocket square!
  ctx.fillStyle = "#f5ebd8";
  ctx.beginPath(); ctx.moveTo(stX - 18, -106); ctx.lineTo(stX + 14, -106); ctx.lineTo(stX - 3, -54); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#611f2d";
  ctx.beginPath(); ctx.moveTo(stX - 6, -100); ctx.lineTo(stX + 2, -100); ctx.lineTo(stX - 2, -46); ctx.lineTo(stX - 8, -56); ctx.closePath(); ctx.fill();
  // Peak lapels
  ctx.fillStyle = "#2d3e5e";
  ctx.beginPath(); ctx.moveTo(stX - 22, -104); ctx.lineTo(stX - 36, -66); ctx.lineTo(stX - 4, -50); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(stX + 18, -104); ctx.lineTo(stX + 32, -66); ctx.lineTo(stX - 2, -50); ctx.closePath(); ctx.fill();
  // White linen pocket square + double-breasted buttons
  ctx.fillStyle = "#fff5e4";
  ctx.beginPath(); ctx.moveTo(stX + 16, -42); ctx.lineTo(stX + 30, -48); ctx.lineTo(stX + 33, -38); ctx.lineTo(stX + 18, -36); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#0e1522";
  for (const [bx, by] of [[-14, -10], [10, -10], [-14, 18], [10, 18]]) {
    ctx.beginPath(); ctx.arc(stX + bx, by, 3.2, 0, Math.PI * 2); ctx.fill();
  }

  // Steve's sculpted head tilted tenderly toward Peggy
  ctx.save();
  ctx.translate(stX - 4, -138);
  ctx.rotate(-0.14 + Math.sin(waltzPhase) * 0.04);
  ctx.fillStyle = "#b07d59"; ctx.fillRect(-11, 18, 22, 20);
  ctx.fillStyle = "#a3704d"; ctx.beginPath(); ctx.ellipse(22, 2, 5, 9, 0.1, 0, Math.PI * 2); ctx.fill();
  const skinG = ctx.createLinearGradient(-26, -24, 24, 26);
  skinG.addColorStop(0, "#ffe0be");
  skinG.addColorStop(0.45, "#d69f78");
  skinG.addColorStop(1, "#6b432d");
  ctx.fillStyle = skinG;
  ctx.beginPath(); ctx.ellipse(0, 0, 23, 30, 0, 0, Math.PI * 2); ctx.fill();
  const hairG = ctx.createLinearGradient(-26, -34, 26, -4);
  hairG.addColorStop(0, "#8f6742"); hairG.addColorStop(0.5, "#4f3420"); hairG.addColorStop(1, "#29190e");
  ctx.fillStyle = hairG;
  ctx.beginPath();
  ctx.moveTo(-24, -4);
  ctx.bezierCurveTo(-31, -36, 20, -44, 28, -14);
  ctx.quadraticCurveTo(18, -22, 0, -18);
  ctx.quadraticCurveTo(-18, -18, -24, -4);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#4d2c1b"; ctx.lineWidth = 2; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-16, -11); ctx.quadraticCurveTo(-9, -14, -3, -11);
  ctx.moveTo(-14, -4); ctx.quadraticCurveTo(-9, -7, -4, -4);
  ctx.moveTo(-11, 13); ctx.quadraticCurveTo(-4, 17, 4, 12);
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // --- PEGGY CARTER (1940s Crimson Satin Gown with Lace Sweetheart Neckline, Silk Waist Sash & Victory-Roll Waves!) ---
  ctx.save();
  ctx.fillStyle = "#d9a682";
  ctx.beginPath();
  ctx.moveTo(pgX - 18, 170); ctx.lineTo(pgX - 4, 170); ctx.lineTo(pgX - 10 - stepL * 0.6, 240); ctx.lineTo(pgX - 22 - stepL * 0.6, 240); ctx.closePath();
  ctx.moveTo(pgX + 8, 170); ctx.lineTo(pgX + 22, 170); ctx.lineTo(pgX + 24 + stepL * 0.5, 244); ctx.lineTo(pgX + 12 + stepL * 0.5, 244); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#520d19";
  ctx.beginPath();
  ctx.ellipse(pgX - 16 - stepL * 0.6, 246, 15, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(pgX + 18 + stepL * 0.5, 248, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flowing pleated crimson satin A-line gown with backlit sunset edge!
  const dressG = ctx.createLinearGradient(pgX - 94, -78, pgX + 84, 195);
  dressG.addColorStop(0, "#ff8778");
  dressG.addColorStop(0.22, "#c9263b");
  dressG.addColorStop(0.65, "#751020");
  dressG.addColorStop(1, "#2e050c");
  ctx.fillStyle = dressG;
  ctx.beginPath();
  ctx.moveTo(pgX - 30, -82);
  ctx.quadraticCurveTo(pgX + 4, -88, pgX + 34, -74);
  ctx.quadraticCurveTo(pgX + 28, -22, pgX + 22, 2);
  ctx.bezierCurveTo(pgX + 70 + skirtSway * 0.5, 62, pgX + 98 + skirtSway, 130, pgX + 92 + skirtSway, 198);
  ctx.quadraticCurveTo(pgX + skirtSway * 0.5, 214, pgX - 100 + skirtSway * 0.7, 194);
  ctx.bezierCurveTo(pgX - 90 + skirtSway * 0.3, 120, pgX - 58, 52, pgX - 24, 2);
  ctx.quadraticCurveTo(pgX - 38, -32, pgX - 30, -82);
  ctx.closePath(); ctx.fill();

  // Deep satin pleat shadows + warm specular satin highlights!
  for (const [p, col, lw] of [[-54, "rgba(255,190,175,0.22)", 5], [-40, "rgba(42,4,10,0.48)", 4.5], [-14, "rgba(42,4,10,0.44)", 4], [18, "rgba(42,4,10,0.44)", 4], [48, "rgba(35,3,8,0.52)", 4.5]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(pgX + p * 0.35, 8);
    ctx.quadraticCurveTo(pgX + p * 0.8 + skirtSway * 0.5, 104, pgX + p + skirtSway * 0.8, 195);
    ctx.stroke();
  }
  ctx.fillStyle = "#4d0814";
  ctx.beginPath(); ctx.roundRect(pgX - 25, -4, 48, 11, 4); ctx.fill();
  ctx.strokeStyle = "rgba(255, 232, 165, 0.82)"; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(pgX - 30, -80); ctx.quadraticCurveTo(pgX - 36, -32, pgX - 24, 2);
  ctx.bezierCurveTo(pgX - 58, 52, pgX - 90 + skirtSway * 0.3, 120, pgX - 100 + skirtSway * 0.7, 194);
  ctx.stroke();

  // Pearl necklace dots at Peggy's collarbone
  ctx.fillStyle = "#fff6e6";
  for (let p = -12; p <= 16; p += 5.5) {
    ctx.beginPath(); ctx.arc(pgX + p, -82 + Math.abs(p) * 0.18, 2.2, 0, Math.PI * 2); ctx.fill();
  }

  // Peggy's sculpted head + layered glossy 1940s chestnut victory-roll hair
  ctx.save();
  ctx.translate(pgX + 8, -118);
  ctx.rotate(0.14 - Math.sin(waltzPhase) * 0.04);
  const pHairG = ctx.createLinearGradient(-34, -28, 10, 30);
  pHairG.addColorStop(0, "#7a4028"); pHairG.addColorStop(0.5, "#3d1c12"); pHairG.addColorStop(1, "#1c0b07");
  ctx.fillStyle = pHairG;
  ctx.beginPath();
  ctx.ellipse(-18, 5, 23, 29, 0.25, 0, Math.PI * 2);
  ctx.ellipse(-8, -19, 25, 19, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 218, 150, 0.52)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-18, 4, 22, Math.PI * 0.65, Math.PI * 1.45); ctx.stroke();

  const pSkinG = ctx.createLinearGradient(-22, -20, 22, 20);
  pSkinG.addColorStop(0, "#ffe4c4"); pSkinG.addColorStop(0.58, "#dba580"); pSkinG.addColorStop(1, "#8c5b40");
  ctx.fillStyle = pSkinG;
  ctx.beginPath(); ctx.ellipse(4, 0, 20, 25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(218, 86, 86, 0.22)";
  ctx.beginPath(); ctx.ellipse(6, 5, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#4d231a"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(4, -5); ctx.quadraticCurveTo(9, -8, 14, -5); ctx.stroke();
  ctx.strokeStyle = "#b5182c"; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.moveTo(5, 11); ctx.quadraticCurveTo(11, 14, 16, 10); ctx.stroke();
  ctx.restore();

  // --- PROPER CLASSIC BALLROOM WALTZ HAND PLACEMENT (ANATOMICALLY ACCURATE!) ---
  // 1. Peggy's outer (right) arm gracefully reaching outward to clasp Steve's extended far hand!
  ctx.strokeStyle = "#e6b692"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(pgX - 24, -70);
  ctx.quadraticCurveTo(-72, -32, handX, handY);
  ctx.stroke();
  // Gently clasped hands (Steve's palm cradling Peggy's hand cleanly out to the left!)
  ctx.fillStyle = "#e0ab82"; ctx.beginPath(); ctx.ellipse(handX + 3, handY + 2, 10, 8, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f7d1ae"; ctx.beginPath(); ctx.ellipse(handX - 2, handY - 1, 8.5, 6.5, 0.2, 0, Math.PI * 2); ctx.fill();

  // 2. Peggy's inner (left) arm curving tenderly up to rest her hand on Steve's shoulder!
  ctx.strokeStyle = "#dfb08c"; ctx.lineWidth = 10.5;
  ctx.beginPath();
  ctx.moveTo(pgX + 26, -68);
  ctx.quadraticCurveTo(stX - 18, -62, stX + 12, -88);
  ctx.stroke();
  ctx.fillStyle = "#f5cca8";
  ctx.beginPath(); ctx.ellipse(stX + 14, -89, 9, 6, -0.25, 0, Math.PI * 2); ctx.fill();

  // 3. FOREGROUND: Steve's near (left) arm coming naturally from his outer shoulder to hold Peggy's waist!
  const waistHandX = pgX + 6;
  const waistHandY = 2 + Math.sin(waltzPhase) * 3;
  ctx.strokeStyle = "#1d2a40"; ctx.lineWidth = 22; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(stX + 48, -82);
  ctx.quadraticCurveTo(stX + 58, 12, waistHandX + 14, waistHandY);
  ctx.stroke();
  // Subtle sunlit highlight edge on Steve's sleeve + crisp white shirt cuff!
  ctx.strokeStyle = "rgba(130, 158, 198, 0.28)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(stX + 46, -86); ctx.quadraticCurveTo(stX + 52, 4, waistHandX + 18, waistHandY - 6); ctx.stroke();
  ctx.strokeStyle = "#f5ebd8"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(waistHandX + 13, waistHandY - 1); ctx.lineTo(waistHandX + 18, waistHandY); ctx.stroke();
  // Steve's warm open hand resting gently & protectively on Peggy's crimson waist sash!
  ctx.fillStyle = "#e0ab82";
  ctx.beginPath(); ctx.ellipse(waistHandX, waistHandY, 12, 8.5, 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.restore();
}

// ============================================================================
// 2. ARTICULATED LIP-SYNCED O.B. (OUROBOROS — TVA TECHNICIAN) RIG — HIGH DETAIL!
// ============================================================================
export function drawOBRig(ctx, cx, cy, t, mouthOpen = 0, alarmPulse = 0, scale = 1.0) {
  const blink = getBlink(t, 2.9, 0.3);
  const panicJitterX = Math.sin(t * 16) * (1.8 + mouthOpen * 3.5);
  const panicJitterY = Math.cos(t * 13) * (1.5 + mouthOpen * 2.5);
  const headNod = Math.sin(t * 7.5) * 0.04 * (0.3 + mouthOpen);

  ctx.save();
  ctx.translate(cx + panicJitterX, cy + panicJitterY);
  ctx.scale(scale, scale);

  // Retro TVA mechanic jumpsuit torso with shoulder seam stitching, zipper & red siren rim light!
  const suitG = ctx.createLinearGradient(-158, -20, 158, 225);
  suitG.addColorStop(0, `rgb(${164 + Math.round(alarmPulse * 78)}, 104, 62)`);
  suitG.addColorStop(0.45, "#8a6440");
  suitG.addColorStop(0.85, "#4c3520");
  suitG.addColorStop(1, "#2b1d11");
  ctx.fillStyle = suitG;
  ctx.beginPath();
  ctx.moveTo(-152, 225);
  ctx.quadraticCurveTo(-158, 58, -98, 22);
  ctx.lineTo(98, 22);
  ctx.quadraticCurveTo(158, 58, 152, 225);
  ctx.closePath(); ctx.fill();

  // Shoulder epaulets, vertical brass zipper & chest seam stitching
  ctx.strokeStyle = "rgba(38, 22, 10, 0.55)"; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-92, 24); ctx.lineTo(-132, 74);
  ctx.moveTo(92, 24);  ctx.lineTo(132, 74);
  ctx.moveTo(0, 96);   ctx.lineTo(0, 225);
  ctx.stroke();

  // Open collar & ribbed cream undershirt
  ctx.fillStyle = "#4d3520";
  ctx.beginPath(); ctx.moveTo(-52, 22); ctx.lineTo(0, 98); ctx.lineTo(52, 22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ebd4af";
  ctx.beginPath(); ctx.moveTo(-30, 22); ctx.lineTo(0, 74); ctx.lineTo(30, 22); ctx.closePath(); ctx.fill();

  // Clean TVA emblem chest patch (pure graphic bars, no cluttering text) + pocket protector pens!
  ctx.fillStyle = "#d48a34";
  ctx.beginPath(); ctx.roundRect(36, 76, 54, 24, 4); ctx.fill();
  ctx.strokeStyle = "#261b12"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#26180d";
  ctx.fillRect(44, 83, 38, 3.5); ctx.fillRect(44, 90, 24, 3.5);
  // Pocket pens on left chest
  ctx.fillStyle = "#3a2716"; ctx.fillRect(-84, 96, 44, 38);
  ctx.fillStyle = "#ff4e5e"; ctx.fillRect(-78, 82, 5, 16);
  ctx.fillStyle = "#ffd15c"; ctx.fillRect(-68, 80, 5, 18);
  ctx.fillStyle = "#62d4ff"; ctx.fillRect(-58, 84, 5, 14);

  // Neck + collar shadow
  ctx.fillStyle = "#b57e58"; ctx.fillRect(-26, -24, 52, 54);
  ctx.fillStyle = "rgba(45, 22, 12, 0.35)";
  ctx.beginPath(); ctx.ellipse(0, -14, 28, 12, 0, 0, Math.PI * 2); ctx.fill();

  // --- ARTICULATED HEAD WITH LIVE LIP-SYNC, SPECULAR HAIR & SIREN-LIT GLASSES ---
  ctx.save();
  ctx.translate(0, -82);
  ctx.rotate(headNod);

  // Back hair volume with subtle red siren rim highlight
  ctx.fillStyle = "#161111";
  ctx.beginPath(); ctx.ellipse(0, -18, 88, 84, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(255, 86, 86, ${0.22 + alarmPulse * 0.38})`; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -18, 86, Math.PI * 0.9, Math.PI * 1.45); ctx.stroke();

  // Ears with inner fold detail
  for (const s of [-1, 1]) {
    ctx.fillStyle = s < 0 ? "#d99c72" : "#b87f5a";
    ctx.beginPath(); ctx.ellipse(s * 68, 4, 13, 21, s * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(75, 42, 24, 0.45)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(s * 67, 4, 6, -1.2, 1.2); ctx.stroke();
  }

  // Sculpted face with red-siren left key light & warm amber right bounce!
  const faceG = ctx.createLinearGradient(-72, -62, 72, 76);
  faceG.addColorStop(0, `rgb(240, ${Math.round(166 - alarmPulse * 42)}, ${Math.round(124 - alarmPulse * 48)})`);
  faceG.addColorStop(0.52, "#d69c72");
  faceG.addColorStop(0.88, "#94603f");
  faceG.addColorStop(1, "#6b4128");
  ctx.fillStyle = faceG;
  ctx.beginPath();
  ctx.moveTo(-66, -34);
  ctx.quadraticCurveTo(0, -76, 66, -34);
  ctx.lineTo(64, 24);
  ctx.quadraticCurveTo(44, 76, 0, 82 + mouthOpen * 8);
  ctx.quadraticCurveTo(-44, 76, -64, 24);
  ctx.closePath(); ctx.fill();

  // Subtle cheekbone warmth & worried laugh lines + sweat bead glint on temple!
  ctx.fillStyle = "rgba(210, 92, 68, 0.14)";
  ctx.beginPath(); ctx.ellipse(-34, 22, 16, 10, 0, 0, Math.PI * 2); ctx.ellipse(34, 22, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255, 245, 225, 0.72)";
  ctx.beginPath(); ctx.ellipse(-48, -22 + Math.sin(t * 2) * 3, 2.8, 5.2, 0.1, 0, Math.PI * 2); ctx.fill();

  // Tousled front hair bangs with layered strand highlights
  ctx.fillStyle = "#191313";
  ctx.beginPath();
  ctx.moveTo(-78, -22);
  ctx.bezierCurveTo(-84, -84, 84, -88, 78, -20);
  ctx.quadraticCurveTo(56, -42, 34, -22);
  ctx.quadraticCurveTo(18, -50, -4, -28);
  ctx.quadraticCurveTo(-24, -52, -48, -26);
  ctx.quadraticCurveTo(-64, -38, -78, -22);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(180, 130, 110, 0.22)"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-42, -56); ctx.quadraticCurveTo(-12, -70, 22, -54); ctx.stroke();

  // Expressive alarmed eyebrows
  const browLift = -10 - mouthOpen * 7;
  ctx.strokeStyle = "#1c1412"; ctx.lineWidth = 5.5; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-46, -18 + browLift); ctx.quadraticCurveTo(-28, -29 + browLift, -12, -16 + browLift);
  ctx.moveTo(46, -18 + browLift);  ctx.quadraticCurveTo(28, -29 + browLift, 12, -16 + browLift);
  ctx.stroke();

  // Wide panicked eyes with realistic blinking
  const eyeH = Math.max(1.5, 11 * (1 - blink));
  for (const s of [-1, 1]) {
    ctx.fillStyle = "#fbf6f0";
    ctx.beginPath(); ctx.ellipse(s * 28, -4, 15, eyeH, 0, 0, Math.PI * 2); ctx.fill();
    if (blink < 0.7) {
      ctx.fillStyle = "#2b1c14";
      ctx.beginPath(); ctx.arc(s * 28, -3, 6.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0a0705";
      ctx.beginPath(); ctx.arc(s * 28, -3, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(s * 28 - 2.5, -6, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Horn-rimmed glasses with beveled amber-tortoise frame & red siren CRT reflection!
  ctx.strokeStyle = "#2e1d14"; ctx.lineWidth = 5.5;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.arc(s * 29, -3, 24.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = `rgba(255, ${Math.round(180 - alarmPulse * 130)}, 80, ${0.15 + alarmPulse * 0.16})`;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 245, 220, 0.5)"; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(s * 29 - 14, -14); ctx.lineTo(s * 29 - 4, -20); ctx.stroke();
    ctx.strokeStyle = "#2e1d14"; ctx.lineWidth = 5.5;
  }
  ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(5, -4); ctx.stroke();

  // Sculpted nose & nostrils
  ctx.strokeStyle = "#7a4d32"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(-4, 18); ctx.quadraticCurveTo(0, 23, 7, 19); ctx.stroke();

  // Syllable-synced animated mouth
  const mOpen = clamp(mouthOpen, 0, 1);
  const mH = 4 + mOpen * 26;
  const mW = 19 + mOpen * 10;
  ctx.fillStyle = "#380f14";
  ctx.beginPath(); ctx.ellipse(0, 44 + mOpen * 4, mW, mH, 0, 0, Math.PI * 2); ctx.fill();
  if (mOpen > 0.18) {
    ctx.fillStyle = "#f7efe4";
    ctx.fillRect(-mW * 0.65, 44 + mOpen * 4 - mH * 0.82, mW * 1.3, Math.min(8, mH * 0.45));
    ctx.fillStyle = "#9c3844";
    ctx.beginPath(); ctx.ellipse(0, 44 + mOpen * 4 + mH * 0.45, mW * 0.55, mH * 0.35, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "#5c2820"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(0, 44 + mOpen * 4, mW, mH, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  // --- ARTICULATED GESTURING ARMS, MULTI-FINGER HAND & RETRO BRASS MICROPHONE ---
  const rightWave = Math.sin(t * 11) * (8 + mouthOpen * 22);
  ctx.strokeStyle = "#7a5838"; ctx.lineWidth = 36; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-115, 76); ctx.quadraticCurveTo(-92, 155, -24, 150);
  ctx.moveTo(118, 76);  ctx.quadraticCurveTo(148, 138, 92 + rightWave * 0.4, 96 - rightWave * 0.5);
  ctx.stroke();

  // Brass TVA Desk Microphone with red LIVE indicator LED
  ctx.strokeStyle = "#b88a42"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-18, 240); ctx.lineTo(-18, 98); ctx.stroke();
  const micG = ctx.createLinearGradient(-34, 58, 2, 102);
  micG.addColorStop(0, "#ffe4a6"); micG.addColorStop(0.5, "#b38238"); micG.addColorStop(1, "#4d3514");
  ctx.fillStyle = micG;
  ctx.beginPath(); ctx.roundRect(-34, 58, 32, 46, 14); ctx.fill();
  ctx.strokeStyle = "#33220c"; ctx.lineWidth = 2;
  for (let gy = 68; gy <= 94; gy += 6) { ctx.beginPath(); ctx.moveTo(-32, gy); ctx.lineTo(-4, gy); ctx.stroke(); }
  // Tiny red ON-AIR LED on mic collar
  ctx.fillStyle = mouthOpen > 0.12 ? "#ff3850" : "#66141e";
  ctx.beginPath(); ctx.arc(-18, 108, 4.5, 0, Math.PI * 2); ctx.fill();

  // Articulated hands with fingers!
  ctx.fillStyle = "#d69c72";
  ctx.beginPath(); ctx.ellipse(-20, 146, 20, 16, 0.2, 0, Math.PI * 2); ctx.fill();
  const rhX = 92 + rightWave * 0.4, rhY = 92 - rightWave * 0.5;
  ctx.beginPath(); ctx.ellipse(rhX, rhY, 18, 16, -0.3, 0, Math.PI * 2); ctx.fill();
  for (let f = -1; f <= 2; f++) {
    ctx.strokeStyle = "#d69c72"; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(rhX + f * 6, rhY - 8); ctx.lineTo(rhX + f * 8 - 3, rhY - 26); ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// 3. ARTICULATED LIP-SYNCED LOKI (GOD OF STORIES) — FEATURE-GRADE DETAIL!
// ============================================================================
export function drawLokiRig(ctx, cx, cy, t, mouthOpen = 0, weaveIntensity = 0, scale = 1.0) {
  const blink = getBlink(t, 4.1, 1.4);
  const breathe = Math.sin(t * 1.9) * 4;
  const cloakWave = Math.sin(t * 2.5) * 20;
  const headTilt = Math.sin(t * 1.2) * 0.03 + mouthOpen * 0.025;

  ctx.save();
  ctx.translate(cx, cy + breathe);
  ctx.scale(scale, scale);

  // 1. Billowing Multi-Layered Emerald Velvet Cloak with Deep Drapery & Gold Inner Lining!
  const cloakG = ctx.createLinearGradient(-320, -40, 320, 380);
  cloakG.addColorStop(0, "#1d754f");
  cloakG.addColorStop(0.32, "#0d3d29");
  cloakG.addColorStop(0.7, "#061f15");
  cloakG.addColorStop(1, "#020c08");
  ctx.fillStyle = cloakG;
  ctx.beginPath();
  ctx.moveTo(-128, -36);
  ctx.bezierCurveTo(-250, 45, -315, 180, -360 + cloakWave, 380);
  ctx.lineTo(360 - cloakWave, 380);
  ctx.bezierCurveTo(315, 180, 250, 45, 128, -36);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(96, 255, 184, 0.52)"; ctx.lineWidth = 3; ctx.stroke();

  // Deep sculpted drapery shadow folds & subtle gold embroidered cloak border
  ctx.fillStyle = "rgba(2, 12, 8, 0.52)";
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 114, -20);
    ctx.quadraticCurveTo(s * 195 + cloakWave * 0.4, 140, s * 255 + cloakWave * 0.8, 380);
    ctx.lineTo(s * 138, 380);
    ctx.quadraticCurveTo(s * 126, 145, s * 86, -10);
    ctx.closePath(); ctx.fill();
  }

  // 2. Ornate Asgardian Leather-and-Velvet Tunic with Embroidered Gold Norse Trim & Medallion Clasp!
  const tunG = ctx.createLinearGradient(-112, -48, 112, 255);
  tunG.addColorStop(0, "#1e5940");
  tunG.addColorStop(0.45, "#0d2e21");
  tunG.addColorStop(1, "#04120c");
  ctx.fillStyle = tunG;
  ctx.beginPath();
  ctx.moveTo(-118, -32); ctx.lineTo(-48, -58); ctx.lineTo(0, -10);
  ctx.lineTo(48, -58); ctx.lineTo(118, -32); ctx.lineTo(96, 260); ctx.lineTo(-96, 260);
  ctx.closePath(); ctx.fill();

  const goldTrim = ctx.createLinearGradient(-120, -60, 120, 40);
  goldTrim.addColorStop(0, "#9c7021"); goldTrim.addColorStop(0.5, "#ffe896"); goldTrim.addColorStop(1, "#9c7021");
  ctx.strokeStyle = goldTrim; ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-118, -32); ctx.lineTo(-48, -58); ctx.lineTo(0, 12); ctx.lineTo(48, -58); ctx.lineTo(118, -32);
  ctx.moveTo(0, 12); ctx.lineTo(0, 210);
  ctx.moveTo(-90, 148); ctx.lineTo(90, 148);
  ctx.stroke();

  // Diagonal Norse chevron filigree on chest & ornate gold belt buckle!
  ctx.strokeStyle = "rgba(255, 224, 126, 0.42)"; ctx.lineWidth = 2;
  for (const vy of [52, 92, 124]) {
    ctx.beginPath(); ctx.moveTo(-64, vy - 18); ctx.lineTo(0, vy); ctx.lineTo(64, vy - 18); ctx.stroke();
  }
  ctx.fillStyle = goldTrim;
  ctx.beginPath(); ctx.moveTo(0, 132); ctx.lineTo(22, 148); ctx.lineTo(0, 164); ctx.lineTo(-22, 148); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#19ff9c";
  ctx.beginPath(); ctx.arc(0, 148, 6.5, 0, Math.PI * 2); ctx.fill();

  // Layered gold-rimmed shoulder armor pauldrons
  for (const s of [-1, 1]) {
    ctx.fillStyle = goldTrim;
    ctx.beginPath(); ctx.ellipse(s * 104, -32, 36, 17, s * 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0e3b28";
    ctx.beginPath(); ctx.ellipse(s * 104, -32, 24, 10, s * 0.28, 0, Math.PI * 2); ctx.fill();
  }

  // Neck + subtle jawline shadow
  ctx.fillStyle = "#8ca396"; ctx.fillRect(-20, -76, 40, 40);
  ctx.fillStyle = "rgba(10, 26, 19, 0.45)";
  ctx.beginPath(); ctx.ellipse(0, -64, 24, 12, 0, 0, Math.PI * 2); ctx.fill();

  // 3. ARTICULATED SCULPTED HEAD WITH INDIVIDUAL FLOWING HAIR LOCKS & BEVELED GOLDEN HORNED CROWN!
  ctx.save();
  ctx.translate(0, -124);
  ctx.rotate(headTilt);

  // Flowing wavy shoulder-length Loki hair with backlit emerald rim strands!
  ctx.fillStyle = "#080e0d";
  ctx.beginPath();
  ctx.moveTo(-58, -42);
  ctx.bezierCurveTo(-86, 4, -88, 62, -60, 92);
  ctx.lineTo(60, 92);
  ctx.bezierCurveTo(88, 62, 86, 4, 58, -42);
  ctx.quadraticCurveTo(0, -76, -58, -42);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(92, 255, 184, 0.48)"; ctx.lineWidth = 2.6; ctx.stroke();
  // Individual swept wavy locks catching emerald throne glow
  ctx.strokeStyle = "rgba(64, 210, 148, 0.28)"; ctx.lineWidth = 3;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 54, -22); ctx.bezierCurveTo(s * 76, 12, s * 74, 48, s * 56, 82); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 48, -10); ctx.bezierCurveTo(s * 64, 24, s * 62, 54, s * 46, 80); ctx.stroke();
  }

  // Sculpted pale Asgardian face with rich emerald-and-gold chiaroscuro
  const fG = ctx.createLinearGradient(-46, -52, 48, 58);
  fG.addColorStop(0, "#4c6a5b");
  fG.addColorStop(0.32, "#9cb8a8");
  fG.addColorStop(0.72, "#e8f6ee");
  fG.addColorStop(1, "#c2e4d0");
  ctx.fillStyle = fG;
  ctx.beginPath();
  ctx.moveTo(-44, -44); ctx.quadraticCurveTo(0, -64, 44, -44);
  ctx.lineTo(44, 10); ctx.quadraticCurveTo(30, 50, 0, 58 + mouthOpen * 5);
  ctx.quadraticCurveTo(-30, 50, -44, 10); ctx.closePath(); ctx.fill();

  // Hollow aristocratic cheekbone & eye-socket shadows
  ctx.fillStyle = "rgba(18, 42, 32, 0.24)";
  ctx.beginPath();
  ctx.moveTo(-44, 0); ctx.lineTo(-22, 16); ctx.lineTo(-34, 38); ctx.closePath();
  ctx.moveTo(44, 0);  ctx.lineTo(22, 16);  ctx.lineTo(34, 38);  ctx.closePath();
  ctx.ellipse(-19, -4, 15, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(19, -4, 15, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sorrowful intense brows
  ctx.strokeStyle = "#141f1a"; ctx.lineWidth = 3.8; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-34, -14); ctx.quadraticCurveTo(-18, -22, -6, -12);
  ctx.moveTo(34, -14);  ctx.quadraticCurveTo(18, -22, 6, -12);
  ctx.stroke();

  // Expressive luminous eyes with blinking
  const eyeH = Math.max(1.2, 7.5 * (1 - blink));
  for (const s of [-1, 1]) {
    ctx.fillStyle = "#eaf7f0";
    ctx.beginPath(); ctx.ellipse(s * 19, -4, 11, eyeH, s * -0.06, 0, Math.PI * 2); ctx.fill();
    if (blink < 0.7) {
      ctx.fillStyle = weaveIntensity > 0.3 ? "#e0b238" : "#22bf78";
      ctx.beginPath(); ctx.arc(s * 19, -4, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#081410";
      ctx.beginPath(); ctx.arc(s * 19, -4, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(s * 19 - 2, -6, 1.8, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Refined nose bridge
  ctx.strokeStyle = "rgba(34, 58, 46, 0.58)"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(-3, 14); ctx.lineTo(4, 16); ctx.stroke();

  // Syllable-synced regal mouth
  const mO = clamp(mouthOpen, 0, 1);
  const mH = 2.2 + mO * 14;
  const mW = 14 + mO * 5;
  ctx.fillStyle = "#2b161a";
  ctx.beginPath(); ctx.ellipse(0, 32 + mO * 2, mW, mH, 0, 0, Math.PI * 2); ctx.fill();
  if (mO > 0.25) {
    ctx.fillStyle = "#e8f2ec";
    ctx.fillRect(-mW * 0.58, 32 + mO * 2 - mH * 0.78, mW * 1.16, Math.min(5, mH * 0.4));
  }
  ctx.strokeStyle = "#4d3538"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-mW, 32); ctx.quadraticCurveTo(0, 32 - mH * 0.85, mW, 32); ctx.stroke();

  // Faceted Twin Curved Golden-Horned Crown with Moving Metallic Specular Glint & Engraved Brow Gem!
  const glint = Math.sin(t * 2.2) * 35;
  const hornG = ctx.createLinearGradient(-40 + glint, -30, 50 + glint, -195);
  hornG.addColorStop(0, "#8f6318"); hornG.addColorStop(0.38, "#ffd970");
  hornG.addColorStop(0.55, "#fff8d6"); hornG.addColorStop(0.85, "#c9922c"); hornG.addColorStop(1, "#6b450e");
  ctx.fillStyle = hornG;
  ctx.beginPath();
  ctx.moveTo(-48, -32); ctx.lineTo(0, -18); ctx.lineTo(48, -32);
  ctx.lineTo(46, -48); ctx.lineTo(0, -34); ctx.lineTo(-46, -48);
  ctx.closePath(); ctx.fill();
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 24, -40);
    ctx.bezierCurveTo(s * 60, -82, s * 126, -135, s * 96, -228);
    ctx.bezierCurveTo(s * 84, -158, s * 36, -100, s * 8, -42);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(85, 52, 8, 0.58)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(s * 16, -44); ctx.quadraticCurveTo(s * 68, -120, s * 92, -216); ctx.stroke();
  }
  ctx.restore();

  // 4. ARTICULATED ARMS, GOLD CUFFS & OPEN FINGERS GRIPPING COSMIC TIMELINES!
  const pull = Math.sin(t * 2.1) * 14;
  const lhX = -215 - pull, lhY = 66 + Math.cos(t * 1.9) * 10;
  const rhX = lerp(215 + pull, 265, weaveIntensity);
  const rhY = lerp(66 - Math.cos(t * 1.9) * 10, -28, weaveIntensity);

  ctx.strokeStyle = "#10402c"; ctx.lineWidth = 38; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-104, -10); ctx.quadraticCurveTo(-175, 42, lhX, lhY);
  ctx.moveTo(104, -10);  ctx.quadraticCurveTo(175, 22, rhX, rhY);
  ctx.stroke();
  ctx.strokeStyle = "#ebc465"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(lhX, lhY, 17, 0, Math.PI * 2); ctx.arc(rhX, rhY, 17, 0, Math.PI * 2); ctx.stroke();

  for (const [hx, hy, dir] of [[lhX, lhY, -1], [rhX, rhY, 1]]) {
    ctx.fillStyle = "#c9dfd1";
    ctx.beginPath(); ctx.ellipse(hx + dir * 10, hy, 18, 14, dir * 0.2, 0, Math.PI * 2); ctx.fill();
    for (let f = -1; f <= 1; f++) {
      ctx.strokeStyle = "#c9dfd1"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(hx + dir * 14, hy + f * 6); ctx.lineTo(hx + dir * 28, hy + f * 10); ctx.stroke();
    }
    drawSoftGlint(
      ctx, hx + dir * 16, hy,
      dir === 1 ? lerp(48, 95, weaveIntensity) : 48,
      "rgba(255,255,235,0.96)",
      dir === 1 && weaveIntensity > 0.25 ? "rgba(255,204,70,0.68)" : "rgba(42,255,152,0.52)",
      0.92
    );
  }

  ctx.restore();
  return {
    leftHand:  { x: cx + lhX * scale, y: cy + (lhY + breathe) * scale },
    rightHand: { x: cx + rhX * scale, y: cy + (rhY + breathe) * scale }
  };
}

// ============================================================================
// 4. HEROIC 3D-SCULPTED DOCTOR DOOM BUST (TITLE SMASH P09) — FORGED IRON DETAIL!
// ============================================================================
export function drawDoomBust3D(ctx, cx, cy, t, eyeIntensity = 1.0, scale = 1.0) {
  const breathe = Math.sin(t * 2.2) * 5;
  const cloakFlutter = Math.sin(t * 3.1) * 10;

  ctx.save();
  ctx.translate(cx, cy + breathe);
  ctx.scale(scale, scale);

  // Heavy Emerald Velvet Mantle & Titanium Armored Shoulders
  const shG = ctx.createLinearGradient(-540, 80, 540, 440);
  shG.addColorStop(0, "#04120c"); shG.addColorStop(0.28, "#18543a");
  shG.addColorStop(0.5, "#09261a"); shG.addColorStop(0.72, "#1c6042"); shG.addColorStop(1, "#030e09");
  ctx.fillStyle = shG;
  ctx.beginPath();
  ctx.moveTo(-560, 440); ctx.bezierCurveTo(-490, 195, -345, 138, -195, 128);
  ctx.lineTo(195, 128); ctx.bezierCurveTo(345, 138, 490, 195, 560, 440);
  ctx.closePath(); ctx.fill();

  // Layered Forged Steel Shoulder Pauldrons & Ornate Gold Cloak Clasps with Linked Chain!
  for (const s of [-1, 1]) {
    const pG = ctx.createLinearGradient(s * 205, 130, s * 470, 345);
    pG.addColorStop(0, "#9ab5aa"); pG.addColorStop(0.42, "#3c4f48"); pG.addColorStop(1, "#101815");
    ctx.fillStyle = pG;
    ctx.beginPath(); ctx.ellipse(s * 345, 258, 140, 88, s * 0.34, 0, Math.PI * 2); ctx.fill();
    // Molten orange & emerald forge rim highlight on armor plates
    ctx.strokeStyle = s < 0 ? "rgba(255, 178, 86, 0.48)" : "rgba(92, 255, 178, 0.42)";
    ctx.lineWidth = 3.5; ctx.stroke();
    // Rivet seam across pauldron
    ctx.strokeStyle = "rgba(8, 16, 13, 0.65)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s * 340, 265, 92, -0.8, 0.8); ctx.stroke();

    // Engraved Ornate Gold Cloak Clasp Medallion
    const clG = ctx.createRadialGradient(s * 195 - 8, 222 - 8, 4, s * 195, 222, 36);
    clG.addColorStop(0, "#fff5c2"); clG.addColorStop(0.48, "#cf972e"); clG.addColorStop(1, "#52360a");
    ctx.fillStyle = clG;
    ctx.beginPath(); ctx.arc(s * 195, 222, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffe592"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = "rgba(72, 44, 6, 0.65)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(s * 195, 222, 22, 0, Math.PI * 2); ctx.stroke();
  }
  // Draped gold clasp chain across Doom's chest
  ctx.strokeStyle = "#d9a23b"; ctx.lineWidth = 5; ctx.setLineDash([12, 6]);
  ctx.beginPath(); ctx.moveTo(-162, 228); ctx.quadraticCurveTo(0, 286, 162, 228); ctx.stroke();
  ctx.setLineDash([]);

  // Deep Hooded Latverian Emerald Cowl with Multi-Layered Sculpted Velvet Folds!
  const hoodG = ctx.createLinearGradient(-310, -370, 310, 275);
  hoodG.addColorStop(0, "#217550"); hoodG.addColorStop(0.32, "#0b2e1f");
  hoodG.addColorStop(0.68, "#144a33"); hoodG.addColorStop(1, "#04140d");
  ctx.fillStyle = hoodG;
  ctx.beginPath();
  ctx.moveTo(-296 + cloakFlutter, 275);
  ctx.bezierCurveTo(-362, -55, -260, -352, 0, -396);
  ctx.bezierCurveTo(260, -352, 362, -55, 296 - cloakFlutter, 275);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(116, 255, 192, 0.48)"; ctx.lineWidth = 3.5; ctx.stroke();

  // Inner hood fabric shadow folds
  ctx.strokeStyle = "rgba(2, 12, 8, 0.58)"; ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(-250 + cloakFlutter * 0.6, 240); ctx.bezierCurveTo(-295, -35, -210, -310, 0, -352);
  ctx.bezierCurveTo(210, -310, 295, -35, 250 - cloakFlutter * 0.6, 240);
  ctx.stroke();

  // Pitch-dark cowl interior void
  ctx.fillStyle = "#020605";
  ctx.beginPath(); ctx.ellipse(0, -18, 198, 252, 0, 0, Math.PI * 2); ctx.fill();

  // Multi-Faceted Brushed Hammered Titanium-Iron Mask with Dynamic Sweeping Forge Reflection!
  const glintShift = Math.sin(t * 1.8) * 65;
  const steelG = ctx.createLinearGradient(-164 + glintShift, -225, 164 + glintShift, 225);
  steelG.addColorStop(0, "#1c2824"); steelG.addColorStop(0.24, "#8ea89e");
  steelG.addColorStop(0.45, "#2f423b"); steelG.addColorStop(0.66, "#c9e0d7");
  steelG.addColorStop(0.84, "#4b6159"); steelG.addColorStop(1, "#121c19");
  ctx.fillStyle = steelG;
  ctx.beginPath();
  ctx.moveTo(-146, -170); ctx.quadraticCurveTo(0, -242, 146, -170);
  ctx.lineTo(168, 20); ctx.lineTo(110, 186); ctx.lineTo(0, 240);
  ctx.lineTo(-110, 186); ctx.lineTo(-168, 20); ctx.closePath(); ctx.fill();

  // Subtle brushed steel horizontal grain & battle-forged micro-scratches!
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)"; ctx.lineWidth = 1.2;
  for (let gy = -190; gy <= 200; gy += 14) {
    ctx.beginPath(); ctx.moveTo(-135, gy); ctx.lineTo(135, gy); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(230, 255, 244, 0.32)"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-98, -112); ctx.lineTo(-56, -86); ctx.moveTo(74, 42); ctx.lineTo(118, 66); ctx.stroke();

  // Deep sculpted cheek, temple & jawline bevel planes (genuine 3D armor geometry!)
  ctx.fillStyle = "rgba(7, 15, 12, 0.58)";
  ctx.beginPath();
  ctx.moveTo(-142, -58); ctx.lineTo(-22, -26); ctx.lineTo(-14, 72); ctx.lineTo(-118, 38); ctx.closePath();
  ctx.moveTo(142, -58);  ctx.lineTo(22, -26);  ctx.lineTo(14, 72);  ctx.lineTo(118, 38);  ctx.closePath();
  ctx.fill();
  // Warm molten-orange under-glow reflecting off Doom's iron chin from the forge!
  const chinG = ctx.createLinearGradient(0, 150, 0, 240);
  chinG.addColorStop(0, "rgba(255, 148, 42, 0)"); chinG.addColorStop(1, "rgba(255, 158, 56, 0.32)");
  ctx.fillStyle = chinG;
  ctx.beginPath(); ctx.moveTo(-108, 184); ctx.lineTo(0, 240); ctx.lineTo(108, 184); ctx.lineTo(84, 158); ctx.lineTo(-84, 158); ctx.closePath(); ctx.fill();

  // Razor-sharp nasal ridge & angular brow specular bevels
  ctx.strokeStyle = "rgba(225, 255, 242, 0.72)"; ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-142, -68); ctx.lineTo(-22, -32); ctx.lineTo(0, 62); ctx.lineTo(22, -32); ctx.lineTo(142, -68);
  ctx.stroke();

  // Forged Iron Grimacing Mouth Grille with beveled steel bars
  ctx.fillStyle = "#030706";
  ctx.beginPath(); ctx.roundRect(-90, 96, 180, 62, 10); ctx.fill();
  ctx.strokeStyle = "#8aa69b"; ctx.lineWidth = 3.8; ctx.strokeRect(-90, 96, 180, 62);
  for (let g = -66; g <= 66; g += 22) {
    ctx.beginPath(); ctx.moveTo(g, 96); ctx.lineTo(g, 158); ctx.stroke();
  }

  // Hammered steel rivets with shadow ring & bright highlight
  for (const [rxp, ryp] of [[-126, -124], [126, -124], [-144, 6], [144, 6], [-88, 168], [88, 168], [-112, -162], [112, -162]]) {
    ctx.fillStyle = "#0c1411"; ctx.beginPath(); ctx.arc(rxp + 1.5, ryp + 2, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d4ebe1"; ctx.beginPath(); ctx.arc(rxp, ryp, 5.2, 0, Math.PI * 2); ctx.fill();
  }

  // Deep Recessed Shadowed Eye Slits + Blazing Emerald Eyes with Wispy Energy Trails!
  ctx.fillStyle = "#020504";
  ctx.beginPath();
  ctx.moveTo(-120, -52); ctx.lineTo(-24, -28); ctx.lineTo(-34, -2); ctx.lineTo(-110, -16); ctx.closePath();
  ctx.moveTo(120, -52);  ctx.lineTo(24, -28);  ctx.lineTo(34, -2);  ctx.lineTo(110, -16);  ctx.closePath();
  ctx.fill();

  if (eyeIntensity > 0.02) {
    const pulse = 0.86 + 0.14 * Math.sin(t * 6.5);
    const eA = clamp(eyeIntensity * pulse, 0, 1);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const s of [-1, 1]) {
      const ex = s * 70, ey = -24;
      const eg = ctx.createRadialGradient(ex, ey, 2, ex, ey, 56 * eA);
      eg.addColorStop(0, `rgba(230, 255, 244, ${eA})`);
      eg.addColorStop(0.28, `rgba(42, 255, 152, ${0.78 * eA})`);
      eg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = eg;
      ctx.beginPath(); ctx.arc(ex, ey, 56 * eA, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(215, 255, 236, ${eA})`;
      ctx.beginPath(); ctx.ellipse(ex, ey, 22 * eyeIntensity, 6.4, s * -0.15, 0, Math.PI * 2); ctx.fill();
      // Rising wispy emerald arcane smoke curl from each glowing eye!
      ctx.strokeStyle = `rgba(80, 255, 178, ${0.42 * eA})`; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.bezierCurveTo(ex + s * 22, ey - 14 + Math.sin(t * 5 + s) * 8, ex + s * 46, ey - 28, ex + s * 72, ey - 42 + Math.cos(t * 4) * 10);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}
