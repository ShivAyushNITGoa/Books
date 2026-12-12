/**
 * SCENE 09 — Mongol Empire & Pax Mongolica (Dedicated Map-Overlay Scene Module)
 */
export const SCENE_09_CALLOUTS = [{"x":0.74,"y":0.35,"label":"KARAKORUM · MONGOL CORE"},{"x":0.62,"y":0.39,"label":"PAX MONGOLICA RELAY"}];

export function drawScene09(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillRect(0, h - 12, w, 12);

  // Sweeping Mongol Yam postal relay & expansion arcs radiating from Karakorum
  const vectors = [
    [[0.74, 0.35], [0.62, 0.37], [0.54, 0.34]],
    [[0.74, 0.35], [0.64, 0.43], [0.58, 0.44]],
    [[0.74, 0.35], [0.79, 0.41], [0.81, 0.46]]
  ];
  ctx.save();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([10, 6]);
  ctx.lineDashOffset = -t * 34;
  vectors.forEach(pts => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(w * x, h * y) : ctx.lineTo(w * x, h * y)));
    ctx.stroke();
  });
  ctx.restore();

  ctx.font = '700 11px Inter, system-ui, sans-serif';
  SCENE_09_CALLOUTS.forEach((c, idx) => {
    const cx = w * c.x, cy = h * c.y;
    const tw = ctx.measureText(c.label).width + 18;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.80)';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.roundRect(cx - tw / 2, cy - 26, tw, 20, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center';
    ctx.fillText(c.label, cx, cy - 12);
    const r = 8 + ((t * 26 + idx * 12) % 32);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#f59e0b'; ctx.globalAlpha = Math.max(0, 1 - r / 40); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fillStyle = '#f59e0b'; ctx.fill();
  });
}
