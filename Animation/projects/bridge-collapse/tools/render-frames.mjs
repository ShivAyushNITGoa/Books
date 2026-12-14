#!/usr/bin/env node
// Renders the film to numbered PNG frames, in parallel across shots.
// usage: node tools/render-frames.mjs [--from 0] [--to N] [--workers 2] [--out render/frames]
import {readFileSync, mkdirSync, existsSync, writeFileSync, rmSync} from 'node:fs';
import path from 'node:path';
import {Worker} from 'node:worker_threads';
import os from 'node:os';

const args = process.argv.slice(2);
const arg = (n,d)=>{ const i=args.indexOf('--'+n); return i>=0? args[i+1] : d; };
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const outDir = path.resolve(ROOT, arg('out','render/frames'));
const workers = parseInt(arg('workers', Math.max(1, Math.min(3, os.cpus().length))), 10);
const plan = JSON.parse(readFileSync(path.join(ROOT,'render/shots.json'),'utf8'));
const from = parseInt(arg('from','0'),10);
const to   = parseInt(arg('to', String(plan.totalFrames)),10);
if (!existsSync(outDir)) mkdirSync(outDir, {recursive:true});

// split work into contiguous chunks, one per worker
const total = to-from;
const per = Math.ceil(total/workers);
const chunks = [];
for (let w=0; w<workers; w++){
  const a = from + w*per, b = Math.min(to, a+per);
  if (a<b) chunks.push([a,b]);
}
console.log(`frames ${from}..${to} (${total}) across ${chunks.length} workers -> ${outDir}`);

const t0 = Date.now();
let done = 0;
await Promise.all(chunks.map(([a,b])=> new Promise((res,rej)=>{
  const w = new Worker(new URL('./render-worker.mjs', import.meta.url), {
    workerData:{root:ROOT, from:a, to:b, outDir}
  });
  let last = Date.now();
  w.on('message', m=>{
    if (m.type==='progress'){
      done += m.n;
      const el = (Date.now()-t0)/1000;
      process.stdout.write(`\r  ${done}/${total} frames  ${(done/el).toFixed(1)} fps  ` +
        `eta ${Math.round((total-done)/Math.max(0.1,done/el))}s   `);
    } else if (m.type==='done'){ res(m); }
  });
  w.on('error', rej);
  w.on('exit', c=>{ if (c!==0) rej(new Error('worker exit '+c)); });
})));
const secs = (Date.now()-t0)/1000;
console.log(`\nrendered ${total} frames in ${secs.toFixed(1)}s (${(total/secs).toFixed(1)} fps)`);
// hard gate: a frame that threw is a failed render, not a warning
const errs = [];
