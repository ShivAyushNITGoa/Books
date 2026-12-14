// Precision railway engineering rigs & comedic props for AnimationJsx (9:16)
import { clamp, lerp, roundRect, drawOutlinedText, drawCheckBadge, drawArrow } from "./helpers.js";

// Accurate Vignoles I-beam steel rail cross-section (top of rail head = topY)
export function drawRailProfile(ctx, cx, topY, scale = 1, opts = {}) {
  const { glow = null, highlightGauge = false } = opts;
  ctx.save();
  ctx.translate(cx, topY);
  ctx.scale(scale, scale);

  // Wooden sleeper tie beneath rail
  ctx.fillStyle = "#4d331f";
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 4;
  roundRect(ctx, -68, 92, 136, 32, 6);
  ctx.fill();
  ctx.stroke();

  // Steel I-beam rail body
  const rg = ctx.createLinearGradient(-32, 0, 32, 0);
  rg.addColorStop(0, "#758ca8");
  rg.addColorStop(0.35, "#d6e6f7");
  rg.addColorStop(0.7, "#8ea7c4");
  rg.addColorStop(1, "#52657d");
  ctx.fillStyle = rg;
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 5;
  if (glow) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = 20;
  }
  ctx.beginPath();
  // Rail head (top rounded crown)
  ctx.moveTo(-28, 6);
  ctx.quadraticCurveTo(0, -6, 28, 6);
  ctx.lineTo(28, 28);
  ctx.quadraticCurveTo(14, 34, 11, 44);
  // Web
  ctx.lineTo(11, 74);
  // Foot / base
  ctx.lineTo(42, 84);
  ctx.lineTo(42, 96);
  ctx.lineTo(-42, 96);
  ctx.lineTo(-42, 84);
  ctx.lineTo(-11, 74);
  ctx.lineTo(-11, 44);
  ctx.quadraticCurveTo(-14, 34, -28, 28);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();

  // Gleaming polished running surface highlight
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-20, 4);
  ctx.quadraticCurveTo(0, -2, 20, 4);
  ctx.stroke();

  if (highlightGauge) {
    ctx.strokeStyle = "#ffbe3b";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(26, 6);
    ctx.lineTo(26, 28);
    ctx.stroke();
  }
  ctx.restore();
}

// Centerpiece Engineering Rig: Two CONICAL railway wheels rigidly connected by ONE solid steel axle!
// Geometrically accurate:
//  - Inner tread near flange = LARGER radius (wider)
//  - Outer tread edge = SMALLER radius (narrower)
//  - Normal straight track has clear AIR GAP between inner flange and inner rail head!
//  - When wheelset shifts right (+shiftPx) or left (-shiftPx), shifted side rides higher radius!
export function drawConicalWheelset(ctx, t, opts = {}) {
  const {
    cx = 540,
    railTopY = 920,
    gauge = 460,          // center-to-center distance between left & right rails
    shiftPx = 0,          // sideways wheelset shift (-42 .. +42)
    scale = 1,
    spinSpeed = 4.5,
    showContactGlow = true,
    showDiameterCallouts = false,
    showAxlePulse = false,
    showFlangeHighlight = false,
    showGapCallout = false,
    leftLabel = null,
    rightLabel = null,
  } = opts;

  ctx.save();
  ctx.translate(cx, railTopY);
  ctx.scale(scale, scale);

  const halfG = gauge / 2;
  // Draw twin rails fixed to sleepers
  drawRailProfile(ctx, -halfG, 0, 1.0, {
    glow: showContactGlow && shiftPx < -6 ? "#ffbe3b" : null,
  });
  drawRailProfile(ctx, halfG, 0, 1.0, {
    glow: showContactGlow && shiftPx > 6 ? "#ffbe3b" : null,
  });

  // Crushed gravel ballast stones & timber sleeper tie beneath rails!
  ctx.fillStyle = "#192638";
  ctx.beginPath();
  ctx.moveTo(-halfG - 140, 124);
  ctx.lineTo(-halfG - 95, 92);
  ctx.lineTo(halfG + 95, 92);
  ctx.lineTo(halfG + 140, 124);
  ctx.closePath();
  ctx.fill();
  for (let st = -6; st <= 6; st++) {
    ctx.fillStyle = st % 2 === 0 ? "#2c3d54" : "#3a4f6b";
    ctx.beginPath();
    ctx.ellipse(st * 48, 114 + (st % 2) * 5, 16, 7, 0.1 * st, 0, Math.PI * 2);
    ctx.fill();
  }

  // Connect sleepers across track gauge
  ctx.fillStyle = "#3b2617";
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 5;
  roundRect(ctx, -halfG - 84, 92, gauge + 168, 30, 6);
  ctx.fill();
  ctx.stroke();

  // Steel rail fastener clip plates & bolts!
  [-halfG, halfG].forEach((rx) => {
    ctx.fillStyle = "#5c708a";
    roundRect(ctx, rx - 52, 86, 104, 10, 3);
    ctx.fill();
    [-42, 42].forEach((bx) => {
      ctx.fillStyle = "#ffbe3b";
      ctx.beginPath();
      ctx.arc(rx + bx, 91, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  // Wheelset coordinates (shifted sideways by shiftPx!)
  // Conical wheel half-height tapers:
  //   inner edge (near flange) radius = R_in = 148
  //   outer edge radius = R_out = 104
  //   wheel width = 124
  //   When centered (shiftPx = 0), rail center hits tread center -> radius R_mid = 126
  const R_in = 152;
  const R_out = 100;
  const wWidth = 128;
  const flangeW = 24;
  const flangeR = 186;
  const R_mid = (R_in + R_out) / 2;
  const slope = (R_in - R_out) / wWidth; // ~0.406 exaggerated clearly for visual teaching!

  // Subtle vertical settle so treads stay kissed cleanly to rail crowns
  const axleY = -R_mid;
  const leftWheelCenter = -halfG + shiftPx;
  const rightWheelCenter = halfG + shiftPx;

  // Effective rolling radii at rail contact X = -halfG and +halfG:
  // Left wheel inner edge is on its RIGHT (+wWidth/2 from leftWheelCenter).
  // So shifting wheelset LEFT (shiftPx < 0) moves the rail (+halfG relative? wait: rail at -halfG is at x_rel = -shiftPx from leftWheelCenter!)
  // Check sign carefully!
  // Left wheel spans [leftWheelCenter - wWidth/2 (outer), leftWheelCenter + wWidth/2 (inner/flange)]
  // Rail is fixed at x = -halfG.
  // Relative to leftWheelCenter, rail is at dxL = (-halfG) - leftWheelCenter = -shiftPx.
  // When shiftPx < 0 (wheelset moves LEFT), dxL = +|shiftPx| -> closer to INNER edge (+wWidth/2) -> LARGER radius on LEFT wheel!
  // Right wheel spans [rightWheelCenter - wWidth/2 (inner/flange), rightWheelCenter + wWidth/2 (outer)]
  // Relative to rightWheelCenter, rail is at dxR = (+halfG) - rightWheelCenter = -shiftPx.
  // When shiftPx < 0 (wheelset moves LEFT), dxR = +|shiftPx| -> closer to OUTER edge (+wWidth/2) -> SMALLER radius on RIGHT wheel!
  // YES! Physics 100% VERIFIED! Shifting left -> left wheel rides LARGER radius, right wheel rides SMALLER radius -> steers back right to center!
  const rLeft = clamp(R_mid - shiftPx * slope, R_out + 4, R_in - 4);
  const rRight = clamp(R_mid + shiftPx * slope, R_out + 4, R_in - 4);

  // 1. SOLID RIGID STEEL AXLE connecting both wheels!
  const axG = ctx.createLinearGradient(0, axleY - 30, 0, axleY + 30);
  axG.addColorStop(0, "#6c829e");
  axG.addColorStop(0.35, "#eef6ff");
  axG.addColorStop(0.7, "#829bb8");
  axG.addColorStop(1, "#3b4c63");
  ctx.fillStyle = axG;
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 6;
  if (showAxlePulse) {
    ctx.shadowColor = "#ffbe3b";
    ctx.shadowBlur = 24;
  }
  roundRect(ctx, leftWheelCenter - wWidth / 2 - 22, axleY - 26, gauge + wWidth + 44, 52, 16);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();

  // Animated rotation stripes on the solid axle proving BOTH wheels rotate together at exact same RPM!
  ctx.save();
  roundRect(ctx, leftWheelCenter + wWidth / 2 + flangeW, axleY - 23, gauge - wWidth - flangeW * 2, 46, 6);
  ctx.clip();
  const stripePhase = (t * spinSpeed * 22) % 46;
  ctx.fillStyle = showAxlePulse ? "rgba(255, 190, 59, 0.85)" : "rgba(255, 190, 59, 0.45)";
  for (let sy = axleY - 56 + stripePhase; sy < axleY + 56; sy += 23) {
    ctx.fillRect(leftWheelCenter + wWidth / 2 + flangeW, sy, gauge - wWidth - flangeW * 2, 7);
  }
  ctx.restore();

  // Helper to draw one precision conical railway wheel (side = -1 for left, +1 for right)
  const drawOneWheel = (wcx, side) => {
    // innerX = edge facing center of track (where flange sits!)
    // outerX = edge facing outside
    const innerX = wcx - side * (wWidth / 2);
    const outerX = wcx + side * (wWidth / 2);
    const flOuterX = innerX;
    const flInnerX = innerX - side * flangeW;

    // 2a. Inner Steel FLANGE collar
    ctx.save();
    const fg = ctx.createLinearGradient(0, axleY - flangeR, 0, axleY + flangeR);
    fg.addColorStop(0, showFlangeHighlight ? "#ffe169" : "#8ea5bf");
    fg.addColorStop(0.5, showFlangeHighlight ? "#ff9f1c" : "#dce9f7");
    fg.addColorStop(1, showFlangeHighlight ? "#c96a00" : "#566a82");
    ctx.fillStyle = fg;
    ctx.strokeStyle = "#040a18";
    ctx.lineWidth = 6;
    if (showFlangeHighlight) {
      ctx.shadowColor = "#ffbe3b";
      ctx.shadowBlur = 24;
    }
    const fx0 = Math.min(flOuterX, flInnerX);
    roundRect(ctx, fx0, axleY - flangeR, flangeW, flangeR * 2, 10);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.restore();

    // 2b. Conical Wheel Tread Profile (trapezoid clearly showing wider inner side & narrower outer side!)
    const wg = ctx.createLinearGradient(0, axleY - R_in, 0, axleY + R_in);
    wg.addColorStop(0, "#7b93b0");
    wg.addColorStop(0.28, "#f0f7ff");
    wg.addColorStop(0.55, "#a9c0db");
    wg.addColorStop(0.85, "#5c738f");
    wg.addColorStop(1, "#394b61");
    ctx.fillStyle = wg;
    ctx.strokeStyle = "#040a18";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(innerX, axleY - R_in);
    ctx.lineTo(outerX, axleY - R_out);
    ctx.lineTo(outerX, axleY + R_out);
    ctx.lineTo(innerX, axleY + R_in);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rotating tread bands sweeping smoothly vertically to show continuous wheel rotation!
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(innerX, axleY - R_in);
    ctx.lineTo(outerX, axleY - R_out);
    ctx.lineTo(outerX, axleY + R_out);
    ctx.lineTo(innerX, axleY + R_in);
    ctx.closePath();
    ctx.clip();
    const rollY = ((t * spinSpeed * 55) % 52);
    ctx.strokeStyle = "rgba(18, 36, 66, 0.28)";
    ctx.lineWidth = 5;
    for (let ry = axleY - R_in - 52 + rollY; ry < axleY + R_in + 52; ry += 52) {
      ctx.beginPath();
      ctx.moveTo(Math.min(innerX, outerX) - 10, ry);
      ctx.lineTo(Math.max(innerX, outerX) + 10, ry);
      ctx.stroke();
    }
    ctx.restore();

    // Glowing gold taper guide lines along top & bottom conical edge!
    ctx.strokeStyle = "#ffbe3b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(innerX, axleY + R_in);
    ctx.lineTo(outerX, axleY + R_out);
    ctx.stroke();
  };

  drawOneWheel(leftWheelCenter, -1);
  drawOneWheel(rightWheelCenter, 1);

  // Outer Bogie Axle-Box Bearings & Coil Suspension Springs (authentic railway bogie hardware!)
  [-1, 1].forEach((side) => {
    const bx = (side < 0 ? leftWheelCenter : rightWheelCenter) + side * (wWidth / 2 + 24);
    ctx.save();
    ctx.fillStyle = "#2b3e59";
    ctx.strokeStyle = "#040a18";
    ctx.lineWidth = 5;
    roundRect(ctx, bx - 18, axleY - 34, 36, 68, 8);
    ctx.fill();
    ctx.stroke();
    // Yellow safety hub cap bolt
    ctx.fillStyle = "#ffbe3b";
    ctx.beginPath();
    ctx.arc(bx, axleY, 9, 0, Math.PI * 2);
    ctx.fill();
    // Mini coil spring sitting atop bearing box!
    ctx.strokeStyle = "#ffbe3b";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    for (let c = 0; c < 3; c++) {
      const cy = axleY - 42 - c * 14;
      ctx.beginPath();
      ctx.moveTo(bx - 12, cy);
      ctx.lineTo(bx + 12, cy - 6);
      ctx.stroke();
    }
    ctx.restore();
  });

  // 3. Glowing Contact Points right where each wheel tread kisses its rail crown!
  if (showContactGlow) {
    const drawContact = (rx, rEff, isLarger) => {
      const col = isLarger ? "#ffbe3b" : "#4de8ff";
      const cy = axleY + rEff;
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = 26;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(rx, cy, 13 + Math.sin(t * 9) * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(rx, cy, 22 + Math.sin(t * 9) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (showDiameterCallouts) {
        // Vertical glowing effective-radius caliper line from axle down to rail contact!
        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = 6;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(rx, axleY);
        ctx.lineTo(rx, cy - 12);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    };
    const leftBigger = rLeft > rRight + 2;
    const rightBigger = rRight > rLeft + 2;
    drawContact(-halfG, rLeft, leftBigger);
    drawContact(halfG, rRight, rightBigger);
  }

  // Optional Diameter labels cleanly positioned above each wheel!
  if (leftLabel) {
    drawOutlinedText(ctx, leftLabel.text, -halfG - 30, axleY - 210, {
      font: '900 36px "Inter", sans-serif', fill: leftLabel.color, stroke: "#040a18", strokeWidth: 9,
    });
  }
  if (rightLabel) {
    drawOutlinedText(ctx, rightLabel.text, halfG + 30, axleY - 210, {
      font: '900 36px "Inter", sans-serif', fill: rightLabel.color, stroke: "#040a18", strokeWidth: 9,
    });
  }

  // Optional clearance gap callout showing flange does NOT rub on straight centered track!
  if (showGapCallout) {
    const flRightEdge = leftWheelCenter + wWidth / 2 + flangeW;
    const railInnerEdge = -halfG + 28;
    const gx = (flRightEdge + railInnerEdge) / 2;
    ctx.save();
    ctx.strokeStyle = "#2ee59d";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(gx, 14, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

// Sleek AnimationJsx Golden-Navy Express Train thundering down perspective rails toward camera!
// MATHEMATICALLY LOCKED: train wheels + inner flanges sit 100% ON TOP OF BOTH PERSPECTIVE STEEL RAILS at every zoom!
export function drawApproachingTrain(ctx, t, opts = {}) {
  const { zoom = 1, wobble = 0, speed = 1 } = opts;
  const vpY = 820;
  const g0 = 20;    // rail half-gauge at horizon (y = vpY)
  const g1 = 345;   // rail half-gauge at bottom (y = 1920)
  const railHalfXAt = (y) => lerp(g0, g1, (y - vpY) / (1920 - vpY));

  ctx.save();
  // Perspective railway bed + rushing timber sleepers + twin gleaming rails!
  ctx.fillStyle = "#192233";
  ctx.beginPath();
  ctx.moveTo(540 - 38, vpY);
  ctx.lineTo(540 + 38, vpY);
  ctx.lineTo(540 + 560, 1920);
  ctx.lineTo(540 - 560, 1920);
  ctx.closePath();
  ctx.fill();

  // Animated sleepers rushing smoothly from horizon toward viewer
  for (let i = 0; i < 16; i++) {
    const p = ((i / 16 + t * 0.65 * speed) % 1);
    const z = Math.pow(p, 2.3);
    const y = lerp(vpY + 12, 1900, z);
    const hw = railHalfXAt(y) * 1.42;
    const th = lerp(3, 28, z);
    ctx.fillStyle = "#3f2b1c";
    ctx.fillRect(540 - hw, y - th / 2, hw * 2, th);
  }

  // Twin gleaming steel rails converging cleanly to horizon vanishing point!
  [-1, 1].forEach((side) => {
    // Rail dark base web
    ctx.strokeStyle = "#4c617d";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(540 + side * g0, vpY);
    ctx.lineTo(540 + side * g1, 1920);
    ctx.stroke();
    // Bright polished steel rail head
    ctx.strokeStyle = "#d9ecff";
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(540 + side * g0, vpY);
    ctx.lineTo(540 + side * g1, 1920);
    ctx.stroke();
    // Warm sunlit rail highlight
    ctx.strokeStyle = "#ffbe3b";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(540 + side * g0, vpY);
    ctx.lineTo(540 + side * g1, 1920);
    ctx.stroke();
  });

  // Overhead catenary pylons zipping past
  for (let p = 0; p < 3; p++) {
    const u = ((p / 3 + t * 0.35 * speed) % 1);
    const z = Math.pow(u, 2.2);
    if (z < 0.04) continue;
    const xOff = lerp(70, 560, z);
    const topY = lerp(vpY - 120, 40, z);
    const botY = lerp(vpY + 30, 1750, z);
    ctx.strokeStyle = `rgba(30, 52, 82, ${clamp(z * 1.4, 0, 0.9)})`;
    ctx.lineWidth = lerp(4, 22, z);
    ctx.beginPath();
    ctx.moveTo(540 - xOff, botY);
    ctx.lineTo(540 - xOff, topY);
    ctx.lineTo(540 + xOff, topY);
    ctx.lineTo(540 + xOff, botY);
    ctx.stroke();
  }

  // Exact wheel-on-rail placement!
  // Compute wheel contact Y on rails from zoom (0.58 -> y=1090, 1.38 -> y=1395),
  // then derive EXACT scale `sc = railHalfXAt(wheelContactY) / 150` so BOTH wheels sit dead-center on BOTH steel rails!
  const wheelContactY = lerp(1070, 1390, clamp((zoom - 0.55) / 0.85, 0, 1));
  const halfRailX = railHalfXAt(wheelContactY);
  const sc = halfRailX / 150;

  ctx.save();
  ctx.translate(540, wheelContactY);
  ctx.scale(sc, sc);

  // 1) Front Bogie Steel Axle + Conical Wheels + Inner Flanges LOCKED directly onto the twin rails at (±150, 0)!
  // Dark bogie undercarriage frame behind wheels
  ctx.fillStyle = "#080f1e";
  roundRect(ctx, -182, -118, 364, 96, 18);
  ctx.fill();
  // Solid rigid steel axle visible between the two wheels!
  ctx.fillStyle = "#9ab2cc";
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 6;
  roundRect(ctx, -158, -68, 316, 26, 8);
  ctx.fill();
  ctx.stroke();

  // Left & Right Railway Wheels resting EXACTLY on rail heads at x = -150 and x = +150, y = 0!
  [-1, 1].forEach((side) => {
    const wx = side * 150;
    // Inner steel FLANGE lip hugging the INSIDE edge of each steel rail!
    const flX = wx - side * 24;
    ctx.fillStyle = "#ffbe3b";
    ctx.strokeStyle = "#040a18";
    ctx.lineWidth = 5;
    roundRect(ctx, flX - 7, -104, 14, 114, 5);
    ctx.fill();
    ctx.stroke();

    // Main metallic steel wheel tread resting flush on rail crown at y = 0!
    const wg = ctx.createLinearGradient(wx - 22, 0, wx + 22, 0);
    wg.addColorStop(0, "#637b96");
    wg.addColorStop(0.45, "#e6f3ff");
    wg.addColorStop(1, "#3f536b");
    ctx.fillStyle = wg;
    roundRect(ctx, wx - 22, -96, 44, 96, 10);
    ctx.fill();
    ctx.stroke();

    // Bright steel-on-steel contact glint right at (wx, 0) on the rail crown!
    ctx.fillStyle = "#fff6c2";
    ctx.shadowColor = "#ffbe3b";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.ellipse(wx, 0, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  });

  // 2) Locomotive Body swaying gently above the bogie suspension springs (with full clear view of wheels on rails!)
  ctx.save();
  ctx.translate(0, -206);
  ctx.rotate(wobble * 0.65);

  // Main streamlined locomotive shell (AnimationJsx midnight navy + warm gold!)
  const bg = ctx.createLinearGradient(0, -300, 0, 130);
  bg.addColorStop(0, "#1c3c6e");
  bg.addColorStop(0.55, "#0d2042");
  bg.addColorStop(1, "#061024");
  ctx.fillStyle = bg;
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 9;
  roundRect(ctx, -225, -295, 450, 405, 74);
  ctx.fill();
  ctx.stroke();

  // Signature golden racing chevron band
  ctx.fillStyle = "#ffbe3b";
  ctx.beginPath();
  ctx.moveTo(-221, -32);
  ctx.lineTo(0, 18);
  ctx.lineTo(221, -32);
  ctx.lineTo(221, 22);
  ctx.lineTo(0, 72);
  ctx.lineTo(-221, 22);
  ctx.closePath();
  ctx.fill();

  // Panoramic dark glass cab windshield with sky reflection
  ctx.fillStyle = "#102847";
  ctx.strokeStyle = "#4de8ff";
  ctx.lineWidth = 5;
  roundRect(ctx, -168, -232, 336, 136, 40);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(180, 238, 255, 0.22)";
  ctx.beginPath();
  ctx.moveTo(-136, -225);
  ctx.lineTo(-55, -225);
  ctx.lineTo(-115, -98);
  ctx.lineTo(-162, -98);
  ctx.closePath();
  ctx.fill();

  // Glowing twin golden headlights + volumetric beams
  [-132, 132].forEach((hx) => {
    const beam = ctx.createLinearGradient(hx, 62, hx * 1.25, 290);
    beam.addColorStop(0, "rgba(255, 240, 160, 0.34)");
    beam.addColorStop(1, "rgba(255, 240, 160, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(hx - 20, 62);
    ctx.lineTo(hx + 20, 62);
    ctx.lineTo(hx + 86, 290);
    ctx.lineTo(hx - 86, 290);
    ctx.closePath();
    ctx.fill();

    const hg = ctx.createRadialGradient(hx, 60, 6, hx, 60, 86);
    hg.addColorStop(0, "rgba(255, 250, 200, 0.95)");
    hg.addColorStop(0.4, "rgba(255, 196, 66, 0.45)");
    hg.addColorStop(1, "rgba(255, 196, 66, 0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(hx, 60, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff9d6";
    ctx.strokeStyle = "#040a18";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(hx, 60, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Glowing JSX-01 LED train destination board above windshield
  ctx.fillStyle = "#081426";
  ctx.strokeStyle = "#ffbe3b";
  ctx.lineWidth = 3;
  roundRect(ctx, -84, -276, 168, 32, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffbe3b";
  ctx.font = '900 20px "Courier New", monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("EXPRESS JSX-01", 0, -260);

  // Metallic front steel cowcatcher sitting cleanly ABOVE the rail-hugging wheels!
  ctx.fillStyle = "#2b3e59";
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-148, 108);
  ctx.lineTo(148, 108);
  ctx.lineTo(166, 146);
  ctx.lineTo(-166, 146);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#ffbe3b";
  ctx.lineWidth = 4.5;
  for (let g = -110; g <= 110; g += 36) {
    ctx.beginPath();
    ctx.moveTo(g * 0.88, 112);
    ctx.lineTo(g, 142);
    ctx.stroke();
  }

  // Roof pantograph arms reaching up to overhead wire + occasional electric spark!
  ctx.strokeStyle = "#ffbe3b";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-75, -295);
  ctx.lineTo(-115, -355);
  ctx.lineTo(-65, -405);
  ctx.lineTo(65, -405);
  ctx.lineTo(115, -355);
  ctx.lineTo(75, -295);
  ctx.stroke();
  if (Math.sin(t * 23) > 0.65) {
    ctx.fillStyle = "#7cf0ff";
    ctx.shadowColor = "#4de8ff";
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(Math.sin(t * 50) * 35, -405, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  ctx.restore(); // end body wobble
  ctx.restore(); // end wheel-on-rail transform

  // Speed wind streaks zipping past edges of viewport!
  ctx.save();
  ctx.strokeStyle = "rgba(210, 240, 255, 0.20)";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (let w = 0; w < 6; w++) {
    const side = w % 2 === 0 ? -1 : 1;
    const p = ((t * 1.4 * speed + w * 0.27) % 1);
    const x1 = 540 + side * lerp(240, 560, p);
    const y1 = lerp(740, 1620, p);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - side * 52, y1 - 85);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

// Funny Comedy Props for Scene 1 (Superglue, Horseshoe Magnet, Zen Yoga Wheel)
export function drawSuperglueProp(ctx, t, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.rotate(-0.42 + Math.sin(t * 7) * 0.08);
  // Nozzle
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-22, 115);
  ctx.lineTo(22, 115);
  ctx.lineTo(8, 175);
  ctx.lineTo(-8, 175);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Dripping goo drop
  const dy = (t * 140) % 75;
  ctx.fillStyle = "#7cf0ff";
  ctx.beginPath();
  ctx.arc(0, 190 + dy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Yellow/Red tube body
  ctx.fillStyle = "#ffbe3b";
  roundRect(ctx, -64, -125, 128, 240, 22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ff3b5c";
  ctx.fillRect(-58, -55, 116, 108);
  ctx.fillStyle = "#ffffff";
  ctx.font = '900 30px "Inter", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("SUPER", 0, -10);
  ctx.fillText("GLUE", 0, 28);
  ctx.restore();
}

export function drawMagnetProp(ctx, t, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  // Pulsing magnetic field arcs!
  for (let k = 0; k < 3; k++) {
    const r = ((t * 160 + k * 55) % 165) + 45;
    ctx.strokeStyle = `rgba(77, 232, 255, ${clamp(1 - r / 210, 0, 1) * 0.85})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 95, r, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  ctx.rotate(Math.sin(t * 8) * 0.1);
  // U-shaped red horseshoe magnet
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 68;
  ctx.lineCap = "butt";
  ctx.beginPath();
  ctx.arc(0, -15, 92, Math.PI, 0);
  ctx.moveTo(-92, -15);
  ctx.lineTo(-92, 95);
  ctx.moveTo(92, -15);
  ctx.lineTo(92, 95);
  ctx.stroke();
  ctx.strokeStyle = "#ff3b5c";
  ctx.lineWidth = 52;
  ctx.stroke();
  // Silver magnetic tips
  ctx.fillStyle = "#e2eefc";
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 6;
  roundRect(ctx, -121, 56, 58, 44, 6);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, 63, 56, 58, 44, 6);
  ctx.fill();
  ctx.stroke();
  // Flying steel hex bolts getting yanked up toward the magnet!
  [-115, -25, 75, 135].forEach((bx, idx) => {
    const lift = ((t * 1.8 + idx * 0.3) % 1);
    const y = lerp(225, 118, lift);
    ctx.save();
    ctx.translate(bx * (1 - lift * 0.35), y);
    ctx.rotate(t * 7 + idx);
    ctx.fillStyle = "#b8cee6";
    ctx.strokeStyle = "#040a18";
    ctx.lineWidth = 4;
    roundRect(ctx, -12, -8, 24, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
}

export function drawYogaWheel(ctx, t, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy + Math.sin(t * 3.2) * 18);
  ctx.scale(scale, scale);
  // Floating pink lotus petals orbiting peacefully!
  for (let p = 0; p < 6; p++) {
    const a = t * 0.9 + p * (Math.PI / 3);
    ctx.save();
    ctx.translate(Math.cos(a) * 165, Math.sin(a) * 125);
    ctx.rotate(a + 0.5);
    ctx.fillStyle = "rgba(255, 150, 200, 0.75)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Peaceful golden Zen aura rings!
  for (let k = 0; k < 3; k++) {
    const r = 135 + k * 46 + Math.sin(t * 4 + k) * 10;
    ctx.strokeStyle = `rgba(255, 190, 59, ${0.42 - k * 0.11})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Crossed lotus cartoon arms & legs!
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  // Arms raised in zen mudra
  ctx.beginPath();
  ctx.moveTo(-102, 10);
  ctx.quadraticCurveTo(-155, 58, -110, 92);
  ctx.moveTo(102, 10);
  ctx.quadraticCurveTo(155, 58, 110, 92);
  // Crossed legs below wheel
  ctx.moveTo(-45, 96);
  ctx.quadraticCurveTo(-110, 148, 35, 138);
  ctx.moveTo(45, 96);
  ctx.quadraticCurveTo(110, 148, -35, 138);
  ctx.stroke();
  // Train wheel body
  ctx.fillStyle = "#b5cae0";
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#31496b";
  ctx.beginPath();
  ctx.arc(0, 0, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Peaceful closed zen eyes & smile!
  ctx.strokeStyle = "#ffbe3b";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(-28, -10, 16, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(28, -10, 16, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 18, 20, 0.2, Math.PI - 0.2);
  ctx.stroke();
  // Glowing "OMMM..." floating text
  drawOutlinedText(ctx, "OMMM...", 0, -155, {
    font: '900 44px "Inter", sans-serif', fill: "#ffbe3b", stroke: "#040a18", strokeWidth: 9,
  });
  ctx.restore();
}

// Hilarious Stick-Figure Bumping into a Coffee Table (Scene 3 comedy beat!)
export function drawTableBumpGag(ctx, t, cx, cy, u) {
  ctx.save();
  ctx.translate(cx, cy);
  const hit = u > 0.42;
  const hitU = clamp((u - 0.42) / 0.58, 0, 1);

  // Floor line
  ctx.strokeStyle = "rgba(140, 200, 255, 0.35)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-420, 145);
  ctx.lineTo(420, 145);
  ctx.stroke();

  // Wooden Coffee Table on right!
  const tbShake = hit && hitU < 0.25 ? Math.sin(t * 70) * 10 : 0;
  ctx.save();
  ctx.translate(155 + tbShake, 70);
  ctx.fillStyle = "#8a5229";
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 7;
  roundRect(ctx, -120, -20, 240, 32, 8);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, -98, 12, 22, 64, 5);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, 76, 12, 22, 64, 5);
  ctx.fill();
  ctx.stroke();
  // Coffee mug sitting on table -> launches flying into the air on impact!
  const mugY = !hit ? -46 : -46 - Math.sin(Math.min(1, hitU * 1.4) * Math.PI) * 135;
  const mugX = !hit ? 18 : 18 + hitU * 88;
  ctx.save();
  ctx.translate(mugX, mugY);
  ctx.rotate(hit ? hitU * 2.8 : 0);
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, -18, -22, 36, 44, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffbe3b";
  ctx.fillRect(-14, -10, 28, 12);
  ctx.restore();
  ctx.restore();

  // Cartoon Human Stick-Figure walking -> BUMP -> dizzy stagger!
  const px = !hit ? lerp(-310, -20, u / 0.42) : lerp(-20, -135, Math.min(1, hitU * 1.3)) + Math.sin(t * 10) * 18;
  const tilt = !hit ? Math.sin(t * 10) * 0.06 : -0.32 + Math.sin(t * 12) * 0.22;
  ctx.save();
  ctx.translate(px, 20);
  ctx.rotate(tilt);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  // Body & limbs
  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.lineTo(0, 46);
  ctx.moveTo(0, -35);
  ctx.lineTo(hit ? -52 : 42, hit ? -68 : -8);
  ctx.moveTo(0, -35);
  ctx.lineTo(hit ? 55 : -35, hit ? -58 : -4);
  ctx.moveTo(0, 46);
  ctx.lineTo(-32, 120);
  ctx.moveTo(0, 46);
  ctx.lineTo(36, 118);
  ctx.stroke();
  // Head
  ctx.fillStyle = "#ffe0bd";
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, -108, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Dizzy spiral eyes after bump!
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 5;
  [-15, 15].forEach((ex) => {
    ctx.beginPath();
    ctx.arc(ex, -112, hit ? 9 : 4, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();

  if (hit) {
    // Comic impact burst & spinning stars!
    drawOutlinedText(ctx, "OUCH!", 30, -90, {
      font: '900 58px "Inter", sans-serif', fill: "#ff3b5c", stroke: "#040a18", strokeWidth: 11,
    });
    for (let s = 0; s < 3; s++) {
      const a = t * 6 + s * ((Math.PI * 2) / 3);
      ctx.fillStyle = "#ffbe3b";
      ctx.beginPath();
      ctx.arc(px + Math.cos(a) * 62, -135 + Math.sin(a) * 18, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    drawOutlinedText(ctx, "TABLE: 1   •   HUMAN: 0", 0, 215, {
      font: '900 38px "Inter", sans-serif', fill: "#ffbe3b", stroke: "#040a18", strokeWidth: 9,
    });
  }
  ctx.restore();
}

// Hilarious "TRAIN DRIVING LICENCE" Card (Scene 6 comedy payoff!)
export function drawDrivingLicenceCard(ctx, t, cx, cy, pop = 1, stampPop = 0) {
  if (pop <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pop, pop);
  ctx.rotate(-0.04);

  ctx.fillStyle = "#f4f8ff";
  ctx.strokeStyle = "#040a18";
  ctx.lineWidth = 9;
  roundRect(ctx, -330, -185, 660, 370, 28);
  ctx.fill();
  ctx.stroke();

  // Blue header bar
  ctx.fillStyle = "#0d2a5c";
  roundRect(ctx, -322, -177, 644, 78, 20);
  ctx.fill();
  ctx.fillStyle = "#ffbe3b";
  ctx.font = '900 34px "Inter", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("OFFICIAL TRAIN DRIVING LICENCE", 0, -138);

  // Cute mini train mugshot box
  ctx.fillStyle = "#d9ecff";
  ctx.strokeStyle = "#0d2a5c";
  ctx.lineWidth = 5;
  roundRect(ctx, -285, -72, 165, 195, 16);
  ctx.fill();
  ctx.stroke();
  // Mini smiling train icon inside photo
  ctx.fillStyle = "#163566";
  roundRect(ctx, -252, -32, 98, 118, 20);
  ctx.fill();
  ctx.fillStyle = "#ffbe3b";
  ctx.fillRect(-248, 24, 90, 20);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-224, 58, 10, 0, Math.PI * 2);
  ctx.arc(-180, 58, 10, 0, Math.PI * 2);
  ctx.fill();

  // Text lines
  ctx.textAlign = "left";
  ctx.fillStyle = "#0d2a5c";
  ctx.font = '900 30px "Inter", sans-serif';
  ctx.fillText("NAME:  EXPRESS 9000", -92, -38);
  ctx.fillStyle = "#3c5475";
  ctx.font = '800 26px "Inter", sans-serif';
  ctx.fillText("STEERING WHEEL:  NONE", -92, 12);
  ctx.fillText("SECRET:  CONICAL WHEELS", -92, 56);
  ctx.fillText("STATUS:  AUTO-GUIDED", -92, 100);

  if (stampPop > 0.02) {
    ctx.save();
    ctx.translate(65, 112);
    ctx.rotate(-0.11);
    ctx.scale(stampPop, stampPop);
    ctx.fillStyle = "rgba(255, 244, 246, 0.94)";
    ctx.strokeStyle = "#ff3b5c";
    ctx.lineWidth = 9;
    roundRect(ctx, -215, -48, 430, 96, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ff3b5c";
    ctx.font = '900 46px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("NOT REQUIRED!", 0, 3);
    ctx.restore();
  }
  ctx.restore();
}
