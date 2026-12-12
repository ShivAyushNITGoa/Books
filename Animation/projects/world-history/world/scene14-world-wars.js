/**
 * SCENE 14 — World Wars & Atomic Age (Dedicated Map-Overlay Scene Module)
 */
export const SCENE_14_CALLOUTS = [{"x":0.52,"y":0.35,"label":"EUROPEAN THEATER · 1914–1945"},{"x":0.84,"y":0.43,"label":"PACIFIC THEATER"},{"x":0.28,"y":0.39,"label":"UNITED NATIONS · 1945"}];

export function drawScene14(ctx, w, h, t) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillRect(0, h - 12, w, 12);

  // Rotating radar sweep over European & Pacific theaters
  [[0.52, 0.35], [0.84, 0.43]].forEach(([rx, ry]) => {
    const cx = w * rx, cy = h * ry;
    ctx.save();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(t * 2.2) * 46, cy + Math.sin(t * 2.2) * 46);
    ctx.stroke();
    ctx.restore();
  });

  ctx.font = '700 11px Inter, system-ui, sans-serif';
  SCENE_14_CALLOUTS.forEach((c, idx) => {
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
