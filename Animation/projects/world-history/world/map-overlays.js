/**
 * CINEMATIC 2D SHOT OVERLAYS FOR ALL 9 LIVE 50m MAP SCENES (3, 5, 6, 7, 8, 9, 11, 14, 19)
 */
const MAP_CALLOUTS = {
  3: [
    { x: 0.54, y: 0.56, label: 'AFRICA · 300,000 BP' },
    { x: 0.84, y: 0.72, label: 'AUSTRALIA · 65,000 BP' },
    { x: 0.22, y: 0.34, label: 'BERINGIA → AMERICAS' }
  ],
  5: [
    { x: 0.59, y: 0.44, label: 'SUMER · CUNEIFORM 3200 BCE' },
    { x: 0.55, y: 0.47, label: 'EGYPT · NILE' },
    { x: 0.67, y: 0.46, label: 'INDUS VALLEY' }
  ],
  6: [
    { x: 0.54, y: 0.41, label: 'ATHENS · PHILOSOPHY' },
    { x: 0.69, y: 0.48, label: 'BUDDHA & MAHAVIRA' },
    { x: 0.78, y: 0.42, label: 'CONFUCIUS & LAOZI' }
  ],
  7: [
    { x: 0.51, y: 0.39, label: 'ROMAN EMPIRE' },
    { x: 0.69, y: 0.48, label: 'MAURYAN EMPIRE' },
    { x: 0.78, y: 0.42, label: 'QIN & HAN SILK ROAD' }
  ],
  8: [
    { x: 0.59, y: 0.44, label: 'BAGHDAD · HOUSE OF WISDOM' },
    { x: 0.79, y: 0.42, label: 'TANG & SONG INVENTIONS' },
    { x: 0.47, y: 0.53, label: 'GHANA & MALI GOLD' }
  ],
  9: [
    { x: 0.74, y: 0.35, label: 'KARAKORUM · MONGOL CORE' },
    { x: 0.62, y: 0.39, label: 'PAX MONGOLICA RELAY' }
  ],
  11: [
    { x: 0.56, y: 0.40, label: 'OTTOMAN ISTANBUL' },
    { x: 0.62, y: 0.44, label: 'SAFAVID ISFAHAN' },
    { x: 0.69, y: 0.47, label: 'MUGHAL · MARATHA · SIKH' },
    { x: 0.79, y: 0.42, label: 'MING & QING CHINA' }
  ],
  14: [
    { x: 0.52, y: 0.35, label: 'EUROPEAN THEATER · 1914–1945' },
    { x: 0.84, y: 0.43, label: 'PACIFIC THEATER' },
    { x: 0.28, y: 0.39, label: 'UNITED NATIONS · 1945' }
  ],
  19: [
    { x: 0.50, y: 0.30, label: '195+ SOVEREIGN NATIONS · DEC 2026' }
  ]
};

export function drawMapShotOverlay(ctx, w, h, sceneId, t) {
  ctx.clearRect(0, 0, w, h);
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.0);

  // Subtle cinema letterbox framing
  ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillRect(0, h - 12, w, 12);

  // Broadcast motion-graphics callout pills for active era
  const callouts = MAP_CALLOUTS[sceneId] || [];
  ctx.font = '700 11px Inter, system-ui, sans-serif';
  callouts.forEach((c, idx) => {
    const cx = w * c.x, cy = h * c.y;
    const tw = ctx.measureText(c.label).width + 18;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, cy - 26, tw, 20, 5);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.fillText(c.label, cx, cy - 12);
    // Pulsing anchor dot
    ctx.beginPath();
    ctx.arc(cx, cy, 4 + Math.sin(t * 4 + idx) * 1.5, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
  });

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
