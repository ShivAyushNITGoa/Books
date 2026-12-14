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

  let narration = null;
  fetch('./narration.json').then(r => r.json()).then(j => { narration = j; }).catch(() => {});

  function resize() {
    const r = filmCanvas.getBoundingClientRect();
    cv.width = Math.max(2, Math.round(r.width * (window.devicePixelRatio > 1 ? 2 : 1)));
    cv.height = Math.max(2, Math.round(r.height * (window.devicePixelRatio > 1 ? 2 : 1)));
  }
  window.addEventListener('resize', resize);
  resize();

  function drawCaptions(t) {
    if (!captionsOn || !narration) return;
    const cue = narration.captions.find(c => t >= c.start && t < c.end);
    if (!cue) return;
    const W = cv.width, H = cv.height;
    const fs = Math.round(H * 0.042);
    ctx.font = `900 ${fs}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const y = H * 0.855;
    // active word highlight
    let x = W / 2;
    const words = cue.words;
    const widths = words.map(w => ctx.measureText(w.text + ' ').width);
    const total = widths.reduce((a, b) => a + b, 0);
    let sx = x - total / 2;
    const active = words.find(w => t >= w.start && t < w.end);
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const cx = sx + widths[i] / 2;
      ctx.lineWidth = fs * 0.32; ctx.lineJoin = 'round';
      ctx.strokeStyle = C.ink;
      ctx.strokeText(w.text, cx, y);
      ctx.fillStyle = active === w ? C.gold : C.cream;
      ctx.fillText(w.text, cx, y);
      sx += widths[i];
    }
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
    ctx.font = `900 ${Math.round(H * 0.085)}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = H * 0.026; ctx.strokeStyle = C.ink;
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

  return {draw, canvas: cv, toggleCaptions: () => { captionsOn = !captionsOn; return captionsOn; }};
}
