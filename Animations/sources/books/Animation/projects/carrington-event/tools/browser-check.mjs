#!/usr/bin/env node
import {manifest} from './source-manifest.mjs';
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {serve,ROOT} from '../../../tools/server.mjs';
import {stages,DURATION} from '../direction/timeline.js';
const out=path.join(ROOT,'output/carrington-event');await fs.mkdir(out,{recursive:true});
const web=await serve({port:0,entry:'/projects/carrington-event/index.html'});let browser;
const width=Number(process.env.FILM_WIDTH||1280),height=width*9/16;
const sourceStart=await manifest();
const report={sourceSha256:sourceStart,samples:[],seekChecks:[],issues:[],errors:[],warnings:[],native:[width,height]};
try{
 const args=['--no-sandbox','--enable-unsafe-swiftshader'];
 if(process.env.CHROMIUM_PATH==='/tmp/chromium')args.push('--single-process','--no-zygote','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader');
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args});
 const page=await browser.newPage();page.on('pageerror',e=>report.errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
 page.on('response',r=>{if(r.status()>=400)report.errors.push(`${r.status()} ${r.url()}`)});
 await page.goto(`http://127.0.0.1:${web.port}/projects/carrington-event/index.html?width=${width}`,{waitUntil:'networkidle'});
 await page.waitForFunction(()=>window.renderSafe||window.renderError,null,{timeout:120000});
 const error=await page.evaluate(()=>window.renderError);if(error)throw Error(error);
 report.camera=await page.evaluate(()=>window.auditCamera());
 const times=new Set([0,DURATION-1/24]);
 for(let t=0;t<DURATION;t+=1.3)times.add(t);
 stages.forEach(s=>[s.start+.05,s.start+.65,s.start+(s.end-s.start)/2,s.end-.65,s.end-.05].forEach(t=>times.add(t)));
 for(const t of [...times].sort((a,b)=>a-b)){
  const data=await page.evaluate(t=>{
   window.setT(t);const f=window.frameInfo;const inspect=window.inspectWorld();
   const camera=window.filmCamera,collisions=[];const origin=camera.position.clone();
   // The front camera corridor must stay outside actual mesh bounds. This
   // checks the camera point only, not every possible screen-space occluder.
   for(const s of window.filmWorld.systems)if(s.root.visible){
    s.root.traverse(o=>{
     if(!o.isMesh||o.material.transparent||!o.visible)return;
     for(let p=o.parent;p;p=p.parent)if(!p.visible)return;
     if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
     const local=o.worldToLocal(origin.clone());
     if(o.geometry.boundingBox.containsPoint(local)){
      const parts=o.userData.colliderParts;
      const sphere=o.geometry.type==='SphereGeometry';
      if(sphere?local.length()<o.geometry.parameters.radius-.001:!parts||parts.some(p=>p.box.containsPoint(local.clone().applyMatrix4(p.inverse))))collisions.push({object:o.name||o.id,geometry:o.geometry.type,place:s.definition.place,local:local.toArray()});
     }
    });
   }
   return {...f,inspect:{issues:[...inspect.issues,...collisions.map(details=>({...details,error:'camera inside opaque primitive bounds'}))]}};
  },t);
  if(report.samples.length%24===0)console.log('Checked state',report.samples.length,'at',t.toFixed(2),data.chapter);
  report.samples.push({t,stage:data.chapter,drawCalls:data.drawCalls,triangles:data.triangles,native:data.native,caption:data.captionBox});
  if(data.inspect.issues.length)report.issues.push({t,issues:data.inspect.issues});
  if(data.native[0]!==width||data.native[1]!==height)report.issues.push({t,error:'non-native raster'});
  const c=data.captionBox;if(c&&(c.rows>2||c.x<32||c.x+c.w>1248||c.y<580||c.y+c.h>688))report.issues.push({t,error:'caption safe area',caption:c});
  for(const a of data.actors)if(a.walking&&a.speed<.015)report.issues.push({t,error:'stationary walk',actor:a.id});
  for(const s of data.stages)if(s.circuits)for(const c of s.circuits)if(c.batteryConnected===false&&(!c.lineConnected||!c.earthReturnConnected||!c.working))report.issues.push({t,error:'invalid battery-free circuit',c});
 }
 const order=[243,12,265,41,114,180,61,216,73,152,6,254,110,227,163,198];
 for(const t of order){
  const check=await page.evaluate(t=>{window.setT(t);const a=JSON.stringify(window.frameInfo);const first=document.querySelector('#film').toDataURL();window.setT(Math.max(0,t-37));window.setT(t);return {t,telemetry:a===JSON.stringify(window.frameInfo),pixels:first===document.querySelector('#film').toDataURL()};},t);
  report.seekChecks.push(check);if(!check.telemetry||!check.pixels)report.issues.push({t,error:'seek nondeterminism',check});
 }
 const audio=await page.evaluate(async()=>{const a=document.querySelector('#vo');if(!Number.isFinite(a.duration))await new Promise((r,j)=>{a.addEventListener('loadedmetadata',r,{once:true});a.addEventListener('error',j,{once:true});});return {duration:a.duration,error:a.error?.code||null};});
 report.audio=audio;if(audio.error||Math.abs(audio.duration-DURATION)>.06)report.issues.push({error:'audio duration mismatch',audio});
 if(report.camera.issues.length)report.issues.push(...report.camera.issues);
 if(report.camera.periodicOffsetPatterns!==false)report.issues.push({error:'repeated offset-pattern camera'});
 if(JSON.stringify(sourceStart)!==JSON.stringify(await manifest()))report.issues.push({error:'runtime source changed during browser preflight'});
 await fs.writeFile(path.join(out,'browser-check.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({samples:report.samples.length,seeks:report.seekChecks.length,errors:report.errors,issues:report.issues,warnings:report.warnings,camera:report.camera},null,2));
 if(report.errors.length||report.issues.length)process.exitCode=1;
}finally{await browser?.close();await web.close();}
