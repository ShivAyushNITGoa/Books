import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {serve,ROOT} from '../../../tools/server.mjs';
import path from 'node:path';
const web=await serve({port:0});let browser;
const errors=[],samples=[];
try{
 const args=['--no-sandbox','--enable-unsafe-swiftshader'];
 if(process.env.CHROMIUM_PATH==='/tmp/chromium')args.push('--single-process','--no-zygote','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader');
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args});
 const page=await browser.newPage();page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${web.port}/projects/pigeon-missile/index.html?width=360`,{waitUntil:'networkidle'});
 await page.waitForFunction(()=>window.renderSafe||window.renderError,{},{timeout:120000});
 assert.equal(await page.evaluate(()=>window.renderError),undefined);
 const audit=await page.evaluate(()=>window.auditCamera());
 assert.equal(audit.issues.length,0);assert.equal(audit.settledBounds.length,0);assert.equal(audit.repeatedOrbits,false);
 for(const t of [0,4,8,12,16,19,24,27,31,36,41,45,49,53,58,62,67,71,75,78,83,87,91,96,99,104,107,110,113]){
  const frame=await page.evaluate(t=>{window.setT(t);return window.frameInfo},t);
  assert.equal(frame.time,t);assert.ok(frame.drawCalls>0&&frame.triangles>0);
  assert.ok(frame.terrainClearance>.7,`camera must clear terrain at ${t}s; clearance=${frame.terrainClearance}`);samples.push(frame);
  if(t===8||t===51||t===110){
   const visible=await page.evaluate(t=>{
    const c=document.querySelector('#film').getContext('2d');
    const k=c.canvas.width/720;
    const base=t===8?[200,520,320,240]:t===51?[360,580,80,70]:[260,500,200,200];
    const rect=base.map(v=>Math.round(v*k));
    const a=c.getImageData(...rect).data;
    let count=0;for(let i=0;i<a.length;i+=4){const [r,g,b]=[a[i],a[i+1],a[i+2]];
     if(t===8){const sum=r+g+b,gb=g-b,gr=g-r;if(sum<500&&gb>15&&gb<55&&gr>4&&gr<48&&r>50)count++;} // lit olive missile
     else if(t===51){if(g>200&&b>185&&g-r>60)count++;}                // vivid teal target screen
     else{const rb=r-b,rg=r-g;if(rb>28&&rb<95&&rg>10&&rg<55&&r>95&&r<205)count++;}} // dusk-lit pigeon
    return count;
   },t);
   const need=t===8?60:t===51?150:100;
   const what=t===8?'The pigeon missile on the hook flight':t===51?'The teal nose-cone target screen':'The parking-lot pigeon';
   assert.ok(visible>need,`${what} must remain visibly present at ${t}s; pixels=${visible} need>${need}`);
  }
 }
 await page.evaluate(()=>window.setCaptions(false));await page.evaluate(()=>window.setCaptions(true));
 const stats=await page.evaluate(()=>window.worldStats);
 assert.equal(stats.pigeonCompartments,3);assert.equal(stats.trainingCages,3);
 assert.equal(stats.parkedAircraft,3);assert.equal(stats.lotCars,3);
 assert.equal(stats.worldSets,7);assert.equal(stats.cast,5);
 assert.ok(stats.sharedLandAndSeabed);
 assert.equal(stats.runwayLengthMeters,560);assert.equal(stats.rangeRadiusMeters,30);
 assert.equal(stats.repeatedOrbitController,false);
 assert.deepEqual(errors,[],'No WebGL shader compilation or JavaScript runtime errors');
 const output=path.join(ROOT,'output/pigeon-missile/browser-test.json');await mkdir(path.dirname(output),{recursive:true});
 await writeFile(output,JSON.stringify({audit,stats,samples,errors},null,2));
 console.log(`PASS: ${samples.length} browser poses, ${audit.frames} camera poses, zero shader/runtime errors`);
}finally{await browser?.close();await web.close()}
