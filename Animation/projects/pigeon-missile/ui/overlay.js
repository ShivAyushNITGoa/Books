function wordSpans(cue) {
  // Forced-aligned per-word times when present (audio/words.json via
  // prepare_audio.py); otherwise share the cue out by word length.
  if (cue.words) return cue.words.map(w => [w.start, w.end]);
  const words = cue.text.split(/\s+/), weights = words.map(word => Math.max(2, word.length));
  const total = weights.reduce((a, b) => a + b, 0);
  let cursor = cue.start;
  return weights.map(weight => { const start = cursor; cursor += (cue.end - cue.start) * weight / total; return [start, cursor]; });
}

function captions(c, time, cues) {
  const cue = cues.find(item => time >= item.start && time < item.end);
  if (!cue) return;
  const words = cue.text.split(/\s+/), spans = wordSpans(cue);
  // Active word = the last word that has started; before the first word the
  // cue shows with no highlight (it may appear a beat early to stay readable).
  let active = -1;
  for (let i = 0; i < spans.length; i++) if (time >= spans[i][0]) active = i;
  // 2–3 words on one line, no background band: large heavy type, dark outline
  // and a soft shadow keep it readable over sky, grass and interiors.
  let size = 56;
  const fit = () => { c.font = `${size}px Caption`; const space = c.measureText(' ').width;
    return {space, widths: words.map(word => c.measureText(word).width)}; };
  let {space, widths} = fit();
  const lineWidth = () => widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
  while (lineWidth() > 640 && size > 38) { size -= 2; ({space, widths} = fit()); }
  let x = 360 - lineWidth() / 2;
  const baseY = 1090;
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.miterLimit = 2;
  words.forEach((word, index) => {
    const isActive = index === active;
    const wy = isActive ? baseY - 3 : baseY;
    c.save();
    c.shadowColor = '#0a1a22b0'; c.shadowBlur = 14; c.shadowOffsetY = 3;
    c.lineWidth = size * 0.2; c.strokeStyle = '#10262f';
    c.strokeText(word, x, wy);
    c.restore();
    c.fillStyle = isActive ? '#ffd97a' : '#fffaf0';
    c.fillText(word, x, wy);
    x += widths[index] + space;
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
