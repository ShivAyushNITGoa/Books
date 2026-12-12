/**
 * CINEMATIC 2D SHOT OVERLAYS FOR ALL 9 LIVE 50m MAP SCENES (3, 5, 6, 7, 8, 9, 11, 14, 19)
 */
export function drawMapShotOverlay(ctx, w, h, sceneId, t) {
  ctx.clearRect(0, 0, w, h);
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.0);

  // Subtle cinema letterbox framing
  ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillRect(0, h - 12, w, 12);

  if (sceneId === 3) {
    for (let i = 0; i < 36; i++) {
      const x = ((i * 89 + t * 44) % w);
      const y = h * 0.28 + Math.sin(i + t) * h * 0.22;
      ctx.beginPath(); ctx.arc(x, y, 2.5 + (i % 3), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(251, 146, 60, ${0.45 + pulse * 0.35})`; ctx.fill();
    }
  } else if (sceneId === 5 || sceneId === 6 || sceneId === 7 || sceneId === 8) {
    const beacons = [[0.58, 0.44], [0.69, 0.48], [0.78, 0.41], [0.51, 0.38]];
    beacons.forEach(([bx, by], idx) => {
      const r = 10 + ((t * 28 + idx * 14) % 44);
      ctx.beginPath(); ctx.arc(w * bx, h * by, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(251, 191, 36, ${Math.max(0, 1 - r / 54)})`;
      ctx.lineWidth = 2.2; ctx.stroke();
    });
  } else if (sceneId === 9) {
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) {
      const y = h * (0.28 + i * 0.05);
      const xStart = w * 0.78 - ((t * 95 + i * 70) % (w * 0.44));
      ctx.beginPath(); ctx.moveTo(xStart, y); ctx.lineTo(xStart - 60, y + 6); ctx.stroke();
    }
  } else if (sceneId === 11 || sceneId === 14 || sceneId === 19) {
    ctx.strokeStyle = sceneId === 14 ? 'rgba(239, 68, 68, 0.32)' : 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.6;
    const scanX = ((t * 115) % w);
    ctx.beginPath(); ctx.moveTo(scanX, 0); ctx.lineTo(scanX, h); ctx.stroke();
  }
}
