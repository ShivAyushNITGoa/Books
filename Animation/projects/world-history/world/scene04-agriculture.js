/**
 * SCENE 04 — END OF THE ICE AGE & ORIGINS OF AGRICULTURE (High-Detail 2D World)
 * Synced to audio/vo-04.mp3:
 *   0.00–0.30  Receding Glacier & Mountain Meltwater Dawn
 *   0.30–0.65  Fertile River Valley, Shimmering Reflections & Swaying Golden Wheat/Rice/Maize
 *   0.65–1.00  First Mud-Brick Villages, Terraced Ziggurat & Rising Hearth Smoke
 */
function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export function drawScene04Agriculture(ctx, w, h, t, progress) {
  ctx.clearRect(0, 0, w, h);
  const warm = smoothstep(0.05, 0.35, progress);
  const village = smoothstep(0.45, 0.72, progress);

  // Dawn sky warming from glacial blue to golden harvest sunset
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.56);
  sky.addColorStop(0, warm > 0.5 ? '#1e3a8a' : '#0f172a');
  sky.addColorStop(0.6, warm > 0.5 ? '#ea580c' : '#38bdf8');
  sky.addColorStop(1, '#fde68a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.56);

  // Rising sun with atmospheric halo
  const sunY = h * (0.48 - warm * 0.08);
  const halo = ctx.createRadialGradient(w * 0.5, sunY, 10, w * 0.5, sunY, 150);
  halo.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
  halo.addColorStop(0.4, 'rgba(251, 191, 36, 0.35)');
  halo.addColorStop(1, 'transparent');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(w * 0.5, sunY, 150, 0, Math.PI * 2); ctx.fill();

  // Distant snow-capped mountains (receding glaciers)
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.54);
  ctx.lineTo(w * 0.14, h * 0.38); ctx.lineTo(w * 0.28, h * 0.50);
  ctx.lineTo(w * 0.44, h * 0.36); ctx.lineTo(w * 0.62, h * 0.50);
  ctx.lineTo(w * 0.80, h * 0.39); ctx.lineTo(w, h * 0.52);
  ctx.lineTo(w, h * 0.58); ctx.lineTo(0, h * 0.58);
  ctx.fill();

  // Fertile valley floor
  const land = ctx.createLinearGradient(0, h * 0.52, 0, h);
  land.addColorStop(0, '#92400e');
  land.addColorStop(0.5, '#78350f');
  land.addColorStop(1, '#451a03');
  ctx.fillStyle = land;
  ctx.fillRect(0, h * 0.52, w, h * 0.48);

  // Winding Tigris/Euphrates/Nile river with animated sun shimmer
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.moveTo(w * 0.46, h * 0.52);
  ctx.quadraticCurveTo(w * 0.34, h * 0.74, w * 0.41, h);
  ctx.lineTo(w * 0.59, h);
  ctx.quadraticCurveTo(w * 0.51, h * 0.74, w * 0.54, h * 0.52);
  ctx.fill();
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const ry = h * (0.56 + i * 0.036);
    const rx = w * 0.48 + Math.sin(t * 2 + i) * 14;
    ctx.beginPath(); ctx.moveTo(rx - 18, ry); ctx.lineTo(rx + 18, ry); ctx.stroke();
  }

  // Mud-brick Ziggurat & early river village (fades in with village beat)
  if (village > 0.01) {
    ctx.save();
    ctx.globalAlpha = village;
    ctx.fillStyle = '#451a03';
    ctx.fillRect(w * 0.66, h * 0.46, 150, 36);
    ctx.fillRect(w * 0.68, h * 0.41, 110, 32);
    ctx.fillRect(w * 0.705, h * 0.365, 62, 28);
    // Village huts with warm torchlight windows
    for (let i = 0; i < 4; i++) {
      const hx = w * (0.58 + i * 0.09);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(hx, h * 0.53, 34, 22);
      ctx.fillStyle = `rgba(253, 224, 71, ${0.65 + 0.3 * Math.sin(t * 5 + i)})`;
      ctx.fillRect(hx + 12, h * 0.545, 8, 8);
    }
    // Migratory birds gliding across the golden sunset sky
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.72)';
    ctx.lineWidth = 2;
    for (let b = 0; b < 5; b++) {
      const bx = ((t * 42 + b * 190) % (w + 100)) - 50;
      const by = h * (0.18 + (b % 3) * 0.05) + Math.sin(t * 2.5 + b) * 6;
      const wing = Math.sin(t * 6 + b) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 10, by + wing); ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 10, by + wing);
      ctx.stroke();
    }
    // Rising hearth smoke
    for (let s = 0; s < 6; s++) {
      const sy = h * 0.35 - ((t * 24 + s * 18) % 95);
      ctx.beginPath();
      ctx.arc(w * 0.735 + Math.sin(t + s) * 12, sy, 8 + s * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 237, 213, 0.24)';
      ctx.fill();
    }
    ctx.restore();
  }

  // Foreground swaying golden wheat stalks
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.2;
  for (let x = 16; x < w * 0.38; x += 12) {
    const sway = Math.sin(t * 2.2 + x * 0.05) * 7;
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.quadraticCurveTo(x + sway, h * 0.87, x + sway * 1.4, h * 0.77);
    ctx.stroke();
  }
}
