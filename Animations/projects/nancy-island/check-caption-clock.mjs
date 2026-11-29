// Live-clock and deliberate render-stall regression, not linguistic sync evidence.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const dir=path.dirname(fileURLToPath(import.meta.url));
const track=JSON.parse(await fs.readFile(path.join(dir,'caption-cues.json')));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1000,height:1000}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  for(const proto of [globalThis.WebGLRenderingContext?.prototype,globalThis.WebGL2RenderingContext?.prototype]){
   if(!proto)continue;
   for(const key of ['drawElements','drawElementsInstanced','drawArrays']){
    const original=proto[key];if(!original)continue;
    proto[key]=function(...args){if(window.captionClockStallArmed){window.captionClockStallArmed=false;window.captionClockStallStart=performance.timeOrigin+performance.now();const until=performance.now()+180;while(performance.now()<until){}window.captionClockStallEnd=performance.timeOrigin+performance.now();window.captionClockStallInjected=true;}return original.apply(this,args);};
   }
  }
 });
 await page.goto('http://127.0.0.1:3342/?film=nancy-r06-caption-sync');
 await page.waitForFunction(()=>window.reviewReady||window.reviewError,{},{timeout:60000});
 if(await page.evaluate(()=>window.reviewError))throw Error(await page.evaluate(()=>window.reviewError));
 const rows=[];
 // Seeks and nonsequential redraws must still use requested source times.
 for(const index of [0,4,8,20,50,80,120,160,200,240,251]){
  const cue=track.cues[index];if(!cue)continue;
  await page.evaluate(t=>window.mailReview.seek(t),cue.startFrame/30);
  await page.waitForFunction(id=>window.animations.liveCaptionIDs()[0]===id,cue.id);
  const result=await page.evaluate(t=>{const s=window.animations.state();return {frame:s.frame,captionFrame:s.captionFrame,caption:s.caption?.id,live:window.animations.liveCaptionIDs()};},cue.startFrame/30);
  if(result.frame!==cue.startFrame||result.captionFrame!==cue.startFrame||result.caption!==cue.id||result.live.length!==1||result.live[0]!==cue.id)throw Error('Caption seek mismatch '+cue.id);
  rows.push({id:cue.id,...result});
 }
 await page.getByRole('button',{name:'Restart',exact:true}).click();
 await page.evaluate(cues=>{
  window.captionClockProbe={samples:0,maxPostRenderAdvance:0,maxMediaAgeFrames:0,violations:[]};
  window.captionClockProbeTimer=setInterval(()=>{
   const media=window.mailReview.state();if(!media.playing)return;
   const state=window.animations.state(),p=window.captionClockProbe;
   p.samples++;p.maxPostRenderAdvance=Math.max(p.maxPostRenderAdvance,state.captionFrame-state.frame);
   p.maxMediaAgeFrames=Math.max(p.maxMediaAgeFrames,Math.floor(media.time*30+1e-4)-state.captionFrame);
   if(state.caption&&![2,3].includes(state.caption.text.split(' ').length))p.violations.push('word-limit');
   if(!state.liveCaptionMode)p.violations.push('missing independent live layer');

  },40);
 },track.cues);
 await page.getByRole('button',{name:'Play',exact:true}).click();
 await page.waitForFunction(()=>window.mailReview.state().time>.5);
 await page.evaluate(()=>{window.captionClockStallArmed=true;});
 await page.waitForFunction(()=>window.captionClockStallInjected&&window.captionClockProbe.maxPostRenderAdvance>=4,{},{timeout:20000});
 await page.waitForFunction(()=>window.mailReview.state().time>5,{},{timeout:20000});
 const probe=await page.evaluate(()=>{clearInterval(window.captionClockProbeTimer);return {...window.captionClockProbe,stallStart:window.captionClockStallStart,stallEnd:window.captionClockStallEnd,worker:window.animations.liveCaptionEvidence()};});
 const workerEvents=probe.worker.events.filter(e=>e.playing);
 if(!workerEvents.length)throw Error('No independent worker events');
 for(const e of workerEvents){const cue=track.cues.find(c=>c.id===e.cue);if(cue&&!(e.frame>=cue.startFrame&&e.frame<cue.endFrame))throw Error('Worker painted wrong interval');}
 const wallSpan=workerEvents.at(-1).wall-workerEvents[0].wall;if(wallSpan<4000)throw Error('Worker did not span playback');
 const duringStall=workerEvents.filter(e=>e.wall>probe.stallStart+20&&e.wall<probe.stallEnd-20);if(duringStall.length<2)throw Error('Captions did not advance independently during the blocked main thread');
 probe.worker={samplesDuringMainThreadStall:duringStall.length,samples:workerEvents.length,wallSpanMs:wallSpan,distinctCues:[...new Set(workerEvents.map(e=>e.cue))],first:workerEvents[0],last:workerEvents.at(-1)};
 await page.getByRole('button',{name:'Pause',exact:true}).click();
 await page.screenshot({path:path.join(dir,'review/r06-live-captions.png')});
 const paused=await page.evaluate(()=>window.animations.state());
 if(paused.captionFrame!==paused.frame||probe.violations.length||!probe.samples||errors.length)throw Error(JSON.stringify({paused,probe,errors}));
 const report={passed:true,kind:'nancy-r06-post-render-caption-clock-regression',revision:6,captionCues:track.cues.length,seekBoundaries:rows,deliberateRenderStallMs:180,probe,browserErrors:errors,measuredWordAligned:false,humanListeningAccepted:false,limits:'Clock, cue selection and deliberate CPU-stall regression only; not word recognition, exact semantic sync, listening acceptance or minimum display-FPS certification.'};
 await fs.writeFile(path.join(dir,'review/caption-clock-check.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
