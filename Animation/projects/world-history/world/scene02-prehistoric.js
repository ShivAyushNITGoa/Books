/**
 * SCENE 02 — MICROBES, CAMBRIAN EXPLOSION, DINOSAURS & CHICXULUB IMPACT (2D Canvas World)
 * Synced beat-by-beat to audio/vo-02.mp3:
 *   0.00–0.28  Primordial Ocean, Cyanobacteria, Stromatolites & Rising O2 Bubbles
 *   0.28–0.54  Cambrian Explosion (Trilobites, Ammonites, Jellyfish & Swaying Kelp)
 *   0.54–0.78  Cretaceous Land Forests, Volcanic Horizon, Sauropod, T-Rex & Pterosaurs
 *   0.78–1.00  66 Ma Chicxulub Asteroid Impact, Shockwave & Dawn of Mammals
 */

function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export function drawScene02Prehistoric(ctx, w, h, t, progress) {
  ctx.clearRect(0, 0, w, h);

  // Beat weights
  const oceanPhase = 1 - smoothstep(0.48, 0.58, progress);
  const cambrianPhase = smoothstep(0.24, 0.34, progress) * (1 - smoothstep(0.50, 0.58, progress));
  const dinoPhase = smoothstep(0.50, 0.60, progress);
  const impactPhase = smoothstep(0.76, 0.84, progress);

  // ---- BACKGROUND SKY / OCEAN ----
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  if (oceanPhase > 0.5) {
    bg.addColorStop(0, '#042f2e');
    bg.addColorStop(0.5, '#0f766e');
    bg.addColorStop(1, '#020617');
  } else {
    bg.addColorStop(0, impactPhase > 0.4 ? '#450a0a' : '#0f172a');
    bg.addColorStop(0.55, impactPhase > 0.4 ? '#c2410c' : '#1e3a5f');
    bg.addColorStop(1, '#052e16');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // ---- BEAT 1 & 2: PRIMORDIAL OCEAN, GOD RAYS, O2 BUBBLES & CAMBRIAN LIFE ----
  if (oceanPhase > 0.01) {
    ctx.save();
    ctx.globalAlpha = oceanPhase;

    // Underwater sun god-rays
    for (let i = 0; i < 6; i++) {
      const rx = w * (0.12 + i * 0.16) + Math.sin(t * 0.4 + i) * 30;
      const ray = ctx.createLinearGradient(rx, 0, rx + 80, h * 0.85);
      ray.addColorStop(0, 'rgba(153, 246, 228, 0.18)');
      ray.addColorStop(1, 'transparent');
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(rx - 30, 0); ctx.lineTo(rx + 40, 0);
      ctx.lineTo(rx + 140, h * 0.85); ctx.lineTo(rx + 10, h * 0.85);
      ctx.fill();
    }

    // Stromatolite mounds on seafloor
    ctx.fillStyle = '#064e3b';
    for (let i = 0; i < 7; i++) {
      const sx = w * (0.08 + i * 0.14);
      ctx.beginPath();
      ctx.ellipse(sx, h * 0.96, 65 + (i % 3) * 18, 38 + (i % 2) * 16, 0, Math.PI, 0);
      ctx.fill();
    }

    // Rising O2 oxygen bubbles
    for (let i = 0; i < 60; i++) {
      const bx = ((i * 97) % w) + Math.sin(t * 1.6 + i) * 12;
      const by = h - ((t * 62 + i * 53) % h);
      ctx.beginPath();
      ctx.arc(bx, by, 2.5 + (i % 5), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(167, 243, 208, 0.42)';
      ctx.fill();
    }

    // Beat 2: Cambrian Explosion creatures (ammonites, jellyfish, swaying kelp)
    if (cambrianPhase > 0.01) {
      ctx.save();
      ctx.globalAlpha = oceanPhase * cambrianPhase;

      // Swaying kelp forest
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 4;
      for (let k = 0; k < 14; k++) {
        const kx = w * (0.05 + k * 0.07);
        const sway = Math.sin(t * 1.8 + k) * 22;
        ctx.beginPath();
        ctx.moveTo(kx, h);
        ctx.quadraticCurveTo(kx + sway, h * 0.78, kx - sway * 0.7, h * 0.56);
        ctx.stroke();
      }

      // Swimming translucent jellyfish
      for (let j = 0; j < 5; j++) {
        const jx = ((t * 36 + j * 290) % (w + 160)) - 80;
        const jy = h * (0.24 + (j % 3) * 0.18) + Math.sin(t * 2.5 + j) * 18;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.beginPath();
        ctx.arc(jx, jy, 22, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
        ctx.lineWidth = 2;
        for (let tent = -14; tent <= 14; tent += 7) {
          ctx.beginPath();
          ctx.moveTo(jx + tent, jy);
          ctx.quadraticCurveTo(jx + tent + Math.sin(t * 4 + tent) * 8, jy + 22, jx + tent, jy + 40);
          ctx.stroke();
        }
      }

      // Spiral ammonite shells
      for (let a = 0; a < 4; a++) {
        const ax = w - (((t * 44 + a * 340) % (w + 140)) - 70);
        const ay = h * (0.45 + a * 0.1);
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let ang = 0; ang < Math.PI * 4.5; ang += 0.25) {
          const r = ang * 1.6;
          const px = ax + Math.cos(ang) * r;
          const py = ay + Math.sin(ang) * r;
          if (ang === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // ---- BEAT 3 & 4: CRETACEOUS LAND, DINOSAURS & CHICXULUB ASTEROID ----
  if (dinoPhase > 0.01) {
    ctx.save();
    ctx.globalAlpha = dinoPhase;

    // Distant volcanic mountain ridge
    ctx.fillStyle = '#064e3b';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.lineTo(w * 0.18, h * 0.52);
    ctx.lineTo(w * 0.34, h * 0.66);
    ctx.lineTo(w * 0.55, h * 0.48);
    ctx.lineTo(w * 0.78, h * 0.65);
    ctx.lineTo(w, h * 0.56);
    ctx.lineTo(w, h); ctx.lineTo(0, h);
    ctx.fill();

    // Lush foreground ridge
    ctx.fillStyle = '#022c22';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.78);
    for (let x = 0; x <= w; x += 36) ctx.lineTo(x, h * 0.76 + Math.sin(x * 0.012) * 16);
    ctx.lineTo(w, h); ctx.lineTo(0, h);
    ctx.fill();

    // Grazing Sauropod silhouette
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.ellipse(w * 0.28, h * 0.75, 48, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(w * 0.31, h * 0.73);
    ctx.quadraticCurveTo(w * 0.36, h * 0.60, w * 0.39, h * 0.55 + Math.sin(t * 1.4) * 4);
    ctx.stroke();
    // Tail & legs
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(w * 0.24, h * 0.75); ctx.quadraticCurveTo(w * 0.17, h * 0.78, w * 0.12, h * 0.81);
    ctx.moveTo(w * 0.25, h * 0.76); ctx.lineTo(w * 0.25, h * 0.85);
    ctx.moveTo(w * 0.30, h * 0.76); ctx.lineTo(w * 0.30, h * 0.85);
    ctx.stroke();

    // Soaring Pterosaurs
    for (let p = 0; p < 3; p++) {
      const px = ((t * 58 + p * 320) % (w + 120)) - 60;
      const py = h * (0.22 + p * 0.07) + Math.sin(t * 3 + p) * 10;
      const flap = Math.sin(t * 7 + p) * 9;
      ctx.strokeStyle = '#020617'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px - 18, py + flap); ctx.quadraticCurveTo(px - 6, py - 8, px, py);
      ctx.quadraticCurveTo(px + 6, py - 8, px + 18, py + flap);
      ctx.stroke();
    }

    // Beat 4: 66 Ma Chicxulub Asteroid Streak & Impact Shockwave
    if (impactPhase > 0.01) {
      const impProg = smoothstep(0.76, 0.94, progress);
      const mx = w * (0.90 - impProg * 0.42);
      const my = h * (0.06 + impProg * 0.62);
      const tail = ctx.createLinearGradient(mx, my, mx + 180, my - 135);
      tail.addColorStop(0, '#fef08a');
      tail.addColorStop(0.35, '#f97316');
      tail.addColorStop(1, 'transparent');
      ctx.strokeStyle = tail;
      ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + 180, my - 135); ctx.stroke();

      ctx.beginPath(); ctx.arc(mx, my, 16 + Math.sin(t * 18) * 3, 0, Math.PI * 2);
      ctx.fillStyle = '#fef9c3'; ctx.fill();

      // Expanding impact shockwave flash
      if (impProg > 0.65) {
        const ringR = (impProg - 0.65) * w * 1.6;
        ctx.beginPath(); ctx.arc(mx, my, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(254, 240, 138, ${Math.max(0, 1 - (impProg - 0.65) * 2.8)})`;
        ctx.lineWidth = 12; ctx.stroke();
      }
    }
    ctx.restore();
  }
}
