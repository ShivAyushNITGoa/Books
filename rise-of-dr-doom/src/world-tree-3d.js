// DEEPLY ENGINEERED 3D PROCEDURAL YGGDRASIL WORLD TREE ENGINE (V2 — FEATURE-GRADE)
// 100% pure code — zero raster images!
// Features:
//  - Seamless Organic Sculpted 3D Bark & Timeline Conduits (mitered capsule-joined sweeping S-arched boughs, ZERO boxy seams!)
//  - Iconic Wide-Spreading Ancient World Tree Crown Dome framed in 16:9 widescreen (Roots -> Braided Trunk ->
//    Sweeping Horizontal/Arched L1 Primary Boughs -> L2 Limbs -> L3 Lacy Twigs -> Golden Weeping Temporal Willows)
//  - Visible Throne of Stories Sanctuary Hollow & Stone Dais inside the trunk waist with intricate runic 3D astrolabe rings
//  - 650+ Lush Layered Canopy Universe-Blossom Star-Leaves & Sparkling Micro-Galaxies
//  - Photorealistic 220-Star Procedural Logarithmic Spiral Galaxies in Deep Space + Volumetric Nebula + Shattered Citadel Monoliths
//  - 160+ Living Timeline Energy Pulses flowing physically up the roots, through the braided trunk, and out every bough!

import {
  W, H, clamp, lerp, invLerp, smoothstep, easeOutCubic, easeInCubic,
  rotY, rotX, project3D, drawCosmicStars, drawBolt
} from "./cinema-engine.js";

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ============================================================================
// SEAMLESS ORGANIC 3D SCULPTED BRANCH RENDERER (ZERO BLOCKY QUAD SEAMS!)
// ============================================================================
// Uses smooth rounded-cap tapered capsules + cross-sectional 3D cylindrical rim lighting
// + organic coiled internal timeline veins so every trunk braid, root & bough flows like
// living sculpted mythic wood & luminous cosmic plasma!
function drawOrganicBranch3D(ctx, p0, p1, r0, r1, seg, depthFade, pulseGlow) {
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const len = Math.hypot(dx, dy);
  if (len < 0.4) return;
  const nx = -dy / len;
  const ny = dx / len;

  const w0 = Math.max(0.65, r0 * p0.scale);
  const w1 = Math.max(0.45, r1 * p1.scale);
  const wAvg = (w0 + w1) * 0.5;

  // 1. Soft atmospheric bloom halo around luminous limbs & trunk braids
  if (wAvg > 1.5 || seg.isAnomaly) {
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineCap = "round";
    ctx.lineWidth = wAvg * (seg.isAnomaly ? 4.4 : 2.8);
    ctx.strokeStyle = seg.isAnomaly
      ? `rgba(255, 198, 78, ${0.24 * depthFade})`
      : seg.isGold
        ? `rgba(255, 206, 94, ${0.12 * depthFade})`
        : `rgba(34, 240, 152, ${0.13 * depthFade})`;
    ctx.stroke();
  }

  // 2. Seamless tapered capsule silhouette (tapered polygon + rounded joint cap at p0 to eliminate ALL seams!)
  if (wAvg > 1.4) {
    const mx = (p0.x + p1.x) * 0.5;
    const my = (p0.y + p1.y) * 0.5;
    const gw = Math.max(2, wAvg * 1.15);
    const bodyG = ctx.createLinearGradient(mx - nx * gw, my - ny * gw, mx + nx * gw, my + ny * gw);

    if (seg.isAnomaly) {
      bodyG.addColorStop(0, `rgba(92, 26, 12, ${0.95 * depthFade})`);
      bodyG.addColorStop(0.42, `rgba(235, 138, 38, ${0.96 * depthFade})`);
      bodyG.addColorStop(0.82, `rgba(255, 224, 120, ${0.98 * depthFade})`);
      bodyG.addColorStop(1, `rgba(255, 252, 228, ${0.98 * depthFade})`);
    } else if (seg.kind === "core") {
      bodyG.addColorStop(0, `rgba(2, 14, 12, ${0.98 * depthFade})`);
      bodyG.addColorStop(0.55, `rgba(7, 36, 28, ${0.96 * depthFade})`);
      bodyG.addColorStop(1, `rgba(20, 96, 68, ${0.90 * depthFade})`);
    } else if (seg.isGold) {
      bodyG.addColorStop(0, `rgba(18, 28, 16, ${0.95 * depthFade})`);
      bodyG.addColorStop(0.44, `rgba(116, 98, 34, ${0.94 * depthFade})`);
      bodyG.addColorStop(0.80, `rgba(242, 204, 96, ${0.95 * depthFade})`);
      bodyG.addColorStop(1, `rgba(255, 248, 206, ${0.96 * depthFade})`);
    } else {
      bodyG.addColorStop(0, `rgba(3, 19, 15, ${0.96 * depthFade})`);
      bodyG.addColorStop(0.42, `rgba(10, 62, 44, ${0.94 * depthFade})`);
      bodyG.addColorStop(0.80, `rgba(36, 192, 128, ${0.94 * depthFade})`);
      bodyG.addColorStop(1, `rgba(164, 255, 218, ${0.95 * depthFade})`);
    }

    ctx.fillStyle = bodyG;
    // Slightly extend endpoints along tangent (0.55px) + draw smooth joint circle at p0 for 100% seamless organic curves!
    const ux = dx / len;
    const uy = dy / len;
    const ex0 = p0.x - ux * Math.min(w0 * 0.25, 1.8);
    const ey0 = p0.y - uy * Math.min(w0 * 0.25, 1.8);
    const ex1 = p1.x + ux * Math.min(w1 * 0.25, 1.8);
    const ey1 = p1.y + uy * Math.min(w1 * 0.25, 1.8);

    ctx.beginPath();
    ctx.moveTo(ex0 + nx * w0, ey0 + ny * w0);
    ctx.lineTo(ex1 + nx * w1, ey1 + ny * w1);
    ctx.lineTo(ex1 - nx * w1, ey1 - ny * w1);
    ctx.lineTo(ex0 - nx * w0, ey0 - ny * w0);
    ctx.closePath();
    ctx.fill();

    // Smooth circular elbow joint at p0 so bends never crack or step!
    ctx.beginPath();
    ctx.arc(p0.x, p0.y, w0 * 0.98, 0, Math.PI * 2);
    ctx.fill();

    // 3. Organic glowing timeline filament vein & sculpted dark bark striation on thick limbs
    if (wAvg > 2.6 && seg.kind !== "core") {
      const v0 = Math.sin(seg.phase) * 0.36;
      const v1 = Math.sin(seg.phase + 0.55) * 0.36;
      ctx.beginPath();
      ctx.moveTo(p0.x + nx * w0 * (0.28 + v0), p0.y + ny * w0 * (0.28 + v0));
      ctx.lineTo(p1.x + nx * w1 * (0.28 + v1), p1.y + ny * w1 * (0.28 + v1));
      ctx.lineCap = "round";
      ctx.lineWidth = Math.max(0.75, wAvg * 0.20);
      ctx.strokeStyle = seg.isAnomaly
        ? `rgba(255, 252, 224, ${0.92 * depthFade})`
        : seg.isGold
          ? `rgba(255, 242, 178, ${(0.52 + 0.35 * pulseGlow) * depthFade})`
          : `rgba(148, 255, 214, ${(0.46 + 0.36 * pulseGlow) * depthFade})`;
      ctx.stroke();

      // Subtle dark bark crevice on the shadowed side
      ctx.beginPath();
      ctx.moveTo(p0.x - nx * w0 * 0.36, p0.y - ny * w0 * 0.36);
      ctx.lineTo(p1.x - nx * w1 * 0.36, p1.y - ny * w1 * 0.36);
      ctx.lineWidth = Math.max(0.65, wAvg * 0.14);
      ctx.strokeStyle = `rgba(1, 10, 8, ${0.65 * depthFade})`;
      ctx.stroke();
    }
  } else {
    // Delicate tertiary twigs & weeping golden willow timeline strands
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(0.55, wAvg * 0.85);
    ctx.strokeStyle = seg.isAnomaly
      ? `rgba(255, 230, 146, ${0.95 * depthFade})`
      : seg.kind === "willow"
        ? (seg.isGold
            ? `rgba(255, 220, 120, ${(0.34 + 0.24 * pulseGlow) * depthFade})`
            : `rgba(92, 250, 188, ${(0.28 + 0.22 * pulseGlow) * depthFade})`)
        : (seg.isGold
            ? `rgba(255, 226, 134, ${(0.62 + 0.28 * pulseGlow) * depthFade})`
            : `rgba(82, 248, 178, ${(0.56 + 0.30 * pulseGlow) * depthFade})`);
    ctx.stroke();
  }
}

// ============================================================================
// PRECOMPUTED DEEP-SPACE PHOTOREALISTIC SPIRAL GALAXIES (220+ Stars Each!)
// ============================================================================
function buildStarGalaxy(seed, count, rx, ry, arms) {
  const rng = makeRng(seed);
  const stars = [];
  for (let i = 0; i < count; i++) {
    const arm = i % arms;
    const f = Math.pow(rng(), 0.72);
    const angle = (arm / arms) * Math.PI * 2 + f * 3.85 + (rng() - 0.5) * (0.45 + f * 0.55);
    const spread = (rng() - 0.5) * 14 * (0.4 + f);
    stars.push({
      x: Math.cos(angle) * rx * f + spread,
      y: Math.sin(angle) * ry * f + spread * 0.4,
      r: (1 - f * 0.55) * (0.65 + rng() * 1.65),
      gold: rng() < 0.34,
      alpha: (0.28 + rng() * 0.65) * (1 - f * 0.35)
    });
  }
  return stars;
}

const GALAXY_LEFT_STARS = buildStarGalaxy(10101, 220, 145, 48, 3);
const GALAXY_RIGHT_STARS = buildStarGalaxy(20202, 240, 165, 54, 2);

function drawPhotoGalaxy(ctx, stars, cx, cy, rx, ry, tilt, tintCore, tintHalo, alpha) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.globalCompositeOperation = "screen";

  // Soft dusty galactic bulge & disk nebula (NO cartoon S-stroke!)
  const haloG = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
  haloG.addColorStop(0, tintCore);
  haloG.addColorStop(0.24, tintHalo);
  haloG.addColorStop(0.62, "rgba(12, 48, 56, 0.08)");
  haloG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = haloG;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // 220+ tiny twinkling spiral-arm star clusters!
  for (const s of stars) {
    ctx.fillStyle = s.gold
      ? `rgba(255, 232, 168, ${s.alpha * alpha})`
      : `rgba(176, 255, 228, ${s.alpha * alpha})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ============================================================================
// BUILD COMPLETE 3D RECURSIVE YGGDRASIL WORLD TREE GEOMETRY (Precomputed once!)
// ============================================================================
const YGGDRASIL_DATA = (() => {
  const rng = makeRng(6168282);
  const segments = [];
  const foliage = [];
  const knots = [];
  const pulses = [];
  const monoliths = [];
  const spores = [];

  // 1. 20 Floating Shattered End-of-Time Citadel Obsidian Monoliths around the root abyss
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 + (rng() - 0.5) * 0.3;
    const dist = 155 + rng() * 440;
    const y = 265 + rng() * 215;
    const rx = 24 + rng() * 64;
    const ry = 16 + rng() * 42;
    const verts = [];
    for (let v = 0; v < 7; v++) {
      const va = (v / 7) * Math.PI * 2;
      const rad = 0.66 + rng() * 0.44;
      verts.push({ ox: Math.cos(va) * rx * rad, oy: Math.sin(va) * ry * rad });
    }
    monoliths.push({
      x: Math.cos(a) * dist,
      y,
      z: Math.sin(a) * dist,
      rx, ry, verts,
      bobPhase: rng() * Math.PI * 2,
      bobAmp: 4 + rng() * 9,
      hasPillar: i % 3 === 0
    });
  }

  // 2. Sculpted Dark Inner Heartwood Core (creates majestic ancient tree trunk mass)
  const coreSteps = 18;
  for (let s = 0; s < coreSteps; s++) {
    const f0 = s / coreSteps;
    const f1 = (s + 1) / coreSteps;
    const y0 = lerp(245, -135, f0);
    const y1 = lerp(245, -135, f1);
    const r0 = 32 + Math.pow(Math.abs(f0 - 0.48) * 2, 1.85) * 44;
    const r1 = 32 + Math.pow(Math.abs(f1 - 0.48) * 2, 1.85) * 44;
    segments.push({
      p0: { x: Math.sin(f0 * 3.8) * 5, y: y0, z: Math.cos(f0 * 3.8) * 5 },
      p1: { x: Math.sin(f1 * 3.8) * 5, y: y1, z: Math.cos(f1 * 3.8) * 5 },
      r0, r1, kind: "core", isGold: false, isAnomaly: false, phase: s * 0.5
    });
  }

  // 3. 18 Helical Braided Trunk Conduits (high-resolution 22 steps so curves flow like liquid silk!)
  for (let b = 0; b < 18; b++) {
    const a0 = (b / 18) * Math.PI * 2;
    const isGold = b % 4 === 0;
    const twistDir = b % 2 === 0 ? 1 : -1;
    const twistTotal = (1.55 + rng() * 0.95) * twistDir;
    const steps = 22;
    const path = [];
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const y = lerp(248, -148, f);
      // Graceful hourglass waist parting slightly around the Throne Sanctuary (f~0.5), flaring wide at roots & crown!
      const waist = 44 + Math.sin(f * Math.PI) * 14 * (b % 2 ? 1 : -0.35);
      const flareBot = Math.pow(Math.max(0, 1 - f * 2.9), 1.85) * 68;
      const flareTop = Math.pow(Math.max(0, (f - 0.62) / 0.38), 1.65) * 76;
      const rad = waist + flareBot + flareTop + Math.sin(f * Math.PI * 3 + b) * 6;
      const ang = a0 + f * twistTotal + Math.sin(f * Math.PI * 2 + b) * 0.14;
      path.push({ x: Math.cos(ang) * rad, y, z: Math.sin(ang) * rad });
    }
    for (let s = 0; s < steps; s++) {
      const f = s / steps;
      const rBase = lerp(15.5, 11.8, Math.sin(f * Math.PI)) * (0.82 + (b % 3) * 0.14);
      segments.push({
        p0: path[s], p1: path[s + 1],
        r0: rBase, r1: rBase * 0.97,
        kind: "trunk", isGold, isAnomaly: false, phase: b * 0.6 + s * 0.35
      });
    }
    for (let k = 0; k < 3; k++) {
      pulses.push({ path, speed: 0.14 + rng() * 0.09, offset: rng(), isGold, size: 3.2 + rng() * 2.0 });
    }
  }

  // 4. Deep Gnarled 3D Buttress Roots (20 Primary Roots -> 50 Gripping Sub-Roots!)
  for (let i = 0; i < 20; i++) {
    const a0 = (i / 20) * Math.PI * 2 + (rng() - 0.5) * 0.16;
    const isGold = i % 5 === 0;
    const reach = 270 + rng() * 360;
    const drop = 205 + rng() * 195;
    const curl = (rng() - 0.5) * 0.95;
    const steps = 14;
    const path = [];
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const rad = 66 + Math.pow(f, 0.82) * reach;
      // Roots arch gracefully outward like ancient banyan buttresses before plunging into the cosmic mist!
      const y = 212 + Math.pow(f, 1.28) * drop + Math.sin(f * Math.PI * 2.0 + i) * 20;
      const ang = a0 + f * curl + Math.sin(f * 3.8 + i) * 0.07;
      path.push({ x: Math.cos(ang) * rad, y, z: Math.sin(ang) * rad });
    }
    for (let s = 0; s < steps; s++) {
      segments.push({
        p0: path[s], p1: path[s + 1],
        r0: lerp(17.5, 2.0, Math.pow(s / steps, 0.85)),
        r1: lerp(17.5, 2.0, Math.pow((s + 1) / steps, 0.85)),
        kind: "root", isGold, isAnomaly: false, phase: i + s * 0.42
      });
    }
    const subCount = 2 + (i % 2);
    for (let sc = 0; sc < subCount; sc++) {
      const origin = path[3 + sc * 3];
      const subA = a0 + curl * 0.55 + (sc % 2 ? 0.52 : -0.52) + (rng() - 0.5) * 0.2;
      let cur = { ...origin };
      for (let ss = 1; ss <= 6; ss++) {
        const sf = ss / 6;
        const next = {
          x: cur.x + Math.cos(subA + sf * 0.42) * (26 + rng() * 24),
          y: cur.y + (16 + rng() * 24),
          z: cur.z + Math.sin(subA + sf * 0.42) * (26 + rng() * 24)
        };
        segments.push({
          p0: cur, p1: next,
          r0: lerp(6.8, 0.9, (ss - 1) / 6),
          r1: lerp(6.8, 0.9, sf),
          kind: "root", isGold: isGold || (sc === 1 && i % 4 === 0), isAnomaly: false, phase: i * 3 + ss * 0.5
        });
        cur = next;
      }
    }
  }

  // 5. ICONIC WIDE-SPREADING DOME CANOPY (Recursive Fractal S-Arched Boughs L1 -> L2 -> L3 -> Foliage!)
  function growBranch(origin, az, pitch0, length, radius, level, isGold, isAnomaly, branchSeed) {
    const steps = level === 1 ? 14 : level === 2 ? 9 : 6;
    const path = [origin];
    let cur = { ...origin };
    const stepLen = length / steps;
    let curAz = az;
    let curPitch = pitch0; // negative = upward, 0 = horizontal outward, positive = drooping arch!

    for (let s = 1; s <= steps; s++) {
      const f = s / steps;
      // SIGNATURE WORLD TREE DOME CURVE:
      // Wide lower boughs arch grandly outward horizontally; apex crown boughs rise into a majestic rounded cathedral dome!
      if (level === 1) {
        const targetPitch = pitch0 < -0.82 ? Math.min(-0.34, pitch0 + 0.56) : Math.min(0.08, pitch0 + 0.58);
        curPitch = lerp(pitch0, targetPitch, Math.pow(f, 0.92));
      } else if (level === 2) {
        curPitch = lerp(pitch0, Math.min(0.10, pitch0 + 0.40), f);
      } else {
        curPitch = lerp(pitch0, pitch0 + 0.24, f);
      }
      curAz += Math.sin(f * Math.PI * 2.0 + branchSeed) * (level === 1 ? 0.055 : 0.08);

      const dx = Math.cos(curAz) * Math.cos(curPitch);
      const dy = Math.sin(curPitch);
      const dz = Math.sin(curAz) * Math.cos(curPitch);

      const next = {
        x: cur.x + dx * stepLen,
        y: cur.y + dy * stepLen,
        z: cur.z + dz * stepLen
      };
      const taper = level === 1 ? 0.38 : 0.34;
      const r0 = lerp(radius, radius * taper, (s - 1) / steps);
      const r1 = lerp(radius, radius * taper, f);

      segments.push({
        p0: cur, p1: next, r0, r1,
        kind: level === 1 ? "bough1" : level === 2 ? "bough2" : "twig",
        isGold, isAnomaly, phase: branchSeed + s * 0.42
      });
      path.push(next);
      cur = next;

      // Mid-bough forks & Temporal Nexus Knots!
      if (level === 1 && (s === 5 || s === 9)) {
        knots.push({ x: cur.x, y: cur.y, z: cur.z, r: r1 * 1.4, isGold, isAnomaly });
        const forkAz = curAz + (s === 5 ? 0.62 : -0.62) + (rng() - 0.5) * 0.22;
        const forkPitch = curPitch - 0.22 - rng() * 0.16;
        growBranch(cur, forkAz, forkPitch, length * (0.56 + rng() * 0.14), r1 * 0.78, 2, isGold || rng() < 0.26, isAnomaly && s === 9, branchSeed + s * 6.3);
      }

      // Lush foliage cushions hugging the upper outer dome of L1 & L2 boughs!
      if (level === 1 && s >= 8 && s % 3 === 0) {
        foliage.push({
          x: cur.x + (rng() - 0.5) * 58,
          y: cur.y - 16 + (rng() - 0.5) * 32,
          z: cur.z + (rng() - 0.5) * 58,
          r: 48 + rng() * 38,
          isGold: isGold || rng() < 0.22,
          isAnomaly,
          hasGalaxy: rng() < 0.22,
          galaxyTilt: (rng() - 0.5) * 1.1,
          galaxySpin: (rng() - 0.5) * 0.5,
          starPhase: rng() * Math.PI * 2,
          starCount: 3 + Math.floor(rng() * 4)
        });
      }

      // Cascading Golden Weeping Temporal Willow curtains draping softly under the wide outer boughs!
      if (level === 2 && (s === 5 || s === 8) && rng() < 0.55) {
        let wCur = { ...cur };
        const wLen = 22 + rng() * 28;
        for (let ws = 1; ws <= 5; ws++) {
          const wNext = {
            x: wCur.x + Math.cos(curAz) * 7 + (rng() - 0.5) * 9,
            y: wCur.y + wLen * (0.55 + ws * 0.20),
            z: wCur.z + Math.sin(curAz) * 7 + (rng() - 0.5) * 9
          };
          segments.push({
            p0: wCur, p1: wNext,
            r0: lerp(1.4, 0.35, (ws - 1) / 5),
            r1: lerp(1.4, 0.35, ws / 5),
            kind: "willow", isGold: isGold || ws % 2 === 0, isAnomaly: false, phase: branchSeed + ws
          });
          wCur = wNext;
        }
      }
    }

    if (level <= 2) {
      pulses.push({
        path,
        speed: (level === 1 ? 0.16 : 0.24) + rng() * 0.12,
        offset: rng(),
        isGold: isGold || isAnomaly,
        isAnomaly,
        size: level === 1 ? 3.8 : 2.6
      });
    }

    // Terminal recursive forks!
    if (level < 3) {
      const childCount = 3;
      knots.push({ x: cur.x, y: cur.y, z: cur.z, r: radius * 0.65, isGold, isAnomaly });
      for (let c = 0; c < childCount; c++) {
        const spreadAz = curAz + (c - 1) * (level === 1 ? 0.58 : 0.66) + (rng() - 0.5) * 0.22;
        const spreadPitch = curPitch - (c === 1 ? 0.28 : 0.08) + (rng() - 0.5) * 0.16;
        growBranch(
          cur, spreadAz, spreadPitch,
          length * (level === 1 ? 0.52 + rng() * 0.15 : 0.52 + rng() * 0.20),
          radius * 0.42,
          level + 1,
          isGold || rng() < 0.25,
          isAnomaly && c === 1,
          branchSeed * 1.41 + c * 9.7
        );
      }
    }

    // Dense Cosmic Universe-Blossom Foliage Clouds & Sparkling Star-Clusters across the entire canopy crown!
    if (level >= 2) {
      const count = level === 2 ? 3 : 4;
      for (let fc = 0; fc < count; fc++) {
        const anchor = path[Math.max(1, path.length - 1 - Math.min(fc, path.length - 2))];
        foliage.push({
          x: anchor.x + (rng() - 0.5) * 68,
          y: anchor.y - 8 + (rng() - 0.5) * 44,
          z: anchor.z + (rng() - 0.5) * 68,
          r: (level === 2 ? 44 : 30) + rng() * 34,
          isGold: isGold || rng() < 0.26,
          isAnomaly,
          hasGalaxy: rng() < 0.28,
          galaxyTilt: (rng() - 0.5) * 1.2,
          galaxySpin: (rng() - 0.5) * 0.55,
          starPhase: rng() * Math.PI * 2,
          starCount: 3 + Math.floor(rng() * 4)
        });
      }
    }
  }

  // Spawn 18 Majestic Primary Boughs in 2 tiers:
  //  - 12 Wide-Spreading Lower/Mid Sweeping Boughs (create the wide iconic Yggdrasil umbrella dome!)
  //  - 6 Upper Crown Spire Boughs (fill the majestic rounded apex!)
  let anomalyTip3D = { x: -340, y: -320, z: -120 };
  for (let i = 0; i < 18; i++) {
    const isApex = i >= 12;
    const tierIdx = isApex ? i - 12 : i;
    const tierTotal = isApex ? 6 : 12;
    const az = (tierIdx / tierTotal) * Math.PI * 2 + (isApex ? 0.28 : 0) + (rng() - 0.5) * 0.14;
    const isAnomaly = i === 7; // Dedicated front-left wide Earth-616 Rogue Branch!
    const isGold = isAnomaly || i % 3 === 0;
    const startR = isApex ? 52 : 84;
    const startY = isApex ? -145 : -118 - rng() * 24;
    const origin = { x: Math.cos(az) * startR, y: startY, z: Math.sin(az) * startR };

    // Wide sweeping lower boughs + soaring cathedral-rounded apex spire boughs!
    const pitch0 = isApex ? (-1.12 - rng() * 0.14) : (-0.54 - rng() * 0.16);
    const len = isApex ? (315 + rng() * 85) : (380 + rng() * 115);
    const rad = isApex ? 19.5 : 22 + rng() * 4.5;

    growBranch(origin, az, pitch0, len, rad, 1, isGold, isAnomaly, i * 5.1 + 2.3);

    if (isAnomaly) {
      anomalyTip3D = {
        x: origin.x + Math.cos(az) * len * 0.92,
        y: origin.y - len * 0.34,
        z: origin.z + Math.sin(az) * len * 0.92
      };
    }
  }

  // 135 Rising Cosmic Firefly Spores floating around the World Tree
  for (let i = 0; i < 135; i++) {
    const a = rng() * Math.PI * 2;
    const r = 80 + rng() * 780;
    spores.push({
      x: Math.cos(a) * r,
      y: -520 + rng() * 1020,
      z: Math.sin(a) * r,
      r: 1.4 + rng() * 3.0,
      speed: 14 + rng() * 24,
      isGold: i % 3 === 0,
      phase: rng() * Math.PI * 2
    });
  }

  return { segments, foliage, knots, pulses, monoliths, spores, anomalyTip3D };
})();

// Subtle feathered flare (NO solid ruler bar across the whole frame!)
function drawDelicateFlare(ctx, x, y, radius, coreColor, ringColor, alpha) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = alpha;
  // Soft radial star core
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, coreColor);
  g.addColorStop(0.28, ringColor);
  g.addColorStop(0.68, "rgba(40, 210, 145, 0.08)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();

  // Feathered horizontal anamorphic glint that smoothly tapers to zero (finite width!)
  const w = radius * 3.2;
  const h = Math.max(3, radius * 0.085);
  const hg = ctx.createLinearGradient(x - w, y, x + w, y);
  hg.addColorStop(0, "rgba(255,255,255,0)");
  hg.addColorStop(0.32, ringColor);
  hg.addColorStop(0.5, coreColor);
  hg.addColorStop(0.68, ringColor);
  hg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// PUBLIC RENDERER: DEEPLY DETAILED 3D YGGDRASIL WORLD TREE (P01 & P02)
// ============================================================================
export function renderDetailedYggdrasil3D(ctx, u, t, divergeMode = false) {
  // 1. Deep-Space End-of-Time Obsidian-Emerald Cosmic Void
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.44, 30, W * 0.5, H * 0.5, W * 0.80);
  bg.addColorStop(0, "#0f4232");
  bg.addColorStop(0.30, "#06201c");
  bg.addColorStop(0.66, "#030c12");
  bg.addColorStop(1, "#010306");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Iconic wide establishing camera (shows full dome crown + roots + monoliths!) smoothly orbiting and pushing in!
  const camZ = divergeMode ? lerp(-1480, -680, easeInCubic(u)) : lerp(-2220, -1480, easeOutCubic(u));
  const yaw = divergeMode ? lerp(0.24, 0.62, smoothstep(u)) : lerp(-0.34, 0.24, smoothstep(u));
  const pitch = divergeMode ? lerp(-0.02, -0.10, smoothstep(u)) : lerp(0.08, -0.02, smoothstep(u));
  const cam = {
    x: divergeMode ? lerp(0, -250, smoothstep(u)) : Math.sin(u * 1.25) * 44,
    y: divergeMode ? lerp(-42, -195, smoothstep(u)) : lerp(-12, -42, smoothstep(u)),
    z: camZ,
    fov: 960,
    cx: W * 0.5,
    cy: H * 0.57
  };
  const treeSpin = yaw + t * 0.08;

  // Parallax deep-space stars + 2 Photorealistic 220-Star Spiral Galaxies!
  drawCosmicStars(ctx, camZ, t, "#8cffcc", 420, 1);
  drawPhotoGalaxy(ctx, GALAXY_LEFT_STARS, W * 0.13 - yaw * 65, H * 0.22, 145, 48, -0.34, "rgba(235,255,244,0.68)", "rgba(38,225,152,0.22)", 0.92);
  drawPhotoGalaxy(ctx, GALAXY_RIGHT_STARS, W * 0.87 - yaw * 65, H * 0.77, 165, 54, 0.26, "rgba(255,248,224,0.65)", "rgba(248,198,94,0.20)", 0.88);

  // Volumetric Emerald-Gold Cosmic Nebula Mist framing the spreading canopy dome!
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const nebulae = [
    [0.20, 0.26, 360, "rgba(22, 205, 134, 0.17)"],
    [0.38, 0.18, 420, "rgba(44, 255, 174, 0.19)"],
    [0.54, 0.15, 440, "rgba(255, 222, 118, 0.14)"],
    [0.72, 0.22, 380, "rgba(32, 226, 152, 0.17)"],
    [0.84, 0.30, 320, "rgba(255, 208, 98, 0.12)"],
    [0.50, 0.84, 420, "rgba(12, 108, 82, 0.20)"]
  ];
  for (let i = 0; i < nebulae.length; i++) {
    const [nx, ny, nr, col] = nebulae[i];
    const cx = W * nx + Math.sin(t * 0.28 + i * 1.4) * 26 - yaw * 38;
    const cy = H * ny + Math.cos(t * 0.22 + i) * 16;
    const g = ctx.createRadialGradient(cx, cy, 12, cx, cy, nr);
    g.addColorStop(0, col);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, nr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  const xform = (pt) => {
    const p = rotX(rotY(pt, treeSpin), pitch);
    const pr = project3D(p, cam);
    return pr ? { ...pr, wz: p.z } : null;
  };

  // Volumetric God-Rays radiating from the Throne Sanctuary Heart behind the braided trunk!
  const coreP = xform({ x: 0, y: 24, z: 0 });
  if (coreP) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let r = 0; r < 16; r++) {
      const ang = (r / 16) * Math.PI * 2 + t * 0.04;
      const rayLen = (440 + (r % 3) * 165) * coreP.scale;
      const rayW = 0.045 + (r % 2) * 0.025;
      const rg = ctx.createRadialGradient(coreP.x, coreP.y, 8, coreP.x, coreP.y, rayLen);
      rg.addColorStop(0, r % 3 === 0 ? "rgba(255, 240, 178, 0.22)" : "rgba(62, 255, 178, 0.22)");
      rg.addColorStop(0.55, "rgba(20, 154, 102, 0.06)");
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(coreP.x, coreP.y);
      ctx.arc(coreP.x, coreP.y, rayLen, ang - rayW, ang + rayW);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // ==========================================================================
  // COLLECT ALL 3D PRIMITIVES FOR TRUE BACK-TO-FRONT Z-SORTING!
  // ==========================================================================
  const queue = [];

  for (const m of YGGDRASIL_DATA.monoliths) {
    const pr = xform({ x: m.x, y: m.y + Math.sin(t * 0.7 + m.bobPhase) * m.bobAmp, z: m.z });
    if (pr && pr.scale > 0.04) queue.push({ type: "monolith", z: pr.z, pr, m });
  }

  if (coreP) queue.push({ type: "throneCore", z: coreP.z + 6, pr: coreP });

  for (const seg of YGGDRASIL_DATA.segments) {
    const p0 = xform(seg.p0);
    const p1 = xform(seg.p1);
    if (!p0 || !p1) continue;
    queue.push({ type: "seg", z: (p0.z + p1.z) * 0.5, p0, p1, seg });
  }

  for (const k of YGGDRASIL_DATA.knots) {
    const pr = xform(k);
    if (pr) queue.push({ type: "knot", z: pr.z - 2, pr, k });
  }

  for (const f of YGGDRASIL_DATA.foliage) {
    const pr = xform(f);
    if (pr) queue.push({ type: "foliage", z: pr.z - 4, pr, f });
  }

  for (const pl of YGGDRASIL_DATA.pulses) {
    const frac = (t * pl.speed + pl.offset) % 1;
    const idxF = frac * (pl.path.length - 1);
    const idx = Math.floor(idxF);
    const sub = idxF - idx;
    const a = pl.path[idx];
    const b = pl.path[Math.min(pl.path.length - 1, idx + 1)];
    const pr = xform({ x: lerp(a.x, b.x, sub), y: lerp(a.y, b.y, sub), z: lerp(a.z, b.z, sub) });
    if (pr) queue.push({ type: "pulse", z: pr.z - 6, pr, pl });
  }

  for (const sp of YGGDRASIL_DATA.spores) {
    const sy = ((sp.y - t * sp.speed + 520) % 1020 + 1020) % 1020 - 520;
    const pr = xform({ x: sp.x + Math.sin(t * 0.85 + sp.phase) * 18, y: sy, z: sp.z });
    if (pr) queue.push({ type: "spore", z: pr.z - 8, pr, sp });
  }

  queue.sort((a, b) => b.z - a.z);

  // ==========================================================================
  // RENDER DEPTH-SORTED 3D WORLD TREE!
  // ==========================================================================
  for (const item of queue) {
    const depthFade = clamp(1.36 - item.z / 2900, 0.24, 1.0);

    if (item.type === "monolith") {
      const { pr, m } = item;
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.scale(pr.scale, pr.scale);
      ctx.beginPath();
      m.verts.forEach((v, idx) => idx === 0 ? ctx.moveTo(v.ox, v.oy) : ctx.lineTo(v.ox, v.oy));
      ctx.closePath();
      const rg = ctx.createLinearGradient(0, -m.ry, 0, m.ry);
      rg.addColorStop(0, `rgba(26, 86, 68, ${0.88 * depthFade})`);
      rg.addColorStop(0.38, `rgba(9, 26, 23, ${0.96 * depthFade})`);
      rg.addColorStop(1, `rgba(2, 7, 10, ${0.98 * depthFade})`);
      ctx.fillStyle = rg;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(m.verts[5].ox, m.verts[5].oy);
      ctx.lineTo(m.verts[6].ox, m.verts[6].oy);
      ctx.lineTo(m.verts[0].ox, m.verts[0].oy);
      ctx.strokeStyle = `rgba(96, 255, 194, ${0.48 * depthFade})`;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      if (m.hasPillar) {
        ctx.fillStyle = `rgba(14, 38, 32, ${0.94 * depthFade})`;
        ctx.beginPath();
        ctx.moveTo(-11, -m.ry * 0.42);
        ctx.lineTo(-6, -m.ry * 1.55);
        ctx.lineTo(8, -m.ry * 1.32);
        ctx.lineTo(11, -m.ry * 0.42);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (item.type === "throneCore") {
      const { pr } = item;
      const sc = pr.scale;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Incandescent Sanctuary Aura inside the braided trunk heart
      const cg = ctx.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, 280 * sc);
      cg.addColorStop(0, "rgba(255, 253, 238, 0.94)");
      cg.addColorStop(0.16, "rgba(116, 255, 202, 0.68)");
      cg.addColorStop(0.45, "rgba(24, 184, 120, 0.25)");
      cg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, 280 * sc, 0, Math.PI * 2); ctx.fill();

      // Miniature Glowing Throne of Stories Dais & Crowned Silhouette at the heart!
      ctx.save();
      ctx.translate(pr.x, pr.y + 8 * sc);
      ctx.scale(sc, sc);
      ctx.fillStyle = "rgba(8, 38, 28, 0.85)";
      ctx.beginPath();
      ctx.ellipse(0, 14, 32, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-16, 12); ctx.lineTo(-22, -26); ctx.lineTo(-8, -18);
      ctx.lineTo(0, -34); ctx.lineTo(8, -18); ctx.lineTo(22, -26); ctx.lineTo(16, 12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 234, 152, 0.78)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // 3 Intricate Inclined 3D Golden Runic Astrolabe Rings with orbital degree ticks!
      for (let ri = 0; ri < 3; ri++) {
        const ringR = (104 + ri * 38) * sc;
        ctx.save();
        ctx.translate(pr.x, pr.y);
        ctx.rotate((ri === 0 ? 0.24 : ri === 1 ? -0.30 : 0.06) + Math.sin(t * 0.4 + ri) * 0.07);
        ctx.scale(1, 0.29 + ri * 0.05);
        ctx.strokeStyle = ri === 1 ? "rgba(255, 226, 132, 0.62)" : "rgba(104, 255, 198, 0.48)";
        ctx.lineWidth = Math.max(1.2, 2.2 * sc);
        ctx.setLineDash(ri === 1 ? [16 * sc, 7 * sc] : [42 * sc, 10 * sc]);
        ctx.lineDashOffset = -t * (26 + ri * 14);
        ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        // Orbiting golden rune nodes on the ring
        for (let n = 0; n < 4; n++) {
          const na = (n / 4) * Math.PI * 2 + t * (0.35 - ri * 0.12);
          ctx.fillStyle = "rgba(255, 246, 196, 0.92)";
          ctx.beginPath(); ctx.arc(Math.cos(na) * ringR, Math.sin(na) * ringR, Math.max(2, 4.2 * sc), 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    } else if (item.type === "seg") {
      const pulseGlow = 0.5 + 0.5 * Math.sin(t * 2.4 + item.seg.phase);
      drawOrganicBranch3D(ctx, item.p0, item.p1, item.seg.r0, item.seg.r1, item.seg, depthFade, pulseGlow);
    } else if (item.type === "knot") {
      const { pr, k } = item;
      const kr = clamp(k.r * pr.scale * 2.1, 2.5, 22);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const kg = ctx.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, kr);
      kg.addColorStop(0, k.isAnomaly ? "rgba(255,252,226,0.96)" : "rgba(224,255,240,0.88)");
      kg.addColorStop(0.45, k.isGold || k.isAnomaly ? "rgba(255,212,104,0.48)" : "rgba(48,255,168,0.44)");
      kg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = kg;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, kr, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (item.type === "foliage") {
      const { pr, f } = item;
      const fr = clamp(f.r * pr.scale, 8, 86);
      const twinkle = 0.78 + 0.22 * Math.sin(t * 2.6 + f.starPhase);
      ctx.save();
      ctx.globalCompositeOperation = "screen";

      // Rich layered cosmic leaf-nebula blossom (creates a lush, glowing full World Tree crown!)
      const fg = ctx.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, fr);
      if (f.isAnomaly) {
        fg.addColorStop(0, `rgba(255, 248, 206, ${0.46 * depthFade * twinkle})`);
        fg.addColorStop(0.45, `rgba(255, 174, 58, ${0.26 * depthFade})`);
        fg.addColorStop(1, "rgba(0,0,0,0)");
      } else if (f.isGold) {
        fg.addColorStop(0, `rgba(255, 244, 188, ${0.34 * depthFade * twinkle})`);
        fg.addColorStop(0.45, `rgba(232, 188, 72, ${0.18 * depthFade})`);
        fg.addColorStop(1, "rgba(0,0,0,0)");
      } else {
        fg.addColorStop(0, `rgba(116, 255, 204, ${0.32 * depthFade * twinkle})`);
        fg.addColorStop(0.45, `rgba(22, 184, 122, ${0.18 * depthFade})`);
        fg.addColorStop(1, "rgba(0,0,0,0)");
      }
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, fr, 0, Math.PI * 2); ctx.fill();

      // Tiny glittering universe-leaf star clusters nestled inside every foliage cloud!
      for (let st = 0; st < f.starCount; st++) {
        const sa = f.starPhase + st * 2.09;
        const sd = fr * (0.22 + (st % 3) * 0.20);
        const sx = pr.x + Math.cos(sa) * sd;
        const sy = pr.y + Math.sin(sa) * sd * 0.65;
        ctx.fillStyle = f.isGold ? `rgba(255,244,196,${0.78 * depthFade * twinkle})` : `rgba(216,255,240,${0.78 * depthFade * twinkle})`;
        ctx.beginPath(); ctx.arc(sx, sy, Math.max(0.9, fr * 0.048), 0, Math.PI * 2); ctx.fill();
      }

      // Luminous organic miniature universe-nebula disk + crisp 4-point star flare inside key blossoms (no harsh ellipse rings!)
      if (f.hasGalaxy && fr > 15) {
        ctx.save();
        ctx.translate(pr.x, pr.y);
        ctx.rotate(f.galaxyTilt + t * f.galaxySpin * 0.25);
        const dg = ctx.createRadialGradient(0, 0, 0, 0, 0, fr * 0.48);
        dg.addColorStop(0, `rgba(255, 255, 244, ${0.62 * depthFade * twinkle})`);
        dg.addColorStop(0.45, f.isGold ? `rgba(255, 224, 130, ${0.26 * depthFade})` : `rgba(116, 255, 206, ${0.24 * depthFade})`);
        dg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = dg;
        ctx.beginPath(); ctx.ellipse(0, 0, fr * 0.48, fr * 0.18, 0, 0, Math.PI * 2); ctx.fill();
        const sr = fr * 0.26 * twinkle;
        ctx.fillStyle = `rgba(255, 255, 246, ${0.90 * depthFade})`;
        ctx.beginPath();
        ctx.moveTo(0, -sr); ctx.lineTo(sr * 0.14, -sr * 0.14);
        ctx.lineTo(sr, 0); ctx.lineTo(sr * 0.14, sr * 0.14);
        ctx.lineTo(0, sr); ctx.lineTo(-sr * 0.14, sr * 0.14);
        ctx.lineTo(-sr, 0); ctx.lineTo(-sr * 0.14, -sr * 0.14);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    } else if (item.type === "pulse") {
      const { pr, pl } = item;
      const sr = clamp(pl.size * pr.scale * 2.1, 2.2, 13);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const pg = ctx.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, sr * 2.2);
      pg.addColorStop(0, "rgba(255,255,250,0.98)");
      pg.addColorStop(0.35, pl.isGold ? "rgba(255,214,96,0.72)" : "rgba(74,255,184,0.70)");
      pg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, sr * 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (item.type === "spore") {
      const { pr, sp } = item;
      const sr = clamp(sp.r * pr.scale, 1.0, 5.2);
      const tw = 0.55 + 0.45 * Math.sin(t * 3.4 + sp.phase);
      ctx.fillStyle = sp.isGold
        ? `rgba(255, 232, 142, ${0.72 * depthFade * tw})`
        : `rgba(124, 255, 208, ${0.68 * depthFade * tw})`;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, sr, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ==========================================================================
  // P02 EARTH-616 ROGUE ANOMALY FRACTURE & FEATHERED GOLDEN SPARK FLY-IN!
  // ==========================================================================
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  if (divergeMode) {
    const tipP = xform(YGGDRASIL_DATA.anomalyTip3D) || { x: W * 0.34, y: H * 0.38, scale: 1 };

    for (let r = 0; r < 3; r++) {
      const rad = ((t * 95 + r * 48) % 150) + 18;
      ctx.strokeStyle = r === 2
        ? `rgba(255, 86, 108, ${(1 - rad / 170) * 0.72})`
        : `rgba(255, 224, 118, ${(1 - rad / 170) * 0.85})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(tipP.x, tipP.y, rad, 0, Math.PI * 2); ctx.stroke();
    }

    const sparkHead = {
      x: lerp(tipP.x, W * 0.52, easeInCubic(u)) + Math.sin(u * Math.PI * 2.4) * 110 * (1 - u * 0.45),
      y: lerp(tipP.y, H * 0.48, easeInCubic(u)) - Math.sin(u * Math.PI) * 85
    };
    drawBolt(ctx, tipP.x, tipP.y, sparkHead.x, sparkHead.y, 34, 12, Math.floor(t * 24), "#fff4c8", 4.8, 18);
    drawBolt(ctx, tipP.x, tipP.y, sparkHead.x, sparkHead.y, 58, 10, Math.floor(t * 24) + 77, "#ff8b4a", 2.2, 12);
    drawDelicateFlare(ctx, sparkHead.x, sparkHead.y, lerp(62, 165, u), "rgba(255,255,248,1)", "rgba(255,212,98,0.72)", 0.94);

    const bloom = smoothstep(invLerp(0.78, 1.0, u));
    if (bloom > 0.01) {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `rgba(255, 238, 192, ${bloom})`;
      ctx.fillRect(0, 0, W, H);
    }
  } else {
    if (coreP) {
      drawDelicateFlare(ctx, coreP.x, coreP.y, 78 * coreP.scale, "rgba(242,255,248,0.82)", "rgba(56,255,172,0.34)", 0.62);
    }
    const fade = 1 - smoothstep(invLerp(0, 0.16, u));
    if (fade > 0.01) {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `rgba(0,0,0,${fade})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
  ctx.restore();
}
