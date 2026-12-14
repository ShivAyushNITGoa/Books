#!/usr/bin/env node
// Render single frames to PNG for inspection: node tools/still.mjs 120 900 4000
import path from 'node:path';
import {writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {Renderer} from '../engine/render.js';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const out = path.join(ROOT,'render/stills');
if(!existsSync(out)) mkdirSync(out,{recursive:true});
const r = await new Renderer(ROOT,{captions:true}).init();
const frames = process.argv.slice(2).map(Number).filter(n=>!isNaN(n));
for (const f of frames){
  r.errors=null;
  r.drawFrame(f);
  const p = path.join(out, `still-${String(f).padStart(6,'0')}.png`);
  writeFileSync(p, r.toPNG());
  console.log(p, r.errors?.length? 'ERR:'+JSON.stringify(r.errors.slice(0,2)):'ok');
}
