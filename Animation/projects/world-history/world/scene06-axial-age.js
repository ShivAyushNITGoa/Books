/**
 * SCENE 06 — Iron Age, Axial Age & Persian Empire (Dedicated Map-Overlay Scene Module)
 */
export const SCENE_06_CALLOUTS = [{"x":0.54,"y":0.41,"label":"ATHENS · PHILOSOPHY"},{"x":0.69,"y":0.48,"label":"BUDDHA & MAHAVIRA"},{"x":0.78,"y":0.42,"label":"CONFUCIUS & LAOZI"}];

export function drawScene06(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillRect(0, h - 12, w, 12);

  // Persian Royal Road (Sardis -> Susa -> Persepolis) & Axial Age philosophical arc
  ctx.save();
  ctx.strokeStyle = 'rgba(234, 179, 8, 0.85)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([10, 6]);
  ctx.lineDashOffset = -t * 26;
  ctx.beginPath();
  ctx.moveTo(w * 0.54, h * 0.41);
  ctx.lineTo(w * 0.60, h * 0.44);
  ctx.lineTo(w * 0.69, h * 0.48);
  ctx.lineTo(w * 0.78, h * 0.42);
  ctx.stroke();
  ctx.restore();

  ctx.font = '700 11px Inter, system-ui, sans-serif';
  SCENE_06_CALLOUTS.forEach((c, idx) => {
    const cx = w * c.x, cy = h * c.y;
    const tw = ctx.measureText(c.label).width + 18;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.80)';
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.roundRect(cx - tw / 2, cy - 26, tw, 20, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center';
    ctx.fillText(c.label, cx, cy - 12);
    const r = 8 + ((t * 26 + idx * 12) % 32);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#eab308'; ctx.globalAlpha = Math.max(0, 1 - r / 40); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fillStyle = '#eab308'; ctx.fill();
  });
}
