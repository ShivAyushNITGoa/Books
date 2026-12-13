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
 for(const t of [0,2.6,5,8,10.5,13,14.5,17,20.5,23.5,26.5,30,33,36,38,41,44.5,47,48.5,50,52.5,55.5,58.5,61,63.5,66.5,70.7,73.5,76,78.3,80,82.3,83.6,85.7,87.7,90.5,93.5,95.2,96.8,98.2,99.2,101,103.3,105.4,108,111,114]){
  const frame=await page.evaluate(t=>{window.setT(t);return window.frameInfo},t);
  assert.equal(frame.time,t);assert.ok(frame.drawCalls>0&&frame.triangles>0);
  assert.ok(frame.terrainClearance>.7,`camera must clear terrain at ${t}s; clearance=${frame.terrainClearance}`);samples.push(frame);
 }
 // Golden hour: the parking-lot ending is warmer than the daylight lab.
 const warmth=await page.evaluate(ts=>ts.map(t=>{window.setT(t);const c=document.querySelector('#film').getContext('2d');
   const a=c.getImageData(0,0,c.canvas.width,Math.round(c.canvas.height*.3)).data;let r=0,b=0;for(let i=0;i<a.length;i+=4){r+=a[i];b+=a[i+2];}return r/b;}),[8,112]);
 assert.ok(warmth[1]>warmth[0]+.08,`dusk ending must be warmer: ${warmth}`);
 await page.selectOption('#shot','36');
 assert.equal(await page.evaluate(()=>window.frameInfo.time),36);
 assert.equal(await page.locator('#quality option').count(),3);
 await page.evaluate(()=>window.setCaptions(false));await page.evaluate(()=>window.setCaptions(true));
 // Depth-tested ID pass: the object the narration names is really on screen.
 const visibility=[];
 for(const [t,names,need] of [
  [2.6,['hook-missile'],1500],[5.2,['messenger-pigeon'],600],[8,['hook-missile'],400],[10.5,['hook-missile-pigeon'],1500],
  [26.5,['pitch-pigeon'],300],[36,['choice-card'],500],[44.5,['payroll-pigeon-0'],300],[52.5,['guidance-screen'],2000],
  [70.7,['bay-pigeon-0','bay-pigeon-1','bay-pigeon-2'],300],[80,['briefing-pigeon'],300],[82.3,['project-pigeon-banner'],1500],
  [93.5,['hungry-pigeon-0','hungry-pigeon-1','hungry-pigeon-2'],80],[98.6,['cancellation-stamp'],300],[99.2,['calendar-1944'],800],
  [105.4,['hero-pigeon'],5000],[108,['museum-poster'],5000],[111,['hero-pigeon','pay-screen'],300]]) {
   const mask=await page.evaluate(measureVisibility,{time:t,names});visibility.push(mask);
   assert.equal(mask.results.length,names.length,`named subjects exist at ${t}s`);
   for(const r of mask.results)assert.ok(r.pixels>need,`${r.name} depth-tested visibility at ${t}s: ${r.pixels} > ${need}`);
 }
 for(const [t,expected] of [[98.4,false],[98.6,true]]) {
   const shown=await page.evaluate(t=>{window.setT(t);return window.__dbg.scene.getObjectByName('cancellation-stamp').visible;},t);
   assert.equal(shown,expected,`stamp must follow the spoken cancellation cue at ${t}s`);
 }
 const stats=await page.evaluate(()=>window.worldStats);
 assert.equal(stats.pigeonCompartments,3);assert.equal(stats.trainingBoxes,6);assert.equal(stats.holdingCages,8);
 assert.equal(stats.worldSets,6);assert.ok(stats.cast>=45,'populated with rigged cartoon characters');
 assert.equal(stats.bombers,3);assert.equal(stats.craters,10);assert.ok(stats.cityBuildings>300);
 assert.ok(stats.trees>1000&&stats.grassTufts>5000);assert.ok(stats.lotCars>=10);
 assert.equal(stats.repeatedOrbitController,false);
 assert.deepEqual(errors,[],'No WebGL shader compilation or JavaScript runtime errors');
 const output=path.join(ROOT,'output/pigeon-missile/browser-test.json');await mkdir(path.dirname(output),{recursive:true});
 await writeFile(output,JSON.stringify({audit,stats,samples,visibility,errors},null,2));
 console.log(`PASS: ${samples.length} browser poses, ${audit.frames} camera poses, zero shader/runtime errors`);
}finally{await browser?.close();await web.close()}
