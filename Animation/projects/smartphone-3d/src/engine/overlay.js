import {chapterAt, shotAt, cueAt} from './timeline.js';
import chaptersData from '../../data/chapters.json';

const W = 1920, H = 1080;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}

export class Overlay {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.w = canvas.width;
    this.h = canvas.height;
    this.scale = this.w / W;
  }

  setResolution(width, height) {
    this.canvas.width = width;
    this.canvas.height = height;
    this.w = width;
    this.h = height;
    this.scale = width / W;
  }

  draw(t, showCaptions = true, captionInset = 96) {
    const ctx = this.ctx;
    const ch = chapterAt(t);
    const shot = shotAt(t);
    ctx.clearRect(0, 0, this.w, this.h);
    this.drawAtmosphere(ctx, ch);
    this.drawTopBar(ctx, t, ch);
    if (ch?.inGap) this.drawChapterCard(ctx, t, ch);
    if (shot && !ch?.inGap) this.drawLowerThird(ctx, t, shot);
    if (showCaptions) this.drawCaptions(ctx, t, captionInset);
    if (ch?.credits) this.drawCredits(ctx, t, ch);
  }

  drawAtmosphere(ctx, ch) {
    const g = ctx.createLinearGradient(0, 0, 0, this.h);
    g.addColorStop(0, 'rgba(2,5,10,.22)');
    g.addColorStop(0.55, 'rgba(2,5,10,0)');
    g.addColorStop(1, 'rgba(2,5,10,.55)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.w, this.h);
  }

  drawTopBar(ctx, t, ch) {
    const pad = 34 * this.scale;
    const y = 30 * this.scale;
    ctx.save();
    ctx.font = `600 ${17 * this.scale}px Inter, system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    const idx = chaptersData.chapters.findIndex(c => c.id === ch?.id);
    const label = ch ? `${String(idx + 1).padStart(2, '0')} · ${ch.title.toUpperCase()}` : '';
    ctx.fillStyle = 'rgba(220,240,255,.78)';
    ctx.fillText(label, pad, y);
    const barW = this.w - pad * 2;
    ctx.fillStyle = 'rgba(160,200,255,.16)';
    ctx.fillRect(pad, y + 18 * this.scale, barW, 1.5 * this.scale);
    const prog = Math.max(0, Math.min(1, t / chaptersData.duration));
    const grad = ctx.createLinearGradient(pad, 0, pad + barW, 0);
    grad.addColorStop(0, '#7fd1ff');
    grad.addColorStop(1, '#ffd166');
    ctx.fillStyle = grad;
    ctx.fillRect(pad, y + 18 * this.scale, barW * prog, 1.5 * this.scale);
    ctx.restore();
  }

  drawChapterCard(ctx, t, ch) {
    const p = Math.max(0, Math.min(1, (t - ch.gapStart) / Math.max(0.01, ch.t0 - ch.gapStart)));
    const fadeIn = Math.min(1, p / 0.16);
    const fadeOut = Math.min(1, Math.max(0, (1 - p) / 0.12));
    const a = Math.min(fadeIn, fadeOut);
    const idx = chaptersData.chapters.findIndex(c => c.id === ch.id);
    ctx.save();
    ctx.globalAlpha = a;
    const cx = this.w / 2;
    const cy = this.h * 0.47;
    const s = this.scale;
    ctx.fillStyle = 'rgba(2,5,10,.38)';
    ctx.fillRect(0, 0, this.w, this.h);
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, this.w * 0.45);
    glow.addColorStop(0, 'rgba(90,150,220,.18)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(150,195,255,.8)';
    ctx.font = `600 ${22 * s}px Inter, system-ui, sans-serif`;
    ctx.fillText(`CHAPTER ${String(idx + 1).padStart(2, '0')}`, cx, cy - 150 * s);
    ctx.fillStyle = '#f2f7ff';
    ctx.font = `700 ${72 * s}px Inter, system-ui, sans-serif`;
    ctx.fillText(ch.title, cx, cy + 10 * s);
    ctx.fillStyle = 'rgba(190,215,250,.8)';
    ctx.font = `400 ${28 * s}px Inter, system-ui, sans-serif`;
    ctx.fillText(ch.subtitle, cx, cy + 62 * s);
    const lineW = 180 * s;
    const line = ctx.createLinearGradient(cx - lineW / 2, 0, cx + lineW / 2, 0);
    line.addColorStop(0, 'rgba(127,209,255,0)');
    line.addColorStop(0.5, 'rgba(127,209,255,.8)');
    line.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = line;
    ctx.fillRect(cx - lineW / 2, cy + 104 * s, lineW, 1.5 * s);
    ctx.restore();
  }

  drawLowerThird(ctx, t, shot) {
    const local = t - shot.start;
    const a = Math.min(1, local / 0.35) * Math.min(1, Math.max(0, (shot.end - t) / 0.35));
    if (a <= 0.01) return;
    const s = this.scale;
    const x = 44 * s;
    const y = this.h - 150 * s;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(4,9,16,.55)';
    roundRect(ctx, x, y - 18 * s, 12 * s, 12 * s, 2 * s);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x, y - 18 * s, 12 * s, 2 * s);
    ctx.font = `600 ${21 * s}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(235,245,255,.92)';
    ctx.fillText(shot.label, x + 24 * s, y);
    ctx.restore();
  }

  drawCaptions(ctx, t, inset = 96) {
    const cue = cueAt(t);
    if (!cue || t < cue.start - 0.02 || t > cue.end + 0.02) return;
    const s = this.scale;
    const fadeIn = Math.min(1, Math.max(0, (t - cue.start) / 0.14));
    const fadeOut = Math.min(1, Math.max(0, (cue.end + 0.24 - t) / 0.22));
    const alpha = Math.min(fadeIn, fadeOut);
    if (alpha <= 0.01) return;
    const words = cue.words || [];
    const current = words.findIndex(w => t >= w.s && t <= w.e);
    const tokens = [];
    let wi = 0;
    for (const chunk of String(cue.text || '').split(' ')) {
      if (!chunk) continue;
      const parts = chunk.split(/([.,;:!?—–])/);
      for (const part of parts) {
        if (!part) continue;
        if (/^[A-Za-z0-9'’-]+$/.test(part)) {
          const clean = part.toLowerCase().replace(/[^a-z0-9']/g, '');
          if (wi < words.length && words[wi].w.toLowerCase().replace(/[^a-z0-9']/g, '') === clean) {
            tokens.push({text: part, word: wi, attach: false});
            wi++;
          } else {
            tokens.push({text: part, word: null, attach: false});
          }
        } else {
          tokens.push({text: part, word: null, attach: true});
        }
      }
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `600 ${38 * s}px Inter, system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    const maxWidth = this.w * 0.82;
    const lines = [];
    let line = [];
    let lineW = 0;
    const pushLine = () => { if (line.length) { lines.push({tokens: line, width: lineW}); line = []; lineW = 0; } };
    for (const tok of tokens) {
      const width = ctx.measureText(tok.text).width;
      const space = line.length && !tok.attach ? ctx.measureText(' ').width : 0;
      if (line.length && lineW + space + width > maxWidth) {
        pushLine();
        line.push(tok); lineW = width;
      } else {
        line.push(tok); lineW += space + width;
      }
    }
    pushLine();
    const lineH = 46 * s;
    const totalH = Math.max(1, lines.length) * lineH;
    const bottom = this.h - inset * s;
    const top = bottom - totalH;
    const padX = 22 * s;
    const padY = 10 * s;
    const maxLine = Math.max(...lines.map(l => l.width), 1);
    const scrim = ctx.createLinearGradient(0, top - padY, 0, top + totalH + padY);
    scrim.addColorStop(0, 'rgba(3,7,13,0)');
    scrim.addColorStop(0.55, 'rgba(3,7,13,.28)');
    scrim.addColorStop(1, 'rgba(3,7,13,0)');
    ctx.fillStyle = scrim;
    ctx.fillRect(this.w / 2 - maxLine / 2 - padX * 2, top - padY, maxLine + padX * 4, totalH + padY * 2);
    ctx.shadowColor = 'rgba(0,0,0,.55)';
    ctx.shadowBlur = 16 * s;
    let yy = top + lineH / 2;
    for (const ln of lines) {
      let xx = this.w / 2 - ln.width / 2;
      for (let i = 0; i < ln.tokens.length; i++) {
        const tok = ln.tokens[i];
        const w = ctx.measureText(tok.text).width;
        const isCurrent = tok.word === current;
        ctx.fillStyle = isCurrent ? '#ffd166' : (tok.word === null ? 'rgba(210,225,245,.72)' : 'rgba(245,250,255,.96)');
        ctx.fillText(tok.text, xx, yy);
        if (i < ln.tokens.length - 1 && !ln.tokens[i + 1].attach) xx += w + ctx.measureText(' ').width;
        else xx += w;
      }
      yy += lineH;
    }
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  drawCredits(ctx, t, ch) {
    const s = this.scale;
    const start = ch.voEnd;
    const local = t - start;
    const a = Math.min(1, local / 1.2);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(2,5,10,.72)';
    ctx.fillRect(0, 0, this.w, this.h);
    const cx = this.w / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(150,195,255,.8)';
    ctx.font = `600 ${20 * s}px Inter, system-ui, sans-serif`;
    ctx.fillText('THE HIDDEN WORLD INSIDE YOUR SMARTPHONE', cx, 150 * s);
    ctx.strokeStyle = 'rgba(127,209,255,.35)';
    ctx.beginPath(); ctx.moveTo(cx - 180 * s, 180 * s); ctx.lineTo(cx + 180 * s, 180 * s); ctx.stroke();
    const lines = [
      'A rechargeable chemical power plant.',
      'A computer with billions of transistors.',
      'A miniature photography studio.',
      'A wireless communication system.',
      'A collection of electronic senses.',
      'A manufacturing achievement measured in nanometres.',
      '',
      'All inside something that fits in your pocket.'
    ];
    ctx.font = `400 ${27 * s}px Inter, system-ui, sans-serif`;
    let yy = 250 * s;
    for (const line of lines) {
      ctx.fillStyle = line ? 'rgba(235,245,255,.92)' : 'rgba(235,245,255,.18)';
      ctx.fillText(line, cx, yy);
      yy += 44 * s;
    }
    ctx.restore();
  }
}
