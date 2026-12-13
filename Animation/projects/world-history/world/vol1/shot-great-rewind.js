// Dedicated visual module for Volume 1 · Chapter 1 · Part 3 (The Great Rewind: 2026 CE -> 13.8 Ga)
export function drawGreatRewindOverlay(ctx, W, H, t, prog) {
  // Subtle VHS rewind tracking bars & corner timecode
  ctx.save();
  ctx.fillStyle = 'rgba(56,189,248,0.06)';
  const barY = H - ((t * 220) % H);
  ctx.fillRect(0, barY, W, 18);

  // Spinning backward analog cosmic clock (top-right)
  const cx = W - 76, cy = 72, r = 34;
  ctx.fillStyle = 'rgba(2,6,23,0.78)'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Rapidly counter-clockwise spinning hands
  const a1 = -t * 11, a2 = -t * 2.4;
  ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a1) * 24, cy + Math.sin(a1) * 24); ctx.stroke();
  ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a2) * 16, cy + Math.sin(a2) * 16); ctx.stroke();
  ctx.restore();
}
