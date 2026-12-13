// Playful, funny, educational 2D/3D vertical (1080x1920) Shorts renderer
// "Why Are Honeycombs Made of Perfect Hexagons?" — Mr. Syn

const W = 1080;
const H = 1920;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeOutBack = t => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

function drawHex(ctx, cx, cy, r, fill, stroke, lw = 6, morph = 1) {
  // morph = 0 -> circle, morph = 1 -> crisp hexagon
  ctx.beginPath();
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2 - Math.PI / 6;
    // Exact hexagon radius at angle a
    const sector = ((a + Math.PI / 6) % (Math.PI / 3) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6;
    const hexR = (r * Math.cos(Math.PI / 6)) / Math.cos(sector);
    const rad = r * (1 - morph) + hexR * morph;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function draw3DHoneycombCell(ctx, cx, cy, r, depth = 16, morph = 1, glow = 0) {
  // 3D extruded shadow wall
  drawHex(ctx, cx, cy + depth, r, '#92400e', '#78350f', 4, morph);
  // Main golden honey fill
  const grad = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r * 1.1);
  grad.addColorStop(0, glow > 0 ? '#fef08a' : '#fde047');
  grad.addColorStop(0.55, '#f59e0b');
  grad.addColorStop(1, '#b45309');
  drawHex(ctx, cx, cy, r, grad, '#fef3c7', 5, morph);
  // Inner honey sheen
  drawHex(ctx, cx, cy, r * 0.72, 'rgba(255, 251, 235, 0.16)', 'rgba(254, 240, 138, 0.45)', 2.5, morph);
}

function drawBackground(ctx, time, warm = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (warm > 0.5) {
    g.addColorStop(0, '#1e1b4b');
    g.addColorStop(0.5, '#3b1d0a');
    g.addColorStop(1, '#1c1917');
  } else {
    g.addColorStop(0, '#0f172a');
    g.addColorStop(0.55, '#1e1b4b');
    g.addColorStop(1, '#171717');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Subtle floating hexagonal bokeh
  ctx.save();
  for (let i = 0; i < 12; i++) {
    const x = ((i * 197 + time * 18 * (i % 2 ? 1 : -1)) % (W + 200) + (W + 200)) % (W + 200) - 100;
    const y = ((i * 271 + Math.sin(time + i) * 35) % H + H) % H;
    const r = 34 + (i % 4) * 18;
    ctx.globalAlpha = 0.06 + (i % 3) * 0.025;
    drawHex(ctx, x, y, r, '#fbbf24', '#fde68a', 2, 1);
  }
  ctx.restore();
}

function drawBeeArchitect(ctx, cx, cy, scale, time, opts = {}) {
  const { glasses = true, capProgress = 0, proud = false, bob = 1 } = opts;
  ctx.save();
  const hoverY = Math.sin(time * 5.5) * 14 * bob;
  ctx.translate(cx, cy + hoverY);
  ctx.scale(scale, scale);

  // Translucent flapping wings
  const flap = Math.sin(time * 42) * 0.38;
  ctx.save();
  ctx.translate(-18, -58);
  ctx.rotate(-0.35 + flap);
  ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(-28, -36, 56, 30, -0.4, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(18, -58);
  ctx.rotate(0.35 - flap);
  ctx.fillStyle = 'rgba(224, 242, 254, 0.65)';
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(28, -36, 56, 30, 0.4, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();

  // Plump golden bee body (3D radial shading)
  const bodyGrad = ctx.createRadialGradient(-25, -20, 15, 0, 0, 110);
  bodyGrad.addColorStop(0, '#fef08a');
  bodyGrad.addColorStop(0.55, '#facc15');
  bodyGrad.addColorStop(1, '#ca8a04');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 108, 78, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#1c1917';
  ctx.stroke();

  // Bold black stripes clipped to body
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 105, 75, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(-52, -85, 24, 170);
  ctx.fillRect(-4, -85, 26, 170);
  ctx.fillRect(46, -85, 22, 170);
  ctx.restore();

  // Stinger
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.moveTo(106, -8);
  ctx.lineTo(132, 0);
  ctx.lineTo(106, 10);
  ctx.closePath();
  ctx.fill();

  // Cute eyes (left side facing viewer)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-68, -14, 16, 0, Math.PI * 2);
  ctx.arc(-34, -14, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-71, -14, 8, 0, Math.PI * 2);
  ctx.arc(-37, -14, 8, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (proud) {
    ctx.arc(-52, 12, 18, 0.1 * Math.PI, 0.9 * Math.PI);
  } else {
    ctx.arc(-52, 14, 13, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  ctx.stroke();

  // Tiny architect round glasses
  if (glasses) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(-68, -14, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-34, -14, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-47, -14);
    ctx.lineTo(-55, -14);
    ctx.stroke();
  }

  // Graduation cap dropping onto head!
  if (capProgress > 0) {
    const p = easeOutBack(clamp(capProgress));
    const capY = -240 * (1 - p) - 72;
    ctx.save();
    ctx.translate(-52, capY);
    ctx.rotate(-0.12);
    // Cap base
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-32, -8, 64, 22);
    // Mortarboard diamond
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(64, -10);
    ctx.lineTo(0, 12);
    ctx.lineTo(-64, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Gold tassel
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(48, -4);
    ctx.lineTo(54, 28);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(54, 30, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawTopTitle(ctx, text, subtitle = '') {
  ctx.save();
  ctx.textAlign = 'center';
  // Pill badge
  ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
  ctx.lineWidth = 3;
  const bw = 880, bh = subtitle ? 150 : 104;
  const bx = (W - bw) / 2, by = 88;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 28);
  ctx.fill();
  ctx.stroke();

  ctx.font = '900 48px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#fef08a';
  ctx.fillText(text, W / 2, by + 66);
  if (subtitle) {
    ctx.font = '700 30px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(subtitle, W / 2, by + 118);
  }
  ctx.restore();
}

// =========================================================================
// PART 1 — THE HOOK: Bee Architect + Graduation Cap + Honeycomb
// =========================================================================
function drawPart1(ctx, prog, time, sfx) {
  drawBackground(ctx, time, 0);
  sfx.setBuzz(true, 0.03);
  sfx.once('p1-pop', () => sfx.pop(0.24));
  if (prog > 0.62) sfx.once('p1-cap', () => sfx.capDrop(0.24));

  // Glowing 3D honeycomb cluster on right
  const r = 92;
  const dx = r * Math.sqrt(3);
  const dy = r * 1.5;
  const cells = [
    [760, 760], [760 + dx, 760],
    [760 - dx / 2, 760 + dy], [760 + dx / 2, 760 + dy],
    [760, 760 + dy * 2], [760 + dx, 760 + dy * 2],
  ];
  cells.forEach(([x, y], i) => {
    const enter = easeOutBack(clamp((prog * 4) - i * 0.12));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(enter, enter);
    draw3DHoneycombCell(ctx, 0, 0, r - 4, 18, 1, Math.sin(time * 3 + i) > 0.4 ? 1 : 0);
    ctx.restore();
  });

  // Bee Architect examining honeycomb
  const capProg = clamp((prog - 0.60) / 0.22);
  drawBeeArchitect(ctx, 360, 960, 1.55, time, { glasses: true, capProgress: capProg, proud: capProg > 0.5 });

  // Comic question marks
  if (prog > 0.25 && prog < 0.72) {
    ctx.save();
    ctx.font = '900 78px system-ui, sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('?', 210, 740 + Math.sin(time * 6) * 14);
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('?', 510, 700 + Math.cos(time * 5) * 14);
    ctx.restore();
  }

  drawTopTitle(ctx, 'Why Are Honeycombs Hexagons?', '🐝 BEES ARE ENGINEERS?!');
}

// =========================================================================
// PART 2 — THE MYSTERY: Circles, Squares, Triangles vs Hexagons + No Calculator
// =========================================================================
function drawPart2(ctx, prog, time, sfx) {
  drawBackground(ctx, time, 0);
  sfx.setBuzz(true, 0.022);

  drawTopTitle(ctx, 'SMARTEST SHAPE IN NATURE', 'Testing Circles • Squares • Triangles');

  // Top half: Circles leaving red wasted gaps
  const cY = 560;
  const cr = 74;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '800 32px system-ui, sans-serif';
  ctx.fillStyle = '#fca5a5';
  ctx.fillText('CIRCLES → WASTED GAPS ❌', W / 2, 415);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const cx = 340 + col * (cr * 2) + (row % 2 ? cr : 0);
      const cy = cY + row * (cr * 1.75);
      // Red gap warning behind
      if (col < 2 && row === 0) {
        ctx.fillStyle = `rgba(239, 68, 68, ${0.45 + 0.35 * Math.sin(time * 8)})`;
        ctx.beginPath();
        ctx.arc(cx + cr, cy + cr * 0.55, 22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, cr - 3, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();

  // Bottom half: Hexagons sliding into place with satisfying clicks!
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '800 36px system-ui, sans-serif';
  ctx.fillStyle = '#fde047';
  ctx.fillText('HEXAGONS → ZERO GAPS ✅', W / 2, 920);
  const hr = 82;
  const dx = hr * Math.sqrt(3);
  const dy = hr * 1.5;
  const hexPositions = [
    [W / 2 - dx, 1060], [W / 2, 1060], [W / 2 + dx, 1060],
    [W / 2 - dx / 2, 1060 + dy], [W / 2 + dx / 2, 1060 + dy],
    [W / 2, 1060 + dy * 2],
  ];
  hexPositions.forEach(([tx, ty], i) => {
    const startT = 0.18 + i * 0.085;
    const p = easeOutBack(clamp((prog - startT) / 0.14));
    if (prog >= startT) sfx.once(`p2-click-${i}`, () => sfx.click(540 + i * 75, 0.18));
    const offsetX = (i % 2 === 0 ? -1 : 1) * 420 * (1 - p);
    const offsetY = 180 * (1 - p);
    if (p > 0.01) {
      draw3DHoneycombCell(ctx, tx + offsetX, ty + offsetY, hr - 2, 14, 1, 0);
    }
  });
  ctx.restore();

  // Cartoon calculator crossed out at prog > 0.72
  if (prog > 0.70) {
    const p = easeOutBack(clamp((prog - 0.70) / 0.15));
    ctx.save();
    ctx.translate(850, 1410);
    ctx.scale(p, p);
    ctx.rotate(-0.15);
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-65, -80, 130, 160, 18);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#86efac';
    ctx.fillRect(-48, -60, 96, 36);
    // Big red X
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(-75, -75); ctx.lineTo(75, 75);
    ctx.moveTo(75, -75); ctx.lineTo(-75, 75);
    ctx.stroke();
    ctx.restore();
  }
}

// =========================================================================
// PART 3 — THE BIG REVEAL: Tessellation + Wax-Saving Meter
// =========================================================================
function drawPart3(ctx, prog, time, sfx) {
  drawBackground(ctx, time, 0);
  sfx.setBuzz(true, 0.02);
  if (prog > 0.45) sfx.once('p3-meter', () => sfx.meterChime(0.18));

  drawTopTitle(ctx, 'MAXIMUM PANTRY, MINIMUM WAX', 'Zero Wasted Energy 🍯');

  // Giant natural hexagonal puzzle
  const hr = 78;
  const dx = hr * Math.sqrt(3);
  const dy = hr * 1.5;
  let idx = 0;
  for (let row = 0; row < 3; row++) {
    const cols = row === 1 ? 4 : 3;
    const startX = W / 2 - ((cols - 1) * dx) / 2;
    for (let col = 0; col < cols; col++) {
      const cx = startX + col * dx;
      const cy = 540 + row * dy;
      const p = easeOutCubic(clamp((prog * 2.5) - idx * 0.05));
      if (p > 0.02) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(p, p);
        draw3DHoneycombCell(ctx, 0, 0, hr - 2, 14, 1, 0);
        ctx.restore();
      }
      idx++;
    }
  }

  // Animated Wax-Saving Meter card
  const meterP = easeOutCubic(clamp((prog - 0.32) / 0.45));
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(110, 1080, 860, 340, 30);
  ctx.fill(); ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = '900 38px system-ui, sans-serif';
  ctx.fillStyle = '#fef08a';
  ctx.fillText('WAX-SAVING METER', 160, 1150);

  // Comparison bars
  const bars = [
    { label: 'Triangles', pct: 0.58, col: '#f87171', val: 'HIGH WAX' },
    { label: 'Squares', pct: 0.74, col: '#fb923c', val: 'MEDIUM' },
    { label: 'Hexagons', pct: 0.98, col: '#4ade80', val: 'BEST! -18% WAX' },
  ];
  bars.forEach((b, i) => {
    const y = 1205 + i * 74;
    ctx.font = '700 28px system-ui, sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(b.label, 160, y + 28);
    // Track
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.roundRect(350, y, 560, 38, 19);
    ctx.fill();
    // Fill
    ctx.fillStyle = b.col;
    ctx.beginPath();
    ctx.roundRect(350, y, 560 * b.pct * meterP, 38, 19);
    ctx.fill();
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.fillStyle = '#0f172a';
    if (meterP > 0.5) ctx.fillText(b.val, 372, y + 27);
  });
  ctx.restore();
}

// =========================================================================
// PART 4 — THE SCIENCE TWIST: Soft Warm Wax Circles -> Hexagons!
// =========================================================================
function drawPart4(ctx, prog, time, sfx) {
  const morph = easeInOut(clamp((prog - 0.42) / 0.40));
  drawBackground(ctx, time, morph);
  sfx.setBuzz(true, 0.025);
  if (prog > 0.42) sfx.once('p4-reveal', () => sfx.waxReveal(0.22));

  drawTopTitle(
    ctx,
    morph < 0.5 ? 'STEP 1: ROUND WAX CELLS' : 'STEP 2: WARM WAX MORPHS!',
    morph < 0.5 ? 'Bees build soft circular tubes…' : 'Physics & heat pull walls into 120° Hexagons ✨'
  );

  // Dramatic zoom-in as wax warms
  const zoom = 1 + morph * 0.22;
  ctx.save();
  ctx.translate(W / 2, 920);
  ctx.scale(zoom, zoom);

  // Warm amber heat glow behind cells
  if (morph > 0.05) {
    const glow = ctx.createRadialGradient(0, 0, 40, 0, 0, 420);
    glow.addColorStop(0, `rgba(251, 146, 60, ${0.42 * morph})`);
    glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 420, 0, Math.PI * 2);
    ctx.fill();
  }

  const r = 104;
  const dx = r * Math.sqrt(3);
  const dy = r * 1.5;
  const pts = [
    [0, 0],
    [-dx, 0], [dx, 0],
    [-dx / 2, -dy], [dx / 2, -dy],
    [-dx / 2, dy], [dx / 2, dy],
  ];
  pts.forEach(([x, y]) => {
    draw3DHoneycombCell(ctx, x, y, r - 2, 16, morph, morph);
  });
  ctx.restore();

  // Small worker bee hovering near the cells
  drawBeeArchitect(ctx, 210 + Math.sin(time * 2) * 35, 1340, 0.85, time, { glasses: false, capProgress: 0 });
}

// =========================================================================
// PART 5 — THE PAYOFF: Giant Honeycomb + Proud Bee Architect ($0 Debt!)
// =========================================================================
function drawPart5(ctx, prog, time, sfx) {
  drawBackground(ctx, time, 0.7);
  sfx.setBuzz(true, 0.025);
  if (prog > 0.58) sfx.once('p5-pop', () => sfx.pop(0.24));

  drawTopTitle(ctx, 'MASTERPIECE OF NATURE', 'Wings • Teamwork • Zero Debt');

  // Pull-back giant glistening honeycomb wall
  const pull = 1.18 - 0.24 * easeOutCubic(prog);
  ctx.save();
  ctx.translate(W / 2, 860);
  ctx.scale(pull, pull);
  const r = 74;
  const dx = r * Math.sqrt(3);
  const dy = r * 1.5;
  for (let row = -2; row <= 2; row++) {
    for (let col = -3; col <= 3; col++) {
      const x = col * dx + (Math.abs(row) % 2 ? dx / 2 : 0);
      const y = row * dy;
      draw3DHoneycombCell(ctx, x, y, r - 2, 12, 1, Math.sin(time * 3 + row + col) > 0.5 ? 1 : 0);
    }
  }
  ctx.restore();

  // Proud Bee Architect posing in foreground
  drawBeeArchitect(ctx, W / 2, 1180, 1.85, time, { glasses: true, capProgress: 1, proud: true });

  // "$0 STUDENT LOAN DEBT" playful stamp
  if (prog > 0.55) {
    const p = easeOutBack(clamp((prog - 0.55) / 0.18));
    ctx.save();
    ctx.translate(W / 2, 1465);
    ctx.scale(p, p);
    ctx.rotate(-0.04);
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#dcfce7';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-340, -50, 680, 100, 24);
    ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = '900 40px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('$0 STUDENT LOAN DEBT 🎓', 0, 14);
    ctx.restore();
  }
}

// =========================================================================
// PART 6 — THE ENDING: Honeycomb Transforms into Mr. Syn Branded Logo
// =========================================================================
function drawPart6(ctx, prog, time, sfx) {
  drawBackground(ctx, time, 0);
  sfx.setBuzz(false);
  if (prog > 0.35) sfx.once('p6-outro', () => sfx.outroSting(0.22));

  const p = easeOutBack(clamp(prog / 0.45));
  ctx.save();
  ctx.translate(W / 2, 820);
  ctx.scale(p, p);

  // Outer glowing hexagonal emblem
  const glow = ctx.createRadialGradient(0, 0, 40, 0, 0, 320);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.45)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 320, 0, Math.PI * 2);
  ctx.fill();

  draw3DHoneycombCell(ctx, 0, 0, 220, 24, 1, 1);
  drawHex(ctx, 0, 0, 178, '#0f172a', '#fbbf24', 8, 1);

  ctx.textAlign = 'center';
  ctx.font = '900 76px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#fef08a';
  ctx.fillText('Mr. Syn', 0, 26);
  ctx.restore();

  // Branded outro text
  const textP = easeOutCubic(clamp((prog - 0.25) / 0.3));
  ctx.save();
  ctx.globalAlpha = textP;
  ctx.textAlign = 'center';
  ctx.font = '800 50px system-ui, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('Stay curious with… Mr. Syn!', W / 2, 1180);

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 260, 1245, 520, 86, 43);
  ctx.fill();
  ctx.font = '900 36px system-ui, sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.fillText('FOLLOW FOR MORE 🐝✨', W / 2, 1301);
  ctx.restore();
}

export function renderHoneycombFrame(ctx, partIndex, prog, time, sfx) {
  ctx.save();
  switch (partIndex) {
    case 0: drawPart1(ctx, prog, time, sfx); break;
    case 1: drawPart2(ctx, prog, time, sfx); break;
    case 2: drawPart3(ctx, prog, time, sfx); break;
    case 3: drawPart4(ctx, prog, time, sfx); break;
    case 4: drawPart5(ctx, prog, time, sfx); break;
    default: drawPart6(ctx, prog, time, sfx); break;
  }
  ctx.restore();
}
