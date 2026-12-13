/**
 * SCENE 02 — MICROBES, CAMBRIAN EXPLOSION, DINOSAURS & CHICXULUB IMPACT (High-Detail 2D World)
 * Synced beat-by-beat to audio/vo-02.mp3:
 *   0.00–0.28  Primordial Ocean, Cyanobacteria Colonies, Stromatolites, O2 Bubbles & Ice-Shelf Shimmer
 *   0.28–0.54  Cambrian Explosion (Anomalocaris Predator, Segmented Trilobites, Ammonites, Jellyfish & Kelp)
 *   0.54–0.78  Cretaceous Volcanic Valley, Giant Ferns, Grazing Sauropod, Stalking T-Rex & Pterosaurs
 *   0.78–1.00  66 Ma Chicxulub Asteroid Fireball, Supersonic Shockwave Dome & Dawn of Tiny Mammals
 */

function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export function drawScene02Prehistoric(ctx, w, h, t, progress) {
  ctx.clearRect(0, 0, w, h);

  const oceanPhase = 1 - smoothstep(0.49, 0.57, progress);
  const iceHint = smoothstep(0.16, 0.23, progress) * (1 - smoothstep(0.27, 0.34, progress));
  const cambrianPhase = smoothstep(0.26, 0.35, progress) * (1 - smoothstep(0.49, 0.57, progress));
  const dinoPhase = smoothstep(0.51, 0.59, progress);
  const impactPhase = smoothstep(0.76, 0.83, progress);
  const dawnPhase = smoothstep(0.90, 0.98, progress);

  // ---- BACKGROUND SKY / OCEAN GRADIENT ----
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  if (oceanPhase > 0.5) {
    bg.addColorStop(0, '#022c22');
    bg.addColorStop(0.45, '#0f766e');
    bg.addColorStop(0.85, '#064e3b');
    bg.addColorStop(1, '#020617');
  } else {
    const flashGlow = impactPhase * (1 - dawnPhase);
    bg.addColorStop(0, flashGlow > 0.3 ? '#450a0a' : dawnPhase > 0.4 ? '#1e293b' : '#0f172a');
    bg.addColorStop(0.52, flashGlow > 0.3 ? '#ea580c' : dawnPhase > 0.4 ? '#475569' : '#1e3a5f');
    bg.addColorStop(1, '#052e16');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // ---- BEAT 1 & 2: PRIMORDIAL OCEAN, CYANOBACTERIA, ICE SHELF & CAMBRIAN LIFE ----
  if (oceanPhase > 0.01) {
    ctx.save();
    ctx.globalAlpha = oceanPhase;

    // Animated sunlit god-rays
    for (let i = 0; i < 7; i++) {
      const rx = w * (0.08 + i * 0.14) + Math.sin(t * 0.45 + i) * 28;
      const ray = ctx.createLinearGradient(rx, 0, rx + 90, h * 0.88);
      ray.addColorStop(0, 'rgba(167, 243, 208, 0.22)');
      ray.addColorStop(1, 'transparent');
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(rx - 28, 0); ctx.lineTo(rx + 42, 0);
      ctx.lineTo(rx + 150, h * 0.88); ctx.lineTo(rx + 8, h * 0.88);
      ctx.fill();
    }

    // Snowball Earth ice-shelf shimmer at ocean surface (0.16–0.32)
    if (iceHint > 0.01) {
      ctx.save();
      ctx.globalAlpha = oceanPhase * iceHint * 0.72;
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w, 0);
      for (let x = w; x >= 0; x -= 48) {
        ctx.lineTo(x, 28 + Math.sin(x * 0.03 + t) * 14);
      }
      ctx.fill();
      ctx.restore();
    }

    // Layered seafloor & glowing cyanobacteria stromatolites
    ctx.fillStyle = '#022c22';
    ctx.fillRect(0, h * 0.90, w, h * 0.10);
    for (let i = 0; i < 8; i++) {
      const sx = w * (0.06 + i * 0.13);
      ctx.fillStyle = '#065f46';
      ctx.beginPath();
      ctx.ellipse(sx, h * 0.95, 72 + (i % 3) * 18, 42 + (i % 2) * 16, 0, Math.PI, 0);
      ctx.fill();
      // Bioluminescent cyanobacteria rim
      ctx.strokeStyle = `rgba(52, 211, 153, ${0.4 + 0.3 * Math.sin(t * 2.5 + i)})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Drifting microbial colonies & rising O2 bubbles
    for (let i = 0; i < 75; i++) {
      const bx = ((i * 97) % w) + Math.sin(t * 1.5 + i) * 14;
      const by = h - ((t * 58 + i * 47) % h);
      ctx.beginPath();
      ctx.arc(bx, by, 2 + (i % 5), 0, Math.PI * 2);
      ctx.fillStyle = i % 4 === 0 ? 'rgba(52, 211, 153, 0.55)' : 'rgba(186, 230, 253, 0.42)';
      ctx.fill();
    }

    // Beat 2: Cambrian Explosion (Kelp, Trilobites, Anomalocaris, Jellyfish, Ammonites)
    if (cambrianPhase > 0.01) {
      ctx.save();
      ctx.globalAlpha = oceanPhase * cambrianPhase;

      // Swaying multi-frond kelp
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 4;
      for (let k = 0; k < 16; k++) {
        const kx = w * (0.04 + k * 0.062);
        const sway = Math.sin(t * 1.9 + k) * 24;
        ctx.beginPath();
        ctx.moveTo(kx, h);
        ctx.quadraticCurveTo(kx + sway, h * 0.76, kx - sway * 0.7, h * 0.52);
        ctx.stroke();
      }

      // Anomalocaris apex predator gliding across mid-water
      const predX = ((t * 95) % (w + 260)) - 130;
      const predY = h * 0.34 + Math.sin(t * 2.2) * 18;
      ctx.fillStyle = 'rgba(249, 115, 22, 0.72)';
      ctx.beginPath();
      ctx.ellipse(predX, predY, 54, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      // Compound eyes
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(predX + 38, predY - 6, 4.5, 0, Math.PI * 2); ctx.fill();

      // Segmented Trilobites crawling on seabed
      for (let tr = 0; tr < 3; tr++) {
        const tx = ((t * 26 + tr * 310) % (w + 100)) - 50;
        const ty = h * 0.91;
        ctx.fillStyle = '#78350f';
        ctx.beginPath(); ctx.ellipse(tx, ty, 24, 10, 0, Math.PI, 0); ctx.fill();
        ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.5;
        for (let seg = -12; seg <= 12; seg += 6) {
          ctx.beginPath(); ctx.moveTo(tx + seg, ty - 9); ctx.lineTo(tx + seg, ty); ctx.stroke();
        }
      }

      // Translucent jellyfish & spiral ammonites
      for (let j = 0; j < 5; j++) {
        const jx = ((t * 36 + j * 290) % (w + 160)) - 80;
        const jy = h * (0.22 + (j % 3) * 0.16) + Math.sin(t * 2.5 + j) * 16;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.beginPath(); ctx.arc(jx, jy, 20, Math.PI, 0); ctx.fill();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)'; ctx.lineWidth = 2;
        for (let tent = -12; tent <= 12; tent += 6) {
          ctx.beginPath(); ctx.moveTo(jx + tent, jy);
          ctx.quadraticCurveTo(jx + tent + Math.sin(t * 4 + tent) * 7, jy + 20, jx + tent, jy + 38);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // ---- BEAT 3 & 4: CRETACEOUS VOLCANIC VALLEY, DINOSAURS, CHICXULUB & DAWN OF MAMMALS ----
  if (dinoPhase > 0.01) {
    ctx.save();
    ctx.globalAlpha = dinoPhase;

    // Distant volcanic caldera with glowing lava vent & ash plume
    ctx.fillStyle = '#064e3b';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.lineTo(w * 0.16, h * 0.52);
    ctx.lineTo(w * 0.34, h * 0.66);
    ctx.lineTo(w * 0.54, h * 0.44); // volcano peak
    ctx.lineTo(w * 0.57, h * 0.44);
    ctx.lineTo(w * 0.78, h * 0.65);
    ctx.lineTo(w, h * 0.55);
    ctx.lineTo(w, h); ctx.lineTo(0, h);
    ctx.fill();
    // Volcano lava glow + ash puffs
    const ventGlow = ctx.createRadialGradient(w * 0.555, h * 0.44, 2, w * 0.555, h * 0.44, 34);
    ventGlow.addColorStop(0, 'rgba(251, 146, 60, 0.85)');
    ventGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = ventGlow;
    ctx.beginPath(); ctx.arc(w * 0.555, h * 0.44, 34, 0, Math.PI * 2); ctx.fill();
    for (let v = 0; v < 5; v++) {
      const vy = h * 0.43 - ((t * 22 + v * 28) % 110);
      ctx.beginPath(); ctx.arc(w * 0.555 + (h * 0.43 - vy) * 0.3, vy, 12 + v * 5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.22)'; ctx.fill();
    }

    // Lush foreground ridge & giant ferns
    ctx.fillStyle = '#022c22';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.78);
    for (let x = 0; x <= w; x += 36) ctx.lineTo(x, h * 0.76 + Math.sin(x * 0.012) * 16);
    ctx.lineTo(w, h); ctx.lineTo(0, h);
    ctx.fill();

    // Grazing Sauropod silhouette (left)
    ctx.fillStyle = '#020617';
    ctx.beginPath(); ctx.ellipse(w * 0.26, h * 0.75, 48, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#020617'; ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(w * 0.29, h * 0.73);
    ctx.quadraticCurveTo(w * 0.34, h * 0.60, w * 0.37, h * 0.55 + Math.sin(t * 1.4) * 4);
    ctx.stroke();
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(w * 0.22, h * 0.75); ctx.quadraticCurveTo(w * 0.15, h * 0.78, w * 0.10, h * 0.81);
    ctx.moveTo(w * 0.23, h * 0.76); ctx.lineTo(w * 0.23, h * 0.85);
    ctx.moveTo(w * 0.28, h * 0.76); ctx.lineTo(w * 0.28, h * 0.85);
    ctx.stroke();

    // Stalking T-Rex silhouette (right)
    ctx.fillStyle = '#020617';
    ctx.beginPath(); ctx.ellipse(w * 0.74, h * 0.72, 34, 16, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w * 0.70, h * 0.66, 20, 12, -0.1, 0, Math.PI * 2); ctx.fill(); // head
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(w * 0.77, h * 0.73); ctx.lineTo(w * 0.86, h * 0.76); // tail
    ctx.moveTo(w * 0.74, h * 0.74); ctx.lineTo(w * 0.73, h * 0.84); // leg
    ctx.stroke();

    // Soaring Pterosaurs
    for (let p = 0; p < 3; p++) {
      const px = ((t * 58 + p * 320) % (w + 120)) - 60;
      const py = h * (0.20 + p * 0.07) + Math.sin(t * 3 + p) * 10;
      const flap = Math.sin(t * 7 + p) * 9;
      ctx.strokeStyle = '#020617'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px - 18, py + flap); ctx.quadraticCurveTo(px - 6, py - 8, px, py);
      ctx.quadraticCurveTo(px + 6, py - 8, px + 18, py + flap);
      ctx.stroke();
    }

    // Beat 4: 66 Ma Chicxulub Asteroid, Impact Flash & Supersonic Shockwave
    if (impactPhase > 0.01) {
      const impProg = smoothstep(0.76, 0.92, progress);
      const mx = w * (0.90 - impProg * 0.42);
      const my = h * (0.06 + impProg * 0.62);
      const tail = ctx.createLinearGradient(mx, my, mx + 200, my - 150);
      tail.addColorStop(0, '#fef08a'); tail.addColorStop(0.35, '#f97316'); tail.addColorStop(1, 'transparent');
      ctx.strokeStyle = tail; ctx.lineWidth = 16;
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + 200, my - 150); ctx.stroke();

      ctx.beginPath(); ctx.arc(mx, my, 18 + Math.sin(t * 18) * 3, 0, Math.PI * 2);
      ctx.fillStyle = '#fef9c3'; ctx.fill();

      if (impProg > 0.62) {
        const ringR = (impProg - 0.62) * w * 1.7;
        ctx.beginPath(); ctx.arc(mx, my, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(254, 240, 138, ${Math.max(0, 1 - (impProg - 0.62) * 2.5)})`;
        ctx.lineWidth = 14; ctx.stroke();
      }
    }

    // Dawn of tiny mammals emerging on the mossy ridge (0.90–1.00)
    if (dawnPhase > 0.05) {
      ctx.save();
      ctx.globalAlpha = dawnPhase;
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.ellipse(w * 0.52, h * 0.77, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.535, h * 0.755, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(w * 0.505, h * 0.77); ctx.quadraticCurveTo(w * 0.48, h * 0.75, w * 0.47, h * 0.78); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
}
