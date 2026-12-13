/**
 * HIGH-DETAIL 2D MODERN WORLDS — SCENE 13 (Industrial Revolution) & SCENE 17 (Clean Energy)
 */
export function drawScene13Industrial(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#1e293b'); grad.addColorStop(0.55, '#9a3412'); grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);

  // Factory chimneys & billowing animated smoke
  [0.12, 0.58, 0.86].forEach((fx, idx) => {
    const cx = w * fx;
    ctx.fillStyle = '#0f172a'; ctx.fillRect(cx, h * 0.46, 28, h * 0.28);
    for (let p = 0; p < 6; p++) {
      const py = h * 0.45 - ((t * 34 + p * 26 + idx * 17) % 140);
      ctx.beginPath(); ctx.arc(cx + 14 + (h * 0.45 - py) * 0.35, py, 10 + p * 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(203, 213, 225, 0.22)'; ctx.fill();
    }
  });

  // Interlocking brass gears
  const drawGear = (cx, cy, r, teeth, rot, col) => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.strokeStyle = col; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * (r - 8), Math.sin(a) * (r - 8));
      ctx.lineTo(Math.cos(a) * (r + 16), Math.sin(a) * (r + 16)); ctx.stroke();
    }
    ctx.restore();
  };
  drawGear(w * 0.25, h * 0.48, 72, 12, t * 0.6, '#d97706');
  drawGear(w * 0.36, h * 0.56, 52, 10, -t * 0.85, '#f59e0b');
  drawGear(w * 0.75, h * 0.44, 86, 14, t * 0.45, '#b45309');

  // Viaduct, pillars & illuminated steam express
  ctx.fillStyle = '#0f172a'; ctx.fillRect(0, h * 0.74, w, 14);
  for (let px = 40; px < w; px += 120) ctx.fillRect(px, h * 0.75, 18, h * 0.25);
  const tx = ((t * 155) % (w + 260)) - 200;
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(tx, h * 0.68, 165, 32);
  const beam = ctx.createLinearGradient(tx + 165, h * 0.70, tx + 320, h * 0.70);
  beam.addColorStop(0, 'rgba(254, 240, 138, 0.58)'); beam.addColorStop(1, 'transparent');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(tx + 165, h * 0.69); ctx.lineTo(tx + 320, h * 0.64); ctx.lineTo(tx + 320, h * 0.75); ctx.fill();

  // Telegraph wire & electric Morse-code pulse zipping across the industrial sky
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, h * 0.24); ctx.quadraticCurveTo(w * 0.5, h * 0.29, w, h * 0.24); ctx.stroke();
  const px = (t * 280) % w;
  ctx.beginPath(); ctx.arc(px, h * 0.265, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#38bdf8'; ctx.fill();
}

export function drawScene17CleanEnergy(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0c4a6e'); grad.addColorStop(0.55, '#0284c7'); grad.addColorStop(1, '#064e3b');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);

  // Wind turbines with blinking red aviation beacons
  [0.20, 0.48, 0.76].forEach((fx, idx) => {
    const cx = w * fx, cy = h * 0.42;
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, h * 0.78); ctx.stroke();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * (1.8 + idx * 0.25));
    for (let b = 0; b < 3; b++) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -80); ctx.stroke();
    }
    ctx.restore();
    if (Math.sin(t * 4 + idx) > 0) {
      ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444'; ctx.fill();
    }
  });

  // Solar farm with specular sheen & rising green energy particles
  ctx.fillStyle = '#0f172a'; ctx.fillRect(0, h * 0.76, w, h * 0.24);
  for (let x = 36; x < w - 40; x += 88) {
    ctx.fillStyle = '#0ea5e9'; ctx.fillRect(x, h * 0.80, 68, 34);
    ctx.fillStyle = 'rgba(255,255,255,0.24)'; ctx.fillRect(x + 4, h * 0.82, 60, 6);
  }
  for (let i = 0; i < 28; i++) {
    const px = (i * 83) % w;
    const py = h * 0.76 - ((t * 46 + i * 31) % (h * 0.52));
    ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(52, 211, 153, 0.7)'; ctx.fill();
  }

  // Grid-scale battery storage bank with animated charge bars
  for (let b = 0; b < 3; b++) {
    const bx = w * 0.80 + b * 44, by = h * 0.67;
    ctx.fillStyle = '#1e293b'; ctx.fillRect(bx, by, 34, 46);
    const lvl = 0.45 + 0.45 * Math.sin(t * 2 + b);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(bx + 5, by + 40 - lvl * 32, 24, lvl * 32);
  }
}
