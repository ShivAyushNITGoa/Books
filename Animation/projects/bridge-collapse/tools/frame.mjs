#!/usr/bin/env node
// node tools/frame.mjs out.png scene frac [framing]
import {writeFileSync} from 'node:fs';
import {Renderer} from '../engine/render.js';
import * as SC from '../engine/scenes.js';
const [out, name, fracArg, frArg] = process.argv.slice(2);
const scene = SC[name];
const r = await new Renderer('.', {captions:true}).init();
const dur = scene.profile?.target || 3, frac = +(fracArg??0.7), fi = +(frArg??0);
const realPlan = r.plan;
r.plan = {...realPlan, shots:[{i:0, scene:name, t0:0, t1:dur, dur, frames:Math.round(dur*24),
  framing:fi, cam:scene.framings[fi], driftX:10, driftY:3, dolly:0.03, transition:'cut', captions:[]}],
  totalFrames: Math.round(dur*24)};
r.shotAt = ()=>({shot:r.plan.shots[0], idx:0});
r.drawFrame(Math.round(dur*frac*24));
if (r.errors) console.log('ERR', r.errors[0].msg);
writeFileSync(out, r.canvas.toBuffer('image/png'));
console.log(out);
