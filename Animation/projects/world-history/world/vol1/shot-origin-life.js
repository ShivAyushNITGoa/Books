// Standalone high-detail 2D visual module for Volume 1 · Chapter 1 · Part 9 (3.8–2.4 Ga — Origin of Life & Cyanobacteria)
export function drawOriginLifeWorld2D(ctx, W, H, t, prog) {
  // Primordial ocean shifts from iron-rich deep teal to oxygen-bright cyan-blue
  const ox = Math.max(0, (prog - 0.45) / 0.55);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, ox > 0.3 ? '#0284c7' : '#0f766e');
  g.addColorStop(0.48, '#0c4a6e');
  g.addColorStop(1, '#020617');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Animated ocean surface wave crest
  ctx.fillStyle = 'rgba(186,230,253,0.16)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let x = 0; x <= W; x += 24) {
    ctx.lineTo(x, 22 + Math.sin(x * 0.012 + t * 2.2) * 8);
  }
  ctx.lineTo(W, 0);
  ctx.fill();

  // Caustic sunbeams piercing into the primordial ocean
  for (let i = 0; i < 7; i++) {
    const rx = W * (0.10 + i * 0.13) + Math.sin(t * 0.65 + i) * 34;
    const rg = ctx.createLinearGradient(rx, 0, rx + 90, H * 0.78);
    rg.addColorStop(0, `rgba(186,230,253,${0.14 + ox * 0.12})`);
    rg.addColorStop(1, 'rgba(186,230,253,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(rx - 28, 0); ctx.lineTo(rx + 44, 0);
    ctx.lineTo(rx + 165, H * 0.80); ctx.lineTo(rx - 65, H * 0.80);
    ctx.fill();
  }

  // Volcanic seafloor ridge
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(0, H); ctx.lineTo(0, H * 0.84);
  for (let x = 0; x <= W; x += 40) {
    ctx.lineTo(x, H * 0.84 + Math.sin(x * 0.018) * 10);
  }
  ctx.lineTo(W, H); ctx.fill();

  // 5 Black-Smoker Hydrothermal Vent Chimneys with mineral plumes
  const vents = [0.14, 0.32, 0.50, 0.68, 0.86].map((f) => W * f);
  vents.forEach((vx, idx) => {
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(vx - 44, H * 0.88); ctx.lineTo(vx - 14, H * 0.65);
    ctx.lineTo(vx + 14, H * 0.65); ctx.lineTo(vx + 44, H * 0.88);
    ctx.fill();
    // Glowing mineral throat
    ctx.fillStyle = '#f97316';
    ctx.beginPath(); ctx.ellipse(vx, H * 0.66, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
    // Convective mineral-rich plume
    for (let k = 0; k < 12; k++) {
      const py = H * 0.65 - ((t * 58 + k * 26 + idx * 37) % (H * 0.46));
      const px = vx + Math.sin(t * 2.2 + k + idx) * 20;
      const a = Math.max(0, 0.36 - (H * 0.65 - py) / (H * 0.48));
      ctx.fillStyle = `rgba(249,115,22,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(px, py, 9 + k * 2.1, 0, Math.PI * 2); ctx.fill();
    }
  });

  // 16 Emerald Cyanobacteria Stromatolite Mounds + O2 Bubble Curtains
  for (let i = 0; i < 16; i++) {
    const sx = W * (0.05 + i * 0.06), sy = H * 0.84;
    ctx.fillStyle = ox > 0.2 ? '#10b981' : '#047857';
    ctx.beginPath(); ctx.ellipse(sx, sy, 26, 14 + (i % 3) * 6, 0, Math.PI, 0); ctx.fill();
    const bCount = ox > 0.2 ? 4 : 2;
    for (let b = 0; b < bCount; b++) {
      const by = sy - 12 - ((t * 72 + i * 43 + b * 88) % (H * 0.80));
      const bx = sx + Math.sin(t * 3 + i + b) * 14;
      ctx.strokeStyle = `rgba(167,243,208,${0.55 + ox * 0.4})`; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(bx, by, 3.5 + (b % 2) * 2.8, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // Dividing Lipid-Bilayer Protocells with glowing RNA cores (mitosis)
  for (let c = 0; c < 7; c++) {
    const cx = W * (0.12 + c * 0.125) + Math.cos(t * 0.9 + c) * 22;
    const cy = H * (0.32 + (c % 2) * 0.15) + Math.sin(t * 1.1 + c) * 16;
    const sep = Math.abs(Math.sin(t * 0.85 + c)) * 20;
    ctx.strokeStyle = 'rgba(56,189,248,0.9)'; ctx.lineWidth = 2.4;
    ctx.fillStyle = 'rgba(16,185,129,0.26)';
    [-1, 1].forEach((dir) => {
      const x = cx + dir * sep * 0.5;
      ctx.beginPath(); ctx.arc(x, cy, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(x, cy, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(16,185,129,0.26)';
    });
  }
}
