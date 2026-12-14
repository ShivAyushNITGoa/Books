#!/usr/bin/env node
// Renders the film to MP4 segments (parallel), then concatenates with the mix.
//   node tools/render-video.mjs [--from 0] [--to N] [--workers 2] [--crf 18]
//   node tools/render-video.mjs --segment 3 --of 4      # a single shard
import {readFileSync, mkdirSync, existsSync, writeFileSync, rmSync, readdirSync} from 'node:fs';
import path from 'node:path';
import {Worker} from 'node:worker_threads';
import {spawnSync} from 'node:child_process';
import os from 'node:os';
import {execFileSync} from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
const arg = (n,d)=>{ const i=args.indexOf('--'+n); return i>=0? args[i+1] : d; };
const has = n => args.includes('--'+n);

function ffmpegPath(){
  const p = execFileSync('python3',['-c','import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'],
                         {encoding:'utf8'}).trim();
  return p;
}
const FF = ffmpegPath();
const plan = JSON.parse(readFileSync(path.join(ROOT,'render/shots.json'),'utf8'));
const outDir = path.join(ROOT,'render/segments'); mkdirSync(outDir,{recursive:true});
const crf = arg('crf','18');
const scale = parseInt(arg('scale','1'),10);

if (has('segment')){
  const k = parseInt(arg('segment','0'),10), of = parseInt(arg('of','1'),10);
  const per = Math.ceil(plan.totalFrames/of);
  const a = k*per, b = Math.min(plan.totalFrames, a+per);
  const out = path.join(outDir, `seg-${String(k).padStart(2,'0')}.mp4`);
  console.log(`segment ${k}: frames ${a}..${b} -> ${out}`);
  const w = new Worker(new URL('./render-worker.mjs', import.meta.url),
    {workerData:{root:ROOT, from:a, to:b, out, ffmpeg:FF, crf, scale}});
  w.on('message', m=>{
    if (m.type==='progress') process.stdout.write(`  ${m.n} frames\n`);
    else if (m.type==='done'){
      if (m.errors.length){ console.error('RENDER ERRORS', JSON.stringify(m.errors.slice(0,4))); process.exitCode=1; }
      else console.log(`  done ${m.frames} frames`);
    }
  });
  w.on('error', e=>{ console.error(e); process.exitCode=1; });
} else {
  const from = parseInt(arg('from','0'),10);
  const to = parseInt(arg('to', String(plan.totalFrames)),10);
  const workers = parseInt(arg('workers', Math.max(1,Math.min(2,os.cpus().length))),10);
  const total = to-from, per = Math.ceil(total/workers);
  const jobs=[];
  for (let i=0;i<workers;i++){
    const a=from+i*per, b=Math.min(to,a+per);
    if (a<b) jobs.push([a,b]);
  }
  console.log(`rendering ${total} frames in ${jobs.length} shards, crf ${crf}, scale ${scale}x (${plan.width*scale}x${plan.height*scale})`);
  const t0=Date.now(); let done=0;
  await Promise.all(jobs.map(([a,b],i)=> new Promise((res,rej)=>{
    const out=path.join(outDir,`part-${String(i).padStart(2,'0')}.mp4`);
    const w=new Worker(new URL('./render-worker.mjs', import.meta.url),
      {workerData:{root:ROOT, from:a, to:b, out, ffmpeg:FF, crf, scale}});
    w.on('message',m=>{
      if(m.type==='progress'){ done+=m.n; const el=(Date.now()-t0)/1000;
        process.stdout.write(`\r  ${done}/${total} frames ${(done/el).toFixed(1)} fps eta ${Math.round((total-done)/Math.max(.1,done/el))}s  `); }
      if(m.type==='done' && m.errors.length){ rej(new Error('render errors: '+JSON.stringify(m.errors.slice(0,4)))); }
    });
    w.on('error',rej); w.on('exit',c=>c===0?res():rej(new Error('worker exit '+c)));
  })));
  console.log(`\nencoded in ${((Date.now()-t0)/1000).toFixed(0)}s`);
}
