// PROLOGUE: "THE FRACTURED TREE" (Shots P1 - P5)
// Upgraded High-Detail 16:9 2.5D + 3D Theatrical Animated Film Scenes

import {
  W, H, clamp, lerp, invLerp, smoothstep, easeOutCubic, easeInCubic, easeOutExpo,
  hash, rotY, rotX, project3D, drawAnamorphicFlare, drawCosmicStars, drawBolt, drawCinemaPost
} from "./cinema-engine.js";

// Precompute lush 3D Yggdrasil World Tree (organic roots, twisted trunk, wide branching canopy + universe orbs!)
const TREE_STRANDS = (() => {
  const list = [];
  for (let i = 0; i < 52; i++) {
    const angle0 = (i / 52) * Math.PI * 2 + hash(i * 2.1) * 0.2;
    const isGold = i % 4 === 0;
    const isSilverBranch = i === 13;
    const canopySpread = 340 + hash(i * 11.3) * 580;
    const rootSpread = 220 + hash(i * 9.7) * 380;
    const twist = (hash(i * 5.7) - 0.5) * 2.8 + (i % 2 ? 1.3 : -1.3);
    const heightTop = -360 - hash(i * 7.9) * 260;
    const heightBot = 420 + hash(i * 3.3) * 180;
    const pts = [];
    const steps = 30;
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const y = lerp(heightBot, heightTop, f);
      // True tree silhouette: gnarled roots below (f<0.35), organic twisted trunk (0.35..0.62), sprawling canopy above (f>0.62)
      let r;
      if (f < 0.35) {
        const rf = 1 - f / 0.35;
        r = 46 + Math.pow(rf, 1.9) * rootSpread;
      } else if (f < 0.62) {
        r = 42 + Math.sin(((f - 0.35) / 0.27) * Math.PI) * 14;
      } else {
        const cf = (f - 0.62) / 0.38;
        r = 44 + Math.pow(cf, 1.45) * canopySpread;
      }
      const a = angle0 + f * twist + Math.sin(f * Math.PI * 3 + i) * 0.24;
      pts.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r });
    }
    // Canopy sub-fork twig at top
    const tip = pts[pts.length - 1];
    const subAngle = angle0 + twist + (hash(i * 17.3) - 0.5) * 1.1;
    const subTwig = [
      pts[pts.length - 5],
      { x: tip.x + Math.cos(subAngle) * 120, y: tip.y - 45, z: tip.z + Math.sin(subAngle) * 120 }
    ];
    list.push({
      pts,
      subTwig,
      tip,
      isGold,
      isSilverBranch,
      width: isSilverBranch ? 4.5 : 1.3 + hash(i * 19.1) * 2.5,
      hue: isSilverBranch ? "#fff8dc" : isGold ? "#ffdf7e" : (i % 3 === 0 ? "#48ffb0" : "#18c97a"),
      phase: hash(i * 23.7) * Math.PI * 2
    });
  }
  return list;
})();

const FORGE_SPARKS = Array.from({ length: 190 }, (_, i) => ({
  x0: (hash(i * 4.1) - 0.5) * 1700,
  y0: (hash(i * 8.3) - 0.5) * 700,
  vx: (hash(i * 12.7) - 0.5) * 1050,
  vy: -130 - hash(i * 16.9) * 620,
  size: 1.8 + hash(i * 25.3) * 4.0,
  isGreen: i % 4 === 0,
  delay: hash(i * 29.7) * 0.35
}));

// ============================================================================
// SHOT P1: YGGDRASIL COSMIC DIVE (Lush 3D World Tree with Canopy Galaxies)
// ============================================================================
function renderP1(ctx, u, t) {
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.44, 40, W * 0.5, H * 0.5, W * 0.72);
  bg.addColorStop(0, "#0e3b2c");
  bg.addColorStop(0.35, "#051a17");
  bg.addColorStop(0.75, "#030a0e");
  bg.addColorStop(1, "#010305");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const camZ = lerp(-1340, -640, easeOutCubic(u));
  const yaw = lerp(-0.32, 0.46, smoothstep(u));
  const pitch = lerp(0.10, -0.06, smoothstep(u));
  const cam = { x: Math.sin(u * 1.4) * 32, y: lerp(38, -28, u), z: camZ, fov: 940, cx: W * 0.5, cy: H * 0.54 };

  drawCosmicStars(ctx, camZ, t, "#7affc2", 320, 1);

  // Lush volumetric emerald-gold canopy nebula glow
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 7; i++) {
    const nx = W * (0.20 + i * 0.10) + Math.sin(t * 0.4 + i) * 28;
    const ny = H * (0.24 + (i % 3) * 0.11);
    const nr = 240 + (i % 2) * 80;
    const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
    g.addColorStop(0, i % 3 === 0 ? "rgba(255, 220, 115, 0.14)" : "rgba(38, 255, 162, 0.18)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(nx, ny, nr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Central World Heart golden-emerald trunk glow
  const coreP = project3D({ x: 0, y: 15, z: 0 }, cam);
  if (coreP) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const cg = ctx.createRadialGradient(coreP.x, coreP.y, 0, coreP.x, coreP.y, 320 * coreP.scale);
    cg.addColorStop(0, "rgba(245, 255, 240, 0.72)");
    cg.addColorStop(0.24, "rgba(56, 255, 166, 0.42)");
    cg.addColorStop(0.58, "rgba(18, 128, 86, 0.15)");
    cg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(coreP.x, coreP.y, 320 * coreP.scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Depth-sorted 3D strands + glowing canopy universe orbs!
  const projectedStrands = TREE_STRANDS.map((strand) => {
    const pts2D = [];
    let zAvg = 0;
    for (const raw of strand.pts) {
      let p = rotY(raw, yaw + t * 0.12);
      p = rotX(p, pitch);
      const pr = project3D(p, cam);
      if (pr) { pts2D.push(pr); zAvg += pr.z; }
    }
    const sub2D = strand.subTwig.map((raw) => project3D(rotX(rotY(raw, yaw + t * 0.12), pitch), cam)).filter(Boolean);
    return { strand, pts2D, sub2D, zAvg: zAvg / Math.max(1, pts2D.length) };
  }).sort((a, b) => b.zAvg - a.zAvg);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const { strand, pts2D, sub2D, zAvg } of projectedStrands) {
    if (pts2D.length < 3) continue;
    const depthAlpha = clamp(1.38 - zAvg / 1900, 0.2, 0.96);
    const pulse = 0.8 + 0.2 * Math.sin(t * 2.8 + strand.phase);
    ctx.beginPath();
    ctx.moveTo(pts2D[0].x, pts2D[0].y);
    for (let i = 1; i < pts2D.length - 1; i++) {
      const mx = (pts2D[i].x + pts2D[i + 1].x) * 0.5;
      const my = (pts2D[i].y + pts2D[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(pts2D[i].x, pts2D[i].y, mx, my);
    }
    ctx.lineTo(pts2D[pts2D.length - 1].x, pts2D[pts2D.length - 1].y);
    ctx.strokeStyle = strand.hue;
    ctx.lineWidth = strand.width * (pts2D[Math.floor(pts2D.length / 2)].scale || 1) * 1.15;
    ctx.globalAlpha = depthAlpha * pulse;
    ctx.shadowColor = strand.isGold ? "#ffd566" : "#2aff9d";
    ctx.shadowBlur = strand.isSilverBranch ? 22 : 11;
    ctx.stroke();

    // Branching canopy sub-twig
    if (sub2D.length === 2) {
      ctx.beginPath();
      ctx.moveTo(sub2D[0].x, sub2D[0].y);
      ctx.lineTo(sub2D[1].x, sub2D[1].y);
      ctx.lineWidth *= 0.65;
      ctx.stroke();
      // Glowing miniature universe orb nestled at canopy branch tip!
      const tip = sub2D[1];
      const orbR = clamp(8 * tip.scale, 2.5, 13);
      const og = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, orbR * 2.4);
      og.addColorStop(0, "rgba(255, 250, 220, 0.95)");
      og.addColorStop(0.4, strand.isGold ? "rgba(255, 206, 85, 0.55)" : "rgba(56, 255, 168, 0.55)");
      og.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, orbR * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Travelling golden pulse along the timeline strand
    const sparkF = ((t * 0.28 + strand.phase * 0.15) % 1);
    const sp = pts2D[Math.floor(sparkF * (pts2D.length - 1))];
    if (sp) {
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = depthAlpha;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, clamp(3.2 * sp.scale, 1.4, 5.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  if (coreP) {
    drawAnamorphicFlare(ctx, coreP.x, coreP.y - 10, 115 * coreP.scale, "rgba(235,255,244,0.8)", "rgba(50,255,168,0.4)", 0.65);
  }
  const fade = 1 - smoothstep(invLerp(0, 0.20, u));
  if (fade > 0.01) {
    ctx.fillStyle = `rgba(0,0,0,${fade})`;
    ctx.fillRect(0, 0, W, H);
  }
}

// ============================================================================
// SHOT P2: EARTH-616 STOLEN DANCE — GRACEFUL 1940s PARLOR & SHATTERING FRACTURE
// ============================================================================
function renderP2(ctx, u, t) {
  const crackStart = 0.60;
  const crackU = smoothstep(invLerp(crackStart, 0.92, u));
  const shake = crackU > 0.02 && crackU < 0.85 ? (1 - crackU) * 16 : 0;
  const sx = (hash(Math.floor(t * 60) * 3.1) - 0.5) * shake;
  const sy = (hash(Math.floor(t * 60) * 7.7) - 0.5) * shake;

  ctx.save();
  ctx.translate(sx, sy);

  const bg = ctx.createRadialGradient(W * 0.55, H * 0.48, 80, W * 0.5, H * 0.5, W * 0.72);
  bg.addColorStop(0, crackU > 0.15 ? "#26080f" : "#071f18");
  bg.addColorStop(0.55, "#051014");
  bg.addColorStop(1, "#020508");
  ctx.fillStyle = bg;
  ctx.fillRect(-30, -30, W + 60, H + 60);

  drawCosmicStars(ctx, -400 - u * 300, t, "#8affca", 190, 2);

  // Sweeping Earth-616 braided timeline river
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let b = -3; b <= 3; b++) {
    ctx.beginPath();
    for (let x = -60; x <= W + 60; x += 26) {
      const f = x / W;
      const y = H * 0.66 - f * 240 + Math.sin(f * 6.5 + t * 2.1 + b * 0.6) * (24 + Math.abs(b) * 8) + b * 14;
      if (x === -60) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = b === 0 ? "#d9ffec" : (b % 2 === 0 ? "#24f096" : "#ffd66b");
    ctx.lineWidth = b === 0 ? 7 : 2.6;
    ctx.globalAlpha = b === 0 ? 0.92 : 0.45;
    ctx.shadowColor = "#24f096";
    ctx.shadowBlur = 18;
    ctx.stroke();
  }

  const splitX = W * 0.31;
  const splitY = H * 0.59;
  const irisX = lerp(W * 0.58, W * 0.54, smoothstep(u));
  const irisY = H * 0.47;
  const branchReach = easeOutCubic(invLerp(0, 0.38, u));

  ctx.beginPath();
  ctx.moveTo(splitX, splitY);
  ctx.quadraticCurveTo(W * 0.43, H * 0.42, lerp(splitX, irisX, branchReach), lerp(splitY, irisY, branchReach));
  ctx.strokeStyle = crackU > 0.25 ? "#ff5268" : "#fff9e2";
  ctx.lineWidth = 5;
  ctx.shadowColor = crackU > 0.25 ? "#ff2846" : "#ffe6a6";
  ctx.shadowBlur = 24;
  ctx.stroke();
  ctx.restore();

  // Warm 1940s Memory Iris — Sculpted Graceful Slow-Dance Silhouette
  const irisR = lerp(90, 275, easeOutCubic(invLerp(0.05, 0.42, u))) * (1 + u * 0.06);
  const irisAlpha = smoothstep(invLerp(0.04, 0.22, u));

  if (irisAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = irisAlpha;

    const halo = ctx.createRadialGradient(irisX, irisY, irisR * 0.72, irisX, irisY, irisR * 1.52);
    halo.addColorStop(0, crackU > 0.2 ? "rgba(255, 58, 84, 0.48)" : "rgba(255, 206, 118, 0.45)");
    halo.addColorStop(0.55, "rgba(255, 165, 78, 0.14)");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(irisX, irisY, irisR * 1.52, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(irisX, irisY, irisR, 0, Math.PI * 2);
    ctx.clip();

    // Sun-drenched 1940s living room golden backlight
    const roomG = ctx.createRadialGradient(irisX, irisY - 40, 25, irisX, irisY, irisR * 1.15);
    roomG.addColorStop(0, "#fff8dc");
    roomG.addColorStop(0.42, "#f3b05a");
    roomG.addColorStop(0.82, "#783f1f");
    roomG.addColorStop(1, "#26120c");
    ctx.fillStyle = roomG;
    ctx.fillRect(irisX - irisR, irisY - irisR, irisR * 2, irisR * 2);

    // Tall French windowpanes + draped curtains + volumetric afternoon sunbeams
    ctx.fillStyle = "rgba(64, 28, 14, 0.45)";
    ctx.beginPath(); // Left sheer drape
    ctx.moveTo(irisX - irisR, irisY - irisR);
    ctx.lineTo(irisX - 105, irisY - irisR);
    ctx.quadraticCurveTo(irisX - 135, irisY, irisX - 175, irisY + irisR);
    ctx.lineTo(irisX - irisR, irisY + irisR);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath(); // Right sheer drape
    ctx.moveTo(irisX + irisR, irisY - irisR);
    ctx.lineTo(irisX + 105, irisY - irisR);
    ctx.quadraticCurveTo(irisX + 135, irisY, irisX + 175, irisY + irisR);
    ctx.lineTo(irisX + irisR, irisY + irisR);
    ctx.closePath();
    ctx.fill();

    // Diagonal sunbeams
    ctx.fillStyle = "rgba(255, 250, 224, 0.24)";
    for (let s = -2; s <= 2; s++) {
      ctx.beginPath();
      ctx.moveTo(irisX + s * 58 - 18, irisY - irisR);
      ctx.lineTo(irisX + s * 58 + 20, irisY - irisR);
      ctx.lineTo(irisX + s * 58 - 125, irisY + irisR);
      ctx.lineTo(irisX + s * 58 - 165, irisY + irisR);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(96, 48, 24, 0.36)";
    ctx.lineWidth = 5;
    ctx.strokeRect(irisX - 115, irisY - 190, 230, 270);
    ctx.beginPath();
    ctx.moveTo(irisX, irisY - 190); ctx.lineTo(irisX, irisY + 80);
    ctx.moveTo(irisX - 115, irisY - 55); ctx.lineTo(irisX + 115, irisY - 55);
    ctx.stroke();

    // Sculpted, anatomically graceful Steve & Peggy slow-dancing silhouette (leaning forehead-to-forehead!)
    const sway = Math.sin(t * 1.4) * 5;
    const cx = irisX + sway;
    const cy = irisY + 34;
    ctx.save();
    ctx.fillStyle = "#22100a";
    ctx.shadowColor = "rgba(255, 226, 158, 0.72)";
    ctx.shadowBlur = 14;

    // STEVE ROGERS (left): Sculpted profile head leaning gently toward Peggy, broad tailored suit shoulders, hand on Peggy's waist
    ctx.beginPath();
    ctx.ellipse(cx - 26, cy - 118, 21, 24, 0.16, 0, Math.PI * 2); // head
    ctx.fill();
    // Hair quiff + neck
    ctx.beginPath();
    ctx.moveTo(cx - 46, cy - 125);
    ctx.quadraticCurveTo(cx - 32, cy - 148, cx - 10, cy - 135);
    ctx.lineTo(cx - 18, cy - 92);
    ctx.lineTo(cx - 38, cy - 92);
    ctx.closePath();
    ctx.fill();
    // Tailored broad shoulders, tapered waist, trouser legs
    ctx.beginPath();
    ctx.moveTo(cx - 72, cy - 68);
    ctx.quadraticCurveTo(cx - 48, cy - 92, cx - 12, cy - 86);
    ctx.quadraticCurveTo(cx + 10, cy - 72, cx + 18, cy - 35); // shoulder & back arm hugging Peggy
    ctx.lineTo(cx + 14, cy + 48);
    ctx.lineTo(cx + 4, cy + 210);
    ctx.lineTo(cx - 56, cy + 210);
    ctx.quadraticCurveTo(cx - 62, cy + 40, cx - 72, cy - 68);
    ctx.closePath();
    ctx.fill();
    // Extended graceful left arm holding Peggy's hand aloft
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#22100a";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 64, cy - 60);
    ctx.lineTo(cx - 106, cy - 42);
    ctx.lineTo(cx - 96, cy - 98);
    ctx.stroke();

    // PEGGY CARTER (right): Sculpted head tilted in embrace, 1940s curly waves, cinched waist & sweeping pleated A-line dress
    ctx.beginPath();
    ctx.ellipse(cx + 22, cy - 100, 18, 21, -0.18, 0, Math.PI * 2); // head
    ctx.fill();
    // Iconic 1940s curled hair wave behind neck
    ctx.beginPath();
    ctx.moveTo(cx + 26, cy - 118);
    ctx.bezierCurveTo(cx + 54, cy - 116, cx + 56, cy - 82, cx + 38, cy - 74);
    ctx.bezierCurveTo(cx + 22, cy - 74, cx + 22, cy - 92, cx + 26, cy - 118);
    ctx.closePath();
    ctx.fill();
    // Elegant curved torso + cinched waist + billowing 1940s pleated skirt
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy - 78);
    ctx.quadraticCurveTo(cx + 28, cy - 80, cx + 44, cy - 56);
    ctx.bezierCurveTo(cx + 46, cy - 22, cx + 28, cy - 6, cx + 30, cy + 12);
    ctx.bezierCurveTo(cx + 76, cy + 62, cx + 108, cy + 130, cx + 114, cy + 210);
    ctx.lineTo(cx - 24, cy + 210);
    ctx.quadraticCurveTo(cx - 14, cy + 90, cx - 4, cy + 10);
    ctx.quadraticCurveTo(cx - 10, cy - 36, cx + 2, cy - 78);
    ctx.closePath();
    ctx.fill();
    // Peggy's delicate arm draped around Steve's shoulder & other hand meeting his aloft
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx + 8, cy - 66);
    ctx.quadraticCurveTo(cx - 46, cy - 84, cx - 96, cy - 98);
    ctx.stroke();

    // Rim-light golden highlight kissing their foreheads & shoulders
    ctx.strokeStyle = "rgba(255, 240, 185, 0.72)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx - 26, cy - 118, 21, -1.8, -0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 22, cy - 100, 18, -2.6, -1.0);
    ctx.stroke();
    ctx.restore();

    // Floating warm dust motes
    ctx.fillStyle = "rgba(255, 245, 205, 0.78)";
    for (let m = 0; m < 28; m++) {
      const mx = irisX + (hash(m * 9.1) - 0.5) * irisR * 1.8;
      const my = irisY + (hash(m * 15.7) - 0.5) * irisR * 1.8 - ((t * 14 + m * 17) % 60);
      ctx.beginPath();
      ctx.arc(mx, my, 1.4 + hash(m * 3.3) * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crimson Temporal Fracture Shattering the Memory Iris!
    if (crackU > 0.01) {
      ctx.fillStyle = `rgba(185, 10, 32, ${crackU * 0.30})`;
      ctx.fillRect(irisX - irisR, irisY - irisR, irisR * 2, irisR * 2);
      for (let r = 0; r < 11; r++) {
        const ang = (r / 11) * Math.PI * 2 + 0.18;
        const len = irisR * 1.2 * easeOutExpo(crackU);
        drawBolt(ctx, irisX, irisY, irisX + Math.cos(ang) * len, irisY + Math.sin(ang) * len, 30, 8, r * 31 + 7, "#ff3052", 3.6, 22);
      }
    }
    ctx.restore();

    // Flying 3D Crimson/Gold Glass Shards bursting outward on fracture!
    if (crackU > 0.08) {
      ctx.save();
      for (let sh = 0; sh < 18; sh++) {
        const ang = (sh / 18) * Math.PI * 2 + hash(sh * 5.1) * 0.4;
        const dist = irisR * (0.95 + crackU * (0.45 + hash(sh * 9.3) * 0.55));
        const px = irisX + Math.cos(ang) * dist;
        const py = irisY + Math.sin(ang) * dist;
        const sz = 8 + hash(sh * 3.7) * 14;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang + crackU * 2.2);
        ctx.fillStyle = sh % 2 ? "rgba(255, 86, 108, 0.72)" : "rgba(255, 226, 160, 0.75)";
        ctx.beginPath();
        ctx.moveTo(-sz, -sz * 0.4);
        ctx.lineTo(sz, 0);
        ctx.lineTo(-sz * 0.3, sz * 0.65);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.strokeStyle = crackU > 0.2 ? "#ff4666" : "#ffe6a8";
    ctx.lineWidth = 3.5;
    ctx.shadowColor = crackU > 0.2 ? "#ff1d44" : "#ffc960";
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(irisX, irisY, irisR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha = smoothstep(invLerp(0.08, 0.28, u)) * 0.85;
  ctx.font = '700 15px "Inter", monospace';
  ctx.fillStyle = crackU > 0.2 ? "#ff7088" : "#90f5c4";
  ctx.fillText("EARTH-616 · TEMPORAL DEVIATION", splitX - 110, splitY + 58);
  ctx.restore();

  if (crackU > 0.05) {
    drawAnamorphicFlare(ctx, irisX, irisY, 165 * crackU, "rgba(255,210,220,0.9)", "rgba(255,40,76,0.55)", crackU * 0.85);
  }
  ctx.restore();
}

// ============================================================================
// SHOT P3: HEROIC PAINTERLY LOKI (GOD OF STORIES) ON THE THRONE OF ETERNITY
// ============================================================================
function renderP3(ctx, u, t) {
  const zoom = lerp(1.0, 1.09, smoothstep(u));
  const alarmPhase = 1 - smoothstep(invLerp(0.28, 0.56, u));
  const weavePhase = smoothstep(invLerp(0.36, 0.88, u));

  ctx.save();
  ctx.translate(W * 0.46, H * 0.52);
  ctx.scale(zoom, zoom);
  ctx.translate(-W * 0.46, -H * 0.52);

  // Rich End-of-Time emerald cathedral nebula
  const bg = ctx.createRadialGradient(W * 0.44, H * 0.44, 60, W * 0.48, H * 0.5, W * 0.74);
  bg.addColorStop(0, weavePhase > 0.4 ? "#1d422a" : "#0c3525");
  bg.addColorStop(0.45, "#051714");
  bg.addColorStop(1, "#020507");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  drawCosmicStars(ctx, -200 - u * 180, t, "#78ffbd", 230, 3);

  const tx = W * 0.45; // Rule-of-thirds hero framing (Loki center-left, Anomaly Bubble upper-right!)
  const ty = H * 0.56;
  const breathe = Math.sin(t * 2.0) * 3;
  const lx = tx;
  const ly = ty - 18 + breathe;

  // 1. Organic, undulating braided timeline rivers flowing behind & through Loki's throne!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 28; i++) {
    const side = i < 14 ? -1 : 1;
    const idx = i % 14;
    const spreadY = (idx - 6.5) * 58;
    const w1 = Math.sin(t * 1.7 + i * 0.8) * 55;
    const w2 = Math.cos(t * 1.3 + i * 0.5) * 70;
    ctx.beginPath();
    ctx.moveTo(lx + side * 95, ly + 42 + (idx - 6.5) * 6);
    ctx.bezierCurveTo(
      lx + side * 340, ly + 30 + spreadY * 0.4 + w1,
      lx + side * 660, ly - 15 + spreadY * 1.05 + w2,
      lx + side * 1240, ly - 40 + spreadY * 1.55 - w1
    );
    const isGold = i === 21 || (weavePhase > 0.25 && i % 5 === 0);
    ctx.strokeStyle = isGold ? "#ffe180" : (i % 3 === 0 ? "#42ffa6" : "#14b36a");
    ctx.lineWidth = isGold ? 4.2 : 1.8 + (i % 3) * 0.9;
    ctx.globalAlpha = 0.35 + 0.28 * Math.sin(t * 2.3 + i);
    ctx.shadowColor = isGold ? "#ffd24d" : "#20f08d";
    ctx.shadowBlur = 14;
    ctx.stroke();
  }
  ctx.restore();

  // 2. Sculpted Obsidian & Gold Citadel Throne (layered rock spires & gilded seat)
  ctx.save();
  const throneG = ctx.createLinearGradient(tx - 200, ty - 290, tx + 200, ty + 320);
  throneG.addColorStop(0, "#24362e");
  throneG.addColorStop(0.45, "#0f1916");
  throneG.addColorStop(1, "#040807");
  ctx.fillStyle = throneG;
  ctx.beginPath();
  ctx.moveTo(tx - 175, ty + 360);
  ctx.lineTo(tx - 195, ty - 110);
  ctx.lineTo(tx - 140, ty - 260);
  ctx.lineTo(tx - 72, ty - 210);
  ctx.lineTo(tx, ty - 310);
  ctx.lineTo(tx + 72, ty - 210);
  ctx.lineTo(tx + 140, ty - 260);
  ctx.lineTo(tx + 195, ty - 110);
  ctx.lineTo(tx + 175, ty + 360);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(222, 184, 96, 0.42)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Cracked golden kintsugi veins inside obsidian throne
  ctx.strokeStyle = "rgba(255, 214, 102, 0.34)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(tx - 110, ty - 215); ctx.lineTo(tx - 75, ty - 140); ctx.lineTo(tx - 115, ty - 60);
  ctx.moveTo(tx + 108, ty - 215); ctx.lineTo(tx + 78, ty - 135); ctx.lineTo(tx + 112, ty - 55);
  ctx.stroke();
  ctx.restore();

  // 3. HEROIC PAINTERLY LOKI — Sculpted Face, Flowing Wavy Hair, Layered Royal Emerald Cloak & Gilded Mantle!
  const leftHandX = lx - 165, leftHandY = ly + 52;
  const rightHandX = lerp(lx + 165, lx + 235, weavePhase);
  const rightHandY = lerp(ly + 52, ly - 68, weavePhase);

  ctx.save();
  // Backlight halo behind Loki's crown & shoulders
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const rim = ctx.createRadialGradient(lx, ly - 100, 15, lx, ly - 80, 310);
  rim.addColorStop(0, weavePhase > 0.35 ? "rgba(255, 232, 145, 0.58)" : "rgba(86, 255, 175, 0.52)");
  rim.addColorStop(0.45, "rgba(20, 180, 105, 0.22)");
  rim.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(lx, ly - 80, 310, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Billowing layered emerald royal cloak with dramatic cloth folds
  const wave = Math.sin(t * 2.2) * 12;
  const cloakG = ctx.createLinearGradient(lx - 180, ly - 70, lx + 180, ly + 360);
  cloakG.addColorStop(0, "#14593c");
  cloakG.addColorStop(0.45, "#0a3323");
  cloakG.addColorStop(1, "#03100b");
  ctx.fillStyle = cloakG;
  ctx.beginPath();
  ctx.moveTo(lx - 118, ly - 62);
  ctx.bezierCurveTo(lx - 210, ly + 40, lx - 260, ly + 190, lx - 285 + wave, ly + 380);
  ctx.lineTo(lx + 285 - wave, ly + 380);
  ctx.bezierCurveTo(lx + 260, ly + 190, lx + 210, ly + 40, lx + 118, ly - 62);
  ctx.closePath();
  ctx.fill();
  // Shaded fabric drapery pleats
  ctx.fillStyle = "rgba(3, 16, 11, 0.45)";
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(lx + s * 98, ly - 48);
    ctx.quadraticCurveTo(lx + s * 165, ly + 130, lx + s * 195, ly + 370);
    ctx.lineTo(lx + s * 120, ly + 370);
    ctx.quadraticCurveTo(lx + s * 115, ly + 120, lx + s * 75, ly - 40);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(232, 194, 98, 0.62)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Structured Asgardian tunic, high collar, V-lapels & gilded sash
  const tunicG = ctx.createLinearGradient(lx - 90, ly - 60, lx + 90, ly + 220);
  tunicG.addColorStop(0, "#153d2d");
  tunicG.addColorStop(0.5, "#0b241a");
  tunicG.addColorStop(1, "#05120d");
  ctx.fillStyle = tunicG;
  ctx.beginPath();
  ctx.moveTo(lx - 102, ly - 58);
  ctx.lineTo(lx - 42, ly - 74);
  ctx.lineTo(lx, ly - 24);
  ctx.lineTo(lx + 42, ly - 74);
  ctx.lineTo(lx + 102, ly - 58);
  ctx.lineTo(lx + 84, ly + 240);
  ctx.lineTo(lx - 84, ly + 240);
  ctx.closePath();
  ctx.fill();

  // Gold embroidered Asgardian chest lines & shoulder pauldrons
  ctx.strokeStyle = "#d9b052";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(lx - 42, ly - 74); ctx.lineTo(lx, ly - 10); ctx.lineTo(lx + 42, ly - 74);
  ctx.moveTo(lx, ly - 10); ctx.lineTo(lx, ly + 170);
  ctx.moveTo(lx - 78, ly + 130); ctx.lineTo(lx + 78, ly + 130); // ornate belt
  ctx.stroke();

  // Sculpted shoulder clasps with emerald gems
  for (const s of [-1, 1]) {
    ctx.fillStyle = "#e8c060";
    ctx.beginPath();
    ctx.ellipse(lx + s * 86, ly - 52, 22, 13, s * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3affaa";
    ctx.beginPath();
    ctx.arc(lx + s * 86, ly - 52, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flowing dark wavy Loki hair framing jaw & neck
  ctx.fillStyle = "#080d0c";
  ctx.beginPath();
  ctx.moveTo(lx - 48, ly - 150);
  ctx.bezierCurveTo(lx - 66, ly - 115, lx - 64, ly - 65, lx - 48, ly - 48);
  ctx.lineTo(lx + 48, ly - 48);
  ctx.bezierCurveTo(lx + 64, ly - 65, lx + 66, ly - 115, lx + 48, ly - 150);
  ctx.quadraticCurveTo(lx, ly - 178, lx - 48, ly - 150);
  ctx.closePath();
  ctx.fill();

  // Neck + Sculpted Regal Face (jawline, cheekbones, half-lit dramatic chiaroscuro!)
  ctx.fillStyle = "#2d4239";
  ctx.fillRect(lx - 15, ly - 88, 30, 32);

  const faceG = ctx.createLinearGradient(lx - 34, ly - 145, lx + 38, ly - 82);
  faceG.addColorStop(0, "#1c2d26");
  faceG.addColorStop(0.45, "#4d6b5c");
  faceG.addColorStop(0.82, "#a9cab4");
  faceG.addColorStop(1, "#e2f5e6");
  ctx.fillStyle = faceG;
  ctx.beginPath();
  ctx.moveTo(lx - 31, ly - 140);
  ctx.quadraticCurveTo(lx, ly - 158, lx + 31, ly - 140);
  ctx.lineTo(lx + 33, ly - 104);
  ctx.quadraticCurveTo(lx + 22, ly - 80, lx, ly - 74); // sharp heroic chin
  ctx.quadraticCurveTo(lx - 22, ly - 80, lx - 33, ly - 104);
  ctx.closePath();
  ctx.fill();

  // Sculpted nose shadow, brow furrow & solemn mouth
  ctx.strokeStyle = "rgba(12, 24, 18, 0.75)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(lx - 24, ly - 122); ctx.lineTo(lx - 5, ly - 118); // left brow
  ctx.moveTo(lx + 24, ly - 122); ctx.lineTo(lx + 5, ly - 118); // right brow
  ctx.moveTo(lx, ly - 118); ctx.lineTo(lx - 3, ly - 98); ctx.lineTo(lx + 3, ly - 96); // nose bridge
  ctx.moveTo(lx - 11, ly - 86); ctx.quadraticCurveTo(lx, ly - 89, lx + 11, ly - 86); // stern tragic lips
  ctx.stroke();

  // Intense backlit eyes (soft glow, human expression!)
  ctx.save();
  ctx.fillStyle = weavePhase > 0.35 ? "#fff4b8" : "#8cffc8";
  ctx.shadowColor = weavePhase > 0.35 ? "#ffd454" : "#25f593";
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.ellipse(lx - 13, ly - 112, 5.5, 2.3, 0.08, 0, Math.PI * 2);
  ctx.ellipse(lx + 13, ly - 112, 5.5, 2.3, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Detailed Faceted Twin Golden-Horned Crown!
  ctx.save();
  const hornG = ctx.createLinearGradient(lx - 30, ly - 135, lx + 40, ly - 285);
  hornG.addColorStop(0, "#9e701e");
  hornG.addColorStop(0.42, "#ffd970");
  hornG.addColorStop(0.75, "#fff4c2");
  hornG.addColorStop(1, "#d19b32");
  ctx.fillStyle = hornG;
  ctx.shadowColor = "rgba(255, 214, 92, 0.55)";
  ctx.shadowBlur = 16;
  // Crown forehead V-crest
  ctx.beginPath();
  ctx.moveTo(lx - 34, ly - 132);
  ctx.lineTo(lx, ly - 120);
  ctx.lineTo(lx + 34, ly - 132);
  ctx.lineTo(lx + 32, ly - 144);
  ctx.lineTo(lx, ly - 133);
  ctx.lineTo(lx - 32, ly - 144);
  ctx.closePath();
  ctx.fill();
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(lx + s * 18, ly - 138);
    ctx.bezierCurveTo(lx + s * 46, ly - 178, lx + s * 98, ly - 224, lx + s * 74, ly - 294);
    ctx.bezierCurveTo(lx + s * 66, ly - 238, lx + s * 28, ly - 188, lx + s * 5, ly - 141);
    ctx.closePath();
    ctx.fill();
    // Dark inner bevel ridge on horn for 3D depth
    ctx.strokeStyle = "rgba(92, 60, 12, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx + s * 12, ly - 142);
    ctx.quadraticCurveTo(lx + s * 54, ly - 208, lx + s * 72, ly - 284);
    ctx.stroke();
  }
  ctx.restore();

  // Sleeved Arms + Extended Glowing Hands actively gripping the cosmic strands!
  ctx.strokeStyle = "#0e3827";
  ctx.lineWidth = 30;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(lx - 86, ly - 38);
  ctx.quadraticCurveTo(lx - 138, ly + 20, leftHandX, leftHandY);
  ctx.moveTo(lx + 86, ly - 38);
  ctx.quadraticCurveTo(lx + 150, ly + 6, rightHandX, rightHandY);
  ctx.stroke();
  // Gold cuffs
  ctx.strokeStyle = "#e6be60";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(leftHandX, leftHandY, 15, 0, Math.PI * 2);
  ctx.arc(rightHandX, rightHandY, 15, 0, Math.PI * 2);
  ctx.stroke();

  drawAnamorphicFlare(ctx, leftHandX, leftHandY, 48, "rgba(220,255,235,0.88)", "rgba(42,255,152,0.45)", 0.65);
  drawAnamorphicFlare(
    ctx,
    rightHandX, rightHandY,
    lerp(52, 118, weavePhase),
    "rgba(255,250,220,0.95)",
    weavePhase > 0.25 ? "rgba(255,204,70,0.68)" : "rgba(42,255,152,0.45)",
    0.88
  );
  ctx.restore();

  // 4. Foreground Holographic Anomaly Sphere (Steve, Peggy & Baby James) + Red TVA Pruning HUD
  const bubX = lerp(W * 0.77, W * 0.80, weavePhase);
  const bubY = lerp(H * 0.34, H * 0.29, weavePhase);
  const bubR = 88;

  ctx.save();
  const bgB = ctx.createRadialGradient(bubX, bubY, 10, bubX, bubY, bubR * 1.45);
  bgB.addColorStop(0, weavePhase > 0.35 ? "rgba(255, 242, 188, 0.92)" : "rgba(255, 182, 132, 0.75)");
  bgB.addColorStop(0.55, weavePhase > 0.35 ? "rgba(255, 198, 72, 0.35)" : "rgba(255, 55, 78, 0.32)");
  bgB.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = bgB;
  ctx.beginPath();
  ctx.arc(bubX, bubY, bubR * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Warm backlit silhouette of Steve, Peggy & baby James cradled between them
  ctx.save();
  ctx.beginPath();
  ctx.arc(bubX, bubY, bubR * 0.78, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#2b150b";
  // Steve left
  ctx.beginPath(); ctx.arc(bubX - 24, bubY - 14, 12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(bubX - 26, bubY + 26, 18, 28, 0, 0, Math.PI * 2); ctx.fill();
  // Peggy right
  ctx.beginPath(); ctx.arc(bubX + 24, bubY - 10, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(bubX + 24, bubY + 26, 16, 26, 0, 0, Math.PI * 2); ctx.fill();
  // Baby James cradled in center
  ctx.beginPath(); ctx.arc(bubX, bubY + 4, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(bubX, bubY + 20, 13, 10, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  if (alarmPhase > 0.02) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 16);
    ctx.globalAlpha = alarmPhase * (0.68 + 0.32 * pulse);
    ctx.strokeStyle = "#ff2e4c";
    ctx.lineWidth = 3.2;
    ctx.shadowColor = "#ff1838";
    ctx.shadowBlur = 18;
    ctx.save();
    ctx.translate(bubX, bubY);
    ctx.rotate(t * 1.15);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(0, 0, bubR + 14, a - 0.38, a + 0.38);
      ctx.stroke();
    }
    ctx.restore();
    ctx.font = '700 15px "Inter", monospace';
    ctx.fillStyle = "#ff687c";
    ctx.textAlign = "center";
    ctx.fillText("TVA PRUNE LOCK · ANOMALY", bubX, bubY - bubR - 22);
  }

  if (weavePhase > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = weavePhase;
    ctx.beginPath();
    ctx.moveTo(rightHandX, rightHandY);
    ctx.bezierCurveTo(lerp(rightHandX, bubX, 0.35), rightHandY - 55, lerp(rightHandX, bubX, 0.7), bubY + 65, bubX, bubY);
    ctx.strokeStyle = "#ffec9f";
    ctx.lineWidth = 6 * weavePhase;
    ctx.shadowColor = "#ffc436";
    ctx.shadowBlur = 28;
    ctx.stroke();

    const launch = smoothstep(invLerp(0.66, 0.98, u));
    if (launch > 0.01) {
      drawBolt(ctx, bubX, bubY, lerp(bubX, W + 120, launch), lerp(bubY, H * 0.22, launch), 24, 10, Math.floor(t * 24), "#ffe382", 8, 32);
      ctx.font = '700 15px "Inter", monospace';
      ctx.fillStyle = "#ffe58c";
      ctx.textAlign = "center";
      ctx.fillText("REROUTED → EARTH-828", bubX, bubY + bubR + 30);
    }
    ctx.restore();
  }
  ctx.restore();

  ctx.restore();
}

// ============================================================================
// SHOT P4: HYPERSPACE RUSH -> VIOLENT COSMIC SKY WOUND OVER CASTLE DOOM, LATVERIA
// ============================================================================
function renderP4(ctx, u, t) {
  if (u < 0.19) {
    const tu = u / 0.19;
    ctx.fillStyle = "#04080a";
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 30; i++) {
      const f = ((i / 30) + tu * 2.5) % 1;
      const r = Math.pow(f, 2.2) * W * 0.80 + 14;
      ctx.strokeStyle = i % 3 === 0 ? "#ffe178" : "#2dff9b";
      ctx.lineWidth = 2 + f * 9;
      ctx.globalAlpha = Math.sin(f * Math.PI) * 0.85;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.5, r * 1.15, r * 0.72, tu * 1.9 + i * 0.14, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let s = 0; s < 70; s++) {
      const ang = (s / 70) * Math.PI * 2 + tu * 0.6;
      const r1 = 55 + hash(s * 7.1) * 260;
      const r2 = r1 + 340 + hash(s * 13.7) * 560;
      ctx.strokeStyle = s % 2 ? "#fff0b2" : "#5effb4";
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + Math.cos(ang) * r1, H * 0.5 + Math.sin(ang) * r1 * 0.7);
      ctx.lineTo(W * 0.5 + Math.cos(ang) * r2, H * 0.5 + Math.sin(ang) * r2 * 0.7);
      ctx.stroke();
    }
    ctx.restore();
    const flash = smoothstep(invLerp(0.75, 1.0, tu));
    ctx.fillStyle = `rgba(255, 248, 214, ${flash})`;
    ctx.fillRect(0, 0, W, H);
    return;
  }

  const pu = invLerp(0.19, 1.0, u);
  const impactShake = pu > 0.70 ? (pu - 0.70) * 44 : 0;
  const sx = (hash(Math.floor(t * 60) * 5.3) - 0.5) * impactShake;
  const sy = (hash(Math.floor(t * 60) * 9.1) - 0.5) * impactShake;

  ctx.save();
  ctx.translate(sx, sy);

  // Dramatic alpine night sky illuminated from above by the cosmic golden-emerald tear
  const skyG = ctx.createLinearGradient(0, 0, 0, H);
  skyG.addColorStop(0, "#101e2b");
  skyG.addColorStop(0.42, "#0a1622");
  skyG.addColorStop(0.75, "#0d2228");
  skyG.addColorStop(1, "#040a0f");
  ctx.fillStyle = skyG;
  ctx.fillRect(-30, -30, W + 60, H + 60);

  drawCosmicStars(ctx, -100, t * 0.5, "#b5e6ff", 145, 4);

  // Churning golden-rimmed storm clouds parted around the sky wound!
  const riftX = W * 0.52;
  const riftY = H * 0.23;
  const riftOpen = easeOutExpo(invLerp(0.0, 0.34, pu));
  ctx.save();
  for (let c = 0; c < 12; c++) {
    const cx = (c / 11) * W + Math.sin(t * 0.4 + c) * 35;
    const cy = H * (0.20 + (c % 3) * 0.08);
    const cr = 180 + (c % 4) * 65;
    const dist = Math.abs(cx - riftX);
    const cg = ctx.createRadialGradient(cx, cy, 10, cx, cy, cr);
    cg.addColorStop(0, dist < 380 ? "rgba(255, 205, 110, 0.26)" : "rgba(18, 36, 52, 0.55)");
    cg.addColorStop(1, "rgba(6, 14, 22, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, cr * 1.6, cr * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Multi-plane Carpathian Alps with moonlit snow-ridge highlights!
  const camPush = pu * 38;
  // Far jagged peaks
  ctx.fillStyle = "#0b1824";
  ctx.beginPath();
  ctx.moveTo(-40, H);
  const farPeaks = [[0, 650], [160, 470], [310, 560], [500, 410], [690, 535], [880, 440], [1080, 540], [1290, 395], [1480, 520], [1680, 425], [1860, 565], [1960, 610]];
  for (const [px, py] of farPeaks) ctx.lineTo(px, py + camPush * 0.25);
  ctx.lineTo(W + 40, H);
  ctx.closePath();
  ctx.fill();
  // Illuminated snow ridge edges along far peaks
  ctx.strokeStyle = "rgba(180, 225, 250, 0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  farPeaks.forEach(([px, py], idx) => idx === 0 ? ctx.moveTo(px, py + camPush * 0.25) : ctx.lineTo(px, py + camPush * 0.25));
  ctx.stroke();

  // Mid craggy snowy mountain range
  const midG = ctx.createLinearGradient(0, 470, 0, H);
  midG.addColorStop(0, "#1d3849");
  midG.addColorStop(0.5, "#0c1c28");
  midG.addColorStop(1, "#050d14");
  ctx.fillStyle = midG;
  ctx.beginPath();
  ctx.moveTo(-40, H);
  const midPeaks = [[0, 720], [140, 595], [320, 675], [520, 530], [720, 645], [960, 615], [1180, 640], [1390, 515], [1600, 655], [1790, 555], [1960, 680]];
  for (const [px, py] of midPeaks) ctx.lineTo(px, py + camPush * 0.45);
  ctx.lineTo(W + 40, H);
  ctx.closePath();
  ctx.fill();

  // MAJESTIC GOTHIC CASTLE DOOM ON CENTRAL CRAG + VICTOR'S CYAN QUANTUM OBSERVATORY DOME!
  const castleX = W * 0.5;
  const castleBaseY = H * 0.78 + camPush * 0.65;

  // Craggy cliff rockface
  ctx.fillStyle = "#060e14";
  ctx.beginPath();
  ctx.moveTo(castleX - 490, H + 40);
  ctx.lineTo(castleX - 240, castleBaseY + 35);
  ctx.lineTo(castleX - 155, castleBaseY - 12);
  ctx.lineTo(castleX + 155, castleBaseY - 12);
  ctx.lineTo(castleX + 245, castleBaseY + 35);
  ctx.lineTo(castleX + 490, H + 40);
  ctx.closePath();
  ctx.fill();

  // Distant warm village lights twinkling along mountain valley
  ctx.fillStyle = "rgba(255, 210, 130, 0.8)";
  for (let v = 0; v < 34; v++) {
    const vx = castleX - 360 + hash(v * 11.1) * 720;
    const vy = castleBaseY + 62 + hash(v * 17.3) * 105;
    ctx.fillRect(vx, vy, 3.2, 2.2);
  }

  // Detailed Castle Doom Gothic battlements, flanking spires & glowing cathedral windows
  ctx.fillStyle = "#0d1c26";
  ctx.fillRect(castleX - 135, castleBaseY - 68, 270, 72); // main curtain wall
  const spires = [
    [-142, -135, 32, 135, 48],
    [-92, -172, 36, 172, 62],
    [56, -172, 36, 172, 62],
    [110, -135, 32, 135, 48]
  ];
  for (const [dx, dy, tw, th, sh] of spires) {
    ctx.fillStyle = "#0e202c";
    ctx.fillRect(castleX + dx, castleBaseY + dy, tw, th);
    ctx.beginPath();
    ctx.moveTo(castleX + dx - 4, castleBaseY + dy);
    ctx.lineTo(castleX + dx + tw * 0.5, castleBaseY + dy - sh);
    ctx.lineTo(castleX + dx + tw + 4, castleBaseY + dy);
    ctx.closePath();
    ctx.fill();
    // Warm amber Gothic lancet window slits
    ctx.fillStyle = "rgba(255, 206, 118, 0.78)";
    ctx.fillRect(castleX + dx + tw * 0.4, castleBaseY + dy + 24, 5, 18);
    ctx.fillRect(castleX + dx + tw * 0.4, castleBaseY + dy + 56, 5, 18);
  }

  // Victor's Ribbed Glass Quantum Observatory Dome (peaceful cyan -> violent emerald overload at impact!)
  const domeX = castleX;
  const domeY = castleBaseY - 76;
  const domeHit = smoothstep(invLerp(0.82, 0.99, pu));
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const domeGlow = ctx.createRadialGradient(domeX, domeY, 8, domeX, domeY, lerp(130, 440, domeHit));
  domeGlow.addColorStop(0, domeHit > 0.2 ? "rgba(235, 255, 240, 1)" : "rgba(170, 248, 255, 0.95)");
  domeGlow.addColorStop(0.35, domeHit > 0.2 ? "rgba(65, 255, 165, 0.8)" : "rgba(48, 198, 255, 0.52)");
  domeGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = domeGlow;
  ctx.beginPath();
  ctx.arc(domeX, domeY, lerp(130, 440, domeHit), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = domeHit > 0.2 ? "#b6ffda" : "#7ce8ff";
  ctx.beginPath();
  ctx.arc(domeX, domeY + 12, 48, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  // Dark steel observatory ribs over glowing dome
  ctx.strokeStyle = "rgba(8, 26, 36, 0.72)";
  ctx.lineWidth = 2.5;
  for (const rx of [-24, 0, 24]) {
    ctx.beginPath();
    ctx.ellipse(domeX, domeY + 12, Math.abs(rx) + 0.1, 48, 0, Math.PI, 0);
    ctx.stroke();
  }

  // VIOLENT JAGGED DIAGONAL COSMIC SKY WOUND + LIGHTNING ARCS + EXPANDING VOLUMETRIC BLAST WAVE!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const rg = ctx.createRadialGradient(riftX, riftY, 15, riftX, riftY, 580 * riftOpen);
  rg.addColorStop(0, "rgba(255, 250, 222, 0.98)");
  rg.addColorStop(0.24, "rgba(255, 198, 72, 0.62)");
  rg.addColorStop(0.55, "rgba(38, 245, 148, 0.24)");
  rg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(riftX, riftY, 580 * riftOpen, 0, Math.PI * 2);
  ctx.fill();

  // Diagonal dimensional sky tear (not a flat horizontal UFO line!)
  const rx1 = riftX - 310 * riftOpen, ry1 = riftY + 95 * riftOpen;
  const rx2 = riftX + 310 * riftOpen, ry2 = riftY - 95 * riftOpen;
  drawBolt(ctx, rx1, ry1, rx2, ry2, 46, 14, 88, "#fff9e4", 10, 34);
  drawBolt(ctx, rx1, ry1, rx2, ry2, 34, 12, 144 + Math.floor(t * 20), "#ffcb4c", 4.5, 22);
  drawBolt(ctx, rx1 * 1.02, ry1, rx2 * 0.98, ry2, 28, 10, 210 + Math.floor(t * 25), "#3dffaa", 3.5, 18);

  // Expanding Spherical Temporal Blast Wave sweeping down from the tear straight onto Castle Doom!
  const waveU = easeInCubic(invLerp(0.16, 0.92, pu));
  if (waveU > 0.01) {
    const rad = lerp(40, 740, waveU);
    // Volumetric blast dome edge (feels like a real atmospheric shockwave, not a UFO saucer!)
    const wg = ctx.createRadialGradient(riftX, riftY, rad * 0.72, riftX, riftY, rad);
    wg.addColorStop(0, "rgba(0,0,0,0)");
    wg.addColorStop(0.75, "rgba(64, 255, 168, 0.26)");
    wg.addColorStop(0.94, "rgba(255, 224, 120, 0.72)");
    wg.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(riftX, riftY, rad, 0, Math.PI * 2);
    ctx.fill();

    // Crackling temporal lightning bolts lashing straight from the sky tear down into Victor's observatory!
    if (waveU > 0.45) {
      const boltReach = smoothstep(invLerp(0.45, 0.88, waveU));
      drawBolt(ctx, riftX, riftY, lerp(riftX, domeX, boltReach), lerp(riftY, domeY, boltReach), 58, 14, Math.floor(t * 30), "#fff6cc", 6, 28);
      drawBolt(ctx, riftX - 45, riftY + 15, lerp(riftX - 45, domeX - 18, boltReach), lerp(riftY + 15, domeY, boltReach), 42, 11, Math.floor(t * 30) + 9, "#3dffaa", 3.5, 20);
    }
  }
  ctx.restore();

  // Foreground Alpine pine silhouettes framing left & right edges for rich 2.5D cinema depth!
  ctx.fillStyle = "#03070b";
  for (const [tx, th] of [[45, 260], [115, 210], [178, 175], [1740, 185], [1815, 230], [1885, 280]]) {
    ctx.beginPath();
    ctx.moveTo(tx, H - 70 - th);
    ctx.lineTo(tx - th * 0.22, H - 70);
    ctx.lineTo(tx + th * 0.22, H - 70);
    ctx.closePath();
    ctx.fill();
  }

  // Wind-driven alpine snow flurries
  ctx.fillStyle = "rgba(225, 244, 255, 0.65)";
  for (let f = 0; f < 60; f++) {
    const fx = ((hash(f * 13.7) * W + t * (165 + hash(f * 3.1) * 140)) % (W + 80)) - 40;
    const fy = ((hash(f * 29.3) * H + t * (55 + hash(f * 5.9) * 60)) % (H + 40)) - 20;
    ctx.beginPath();
    ctx.arc(fx, fy, 1.4 + hash(f * 7.3) * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const enterFlash = 1 - smoothstep(invLerp(0.0, 0.14, pu));
  const exitFlash = smoothstep(invLerp(0.86, 1.0, pu));
  const totalFlash = Math.max(enterFlash * 0.85, exitFlash);
  if (totalFlash > 0.01) {
    ctx.fillStyle = `rgba(235, 255, 244, ${totalFlash})`;
    ctx.fillRect(-30, -30, W + 60, H + 60);
  }
  ctx.restore();
}

// ============================================================================
// SHOT P5: MOLTEN IRON TITLE SMASH — "RISE OF DR. DOOM" + HEROIC CLOAKED BUST
// ============================================================================
function renderP5(ctx, u, t) {
  const hitRecoil = Math.exp(-u * 14) * 28;
  const rx = (hash(Math.floor(t * 60) * 11.3) - 0.5) * hitRecoil;
  const ry = (hash(Math.floor(t * 60) * 19.7) - 0.5) * hitRecoil;

  ctx.save();
  ctx.translate(rx, ry);

  // Dark obsidian forge with rich emerald rim backlight
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 30, W * 0.5, H * 0.5, W * 0.68);
  bg.addColorStop(0, "#153d2c");
  bg.addColorStop(0.38, "#081a14");
  bg.addColorStop(0.78, "#030707");
  bg.addColorStop(1, "#010202");
  ctx.fillStyle = bg;
  ctx.fillRect(-40, -40, W + 80, H + 80);

  // 1. HEROIC SCULPTED DOCTOR DOOM BUST emerging from swirling emerald forge smoke!
  const maskAlpha = smoothstep(invLerp(0.10, 0.65, u)) * 0.88;
  if (maskAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = maskAlpha;
    const mx = W * 0.5;
    const my = H * 0.47;
    const mScale = lerp(0.95, 1.07, smoothstep(u));
    ctx.translate(mx, my);
    ctx.scale(mScale, mScale);

    // Emerald volumetric rim halo behind Doom's hood
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const backG = ctx.createRadialGradient(0, -30, 80, 0, -20, 460);
    backG.addColorStop(0, "rgba(48, 255, 160, 0.42)");
    backG.addColorStop(0.55, "rgba(18, 125, 76, 0.16)");
    backG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = backG;
    ctx.beginPath();
    ctx.arc(0, -20, 460, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Heavy armored Latverian shoulders + Twin Gold Cloak Clasps
    const shG = ctx.createLinearGradient(-460, 140, 460, 380);
    shG.addColorStop(0, "#05140e");
    shG.addColorStop(0.5, "#103b28");
    shG.addColorStop(1, "#05140e");
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.moveTo(-480, 410);
    ctx.quadraticCurveTo(-420, 175, -210, 145);
    ctx.lineTo(210, 145);
    ctx.quadraticCurveTo(420, 175, 480, 410);
    ctx.closePath();
    ctx.fill();

    // Gold cloak clasps & chain across chest
    for (const s of [-1, 1]) {
      ctx.fillStyle = "#c99b3b";
      ctx.beginPath();
      ctx.arc(s * 185, 225, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffe596";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Iconic Deep Hooded Emerald Cowl with bright rim-lit outer fold
    const hoodG = ctx.createLinearGradient(-280, -340, 280, 250);
    hoodG.addColorStop(0, "#144f35");
    hoodG.addColorStop(0.45, "#072016");
    hoodG.addColorStop(1, "#0d3826");
    ctx.fillStyle = hoodG;
    ctx.beginPath();
    ctx.moveTo(-270, 270);
    ctx.bezierCurveTo(-320, -60, -240, -320, 0, -365);
    ctx.bezierCurveTo(240, -320, 320, -60, 270, 270);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(110, 255, 185, 0.38)";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Deep dark hood recess around mask
    ctx.fillStyle = "#020705";
    ctx.beginPath();
    ctx.ellipse(0, -18, 178, 232, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted Brushed Titanium-Iron Mask Faceplate (sharp cheekbones, brow ridge, riveted plates!)
    const steelG = ctx.createLinearGradient(-155, -210, 155, 210);
    steelG.addColorStop(0, "#1f2b27");
    steelG.addColorStop(0.28, "#7f968d");
    steelG.addColorStop(0.48, "#2d3d37");
    steelG.addColorStop(0.72, "#a3bab0");
    steelG.addColorStop(1, "#18211e");
    ctx.fillStyle = steelG;
    ctx.beginPath();
    ctx.moveTo(-136, -158);
    ctx.quadraticCurveTo(0, -225, 136, -158);
    ctx.lineTo(156, 18);
    ctx.lineTo(100, 176);
    ctx.lineTo(0, 224);
    ctx.lineTo(-100, 176);
    ctx.lineTo(-156, 18);
    ctx.closePath();
    ctx.fill();

    // Sculpted metallic brow plates & sharp cheekbone shadows
    ctx.fillStyle = "rgba(10, 18, 15, 0.55)";
    ctx.beginPath();
    ctx.moveTo(-132, -55); ctx.lineTo(-22, -26); ctx.lineTo(-12, 65); ctx.lineTo(-110, 35); ctx.closePath();
    ctx.moveTo(132, -55); ctx.lineTo(22, -26); ctx.lineTo(12, 65); ctx.lineTo(110, 35); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(195, 245, 222, 0.52)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-132, -62); ctx.lineTo(-20, -30); ctx.lineTo(0, 58); ctx.lineTo(20, -30); ctx.lineTo(132, -62);
    ctx.stroke();

    // Iconic Grimacing Mouth Grille
    ctx.fillStyle = "#040807";
    ctx.beginPath();
    ctx.roundRect(-82, 92, 164, 58, 8);
    ctx.fill();
    ctx.strokeStyle = "#6c857b";
    ctx.lineWidth = 3.2;
    ctx.strokeRect(-82, 92, 164, 58);
    for (let g = -60; g <= 60; g += 20) {
      ctx.beginPath(); ctx.moveTo(g, 92); ctx.lineTo(g, 150); ctx.stroke();
    }

    // Steel rivets
    ctx.fillStyle = "#b7d1c6";
    for (const [rxp, ryp] of [[-118, -118], [118, -118], [-134, 6], [134, 6], [-82, 160], [82, 160]]) {
      ctx.beginPath(); ctx.arc(rxp, ryp, 5, 0, Math.PI * 2); ctx.fill();
    }

    // Fierce Burning Emerald Eyes inside shadowed slits!
    const eyeGlow = smoothstep(invLerp(0.24, 0.60, u));
    ctx.fillStyle = "#020504";
    ctx.beginPath();
    ctx.moveTo(-110, -46); ctx.lineTo(-26, -26); ctx.lineTo(-34, -4); ctx.lineTo(-102, -16); ctx.closePath();
    ctx.moveTo(110, -46); ctx.lineTo(26, -26); ctx.lineTo(34, -4); ctx.lineTo(102, -16); ctx.closePath();
    ctx.fill();
    if (eyeGlow > 0.02) {
      ctx.save();
      ctx.fillStyle = `rgba(130, 255, 192, ${eyeGlow})`;
      ctx.shadowColor = "#20ff90";
      ctx.shadowBlur = 28;
      ctx.beginPath();
      ctx.ellipse(-66, -23, 18 * eyeGlow, 5.5, 0.14, 0, Math.PI * 2);
      ctx.ellipse(66, -23, 18 * eyeGlow, 5.5, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // 2. 3D Extruded Forged Iron Title: "RISE OF DR. DOOM"
  const slam = easeOutExpo(invLerp(0.0, 0.24, u));
  const titleScale = lerp(2.15, 1.0, slam) * (1 + u * 0.045);
  const titleAlpha = smoothstep(invLerp(0.0, 0.12, u));

  ctx.save();
  ctx.translate(W * 0.5, H * 0.52);
  ctx.scale(titleScale, titleScale);
  ctx.globalAlpha = titleAlpha;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '900 128px "Cinzel", "Trajan Pro", Georgia, serif';

  const titleStr = "RISE OF DR. DOOM";
  for (let d = 14; d >= 1; d--) {
    ctx.fillStyle = d > 10 ? "rgba(4, 16, 11, 0.94)" : `rgb(${16 + d * 2}, ${26 + d * 2}, ${22 + d * 2})`;
    ctx.fillText(titleStr, 0, d * 1.45);
  }

  const sweepX = lerp(-920, 920, smoothstep(invLerp(0.16, 0.88, u)));
  const faceG = ctx.createLinearGradient(sweepX - 280, -75, sweepX + 280, 75);
  faceG.addColorStop(0, "#758a82");
  faceG.addColorStop(0.35, "#c6dcd3");
  faceG.addColorStop(0.5, "#ffffff");
  faceG.addColorStop(0.65, "#9cf7c8");
  faceG.addColorStop(1, "#5d7069");
  ctx.fillStyle = faceG;
  ctx.shadowColor = "rgba(42, 255, 152, 0.55)";
  ctx.shadowBlur = 32;
  ctx.fillText(titleStr, 0, 0);

  ctx.strokeStyle = "rgba(225, 255, 240, 0.78)";
  ctx.lineWidth = 2.2;
  ctx.strokeText(titleStr, 0, 0);
  ctx.restore();

  // 3. Sharp Subtitle: "THE BRIDGE TO DOOMSDAY"
  const subA = smoothstep(invLerp(0.30, 0.60, u));
  if (subA > 0.01) {
    ctx.save();
    ctx.globalAlpha = subA;
    ctx.textAlign = "center";
    ctx.font = '700 28px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.fillStyle = "#a6ffd3";
    ctx.shadowColor = "rgba(30, 255, 145, 0.75)";
    ctx.shadowBlur = 20;
    ctx.fillText("T H E   B R I D G E   T O   D O O M S D A Y", W * 0.5, H * 0.665);

    const lineW = 240 * subA;
    ctx.strokeStyle = "rgba(130, 255, 195, 0.58)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 390 - lineW, H * 0.665 - 7); ctx.lineTo(W * 0.5 - 390, H * 0.665 - 7);
    ctx.moveTo(W * 0.5 + 390, H * 0.665 - 7); ctx.lineTo(W * 0.5 + 390 + lineW, H * 0.665 - 7);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Blazing Molten-Orange & Emerald Forge Sparks flying across lens!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const sp of FORGE_SPARKS) {
    const dt = u * 3.85 - sp.delay;
    if (dt < 0) continue;
    const x = W * 0.5 + sp.x0 * 0.55 + sp.vx * dt;
    const y = H * 0.55 + sp.y0 * 0.45 + sp.vy * dt + 260 * dt * dt;
    const life = clamp(1 - dt / 2.9, 0, 1);
    if (life <= 0.02 || x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
    ctx.globalAlpha = life * 0.96;
    ctx.strokeStyle = sp.isGreen ? "#5bffb2" : "#ffba4a";
    ctx.lineWidth = sp.size;
    ctx.shadowColor = sp.isGreen ? "#22ff99" : "#ff8c1a";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - sp.vx * 0.028, y - (sp.vy + 520 * dt) * 0.028);
    ctx.stroke();
  }
  ctx.restore();

  const anvilFlash = Math.exp(-u * 10) * 0.95;
  if (anvilFlash > 0.01) {
    drawAnamorphicFlare(ctx, W * 0.5, H * 0.52, 290 * anvilFlash + 80, "rgba(255,255,255,0.95)", "rgba(85,255,175,0.68)", anvilFlash);
  }
  const fadeOut = smoothstep(invLerp(0.84, 1.0, u));
  if (fadeOut > 0.01) {
    ctx.fillStyle = `rgba(0,0,0,${fadeOut})`;
    ctx.fillRect(-40, -40, W + 80, H + 80);
  }
  ctx.restore();
}

export function renderPrologueFrame(ctx, t, timeline) {
  const shots = timeline.shots;
  let active = shots[shots.length - 1];
  for (const s of shots) {
    if (t >= s.start && t < s.end) { active = s; break; }
  }
  const u = invLerp(active.start, active.end, t);
  let locator = null;

  if (active.id === "P1") {
    renderP1(ctx, u, t);
    locator = { text: "END OF TIME · YGGDRASIL", color: "#9cf7c8", alpha: smoothstep(invLerp(0.14, 0.34, u)) * (1 - smoothstep(invLerp(0.82, 0.98, u))) };
  } else if (active.id === "P2") {
    renderP2(ctx, u, t);
    locator = { text: "EARTH-616 · THE STOLEN DANCE", color: "#ffe396", alpha: smoothstep(invLerp(0.08, 0.24, u)) * (1 - smoothstep(invLerp(0.84, 0.98, u))) };
  } else if (active.id === "P3") {
    renderP3(ctx, u, t);
    locator = { text: "THE THRONE OF STORIES", color: "#9cf7c8", alpha: smoothstep(invLerp(0.06, 0.20, u)) * (1 - smoothstep(invLerp(0.85, 0.98, u))) };
  } else if (active.id === "P4") {
    renderP4(ctx, u, t);
    locator = { text: "EARTH-828 · LATVERIA", color: "#8ee8ff", alpha: smoothstep(invLerp(0.24, 0.40, u)) * (1 - smoothstep(invLerp(0.82, 0.96, u))) };
  } else {
    renderP5(ctx, u, t);
  }

  drawCinemaPost(ctx, t, timeline, { letterbox: 86, showWatermark: true, locator });
  return active;
}
