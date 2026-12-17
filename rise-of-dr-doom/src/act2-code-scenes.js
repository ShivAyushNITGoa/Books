// 100% CODE-DRIVEN ACT II ANIMATION ENGINE — "IRON, ASH, AND THE HAAZARETH" (CINEMA V3 ULTRA-DETAIL!)
// 9 Narration-Locked Deep-Detail Cinema Beats (0.00 -> 66.88s):
//   01. Subterranean Molten Forge · Articulated Master Smith & Six Audio-Locked Hammer Strikes
//   02. Extreme Close-Up: White-Hot Iron Mask Lifted by Tongs & Terrified Forge Smiths
//   03. Masking Ritual: Scarred Victor Presses Searing Iron to Face -> Pressurized Steam Blast (15.55s)
//   04. Armor & Cloak Coronation: Interlocking Titanium Plates & Emerald Runes (C15)
//   05. Cathedral Vault: 3D Holographic Earth-828 Forensics & Golden Tear Beyond Time (C16 pt.1)
//   06. Unsealing Cynthia von Doom's Chained Grimoires: Doom Fuses Science with Occult Art (C16 pt.2)
//   07. "Rise, Haazareth!" Cracking Obsidian Floor & Carving Towering Necromantic Sigil (C17 pt.1)
//   08. Cathedral Floor Splits into Black Fire -> Emerald, Amethyst & Heliodor Rise on Cue! (C17 pt.2)
//   09. Epic Finale Tableau: Doom on Stepped Dais · Multiverse Yggdrasil Target Map · Haazareth Kneel!

import {
  W, H, clamp, lerp, invLerp, smoothstep, easeOutCubic, easeOutExpo,
  hash, rotY, rotX, project3D, drawBolt, drawCinemaPost
} from "./cinema-engine.js?v=locked-v8";
import {
  drawWhiteHotIronMask, drawMasterSmithWithHammer, drawForgeSmith,
  drawScarredVictorMaskPress, drawFullArmoredDoom,
  drawHaazarethSorceress, drawForbiddenGrimoire
} from "./rigs-act2.js?v=act2-v4";

// Precomputed Spark, Ember & Floating Stone Rubble Pools
const FORGE_SPARKS = Array.from({ length: 195 }, (_, i) => ({
  angle: -Math.PI * 0.94 + hash(i * 4.3) * Math.PI * 0.88,
  speed: 260 + hash(i * 8.9) * 1020,
  sz: 1.8 + hash(i * 12.7) * 4.0,
  isGreen: i % 5 === 0
}));

const NECRO_EMBERS = Array.from({ length: 165 }, (_, i) => ({
  x: hash(i * 5.7) * W,
  y: hash(i * 11.3) * H,
  vy: 52 + hash(i * 14.9) * 145,
  r: 1.4 + hash(i * 22.3) * 3.4,
  col: i % 3 === 0 ? "#48ffa8" : (i % 3 === 1 ? "#cc7eff" : "#ffdc72"),
  phase: hash(i * 27.7) * Math.PI * 2
}));

const FLOOR_SHARDS = Array.from({ length: 24 }, (_, i) => ({
  x: W * 0.14 + hash(i * 7.3) * W * 0.72,
  baseY: H * 0.72 + hash(i * 13.1) * 135,
  sz: 9 + hash(i * 19.7) * 20,
  speed: 0.7 + hash(i * 23.3) * 1.4,
  phase: hash(i * 31.1) * Math.PI * 2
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
  g.addColorStop(0, coreCol); g.addColorStop(0.32, midCol); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawIronChain(ctx, x, topY, botY, sway) {
  ctx.strokeStyle = "#171b22"; ctx.lineWidth = 4.2;
  for (let y = topY; y < botY; y += 22) {
    const u = (y - topY) / Math.max(1, botY - topY);
    const cx = x + Math.sin(u * Math.PI) * sway;
    ctx.beginPath();
    ctx.ellipse(cx, y, (Math.floor(y / 22) % 2 === 0) ? 7.2 : 3.2, 12.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// ============================================================================
// SHARED BACKDROP 1: SUBTERRANEAN MOLTEN FORGE OF CASTLE DOOM (V3 ULTRA-DETAIL)
// Vaulted Stone Ribs, Roaring Multi-Tongue Blast Furnaces, Sculpted Chains,
// Suspended Armor Hoist Hooks & Recessed Cast-Iron Magma Floor Grates!
// ============================================================================
function drawSubterraneanForgeBG(ctx, t, emeraldBias = 0.25) {
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.62, 60, W * 0.5, H * 0.50, W * 0.82);
  bg.addColorStop(0, emeraldBias > 0.5 ? "#164d36" : "#5e280f");
  bg.addColorStop(0.45, emeraldBias > 0.5 ? "#091e15" : "#210e09");
  bg.addColorStop(1, "#040507");
  ctx.fillStyle = bg; ctx.fillRect(-50, -50, W + 100, H + 100);

  // Volumetric Shaft Light Pouring Down From Castle Ventilation Shaft
  ctx.save(); ctx.globalCompositeOperation = "screen";
  const shaft = ctx.createLinearGradient(W * 0.5, 36, W * 0.5, H * 0.88);
  shaft.addColorStop(0, emeraldBias > 0.5 ? "rgba(62, 248, 166, 0.22)" : "rgba(255, 190, 112, 0.20)");
  shaft.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = shaft;
  ctx.beginPath(); ctx.moveTo(W * 0.36, 36); ctx.lineTo(W * 0.64, 36); ctx.lineTo(W * 0.78, H * 0.88); ctx.lineTo(W * 0.22, H * 0.88); ctx.closePath(); ctx.fill();
  ctx.restore();

  // Recessed Pointed Gothic Vaulted Stone Archway & Carved Ashlar Blocks Behind Anvil!
  ctx.strokeStyle = emeraldBias > 0.5 ? "rgba(74, 232, 158, 0.14)" : "rgba(255, 154, 78, 0.14)";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(W * 0.27, 680); ctx.lineTo(W * 0.27, 246);
  ctx.quadraticCurveTo(W * 0.27, 98, W * 0.50, 68);
  ctx.quadraticCurveTo(W * 0.73, 98, W * 0.73, 246);
  ctx.lineTo(W * 0.73, 680); ctx.stroke();
  // Ashlar stone masonry brick seams inside rear vault
  ctx.strokeStyle = "rgba(255, 156, 86, 0.05)"; ctx.lineWidth = 1.4;
  for (let y = 140; y < 680; y += 64) {
    ctx.beginPath(); ctx.moveTo(W * 0.28, y); ctx.lineTo(W * 0.72, y); ctx.stroke();
  }

  // Massive Beveled Stone Masonry Columns Framing the Forge Chamber
  for (const cx of [135, 475, W - 475, W - 135]) {
    const pG = ctx.createLinearGradient(cx - 58, 0, cx + 58, 0);
    pG.addColorStop(0, "#08090c"); pG.addColorStop(0.45, "#241f20"); pG.addColorStop(1, "#060709");
    ctx.fillStyle = pG; ctx.fillRect(cx - 58, 48, 116, H);
    ctx.strokeStyle = emeraldBias > 0.5 ? "rgba(74, 240, 162, 0.14)" : "rgba(255, 138, 64, 0.16)";
    ctx.lineWidth = 2;
    for (let y = 85; y < H; y += 54) {
      ctx.beginPath(); ctx.moveTo(cx - 56, y); ctx.lineTo(cx + 56, y); ctx.stroke();
    }
  }

  // Sculpted Hanging Forged Iron Chains + Curved Iron Hoist Hooks!
  for (const [chX, botY] of [[305, 580], [665, 505], [W - 665, 505], [W - 305, 580]]) {
    const sw = Math.sin(t * 1.1 + chX * 0.01) * 9;
    drawIronChain(ctx, chX, 40, botY, sw);
    // Curved forged hoist hook at end of inner chains
    if (botY < 540) {
      ctx.strokeStyle = "#283038"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(chX + sw * 0.3, botY + 14, 14, -0.4, Math.PI * 1.15); ctx.stroke();
    }
  }

  // Twin Roaring Green-Tinted & Incandescent Blast Furnaces Recessed in Stone Arches!
  for (const fx of [305, W - 305]) {
    const flicker = 0.86 + 0.14 * Math.sin(t * 15 + fx);
    ctx.fillStyle = "#08090c";
    ctx.beginPath(); ctx.roundRect(fx - 94, 224, 188, 356, [94, 94, 0, 0]); ctx.fill();
    const fg = ctx.createRadialGradient(fx, 445, 14, fx, 400, 178);
    fg.addColorStop(0, `rgba(255, 252, 218, ${0.98 * flicker})`);
    fg.addColorStop(0.32, `rgba(255, 124, 34, ${0.82 * flicker})`);
    fg.addColorStop(0.70, `rgba(38, 228, 138, ${0.44 * flicker})`);
    fg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.roundRect(fx - 84, 238, 168, 342, [84, 84, 0, 0]); ctx.fill();
    // Roaring leaping furnace flame tongues inside grate
    ctx.fillStyle = `rgba(255, 246, 198, ${0.55 * flicker})`;
    for (let fl = -1; fl <= 1; fl++) {
      const fhx = fx + fl * 32;
      const fh = 115 + Math.sin(t * 18 + fl * 2 + fx) * 28;
      ctx.beginPath();
      ctx.moveTo(fhx - 22, 578); ctx.quadraticCurveTo(fhx + Math.sin(t * 12 + fl) * 14, 578 - fh * 0.6, fhx, 578 - fh);
      ctx.quadraticCurveTo(fhx + 18, 578 - fh * 0.4, fhx + 22, 578); ctx.closePath(); ctx.fill();
    }
    // Heavy forged iron grate bars
    ctx.strokeStyle = "#121317"; ctx.lineWidth = 6.5;
    for (let gx = -56; gx <= 56; gx += 28) {
      ctx.beginPath(); ctx.moveTo(fx + gx, 244); ctx.lineTo(fx + gx, 578); ctx.stroke();
    }
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(fx - 82, 360); ctx.lineTo(fx + 82, 360); ctx.moveTo(fx - 82, 470); ctx.lineTo(fx + 82, 470); ctx.stroke();
  }

  // Perspective Dark Basalt Forge Floor With Recessed Cast-Iron Magma Grates (Cleanly Framing Center!)
  const flG = ctx.createLinearGradient(0, 680, 0, H + 40);
  flG.addColorStop(0, "#181515"); flG.addColorStop(1, "#050608");
  ctx.fillStyle = flG; ctx.fillRect(-50, 680, W + 100, H - 620);
  ctx.strokeStyle = "rgba(255, 160, 96, 0.09)"; ctx.lineWidth = 1.8;
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath(); ctx.moveTo(W * 0.5 + i * 130, 680); ctx.lineTo(W * 0.5 + i * 320, H + 30); ctx.stroke();
  }
  for (const fy of [728, 795, 882]) {
    ctx.beginPath(); ctx.moveTo(-40, fy); ctx.lineTo(W + 40, fy); ctx.stroke();
  }
  // Recessed central magma drainage grates beneath the stone dais (Never intersects side smiths!)
  for (const side of [-1, 1]) {
    const gx1 = W * 0.5 + side * 340, gx2 = W * 0.5 + side * 430;
    const grG = ctx.createLinearGradient(gx1, 705, gx2, 920);
    grG.addColorStop(0, emeraldBias > 0.5 ? "rgba(48, 232, 148, 0.42)" : "rgba(255, 128, 32, 0.58)");
    grG.addColorStop(1, emeraldBias > 0.5 ? "rgba(92, 255, 184, 0.72)" : "rgba(255, 224, 122, 0.85)");
    ctx.fillStyle = grG;
    ctx.beginPath();
    ctx.moveTo(gx1 - side * 24, 708); ctx.lineTo(gx1 + side * 24, 708);
    ctx.lineTo(gx2 + side * 42, 920); ctx.lineTo(gx2 - side * 42, 920);
    ctx.closePath(); ctx.fill();
    // Cast-iron cross grate rungs over the glowing magma trench
    ctx.strokeStyle = "#161416"; ctx.lineWidth = 4.5;
    for (let r = 0; r <= 6; r++) {
      const ru = r / 6;
      const ry = lerp(708, 920, ru);
      const rx = lerp(gx1, gx2, ru);
      const rw = lerp(24, 42, ru);
      ctx.beginPath(); ctx.moveTo(rx - rw, ry); ctx.lineTo(rx + rw, ry); ctx.stroke();
    }
  }

  // Drifting Volumetric Forge Smoke Plumes
  ctx.save(); ctx.globalCompositeOperation = "screen";
  for (let s = 0; s < 8; s++) {
    const sx = ((s * 280 + Math.sin(t * 0.6 + s) * 65) % (W + 180)) - 90;
    const sy = H * 0.72 - ((t * 42 + s * 98) % 520);
    const sg = ctx.createRadialGradient(sx, sy, 14, sx, sy, 210);
    sg.addColorStop(0, emeraldBias > 0.5 ? "rgba(56, 224, 148, 0.10)" : "rgba(255, 152, 82, 0.11)");
    sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 210, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ============================================================================
// SHARED BACKDROP 2: NECROMANTIC CATHEDRAL VAULT OF CASTLE DOOM (V3 ULTRA-DETAIL)
// ============================================================================
function drawNecromanticCathedralBG(ctx, t, arcaneIntensity = 0.35) {
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 50, W * 0.5, H * 0.50, W * 0.82);
  bg.addColorStop(0, arcaneIntensity > 0.6 ? "#153632" : "#111b28");
  bg.addColorStop(0.55, "#080d14");
  bg.addColorStop(1, "#020306");
  ctx.fillStyle = bg; ctx.fillRect(-50, -50, W + 100, H + 100);

  // Five Towering Gothic Pointed Lancet Stained-Glass Windows With Rose Trefoil Tracery!
  for (let i = 0; i < 5; i++) {
    const wx = 115 + i * 385;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(wx, 590); ctx.lineTo(wx, 235);
    ctx.quadraticCurveTo(wx, 120, wx + 82, 88);
    ctx.quadraticCurveTo(wx + 164, 120, wx + 164, 235);
    ctx.lineTo(wx + 164, 590); ctx.closePath();
    const wG = ctx.createLinearGradient(wx, 88, wx, 590);
    wG.addColorStop(0, `rgba(74, 198, 166, ${0.26 + arcaneIntensity * 0.26})`);
    wG.addColorStop(0.45, `rgba(104, 68, 168, ${0.20 + arcaneIntensity * 0.20})`);
    wG.addColorStop(1, "rgba(10, 18, 28, 0.38)");
    ctx.fillStyle = wG; ctx.fill();
    ctx.strokeStyle = "#2b3e4c"; ctx.lineWidth = 6.5; ctx.stroke();

    // Gothic Rose Circle, Diamond Leadwork & Mullion Tracery
    ctx.strokeStyle = "rgba(140, 230, 205, 0.24)"; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(wx + 82, 198, 42, 0, Math.PI * 2);
    ctx.arc(wx + 82, 198, 18, 0, Math.PI * 2);
    ctx.moveTo(wx + 82, 88); ctx.lineTo(wx + 82, 590);
    ctx.moveTo(wx + 42, 240); ctx.lineTo(wx + 42, 590);
    ctx.moveTo(wx + 122, 240); ctx.lineTo(wx + 122, 590);
    ctx.moveTo(wx, 315); ctx.lineTo(wx + 164, 315);
    ctx.moveTo(wx, 455); ctx.lineTo(wx + 164, 455);
    ctx.stroke();
    ctx.restore();

    // Diagonal Moonlit-Emerald Volumetric God-Rays
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const rayG = ctx.createLinearGradient(wx + 82, 180, wx + 220, 740);
    rayG.addColorStop(0, `rgba(76, 224, 178, ${0.065 + arcaneIntensity * 0.05})`);
    rayG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rayG;
    ctx.beginPath(); ctx.moveTo(wx + 15, 220); ctx.lineTo(wx + 150, 220); ctx.lineTo(wx + 290, 760); ctx.lineTo(wx + 75, 760); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Ribbed Gothic Stone Pilasters & Ceiling Groin Vault Ribs
    const px = wx - 54;
    const colG = ctx.createLinearGradient(px, 0, px + 48, 0);
    colG.addColorStop(0, "#070b10"); colG.addColorStop(0.42, "#21303d"); colG.addColorStop(1, "#05080c");
    ctx.fillStyle = colG; ctx.fillRect(px, 75, 48, 560);
    ctx.strokeStyle = "rgba(88, 134, 152, 0.26)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(px + 24, 110); ctx.quadraticCurveTo(px + 120, 62, px + 240, 56); ctx.stroke();
  }

  // Ornate Wrought-Iron Hanging Cathedral Braziers With Multi-Tongue Emerald Flames!
  for (const bx of [315, W - 315]) {
    drawIronChain(ctx, bx, 45, 298, 0);
    ctx.fillStyle = "#161e26";
    ctx.beginPath(); ctx.moveTo(bx - 56, 300); ctx.lineTo(bx + 56, 300); ctx.lineTo(bx + 32, 332); ctx.lineTo(bx - 32, 332); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#486878"; ctx.lineWidth = 2; ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const fl = 0.88 + 0.12 * Math.sin(t * 13 + bx);
    const bgF = ctx.createRadialGradient(bx, 286, 6, bx, 274, 128 * fl);
    bgF.addColorStop(0, "rgba(215, 255, 236, 0.92)"); bgF.addColorStop(0.38, "rgba(44, 240, 152, 0.42)"); bgF.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bgF; ctx.beginPath(); ctx.arc(bx, 282, 128 * fl, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ccffe8";
    ctx.beginPath();
    ctx.moveTo(bx - 22, 300); ctx.quadraticCurveTo(bx - 8, 250 * fl, bx, 236);
    ctx.quadraticCurveTo(bx + 10, 255 * fl, bx + 22, 300); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // Polished Reflective Obsidian Cathedral Flagstone Floor
  const flG = ctx.createLinearGradient(0, 625, 0, H + 40);
  flG.addColorStop(0, "#101a24"); flG.addColorStop(0.45, "#080e14"); flG.addColorStop(1, "#020406");
  ctx.fillStyle = flG; ctx.fillRect(-50, 625, W + 100, H - 565);
  ctx.strokeStyle = "rgba(92, 190, 166, 0.14)"; ctx.lineWidth = 1.8;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath(); ctx.moveTo(W * 0.5 + i * 105, 625); ctx.lineTo(W * 0.5 + i * 330, H + 40); ctx.stroke();
  }
  for (const fy of [665, 720, 790, 880]) {
    ctx.beginPath(); ctx.moveTo(-40, fy); ctx.lineTo(W + 40, fy); ctx.stroke();
  }
}

// ============================================================================
// BEAT 01 (0.00 -> 8.10s): SUBTERRANEAN FORGE — SIX AUDIO-LOCKED HAMMER STRIKES!
// Articulated Master Smith swinging war-hammer + Assistant holding glowing tongs!
// ============================================================================
function renderBeat01SixStrikes(ctx, u, t, hammerTimes) {
  let strikeImpact = 0;
  let nearestDelta = 99;
  let swingPhase = 0;
  for (const ht of hammerTimes) {
    const dt = t - ht;
    if (dt >= 0 && dt < 0.85) {
      strikeImpact = Math.max(strikeImpact, Math.exp(-dt * 6.5));
      nearestDelta = Math.min(nearestDelta, dt);
    }
    if (dt > -0.45 && dt <= 0.18) {
      swingPhase = dt < 0 ? smoothstep(invLerp(-0.45, 0, dt)) : 1 - smoothstep(invLerp(0, 0.18, dt)) * 0.15;
    }
  }

  const shake = strikeImpact * 26;
  const sx = (hash(Math.floor(t * 60) * 4.3) - 0.5) * shake;
  const sy = (hash(Math.floor(t * 60) * 9.1) - 0.5) * shake;

  ctx.save();
  ctx.translate(sx, sy);
  const zoom = lerp(0.95, 1.18, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.56); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.56);

  drawSubterraneanForgeBG(ctx, t, 0.18);

  const ax = W * 0.5, ay = H * 0.72;

  // Shadowed Assistant Smith on Right Bracing Against the Sparks & Forged Anvil Clamp Holding the Mask!
  ctx.save(); ctx.globalAlpha = 0.85;
  drawForgeSmith(ctx, ax + 375, ay - 92, t, -1, 0.38 + strikeImpact * 0.32, 1.12);
  ctx.restore();

  // Articulated Muscular Master Smith With Both Arms Gripping & Slamming War-Hammer!
  drawMasterSmithWithHammer(ctx, ax - 310, ay - 205, swingPhase, t);

  // Heavy 3D Shaded Forged Steel Latverian Anvil Perched on Granite Plinth!
  ctx.fillStyle = "#16171c";
  ctx.fillRect(ax - 205, ay + 122, 410, 92);
  const anvG = ctx.createLinearGradient(ax - 220, ay - 38, ax + 240, ay + 128);
  anvG.addColorStop(0, "#54606b"); anvG.addColorStop(0.35, "#232830"); anvG.addColorStop(1, "#0d0f13");
  ctx.fillStyle = anvG;
  ctx.beginPath();
  ctx.moveTo(ax - 235, ay - 36); ctx.lineTo(ax + 168, ay - 36);
  ctx.quadraticCurveTo(ax + 305, ay - 20, ax + 250, ay + 18);
  ctx.lineTo(ax + 136, ay + 38); ctx.lineTo(ax + 170, ay + 126);
  ctx.lineTo(ax - 178, ay + 126); ctx.lineTo(ax - 146, ay + 38);
  ctx.lineTo(ax - 214, ay + 18); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255, 182, 96, 0.58)"; ctx.lineWidth = 2.6; ctx.stroke();

  // Incandescent White-Hot Iron Mask Blank Resting on Top of the Anvil!
  drawWhiteHotIronMask(ctx, ax, ay - 46, t, 1.0, 0.44, false);

  // Blinding Incandescent Orange & Emerald Spark Fountains Erupting on Every Anvil Strike!
  if (nearestDelta < 0.85) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const shockR = lerp(24, 620, easeOutCubic(nearestDelta / 0.85));
    ctx.strokeStyle = `rgba(255, 224, 148, ${strikeImpact * 0.72})`; ctx.lineWidth = 7 * strikeImpact;
    ctx.beginPath(); ctx.ellipse(ax, ay - 40, shockR, shockR * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
    drawFeatheredFlare(ctx, ax, ay - 44, 320, "rgba(255,255,238,1)", "rgba(255,134,36,0.80)", strikeImpact * 0.96);

    for (const sp of FORGE_SPARKS) {
      const st = nearestDelta;
      const px = ax + Math.cos(sp.angle) * sp.speed * st;
      const py = (ay - 44) + Math.sin(sp.angle) * sp.speed * st + 540 * st * st;
      const alpha = clamp(1 - st / 0.82, 0, 1);
      ctx.strokeStyle = sp.isGreen ? `rgba(92, 255, 178, ${alpha})` : `rgba(255, 214, 102, ${alpha})`;
      ctx.lineWidth = sp.sz;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - Math.cos(sp.angle) * sp.speed * 0.032, py - (Math.sin(sp.angle) * sp.speed + 1080 * st) * 0.032);
      ctx.stroke();
    }
    ctx.restore();
  }

  const fadeIn = 1 - smoothstep(invLerp(0, 0.14, u));
  if (fadeIn > 0.01) { ctx.fillStyle = `rgba(0,0,0,${fadeIn})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  ctx.restore();
}

// ============================================================================
// BEAT 02 (8.10 -> 13.60s): EXTREME CLOSE-UP WHITE-HOT IRON MASK & TERRIFIED SMITHS!
// ============================================================================
function renderBeat02WhiteHotMask(ctx, u, t) {
  ctx.save();
  const zoom = lerp(1.0, 1.15, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.48); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.48);

  drawSubterraneanForgeBG(ctx, t, 0.25);

  const recoil = smoothstep(invLerp(0.08, 0.85, u));
  drawForgeSmith(ctx, lerp(W * 0.19, W * 0.13, recoil), H * 0.65, t, 1, recoil, 1.40);
  drawForgeSmith(ctx, lerp(W * 0.81, W * 0.87, recoil), H * 0.65, t, -1, recoil, 1.40);

  ctx.save(); ctx.globalCompositeOperation = "screen";
  for (let h = 0; h < 6; h++) {
    const wy = H * 0.66 - ((t * 95 + h * 90) % 480);
    ctx.strokeStyle = "rgba(255, 198, 108, 0.16)"; ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(W * 0.34, wy);
    ctx.bezierCurveTo(W * 0.45, wy - 26 * Math.sin(t * 5 + h), W * 0.55, wy + 26 * Math.sin(t * 5 + h), W * 0.66, wy);
    ctx.stroke();
  }
  ctx.restore();

  const liftY = lerp(H * 0.55, H * 0.47, smoothstep(u));
  drawWhiteHotIronMask(ctx, W * 0.5, liftY, t, lerp(1.0, 0.86, u), 1.56, true);

  ctx.save(); ctx.globalCompositeOperation = "screen";
  for (let e = 0; e < 82; e++) {
    const ex = ((hash(e * 6.3) * W + Math.sin(t * 2 + e) * 35) % W + W) % W;
    const ey = ((hash(e * 11.7) * H - t * (115 + (e % 5) * 30)) % H + H) % H;
    ctx.fillStyle = e % 5 === 0 ? "#6effb8" : "#ffbe54";
    ctx.beginPath(); ctx.arc(ex, ey, 1.6 + (e % 3) * 1.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// BEAT 03 (13.60 -> 17.30s): ULTRA-DETAILED 4-STAGE MASK-WEARING RITUAL!
//   Stage 1: Scarred Victor holds white-hot iron mask inches before his eyes (heat shimmer + embers)
//   Stage 2: Articulated MCU gauntlets relentlessly pull blazing mask onto his face
//   Stage 3 (15.55s): IMPACT! Pressurized horizontal white steam jets + ember blast from cheek seams!
//   Stage 4: Hot iron tempers to hammered MCU silver-steel as cold emerald eyes ignite!
// ============================================================================
function renderBeat03MaskPressAndSteam(ctx, u, t, maskPressTime) {
  const pressU = smoothstep(invLerp(0.06, 0.52, u)); // Hits face right at 15.55s!
  const steamU = smoothstep(invLerp(0.50, 0.96, u));
  const coolU  = smoothstep(invLerp(0.68, 0.98, u)); // Iron rapidly tempers -> MCU silver + emerald eyes ignite!
  const shake = t >= maskPressTime ? Math.exp(-(t - maskPressTime) * 3.0) * 30 : 0;
  const sx = (hash(Math.floor(t * 60) * 5.7) - 0.5) * shake;
  const sy = (hash(Math.floor(t * 60) * 11.1) - 0.5) * shake;

  ctx.save();
  ctx.translate(sx, sy);
  const zoom = lerp(1.02, 1.22, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.46); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.46);

  drawSubterraneanForgeBG(ctx, t, lerp(0.22, 0.92, coolU));

  // Dramatic Rim Backlight Behind Victor Shifting Molten Orange -> Cold Latverian Emerald!
  ctx.save(); ctx.globalCompositeOperation = "screen";
  const halo = ctx.createRadialGradient(W * 0.5, H * 0.48, 40, W * 0.5, H * 0.48, 520);
  halo.addColorStop(0, coolU > 0.45 ? "rgba(62, 255, 168, 0.30)" : "rgba(255, 148, 48, 0.32)");
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.48, 520, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Rising Heat Shimmer Waves & Falling Molten Sparks While Holding the Blazing Mask!
  if (coolU < 0.7) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const heatAlpha = (1 - coolU) * 0.22;
    for (let h = 0; h < 5; h++) {
      const wy = H * 0.66 - ((t * 110 + h * 92) % 440);
      ctx.strokeStyle = `rgba(255, 206, 118, ${heatAlpha})`; ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(W * 0.36, wy);
      ctx.bezierCurveTo(W * 0.45, wy - 20 * Math.sin(t * 6 + h), W * 0.55, wy + 20 * Math.sin(t * 6 + h), W * 0.64, wy);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Hero Close-Up: Scarred Victor in Engraved MCU Armor Pulling the Blazing Mask Onto His Face!
  drawScarredVictorMaskPress(ctx, W * 0.5, H * 0.49, t, pressU, coolU, 1.38);

  // VIOLENT HIGH-CONTRAST HORIZONTAL STEAM JETS & MOLTEN SPARKS SCREAMING OUT FROM MASK SEAMS (15.55s)!
  if (steamU > 0.01) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const burstDecay = 1 - smoothstep(invLerp(0.45, 1.0, steamU)) * 0.65;
    drawFeatheredFlare(ctx, W * 0.5, H * 0.46, lerp(140, 440, easeOutExpo(steamU)), "rgba(255,255,244,0.88)", "rgba(72,255,172,0.48)", burstDecay);

    // Pressurized Twin Sideways White Steam Jets Blasting Out From Cheek & Temple Seams!
    for (let s = 0; s < 18; s++) {
      const side = s % 2 === 0 ? -1 : 1;
      const spreadA = ((Math.floor(s / 2) / 8) - 0.5) * 1.25;
      const a = (side > 0 ? 0 : Math.PI) + spreadA;
      const dist = lerp(75, 780, easeOutCubic(steamU)) * (0.62 + (s % 3) * 0.24);
      const px = W * 0.5 + Math.cos(a) * dist;
      const py = H * 0.46 + Math.sin(a) * dist * 0.58;
      const rad = 85 + steamU * 155;
      const sg = ctx.createRadialGradient(px, py, 10, px, py, rad);
      sg.addColorStop(0, `rgba(244, 255, 250, ${0.32 * burstDecay})`);
      sg.addColorStop(0.55, `rgba(88, 240, 178, ${0.13 * burstDecay})`);
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
    }
    // High-velocity incandescent orange & emerald sparks blasting radially from searing contact!
    for (let k = 0; k < 84; k++) {
      const a = hash(k * 7.1) * Math.PI * 2;
      const d = lerp(45, 900, easeOutCubic(steamU)) * (0.35 + hash(k * 3.7) * 0.85);
      const spX = W * 0.5 + Math.cos(a) * d, spY = H * 0.46 + Math.sin(a) * d * 0.68;
      ctx.strokeStyle = k % 3 === 0 ? `rgba(110, 255, 192, ${burstDecay})` : `rgba(255, 214, 120, ${burstDecay})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(spX, spY); ctx.lineTo(spX - Math.cos(a) * 18, spY - Math.sin(a) * 12); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

// ============================================================================
// BEAT 04 (17.30 -> 28.64s): ARMOR & EMERALD CLOAK CORONATION — MCU DOCTOR DOOM! (C15)
// ZERO rings/circles around Doom — pure menacing MCU engraved armor, steam wisps & forge glow!
// ============================================================================
function renderBeat04DoomCoronation(ctx, u, t, doomMouth) {
  ctx.save();
  const zoom = lerp(1.14, 1.0, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.48); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.48);

  drawSubterraneanForgeBG(ctx, t, 0.92);

  ctx.save(); ctx.globalCompositeOperation = "screen";
  const beam = ctx.createLinearGradient(W * 0.5, 0, W * 0.5, H);
  beam.addColorStop(0, "rgba(64, 255, 168, 0.30)"); beam.addColorStop(0.55, "rgba(38, 224, 138, 0.14)"); beam.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = beam; ctx.fillRect(W * 0.30, 0, W * 0.40, H);
  ctx.restore();

  // Terrified Smiths Cowering Cleanly Outside the Magma Grate Trenches
  ctx.save(); ctx.globalAlpha = 0.62;
  drawForgeSmith(ctx, W * 0.13, H * 0.72, t, 1, 1.0, 1.08);
  drawForgeSmith(ctx, W * 0.87, H * 0.72, t, -1, 1.0, 1.08);
  ctx.restore();

  // AUTHENTIC 2026 MCU *AVENGERS: DOOMSDAY* ARMOR EMERGING THROUGH COOLING STEAM! (ZERO CIRCLES!)
  drawFullArmoredDoom(ctx, W * 0.5, H * 0.59, t, {
    scale: 1.18,
    pose: u < 0.42 ? "seal" : "command",
    mouth: doomMouth,
    eyeIntensity: smoothstep(invLerp(0.02, 0.30, u)),
    lightTint: "emerald"
  });

  // Rising Cooling Forge Embers & Subtle Wisps of White Steam Curling Off Tempered Steel
  const clearSteam = 1 - smoothstep(invLerp(0.0, 0.55, u));
  ctx.save(); ctx.globalCompositeOperation = "screen";
  if (clearSteam > 0.01) {
    for (let s = 0; s < 10; s++) {
      const sx = W * (0.08 + s * 0.10) + Math.sin(t + s) * 60;
      const sy = H * 0.52 + Math.cos(t * 0.8 + s) * 140;
      const sg = ctx.createRadialGradient(sx, sy, 20, sx, sy, 260);
      sg.addColorStop(0, `rgba(225, 250, 240, ${clearSteam * 0.24})`); sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 260, 0, Math.PI * 2); ctx.fill();
    }
  }
  for (let e = 0; e < 56; e++) {
    const ex = ((hash(e * 6.9) * W + Math.sin(t * 1.8 + e) * 38) % W + W) % W;
    const ey = ((hash(e * 11.1) * H - t * (90 + (e % 4) * 28)) % H + H) % H;
    ctx.fillStyle = e % 2 === 0 ? "#68ffbc" : "#ffd278";
    ctx.beginPath(); ctx.arc(ex, ey, 1.8 + (e % 3) * 0.9, 0, Math.PI * 2); ctx.fill();
  }
  if (u > 0.35) {
    drawBolt(ctx, W * 0.34, H * 0.84, W * 0.44, H * 0.48, 28, 8, Math.floor(t * 22), "#5affb4", 2.8, 16);
    drawBolt(ctx, W * 0.66, H * 0.84, W * 0.56, H * 0.48, 28, 8, Math.floor(t * 22) + 13, "#5affb4", 2.8, 16);
  }
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// BEAT 05 (28.64 -> 40.40s): CATHEDRAL VAULT — 3D HOLOGRAPHIC FORENSICS! (C16 pt.1)
// Detailed Bronze-Obsidian Holo-Emitter Pedestal, Glowing Continents & Shattered Golden Rift!
// ============================================================================
function renderBeat05HolographicForensics(ctx, u, t, doomMouth) {
  ctx.save();
  const zoom = lerp(1.0, 1.11, smoothstep(u));
  ctx.translate(W * 0.52, H * 0.50); ctx.scale(zoom, zoom); ctx.translate(-W * 0.52, -H * 0.50);

  drawNecromanticCathedralBG(ctx, t, 0.34);

  // Doctor Doom Standing Imperially on the Left Studying the 3D Forensic Hologram!
  drawFullArmoredDoom(ctx, W * 0.23, H * 0.62, t, {
    scale: 1.05, pose: "analyze", mouth: doomMouth, eyeIntensity: 0.96, lightTint: "cyan"
  });

  // Sculpted Bronze & Carved Obsidian Forensic Holo-Table Pedestal With Engraved Gears & Crystal Core!
  const cx = W * 0.65, cy = H * 0.53;
  const pedG = ctx.createLinearGradient(cx - 220, cy + 200, cx + 220, cy + 360);
  pedG.addColorStop(0, "#10161e"); pedG.addColorStop(0.5, "#253342"); pedG.addColorStop(1, "#090d12");
  ctx.fillStyle = pedG;
  ctx.beginPath(); ctx.moveTo(cx - 225, cy + 204); ctx.lineTo(cx + 225, cy + 204); ctx.lineTo(cx + 290, H + 40); ctx.lineTo(cx - 290, H + 40); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(86, 224, 255, 0.30)"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(cx - 120, cy + 240); ctx.lineTo(cx - 140, H); ctx.moveTo(cx + 120, cy + 240); ctx.lineTo(cx + 140, H); ctx.stroke();

  // Pedestal Top Emitter Platter With Concentric Engraved Brass Rings & Glowing Crystal Lens!
  ctx.fillStyle = "#15202b";
  ctx.beginPath(); ctx.ellipse(cx, cy + 204, 348, 70, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#deb052"; ctx.lineWidth = 4.6; ctx.stroke();
  ctx.strokeStyle = "rgba(86, 232, 255, 0.72)"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(cx, cy + 204, 282, 50, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy + 204, 185, 32, 0, 0, Math.PI * 2); ctx.stroke();
  // Glowing central crystal projector lens
  drawFeatheredFlare(ctx, cx, cy + 204, 145, "rgba(210, 252, 255, 0.92)", "rgba(56, 214, 255, 0.45)", 0.95);

  // 3D ROTATING HOLOGRAPHIC EARTH-828 GLOBE + CONTINENT HIGHLIGHTS + GOLDEN BREACH RIFT!
  ctx.save(); ctx.globalCompositeOperation = "screen";
  const projG = ctx.createLinearGradient(cx, cy + 195, cx, cy - 365);
  projG.addColorStop(0, "rgba(72, 232, 255, 0.36)"); projG.addColorStop(1, "rgba(72, 232, 255, 0)");
  ctx.fillStyle = projG;
  ctx.beginPath(); ctx.moveTo(cx - 275, cy + 195); ctx.lineTo(cx + 275, cy + 195); ctx.lineTo(cx + 370, cy - 350); ctx.lineTo(cx - 370, cy - 350); ctx.closePath(); ctx.fill();

  drawFeatheredFlare(ctx, cx, cy + 26, 230, "rgba(110, 240, 255, 0.38)", "rgba(32, 168, 224, 0.16)", 0.92);

  // 3D Wireframe Earth-828 Sphere + Rotating Glowing Continental Point Cloud!
  const cam = { x: 0, y: 0, z: -900, fov: 900, cx, cy: cy + 28 };
  ctx.strokeStyle = "rgba(92, 232, 255, 0.56)"; ctx.lineWidth = 1.8;
  for (let lat = -3; lat <= 3; lat++) {
    const phi = (lat / 4) * (Math.PI * 0.45);
    const rr = Math.cos(phi) * 155, yy = Math.sin(phi) * 155;
    ctx.beginPath();
    for (let s = 0; s <= 44; s++) {
      const a = (s / 44) * Math.PI * 2;
      const p = rotX(rotY({ x: Math.cos(a) * rr, y: yy, z: Math.sin(a) * rr }, t * 0.55), 0.28);
      const pr = project3D(p, cam);
      if (pr) { if (s === 0) ctx.moveTo(pr.x, pr.y); else ctx.lineTo(pr.x, pr.y); }
    }
    ctx.stroke();
  }
  for (let lon = 0; lon < 8; lon++) {
    const la = (lon / 8) * Math.PI + t * 0.55;
    ctx.beginPath();
    for (let s = 0; s <= 36; s++) {
      const th = (s / 36) * Math.PI * 2;
      const p = rotX(rotY({ x: Math.cos(th) * 155, y: Math.sin(th) * 155, z: 0 }, la), 0.28);
      const pr = project3D(p, cam);
      if (pr) { if (s === 0) ctx.moveTo(pr.x, pr.y); else ctx.lineTo(pr.x, pr.y); }
    }
    ctx.stroke();
  }
  // Luminous glowing landmass/city nodes across the spinning holographic Earth-828!
  for (let pt = 0; pt < 52; pt++) {
    const lat = (hash(pt * 4.7) - 0.5) * 2.2;
    const lon = hash(pt * 9.3) * Math.PI * 2;
    const p = rotX(rotY({ x: Math.cos(lat) * Math.cos(lon) * 156, y: Math.sin(lat) * 156, z: Math.cos(lat) * Math.sin(lon) * 156 }, t * 0.55), 0.28);
    if (p.z < 20) {
      const pr = project3D(p, cam);
      if (pr) {
        ctx.fillStyle = pt % 6 === 0 ? "#7effc6" : "#8eeeff";
        ctx.beginPath(); ctx.arc(pr.x, pr.y, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // Inclined Orbital Telemetry Rings & Targeting Reticle Over Latveria Impact Site
  ctx.strokeStyle = "rgba(92, 255, 196, 0.58)"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(cx, cy + 28, 232, 68, -0.24, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(255, 214, 96, 0.48)"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(cx, cy + 28, 260, 82, 0.32, 0, Math.PI * 2); ctx.stroke();

  // SHATTERED GOLDEN-VIOLET INTERDIMENSIONAL TEAR BEYOND TIME + BREACH BEAM INTO LATVERIA!
  const breachU = smoothstep(invLerp(0.08, 0.58, u));
  if (breachU > 0.01) {
    const topY = cy - 350, hitY = lerp(topY, cy - 68, breachU);
    // Glowing cracked spacetime rift tear hovering at the top!
    drawFeatheredFlare(ctx, cx + 82, topY + 12, 130, "rgba(255,250,210,0.95)", "rgba(255,190,56,0.58)", breachU);
    ctx.strokeStyle = "#fff4bd"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx + 12, topY + 24); ctx.lineTo(cx + 82, topY - 8); ctx.lineTo(cx + 158, topY + 22); ctx.stroke();

    drawBolt(ctx, cx + 82, topY, cx + 10, hitY, 26, 10, Math.floor(t * 20), "#ffe684", 5.8, 24);
    drawBolt(ctx, cx + 82, topY, cx + 10, hitY, 18, 8, Math.floor(t * 20) + 11, "#52ffad", 2.8, 12);
    if (breachU > 0.85) {
      drawFeatheredFlare(ctx, cx + 10, cy - 68, 135, "rgba(255,252,216,1)", "rgba(255,196,64,0.78)", 0.96);
      // Pulsing emerald targeting lock reticle over impact epicenter!
      const rr = 26 + Math.sin(t * 6) * 5;
      ctx.strokeStyle = "#62ffb8"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(cx + 10, cy - 68, rr, 0, Math.PI * 2); ctx.stroke();
    }
    // Floating Spectral Waveform & Telemetry Readout Bars
    ctx.strokeStyle = "#ffd966"; ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let x = -190; x <= 190; x += 6) {
      const y = (cy - 220) + Math.sin(x * 0.085 - t * 8) * 34 * Math.exp(-Math.abs(x) / 150);
      if (x === -190) ctx.moveTo(cx + x, y); else ctx.lineTo(cx + x, y);
    }
    ctx.stroke();
    for (let b = 0; b < 7; b++) {
      const bw = 28 + Math.sin(t * 5 + b * 1.4) * 20;
      ctx.fillStyle = "rgba(86, 232, 255, 0.50)"; ctx.fillRect(cx - 330, cy - 110 + b * 24, bw + 32, 8);
      ctx.fillStyle = "rgba(255, 214, 96, 0.50)"; ctx.fillRect(cx + 258, cy - 110 + b * 24, bw + 28, 8);
    }
  }
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// BEAT 06 (40.40 -> 45.06s): CYNTHIA VON DOOM'S FORBIDDEN GRIMOIRES — SCIENCE MEETS SORCERY!
// Looming Doom drawing runic streams out of chained grimoires flanked by alchemy flasks & candles!
// ============================================================================
function renderBeat06ForbiddenGrimoires(ctx, u, t, doomMouth) {
  ctx.save();
  const zoom = lerp(1.0, 1.12, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.54); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.54);

  drawNecromanticCathedralBG(ctx, t, lerp(0.38, 0.82, u));

  // Doctor Doom Looming Behind the Occult Altar Raising Both Gauntlets Over His Mother's Spellbooks!
  ctx.save(); ctx.globalAlpha = 0.86;
  drawFullArmoredDoom(ctx, W * 0.5, H * 0.55, t, {
    scale: 0.90, pose: "summon", mouth: doomMouth, eyeIntensity: 1.0, lightTint: "arcane"
  });
  ctx.restore();

  // Massive Carved Obsidian Occult Altar Desk Foreground With Ornate Gold Filigree & Stone Inlays!
  const altG = ctx.createLinearGradient(0, H * 0.62, 0, H);
  altG.addColorStop(0, "#1d1828"); altG.addColorStop(1, "#06040a");
  ctx.fillStyle = altG;
  ctx.beginPath(); ctx.moveTo(45, H + 30); ctx.lineTo(220, H * 0.62); ctx.lineTo(W - 220, H * 0.62); ctx.lineTo(W - 45, H + 30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#d4a448"; ctx.lineWidth = 4.2; ctx.stroke();

  // Glowing Alchemical Glass Flasks (Emerald & Amethyst Elixirs) Perched on the Altar Corners!
  for (const [ax, ay, col] of [[248, H * 0.72, "#46ffaa"], [W - 248, H * 0.72, "#cf7eff"]]) {
    ctx.fillStyle = "rgba(18, 28, 36, 0.82)";
    ctx.beginPath(); ctx.arc(ax, ay, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(ax - 7, ay - 40, 14, 20);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(ax, ay + 4, 19, 0.1, Math.PI - 0.1); ctx.fill();
    ctx.strokeStyle = "rgba(210, 245, 255, 0.55)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ax, ay, 24, 0, Math.PI * 2); ctx.stroke();
    drawFeatheredFlare(ctx, ax, ay, 54, col, "rgba(0,0,0,0)", 0.35);
  }

  // Ornate Tiered Brass Candelabras & Dripping Black Ritual Candles!
  for (const [cx0, cy0, ch] of [[320, H * 0.67, 94], [385, H * 0.70, 68], [W - 320, H * 0.67, 98], [W - 385, H * 0.70, 72]]) {
    ctx.fillStyle = "#c8983e"; ctx.fillRect(cx0 - 18, cy0 - 6, 36, 8); ctx.fillRect(cx0 - 4, cy0 - 18, 8, 14);
    ctx.fillStyle = "#16141c"; ctx.fillRect(cx0 - 10, cy0 - ch, 20, ch - 12);
    const fl = 0.86 + 0.14 * Math.sin(t * 14 + cx0);
    drawFeatheredFlare(ctx, cx0, cy0 - ch - 12, 58 * fl, "rgba(255,252,216,0.96)", "rgba(74,255,172,0.58)", 0.92);
    ctx.fillStyle = "#fff8d8"; ctx.beginPath(); ctx.ellipse(cx0, cy0 - ch - 10, 5.5, 14 * fl, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Cynthia von Doom's Three Chained Ironbound Forbidden Grimoires Unsealing Open Across the Altar!
  const openU = smoothstep(invLerp(0.06, 0.72, u));
  drawForbiddenGrimoire(ctx, W * 0.29, H * 0.73, t, openU * 0.85, 0.88);
  drawForbiddenGrimoire(ctx, W * 0.71, H * 0.73, t, openU * 0.85, 0.88);
  drawForbiddenGrimoire(ctx, W * 0.50, H * 0.74, t, openU, 1.40);

  // ENERGY STREAMS RISING OUT OF ALL THREE GRIMOIRES DIRECTLY INTO THE 3D FUSION ARMILLARY SPHERE!
  ctx.save(); ctx.globalCompositeOperation = "screen";
  const fx = W * 0.5, fy = H * 0.34;
  drawBolt(ctx, W * 0.29, H * 0.68, fx - 55, fy + 45, 22, 7, Math.floor(t * 20), "#58ffb4", 2.8, 12);
  drawBolt(ctx, W * 0.71, H * 0.68, fx + 55, fy + 45, 22, 7, Math.floor(t * 20) + 9, "#d48cff", 2.8, 12);
  drawBolt(ctx, W * 0.50, H * 0.66, fx, fy + 60, 18, 7, Math.floor(t * 20) + 17, "#74eaff", 3.2, 14);

  drawFeatheredFlare(ctx, fx, fy, 225, "rgba(240,255,248,0.95)", "rgba(155,95,255,0.62)", 0.55 + openU * 0.45);

  // 3D Cyan Quantum Orbital Rings Interlocking With Burnished-Gold & Violet Occult Geometry!
  ctx.strokeStyle = "rgba(88, 232, 255, 0.86)"; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.ellipse(fx, fy, 265, 86, t * 0.55, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(fx, fy, 265, 86, -t * 0.48, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(255, 218, 108, 0.74)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(fx, fy, 215, 130, Math.PI * 0.25 + t * 0.35, 0, Math.PI * 2); ctx.stroke();

  ctx.save(); ctx.translate(fx, fy); ctx.rotate(-t * 0.45);
  ctx.strokeStyle = "rgba(206, 118, 255, 0.90)"; ctx.lineWidth = 3.2;
  for (let tri = 0; tri < 2; tri++) {
    ctx.beginPath();
    for (let v = 0; v < 3; v++) {
      const a = (v / 3) * Math.PI * 2 + tri * Math.PI;
      const vx = Math.cos(a) * 168, vy = Math.sin(a) * 168;
      if (v === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
    }
    ctx.closePath(); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(74, 255, 172, 0.92)"; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.arc(0, 0, 178, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 198, 0, Math.PI * 2); ctx.stroke();
  for (let g = 0; g < 16; g++) {
    const a = (g / 16) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * 178, Math.sin(a) * 178); ctx.lineTo(Math.cos(a) * 198, Math.sin(a) * 198); ctx.stroke();
  }
  ctx.restore();

  // Floating Ethereal Motes & Drifting Torn Parchment Scraps Rising From Spellbooks!
  for (let m = 0; m < 48; m++) {
    const mx = W * 0.22 + hash(m * 9.3) * W * 0.56;
    const my = H * 0.72 - ((t * 88 + hash(m * 5.1) * 440) % 440);
    ctx.fillStyle = m % 3 === 0 ? "#5affb4" : (m % 3 === 1 ? "#d48cff" : "#78ecff");
    ctx.beginPath(); ctx.arc(mx, my, 2.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// HELPER: PERSPECTIVE 3D ROTATING SIGIL + CRACKING BLACK-FIRE FLOOR FISSURES & RUBBLE!
// ============================================================================
function drawNecromanticFloorSigil(ctx, cx, cy, t, radius, alpha = 1, crackIntensity = 0) {
  if (alpha <= 0.01) return;

  // Jagged Glowing Black-Fire & Emerald Cracks Splitting the Obsidian Cathedral Flagstones!
  if (crackIntensity > 0.05) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    for (let c = 0; c < 10; c++) {
      const a = (c / 10) * Math.PI * 2 + 0.2;
      const len = radius * (0.45 + hash(c * 7.1) * 0.58) * crackIntensity;
      ctx.strokeStyle = c % 2 === 0 ? "rgba(72, 255, 168, 0.72)" : "rgba(202, 118, 255, 0.65)";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      const midX = cx + Math.cos(a) * len * 0.5 + (hash(c * 3.1) - 0.5) * 60;
      const midY = cy + Math.sin(a) * len * 0.16 + (hash(c * 5.3) - 0.5) * 18;
      ctx.lineTo(midX, midY);
      ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len * 0.32);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.scale(1.0, 0.33);

  const sg = ctx.createRadialGradient(0, 0, 20, 0, 0, radius * 1.15);
  sg.addColorStop(0, "rgba(72, 255, 168, 0.28)");
  sg.addColorStop(0.55, "rgba(180, 92, 255, 0.15)");
  sg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = "#48ffa8"; ctx.lineWidth = 7.5;
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(72, 255, 168, 0.52)"; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.arc(0, 0, radius * 0.90, 0, Math.PI * 2); ctx.stroke();

  ctx.save(); ctx.rotate(t * 0.48);
  ctx.strokeStyle = "#cc7eff"; ctx.lineWidth = 5.5;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a1 = (i / 6) * Math.PI * 2, a2 = ((i + 2) / 6) * Math.PI * 2;
    ctx.moveTo(Math.cos(a1) * radius * 0.86, Math.sin(a1) * radius * 0.86);
    ctx.lineTo(Math.cos(a2) * radius * 0.86, Math.sin(a2) * radius * 0.86);
  }
  ctx.stroke();
  ctx.restore();

  ctx.save(); ctx.rotate(-t * 0.62);
  ctx.strokeStyle = "#ffd966"; ctx.lineWidth = 5.0;
  ctx.beginPath(); ctx.arc(0, 0, radius * 0.50, 0, Math.PI * 2); ctx.stroke();
  for (let g = 0; g < 12; g++) {
    const a = (g / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.50, Math.sin(a) * radius * 0.50);
    ctx.lineTo(Math.cos(a) * radius * 0.88, Math.sin(a) * radius * 0.88);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // Levitating Shattered Obsidian Floor Rubble Shards Hovering in Seismic Arcane Updraft!
  if (crackIntensity > 0.15) {
    for (const sh of FLOOR_SHARDS) {
      const lift = crackIntensity * (22 + Math.sin(t * sh.speed + sh.phase) * 28 + 30);
      const sy = sh.baseY - lift;
      ctx.save();
      ctx.translate(sh.x, sy);
      ctx.rotate(t * sh.speed * 0.6 + sh.phase);
      ctx.fillStyle = "#18242e";
      ctx.beginPath();
      ctx.moveTo(-sh.sz * 0.6, -sh.sz * 0.3); ctx.lineTo(sh.sz * 0.5, -sh.sz * 0.5);
      ctx.lineTo(sh.sz * 0.7, sh.sz * 0.4); ctx.lineTo(-sh.sz * 0.4, sh.sz * 0.5);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(86, 255, 184, 0.45)"; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();
    }
  }
}

// ============================================================================
// BEAT 07 (45.06 -> 48.01s): "Rise, Haazareth!" — CARVING THE TOWERING SIGIL!
// ============================================================================
function renderBeat07CarvingSigil(ctx, u, t, doomMouth) {
  ctx.save();
  const zoom = lerp(1.0, 1.14, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.52); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.52);

  drawNecromanticCathedralBG(ctx, t, 0.84);

  const carveU = easeOutExpo(u);
  drawNecromanticFloorSigil(ctx, W * 0.5, H * 0.78, t, lerp(110, 790, carveU), carveU, carveU * 0.75);

  drawFullArmoredDoom(ctx, W * 0.5, H * 0.58, t, {
    scale: 1.04, pose: "summon", mouth: doomMouth, eyeIntensity: 1.0, lightTint: "arcane"
  });

  const lhX = W * 0.5 - 252, rhX = W * 0.5 + 252, hY = H * 0.58 - 168;
  ctx.save(); ctx.globalCompositeOperation = "screen";
  drawBolt(ctx, lhX, hY, W * 0.21, H * 0.78, 32, 10, Math.floor(t * 24), "#48ffa8", 4.8, 22);
  drawBolt(ctx, lhX, hY, W * 0.40, H * 0.78, 24, 9, Math.floor(t * 24) + 5, "#cc7eff", 3.4, 16);
  drawBolt(ctx, rhX, hY, W * 0.79, H * 0.78, 32, 10, Math.floor(t * 24) + 17, "#ffd966", 4.8, 22);
  drawBolt(ctx, rhX, hY, W * 0.60, H * 0.78, 24, 9, Math.floor(t * 24) + 23, "#cc7eff", 3.4, 16);
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// BEAT 08 (48.01 -> 57.40s): FLOOR CRACKS INTO BLACK FIRE -> EMERALD, AMETHYST, HELIODOR RISE!
// ============================================================================
function renderBeat08HaazarethRise(ctx, u, t, events) {
  const shake = Math.exp(-u * 2.5) * 18;
  const sx = (hash(Math.floor(t * 60) * 6.3) - 0.5) * shake;
  const sy = (hash(Math.floor(t * 60) * 10.7) - 0.5) * shake;

  ctx.save();
  ctx.translate(sx, sy);
  const zoom = lerp(1.05, 1.0, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.54); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.54);

  drawNecromanticCathedralBG(ctx, t, 0.96);

  // Shattered Cathedral Stone Chasm Cracked Wide Open into Roaring BLACK & EMERALD NECRO-FIRE!
  const chasmG = ctx.createRadialGradient(W * 0.5, H * 0.79, 40, W * 0.5, H * 0.79, 770);
  chasmG.addColorStop(0, "#000000"); chasmG.addColorStop(0.55, "#041a12");
  chasmG.addColorStop(0.85, "rgba(42, 235, 148, 0.40)"); chasmG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = chasmG; ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.79, 770, 178, 0, 0, Math.PI * 2); ctx.fill();

  drawNecromanticFloorSigil(ctx, W * 0.5, H * 0.79, t, 800, 0.94, 1.0);

  const emU = smoothstep(invLerp(events.riseEmerald - 0.08, events.riseEmerald + 1.15, t));
  const amU = smoothstep(invLerp(events.riseAmethyst - 0.08, events.riseAmethyst + 1.15, t));
  const heU = smoothstep(invLerp(events.riseHeliodor - 0.08, events.riseHeliodor + 1.15, t));

  ctx.save(); ctx.globalCompositeOperation = "screen";
  for (const [px, ru, c1, c2] of [
    [W * 0.24, emU, "rgba(68, 255, 168, 0.54)", "rgba(10, 120, 68, 0)"],
    [W * 0.50, amU, "rgba(202, 118, 255, 0.54)", "rgba(92, 24, 145, 0)"],
    [W * 0.76, heU, "rgba(255, 214, 92, 0.56)", "rgba(155, 98, 12, 0)"]
  ]) {
    if (ru > 0.01) {
      const pG = ctx.createLinearGradient(px, H * 0.84, px, H * 0.10);
      pG.addColorStop(0, c1); pG.addColorStop(1, c2);
      ctx.fillStyle = pG; ctx.fillRect(px - 110 * ru, H * 0.10, 220 * ru, H * 0.74);
    }
  }
  ctx.restore();

  drawHaazarethSorceress(ctx, W * 0.24, H * 0.55, t, "emerald",  { scale: 1.18, riseU: emU, kneeling: false });
  drawHaazarethSorceress(ctx, W * 0.50, H * 0.51, t, "amethyst", { scale: 1.24, riseU: amU, kneeling: false });
  drawHaazarethSorceress(ctx, W * 0.76, H * 0.55, t, "heliodor", { scale: 1.18, riseU: heU, kneeling: false });

  ctx.save(); ctx.globalCompositeOperation = "screen";
  for (const em of NECRO_EMBERS) {
    const x = ((em.x + Math.sin(t * 1.8 + em.phase) * 35) % W + W) % W;
    const y = ((em.y - t * em.vy) % H + H) % H;
    ctx.fillStyle = em.col; ctx.beginPath(); ctx.arc(x, y, em.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// BEAT 09 (57.40 -> 66.88s): EPIC FINALE TABLEAU — THE HAAZARETH THREE KNEEL BEFORE DOCTOR DOOM!
// Stepped Carved Obsidian Dais + Glowing Multiverse Yggdrasil Target Map With Locked Reticles!
// ============================================================================
function renderBeat09HaazarethKneelFinale(ctx, u, t, doomMouth) {
  ctx.save();
  const zoom = lerp(0.98, 1.12, smoothstep(u));
  ctx.translate(W * 0.5, H * 0.42); ctx.scale(zoom, zoom); ctx.translate(-W * 0.5, -H * 0.42);

  drawNecromanticCathedralBG(ctx, t, 1.0);

  // Burning 3D Multiverse Yggdrasil World-Tree Target Map Looming Behind Doctor Doom!
  ctx.save(); ctx.globalCompositeOperation = "screen";
  const mHalo = ctx.createRadialGradient(W * 0.5, H * 0.30, 30, W * 0.5, H * 0.30, 740);
  mHalo.addColorStop(0, "rgba(72, 255, 174, 0.36)");
  mHalo.addColorStop(0.5, "rgba(150, 74, 240, 0.16)");
  mHalo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = mHalo; ctx.fillRect(-50, -50, W + 100, H + 100);

  for (let b = 0; b < 14; b++) {
    const side = b < 7 ? -1 : 1, idx = b % 7;
    ctx.strokeStyle = idx % 3 === 0 ? "rgba(72, 255, 174, 0.44)" : (idx % 3 === 1 ? "rgba(255, 224, 128, 0.38)" : "rgba(202, 118, 255, 0.36)");
    ctx.lineWidth = 3.8 - idx * 0.38;
    const endX = W * 0.5 + side * 980, endY = H * (0.06 + idx * 0.12);
    ctx.beginPath();
    ctx.moveTo(W * 0.5, H * 0.48);
    ctx.bezierCurveTo(W * 0.5 + side * (220 + idx * 68), H * (0.30 - idx * 0.045), W * 0.5 + side * (560 + idx * 78), H * (0.14 + idx * 0.09), endX, endY);
    ctx.stroke();
  }
  // Glowing Locked Target Reality Nodes Along the Burning World Tree Branches!
  for (const [nx, ny, col] of [[W * 0.24, H * 0.24, "#ffd966"], [W * 0.76, H * 0.20, "#62ffb8"], [W * 0.16, H * 0.36, "#cc7eff"], [W * 0.84, H * 0.34, "#ffd966"]]) {
    const pulse = 18 + Math.sin(t * 4.5 + nx) * 4;
    drawFeatheredFlare(ctx, nx, ny, 44, "#ffffff", col, 0.85);
    ctx.strokeStyle = col; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(nx, ny, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(nx - pulse - 8, ny); ctx.lineTo(nx + pulse + 8, ny); ctx.moveTo(nx, ny - pulse - 8); ctx.lineTo(nx, ny + pulse + 8); ctx.stroke();
  }
  ctx.restore();

  // Cracked Glowing Cathedral Runic Floor & Floating Rubble
  drawNecromanticFloorSigil(ctx, W * 0.5, H * 0.77, t, 860, 0.96, 0.85);

  // Stepped Carved Obsidian Royal Dais Platform Elevating Doctor Doom!
  for (let st = 0; st < 2; st++) {
    const sw = 380 + st * 90, sy = 760 + st * 26;
    ctx.fillStyle = st === 0 ? "#121b24" : "#0b1218";
    ctx.beginPath(); ctx.roundRect(W * 0.5 - sw * 0.5, sy, sw, 32, 6); ctx.fill();
    ctx.strokeStyle = "rgba(74, 232, 158, 0.35)"; ctx.lineWidth = 2; ctx.stroke();
  }

  // TOWERING ARMORED DOCTOR DOOM COMMANDING THE MULTIVERSAL HUNT AT CENTER-TOP!
  drawFullArmoredDoom(ctx, W * 0.5, H * 0.44, t, {
    scale: 0.98, pose: "command", mouth: doomMouth, eyeIntensity: 1.0, lightTint: "emerald"
  });

  // SYMMETRICAL ROYAL CRESCENT: EMERALD (Left), AMETHYST (Center-Foreground), HELIODOR (Right) — ZERO CAPTION OVERLAP!
  drawHaazarethSorceress(ctx, W * 0.21, H * 0.64, t, "emerald",  { scale: 0.98, riseU: 1.0, kneeling: true });
  drawHaazarethSorceress(ctx, W * 0.79, H * 0.64, t, "heliodor", { scale: 0.98, riseU: 1.0, kneeling: true });
  drawHaazarethSorceress(ctx, W * 0.50, H * 0.66, t, "amethyst", { scale: 0.78, riseU: 1.0, kneeling: true });

  // Crackling Emerald-Gold Arcane Lightning Erupting From Doom's Raised Right Gauntlet Into Target Node!
  ctx.save(); ctx.globalCompositeOperation = "screen";
  drawBolt(ctx, W * 0.5 + 214, H * 0.44 - 116, W * 0.76, H * 0.20, 26, 9, Math.floor(t * 24), "#62ffb8", 3.6, 18);
  for (const em of NECRO_EMBERS) {
    const x = ((em.x + Math.sin(t * 1.6 + em.phase) * 32) % W + W) % W;
    const y = ((em.y - t * em.vy * 0.85) % H + H) % H;
    ctx.fillStyle = em.col; ctx.beginPath(); ctx.arc(x, y, em.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  const fadeOut = smoothstep(invLerp(0.88, 1.0, u));
  if (fadeOut > 0.01) { ctx.fillStyle = `rgba(0,0,0,${fadeOut})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
  ctx.restore();
}

// ============================================================================
// MASTER ACT II FRAME DISPATCHER (0.00 -> 66.88s, 9 Narration-Locked Beats!)
// ============================================================================
export function renderAct2CodeFrame(ctx, t, timeline, envelopes) {
  const events = timeline.events || {
    hammerTimes: [0.35, 1.45, 2.55, 3.65, 4.75, 5.85],
    maskPressTime: 15.55,
    riseEmerald: 48.164,
    riseAmethyst: 49.184,
    riseHeliodor: 50.004
  };
  const doomMouth = sampleEnv(envelopes, "doom", t);

  const beats = [
    { id: "A201", name: "Subterranean Forge · Six Strikes",    start: 0.00,  end: 8.10,  fn: (u) => renderBeat01SixStrikes(ctx, u, t, events.hammerTimes) },
    { id: "A202", name: "White-Hot Mask & Forge Smiths",       start: 8.10,  end: 13.60, fn: (u) => renderBeat02WhiteHotMask(ctx, u, t) },
    { id: "A203", name: "The Masking Ritual · Steam Blast",    start: 13.60, end: 17.30, fn: (u) => renderBeat03MaskPressAndSteam(ctx, u, t, events.maskPressTime) },
    { id: "A203", name: "Doctor Doom · Armor Coronation",      start: 17.30, end: 28.64, fn: (u) => renderBeat04DoomCoronation(ctx, u, t, doomMouth) },
    { id: "A204", name: "Holographic Forensics · Beyond Time", start: 28.64, end: 40.40, fn: (u) => renderBeat05HolographicForensics(ctx, u, t, doomMouth) },
    { id: "A204", name: "Cynthia von Doom's Grimoires",        start: 40.40, end: 45.06, fn: (u) => renderBeat06ForbiddenGrimoires(ctx, u, t, doomMouth) },
    { id: "A205", name: "Carving the Necromantic Sigil",       start: 45.06, end: 48.01, fn: (u) => renderBeat07CarvingSigil(ctx, u, t, doomMouth) },
    { id: "A206", name: "Emerald, Amethyst & Heliodor Rise",   start: 48.01, end: 57.40, fn: (u) => renderBeat08HaazarethRise(ctx, u, t, events) },
    { id: "A206", name: "The Haazareth Kneel Before Doom",     start: 57.40, end: timeline.duration + 0.05, fn: (u) => renderBeat09HaazarethKneelFinale(ctx, u, t, doomMouth) }
  ];

  let active = beats[beats.length - 1];
  for (const b of beats) {
    if (t >= b.start && t < b.end) { active = b; break; }
  }
  const u = clamp((t - active.start) / Math.max(0.001, active.end - active.start), 0, 1);

  ctx.save();
  ctx.clearRect(0, 0, W, H);
  active.fn(u);
  ctx.restore();

  drawCinemaPost(ctx, t, timeline, { vignetteStrength: 0.42 });

  return {
    id: active.id,
    name: active.name,
    displayName: `${active.id} · ${active.name}`
  };
}
