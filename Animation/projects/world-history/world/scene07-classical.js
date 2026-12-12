/**
 * SCENE 07 — Classical Empires (Dedicated Map-Overlay Scene Module)
 */
export const SCENE_07_CALLOUTS = [{"x":0.51,"y":0.39,"label":"ROMAN EMPIRE"},{"x":0.69,"y":0.48,"label":"MAURYAN EMPIRE"},{"x":0.78,"y":0.42,"label":"QIN & HAN SILK ROAD"}];

export function drawScene07(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillRect(0, h - 12, w, 12);

  // Classical Silk Road (Rome <-> India <-> Han China) + Teotihuacan/Maya Western Hemisphere beacon
  ctx.save();
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.82)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([9, 5]);
  ctx.lineDashOffset = -t * 30;
  ctx.beginPath();
  ctx.moveTo(w * 0.51, h * 0.39);
  ctx.lineTo(w * 0.60, h * 0.42);
  ctx.lineTo(w * 0.69, h * 0.44);
  ctx.lineTo(w * 0.78, h * 0.42);
  ctx.stroke();
  ctx.restore();

  ctx.font = '700 11px Inter, system-ui, sans-serif';
  SCENE_07_CALLOUTS.forEach((c, idx) => {
    const cx = w * c.x, cy = h * c.y;
    const tw = ctx.measureText(c.label).width + 18;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.80)';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.roundRect(cx - tw / 2, cy - 26, tw, 20, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center';
    ctx.fillText(c.label, cx, cy - 12);
    const r = 8 + ((t * 26 + idx * 12) % 32);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ef4444'; ctx.globalAlpha = Math.max(0, 1 - r / 40); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fillStyle = '#ef4444'; ctx.fill();
  });
}
