// 2D overlay on the film canvas (authored at 720 px wide, scaled):
//  • on-screen title "Why Are Honeycombs Hexagons?" over the establishing move
//  • captions: 2–3 words, large Caption type, no background (thin crisp drop
//    shadow only), active word in gold from forced-aligned word times
//  • a thin honey progress line
function captions(c, time, cues) {
  const cue = cues.find(item => time >= item.start && time < item.end);
  if (!cue) return;
  const words = cue.text.split(/\s+/), spans = cue.words.map(w => [w.start, w.end]);
  let active = -1;
  for (let i = 0; i < spans.length; i++) if (time >= spans[i][0]) active = i;
  let size = 82;
  const fit = () => { c.font = `${size}px Caption`; return {space: c.measureText(' ').width, widths: words.map(w => c.measureText(w).width)}; };
  let {space, widths} = fit();
  const lineWidth = () => widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
  while (lineWidth() > 660 && size > 56) { size -= 2; ({space, widths} = fit()); }
  let x = 360 - lineWidth() / 2;
  const baseY = 1095;
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  words.forEach((word, i) => {
    const on = i === active;
    c.save();
    c.shadowColor = '#2a1404d0'; c.shadowBlur = 0; c.shadowOffsetX = 2; c.shadowOffsetY = 4;
    c.fillStyle = on ? '#ffd97a' : '#fffaf0';
    c.fillText(word, x, on ? baseY - 4 : baseY);
    c.restore();
    x += widths[i] + space;
  });
}

function title(c, t) {
  const a = Math.min(1, t / .25) * (1 - Math.max(0, Math.min(1, (t - 3.35) / .45)));
  if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const drop = (1 - Math.min(1, t / .45)) * -30;
  c.font = '40px Caption'; c.fillStyle = '#ffd97a'; c.shadowColor = '#2a1404c0'; c.shadowOffsetX = 2; c.shadowOffsetY = 3;
  c.fillText('WHY ARE HONEYCOMBS', 360, 150 + drop);
  c.font = '92px Caption'; c.fillStyle = '#fffaf0'; c.shadowOffsetY = 5;
  c.fillText('HEXAGONS?', 360, 240 + drop);
  c.restore();
}

export function drawOverlay(c, width, state, narration, cc) {
  c.save(); c.scale(width / 720, width / 720);
  const v = c.createRadialGradient(360, 600, 320, 360, 640, 940);
  v.addColorStop(0, '#3a1e0000'); v.addColorStop(1, '#3a1e0026');
  c.fillStyle = v; c.fillRect(0, 0, 720, 1280);
  title(c, state.t);
  if (cc) captions(c, state.t, narration.captions);
  c.fillStyle = '#fff2d040'; c.fillRect(29, 1240, 662, 3);
  c.fillStyle = '#f2b234'; c.fillRect(29, 1240, 662 * state.t / narration.duration, 3);
  c.restore();
}
