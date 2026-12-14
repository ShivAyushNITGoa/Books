/** Captions, kinetic pops, vignette, progress — 2D over the GL canvas. */
import {C} from '../world/art.js';
import {DURATION, FPS} from '../direction/timing.js';
import {POPS} from '../story/shots.js';

export function initOverlay(filmCanvas, opts = {}) {
  const cv = document.createElement('canvas');
  cv.id = 'overlay';
  Object.assign(cv.style, {
    position: 'absolute', inset: '0', width: '100%', height: '100%',
    pointerEvents: 'none',
  });
  const parent = filmCanvas.parentElement;
  if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
  parent.appendChild(cv);
  const ctx = cv.getContext('2d');
  let captionsOn = opts.params?.get('cc') !== '0';
  let captionKeyErrors = 0;

  let narration = null;
  fetch('./narration.json').then(r => r.json()).then(j => { narration = j; }).catch(() => {});

  function resize() {
    const r = filmCanvas.getBoundingClientRect();
    cv.width = Math.max(2, Math.round(r.width * (window.devicePixelRatio > 1 ? 2 : 1)));
    cv.height = Math.max(2, Math.round(r.height * (window.devicePixelRatio > 1 ? 2 : 1)));
  }
  window.addEventListener('resize', resize);
  resize();

  /** Resolve a cue's words to drawable strings. narration.json keys words as `w`. */
  function resolveCue(cue, t) {
    const items = [];
    for (const w of cue.words) {
      const text = typeof w.w === 'string' ? w.w : typeof w.text === 'string' ? w.text : '';
      if (!text) {
        captionKeyErrors++;
        if (captionKeyErrors === 1) {
          console.error(`caption word missing text (keys: ${Object.keys(w).join(',')})`);
        }
      }
      items.push({text, start: w.start, end: w.end});
    }
    const activeIdx = items.findIndex(w => t >= w.start && t < w.end);
    return {items, activeIdx};
  }

  function drawCaptions(t) {
    if (!captionsOn || !narration) return;
    const cue = narration.captions.find(c => t >= c.start && t < c.end);
    if (!cue) return;
    const {items, activeIdx} = resolveCue(cue, t);
    const W = cv.width, H = cv.height;
    let fs = Math.round(H * 0.046);
    const layout = f => {
      ctx.font = `900 ${f}px "Trebuchet MS", sans-serif`;
      const widths = items.map(w => ctx.measureText(w.text).width);
      const gap = f * 0.28;
      const total = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
      return {widths, gap, total};
    };
    let lay = layout(fs);
    const maxW = W * 0.94;
    let fitGuard = 0;
    while (lay.total > maxW && fs > H * 0.022 && fitGuard++ < 60) {
      fs = Math.max(Math.round(H * 0.022), fs - Math.max(1, Math.round(fs * 0.06)));
      lay = layout(fs);
    }
    const {widths, gap, total} = lay;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const y = H * 0.855;
    let sx = W / 2 - total / 2;
    for (let i = 0; i < items.length; i++) {
      const w = items[i];
      const isActive = i === activeIdx;
      const isSpoken = activeIdx >= 0 ? i < activeIdx : t >= w.end;
      ctx.save();
      if (isActive) {
        // pop the spoken word: slightly larger + gold
        ctx.translate(sx + widths[i] / 2, y);
        ctx.scale(1.1, 1.1);
        ctx.translate(-(sx + widths[i] / 2), -y);
      }
      ctx.lineWidth = fs * 0.34; ctx.lineJoin = 'round';
      ctx.strokeStyle = C.ink;
      ctx.strokeText(w.text, sx, y);
      ctx.fillStyle = isActive ? C.gold : isSpoken ? C.cream : 'rgba(255,243,214,0.62)';
      ctx.fillText(w.text, sx, y);
      ctx.restore();
      sx += widths[i] + gap;
    }
  }

  /** Test hook: what drawCaptions would paint at time t. */
  function debugCaption(t) {
    if (!narration) return {ready: false};
    const cue = narration.captions.find(c => t >= c.start && t < c.end);
    if (!cue) return {ready: true, cue: null, items: [], activeIdx: -1};
    const {items, activeIdx} = resolveCue(cue, t);
    return {ready: true, cue: {start: cue.start, end: cue.end, text: cue.text}, items, activeIdx};
  }

  function drawPop(t, state) {
    const pop = state.pop || POPS.find(p => t >= p[0] && t < p[1]);
    if (!pop) return;
    const [t0, t1, text, color] = pop;
    const u = Math.min(1, Math.max(0, (t - t0) / 0.35));
    const out = Math.min(1, Math.max(0, (t1 - t) / 0.3));
    const s = (1 - Math.pow(1 - u, 3)) * Math.min(1, out * 3);
    const W = cv.width, H = cv.height;
    ctx.save();
    ctx.translate(W / 2, H * 0.36);
    ctx.rotate(Math.sin(t * 14) * 0.03 * s);
    ctx.scale(s, s);
    let pfs = Math.round(H * 0.085);
    let popGuard = 0;
    ctx.font = `900 ${pfs}px "Trebuchet MS", sans-serif`;
    while (ctx.measureText(text).width > W * 0.92 && pfs > Math.round(H * 0.03) && popGuard++ < 60) {
      pfs -= Math.max(1, Math.round(pfs * 0.06));
      ctx.font = `900 ${pfs}px "Trebuchet MS", sans-serif`;
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(H * 0.012, pfs * 0.3); ctx.strokeStyle = C.ink;
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  function drawRail(t) {
    const W = cv.width, H = cv.height;
    const pad = W * 0.06, y = H * 0.965, w = W - pad * 2, h = Math.max(4, H * 0.008);
    ctx.fillStyle = 'rgba(18,32,58,0.7)';
    ctx.beginPath(); ctx.roundRect(pad, y, w, h, h / 2); ctx.fill();
    ctx.fillStyle = C.gold;
    ctx.beginPath(); ctx.roundRect(pad, y, w * Math.min(1, t / DURATION), h, h / 2); ctx.fill();
  }

  function drawVignette() {
    const W = cv.width, H = cv.height;
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.78);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(6,10,20,0.36)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function draw(state) {
    resize();
    ctx.clearRect(0, 0, cv.width, cv.height);
    drawVignette();
    drawPop(state.t, state);
    drawCaptions(state.t);
    drawRail(state.t);
  }

  return {draw, canvas: cv, debugCaption,
    toggleCaptions: () => { captionsOn = !captionsOn; return captionsOn; }};
}
