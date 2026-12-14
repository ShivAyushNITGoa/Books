#!/usr/bin/env node
// Automated visual audit. Renders frames in-process and measures each one, so
// bugs are found by data rather than by me looking at a few contact sheets.
//
// Flags:
//   err     the scene threw
//   empty   almost nothing drawn (low ink coverage in the safe area)
//   flat    almost no tonal range (a card with no subject)
//   edge    important content sitting in the outer 4% (will be cropped by UI chrome)
//   dark    crushed blacks / blown whites
import {writeFileSync, mkdirSync, existsSync} from 'node:fs';
import path from 'node:path';
import {Renderer} from '../engine/render.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// CLI: node tools/audit.js [step] [--from F] [--to T] [--step N] [--out name]
// Ranged runs keep RSS bounded: the canvas pixel copies accumulate over a
// full-film pass and would hit the ~4GB container cap around frame ~12k.
const argv = process.argv.slice(2);
const argOf = (n, d) => { const i = argv.indexOf('--'+n); return i >= 0 ? argv[i+1] : d; };
const FLAGS_WITH_VALUE = new Set(['from','to','step','out']);
const bare = [];
for (let i = 0; i < argv.length; i++){
  const a = argv[i];
  if (a.startsWith('--')) { if (FLAGS_WITH_VALUE.has(a.slice(2))) i++; }
  else bare.push(a);
}
const STEP = Number(argOf('step', bare[0] !== undefined ? bare[0] : 2));
const FROM = Math.max(0, Number(argOf('from', 0)));
const TO = Number(argOf('to', 0)) || Infinity;
const OUTNAME = argOf('out', 'audit.json');
const r = await new Renderer(ROOT, {captions:false}).init();   // no captions: audit the picture
const plan = r.plan;
const W = plan.width, H = plan.height;

function analyse(){
  // canvas.data() is a stable copy; getImageData leaks ~3.7MB per call in this
  // build, which killed the process at a 4GB cap
  const d = r.toRGBA();
  // sample on a grid; stride keeps this to a few ms per frame
  const sx = 4, sy = 4, sw = W/sx, sh = H/sy;
  let n = 0, sum = 0, sum2 = 0;
  let ink = 0;                        // pixels differing from the local background
  const hist = new Uint32Array(32);
  const lum = new Float32Array(sw*sh);
  let i = 0;
  for (let y = 0; y < H; y += sy){
    for (let x = 0; x < W; x += sx){
      const o = (y*W + x)*4;
      const L = 0.2126*d[o] + 0.7152*d[o+1] + 0.0722*d[o+2];
      lum[i++] = L;
      sum += L; sum2 += L*L; n++;
      hist[Math.min(31, L/8 | 0)]++;
    }
  }
  // edge density: fraction of sampled pixels that are a local maximum of |gradient|
  let edge = 0;
  for (let y = 1; y < sh-1; y++){
    for (let x = 1; x < sw-1; x++){
      const c = lum[y*sw+x];
      const g = Math.abs(lum[y*sw+x+1]-c) + Math.abs(lum[(y+1)*sw+x]-c);
      if (g > 26) edge++;
    }
  }
  const mean = sum/n;
  const sd = Math.sqrt(Math.max(0, sum2/n - mean*mean));
  // tonal range used: how many of the 32 bins hold at least 0.15% of pixels
  let used = 0; for (const h of hist) if (h/n > 0.0015) used++;
  // border ink: any real detail inside the outer 4% of the frame
  let borderInk = 0, borderN = 0;
  const bx = Math.round(sw*0.04), by = Math.round(sh*0.04);
  for (let y = 0; y < sh; y++){
    for (let x = 0; x < sw; x++){
      if (x>=bx && x<sw-bx && y>=by && y<sh-by) continue;
      borderN++;
      const c = lum[y*sw+x];
      const g = (x? Math.abs(lum[y*sw+x-1]-c):0) + (y? Math.abs(lum[(y-1)*sw+x]-c):0);
      if (g > 30) borderInk++;
    }
  }
  let dark = 0, blown = 0;
  for (let k = 0; k < n; k++){ if (lum[k] < 6) dark++; if (lum[k] > 250) blown++; }
  return {
    mean:+mean.toFixed(1), sd:+sd.toFixed(1),
    edges:+(edge/(sw*sh)*1000).toFixed(1),       // per mille of samples
    tones:used,
    border:+(borderN? borderInk/borderN*100:0).toFixed(2),
    dark:+(dark/n*100).toFixed(1), blown:+(blown/n*100).toFixed(1),
  };
}

const acc = new Map();          // scene -> running stats, no per-frame retention
const flagged = [];             // bounded list of interesting frames
const t0 = Date.now();
let scanned = 0;
const endF = Math.min(plan.totalFrames, TO);
for (let f = FROM; f < endF; f += STEP){
  r.errors = null;
  r.drawFrame(f);
  const m = analyse();
  const shot = r.shotAt(f/plan.fps).shot;
  const flags = [];
  if (r.errors) flags.push('ERR:'+r.errors[0].msg);
  if (m.edges < 1.2) flags.push('EMPTY');
  if (m.sd < 20) flags.push('FLAT');
  if (m.tones < 9) flags.push('TONES');
  if (m.border > 22) flags.push('EDGE');
  if (m.mean > 214) flags.push('WASH');
  let a = acc.get(shot.scene);
  if (!a) { a = {n:0, mean:0, sd:0, edges:0, tones:0, border:0, dark:0, blown:0, bad:0, flags:new Set()}; acc.set(shot.scene, a); }
  a.n++; a.mean+=m.mean; a.sd+=m.sd; a.edges+=m.edges; a.tones+=m.tones;
  a.border+=m.border; a.dark+=m.dark; a.blown+=m.blown;
  if (flags.length){ a.bad++; for (const fl of flags) a.flags.add(fl.split(':')[0]); }
  if (flags.length && flagged.length < 400) flagged.push({f, scene:shot.scene, ...m, flags});
  scanned++;
  if (scanned % 400 === 0)
    process.stdout.write('\r  frames ' + f + '/' + endF + ' (' + Math.round(f/plan.fps) + 's of film)   ');
}
console.log('\nscanned ' + scanned + ' frames in ' + ((Date.now()-t0)/1000).toFixed(0) + 's');

const summary = [...acc.entries()].map(([scene, a])=>{
  const avg = k => +(a[k]/a.n).toFixed(1);
  return {scene, frames:a.n, mean:avg('mean'), sd:avg('sd'), edges:avg('edges'),
          tones:avg('tones'), border:avg('border'), blown:avg('blown'),
          bad:a.bad, flags:[...a.flags].join(',')};
}).sort((x,y)=> (y.bad/y.frames) - (x.bad/x.frames) || x.edges-y.edges);

console.log('\nscene                    frames  mean   sd  edges tones  border bad  flags');
for (const s of summary){
  console.log(
    s.scene.padEnd(24),
    String(s.frames).padStart(6),
    String(s.mean).padStart(5), String(s.sd).padStart(4),
    String(s.edges).padStart(6), String(s.tones).padStart(5),
    String(s.border).padStart(7), String(s.bad).padStart(4),
    ' ', s.flags);
}

const out = path.join(ROOT, 'render', OUTNAME);
if (!existsSync(path.dirname(out))) mkdirSync(path.dirname(out), {recursive:true});
writeFileSync(out, JSON.stringify({step:STEP, from:FROM, to:endF, summary, flagged}, null, 0));
console.log('\nwrote', path.relative(ROOT, out));
const errs = flagged.filter(x=>x.flags.some(f=>f.startsWith('ERR')));
if (errs.length) { console.log('ERRORS:', errs.slice(0,5)); process.exitCode = 1; }
const worst = flagged.filter(x=>x.flags.includes('EMPTY')||x.flags.includes('FLAT'));
if (worst.length) console.log('weakest frames:', worst.slice(0,12).map(x=>x.scene+'@'+(x.f/24).toFixed(1)+'s').join(' '));
