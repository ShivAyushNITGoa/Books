#!/usr/bin/env node
// Render one frame from each named scene into a labelled sheet.
// node tools/sheet-scenes.mjs out.png scene1 scene2 ...
import {writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {createCanvas, GlobalFonts} from '@napi-rs/canvas';
import path from 'node:path';
import {Renderer} from '../engine/render.js';
import * as SC from '../engine/scenes.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [outName, ...names] = process.argv.slice(2).filter(a=>a!=='--big');
const r = await new Renderer(ROOT, {captions:true}).init();
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','LBL');

const realPlan = r.plan;
const realShotAt = r.shotAt.bind(r);
let errs = 0;
const imgs = [];
for (const name of names){
  const scene = SC[name];
  if (!scene || !scene.draw){ console.log('missing scene', name); continue; }
  const dur = scene.profile?.target || 3;
  // three moments through a nominal shot
  for (const frac of [0.25, 0.6, 0.9]){
    const f = Math.round(dur*frac*24);
    r.plan = {...realPlan, shots:[{i:0, scene:name, t0:0, t1:dur, dur, frames:Math.round(dur*24),
      framing:0, cam:scene.framings[0], driftX:12, driftY:4, dolly:0.03, transition:'cut', captions:[]}],
      totalFrames: Math.round(dur*24)};
    r.shotAt = ()=>({shot:r.plan.shots[0], idx:0});
    r.errors = null;
    r.drawFrame(f);
    if (r.errors){ errs++; console.log('ERR', name, r.errors[0].msg); }
    imgs.push({name, label:`${name} ${Math.round(frac*100)}%`, canvas:null});
    imgs[imgs.length-1].data = Buffer.from(r.toRGBA());
  }
}
r.plan = realPlan; r.shotAt = realShotAt;

// --big gives 2x tiles so small type and 2px details are actually judgeable
const BIG = process.argv.includes('--big');
const TW = BIG?860:430, TH = BIG?484:242, pad=6, cols = BIG?2:4;
const rows = Math.ceil(imgs.length/cols);
const c = createCanvas(cols*TW+(cols+1)*pad, rows*TH+(rows+1)*pad);
const x = c.getContext('2d');
x.fillStyle='#12161d'; x.fillRect(0,0,c.width,c.height);
imgs.forEach((im,i)=>{
  const tmp = createCanvas(realPlan.width, realPlan.height);
  const tc = tmp.getContext('2d');
  const id = tc.createImageData(realPlan.width, realPlan.height);
  id.data.set(im.data);
  tc.putImageData(id, 0, 0);
  const cx=(i%cols)*(TW+pad)+pad, cy=Math.floor(i/cols)*(TH+pad)+pad;
  x.drawImage(tmp, cx, cy, TW, TH);
  x.fillStyle='rgba(0,0,0,0.62)'; x.fillRect(cx,cy,TW,18);
  x.fillStyle='#ffc65e'; x.font='bold 13px LBL'; x.textAlign='left';
  x.fillText(im.label, cx+5, cy+13);
});
if (!existsSync(path.join(ROOT,'render/sheets'))) mkdirSync(path.join(ROOT,'render/sheets'),{recursive:true});
writeFileSync(path.join(ROOT,'render/sheets',outName), c.toBuffer('image/png'));
console.log(path.join('render/sheets',outName), errs?`(${errs} scene errors)`:'');
