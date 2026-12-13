// Project Pigeon 2-3 word captions: NO background, large type, active word gold #ffd97a
export const SEGMENTS = [
  { start: 0.000, end: 9.561,  text: 'Have you ever noticed that bees build their honeycombs using perfect little hexagons? Seriously, who taught these bees geometry? Did they go to architecture school?' },
  { start: 9.561, end: 19.644, text: 'But here is the crazy part: those little hexagons are not just for looking pretty. They are actually one of the smartest shapes in nature. And bees do not even need calculators.' },
  { start: 19.644, end: 38.766, text: 'Why hexagons? Because they fit together without leaving gaps, like a giant natural puzzle. And they can create plenty of storage space while using surprisingly little wax. That is important because making wax takes energy. Basically, bees are trying to build the biggest pantry without wasting their building materials!' },
  { start: 38.766, end: 58.958, text: 'But wait. Here is where things get even more interesting. Bees do not sit around drawing perfect hexagons with tiny rulers. They build wax cells, and their movements, together with the physical properties of warm, soft wax, help shape the familiar hexagonal pattern. Nature is doing some of the engineering for them!' },
  { start: 58.958, end: 73.482, text: 'So the next time you see a honeycomb, remember: it is not just a bunch of tiny rooms filled with honey. It is an incredibly efficient structure, built by insects with wings, teamwork, and absolutely no student loan debt!' },
  { start: 73.482, end: 82.155, text: 'Nature really knows how to build smart. Follow for more amazing mysteries hiding in everyday life. Stay curious with Mr. Syn!' },
];

const CHUNKS = [];
for (const seg of SEGMENTS) {
  const words = seg.text.trim().split(/\s+/);
  const wDur = (seg.end - seg.start) / words.length;
  for (let i = 0; i < words.length; i += 3) {
    const slice = words.slice(i, i + 3);
    const cStart = seg.start + i * wDur;
    const cEnd = seg.start + Math.min(words.length, i + 3) * wDur;
    CHUNKS.push({ start: cStart, end: cEnd, words: slice.map((w, k) => ({ word: w, start: cStart + k * wDur, end: cStart + (k + 1) * wDur })) });
  }
}

export function drawOverlay(ctx, W, H, t, showCC = true) {
  ctx.clearRect(0, 0, W, H);
  if (!showCC) return;
  const chunk = CHUNKS.find(c => t >= c.start && t < c.end);
  if (!chunk) return;

  ctx.save();
  ctx.font = `900 ${Math.round(W * 0.072)}px system-ui, -apple-system, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.92)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;

  const spaceW = ctx.measureText(' ').width;
  const widths = chunk.words.map(w => ctx.measureText(w.word).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + spaceW * (chunk.words.length - 1);
  let x = (W - totalW) / 2;
  const y = H * 0.84;

  chunk.words.forEach((w, i) => {
    ctx.fillStyle = (t >= w.start && t < w.end) ? '#ffd97a' : '#ffffff';
    ctx.fillText(w.word, x, y);
    x += widths[i] + spaceW;
  });
  ctx.restore();
}
