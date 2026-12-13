// Dense beat-by-beat narration-synced visual overlay shots for Volume 1 · Chapter 1 (Parts 1..10)
export function drawChapter1BeatOverlay(ctx, W, H, partId, t, prog) {
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.font = '700 14px Inter, system-ui, sans-serif';

  const pill = (x, y, text, color = '#fbbf24', bg = 'rgba(2,6,23,0.82)') => {
    const w = ctx.measureText(text).width + 26;
    ctx.fillStyle = bg; ctx.strokeStyle = color; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 16, w, 32, 999); ctx.fill(); ctx.stroke();
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.fillText(text, x, y + 5);
  };

  if (partId === 1) {
    // Shot 1A (0..0.42): 2026 Orbital callout pills
    if (prog < 0.44) {
      const a = Math.min(1, prog * 5);
      ctx.globalAlpha = a;
      pill(W * 0.22, H * 0.26, '🌍 8+ BILLION HUMANS', '#38bdf8');
      pill(W * 0.78, H * 0.30, '🏳️ ~200 COUNTRIES & CITIES', '#fbbf24');
      pill(W * 0.50, H * 0.74, '🛰️ SATELLITES · CARGO SHIPS · SMARTPHONES', '#a78bfa');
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
    }
  } else if (partId === 2) {
    // Shot 2A (0..0.42): Dissolving modern concepts
    if (prog < 0.44) {
      const items = ['NO COUNTRIES', 'NO CITIES', 'NO KINGS', 'NO TAXES', 'NO WI-FI'];
      items.forEach((lbl, i) => {
        if (prog > i * 0.07) pill(W * (0.18 + i * 0.16), H * (0.28 + (i % 2) * 0.08), '✕ ' + lbl, '#f87171');
      });
    } else {
      // Shot 2B (0.44..1.0): Human adventure montage pills
      const beats = [
        [0.44, W * 0.20, H * 0.30, '🪨 BANGING TWO ROCKS'],
        [0.58, W * 0.40, H * 0.24, '🔺 BUILDING PYRAMIDS'],
        [0.72, W * 0.62, H * 0.30, '⛵ CONNECTING OCEANS'],
        [0.84, W * 0.82, H * 0.24, '👨‍🚀 FOOTPRINTS ON THE MOON']
      ];
      beats.forEach(([p0, x, y, lbl]) => { if (prog >= p0) pill(x, y, lbl, '#fbbf24'); });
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
    // Snap to darkness on final beat ("Welcome to Chapter One: Before Anything")
    if (prog > 0.88) {
      ctx.fillStyle = `rgba(2,6,23,${Math.min(1, (prog - 0.88) / 0.10)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f8fafc'; ctx.font = '800 32px Inter, system-ui, sans-serif';
      ctx.fillText('CHAPTER ONE: BEFORE ANYTHING', W * 0.5, H * 0.5);
    }
  } else if (partId === 4) {
    // Big Bang: Planck Spark -> Metric Expansion -> Quarks to H & He
    if (prog < 0.35) pill(W * 0.5, H * 0.22, '✨ 13.8 Ga · PLANCK SINGULARITY (NO "WHERE" YET)', '#fde047');
    else if (prog < 0.68) pill(W * 0.5, H * 0.22, '🌌 METRIC EXPANSION OF SPACE ITSELF', '#38bdf8');
    else {
      pill(W * 0.28, H * 0.24, '⚛️ QUARKS → PROTONS & NEUTRONS', '#f472b6');
      pill(W * 0.72, H * 0.24, '🫧 FIRST HYDROGEN (H) & HELIUM (He)', '#38bdf8');
    }
  } else if (partId === 5) {
    // Cosmic Dawn -> Stellar Fusion Elements -> Supernova
    if (prog < 0.42) pill(W * 0.5, H * 0.22, '⭐ COSMIC DAWN · FIRST BLAZING STARS IGNITE', '#38bdf8');
    else if (prog < 0.74) {
      pill(W * 0.24, H * 0.24, 'C · CARBON', '#fbbf24');
      pill(W * 0.41, H * 0.24, 'O · OXYGEN', '#38bdf8');
      pill(W * 0.59, H * 0.24, 'Si · SILICON', '#a78bfa');
      pill(W * 0.76, H * 0.24, 'Fe · IRON', '#f87171');
    } else pill(W * 0.5, H * 0.22, '💥 SUPERNOVA · SEEDING STARDUST ACROSS SPACE', '#fb923c');
  } else if (partId === 6) {
    // Solar System & Proto-Earth
    if (prog < 0.45) pill(W * 0.5, H * 0.22, '☀️ 4.6 Ga · YELLOW SUN IGNITES IN MILKY WAY', '#fde047');
    else pill(W * 0.5, H * 0.22, '🪨 GRAINS → PEBBLES → BOULDERS → PROTO-EARTH', '#fb923c');
  } else if (partId === 7) {
    // Theia Collision -> 23.5° Tilt & Moon
    if (prog < 0.38) pill(W * 0.5, H * 0.22, '☄️ MARS-SIZED PROTO-PLANET THEIA APPROACHING', '#fb923c');
    else if (prog < 0.68) pill(W * 0.5, H * 0.22, '💥 4.5 Ga · THEIA IMPACT & MOLTEN DEBRIS RING', '#fef08a');
    else pill(W * 0.5, H * 0.22, '🌕 OUR MOON FORMS · STABILIZES 23.5° TILT & TIDES', '#cbd5e1');
  } else if (partId === 8) {
    // Cooling Crust -> Million-Year Rainstorm -> Hydrothermal Vents
    if (prog < 0.40) pill(W * 0.5, H * 0.22, '🌋 VOLCANIC STEAM + COMET ICE CONDENSE', '#fb923c');
    else if (prog < 0.76) pill(W * 0.5, H * 0.22, '🌧️ MILLIONS OF YEARS OF RAIN → FIRST GLOBAL OCEANS', '#38bdf8');
    else pill(W * 0.5, H * 0.22, '🧪 HYDROTHERMAL VENTS · EARTH\'S CHEMISTRY LAB', '#34d399');
  } else if (partId === 9) {
    // Origin of Life -> Cyanobacteria Photosynthesis
    if (prog < 0.50) pill(W * 0.5, H * 0.20, '🧬 3.8 Ga · FIRST MICROSCOPIC CELLS FLICKER TO LIFE', '#34d399');
    else pill(W * 0.5, H * 0.20, '🌿 2.4 Ga · CYANOBACTERIA: SUNLIGHT + H₂O + CO₂ → O₂', '#6ee7b7');
  } else if (partId === 10) {
    // Great Oxidation -> Snowball Earth -> Eukaryotes
    if (prog < 0.48) pill(W * 0.5, H * 0.22, '❄️ GREAT OXIDATION · BLUE SKY · OZONE · SNOWBALL EARTH', '#bae6fd');
    else pill(W * 0.5, H * 0.22, '✨ THE THAW · COMPLEX EUKARYOTIC CELLS EMERGE', '#fde047');
  }
  ctx.restore();
}
