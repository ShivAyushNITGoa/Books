#!/usr/bin/env node
import {chromium} from 'playwright';
import {frameIssues,validatePreviewReport} from './validate-preview-report.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {serve,ROOT} from '../../../tools/server.mjs';
const out=path.join(ROOT,'output/aral-sea/revision-2/preflight');await fs.mkdir(out,{recursive:true});
const web=await serve({port:0,entry:'/projects/aral-sea/index.html'});
const report={errors:[],issues:[],samples:[],seeks:[],screenshots:[],scope:'Automated sampled-state, seek and controls checks plus representative stills; not every-frame visual approval or full human audio listening.'};
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--single-process','--no-zygote','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader']});
 const page=await browser.newPage({viewport:{width:1400,height:940}});
 page.on('pageerror',e=>report.errors.push(e.message));page.on('response',r=>{if(r.status()>=400)report.errors.push(`${r.status()} ${r.url()}`);});
 await page.goto(`http://127.0.0.1:${web.port}/projects/aral-sea/index.html`,{waitUntil:'networkidle'});
 await page.waitForFunction(()=>window.renderSafe||window.renderError,null,{timeout:120000});
 const error=await page.evaluate(()=>window.renderError);if(error)throw Error(error);
 const shots=await page.evaluate(()=>window.getShots());const duration=await page.evaluate(()=>window.narration.duration);
 console.log('Loaded',shots.length,'shots');
 const times=new Set([0,duration-1/24]);for(let t=0;t<duration;t+=3.5)times.add(t);
 for(const s of shots)for(const t of [s.start+.05,(s.start+s.end)/2,s.end-.05])times.add(t);
 for(const t of [...times].sort((a,b)=>a-b)){
  const frame=await page.evaluate(t=>{window.setT(t);return {...window.frameInfo,issues:window.inspectWorld().issues};},t);
  report.samples.push(frame);if(report.samples.length%40===0)console.log('Checked',report.samples.length,'states');
  report.issues.push(...frameIssues(frame));
 }
 // Direct canvas checks for the current-word highlight, active and silent states.
 const wordData=await page.evaluate(()=>window.narration.wordCaptions);
 report.wordChecks=[];
 const active=wordData.words.filter(w=>w.end-w.start>.14).slice(0,8).map(w=>({...w,sample:(w.start+w.end)/2}));
 for(const word of active){
  const check=await page.evaluate((w)=>{
   window.setT(w.sample);const frame=window.frameInfo;
   const ctx=document.querySelector('#film').getContext('2d');
   const bx=Math.round(frame.captionWord.x),by=Math.round(frame.captionWord.y),bw=Math.round(frame.captionWord.w),bh=Math.round(frame.captionWord.h);
   const px=ctx.getImageData(bx,by,bw,bh).data;let highlight=0,samples=0;
   for(let j=0;j<px.length;j+=4){samples++;if(px[j]>200&&px[j+1]>150&&px[j+2]<160)highlight++;}
   return {t:w.sample,text:frame.captionWord?.text,actual:frame.captionWord,expected:w,box:frame.captionWord,pixels:{samples,highlight},pixelMatch:highlight>samples*.35};
  },word);
  report.wordChecks.push(check);
  if(check.text!==word.text||check.pixelMatch!==true)report.issues.push({error:'word highlight render failure',...check});
 }
 report.silentChecks=[];
 for(let i=1;i<wordData.words.length;i++){
  const before=wordData.words[i-1],next=wordData.words[i];
  if(next.start-before.end<.18)continue;
  const sample=(before.end+next.start)/2;
  const check=await page.evaluate(t=>{window.setT(t);const frame=window.frameInfo;
   const ctx=document.querySelector('#film').getContext('2d');
   return {t,captionWord:frame.captionWord,captionBox:frame.captionBox,
    pixel:frame.captionWord?[...ctx.getImageData(Math.round(frame.captionWord.x+frame.captionWord.w/2),Math.round(frame.captionWord.y+frame.captionWord.h/2),1,1).data]:null};},sample);
  report.silentChecks.push(check);
  if(check.captionWord)report.issues.push({error:'stale word highlight in pause',...check});
  if(report.silentChecks.length>=8)break;
 }
 const representatives=[...new Set([
 ...shots.filter((s,i)=>!shots.slice(0,i).some(p=>p.scene===s.scene)).map(s=>(s.start+s.end)/2),
 ...shots.filter(s=>s.comparison).map(s=>(s.start+s.end)/2),
 ...shots.filter((s,i)=>!shots.slice(0,i).some(p=>p.beatId===s.beatId)).map(s=>(s.start+s.end)/2)
 ])].sort((a,b)=>a-b);
 for(const [i,t] of representatives.entries()){
  await page.evaluate(t=>window.setT(t),t);const file=`${String(i).padStart(2,'0')}-${t.toFixed(3)}.png`;
  await fs.writeFile(path.join(out,file),Buffer.from(await page.evaluate(()=>document.querySelector('#film').toDataURL('image/png').split(',')[1]),'base64'));report.screenshots.push({t,file});
 }
 report.motion=[];
 for(const start of [96,190,305]){
  const frames=[];for(let j=0;j<12;j++){
   const t=start+j/24;
   await page.evaluate(t=>window.setT(t),t);
   const base64=await page.evaluate(()=>document.querySelector('#film').toDataURL('image/png').split(',')[1]);
   const file=`motion-${start}-${String(j).padStart(2,'0')}.png`;await fs.writeFile(path.join(out,file),Buffer.from(base64,'base64'));frames.push(base64);
  }
  const unique=new Set(frames).size;report.motion.push({start,frames:12,fps:24,unique});if(unique!==12)report.issues.push({error:'frozen motion sample',start,unique});
 }
 for(const t of [13,57,98,166,192,216,232,252,264,307]){
  const check=await page.evaluate(t=>{window.setT(t);const a=document.querySelector('#film').toDataURL(),data=JSON.stringify(window.frameInfo);window.setT(42);window.setT(t);return {t,pixels:a===document.querySelector('#film').toDataURL(),telemetry:data===JSON.stringify(window.frameInfo)};},t);
  report.seeks.push(check);if(!check.pixels||!check.telemetry)report.issues.push({error:'seek nondeterminism',...check});
 }
 // Verify actual player actions, both audio sources, and audio-driven motion.
 await page.evaluate(()=>window.setT(51));await page.click('#play');await page.waitForTimeout(600);
 report.play=await page.evaluate(()=>({time:window.frameInfo.t,audio:document.querySelector('#vo').currentTime,paused:document.querySelector('#vo').paused,duration:document.querySelector('#vo').duration}));
 if(report.play.paused||report.play.time<=51||Math.abs(report.play.time-report.play.audio)>.5)report.issues.push({error:'audio-driven playback failure',...report.play});
 await page.click('#play');await page.click('#sfx');await page.waitForFunction(()=>document.querySelector('#sfx').textContent==='SFX off');
 report.narrationOnly=await page.evaluate(()=>({source:document.querySelector('#vo').getAttribute('src'),duration:document.querySelector('#vo').duration}));
 if(Math.abs(report.narrationOnly.duration-duration)>.08)report.issues.push({error:'narration-only duration mismatch'});
 await page.click('#sfx');await page.waitForFunction(()=>document.querySelector('#sfx').textContent==='SFX on');
 await page.click('#cc');report.cc=await page.evaluate(()=>document.querySelector('#cc').getAttribute('aria-pressed'));if(report.cc!=='false')report.issues.push({error:'CC toggle'});await page.click('#cc');
 report.mapViews=report.samples.filter(s=>s.scene==='map').map(s=>({year:s.year,camera:s.camera,target:s.target}));
 const registrations=new Set(report.mapViews.map(s=>JSON.stringify([s.camera,s.target])));if(registrations.size!==1)report.issues.push({error:'map registration changed'});
 report.mapYears=[...new Set(report.mapViews.map(s=>s.year))].sort();
 if(JSON.stringify(report.mapYears)!==JSON.stringify([1960,1975,1989,2000,2014]))report.issues.push({error:'missing map date'});
 // Real native 2K render of one representative frame, not an upscaled raster.
 await page.goto(`http://127.0.0.1:${web.port}/projects/aral-sea/index.html?width=2560`,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.renderSafe||window.renderError,null,{timeout:120000});
 report.native2k=await page.evaluate(()=>{window.setT(41.4);return window.frameInfo.native;});if(JSON.stringify(report.native2k)!=='[2560,1440]')report.issues.push({error:'2K raster'});
 await page.evaluate(()=>{document.querySelector('#film').style.width='2560px';document.querySelector('#film').style.height='1440px';});
 await fs.writeFile(path.join(out,'native-2k-map.png'),Buffer.from(await page.evaluate(()=>document.querySelector('#film').toDataURL('image/png').split(',')[1]),'base64'));
 report.shotCount=shots.length;report.sceneCount=new Set(shots.map(s=>s.scene)).size;report.maxShotSeconds=Math.max(...shots.map(s=>s.end-s.start));
 if(report.maxShotSeconds>2.333333)report.issues.push({error:'shot exceeds 2.33 seconds'});
 for(let i=1;i<shots.length;i++)if(shots[i].scene===shots[i-1].scene)report.issues.push({error:'adjacent scene held',index:i});
 report.sampleCount=report.samples.length;report.wordAlignment=await page.evaluate(()=>{const data=window.narration.wordCaptions,text=window.narration.chapters.flatMap(c=>c.text.split(/\s+/)).join(' ');return {words:data.words.length,phrases:data.captions.length,exact:data.words.map(w=>w.text).join(' ')===text,narrationSha256:data.narrationSha256===window.narration.voiceoverSha256};});
Object.assign(report,validatePreviewReport(report));
await fs.writeFile(path.join(out,'browser-report.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({samples:report.sampleCount,errors:report.errors,issues:report.issues,seeks:report.seeks,play:report.play,native2k:report.native2k,success:report.success},null,2));
 if(!report.success)process.exitCode=1;
}finally{await browser?.close();await web.close();}
