// Actual browser/audio decode & cue-review behavior. Not human listening/approval or export QA.
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const scratch=path.resolve(here,'../../.cache/tunguska-timing-review');await fs.mkdir(scratch,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
 const context=await browser.newContext({viewport:{width:1540,height:1120},acceptDownloads:true}),page=await context.newPage();
 const errors=[],external=[],writes=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:3336/'))external.push(r.url());if(!['GET','HEAD'].includes(r.method()))writes.push(r.url());});
 await page.goto('http://127.0.0.1:3336/');await page.waitForFunction(()=>window.reviewReady||window.reviewError);
 if(await page.evaluate(()=>window.reviewError))throw Error(await page.evaluate(()=>window.reviewError));
 const initial=await page.evaluate(()=>({state:window.cueReview.state(),paused:document.getElementById('vo').paused,muted:document.getElementById('vo').muted,volume:document.getElementById('vo').volume}));
 if(!initial.paused||initial.state.time!==0||initial.state.playbackRate!==1||initial.muted||initial.state.cues.length!==28||initial.state.effectiveRate!==1.265||initial.state.additionalRate!==1.1)throw Error('Initial audio state invalid');
 const decode=await page.evaluate(async()=>{
  const vo=document.getElementById('vo'),ctx=new AudioContext();try{const buffer=await ctx.decodeAudioData(await(await fetch(vo.src)).arrayBuffer());let sum=0,peak=0,n=0;const data=buffer.getChannelData(0);for(let i=0;i<data.length;i+=8){sum+=data[i]*data[i];peak=Math.max(peak,Math.abs(data[i]));n++;}return {duration:buffer.duration,sampleRate:buffer.sampleRate,channels:buffer.numberOfChannels,rms:Math.sqrt(sum/n),sampledPeak:peak};}finally{await ctx.close();}
 });
 if(decode.rms<.005||decode.sampledPeak<.02||Math.abs(decode.duration-initial.state.durationSeconds)>.15)throw Error('Actual MP3 decode is silent or duration mismatch');
 await page.getByRole('button',{name:'Play VO + visuals',exact:true}).click();await page.waitForFunction(()=>window.cueReview.state().time>.35);
 await page.getByRole('button',{name:'Pause',exact:true}).click();
 const played=await page.evaluate(()=>window.cueReview.state());if(played.time<=.35||played.pose.frame<1||played.playing)throw Error('Audio-clock playback/pause failed');
 await page.getByLabel('Jump to shot',{exact:true}).selectOption('3');const original=await page.evaluate(()=>window.cueReview.state().cues[3].startSeconds);
 const nextTime=original+.2;
 await page.locator('#seek').evaluate((el,t)=>{el.value=String(t);el.dispatchEvent(new Event('input',{bubbles:true}));},nextTime);
 await page.getByRole('button',{name:'Set start at playhead',exact:true}).click();
 const edited=await page.evaluate(()=>window.cueReview.state());if(edited.cues[3].origin!=='listening-draft'||Math.abs(edited.cues[3].startSeconds-nextTime)>.011)throw Error('Mark-at-playhead failed');
 await page.locator('#cue-time').fill('0');await page.getByRole('button',{name:'Apply time',exact:true}).click();if(!await page.locator('#message').evaluate(el=>el.classList.contains('error')))throw Error('Invalid cue was not rejected');
 if((await page.evaluate(()=>window.cueReview.state())).cues[3].startSeconds!==edited.cues[3].startSeconds)throw Error('Rejected edit mutated draft');
 const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Download cue draft',exact:true}).click();const dl=await downloadPromise;const downloaded=path.join(scratch,'browser-cue-draft.json');await dl.saveAs(downloaded);const draft=JSON.parse(await fs.readFile(downloaded,'utf8'));
 if(draft.kind!=='shot-cue-listening-draft'||draft.measuredWordAligned!==false||draft.humanApproved!==false||draft.renderAuthorized!==false)throw Error('Unsafe cue export flags');
 await page.reload();await page.waitForFunction(()=>window.reviewReady||window.reviewError);if(await page.evaluate(()=>window.reviewError))throw Error(await page.evaluate(()=>window.reviewError));
 if((await page.evaluate(()=>window.cueReview.state())).cues[3].startSeconds!==edited.cues[3].startSeconds)throw Error('Bound draft did not persist');
 await page.locator('#import').setInputFiles({name:'wrong-source.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...draft,audioSHA256:'wrong'}))});await page.waitForFunction(()=>document.getElementById('message').textContent.includes('Draft not imported'));
 await page.getByRole('button',{name:'Reset cues',exact:true}).click();
 const reset=await page.evaluate(()=>window.cueReview.state());if(reset.cues[3].startSeconds!==original||reset.cues.some(c=>c.origin!=='pause-fitted-estimate'))throw Error('Reset failed');
 // Reset is undoable, not a destructive production write.
 await page.getByRole('button',{name:'Undo',exact:true}).click();if((await page.evaluate(()=>window.cueReview.state())).cues[3].origin!=='listening-draft')throw Error('Undo failed');
 await page.getByRole('button',{name:'Reset cues',exact:true}).click();
 await page.getByLabel('Jump to shot',{exact:true}).selectOption('20');
 await page.screenshot({path:path.join(scratch,'desktop.png'),fullPage:true});
 await page.locator('#seek').evaluate(el=>{el.value=el.max;el.dispatchEvent(new Event('input',{bubbles:true}));});
 const terminal=await page.evaluate(()=>window.cueReview.state());if(terminal.pose.frame!==initial.state.durationFrames-1)throw Error('Last frame unreachable');
 await page.evaluate(()=>{document.getElementById('vo').playbackRate=2;});await page.waitForFunction(()=>document.getElementById('vo').playbackRate===1);
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Restart from the beginning'}).click();await page.screenshot({path:path.join(scratch,'mobile.png'),fullPage:true});
 const mobile=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
 if(mobile.scrollWidth>mobile.width||external.length||writes.length||errors.length)throw Error(JSON.stringify({mobile,external,writes,errors}));
 const report={passed:true,kind:'pre-render-listening-workspace-browser-check',shots:28,actualMP3Decode:decode,sourceAudioSHA256:initial.state.audioSHA256,effectiveRate:initial.state.effectiveRate,additionalRate:initial.state.additionalRate,durationSeconds:initial.state.durationSeconds,durationFrames:initial.state.durationFrames,renderBinding:initial.state.renderBinding,noAutoplay:true,audioClockAdvances:true,visualClockFollowsAudio:true,playbackPerformance:played.performance,playerRateOne:true,secondSpeedupPrevented:true,markDraftAndPersist:true,invalidCueRejected:true,mismatchedSourceImportRejected:true,downloadIsUnapprovedDraft:true,resetAndUndo:true,terminalFrameReachable:true,mobileOverflow:false,externalRequests:external,writeRequests:writes,browserErrors:errors,videoEncodingInvoked:false,humanListeningAccepted:false,measuredWordAligned:false,humanApproved:false};
 await fs.writeFile(path.join(here,'review/timing/browser-check.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));await context.close();
}finally{await browser.close();}
