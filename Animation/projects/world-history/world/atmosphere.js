/**
 * PER-SCENE ATMOSPHERIC COLOR GRADING & AMBIENT MOTES (world/atmosphere.js)
 * Adds unique filmic depth, subtle color-grade rim light, and era-specific floating particles across all 20 scenes.
 */
const MOOD_COLORS = {
  1: 'rgba(251, 191, 36, 0.08)',
  2: 'rgba(20, 184, 166, 0.10)',
  3: 'rgba(249, 115, 22, 0.10)',
  4: 'rgba(245, 158, 11, 0.12)',
  5: 'rgba(217, 119, 6, 0.10)',
  6: 'rgba(234, 179, 8, 0.10)',
  7: 'rgba(220, 38, 38, 0.08)',
  8: 'rgba(6, 182, 212, 0.10)',
  9: 'rgba(245, 158, 11, 0.10)',
  10: 'rgba(59, 130, 246, 0.08)',
  11: 'rgba(234, 88, 12, 0.10)',
  12: 'rgba(250, 204, 21, 0.08)',
  13: 'rgba(180, 83, 9, 0.12)',
  14: 'rgba(148, 163, 184, 0.10)',
  15: 'rgba(226, 232, 240, 0.08)',
  16: 'rgba(56, 189, 248, 0.10)',
  17: 'rgba(16, 185, 129, 0.10)',
  18: 'rgba(99, 102, 241, 0.10)',
  19: 'rgba(251, 191, 36, 0.08)',
  20: 'rgba(56, 189, 248, 0.08)'
};

export function drawSceneAtmosphere(ctx, w, h, sceneId, t) {
  const tint = MOOD_COLORS[sceneId] || 'rgba(56, 189, 248, 0.06)';
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.22, w * 0.5, h * 0.5, w * 0.72);
  grad.addColorStop(0, 'transparent');
  grad.addColorStop(1, tint);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle floating ambient dust / motes
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  for (let i = 0; i < 18; i++) {
    const x = ((i * 137 + t * (8 + (i % 5) * 3)) % w);
    const y = ((i * 91 + Math.sin(t * 0.7 + i) * 30) % h + h) % h;
    ctx.beginPath();
    ctx.arc(x, y, 1.2 + (i % 2) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
}
