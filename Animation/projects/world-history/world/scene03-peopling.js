/**
 * SCENE 03 — Homo Sapiens & Global Peopling (Dedicated Map-Overlay Scene Module)
 */
export const SCENE_03_CALLOUTS = [{"x":0.54,"y":0.56,"label":"AFRICA · 300,000 BP"},{"x":0.84,"y":0.72,"label":"AUSTRALIA · 65,000 BP"},{"x":0.22,"y":0.34,"label":"BERINGIA → AMERICAS"}];

export function drawScene03(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillRect(0, h - 12, w, 12);

  // Animated Out-of-Africa migration arcs (East Africa -> Asia -> Australia & Beringia -> Americas)
  const paths = [
    [[0.55, 0.54], [0.60, 0.48], [0.70, 0.49], [0.83, 0.70]],
    [[0.55, 0.54], [0.53, 0.37], [0.49, 0.34]],
    [[0.60, 0.48], [0.75, 0.34], [0.92, 0.25]],
    [[0.08, 0.25], [0.20, 0.34], [0.28, 0.56], [0.32, 0.76]]
  ];
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.78)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -t * 28;
  paths.forEach(pts => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(w * x, h * y);
      else ctx.lineTo(w * x, h * y);
    });
    ctx.stroke();
  });
  ctx.restore();

  ctx.font = '700 11px Inter, system-ui, sans-serif';
  SCENE_03_CALLOUTS.forEach((c, idx) => {
    const cx = w * c.x, cy = h * c.y;
    const tw = ctx.measureText(c.label).width + 18;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.80)';
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.roundRect(cx - tw / 2, cy - 26, tw, 20, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center';
    ctx.fillText(c.label, cx, cy - 12);
    const r = 8 + ((t * 26 + idx * 12) % 32);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#fb923c'; ctx.globalAlpha = Math.max(0, 1 - r / 40); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fillStyle = '#fb923c'; ctx.fill();
  });
}
