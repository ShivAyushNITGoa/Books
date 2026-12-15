// robot-arm — 2D overlay: channel captions (2-3 words + spoken-word
// highlight), comic pops, color-swipe wipes, outro end card.

import { popAt } from '../direction/shots.js';
import { WIPES, DURATION } from '../direction/timing.js';

const FAM = 'system-ui, "Segoe UI", sans-serif';
const CREAM = '#fdf1d8';
const GOLD = '#f2b138';
const RED = '#e4572e';
const NAVY = '#101a2e';

export function createOverlay({ w: W, h: H, narration }) {
  const canvas = document.getElementById('ov');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const cues = narration.captions;

  const logoImg = new Image();
  logoImg.src = 'assets/logo-circle.png';

  // binary search active cue
  function cueAt(t) {
    let lo = 0, hi = cues.length - 1, found = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (cues[mid].start <= t) { found = mid; lo = mid + 1; } else hi = mid - 1;
    }
    if (found < 0) return null;
    const c = cues[found];
    return t <= c.end + 0.02 ? c : null;
  }

  function drawCaptions(t) {
    const c = cueAt(t);
    if (!c) return null;
    const barX = W * 0.03, barW = W * 0.94;
    const barH = H * 0.105;
    const barY = H * 0.862;
    const inner = barW * 0.9;

    // measure words at a base size, shrink to fit
    let size = Math.round(H * 0.045);
    let wordsW = 0;
    const measure = (sz) => {
      ctx.font = `800 ${sz}px ${FAM}`;
      let total = 0;
      for (const w of c.words) total += ctx.measureText(w.w).width;
      total += (c.words.length - 1) * sz * 0.28;
      return total;
    };
    while (size > 18 && measure(size) > inner) size -= 2;
    wordsW = measure(size);

    // current word: last word whose start <= t (highlight holds through gaps)
    let cur = 0;
    c.words.forEach((w, i) => { if (t >= w.start - 0.001) cur = i; });

    // entrance slide
    const age = t - c.start;
    const slide = age < 0.12 ? (1 - age / 0.12) * 26 : 0;

    // bar
    ctx.save();
    ctx.translate(0, slide);
    const r = 22;
    ctx.fillStyle = 'rgba(13,20,38,0.93)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, r);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(242,177,56,0.9)';
    ctx.stroke();
    // channel gold rail along the bottom
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.roundRect(barX + 14, barY + barH - 16, barW - 28, 8, 4);
    ctx.fill();

    // words
    ctx.font = `800 ${size}px ${FAM}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    let x = barX + (barW - wordsW) / 2;
    const cy = barY + barH * 0.44;
    c.words.forEach((w, i) => {
      const ww = ctx.measureText(w.w).width;
      const isCur = i === cur;
      const isPast = i < cur;
      if (isCur) {
        // slight pop on the spoken word
        const wa = Math.min(1, Math.max(0, (t - w.start) / 0.07));
        ctx.save();
        ctx.translate(x + ww / 2, cy);
        ctx.scale(1 + 0.07 * Math.sin(wa * Math.PI), 1 + 0.07 * Math.sin(wa * Math.PI));
        ctx.fillStyle = GOLD;
        ctx.fillText(w.w, -ww / 2, 0);
        ctx.restore();
      } else {
        ctx.fillStyle = isPast ? 'rgba(253,241,216,0.42)' : CREAM;
        ctx.fillText(w.w, x, cy);
      }
      x += ww + size * 0.28;
    });
    ctx.restore();
    return { text: c.text, word: c.words[cur].w, size };
  }

  function drawPop(t) {
    const p = popAt(t);
    if (!p) return null;
    const age = p.age;
    const inU = Math.min(1, age / 0.26);
    const c1 = 1.70158, c3 = c1 + 1;
    const s = inU >= 1 ? 1 : 1 + c3 * Math.pow(inU - 1, 3) + c1 * Math.pow(inU - 1, 2);
    let alpha = 1;
    if (age > 0.92) alpha = Math.max(0, 1 - (age - 0.92) / 0.23);
    const maxW = W * 0.92;
    let size = Math.round(H * 0.075);
    ctx.font = `900 ${size}px ${FAM}`;
    while (size > 20 && ctx.measureText(p.text).width > maxW) {
      size -= 4;
      ctx.font = `900 ${size}px ${FAM}`;
    }
    const tw = ctx.measureText(p.text).width;
    const cy = p.pos === 'top' ? H * 0.145 : H * 0.315;
    const rot = (p.pos === 'top' ? -3.5 : 3) * Math.PI / 180;
    const fill = p.color === 'gold' ? GOLD : p.color === 'red' ? RED : CREAM;
    const ink = p.color === 'red' ? CREAM : NAVY;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W / 2, cy);
    ctx.rotate(rot);
    ctx.scale(s, s);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(10, size * 0.16);
    ctx.strokeStyle = NAVY;
    ctx.strokeText(p.text, 0, 0);
    ctx.lineWidth = Math.max(4, size * 0.05);
    ctx.strokeStyle = p.color === 'gold' ? '#7a5510' : p.color === 'red' ? '#7a2c17' : '#b09a6a';
    ctx.strokeText(p.text, 0, 0);
    ctx.fillStyle = fill;
    ctx.fillText(p.text, 0, 0);
    ctx.restore();
    return { text: p.text, w: tw, size };
  }

  const WIPE_COLORS = [GOLD, RED, '#1d2f52', CREAM];
  function drawWipe(t) {
    for (let i = 0; i < WIPES.length; i++) {
      const w = WIPES[i];
      const dur = 0.36;
      if (t < w || t > w + dur) continue;
      const u = (t - w) / dur;
      const cols = [WIPE_COLORS[i % WIPE_COLORS.length],
        WIPE_COLORS[(i + 1) % WIPE_COLORS.length],
        WIPE_COLORS[(i + 2) % WIPE_COLORS.length]];
      // slab slides in from the right (cover), holds, exits left (uncover)
      let dx;
      if (u < 0.45) dx = (1 - u / 0.45) * W;
      else if (u < 0.55) dx = 0;
      else dx = -((u - 0.55) / 0.45) * W;
      ctx.fillStyle = cols[0];
      ctx.fillRect(dx, 0, W, H);
      // accent stripes ride along (slight lag for depth)
      ctx.fillStyle = cols[1];
      ctx.fillRect(dx * 0.96, H * 0.6, W, H * 0.16);
      ctx.fillStyle = cols[2];
      ctx.fillRect(dx * 0.92, H * 0.8, W, H * 0.05);
      return { i, u, dx };
    }
    return null;
  }

  function drawEndCard(t) {
    if (t < 110.96) return false;
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 0, W, H);
    // subtle vignette stripes
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let x = 0; x < W; x += 96) ctx.fillRect(x, 0, 22, H);

    const age = t - 111.1;
    const inU = Math.min(1, Math.max(0, age / 0.4));
    const c1 = 1.70158, c3 = c1 + 1;
    const s = inU <= 0 ? 0.001 : inU >= 1 ? 1 : 1 + c3 * Math.pow(inU - 1, 3) + c1 * Math.pow(inU - 1, 2);

    // title
    let size = Math.round(W * 0.115);
    const title = 'BUILT FROM SCRATCH.';
    ctx.font = `900 ${size}px ${FAM}`;
    while (size > 24 && ctx.measureText(title).width > W * 0.92) {
      size -= 4;
      ctx.font = `900 ${size}px ${FAM}`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const ty = H * 0.2;
    ctx.save();
    ctx.translate(W / 2, ty);
    ctx.scale(Math.max(0.001, s), Math.max(0.001, s));
    ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.18;
    ctx.strokeStyle = '#0a1120';
    ctx.strokeText(title, 0, 0);
    ctx.fillStyle = GOLD;
    ctx.fillText(title, 0, 0);
    ctx.restore();

    // circular logo
    if (logoImg.complete && logoImg.naturalWidth) {
      const S = W * 0.44 * Math.max(0.001, s);
      ctx.save();
      ctx.globalAlpha = Math.min(1, inU * 1.4);
      ctx.drawImage(logoImg, W / 2 - S / 2, H * 0.52 - S / 2, S, S);
      ctx.restore();
    }

    // wordmark
    const wm = 'This is AnimationJsx!';
    let wsize = Math.round(W * 0.06);
    ctx.font = `800 ${wsize}px ${FAM}`;
    while (wsize > 18 && ctx.measureText(wm).width > W * 0.9) {
      wsize -= 2;
      ctx.font = `800 ${wsize}px ${FAM}`;
    }
    ctx.fillStyle = CREAM;
    ctx.fillText(wm, W / 2, H * 0.84);
    // gold underline
    const uw = Math.min(W * 0.6, ctx.measureText(wm).width + 60);
    ctx.fillStyle = GOLD;
    ctx.fillRect(W / 2 - uw / 2, H * 0.84 + wsize * 0.8, uw, 8);
    return true;
  }

  let last = null;
  let captionsOn = true;
  function draw(state) {
    const t = state.t;
    ctx.clearRect(0, 0, W, H);
    const cap = captionsOn ? drawCaptions(t) : null;
    const end = drawEndCard(t);
    const pop = end ? null : drawPop(t);
    const wipe = drawWipe(t);
    last = { t, cap, pop, wipe, end };
    return last;
  }

  return {
    canvas,
    draw,
    get debug() { return last; },
    debugCaption: () => (last && last.cap) || null,
    toggleCaptions: () => { captionsOn = !captionsOn; return captionsOn; },
    debugPop: () => (last && last.pop) || null,
    debugWipe: () => (last && last.wipe) || null,
    cueAt,
  };
}
