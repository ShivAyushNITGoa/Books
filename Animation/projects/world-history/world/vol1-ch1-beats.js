// Dense beat-by-beat narration-synced visual overlay shots for Volume 1 · Chapter 1 (Parts 1..10)
const SHOT_NAMES = {
  1: ['ORBITAL 2026 EARTH', 'SMARTPHONES & NETWORKS', 'THE REFRIGERATOR GAG', 'BORDER ILLUSION'],
  2: ['99.99% BORDERLESS', 'NO KINGS · NO WI-FI', 'ROCKS TO PYRAMIDS', 'OCEANS TO THE MOON'],
  3: ['BORDERS DISSOLVE', 'PYRAMIDS UN-BUILD', 'MAMMOTH & PANGAEA', 'CHAPTER 1 TITLE'],
  4: ['PLANCK SINGULARITY', 'METRIC EXPANSION', 'QUARKS → PROTONS', 'HYDROGEN & HELIUM'],
  5: ['DARK COSMOS', 'COSMIC DAWN STARS', 'FUSION CORE (C·O·Fe)', 'SUPERNOVA STARDUST'],
  6: ['MILKY WAY NEBULA', 'YELLOW SUN IGNITES', 'ACCRETION DISK', 'MOLTEN PROTO-EARTH'],
  7: ['HADEAN MAGMA EARTH', 'THEIA APPROACHES', 'THEIA IMPACT RING', 'MOON & 23.5° TILT'],
  8: ['VOLCANIC CRUST', 'COMET ICE DELIVERY', 'MILLION-YEAR RAIN', 'HYDROTHERMAL VENTS'],
  9: ['RNA & FIRST CELLS', 'MICROBIAL PLANET', 'CYANOBACTERIA RISE', 'OXYGEN RELEASE (O₂)'],
  10: ['RUSTED OCEANS & O₃', 'SNOWBALL EARTH', 'VOLCANIC THAW', 'EUKARYOTIC CELLS']
};

export function drawChapter1BeatOverlay(ctx, W, H, partId, t, prog) {
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.font = '700 14px Inter, system-ui, sans-serif';

  // Broadcast Shot-ID Pill (bottom-left above control bar)
  const bi = Math.min(3, Math.floor(prog * 4));
  const shotLbl = `SHOT ${String(partId).padStart(2,'0')}.${bi + 1} · ${(SHOT_NAMES[partId] || [])[bi] || ''}`;
  ctx.fillStyle = 'rgba(2,6,23,0.78)'; ctx.strokeStyle = 'rgba(245,158,11,0.55)'; ctx.lineWidth = 1.2;
  const sw = ctx.measureText(shotLbl).width + 24;
  ctx.beginPath(); ctx.roundRect(20, H - 118, sw, 28, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fbbf24'; ctx.textAlign = 'left'; ctx.fillText(shotLbl, 32, H - 99);

  const pill = (x, y, text, color = '#fbbf24', bg = 'rgba(2,6,23,0.82)') => {
    const w = ctx.measureText(text).width + 26;
    ctx.fillStyle = bg; ctx.strokeStyle = color; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 16, w, 32, 999); ctx.fill(); ctx.stroke();
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.fillText(text, x, y + 5);
  };

  if (partId === 1) {
    // Shot 1A (0..0.44): 2026 Orbital callouts + glowing smartphone vignette
    if (prog < 0.44) {
      const a = Math.min(1, prog * 5);
      ctx.globalAlpha = a;
      pill(W * 0.22, H * 0.26, '🌍 8+ BILLION HUMANS', '#38bdf8');
      pill(W * 0.78, H * 0.30, '🏳️ ~200 COUNTRIES & CITIES', '#fbbf24');
      pill(W * 0.50, H * 0.74, '🛰️ SATELLITES · CARGO SHIPS · SMARTPHONES', '#a78bfa');
      // Glowing pocket smartphone vignette (bottom-right)
      const px = W * 0.84, py = H * 0.62;
      ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(px - 26, py - 46, 52, 92, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(56,189,248,0.28)'; ctx.fillRect(px - 20, py - 34, 40, 64);
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(px, py - 2, 10 + Math.sin(t * 5) * 2, 0, Math.PI * 2); ctx.fill();
    } else if (prog < 0.76) {
      // Shot 1B (0.44..0.76): Visual Gag — Cartoon human staring into open glowing refrigerator!
      const k = Math.min(1, (prog - 0.44) / 0.08);
      ctx.globalAlpha = k;
      const cx = W * 0.5, cy = H * 0.50;
      ctx.fillStyle = 'rgba(2,6,23,0.86)'; ctx.strokeStyle = 'rgba(56,189,248,0.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(cx - 230, cy - 135, 460, 270, 18); ctx.fill(); ctx.stroke();
      // Open fridge glowing beam
      const fg = ctx.createLinearGradient(cx - 95, cy, cx + 60, cy);
      fg.addColorStop(0, 'rgba(186,230,253,0.75)'); fg.addColorStop(1, 'rgba(186,230,253,0.02)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.moveTo(cx - 95, cy - 85); ctx.lineTo(cx + 80, cy - 115); ctx.lineTo(cx + 80, cy + 105); ctx.lineTo(cx - 95, cy + 85); ctx.fill();
      // Fridge body
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(cx - 175, cy - 90, 82, 180);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(cx - 165, cy - 55, 62, 6); ctx.fillRect(cx - 165, cy - 5, 62, 6); ctx.fillRect(cx - 165, cy + 45, 62, 6);
      // Cartoon human silhouette staring blankly
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(cx + 95, cy - 42, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.roundRect(cx + 75, cy - 16, 40, 82, 12); ctx.fill();
      // Thought bubble
      pill(cx + 95, cy - 92, '🍕 "What should I eat for dinner?"', '#fde047');
    } else {
      pill(W * 0.5, H * 0.24, 'IT FEELS PERMANENT... EXCEPT IT ISN\'T', '#f87171');
      // Pulsing border illusion wireframe grid
      ctx.strokeStyle = `rgba(248,113,113,${0.18 + Math.sin(t * 5) * 0.12})`; ctx.lineWidth = 1;
      for (let x = W * 0.25; x <= W * 0.75; x += 64) { ctx.beginPath(); ctx.moveTo(x, H * 0.28); ctx.lineTo(x, H * 0.74); ctx.stroke(); }
      for (let y = H * 0.28; y <= H * 0.74; y += 52) { ctx.beginPath(); ctx.moveTo(W * 0.25, y); ctx.lineTo(W * 0.75, y); ctx.stroke(); }
    }
  } else if (partId === 2) {
    // Shot 2A (0..0.42): Dissolving modern concepts
    if (prog < 0.44) {
      const items = ['NO COUNTRIES', 'NO CITIES', 'NO KINGS', 'NO TAXES', 'NO WI-FI'];
      items.forEach((lbl, i) => {
        if (prog > i * 0.07) pill(W * (0.18 + i * 0.16), H * (0.28 + (i % 2) * 0.08), '✕ ' + lbl, '#f87171');
      });
    } else {
      // Shot 2B (0.44..1.0): Human adventure illustrated vignettes
      const beats = [
        [0.44, W * 0.20, H * 0.30, '🪨 BANGING TWO ROCKS'],
        [0.58, W * 0.40, H * 0.24, '🔺 BUILDING PYRAMIDS'],
        [0.72, W * 0.62, H * 0.30, '⛵ CONNECTING OCEANS'],
        [0.84, W * 0.82, H * 0.24, '👨‍🚀 FOOTPRINTS ON THE MOON']
      ];
      beats.forEach(([p0, x, y, lbl], bi) => {
        if (prog >= p0) {
          pill(x, y, lbl, '#fbbf24');
          // Illustrated mini-icon beneath each beat
          const iy = y + 48;
          if (bi === 0) {
            ctx.fillStyle = '#fde047';
            for (let s = 0; s < 5; s++) { const a = t * 6 + s * 1.2; ctx.fillRect(x + Math.cos(a) * 14, iy + Math.sin(a) * 10, 4, 4); }
          } else if (bi === 1) {
            ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.moveTo(x, iy - 22); ctx.lineTo(x + 26, iy + 16); ctx.lineTo(x - 26, iy + 16); ctx.fill();
          } else if (bi === 2) {
            ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(x, iy - 22); ctx.lineTo(x + 20, iy + 6); ctx.lineTo(x, iy + 6); ctx.fill();
            ctx.fillStyle = '#92400e'; ctx.fillRect(x - 18, iy + 8, 36, 8);
          } else {
            ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.ellipse(x, iy, 12, 20, 0.2, 0, Math.PI * 2); ctx.fill();
          }
        }
      });
    }
  } else if (partId === 3) {
    // Shot 3: VHS Great Rewind HUD + rapid backward year counter
    const years = ['2026 CE', '1900 CE', '1500 CE', '1000 CE', '1 CE', '3000 BCE', '100,000 BCE', '66 MILLION YRS AGO', '250 MILLION YRS AGO', '13.8 BILLION YRS AGO'];
    const yi = Math.min(years.length - 1, Math.floor(prog * years.length));
    // Subtle scanlines
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let y = (t * 40) % 12; y < H; y += 12) ctx.fillRect(0, y, W, 2);
    // Giant rewind badge
    ctx.fillStyle = 'rgba(2,6,23,0.84)'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(W * 0.5 - 210, H * 0.14, 420, 62, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.font = '800 22px Inter, system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`⏪ REWIND · ${years[yi]}`, W * 0.5, H * 0.14 + 39);
    // Reverse-timelapse sub-shot label
    ctx.font = '700 14px Inter, system-ui, sans-serif';
    if (prog > 0.18 && prog < 0.48) pill(W * 0.5, H * 0.26, '🔺 PYRAMIDS UN-BUILDING · ROMAN ROADS ROLLING UP', '#fbbf24');
    else if (prog >= 0.48 && prog < 0.72) pill(W * 0.5, H * 0.26, '🦣 WOOLLY MAMMOTHS & DINOSAURS WAVING GOODBYE', '#38bdf8');
    else if (prog >= 0.72 && prog < 0.88) pill(W * 0.5, H * 0.26, '🧩 CONTINENTS SLIDING BACK INTO PANGAEA', '#34d399');
    // Snap to darkness on final beat ("Welcome to Chapter One: Before Anything")
    if (prog > 0.88) {
      ctx.fillStyle = `rgba(2,6,23,${Math.min(1, (prog - 0.88) / 0.10)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f8fafc'; ctx.font = '800 32px Inter, system-ui, sans-serif';
      ctx.fillText('CHAPTER ONE: BEFORE ANYTHING', W * 0.5, H * 0.5);
    }
  } else if (partId === 4) {
    // Big Bang: Planck Spark -> Metric Expansion -> Animated Quarks to H & He diagram
    if (prog < 0.35) {
      pill(W * 0.5, H * 0.22, '✨ 13.8 Ga · PLANCK SINGULARITY (NO "WHERE" YET)', '#fde047');
      // Pulsing Planck pinpoint rays
      const cx = W * 0.5, cy = H * 0.5, ray = 28 + Math.sin(t * 10) * 14;
      ctx.strokeStyle = 'rgba(254,240,138,0.65)'; ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const a = t * 0.6 + i * (Math.PI / 4);
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * ray, cy + Math.sin(a) * ray); ctx.stroke();
      }
    }
    else if (prog < 0.65) {
      pill(W * 0.5, H * 0.22, '🌌 METRIC EXPANSION OF SPACE ITSELF', '#38bdf8');
      // Stretching spacetime metric rings
      for (let r = 1; r <= 5; r++) {
        const rad = ((t * 90 + r * 55) % 280) + 30;
        ctx.strokeStyle = `rgba(56,189,248,${Math.max(0, 0.45 - rad / 650)})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, rad, 0, Math.PI * 2); ctx.stroke();
      }
    }
    else {
      pill(W * 0.5, H * 0.18, '⚛️ QUARKS → PROTONS & NEUTRONS → HYDROGEN (H) & HELIUM (He)', '#38bdf8');
      // Animated Quark Triplet -> Proton (left) & Hydrogen Atom (right)
      const lx = W * 0.28, rx = W * 0.72, cy = H * 0.56;
      const qCols = ['#ef4444', '#22c55e', '#3b82f6'];
      for (let i = 0; i < 3; i++) {
        const a = t * 2.6 + i * (Math.PI * 2 / 3);
        ctx.fillStyle = qCols[i];
        ctx.beginPath(); ctx.arc(lx + Math.cos(a) * 18, cy + Math.sin(a) * 18, 9, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(244,114,182,0.75)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(lx, cy, 34, 0, Math.PI * 2); ctx.stroke();
      // Hydrogen/Helium electron shell
      ctx.fillStyle = '#f87171'; ctx.beginPath(); ctx.arc(rx, cy, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(56,189,248,0.8)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(rx, cy, 44, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(rx + Math.cos(t * 3.5) * 44, cy + Math.sin(t * 3.5) * 44, 6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (partId === 5) {
    // Cosmic Dawn -> Animated Onion-Layer Stellar Fusion Core -> Supernova
    if (prog < 0.42) pill(W * 0.5, H * 0.22, '⭐ COSMIC DAWN · FIRST BLAZING STARS IGNITE', '#38bdf8');
    else if (prog < 0.74) {
      pill(W * 0.5, H * 0.18, '🔥 STELLAR FUSION CORE: H → He → C → O → Si → Fe', '#fbbf24');
      const cx = W * 0.80, cy = H * 0.56;
      const layers = [[68,'#38bdf8','H'], [54,'#fbbf24','C'], [40,'#a78bfa','O'], [26,'#fb923c','Si'], [14,'#ef4444','Fe']];
      layers.forEach(([r, col, lbl]) => {
        ctx.fillStyle = col + '44'; ctx.strokeStyle = col; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, r + Math.sin(t * 4) * 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.fillText(lbl, cx, cy - r + 14);
      });
    } else {
      pill(W * 0.5, H * 0.22, '💥 SUPERNOVA · SEEDING STARDUST ACROSS SPACE', '#fb923c');
      for (let r = 1; r <= 3; r++) {
        const rad = ((t * 140 + r * 80) % 260) + 40;
        ctx.strokeStyle = `rgba(251,146,60,${Math.max(0, 0.55 - rad / 500)})`; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, rad, 0, Math.PI * 2); ctx.stroke();
      }
    }
  } else if (partId === 6) {
    // Solar System: Milky Way spiral arm -> Animated Accretion Sequence
    if (prog < 0.45) {
      pill(W * 0.5, H * 0.22, '☀️ 4.6 Ga · YELLOW SUN IGNITES IN MILKY WAY', '#fde047');
      // Animated Milky Way spiral arm vignette (top-right)
      const gx = W * 0.82, gy = H * 0.42;
      ctx.strokeStyle = 'rgba(186,230,253,0.45)'; ctx.lineWidth = 2;
      for (let arm = 0; arm < 3; arm++) {
        ctx.beginPath();
        for (let s = 0; s < 35; s++) {
          const a = t * 0.5 + arm * (Math.PI * 2 / 3) + s * 0.16;
          const r = s * 1.8;
          if (s === 0) ctx.moveTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r * 0.6);
          else ctx.lineTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r * 0.6);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(gx + 28, gy + 8, 5, 0, Math.PI * 2); ctx.fill();
    } else {
      pill(W * 0.5, H * 0.20, '🪨 GRAINS → PEBBLES → BOULDERS → PROTO-EARTH', '#fb923c');
      const steps = [['GRAINS', 6], ['PEBBLES', 12], ['BOULDERS', 22], ['PROTO-EARTH', 34]];
      steps.forEach(([lbl, r], i) => {
        const sx = W * (0.20 + i * 0.20), sy = H * 0.74;
        ctx.fillStyle = i === 3 ? '#ea580c' : '#94a3b8';
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; ctx.textAlign = 'center'; ctx.fillText(lbl, sx, sy + r + 18);
      });
    }
  } else if (partId === 7) {
    // Theia Collision -> 23.5° Axial Tilt & Ocean Tide diagram
    if (prog < 0.38) pill(W * 0.5, H * 0.22, '☄️ MARS-SIZED PROTO-PLANET THEIA APPROACHING', '#fb923c');
    else if (prog < 0.68) pill(W * 0.5, H * 0.22, '💥 4.5 Ga · THEIA IMPACT & MOLTEN DEBRIS RING', '#fef08a');
    else {
      pill(W * 0.5, H * 0.20, '🌕 OUR MOON FORMS · STABILIZES 23.5° TILT & OCEAN TIDES', '#cbd5e1');
      // 23.5° tilt axis line across center Earth
      const cx = W * 0.5, cy = H * 0.5;
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(cx - 58, cy + 140); ctx.lineTo(cx + 58, cy - 140); ctx.stroke();
      ctx.setLineDash([]);
      pill(cx + 95, cy - 125, '23.5° AXIAL TILT', '#38bdf8');
    }
  } else if (partId === 8) {
    // Cooling Crust -> Comet Ice Streakers -> Million-Year Rainstorm -> Hydrothermal Vents
    if (prog < 0.40) {
      pill(W * 0.5, H * 0.22, '🌋 VOLCANIC STEAM + ICY COMETS DELIVER WATER', '#fb923c');
      for (let i = 0; i < 5; i++) {
        const p = (t * 0.8 + i * 0.22) % 1;
        const x = W * (0.1 + i * 0.18) + p * 180, y = H * 0.12 + p * 220;
        ctx.strokeStyle = 'rgba(125,211,252,0.85)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(x - 36, y - 42); ctx.lineTo(x, y); ctx.stroke();
      }
    } else if (prog < 0.76) {
      pill(W * 0.5, H * 0.22, '🌧️ MILLIONS OF YEARS OF RAIN → FIRST GLOBAL OCEANS', '#38bdf8');
      ctx.strokeStyle = 'rgba(125,211,252,0.45)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 45; i++) {
        const rx = (i * 97 + t * 40) % W, ry = (i * 61 + t * 520) % H;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 22); ctx.stroke();
      }
    } else pill(W * 0.5, H * 0.22, '🧪 HYDROTHERMAL VENTS · EARTH\'S CHEMISTRY LAB', '#34d399');
  } else if (partId === 9) {
    // Origin of Life -> Animated RNA Helix & Cyanobacteria Photosynthesis
    if (prog < 0.50) {
      pill(W * 0.5, H * 0.20, '🧬 3.8 Ga · SELF-REPLICATING MOLECULES & FIRST CELLS', '#34d399');
      // Animated RNA helix wave (top-right)
      const hx = W * 0.80, hy = H * 0.42;
      for (let i = 0; i < 16; i++) {
        const y = hy - 70 + i * 9;
        const dx = Math.sin(t * 3.5 + i * 0.55) * 26;
        ctx.strokeStyle = 'rgba(56,189,248,0.6)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(hx - dx, y); ctx.lineTo(hx + dx, y); ctx.stroke();
        ctx.fillStyle = '#34d399'; ctx.beginPath(); ctx.arc(hx - dx, y, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(hx + dx, y, 3.5, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      pill(W * 0.5, H * 0.20, '🌿 2.4 Ga · CYANOBACTERIA: SUNLIGHT + H₂O + CO₂ → O₂', '#6ee7b7');
      // Floating O2 molecule pairs rising
      for (let m = 0; m < 8; m++) {
        const mx = W * (0.14 + m * 0.10) + Math.sin(t * 2 + m) * 14;
        const my = H * 0.78 - ((t * 60 + m * 75) % (H * 0.52));
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(mx - 4, my, 4.5, 0, Math.PI * 2); ctx.arc(mx + 4, my, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (partId === 10) {
    // Great Oxidation -> Ozone Shield -> Snowball Earth -> Eukaryotic Cell Cutaway
    if (prog < 0.48) {
      pill(W * 0.5, H * 0.20, '❄️ GREAT OXIDATION · OZONE (O₃) SHIELD · SNOWBALL EARTH', '#bae6fd');
      ctx.strokeStyle = 'rgba(56,189,248,0.65)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 195, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke();
    } else {
      pill(W * 0.5, H * 0.20, '✨ THE THAW · COMPLEX EUKARYOTIC CELLS EMERGE', '#fde047');
      // Animated Eukaryotic Cell cutaway (bottom-right)
      const cx = W * 0.80, cy = H * 0.56;
      ctx.fillStyle = 'rgba(16,185,129,0.22)'; ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(cx, cy, 78, 56, Math.sin(t) * 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#a78bfa'; ctx.beginPath(); ctx.arc(cx - 10, cy, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.ellipse(cx + 34, cy - 12, 14, 7, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.fillText('EUKARYOTE', cx, cy + 74);
      if (prog > 0.84) {
        const a = Math.min(1, (prog - 0.84) / 0.12);
        ctx.fillStyle = `rgba(2,6,23,${a * 0.82})`; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fbbf24'; ctx.font = '800 26px Inter, system-ui, sans-serif';
        ctx.fillText('END OF CHAPTER ONE: BEFORE ANYTHING', W * 0.5, H * 0.47);
        ctx.fillStyle = '#38bdf8'; ctx.font = '600 16px Inter, system-ui, sans-serif';
        ctx.fillText('NEXT UP · CHAPTER TWO: LIFE EXPLODES', W * 0.5, H * 0.54);
      }
    }
  }
  ctx.restore();
}
