#!/usr/bin/env node
// Render a contact sheet: evenly spaced frames from the timeline in a grid.
// node tools/contact.mjs <cols> <rows> [startFrame] [endFrame] [outName]
import path from 'node:path';
import {writeFileSync, mkdirSync, existsSync, readFileSync} from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {Renderer} from '../engine/render.js';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const cols=parseInt(process.argv[2]||'4'), rows=parseInt(process.argv[3]||'4');
const plan=JSON.parse(readFileSync(path.join(ROOT,'render/shots.json'),'utf8'));
const a=parseInt(process.argv[4]||'0'), b=parseInt(process.argv[5]||String(plan.totalFrames));
const name=process.argv[6]||'sheet';
const out=path.join(ROOT,'render/sheets'); if(!existsSync(out)) mkdirSync(out,{recursive:true});
const r=await new Renderer(ROOT,{captions:true}).init();
const TW=440, TH=248, pad=6;
const c=createCanvas(cols*TW+(cols+1)*pad, rows*TH+(rows+1)*pad);
const x=c.getContext('2d'); x.fillStyle='#12161d'; x.fillRect(0,0,c.width,c.height);
const N=cols*rows;
const pick=[]; for(let i=0;i<N;i++){ pick.push(Math.round(a + (b-a)*(i+0.5)/N)); }
// prefer frame mid-shot for legibility
const shots=plan.shots;
const mid=f=>{ const s=shots.find(s=>f>=s.t0*plan.fps && f<s.t1*plan.fps); return s? Math.round(((s.t0+s.t1)/2)*plan.fps):f; };
pick.forEach((f,i)=>{
  const ff=Math.min(plan.totalFrames-1, mid(f));
  r.drawFrame(ff);
  const cx=(i%cols)*(TW+pad)+pad, cy=Math.floor(i/cols)*(TH+pad)+pad;
  x.drawImage(r.canvas, cx, cy, TW, TH);
  const sh=shots.find(s=>ff>=s.t0*plan.fps && ff<s.t1*plan.fps);
  x.fillStyle='rgba(0,0,0,0.62)'; x.fillRect(cx,cy, TW,20);
  x.fillStyle='#ffc65e'; x.font='bold 13px "DejaVu Sans"'; x.textAlign='left';
  x.fillText(`f${ff} ${sh?sh.scene:''}`, cx+5, cy+15);
});
writeFileSync(path.join(out, name+'.png'), c.toBuffer('image/png'));
console.log(path.join(out,name+'.png'));
