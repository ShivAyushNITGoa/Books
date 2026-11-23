#!/usr/bin/env node
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {serve,ROOT} from '../../../tools/server.mjs';
const out=path.join(ROOT,'output/aral-sea/preview-qa');await fs.mkdir(out,{recursive:true});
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
  if(frame.scene==='harbour'&&frame.water===0&&frame.swimmingFishVisible)report.issues.push({t,error:'swimming fish visible on dry seabed'});
  if(['desert-bow','ship-graveyard','no-natural-disaster','sea-became-memory'].includes(frame.shot)&&!frame.remoteDesert)report.issues.push({t,error:'opening/ending not remote desert'});
  if(frame.issues.length)report.issues.push({t,issues:frame.issues});
  if(frame.captionBox&&(frame.captionBox.rows>2||frame.captionBox.y<585||frame.captionBox.y+frame.captionBox.h>696))report.issues.push({t,error:'caption safe area',box:frame.captionBox});
 }
 const representatives=[1.8,13,35,45,57,72,80,98,109,125,134,146,156,159,166,178,186,192,208,216,222,232,246,252,264,272,283,295,307];
 for(const [i,t] of representatives.entries()){
  await page.evaluate(t=>window.setT(t),t);const file=`${String(i).padStart(2,'0')}-${t}.png`;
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
 report.native2k=await page.evaluate(()=>{window.setT(57);return window.frameInfo.native;});if(JSON.stringify(report.native2k)!=='[2560,1440]')report.issues.push({error:'2K raster'});
 await page.evaluate(()=>{document.querySelector('#film').style.width='2560px';document.querySelector('#film').style.height='1440px';});
 await fs.writeFile(path.join(out,'native-2k-harbour.png'),Buffer.from(await page.evaluate(()=>document.querySelector('#film').toDataURL('image/png').split(',')[1]),'base64'));
 report.sampleCount=report.samples.length;report.success=report.errors.length===0&&report.issues.length===0;
 await fs.writeFile(path.join(out,'browser-report.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({samples:report.sampleCount,errors:report.errors,issues:report.issues,seeks:report.seeks,play:report.play,native2k:report.native2k,success:report.success},null,2));
 if(!report.success)process.exitCode=1;
}finally{await browser?.close();await web.close();}
