/**
 * SCENE 08 — Afro-Eurasian Golden Ages (Dedicated Map-Overlay Scene Module)
 */
export const SCENE_08_CALLOUTS = [{"x":0.59,"y":0.44,"label":"BAGHDAD · HOUSE OF WISDOM"},{"x":0.79,"y":0.42,"label":"TANG & SONG INVENTIONS"},{"x":0.47,"y":0.53,"label":"GHANA & MALI GOLD"}];

export function drawScene08(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillRect(0, h - 12, w, 12);

  // Indian Ocean Monsoon Trade + Trans-Saharan Gold Route
  ctx.save();
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.82)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -t * 28;
  ctx.beginPath();
  ctx.moveTo(w * 0.59, h * 0.44); ctx.lineTo(w * 0.69, h * 0.54); ctx.lineTo(w * 0.78, h * 0.55); ctx.lineTo(w * 0.79, h * 0.42);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
  ctx.beginPath();
  ctx.moveTo(w * 0.47, h * 0.53); ctx.lineTo(w * 0.49, h * 0.44); ctx.lineTo(w * 0.55, h * 0.45);
  ctx.stroke();
  ctx.restore();

  ctx.font = '700 11px Inter, system-ui, sans-serif';
  SCENE_08_CALLOUTS.forEach((c, idx) => {
    const cx = w * c.x, cy = h * c.y;
    const tw = ctx.measureText(c.label).width + 18;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.80)';
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.roundRect(cx - tw / 2, cy - 26, tw, 20, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center';
    ctx.fillText(c.label, cx, cy - 12);
    const r = 8 + ((t * 26 + idx * 12) % 32);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#06b6d4'; ctx.globalAlpha = Math.max(0, 1 - r / 40); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fillStyle = '#06b6d4'; ctx.fill();
  });
}
