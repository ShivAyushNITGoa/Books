import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {serve,ROOT} from '../../../tools/server.mjs';
import path from 'node:path';
import {measureVisibility} from './visibility.mjs';
const web=await serve({port:0});let browser;
const errors=[],samples=[];
try{
 const args=['--no-sandbox','--enable-unsafe-swiftshader'];
 if(process.env.CHROMIUM_PATH==='/tmp/chromium')args.push('--single-process','--no-zygote','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader');
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args});
 const page=await browser.newPage();page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${web.port}/projects/pigeon-missile/index.html?width=${process.env.TEST_WIDTH||360}`,{waitUntil:'networkidle'});
 await page.waitForFunction(()=>window.renderSafe||window.renderError,{},{timeout:120000});
 assert.equal(await page.evaluate(()=>window.renderError),undefined);
 const audit=await page.evaluate(()=>window.auditCamera());
 assert.equal(audit.issues.length,0);assert.equal(audit.settledBounds.length,0);assert.equal(audit.repeatedOrbits,false);
 for(const t of [0,4,8,12,16,19,24,27,31,36,41,45,49,51,53,58,62,67,71,75,78,83,87,91,94.6,95.2,96,97,98.2,99,99.5,100.3,101.5,103,105.4,107,110,113]){
  const frame=await page.evaluate(t=>{window.setT(t);return window.frameInfo},t);
  assert.equal(frame.time,t);assert.ok(frame.drawCalls>0&&frame.triangles>0);
  assert.ok(frame.terrainClearance>.7,`camera must clear terrain at ${t}s; clearance=${frame.terrainClearance}`);samples.push(frame);
  if(t===8||t===51||t===110){
   const visible=await page.evaluate(t=>{
    const c=document.querySelector('#film').getContext('2d');
    const k=c.canvas.width/360;
    const base=t===8?[120,280,120,70]:t===51?[192,295,44,34]:[140,215,85,110];
    const rect=base.map(v=>Math.round(v*k));
    const a=c.getImageData(...rect).data;
    let count=0;for(let i=0;i<a.length;i+=4){const [r,g,b]=[a[i],a[i+1],a[i+2]];
     if(t===8){const sum=r+g+b,gb=g-b,gr=g-r;if(sum<500&&gb>15&&gb<55&&gr>4&&gr<48&&r>50)count++;} // lit olive missile
     else if(t===51){if(g>200&&b>185&&g-r>60)count++;}                // vivid teal target screen
     else{const rb=r-b,rg=r-g;if(rb>28&&rb<95&&rg>10&&rg<55&&r>95&&r<205)count++;}} // dusk-lit pigeon
    return count;
   },t);
   const need=t===8?250:t===51?200:500;
   const what=t===8?'The pigeon missile on the hook flight':t===51?'The teal nose-cone target screen':'The parking-lot pigeon';
   assert.ok(visible>need,`${what} must remain visibly present at ${t}s; pixels=${visible} need>${need}`);
  }
 }
 await page.selectOption('#shot','36');
 assert.equal(await page.evaluate(()=>window.frameInfo.time),36);
 assert.equal(await page.locator('#quality option').count(),3);
 await page.evaluate(()=>window.setCaptions(false));await page.evaluate(()=>window.setCaptions(true));
 const visibility=[];
 for(const [t,need] of [[6,1500],[36,550],[51,250],[70,200],[94.6,1200],[96,1500],[98.2,2000],[99.5,500],[100.3,650],[110,2500]]) {
   const mask=await page.evaluate(measureVisibility,t);visibility.push(mask);
   const expected=t===70||t===99.5||t===100.3?3:t>=94.5&&t<=100.5?2:1;
   assert.equal(mask.results.length,expected,`intended subject count at ${t}s`);
   for(const r of mask.results)assert.ok(r.pixels>need,`${r.name} depth-tested visibility at ${t}s: ${r.pixels} > ${need}`);
 }
 for(const [t,expected] of [[98.4,false],[99.2,true]]) {
   const shown=await page.evaluate(t=>{window.setT(t);return window.__dbg.scene.getObjectByName('cancellation-stamp').visible;},t);
   assert.equal(shown,expected,`stamp must follow the spoken cancellation cue at ${t}s`);
 }
 const stats=await page.evaluate(()=>window.worldStats);
 assert.equal(stats.pigeonCompartments,3);assert.equal(stats.trainingCages,3);
 assert.equal(stats.parkedAircraft,6);assert.equal(stats.lotCars,7);
 assert.equal(stats.worldSets,7);assert.equal(stats.cast,11);
 assert.ok(stats.sharedLandAndSeabed);
 assert.ok(stats.grassTufts>2500);assert.equal(stats.landscapeStones,320);
 assert.equal(stats.dressingTrees,64);assert.equal(stats.groundSegments,40000);
 assert.ok(stats.staticDressingBatches<40,'rich dressing is GPU-batched');
 assert.equal(stats.runwayLengthMeters,560);assert.equal(stats.rangeRadiusMeters,30);
 assert.equal(stats.repeatedOrbitController,false);
 assert.deepEqual(errors,[],'No WebGL shader compilation or JavaScript runtime errors');
 const output=path.join(ROOT,'output/pigeon-missile/browser-test.json');await mkdir(path.dirname(output),{recursive:true});
 await writeFile(output,JSON.stringify({audit,stats,samples,visibility,errors},null,2));
 console.log(`PASS: ${samples.length} browser poses, ${audit.frames} camera poses, zero shader/runtime errors`);
}finally{await browser?.close();await web.close()}
