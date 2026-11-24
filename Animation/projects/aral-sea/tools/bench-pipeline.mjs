#!/usr/bin/env node
// Benchmark the two halves of the render pipeline separately:
//   1) Chromium capture: setT + element.screenshot -> PNG on disk (timed)
//   2) ffmpeg encode:    image2 PNG dir -> H.264 (timed)
// This isolates which half is slow and whether capture degrades over frames.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url);
const FFMPEG=require('ffmpeg-static');
const WIDTH=Number(process.env.WIDTH||1920);
const HEIGHT=Math.round(WIDTH*9/16);
const FPS=24;
const N=Number(process.env.N||40);
const URL=process.env.RENDER_URL||'http://127.0.0.1:3455/projects/aral-sea/index.html';
const DIR='/tmp/realframes';
fs.rmSync(DIR,{recursive:true,force:true});
fs.mkdirSync(DIR,{recursive:true});

const browser=await chromium.launch({
 executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',
 args:['--no-sandbox','--enable-unsafe-swiftshader','--single-process','--no-zygote','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader','--force-color-profile=srgb','--hide-scrollbars','--mute-audio'],
});
const page=await browser.newPage({viewport:{width:WIDTH,height:HEIGHT},deviceScaleFactor:1});
page.on('pageerror',e=>console.error('PAGEERROR',e.message));
await page.goto(`${URL}?width=${WIDTH}&aa=off`,{waitUntil:'networkidle'});
await page.waitForFunction(()=>window.renderSafe,null,{timeout:180000});
await page.evaluate(({w,h})=>{const c=document.querySelector('#film');c.style.width=w+'px';c.style.height=h+'px';c.style.objectFit='contain';},{w:WIDTH,h:HEIGHT});
const film=await page.$('#film');
const total=await page.evaluate(()=>Math.round(window.narration.duration*24));
console.log(`timeline total=${total} frames; benchmarking ${N} frames at ${WIDTH}x${HEIGHT}`);

// ---- Part 1: capture ----
const tc0=Date.now();
const pngSizes=[];
for(let i=0;i<N;i++){
  const t=i/FPS;
  await page.evaluate(tt=>window.setT(tt),t);
  const buf=await film.screenshot({type:'png'});
  fs.writeFileSync(`${DIR}/f_${String(i).padStart(4,'0')}.png`,buf);
  pngSizes.push(buf.length);
  if((i+1)%10===0){
    const el=(Date.now()-tc0)/1000;
    console.log(`capture ${i+1}/${N}  ${el.toFixed(1)}s  ${(el/(i+1)).toFixed(3)}s/frame`);
  }
}
const tCap=(Date.now()-tc0)/1000;
const avgPng=(pngSizes.reduce((a,b)=>a+b,0)/pngSizes.length)/1024;
console.log(`CAPTURE DONE: ${N} frames in ${tCap.toFixed(1)}s => ${(tCap/N).toFixed(3)}s/frame, avg PNG ${avgPng.toFixed(1)}KB`);

// ---- Part 2: encode ----
const te0=Date.now();
const ff=spawn(FFMPEG,['-y','-framerate',String(FPS),'-i',`${DIR}/f_%04d.png`,'-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-an','-f','null','-'],{stdio:['ignore','inherit','inherit']});
await new Promise(r=>ff.on('exit',r));
const tEnc=(Date.now()-te0)/1000;
console.log(`ENCODE DONE: ${N} frames in ${tEnc.toFixed(1)}s => ${(tEnc/N).toFixed(3)}s/frame (${(N/tEnc).toFixed(2)} fps)`);
await browser.close();
