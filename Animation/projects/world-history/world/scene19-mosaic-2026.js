/**
 * SCENE 19 — Mosaic of Civilizations (Dec 2026) (Dedicated Map-Overlay Scene Module)
 */
export const SCENE_19_CALLOUTS = [{"x":0.5,"y":0.3,"label":"195+ SOVEREIGN NATIONS · DEC 2026"}];

export function drawScene19(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillRect(0, h - 12, w, 12);

  // Global 2026 constellation network linking all 6 inhabited continents
  const hubs = [[0.24,0.38],[0.34,0.68],[0.51,0.35],[0.55,0.58],[0.71,0.46],[0.86,0.72]];
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 6]);
  ctx.lineDashOffset = -t * 24;
  for (let i = 0; i < hubs.length; i++) {
    const [x1, y1] = hubs[i], [x2, y2] = hubs[(i + 1) % hubs.length];
    ctx.beginPath(); ctx.moveTo(w * x1, h * y1); ctx.lineTo(w * x2, h * y2); ctx.stroke();
  }
  ctx.restore();

  ctx.font = '700 11px Inter, system-ui, sans-serif';
  SCENE_19_CALLOUTS.forEach((c, idx) => {
    const cx = w * c.x, cy = h * c.y;
    const tw = ctx.measureText(c.label).width + 18;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.80)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.roundRect(cx - tw / 2, cy - 26, tw, 20, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center';
    ctx.fillText(c.label, cx, cy - 12);
    const r = 8 + ((t * 26 + idx * 12) % 32);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#38bdf8'; ctx.globalAlpha = Math.max(0, 1 - r / 40); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fillStyle = '#38bdf8'; ctx.fill();
  });
}
