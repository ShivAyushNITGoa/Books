// Backdrops. The diagram scenes used to sit on a flat #fdfaf2 fill, which
// measured at luminance 250 - effectively blown out, with no tonal range and
// nothing for the eye to hold. Everything here exists to give the 2D plates
// depth: a warm gradient, a faint technical grid, a coloured wash behind the
// subject, and registration marks so each plate reads as a designed drawing.
import {WIDTH, HEIGHT} from './draw.js';
import {C} from './palette.js';
import * as D from './draw.js';

const TAU = Math.PI*2;

/** Warm plate for diagram scenes. `tint` is the accent wash behind the subject. */
export function paperPlate({tint='#f8a72b', grid=true, plate=true, vig=0.16, gentle=0, grainA=0.10}={}) {
  const ctx = D.ctx();
  const g = ctx.createLinearGradient(0, -60, 0, HEIGHT*1.08);
  g.addColorStop(0, '#fbf7ec');
  g.addColorStop(0.55, '#f6efe0');
  g.addColorStop(1, '#ece1cd');
  ctx.fillStyle = g; ctx.fillRect(0,0,3200,3200);

  // colour wash behind the centre so the subject has something to sit against
  const rg = ctx.createRadialGradient(WIDTH*0.5, HEIGHT*0.46, 40,
                                      WIDTH*0.5, HEIGHT*0.46, HEIGHT*0.92);
  rg.addColorStop(0, hexA(tint, 0.11 - gentle*0.04));
  rg.addColorStop(0.55, hexA(tint, 0.045 - gentle*0.02));
  rg.addColorStop(1, hexA(tint, 0));
  ctx.fillStyle = rg; ctx.fillRect(0,0,WIDTH,HEIGHT);

  // broad tonal drift so the paper is never one flat value
  const dg = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  dg.addColorStop(0, 'rgba(120,132,150,0.10)');
  dg.addColorStop(0.45, 'rgba(255,255,255,0.05)');
  dg.addColorStop(1, 'rgba(150,120,80,0.09)');
  ctx.fillStyle = dg; ctx.fillRect(0,0,WIDTH,HEIGHT);

  if (grid){
    // blueprint grid: 32px minor, 160px major, drawn with a little fade so it
    // reads as printing rather than a wireframe
    ctx.save();
    ctx.lineWidth = 1;
    for (let x=0; x<=WIDTH; x+=32){
      ctx.strokeStyle = x%160===0 ? 'rgba(84,96,112,0.105)' : 'rgba(84,96,112,0.05)';
      ctx.beginPath(); ctx.moveTo(x+0.5,0); ctx.lineTo(x+0.5,HEIGHT); ctx.stroke();
    }
    for (let y=0; y<=HEIGHT; y+=32){
      ctx.strokeStyle = y%160===0 ? 'rgba(84,96,112,0.105)' : 'rgba(84,96,112,0.05)';
      ctx.beginPath(); ctx.moveTo(0,y+0.5); ctx.lineTo(WIDTH,y+0.5); ctx.stroke();
    }
    ctx.restore();
  }

  if (plate){ plateFrame(); }

  // paper tooth: cached noise pattern, multiplied. This is what stops the
  // background reading as plastic and it costs one fillRect.
  D.grain(grainA);

  // soft dust and fibre flecks, deterministic so every frame is identical
  ctx.save();
  for (let i=0;i<150;i++){
    const x = (i*263.7)%WIDTH, y = (i*191.3)%HEIGHT;
    const r = 0.5 + ((i*37)%17)/17*1.7;
    ctx.fillStyle = i%3 ? 'rgba(150,128,96,0.07)' : 'rgba(255,255,255,0.10)';
    ctx.beginPath(); ctx.ellipse(x, y, r, r*0.7, i*0.7, 0, Math.PI*2); ctx.fill();
  }
  ctx.restore();

  // vignette: keeps the corners from competing with the centre
  const vg = ctx.createRadialGradient(WIDTH/2, HEIGHT/2, HEIGHT*0.38,
                                      WIDTH/2, HEIGHT/2, HEIGHT*1.0);
  vg.addColorStop(0,'rgba(60,48,30,0)');
  vg.addColorStop(1,`rgba(60,48,30,${vig})`);
  ctx.fillStyle = vg; ctx.fillRect(0,0,WIDTH,HEIGHT);
}

/** Corner registration ticks + a small figure label, like an engineering plate. */
export function plateFrame(label=''){
  const ctx = D.ctx();
  const m = 22, len = 26;
  ctx.save();
  ctx.strokeStyle = 'rgba(70,82,98,0.34)';
  ctx.lineWidth = 1.6;
  const corners = [[m,m,1,1],[WIDTH-m,m,-1,1],[m,HEIGHT-m,1,-1],[WIDTH-m,HEIGHT-m,-1,-1]];
  for (const [x,y,sx,sy] of corners){
    ctx.beginPath(); ctx.moveTo(x+sx*len, y); ctx.lineTo(x, y); ctx.lineTo(x, y+sy*len); ctx.stroke();
  }
  if (label){
    ctx.fillStyle = 'rgba(70,82,98,0.46)';
    ctx.font = '600 12px "FilmBold"';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(label, m+6, HEIGHT-m-8);
  }
  ctx.restore();
}

/** A soft tinted panel that a diagram object sits on - gives it a silhouette. */
export function panel(x, y, w, h, {color='#ffffff', alpha=0.72, r=18, shadow=0.10}={}){
  const ctx = D.ctx();
  const [px,py] = D.p(x,y,0);
  const pw = w*D.sc(1,0), ph = h*D.sc(1,0);
  ctx.save();
  if (shadow){
    ctx.shadowColor = `rgba(60,48,30,${shadow})`;
    ctx.shadowBlur = 26*D.sc(1,0);
    ctx.shadowOffsetY = 8*D.sc(1,0);
  }
  ctx.fillStyle = hexA(color, alpha);
  ctx.beginPath();
  ctx.roundRect(px-pw/2, py-ph/2, pw, ph, r*D.sc(1,0));
  ctx.fill();
  ctx.restore();
}

/** Chunky comic emphasis: radiating spikes, for gags and reveals. */
export function starburst(x, y, r, {color='#f8a72b', spikes=14, rot=0, alpha=1}={}){
  const ctx = D.ctx();
  const [px,py] = D.p(x,y,0);
  const R = r*D.sc(1,0);
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.beginPath();
  for (let i=0;i<spikes*2;i++){
    const a = rot + i*Math.PI/spikes;
    const rr = i%2 ? R*0.62 : R;
    const xx = px+Math.cos(a)*rr, yy = py+Math.sin(a)*rr;
    i ? ctx.lineTo(xx,yy) : ctx.moveTo(xx,yy);
  }
  ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  ctx.restore();
}

/** Comic sound-effect word, skewed and outlined. */
export function kapow(text, x, y, {size=64, color='#d94f45', rot=-0.06, alpha=1, depth=0}={}){
  const ctx = D.ctx();
  const [px,py] = D.p(x,y,depth);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(px,py); ctx.rotate(rot);
  const s = size*D.sc(1,depth);
  ctx.font = `64px "CaptionHeavy"`;
  ctx.textAlign='center'; ctx.textBaseline='middle';
  // outline then fill: gives the chunky sticker look
  ctx.lineWidth = s*0.22; ctx.lineJoin='round';
  ctx.strokeStyle = 'rgba(28,22,16,0.92)';
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/** Small cartoon creature used for the running jokes. */
export function critter(x, y, s=1, {kind='spider', depth=0, t=0, flip=1}={}){
  const ctx = D.ctx();
  const [px,py] = D.p(x,y,depth);
  const k = s*D.sc(1,depth);
  ctx.save(); ctx.translate(px,py); ctx.scale(flip*k,k);
  const ink = 'rgba(28,22,16,0.9)';
  if (kind==='spider'){
    // legs first
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.lineCap='round';
    for (let i=0;i<4;i++){
      const a = -0.9 + i*0.62;
      const wob = Math.sin(t*9+i)*0.10;
      for (const sgn of [-1,1]){
        ctx.beginPath();
        ctx.moveTo(sgn*10, -2);
        ctx.quadraticCurveTo(sgn*(34+Math.cos(a)*10), -18+Math.sin(a)*16+wob*20,
                             sgn*(52+Math.cos(a)*8), 6+Math.sin(a)*20);
        ctx.stroke();
      }
    }
    // bulbous body
    const g = ctx.createRadialGradient(-6,-8,2, 0,0,26);
    g.addColorStop(0,'#5b4a63'); g.addColorStop(1,'#2e2536');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0,0,26,22,0,0,TAU); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
    // eyes
    for (const ex of [-9, 9]){
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(ex,-6,6.5,0,TAU); ctx.fill();
      ctx.fillStyle='#1b1a1f'; ctx.beginPath(); ctx.arc(ex+1.5,-5,3.2,0,TAU); ctx.fill();
    }
  } else if (kind==='monkey') {
    ctx.fillStyle='#8a6a4e'; ctx.beginPath(); ctx.ellipse(0,4,24,20,0,0,TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0,-18,17,0,TAU); ctx.fill();
    ctx.fillStyle='#c9a887'; ctx.beginPath(); ctx.ellipse(0,-4,14,12,0,0,TAU); ctx.fill();
    ctx.fillStyle='#fff'; for (const ex of [-6,6]){ ctx.beginPath(); ctx.arc(ex,-20,4,0,TAU); ctx.fill(); }
    ctx.fillStyle='#1b1a1f'; for (const ex of [-6,6]){ ctx.beginPath(); ctx.arc(ex,-20,2,0,TAU); ctx.fill(); }
  } else if (kind==='bird'){
    ctx.fillStyle='#3d4c6b'; ctx.beginPath(); ctx.ellipse(0,0,18,13,0,0,TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(14,-8,9,0,TAU); ctx.fill();
    ctx.fillStyle=C.amber; ctx.beginPath();
    ctx.moveTo(22,-8); ctx.lineTo(34,-5); ctx.lineTo(22,-2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle=ink; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(-10,4); ctx.lineTo(-18,14); ctx.stroke();
  }
  ctx.restore();
}

function hexA(hex, a){
  const n = hex.replace('#','');
  const v = parseInt(n.length===3 ? n.split('').map(c=>c+c).join('') : n, 16);
  return `rgba(${(v>>16)&255},${(v>>8)&255},${v&255},${a})`;
}
