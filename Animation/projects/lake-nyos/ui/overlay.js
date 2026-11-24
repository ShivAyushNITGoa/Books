function captions(c, time, cues) {
  const cue = cues.find(item => time >= item.start && time < item.end);
  if (!cue) return;
  c.font = '31px Caption';
  const words = cue.text.split(/\s+/);
  // Per-word spans: each cue's duration is shared out by word length
  // (measured speech activity, not forced alignment). The span containing
  // the current narration time is the word being spoken right now.
  const weights = words.map(word => Math.max(2, word.length));
  const total = weights.reduce((a, b) => a + b, 0);
  let cursor = cue.start;
  const spans = weights.map(weight => {
    const start = cursor;
    cursor += (cue.end - cue.start) * weight / total;
    return [start, cursor];
  });
  let active = -1;
  for (let i = 0; i < spans.length; i++) if (time >= spans[i][0] && time < spans[i][1]) active = i;
  if (active < 0 && time >= cue.end) active = spans.length - 1;
  const space = c.measureText(' ').width;
  const lines = [[]];
  let lineWidth = 0;
  words.forEach((word, index) => {
    const width = c.measureText(word).width;
    const add = lines.at(-1).length ? space + width : width;
    if (lines.at(-1).length && lineWidth + add > 625) { lines.push([index]); lineWidth = width; }
    else { lines.at(-1).push(index); lineWidth += add; }
  });
  const y = 1083 - (lines.length - 1) * 21;
  const gradient = c.createLinearGradient(0, 950, 0, 1205);
  gradient.addColorStop(0, '#0c293600');
  gradient.addColorStop(0.5, '#0c2936c5');
  gradient.addColorStop(1, '#0c293640');
  c.fillStyle = gradient; c.fillRect(0, 950, 720, 255);
  c.textAlign = 'left'; c.lineWidth = 4.5; c.lineJoin = 'round';
  lines.forEach((line, row) => {
    const widths = line.map(index => c.measureText(words[index]).width);
    const totalWidth = widths.reduce((a, b) => a + b, 0) + space * (line.length - 1);
    let x = 360 - totalWidth / 2;
    const baseY = y + row * 42;
    line.forEach((index, i) => {
      const isActive = index === active;
      const wy = isActive ? baseY - 2 : baseY;
      c.strokeStyle = '#183946';
      c.strokeText(words[index], x, wy);
      c.fillStyle = isActive ? '#ffd97a' : '#fff6db';
      c.fillText(words[index], x, wy);
      x += widths[i] + space;
    });
  });
}

export function drawOverlay(c, width, state, camera, narration, cc) {
  c.save(); c.scale(width / 720, width / 720);
  const vignette = c.createRadialGradient(360, 570, 300, 360, 640, 930);
  vignette.addColorStop(0, '#153b4600');
  vignette.addColorStop(1, '#153b4624');
  c.fillStyle = vignette; c.fillRect(0, 0, 720, 1280);
  if (cc) captions(c, state.t, narration.captions);
  c.fillStyle = '#c9d7c653'; c.fillRect(29, 1240, 662, 3);
  c.fillStyle = '#e6ac60'; c.fillRect(29, 1240, 662 * state.t / narration.duration, 3);
  c.restore();
}
