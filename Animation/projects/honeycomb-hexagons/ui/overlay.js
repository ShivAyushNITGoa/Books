// Pigeon-Missile-style 2-3 word captions (NO background box, large crisp type,
// active word highlighted gold #ffd97a, clean drop shadow) + minimal contextual overlays.

// Auto-generate deterministic word-timed 2-3 word chunks for each narration segment
function buildWordChunks(segments) {
  const chunks = [];
  for (const seg of segments) {
    const words = seg.text.trim().split(/\s+/);
    const dur = seg.end - seg.start;
    const wDur = dur / words.length;
    for (let i = 0; i < words.length; i += 3) {
      const slice = words.slice(i, i + 3);
      const cStart = seg.start + i * wDur;
      const cEnd = seg.start + Math.min(words.length, i + 3) * wDur;
      chunks.push({
        start: cStart,
        end: cEnd,
        words: slice.map((w, k) => ({
          word: w,
          start: cStart + k * wDur,
          end: cStart + (k + 1) * wDur,
        })),
      });
    }
  }
  return chunks;
}

export const NARRATION_SEGMENTS = [
  { start: 0.000, end: 9.561,  text: 'Have you ever noticed that bees build their honeycombs using perfect little hexagons? Seriously, who taught these bees geometry? Did they go to architecture school?' },
  { start: 9.561, end: 19.644, text: 'But here is the crazy part: those little hexagons are not just for looking pretty. They are actually one of the smartest shapes in nature. And bees do not even need calculators.' },
  { start: 19.644, end: 38.766, text: 'Why hexagons? Because they fit together without leaving gaps, like a giant natural puzzle. And they can create plenty of storage space while using surprisingly little wax. That is important because making wax takes energy. Basically, bees are trying to build the biggest pantry without wasting their building materials!' },
  { start: 38.766, end: 58.958, text: 'But wait. Here is where things get even more interesting. Bees do not sit around drawing perfect hexagons with tiny rulers. They build wax cells, and their movements, together with the physical properties of warm, soft wax, help shape the familiar hexagonal pattern. Nature is doing some of the engineering for them!' },
  { start: 58.958, end: 73.482, text: 'So the next time you see a honeycomb, remember: it is not just a bunch of tiny rooms filled with honey. It is an incredibly efficient structure, built by insects with wings, teamwork, and absolutely no student loan debt!' },
  { start: 73.482, end: 82.155, text: 'Nature really knows how to build smart. Follow for more amazing mysteries hiding in everyday life. Stay curious with Mr. Syn!' },
];

const CHUNKS = buildWordChunks(NARRATION_SEGMENTS);

export function drawOverlay(ctx, W, H, t, partIdx, prog, showCaptions = true) {
  ctx.clearRect(0, 0, W, H);

  // Contextual educational overlays (only when narration calls for them)
  if (partIdx === 2 && prog > 0.25) {
    const m = Math.max(0, Math.min(1, (prog - 0.25) / 0.45));
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.80)';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(110, 1140, 860, 290, 26); ctx.fill(); ctx.stroke();
    ctx.font = '900 32px system-ui, sans-serif';
    ctx.fillStyle = '#ffd97a';
    ctx.fillText('WAX-SAVING METER', 155, 1198);
    [
      ['Triangles', 0.58, '#f87171', 'HIGH WAX'],
      ['Squares', 0.74, '#fb923c', 'MEDIUM'],
      ['Hexagons', 0.98, '#4ade80', 'BEST! -18% WAX'],
    ].forEach(([lbl, pct, col, val], i) => {
      const y = 1236 + i * 62;
      ctx.font = '700 26px system-ui, sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(lbl, 155, y + 25);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath(); ctx.roundRect(335, y, 580, 34, 17); ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.roundRect(335, y, 580 * pct * m, 34, 17); ctx.fill();
      if (m > 0.4) {
        ctx.font = '800 21px system-ui, sans-serif';
        ctx.fillStyle = '#0f172a';
        ctx.fillText(val, 356, y + 24);
      }
    });
    ctx.restore();
  }

  if (partIdx === 4 && prog > 0.55) {
    ctx.save();
    ctx.translate(W / 2, 1340);
    ctx.rotate(-0.035);
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#dcfce7';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(-330, -46, 660, 92, 22); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = '900 38px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('$0 STUDENT LOAN DEBT 🎓', 0, 14);
    ctx.restore();
  }

  if (partIdx === 5) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.roundRect(280, 1290, 520, 82, 41); ctx.fill();
    ctx.font = '900 34px system-ui, sans-serif';
    ctx.fillStyle = '#0f172a';
    ctx.fillText('FOLLOW FOR MORE 🐝✨', W / 2, 1343);
    ctx.restore();
  }

  // Pigeon-missile style captions: 2-3 words, NO background, large type, active word gold #ffd97a
  if (!showCaptions) return;
  const chunk = CHUNKS.find(c => t >= c.start && t < c.end);
  if (!chunk) return;

  ctx.save();
  ctx.font = '900 76px system-ui, -apple-system, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 5;

  const spaceW = ctx.measureText(' ').width;
  const widths = chunk.words.map(w => ctx.measureText(w.word).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + spaceW * (chunk.words.length - 1);
  let x = (W - totalW) / 2;
  const y = H - 310;

  chunk.words.forEach((w, i) => {
    const active = t >= w.start && t < w.end;
    ctx.fillStyle = active ? '#ffd97a' : '#ffffff';
    ctx.fillText(w.word, x, y);
    x += widths[i] + spaceW;
  });
  ctx.restore();
}
