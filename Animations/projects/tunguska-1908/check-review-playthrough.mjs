// Real-time, unaccelerated browser VO playthrough. No media encoding or human acceptance.
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:3336/');await page.waitForFunction(()=>window.reviewReady||window.reviewError);
 if(await page.evaluate(()=>window.reviewError))throw Error(await page.evaluate(()=>window.reviewError));
 await page.evaluate(()=>{
  window.playthrough={draws:0,seen:[],maxClockMappingErrorSeconds:0,maxDrawGapMs:0,firstTime:null,lastTime:0,lastDrawMs:null};
  const draw=window.animations.draw;window.animations.draw=(t,...rest)=>{
   const state=window.cueReview.state(),p=window.playthrough,now=performance.now();
   p.draws++;if(!p.seen.includes(state.pose.id))p.seen.push(state.pose.id);
   p.maxClockMappingErrorSeconds=Math.max(p.maxClockMappingErrorSeconds,Math.abs(t-state.pose.sourceTime));
   if(p.lastDrawMs!==null)p.maxDrawGapMs=Math.max(p.maxDrawGapMs,now-p.lastDrawMs);p.lastDrawMs=now;
   if(p.firstTime===null)p.firstTime=state.time;p.lastTime=state.time;
   return draw(t,...rest);
  };
 });
 const begin=Date.now();await page.getByRole('button',{name:'Play VO + visuals',exact:true}).click();
 await page.waitForFunction(()=>document.getElementById('vo').ended,null,{timeout:170000});
 const wallSeconds=(Date.now()-begin)/1000;
 const result=await page.evaluate(()=>({metrics:window.playthrough,state:window.cueReview.state(),ended:document.getElementById('vo').ended,muted:document.getElementById('vo').muted,volume:document.getElementById('vo').volume}));
 if(result.metrics.seen.length!==28||result.state.pose.frame!==result.state.durationFrames-1||!result.ended||result.state.playbackRate!==1||result.muted||wallSeconds<result.state.durationSeconds*.95||result.metrics.maxClockMappingErrorSeconds>1/30+.001||errors.length)throw Error(JSON.stringify({wallSeconds,...result,errors}));
 const report={passed:true,kind:'real-time-pre-render-VO-playthrough',wallSeconds,voiceDurationSeconds:result.state.time,effectiveRate:result.state.effectiveRate,additionalRate:result.state.additionalRate,playerRate:1,shotsVisited:result.metrics.seen,canvasDrawCalls:result.metrics.draws,playerPerformance:result.state.performance,maxAudioToCanvasMappingErrorSeconds:result.metrics.maxClockMappingErrorSeconds,maxDrawGapMs:result.metrics.maxDrawGapMs,lastCanvasFrame:result.state.pose.frame,audioEndedNormally:true,muted:result.muted,volume:result.volume,browserErrors:errors,videoEncodingInvoked:false,measuredWordAligned:false,humanListeningAccepted:false,humanApproved:false,limits:'Real HTML audio decode/playback and audio-clock-to-Canvas mapping only. Browser frame display can skip under load. Correctness of provisional phrase timing, intelligibility, facts and creative quality still require human listening/review.'};
 await fs.writeFile(path.join(here,'review/timing/playthrough-check.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
