// True 3D / 2.5D Perspective Projection Engine for AnimationJsx Railway Engineering
// Renders genuine 3D conical wheelsets, rigid axles, curved viaducts, and rolling-distance ribbons!
import { clamp, lerp, easeOut, easeInOut, roundRect, drawOutlinedText, drawArrow } from "./helpers.js";

// --- 3D Vector Math ---
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm3 = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

// Build 3D pinhole perspective camera (Y is UP, +X is RIGHT on screen, +Z is FORWARD!)
export function makeCamera3D({ eye, target, fov = 860, cx = 540, cy = 960 }) {
  const fwd = norm3(sub3(target, eye));
  const worldUp = [0, 1, 0];
  const right = norm3(cross3(worldUp, fwd));
  const up = cross3(fwd, right);
  return {
    eye, fwd, right, up, fov, cx, cy,
    proj(p) {
      const d = sub3(p, eye);
      const vz = dot3(d, fwd);
      if (vz <= 0.15) return null;
      const vx = dot3(d, right);
      const vy = dot3(d, up);
      const s = fov / vz;
      return { x: cx + vx * s, y: cy - vy * s, s, depth: vz };
    },
  };
}

function drawPoly3D(ctx, cam, pts3, fill, stroke = null, lineWidth = 2) {
  const pts2 = [];
  for (const p of pts3) {
    const q = cam.proj(p);
    if (!q) return;
    pts2.push(q);
  }
  ctx.beginPath();
  ctx.moveTo(pts2[0].x, pts2[0].y);
  for (let i = 1; i < pts2.length; i++) ctx.lineTo(pts2[i].x, pts2[i].y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

// Draw a true 3D frustum / truncated cone (used for conical railway wheels, flanges, and solid steel axle!)
function drawFrustum3D(ctx, cam, pA, pB, rA, rB, opts = {}) {
  const {
    segs = 22,
    spin = 0,
    baseHue = "steel", // "steel" | "gold" | "cyan" | "axle"
    stripeCount = 6,
    capA = true,
    capB = true,
  } = opts;

  const axis = norm3(sub3(pB, pA));
  // Build orthogonal frame u, v perpendicular to wheel axle
  const ref = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u = norm3(cross3(axis, ref));
  const v = cross3(axis, u);

  const ringA = [];
  const ringB = [];
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2 + spin;
    const ca = Math.cos(a), sa = Math.sin(a);
    const dir = add3(mul3(u, ca), mul3(v, sa));
    ringA.push(add3(pA, mul3(dir, rA)));
    ringB.push(add3(pB, mul3(dir, rB)));
  }

  // Depth-sort all side quads back-to-front!
  const faces = [];
  const lightDir = norm3([0.35, 0.85, -0.4]);
  for (let i = 0; i < segs; i++) {
    const q0 = ringA[i], q1 = ringA[i + 1], q2 = ringB[i + 1], q3 = ringB[i];
    const mid = mul3(add3(add3(q0, q1), add3(q2, q3)), 0.25);
    const pr = cam.proj(mid);
    if (!pr) continue;
    const aMid = ((i + 0.5) / segs) * Math.PI * 2 + spin;
    const nrm = add3(mul3(u, Math.cos(aMid)), mul3(v, Math.sin(aMid)));
    const diff = clamp(dot3(nrm, lightDir) * 0.5 + 0.55, 0.15, 1);
    const isStripe = stripeCount > 0 && (i % Math.max(2, Math.round(segs / stripeCount)) === 0);

    let fill;
    if (baseHue === "gold") {
      const r = Math.round(lerp(135, 255, diff));
      const g = Math.round(lerp(88, 212, diff));
      const b = Math.round(lerp(16, 95, diff));
      fill = isStripe ? "#fff3c4" : `rgb(${r},${g},${b})`;
    } else if (baseHue === "cyan") {
      const r = Math.round(lerp(20, 115, diff));
      const g = Math.round(lerp(120, 240, diff));
      const b = Math.round(lerp(155, 255, diff));
      fill = isStripe ? "#e0fbff" : `rgb(${r},${g},${b})`;
    } else if (baseHue === "axle") {
      const c = Math.round(lerp(68, 232, diff));
      fill = isStripe ? "#ffbe3b" : `rgb(${Math.round(c * 0.85)},${Math.round(c * 0.93)},${c})`;
    } else {
      const c = Math.round(lerp(65, 238, diff));
      fill = isStripe ? `rgb(${Math.round(c * 0.55)},${Math.round(c * 0.68)},${Math.round(c * 0.85)})` : `rgb(${Math.round(c * 0.82)},${Math.round(c * 0.91)},${c})`;
    }
    faces.push({ depth: pr.depth, pts: [q0, q1, q2, q3], fill });
  }

  // Optional circular end-caps with visible rotating spoke bars!
  const addCap = (ring, center, flip) => {
    const pc = cam.proj(center);
    if (!pc) return;
    faces.push({
      depth: pc.depth + (flip ? -0.02 : 0.02),
      pts: ring.slice(0, segs),
      fill: baseHue === "gold" ? "#d68a14" : baseHue === "cyan" ? "#1d85a8" : "#2f4666",
      isCap: true,
      center,
      r: flip ? rB : rA,
    });
  };
  if (capA) addCap(ringA, pA, false);
  if (capB) addCap(ringB, pB, true);

  faces.sort((a, b) => b.depth - a.depth);
  for (const f of faces) {
    drawPoly3D(ctx, cam, f.pts, f.fill, f.isCap ? "#040a18" : "rgba(4,10,24,0.28)", f.isCap ? 2.5 : 1);
    if (f.isCap && f.r > 0.32) {
      // Draw bright gold rotating radial spoke line so axle rotation is 100% unmistakable!
      const p0 = cam.proj(f.center);
      const spokeTip = add3(f.center, mul3(add3(mul3(u, Math.cos(spin)), mul3(v, Math.sin(spin))), f.r * 0.82));
      const p1 = cam.proj(spokeTip);
      const spokeOpp = add3(f.center, mul3(add3(mul3(u, Math.cos(spin + Math.PI)), mul3(v, Math.sin(spin + Math.PI))), f.r * 0.82));
      const p2 = cam.proj(spokeOpp);
      if (p0 && p1 && p2) {
        ctx.strokeStyle = "#ffbe3b";
        ctx.lineWidth = Math.max(3, p0.s * 0.08);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p2.x, p2.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
        ctx.fillStyle = "#ffbe3b";
        ctx.beginPath();
        ctx.arc(p0.x, p0.y, Math.max(4, p0.s * 0.14), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

// Draw a full 3D rigid-axle conical railway wheelset at 3D world position `center` with heading `yaw`!
// Local right axis = [cos(yaw), 0, -sin(yaw)], local forward = [sin(yaw), 0, cos(yaw)]
export function draw3DWheelset(ctx, cam, center, yaw, spin, opts = {}) {
  const {
    halfGauge = 1.45,
    wheelWidth = 0.68,
    rInner = 0.96,        // clearly wider inner radius near flange!
    rOuter = 0.56,        // clearly narrower outer radius!
    flangeR = 1.16,
    flangeW = 0.13,
    leftHighlight = null, // "gold" | "cyan" | null
    rightHighlight = null,
    contactLeft = null,   // optional 3D world pos of left rail contact
    contactRight = null,
  } = opts;

  const rightVec = [Math.cos(yaw), 0, -Math.sin(yaw)];
  const ptAt = (s) => add3(center, mul3(rightVec, s));

  // Build component parts and sort by camera depth so near wheel always paints in front of axle & far wheel!
  const leftInner = -halfGauge + wheelWidth * 0.5;
  const leftOuter = -halfGauge - wheelWidth * 0.5;
  const rightInner = halfGauge - wheelWidth * 0.5;
  const rightOuter = halfGauge + wheelWidth * 0.5;

  const parts = [
    // Solid steel rigid axle connecting BOTH wheels!
    {
      pMid: center,
      draw: () => drawFrustum3D(ctx, cam, ptAt(leftOuter - 0.16), ptAt(rightOuter + 0.16), 0.19, 0.19, {
        segs: 16, spin, baseHue: "axle", stripeCount: 4, capA: true, capB: true,
      }),
    },
    // Left inner flange
    {
      pMid: ptAt(leftInner + flangeW * 0.5),
      draw: () => drawFrustum3D(ctx, cam, ptAt(leftInner), ptAt(leftInner + flangeW), flangeR, flangeR, {
        segs: 24, spin, baseHue: leftHighlight === "gold" ? "gold" : "steel", stripeCount: 0, capA: false, capB: true,
      }),
    },
    // Left conical wheel tread (WIDER inside -> NARROWER outside!)
    {
      pMid: ptAt(-halfGauge),
      draw: () => drawFrustum3D(ctx, cam, ptAt(leftOuter), ptAt(leftInner), rOuter, rInner, {
        segs: 24, spin, baseHue: leftHighlight || "steel", stripeCount: 6, capA: true, capB: false,
      }),
    },
    // Right inner flange
    {
      pMid: ptAt(rightInner - flangeW * 0.5),
      draw: () => drawFrustum3D(ctx, cam, ptAt(rightInner - flangeW), ptAt(rightInner), flangeR, flangeR, {
        segs: 24, spin, baseHue: rightHighlight === "gold" ? "gold" : "steel", stripeCount: 0, capA: true, capB: false,
      }),
    },
    // Right conical wheel tread (WIDER inside -> NARROWER outside!)
    {
      pMid: ptAt(halfGauge),
      draw: () => drawFrustum3D(ctx, cam, ptAt(rightInner), ptAt(rightOuter), rInner, rOuter, {
        segs: 24, spin, baseHue: rightHighlight || "steel", stripeCount: 6, capA: false, capB: true,
      }),
    },
  ];

  parts.sort((a, b) => {
    const da = cam.proj(a.pMid)?.depth ?? 999;
    const db = cam.proj(b.pMid)?.depth ?? 999;
    return db - da;
  });
  for (const part of parts) part.draw();

  // Glowing 3D contact rings right where each wheel kisses its steel rail!
  const drawGlowContact = (wp, col) => {
    if (!wp) return;
    const q = cam.proj(wp);
    if (!q) return;
    ctx.save();
    ctx.shadowColor = col;
    ctx.shadowBlur = 26;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(q.x, q.y, clamp(q.s * 0.14, 7, 18), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(q.x, q.y, clamp(q.s * 0.24, 12, 28), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };
  drawGlowContact(contactLeft, leftHighlight === "gold" ? "#ffbe3b" : "#4de8ff");
  drawGlowContact(contactRight, rightHighlight === "gold" ? "#ffbe3b" : "#4de8ff");
}

// =========================================================================
// 3D SCENE FOR 1:02 – 1:13: STRAIGHT-TRACK SELF-CENTERING (HOW IT TURNS BACK!)
// =========================================================================
export function draw3DStraightSelfCentering(ctx, t, opts = {}) {
  const {
    progress = 0, // 0 .. 1 smoothly rolls forward & curves from shifted-left back to dead center!
    showLabels = true,
  } = opts;

  const halfG = 1.45;
  // Dramatic elevated 3/4 chase camera filling the vertical viewport cleanly between cutaway & status bar!
  const cam = makeCamera3D({
    eye: [-0.25 * Math.sin(progress * Math.PI), 4.1, -4.1],
    target: [0, 0.35, 4.9],
    fov: 1090,
    cx: 540,
    cy: 1020,
  });

  // 1. 3D Ballast Embankment & Wooden Sleepers stretching into depth (z = -2 .. 18)
  drawPoly3D(ctx, cam, [[-2.6, -0.18, -2], [2.6, -0.18, -2], [2.6, -0.18, 19], [-2.6, -0.18, 19]], "#162438");

  for (let z = 18; z >= -1.5; z -= 1.0) {
    drawPoly3D(ctx, cam, [
      [-2.15, -0.1, z - 0.16], [2.15, -0.1, z - 0.16],
      [2.15, -0.1, z + 0.16], [-2.15, -0.1, z + 0.16],
    ], "#4d331f", "#040a18", 1.5);
  }

  // Glowing emerald 3D centerline laser down the middle of the track
  {
    const a = cam.proj([0, 0.02, -1]);
    const b = cam.proj([0, 0.02, 18]);
    if (a && b) {
      ctx.save();
      ctx.strokeStyle = "rgba(46, 229, 157, 0.6)";
      ctx.lineWidth = 5;
      ctx.setLineDash([16, 12]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  // 2. Twin 3D Steel Rails (Left = -halfG, Right = +halfG) with metallic highlights
  [-halfG, halfG].forEach((rx) => {
    drawPoly3D(ctx, cam, [
      [rx - 0.11, 0, -2], [rx + 0.11, 0, -2],
      [rx + 0.11, 0, 19], [rx - 0.11, 0, 19],
    ], "#7c94b0", "#040a18", 1.5);
    drawPoly3D(ctx, cam, [
      [rx - 0.07, 0.08, -2], [rx + 0.07, 0.08, -2],
      [rx + 0.07, 0.08, 19], [rx - 0.07, 0.08, 19],
    ], "#e6f3ff");
  });

  // 3. Wheelset 3D self-centering S-curve trajectory!
  // Starts at z = 1.8 shifted LEFT (x = -0.38) cleanly inside the frame with clear flanking labels.
  // Left wheel rides LARGER diameter -> travels farther per axle revolution -> smoothly yaws RIGHT (+yaw) back to x = 0!
  const zStart = 1.8;
  const zCur = lerp(zStart, 9.2, easeInOut(progress));
  const xAtU = (u) => -0.38 * Math.pow(1 - easeInOut(u), 1.35);
  const xCur = xAtU(progress);
  const dxdu = (xAtU(Math.min(1, progress + 0.02)) - xAtU(Math.max(0, progress - 0.02))) / 0.04;
  const yaw = clamp(dxdu * 0.44, -0.26, 0.26);

  // Glowing 3D S-curve traced centerline trajectory!
  ctx.save();
  ctx.strokeStyle = "#2ee59d";
  ctx.shadowColor = "#2ee59d";
  ctx.shadowBlur = 18;
  ctx.lineWidth = 7;
  ctx.beginPath();
  let started = false;
  for (let i = 0; i <= 32; i++) {
    const u = (i / 32) * Math.max(0.05, progress);
    const q = cam.proj([xAtU(u), 0.14, lerp(zStart, 9.2, easeInOut(u))]);
    if (!q) continue;
    if (!started) { ctx.moveTo(q.x, q.y); started = true; }
    else ctx.lineTo(q.x, q.y);
  }
  ctx.stroke();
  ctx.restore();

  // 4. Unrolling 3D Travel Footprint Ribbons right on the rails!
  // Left (GOLD) ribbon visibly stretches FARTHER ahead than Right (CYAN) ribbon for the SAME axle rotation!
  const zLeftLead = zCur + 0.65 * (1 - progress * 0.62);
  const zRightLag = Math.max(zStart + 0.2, zCur - 0.50 * (1 - progress * 0.62));

  drawPoly3D(ctx, cam, [
    [-halfG - 0.16, 0.11, zStart], [-halfG + 0.16, 0.11, zStart],
    [-halfG + 0.16, 0.11, zLeftLead], [-halfG - 0.16, 0.11, zLeftLead],
  ], "rgba(255, 190, 59, 0.88)");
  drawPoly3D(ctx, cam, [
    [halfG - 0.16, 0.11, zStart], [halfG + 0.16, 0.11, zStart],
    [halfG + 0.16, 0.11, zRightLag], [halfG - 0.16, 0.11, zRightLag],
  ], "rgba(77, 232, 255, 0.88)");

  // 5. Draw the TRUE 3D Conical Wheelset rolling smoothly along the rails!
  const spin = progress * Math.PI * 5.5;
  draw3DWheelset(ctx, cam, [xCur, 0.82, zCur], yaw, spin, {
    halfGauge: halfG,
    leftHighlight: "gold",
    rightHighlight: "cyan",
    contactLeft: [-halfG, 0.12, zCur],
    contactRight: [halfG, 0.12, zCur],
  });

  // 6. Floating 3D-tracked callout badges cleanly flanking the GOLD left wheel & CYAN right wheel!
  if (showLabels) {
    const pL = cam.proj([-halfG - 0.95, 0.9, Math.min(zCur, 6.2)]);
    const pR = cam.proj([halfG + 0.95, 0.9, Math.min(zCur, 6.2)]);
    if (pL) {
      const ly = clamp(pL.y - 95, 795, 1015);
      drawOutlinedText(ctx, "LONGER", clamp(pL.x, 118, 240), ly, {
        font: '900 34px "Inter", sans-serif', fill: "#ffbe3b", stroke: "#040a18", strokeWidth: 9,
      });
      drawOutlinedText(ctx, "PATH", clamp(pL.x, 118, 240), ly + 38, {
        font: '900 32px "Inter", sans-serif', fill: "#ffbe3b", stroke: "#040a18", strokeWidth: 9,
      });
    }
    if (pR) {
      const ry = clamp(pR.y - 95, 795, 1015);
      drawOutlinedText(ctx, "SHORTER", clamp(pR.x, 840, 962), ry, {
        font: '900 34px "Inter", sans-serif', fill: "#4de8ff", stroke: "#040a18", strokeWidth: 9,
      });
      drawOutlinedText(ctx, "PATH", clamp(pR.x, 840, 962), ry + 38, {
        font: '900 32px "Inter", sans-serif', fill: "#4de8ff", stroke: "#040a18", strokeWidth: 9,
      });
    }
    if (progress > 0.18 && progress < 0.88) {
      const pm = cam.proj([xCur, 2.05, zCur]);
      if (pm) {
        const ay = clamp(pm.y - 125, 610, 695);
        drawArrow(ctx, pm.x - 105, ay, pm.x + 105, ay, { color: "#2ee59d", width: 11, head: 26, glow: "#2ee59d" });
        drawOutlinedText(ctx, "STEERS BACK TO CENTER", pm.x, ay - 44, {
          font: '900 34px "Inter", sans-serif', fill: "#2ee59d", stroke: "#040a18", strokeWidth: 9,
        });
      }
    }
  }
}

// =========================================================================
// 3D SCENE FOR 1:18 – 1:48: GOING AROUND A CURVE (3D ELEVATED VIADUCT FLYOVER!)
// =========================================================================
export function draw3DCurveViaduct(ctx, t, opts = {}) {
  const {
    shiftOut = 0,         // 0 .. 1 slight outward shift toward OUTER rail!
    showArcColors = true,
    showRibbons = false,
  } = opts;

  // Sweeping 3D Circular Track Curve centered to the RIGHT at (cx3 = 11.2, cz3 = 4.2)
  // Outer rail (LEFT side on screen, larger radius R_out = 12.65) vs Inner rail (RIGHT side on screen, R_in = 9.75)!
  const cx3 = 11.2, cz3 = 4.2;
  const R_mid = 11.2;
  const halfG = 1.45;
  const R_out = R_mid + halfG;
  const R_in = R_mid - halfG;

  // Closer, larger, elevated 3/4 cinematic camera orbiting gently over the curved stone viaduct!
  const cam = makeCamera3D({
    eye: [-0.95 + Math.sin(t * 0.45) * 0.35, 6.7, -5.8],
    target: [1.55, 0.1, 5.1],
    fov: 1130,
    cx: 540,
    cy: 995,
  });

  const ptOnCurve = (rad, ang, y = 0) => [
    cx3 - Math.cos(ang) * rad,
    y,
    cz3 + Math.sin(ang) * rad,
  ];

  const aMin = -0.58;
  const aMax = 0.94;

  // 1. 3D Curved Stone Viaduct Arch Wall + Architectural Stone Pillars below the curved track!
  const segs = 34;
  for (let i = segs - 1; i >= 0; i--) {
    const a0 = lerp(aMin, aMax, i / segs);
    const a1 = lerp(aMin, aMax, (i + 1) / segs);
    const isPillar = i % 5 === 0;
    const dropY = isPillar ? -5.8 : -1.85;
    // Outer-left stone viaduct facade wall + deep support piers!
    drawPoly3D(ctx, cam, [
      ptOnCurve(R_out + 1.0, a0, -0.22), ptOnCurve(R_out + 1.0, a1, -0.22),
      ptOnCurve(R_out + 1.0, a1, dropY), ptOnCurve(R_out + 1.0, a0, dropY),
    ], isPillar ? "#324666" : "#1c2c44", "#081224", 1.2);
    // Roadbed ballast top surface
    drawPoly3D(ctx, cam, [
      ptOnCurve(R_out + 0.95, a0, -0.18), ptOnCurve(R_in - 0.95, a0, -0.18),
      ptOnCurve(R_in - 0.95, a1, -0.18), ptOnCurve(R_out + 0.95, a1, -0.18),
    ], "#1e2c40");
    // Outer & inner stone parapet curbs
    drawPoly3D(ctx, cam, [
      ptOnCurve(R_out + 1.05, a0, 0.08), ptOnCurve(R_out + 0.72, a0, 0.08),
      ptOnCurve(R_out + 0.72, a1, 0.08), ptOnCurve(R_out + 1.05, a1, 0.08),
    ], "#5a7191");
    drawPoly3D(ctx, cam, [
      ptOnCurve(R_in - 0.72, a0, 0.08), ptOnCurve(R_in - 1.05, a0, 0.08),
      ptOnCurve(R_in - 1.05, a1, 0.08), ptOnCurve(R_in - 0.72, a1, 0.08),
    ], "#5a7191");
  }

  // 2. 3D Curved Radial Timber Sleepers!
  for (let i = 0; i <= 32; i++) {
    const a = lerp(aMin, aMax, i / 32);
    const da = 0.011;
    drawPoly3D(ctx, cam, [
      ptOnCurve(R_out + 0.55, a - da, -0.08), ptOnCurve(R_in - 0.55, a - da, -0.08),
      ptOnCurve(R_in - 0.55, a + da, -0.08), ptOnCurve(R_out + 0.55, a + da, -0.08),
    ], "#4d331f", "#040a18", 1);
  }

  // 3. 3D Curved OUTER RAIL (Glowing GOLD — Longer Arc on LEFT!) & INNER RAIL (Glowing CYAN — Shorter Arc on RIGHT!)
  const drawRailArc3D = (rad, col, glowCol) => {
    ctx.save();
    if (glowCol) {
      ctx.shadowColor = glowCol;
      ctx.shadowBlur = 22;
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= 44; i++) {
      const a = lerp(aMin, aMax, i / 44);
      const q = cam.proj(ptOnCurve(rad, a, 0.08));
      if (!q) continue;
      if (!started) { ctx.moveTo(q.x, q.y); started = true; }
      else ctx.lineTo(q.x, q.y);
    }
    ctx.stroke();
    ctx.restore();
  };
  drawRailArc3D(R_out, showArcColors ? "#ffbe3b" : "#dce9f7", showArcColors ? "#ffbe3b" : null);
  drawRailArc3D(R_in, showArcColors ? "#4de8ff" : "#dce9f7", showArcColors ? "#4de8ff" : null);

  // 4. Sweeping 3D Conical Wheelset gliding smoothly around the 3D curve!
  const curA = lerp(-0.26, 0.54, 0.5 + 0.44 * Math.sin(t * 0.62 - 0.4));
  // Subtle outward shift toward OUTER rail (+R direction -> LEFT side!)
  const rWheelCenter = R_mid + 0.36 * shiftOut;
  const center3 = ptOnCurve(rWheelCenter, curA, 0.82);
  const yaw = curA;

  // Glowing emerald 3D curved steering-direction guide arrow right ahead of the 3D wheelset!
  {
    ctx.save();
    ctx.strokeStyle = "#2ee59d";
    ctx.shadowColor = "#2ee59d";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    let st = false;
    let prev = null, last = null;
    for (let i = 0; i <= 12; i++) {
      const a = lerp(curA + 0.06, Math.min(aMax - 0.05, curA + 0.34), i / 12);
      const q = cam.proj(ptOnCurve(R_mid, a, 0.32));
      if (!q) continue;
      if (!st) { ctx.moveTo(q.x, q.y); st = true; }
      else ctx.lineTo(q.x, q.y);
      prev = last;
      last = q;
    }
    ctx.stroke();
    if (prev && last) {
      const ang = Math.atan2(last.y - prev.y, last.x - prev.x);
      ctx.fillStyle = "#2ee59d";
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(last.x - Math.cos(ang - 0.5) * 24, last.y - Math.sin(ang - 0.5) * 24);
      ctx.lineTo(last.x - Math.cos(ang + 0.5) * 24, last.y - Math.sin(ang + 0.5) * 24);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Optional glowing 3D Distance Ribbons unfurling right behind OUTER (GOLD) vs INNER (CYAN) wheels for 1 full axle turn!
  if (showRibbons) {
    const aTrail0 = Math.max(aMin + 0.05, curA - 0.42);
    const drawTrail = (rad, col) => {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 24;
      ctx.lineWidth = 19;
      ctx.lineCap = "round";
      ctx.beginPath();
      let st = false;
      for (let i = 0; i <= 18; i++) {
        const a = lerp(aTrail0, curA, i / 18);
        const q = cam.proj(ptOnCurve(rad, a, 0.14));
        if (!q) continue;
        if (!st) { ctx.moveTo(q.x, q.y); st = true; }
        else ctx.lineTo(q.x, q.y);
      }
      ctx.stroke();
      ctx.restore();
    };
    drawTrail(R_out, "rgba(255, 190, 59, 0.92)");
    drawTrail(R_in, "rgba(77, 232, 255, 0.92)");
  }

  // Draw the TRUE 3D Conical Wheelset curving smoothly along the viaduct!
  const spin = t * 4.8;
  draw3DWheelset(ctx, cam, center3, yaw, spin, {
    halfGauge: halfG,
    leftHighlight: "gold",   // LEFT wheel rides OUTER rail -> LARGER effective diameter!
    rightHighlight: "cyan",  // RIGHT wheel rides INNER rail -> SMALLER effective diameter!
    contactLeft: ptOnCurve(R_out, curA, 0.10),
    contactRight: ptOnCurve(R_in, curA, 0.10),
  });

  return {
    pOuter: cam.proj(ptOnCurve(R_out + 1.2, 0.05, 0.4)),
    pInner: cam.proj(ptOnCurve(R_in - 1.2, 0.05, 0.4)),
    pWheel: cam.proj(add3(center3, [0, 1.5, 0])),
  };
}
