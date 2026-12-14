#!/usr/bin/env node
// Composition audit: finds dead space and framing overflow across every scene.
//
//   node tools/density.mjs            # all scenes, 3 moments each
//   node tools/density.mjs p1System   # just these
//
// For each sampled frame it measures where the *content* is, i.e. pixels that
// differ from the plate/sky colour in that region. It then reports:
//   coverage  - % of the frame carrying content (low = empty, high = busy)
//   bands     - content % in the top / middle / bottom third (0 = dead band)
//   bbox      - the content rectangle in 0..1 frame coords
//   CLIP      - content is jammed against an edge, usually a framing mistake
// It renders frames, never encodes video.

import {createCanvas, GlobalFonts} from '@napi-rs/canvas';
import path from 'node:path';
import {Renderer} from '../engine/render.js';
import * as SC from '../engine/scenes.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const only = process.argv.slice(2).filter(a=>!a.startsWith('--'));
const r = await new Renderer(ROOT, {captions:false}).init();
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','LBL');

const W = r.plan.width, H = r.plan.height;
const realPlan = r.plan, realShotAt = r.shotAt.bind(r);
const names = only.length ? only
  : Object.keys(SC).filter(k=>SC[k] && typeof SC[k].draw==='function');

// Background subtraction, not colour matching. Every scene sits on a smooth
// field (plate gradient, sky, vignette, light grid); those are all low-frequency,
// so a wide horizontal box blur reconstructs them and anything that survives the
// subtraction is actual drawing. Comparing to a row's modal colour instead made
// the vignette look like content and flagged all 54 scenes as clipped.
function rows(){
  const buf = r.toRGBA();
  const mask = new Uint8Array(W*H);
  const colCount = new Int32Array(H);
  const RAD = 48;
  const lum = new Float32Array(W);
  for (let y=0;y<H;y++){
    for (let x=0;x<W;x++){
      const i=(y*W+x)*4;
      lum[x] = 0.299*buf[i] + 0.587*buf[i+1] + 0.114*buf[i+2];
    }
    // prefix sums for the sliding mean
    const pre = new Float64Array(W+1);
    for (let x=0;x<W;x++) pre[x+1] = pre[x] + lum[x];
    for (let x=0;x<W;x++){
      const a0 = Math.max(0, x-RAD), b0 = Math.min(W, x+RAD+1);
      const bg = (pre[b0]-pre[a0]) / (b0-a0);
      if (Math.abs(lum[x]-bg) > 10){ mask[y*W+x]=1; colCount[y]++; }
    }
  }
  return {mask, colCount};
}

console.log('scene                   cov%  top  mid  bot   bbox x0,x1  y0,y1   flags');
const report = [];
for (const name of names){
  const scene = SC[name];
  if (!scene || !scene.draw){ console.log('missing', name); continue; }
  const dur = scene.profile?.target || 3;
  const acc = {cov:0, top:0, mid:0, bot:0, n:0, x0:1, x1:0, y0:1, y1:0, clip:0};
  for (const frac of [0.25, 0.55, 0.85]){
    const f = Math.round(dur*frac*24);
    r.plan = {...realPlan, shots:[{i:0, scene:name, t0:0, t1:dur, dur,
      frames:Math.round(dur*24), framing:0, cam:scene.framings[0],
      driftX:0, driftY:0, dolly:0, transition:'cut', captions:[]}],
      totalFrames: Math.round(dur*24)};
    r.shotAt = ()=>[{shot:r.plan.shots[0], idx:0}][0];
    r.errors = null;
    r.drawFrame(f);
    if (r.errors){ console.log(name, 'ERR', r.errors[0].msg); continue; }
    const {mask, colCount} = rows();
    const third = Math.floor(H/3);
    // bands are measured on the interior only: the plate frame and the vignette
    // are always there and would mask genuinely empty regions
    const inset = Math.round(W*0.06);
    const band = (a,b)=>{ let c=0; for(let y=a;y<b;y++)
      for (let x=inset;x<W-inset;x++) c+=mask[y*W+x];
      return c/((W-2*inset)*(b-a))*100; };
    const T=band(0,third), M=band(third,2*third), B=band(2*third,H);
    let x0=W, x1=0, y0=H, y1=0, cov=0;
    for (let y=0;y<H;y++){
      if (!colCount[y]) continue;
      if (y<y0) y0=y; if (y>y1) y1=y;
      for (let x=0;x<W;x++) if (mask[y*W+x]){ if(x<x0)x0=x; if(x>x1)x1=x; }
    }
    cov = colCount.reduce((a,b)=>a+b,0)/(W*H)*100;
    acc.cov+=cov; acc.top+=T; acc.mid+=M; acc.bot+=B; acc.n++;
    acc.x0=Math.min(acc.x0,x0/W); acc.x1=Math.max(acc.x1,x1/W);
    acc.y0=Math.min(acc.y0,y0/H); acc.y1=Math.max(acc.y1,y1/H);
    // clipping means a real object runs off the frame, not the plate's corner
    // ticks: require a long contiguous run of content along an edge.
    const run = (get) => { let best=0, cur=0;
      for (let i=0;i<W;i++){ if (get(i)) { cur++; if (cur>best) best=cur; } else cur=0; }
      return best/W; };
    const runV = (get) => { let best=0, cur=0;
      for (let i=0;i<H;i++){ if (get(i)) { cur++; if (cur>best) best=cur; } else cur=0; }
      return best/H; };
    const edgeHits = [
      run(x=>mask[2*W+x]), run(x=>mask[(H-3)*W+x]),
      runV(y=>mask[y*W+2]), runV(y=>mask[y*W+W-3]),
    ].filter(v=>v>0.30).length;
    if (edgeHits) acc.clip++;
  }
  if (!acc.n) continue;
  const cov=acc.cov/acc.n, top=acc.top/acc.n, mid=acc.mid/acc.n, bot=acc.bot/acc.n;
  const flags=[];
  if (acc.clip) flags.push('CLIP');
  if (top < 3) flags.push('DEAD-TOP');
  if (bot < 3) flags.push('DEAD-BOT');
  if (mid < 6) flags.push('DEAD-MID');
  if (cov < 14) flags.push('SPARSE');
  if (cov > 62) flags.push('BUSY');
  report.push({name, cov, top, mid, bot, ...acc, flags});
  console.log(
    name.padEnd(22),
    cov.toFixed(1).padStart(5),
    top.toFixed(0).padStart(4), mid.toFixed(0).padStart(4), bot.toFixed(0).padStart(4),
    ('  '+(acc.x0*100).toFixed(0)+'-'+(acc.x1*100).toFixed(0)).padStart(12),
    ('  '+(acc.y0*100).toFixed(0)+'-'+(acc.y1*100).toFixed(0)).padStart(10),
    '  '+flags.join(' ')
  );
}
const bad = report.filter(x=>x.flags.length);
console.log(`\n${report.length} scenes, ${bad.length} flagged`);
if (bad.length) console.log('flagged:', bad.map(b=>b.name+'('+b.flags.join(',')+')').join(' '));
