/**
 * SCENE 05 — Writing, Bronze Age & Collapse (Dedicated Map-Overlay Scene Module)
 */
export const SCENE_05_CALLOUTS = [{"x":0.59,"y":0.44,"label":"SUMER · CUNEIFORM 3200 BCE"},{"x":0.55,"y":0.47,"label":"EGYPT · NILE"},{"x":0.67,"y":0.46,"label":"INDUS VALLEY"}];

export function drawScene05(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillRect(0, h - 12, w, 12);

  // Animated Bronze Age tin, copper & lapis lazuli trade network (Egypt <-> Sumer <-> Indus <-> Crete)
  const links = [
    [[0.55, 0.47], [0.59, 0.44], [0.67, 0.46]],
    [[0.53, 0.42], [0.56, 0.41], [0.59, 0.44]]
  ];
  ctx.save();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.78)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([7, 5]);
  ctx.lineDashOffset = -t * 24;
  links.forEach(pts => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(w * x, h * y) : ctx.lineTo(w * x, h * y)));
    ctx.stroke();
  });
  ctx.restore();

  ctx.font = '700 11px Inter, system-ui, sans-serif';
  SCENE_05_CALLOUTS.forEach((c, idx) => {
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
