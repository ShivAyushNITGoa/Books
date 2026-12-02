// Deterministic native 2560×1440 procedural Canvas render, 24 unique frames/s.
// Requires a running server.cjs, Playwright and FFmpeg; no image plates.
// Output is a draft: captions, sound and scientific statements need review.
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
const root=path.dirname(fileURLToPath(import.meta.url));
const toolkit=process.env.ANIMATION_TOOLKIT||path.resolve(root,'../work/tunguska/runtime/Books-Animation-Agent/Animations');
const {chromium}=createRequire(path.join(toolkit,'package.json'))('playwright');
if(!process.env.FFMPEG_PATH)throw Error('Set FFMPEG_PATH to an FFmpeg executable');
const fps=24,duration=581.427854,frames=Math.ceil(duration*fps),base=process.env.BLACK_HOLE_PREVIEW_URL||'http://127.0.0.1:42390';
const target=path.resolve(process.argv[2]||path.join(root,'exports/black-hole-2k-draft.mp4'));
const benchmark=Number(process.env.BENCHMARK_FRAMES||0);const total=benchmark||frames;
const partial=target+'.partial.mp4';
if(!benchmark){try{await fs.access(target);throw Error('Output already exists; choose a new path');}catch(e){if(e.code!=='ENOENT')throw e;}}
await fs.mkdir(path.dirname(target),{recursive:true});
const args=['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','pipe:0','-i',path.join(root,'exports/black-hole-voice-score-sfx.mp3'),'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','veryfast','-crf','23','-maxrate','1400k','-bufsize','2800k','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k',...(benchmark?['-t',String(total/fps)]:[]),'-movflags','+faststart',partial];
const encoder=spawn(process.env.FFMPEG_PATH,args,{stdio:['pipe','ignore','pipe']});let err='',failure;encoder.stderr.on('data',x=>err=(err+x).slice(-12000));encoder.stdin.on('error',e=>failure=e);
const done=new Promise((resolve,reject)=>{encoder.on('error',reject);encoder.on('close',code=>code===0?resolve():reject(Error(`FFmpeg exited ${code}: ${err}`)));});done.catch(e=>failure=e);
let browser;const start=Date.now();
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:800}});page.on('pageerror',e=>failure=e);
 await page.goto(base+'/story-2d.html?quality=2k',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.story2dReady);
 const size=await page.evaluate(()=>({width:document.querySelector('#film').width,height:document.querySelector('#film').height,scale:window.story2dRenderScale}));
 if(size.width!==2560||size.height!==1440||size.scale!==2)throw Error('Canvas is not native 2K: '+JSON.stringify(size));
 console.log(`Starting ${benchmark?'benchmark':'full render'}: ${total} frames at ${fps} fps, 2560x1440`);
 for(let i=0;i<total;i++){
  if(failure)throw failure;
  const t=benchmark?(i/total)*duration:i/fps;
  const data=await page.evaluate(t=>window.story2dCapture(t),t);
  if(typeof data!=='string'||!data.startsWith('data:image/jpeg;base64,'))throw Error(`Invalid frame ${i}`);
  if(!encoder.stdin.write(Buffer.from(data.slice(data.indexOf(',')+1),'base64')))await Promise.race([once(encoder.stdin,'drain'),done.then(()=>{throw Error('Encoder closed early');})]);
  if((i+1)%120===0||i===0||i+1===total){const elapsed=(Date.now()-start)/1000;console.log(`Rendered ${i+1}/${total} (${((i+1)/total*100).toFixed(1)}%), ${elapsed.toFixed(0)}s elapsed, ${(elapsed/(i+1)*(total-i-1)/60).toFixed(1)} min estimated remaining`);}
 }
 encoder.stdin.end();await done;
 if(benchmark){await fs.rm(partial,{force:true});console.log(`Benchmark complete in ${((Date.now()-start)/1000).toFixed(1)}s`);}else{await fs.rename(partial,target);console.log(`Render complete: ${target}`);}
}catch(e){encoder.stdin.destroy();encoder.kill('SIGKILL');await done.catch(()=>{});await fs.rm(partial,{force:true});throw e;}finally{await browser?.close();}
