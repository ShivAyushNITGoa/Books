import {workerData, parentPort} from 'node:worker_threads';
import {spawn} from 'node:child_process';
import path from 'node:path';
import {Renderer} from '../engine/render.js';

const {root, from, to, out, ffmpeg, crf, scale} = workerData;
const r = await new Renderer(root, {captions:true, logo:'end', scale:scale||1}).init();
const fps = r.plan.fps, w = r.canvas.width, h = r.canvas.height;   // actual pixels

const ff = spawn(ffmpeg, [
  '-y','-hide_banner','-loglevel','error',
  '-f','rawvideo','-pix_fmt','rgba','-s',`${w}x${h}`,'-r',String(fps),'-i','pipe:0',
  '-c:v','libx264','-preset','veryfast','-crf',String(crf),
  '-pix_fmt','yuv420p','-movflags','+faststart',
  out,
], {stdio:['pipe','ignore','pipe']});

let ffErr = '';
ff.stderr.on('data', d => { ffErr += d.toString(); });
const done = new Promise((res, rej) => {
  ff.on('error', rej);
  ff.on('close', c => c===0 ? res() : rej(new Error('ffmpeg '+c+': '+ffErr.slice(-400))));
});

let n = 0, batch = 0;
const flush = async ()=>{}; // writes are awaited below
for (let f = from; f < to; f++){
  r.drawFrame(f);
  const buf = Buffer.from(r.toRGBA());
  if (!ff.stdin.write(buf)) await new Promise(res => ff.stdin.once('drain', res));
  n++;
  if (n % 24 === 0) parentPort.postMessage({type:'progress', n:24});
  if (n % 480 === 0) await new Promise(r=>setImmediate(r)); // let ffmpeg breathe
}
ff.stdin.end();
await done;
const rem = n % 24; if (rem) parentPort.postMessage({type:'progress', n:rem});
parentPort.postMessage({type:'done', frames:n, errors:r.errors||[], ffErr});
