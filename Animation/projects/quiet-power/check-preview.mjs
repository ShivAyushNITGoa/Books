// Preview-only browser smoke test; does not render a video.
import {createRequire} from 'node:module';
import {serve} from '../../tools/server.mjs';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const here=path.dirname(fileURLToPath(import.meta.url));
const req=createRequire(path.resolve(here,'../../../editing/three-demo/render.mjs'));
const pkg=req('@sparticuz/chromium').default??req('@sparticuz/chromium'),{chromium}=req('playwright-core');
process.env.LD_LIBRARY_PATH='/tmp/tv12-chromium-libs/lib:'+(process.env.LD_LIBRARY_PATH||'');
const sources=JSON.parse(await readFile(path.join(here,'sfx','sources.json'),'utf8'));
assert.equal(sources.length,30);for(const asset of sources){assert.equal(asset.license,'CC0-1.0');assert.equal(asset.author,'Kenney');const data=await readFile(path.join(here,'sfx',asset.file));assert.equal(createHash('sha256').update(data).digest('hex'),asset.sha256);assert((await readFile(path.join(here,'sfx',asset.file.replace(/\.ogg$/,'.mp3')))).length>0)}
const server=await serve({port:0,entry:'/projects/quiet-power/preview.html',threeFiles:true});let browser;
try{
 browser=await chromium.launch({executablePath:await pkg.executablePath(),headless:true,args:[...pkg.args,'--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const page=await browser.newPage({viewport:{width:1400,height:1100}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto(`http://127.0.0.1:${server.port}/projects/quiet-power/preview.html`,{waitUntil:'networkidle'});
 await page.waitForFunction(()=>window.ready&&document.querySelector('audio').readyState>=1,{}, {timeout:90000});
 const info=await page.evaluate(()=>({duration:document.querySelector('audio').duration,clips:window.quietPreview.manifest.clips.length,shots:window.quietPreview.shots.length,width:document.querySelector('canvas').width,height:document.querySelector('canvas').height}));
 assert.equal(info.clips,9);assert.equal(info.shots,52);assert.equal(info.width,720);assert.equal(info.height,1280);assert(Math.abs(info.duration-128.08)<.2);
 await mkdir(path.join(here,'output'),{recursive:true});
 const count=await page.evaluate(()=>window.quietPreview.shots.length);
 for(let i=0;i<count;i++){
  const image=await page.evaluate(i=>{const {shots,paint}=window.quietPreview;const s=shots[i];paint((s.start+s.endTime)/2);return document.querySelector('canvas').toDataURL('image/jpeg',.9).split(',')[1]},i);
  await writeFile(path.join(here,'output',`3d-shot-${String(i+1).padStart(2,'0')}.jpg`),Buffer.from(image,'base64'));
 }
 await page.locator('.shot').nth(10).click();
 const jumped=await page.evaluate(()=>({time:document.querySelector('audio').currentTime,expected:window.quietPreview.shots[10].start,active:document.querySelectorAll('.shot.active').length}));
 assert(Math.abs(jumped.time-jumped.expected)<.2);assert.equal(jumped.active,1);
 assert.equal(await page.locator('#effects').getAttribute('aria-pressed'),'true');
 await page.locator('#play').click();await page.waitForFunction(()=>!document.querySelector('audio').paused,{}, {timeout:15000});
 await page.waitForTimeout(1200);assert.equal(await page.evaluate(()=>window.quietPreview.effects.loaded),sources.length);assert((await page.evaluate(()=>window.quietPreview.effects.triggered))>0);assert((await page.evaluate(()=>window.quietPreview.effects.cueTypes.length))>=16);
 await page.locator('#effects').click();assert.equal(await page.locator('#effects').getAttribute('aria-pressed'),'false');
 const muted=await page.evaluate(()=>{const fx=window.quietPreview.effects,before=fx.triggered;fx.reset(0);fx.advance(.2);return [before,fx.triggered]});assert.equal(muted[0],muted[1]);
 await page.locator('#play').click();assert(await page.evaluate(()=>document.querySelector('audio').paused));
 await page.locator('.tools summary').click();
 const cameraBefore=await page.evaluate(()=>window.quietPreview.camera.position.toArray());
 await page.locator('#cameraYaw').fill('15');
 const cameraAfter=await page.evaluate(()=>window.quietPreview.camera.position.toArray());assert(Math.abs(cameraAfter[0]-cameraBefore[0])>.1);
 await page.locator('#resetCamera').click();const cameraReset=await page.evaluate(()=>window.quietPreview.camera.position.toArray());assert(Math.abs(cameraReset[0]-cameraBefore[0])<.0001);
 const fxOn=await page.evaluate(()=>{const p=window.quietPreview,s=p.shots[9];p.paint((s.start+s.endTime)/2);return document.querySelector('canvas').toDataURL()});
 await page.locator('#vfx').click();assert.equal(await page.locator('#vfx').getAttribute('aria-pressed'),'false');
 const fxOff=await page.evaluate(()=>{const p=window.quietPreview,s=p.shots[9];p.paint((s.start+s.endTime)/2);return document.querySelector('canvas').toDataURL()});assert.notEqual(fxOn,fxOff);
 await page.locator('#vfx').click();assert.equal(await page.locator('#vfx').getAttribute('aria-pressed'),'true');
 await page.evaluate(()=>{const p=window.quietPreview,s=p.shots[0];p.paint((s.start+s.endTime)/2)});
 await page.locator('#sfxVolume').fill('35');assert.equal(await page.evaluate(()=>window.quietPreview.effects.level),.35);
 await page.locator('#next').click();assert.equal(await page.locator('.shot.active').count(),1);assert((await page.locator('.shot').nth(1).getAttribute('class')).includes('active'));
 await page.locator('#previous').click();assert((await page.locator('.shot').nth(0).getAttribute('class')).includes('active'));
 await page.locator('#effects').click();assert.equal(await page.locator('#effects').getAttribute('aria-pressed'),'true');
 const spatial=await page.evaluate(()=>{const p=window.quietPreview;const positions=[];for(const s of p.shots.slice(0,2)){p.paint((s.start+s.endTime)/2);positions.push(p.camera.position.toArray())}return {positions,setCount:Object.keys(p.scene.userData.sets).length}});
 assert.equal(spatial.setCount,7);assert(Math.abs(spatial.positions[0][0]-spatial.positions[1][0])>1);
 const noReplay=await page.evaluate(()=>{const fx=window.quietPreview.effects,before=fx.triggered;fx.reset(0);fx.advance(100);return [before,fx.triggered]});assert.equal(noReplay[0],noReplay[1]);
 await page.setViewportSize({width:390,height:844});const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(overflow,false);
 assert.deepEqual(errors,[]);
 const fallback=await browser.newPage();await fallback.route('**/sfx/ui-glass-2.mp3',route=>route.fulfill({status:404,body:'missing'}));
 await fallback.goto(`http://127.0.0.1:${server.port}/projects/quiet-power/preview.html`,{waitUntil:'networkidle'});await fallback.waitForFunction(()=>window.ready);
 await fallback.locator('#play').click();await fallback.waitForFunction(()=>!document.querySelector('audio').paused,{}, {timeout:15000});
 assert.equal(await fallback.locator('#effects').getAttribute('aria-pressed'),'true');assert.equal(await fallback.evaluate(()=>window.quietPreview.effects.loaded),sources.length-1);assert.match(await fallback.locator('#status').textContent(),/Some sound effects unavailable/);await fallback.close();
 console.log(JSON.stringify({...info,jump:jumped,browserErrors:errors,stills:count},null,2));
}finally{await browser?.close();await server.close()}
