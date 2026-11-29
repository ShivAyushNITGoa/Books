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
 await page.goto(`http://127.0.0.1:${web.port}/projects/lake-nyos/index.html?width=360`,{waitUntil:'networkidle'});
 await page.waitForFunction(()=>window.renderSafe||window.renderError,{},{timeout:120000});
 assert.equal(await page.evaluate(()=>window.renderError),undefined);
 const audit=await page.evaluate(()=>window.auditCamera());
 assert.equal(audit.issues.length,0);assert.equal(audit.settledBounds.length,0);assert.equal(audit.repeatedOrbits,false);
 for(const t of [0,4,8,13,16,20,24,27,31,35,40,44,47,51,54,58,63,67,71,75,79,85,90,95,101,107,112,118,124]){
  const frame=await page.evaluate(t=>{window.setT(t);return window.frameInfo},t);
  assert.equal(frame.time,t);assert.ok(frame.drawCalls>0&&frame.triangles>0);
  assert.ok(frame.terrainClearance>.7,`camera must clear terrain at ${t}s; clearance=${frame.terrainClearance}`);samples.push(frame);
  if(t===43||t===50||t===63){
   const visible=await page.evaluate(t=>{
    const c=document.querySelector('#film').getContext('2d');
    const k=c.canvas.width/720;
    const base=t===43?[60,540,400,120]:t===50?[305,460,110,320]:[60,560,600,180];
    const rect=base.map(v=>Math.round(v*k));
    const a=c.getImageData(...rect).data;
    let count=0;for(let i=0;i<a.length;i+=4){const [r,g,b]=[a[i],a[i+1],a[i+2]];
     if(t===43){if(r<50&&g<90&&b<120&&b>50)count++;}
     else if(t===50){if((r>150&&g>120&&b<120&&r>b*1.4)||(r>120&&g<90&&b<90))count++;}
     else{if(r>150&&g>160&&b>155)count++;}}
    return count;
   },t);
   const need=t===43?75:t===50?50:1250;
   const what=t===43?'Section-wall water bands':t===50?'Gold bottle with red cap':'The CO2 plume over the lake';
   assert.ok(visible>need,`${what} must remain visibly present at ${t}s; pixels=${visible} need>${need}`);
  }
 }
 await page.evaluate(()=>window.setCaptions(false));await page.evaluate(()=>window.setCaptions(true));
 const stats=await page.evaluate(()=>window.worldStats);
 assert.equal(stats.huts,28);assert.equal(stats.cattle,5);assert.equal(stats.pipes,3);
 assert.equal(stats.cloudPuffs,120);assert.equal(stats.sectionWidthMeters,340);
 assert.equal(stats.bottleHeightMeters,34);assert.equal(stats.cast,5);
 assert.ok(stats.sharedLandAndSeabed);assert.ok(stats.lakeBedDepthMeters>50&&stats.lakeBedDepthMeters<66);
 assert.ok(stats.waterRadiusMeters>260&&stats.waterRadiusMeters<285);
 assert.ok(stats.regionalTrees>50);assert.equal(stats.repeatedOrbitController,false);
 assert.deepEqual(errors,[],'No WebGL shader compilation or JavaScript runtime errors');
 const output=path.join(ROOT,'output/lake-nyos/browser-test.json');await mkdir(path.dirname(output),{recursive:true});
 await writeFile(output,JSON.stringify({audit,stats,samples,errors},null,2));
 console.log(`PASS: ${samples.length} browser poses, ${audit.frames} camera poses, zero shader/runtime errors`);
}finally{await browser?.close();await web.close()}
