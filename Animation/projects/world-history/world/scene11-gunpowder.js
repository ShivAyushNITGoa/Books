/**
 * SCENE 11 — Gunpowder Empires of Eurasia (Dedicated Map-Overlay Scene Module)
 */
export const SCENE_11_CALLOUTS = [{"x":0.56,"y":0.4,"label":"OTTOMAN ISTANBUL"},{"x":0.62,"y":0.44,"label":"SAFAVID ISFAHAN"},{"x":0.69,"y":0.47,"label":"MUGHAL · MARATHA · SIKH"},{"x":0.79,"y":0.42,"label":"MING & QING CHINA"}];

export function drawScene11(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillRect(0, h - 12, w, 12);

  // Eurasian Gunpowder Empires overland & maritime trade corridor
  ctx.save();
  ctx.strokeStyle = 'rgba(234, 88, 12, 0.85)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([9, 5]);
  ctx.lineDashOffset = -t * 28;
  ctx.beginPath();
  ctx.moveTo(w * 0.56, h * 0.40);
  ctx.lineTo(w * 0.62, h * 0.44);
  ctx.lineTo(w * 0.69, h * 0.47);
  ctx.lineTo(w * 0.79, h * 0.42);
  ctx.stroke();
  ctx.restore();

  ctx.font = '700 11px Inter, system-ui, sans-serif';
  SCENE_11_CALLOUTS.forEach((c, idx) => {
    const cx = w * c.x, cy = h * c.y;
    const tw = ctx.measureText(c.label).width + 18;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.80)';
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.roundRect(cx - tw / 2, cy - 26, tw, 20, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center';
    ctx.fillText(c.label, cx, cy - 12);
    const r = 8 + ((t * 26 + idx * 12) % 32);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ea580c'; ctx.globalAlpha = Math.max(0, 1 - r / 40); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fillStyle = '#ea580c'; ctx.fill();
  });
}
