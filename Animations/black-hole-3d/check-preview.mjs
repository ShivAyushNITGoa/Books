// Run using the extracted toolkit runtime after starting server.cjs:
// node tools/restricted-runtime.mjs /path/to/black-hole-3d/check-preview.mjs
import {createRequire} from 'node:module';import path from 'node:path';import {fileURLToPath} from 'node:url';import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const root=path.dirname(fileURLToPath(import.meta.url));const toolkit=process.env.ANIMATION_TOOLKIT||path.resolve(root,'../work/tunguska/runtime/Books-Animation-Agent/Animations');const require=createRequire(path.join(toolkit,'package.json'));const {chromium}=require('playwright');
const timeline=JSON.parse(await fs.readFile(path.join(root,'timeline.json'))),cues=JSON.parse(await fs.readFile(path.join(root,'cues.json'))).anchors;assert.equal(timeline.clips.length,15);
for(let i=0;i<timeline.clips.length;i++){const c=timeline.clips[i];assert.ok(c.end>c.start);if(i)assert.ok(Math.abs(c.start-timeline.clips[i-1].end)<.00001);}
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto(process.env.BLACK_HOLE_PREVIEW_URL||'http://127.0.0.1:42372/',{waitUntil:'networkidle'});await page.waitForFunction(()=>window.blackHoleReady,null,{timeout:60000});
 assert.equal(await page.locator('#clip option').count(),15);
 const samples=[];for(const c of timeline.clips){const t=(c.start+c.end)/2;const state=await page.evaluate(t=>{window.blackHoleDraw(t);return window.blackHoleInspect;},t);assert.equal(state.clip,Number(c.clip));assert.ok([...state.camera,...state.rotation,state.fov,...state.ship].every(Number.isFinite));samples.push(state);}
 const seek1=await page.evaluate(()=>{window.blackHoleDraw(100);return document.querySelector('canvas').toDataURL();});await page.evaluate(()=>window.blackHoleDraw(20));const seek2=await page.evaluate(()=>{window.blackHoleDraw(100);return document.querySelector('canvas').toDataURL();});assert.equal(seek1,seek2,'non-deterministic frame seek');
 let maxGap=0,maxTurn=0;for(const c of timeline.clips.slice(1)){const pair=await page.evaluate(t=>{window.blackHoleDraw(t-.00001);const a=window.blackHoleInspect;window.blackHoleDraw(t+.00001);return [a,window.blackHoleInspect];},c.start);const [a,b]=pair;maxGap=Math.max(maxGap,Math.hypot(...a.camera.map((x,i)=>x-b.camera[i])));let dot=Math.abs(a.rotation.reduce((v,x,i)=>v+x*b.rotation[i],0));maxTurn=Math.max(maxTurn,2*Math.acos(Math.min(1,dot))*180/Math.PI);}
 assert.ok(maxGap<.01&&maxTurn<.1,'camera discontinuity at narration boundary');
 const motion=await page.evaluate(duration=>{let prev=null,maxStep=0,maxTurn=0,minRadius=Infinity;for(let f=0;f<Math.floor(duration*30);f++){const p=window.blackHolePose(f/30);minRadius=Math.min(minRadius,Math.hypot(...p.camera));if(prev){maxStep=Math.max(maxStep,Math.hypot(...p.camera.map((v,i)=>v-prev.camera[i])));const dot=Math.abs(p.rotation.reduce((v,x,i)=>v+x*prev.rotation[i],0));maxTurn=Math.max(maxTurn,2*Math.acos(Math.min(1,dot))*180/Math.PI);}prev=p;}return {frames:Math.floor(duration*30),maxStep,maxTurn,minRadius};},timeline.duration);
 assert.ok(motion.minRadius>5.2,'camera entered symbolic horizon sphere');assert.ok(motion.maxStep<.4&&motion.maxTurn<5,`unexpected camera motion ${JSON.stringify(motion)}`);
 const state=async t=>page.evaluate(t=>{window.blackHoleDraw(t);return window.blackHoleInspect;},t);
 assert.ok((await state(cues.lensing.time+4)).lensing>.01);assert.ok((await state(cues.observer.time+5)).observer>.3);assert.ok((await state(cues.stretch.time+5)).astronaut);assert.ok((await state(cues.future.time+3)).signals);assert.equal((await state(cues.radiation.time+1)).label,'HAWKING RADIATION');
 await page.click('#play');await page.waitForFunction(()=>Number(document.querySelector('#seek').value)>.3,null,{timeout:20000});await page.click('#play');assert.deepEqual(errors,[]);
 console.log(JSON.stringify({clips:samples.length,cueChecks:5,deterministicSeek:true,boundaries:timeline.clips.length-1,maxBoundaryPositionGap:maxGap,maxBoundaryTurnDegrees:maxTurn,motion,audioProgress:true,errors},null,2));
}finally{await browser.close();}
