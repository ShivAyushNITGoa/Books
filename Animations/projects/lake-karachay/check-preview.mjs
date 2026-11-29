// Real browser narration + directed scene review. No human listening/approval claim.
import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
const dir=path.dirname(fileURLToPath(import.meta.url)),config=JSON.parse(await fs.readFile(path.join(dir,'project.json'),'utf8')),audio=JSON.parse(await fs.readFile(path.join(dir,'audio-settings.json'),'utf8'));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1500,height:1100}}),errors=[],external=[],writes=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:3338/'))external.push(r.url());if(!['GET','HEAD'].includes(r.method()))writes.push(r.url());});
 await page.goto('http://127.0.0.1:3338/');await page.waitForFunction(()=>window.reviewReady||window.reviewError);if(await page.evaluate(()=>window.reviewError))throw Error(await page.evaluate(()=>window.reviewError));
 const initial=await page.evaluate(()=>({state:window.lakeReview.state(),paused:document.getElementById('vo').paused,muted:document.getElementById('vo').muted,volume:document.getElementById('vo').volume}));
 if(!initial.paused||initial.muted||initial.state.time!==0||initial.state.effectiveRate!==audio.effectiveRateFactor||initial.state.voice!=='voice-03'||initial.state.shotCount!==30)throw Error('Bad initial state');
 const decode=await page.evaluate(async()=>{const ctx=new AudioContext();try{const b=await ctx.decodeAudioData(await(await fetch(document.getElementById('vo').src)).arrayBuffer()),a=b.getChannelData(0);let sum=0,peak=0,n=0;for(let i=0;i<a.length;i+=4){sum+=a[i]**2;peak=Math.max(peak,Math.abs(a[i]));n++;}return {seconds:b.duration,sampleRate:b.sampleRate,channels:b.numberOfChannels,rms:Math.sqrt(sum/n),sampledPeak:peak};}finally{await ctx.close();}});
 if(decode.rms<.01||Math.abs(decode.seconds-audio.durationSeconds)>.1)throw Error('Silent or mismatched decoded VO');
 await page.getByRole('button',{name:'Play VO + visuals',exact:true}).click();await page.waitForFunction(()=>window.lakeReview.state().time>.5);await page.getByRole('button',{name:'Pause',exact:true}).click();
 const played=await page.evaluate(()=>window.lakeReview.state());if(played.frame<5||played.playing)throw Error('Failed playback pause');
 const seeks=[];
 for(const s of config.shots){await page.evaluate(t=>window.lakeReview.seek(t),s.startFrame/30);await page.waitForFunction(id=>window.lakeReview.state().shot===id,s.id);seeks.push(s.id);}
 await page.evaluate(()=>{document.getElementById('vo').playbackRate=1.4;});await page.waitForFunction(()=>document.getElementById('vo').playbackRate===1);
 await page.evaluate(t=>window.lakeReview.seek(t),audio.durationSeconds);await page.waitForFunction(f=>window.lakeReview.state().frame===f,config.durationFrames-1);
 await page.getByRole('button',{name:'Restart from beginning',exact:true}).click();if((await page.evaluate(()=>window.lakeReview.state())).frame!==0)throw Error('Restart failed');
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(120);
 const mobile=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,canvasWidth:document.getElementById('out').getBoundingClientRect().width}));if(mobile.overflow)throw Error('Mobile overflow');
 await page.goto('http://127.0.0.1:3338/direction.html');await page.waitForFunction(()=>[...document.images].every(i=>i.complete));
 const board=await page.evaluate(()=>({cards:document.querySelectorAll('.card').length,detailNotes:[...document.querySelectorAll('.card')].filter(c=>c.textContent.includes('Detail pass 02:')).length,images:[...document.images].filter(i=>i.naturalWidth>0).length,overflow:document.documentElement.scrollWidth>innerWidth+1}));
 if(board.cards!==30||board.detailNotes!==30||board.images!==30||board.overflow||errors.length||external.length||writes.length)throw Error(JSON.stringify({board,errors,external,writes}));
 const result={passed:true,kind:'lake-karachay-live-narrated-preview-browser-check',voice:'voice-03',fullNarrationParagraphs:25,sourceBinding:initial.state.sourceBinding,audioSHA256:initial.state.audioSHA256,actualMP3Decode:decode,noAutoplay:true,playerRate:1,effectiveOriginalRate:audio.effectiveRateFactor,all30ShotSeeksPassed:seeks,terminalFrame:config.durationFrames-1,playbackPauseRestartPassed:true,secondSpeedupPrevented:true,mobile,directionBoard:board,browserErrors:errors,externalRequests:external,writeRequests:writes,videoEncoded:false,measuredWordAligned:false,humanListeningAccepted:false,humanApproved:false};
 await fs.writeFile(path.join(dir,'review/browser-check.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
}finally{await browser.close();}
