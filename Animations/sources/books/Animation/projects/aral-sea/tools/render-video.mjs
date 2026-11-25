#!/usr/bin/env node
// Render the full Aral Sea film to a video file.
//
// Architecture (decoupled, no pipe-backpressure deadlock):
//   Phase 1 - Capture: drive headless Chromium frame-by-frame via window.setT(t),
//              capture the native-resolution #film canvas as JPEG (q95) and write
//              each frame to a numbered sequence on disk.
//   Phase 2 - Encode: ffmpeg reads the JPEG sequence from disk + the mixed narration
//              audio, muxing to H.264/AAC.
//
// Capturing to disk (instead of piping PNGs into ffmpeg) keeps the two halves
// independent: the capture loop never blocks on the encoder, and the encoder
// reads a complete, stable sequence. JPEG (q95) is ~1.7x faster to capture than
// PNG and ~4.5x smaller, so the whole 1080p film fits comfortably on disk.
//
// Usage:
//   BENCH=8 node tools/render-video.mjs        # capture 8 frames, report timing/size
//   node tools/render-video.mjs                # capture + encode the full film
//
// Env: RENDER_URL (default http://127.0.0.1:3455/projects/aral-sea/index.html),
//      WIDTH (default 1920), AA ('off' | 'on'), OUT (output mp4),
//      QUALITY (jpeg 1-100, default 95), FRAMES_DIR (default /tmp/aral-sea-frames).
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url);
const FFMPEG=require('ffmpeg-static');
const URL=process.env.RENDER_URL||'http://127.0.0.1:3455/projects/aral-sea/index.html';
const WIDTH=Number(process.env.WIDTH||1920);
const HEIGHT=Math.round(WIDTH*9/16);
const FPS=24;
const AA=process.env.AA||'off';
const BENCH=process.env.BENCH?Number(process.env.BENCH):0;
const QUALITY=Number(process.env.QUALITY||95);
const FRAMES_DIR=process.env.FRAMES_DIR||'/tmp/aral-sea-frames';
const OUT=process.env.OUT||'/home/user/Books/Animation/projects/aral-sea/delivery/aral-sea-revision-8.mp4';
const AUDIO='/home/user/Books/Animation/projects/aral-sea/delivery/narration-with-external-sfx.mp3';
const aaParam=AA==='off'?'&aa=off':'';

const browser=await chromium.launch({
 executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',
 args:['--no-sandbox','--enable-unsafe-swiftshader','--single-process','--no-zygote','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader','--force-color-profile=srgb','--hide-scrollbars','--mute-audio'],
});
const page=await browser.newPage({viewport:{width:WIDTH,height:HEIGHT},deviceScaleFactor:1});
page.on('pageerror',e=>{console.error('PAGEERROR',e.message);});
page.on('console',m=>{if(m.type()==='error')console.error('CONSOLE',m.text());});
await page.goto(`${URL}?width=${WIDTH}${aaParam}`,{waitUntil:'networkidle'});
await page.waitForFunction(()=>window.renderSafe,null,{timeout:180000});
// Force the canvas to its native pixel size so element.screenshot captures full resolution.
await page.evaluate(({w,h})=>{const c=document.querySelector('#film');c.style.width=w+'px';c.style.height=h+'px';c.style.objectFit='contain';},{w:WIDTH,h:HEIGHT});
const film=await page.$('#film');
const total=await page.evaluate(()=>Math.round(window.narration.duration*24));
console.log(`Render: ${total} frames @ ${FPS}fps, ${WIDTH}x${HEIGHT}, AA=${AA}, jpeg q${QUALITY}, frames->${FRAMES_DIR}`);

// Fresh sequence dir so stale frames can't corrupt the encode.
fs.rmSync(FRAMES_DIR,{recursive:true,force:true});
fs.mkdirSync(FRAMES_DIR,{recursive:true});

let frames=0;
const t0=Date.now();
try{
 for(let i=0;i<(BENCH||total);i++){
  const t=i/FPS;
  await page.evaluate(tt=>window.setT(tt),t);
  const buf=await film.screenshot({type:'jpeg',quality:QUALITY});
  fs.writeFileSync(`${FRAMES_DIR}/f_${String(i).padStart(5,'0')}.jpg`,buf);
  frames++;
  if(frames%30===0||frames===1){
   const el=(Date.now()-t0)/1000;
   console.log(`capture ${frames}/${BENCH||total}  ${el.toFixed(1)}s  ${(el/frames).toFixed(3)}s/frame  eta ${(el/frames*(total-frames)/60).toFixed(1)}min`);
  }
 }
}catch(e){
 console.error('Capture failed at frame',frames,e);
 await browser.close();
 process.exit(1);
}
const capEl=(Date.now()-t0)/1000;
console.log(`Capture done: ${frames} frames in ${capEl.toFixed(1)}s (${(capEl/frames).toFixed(3)}s/frame)`);

if(BENCH){
 const dim=await page.evaluate(()=>{const c=document.querySelector('#film');return [c.width,c.height];});
 console.log('canvas native:',JSON.stringify(dim),'captured JPEG q'+QUALITY+' at CSS',WIDTH+'x'+HEIGHT);
 await browser.close();
 process.exit(0);
}

// Phase 2: encode the JPEG sequence + audio.
console.log('Encoding ->',OUT);
const ff=spawn(FFMPEG,['-y','-nostdin','-framerate',String(FPS),'-start_number','0',
 '-i',`${FRAMES_DIR}/f_%05d.jpg`,
 '-i',AUDIO,
 '-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p',
 '-c:a','aac','-b:a','192k','-shortest','-r',String(FPS),
 '-movflags','+faststart',OUT],
 {stdio:['ignore','inherit','inherit']});
await new Promise(r=>ff.on('exit',code=>{
 if(code!==0){console.error('ffmpeg exited with code',code);process.exit(code||1);}
 console.log('Encode done.');
 r();
}));
await browser.close();
