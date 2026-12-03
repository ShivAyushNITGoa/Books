import assert from'node:assert/strict';
import{chromium}from'playwright';
import{writeFile,mkdir}from'node:fs/promises';
import{cycleState,cycleStages}from'../world/catapult-cycle.js';
const out=new URL('../../../output/carrier-launch/review04-qa/',import.meta.url);await mkdir(out,{recursive:true});
for(const s of cycleStages)assert([2,3].includes(s.label.split(' ').length));
const stages=[];for(let i=0;i<=1080;i++){const s=cycleState(i/60);assert(Number.isFinite(s.x));assert(s.x>=-10.0001&&s.x<=14.7501);if(s.phase==='reset')assert(!s.aircraftVisible&&s.driveDirection===-1);if(s.phase==='tension')assert(s.holdback&&s.x===-10);if(s.phase==='launch')assert(!s.holdback);stages.push(s.phase);}
for(const t of[3,6,7,11,12.5,13.5,17.5])assert(Math.abs(cycleState(t-.00001).x-cycleState(t+.00001).x)<.001,'continuous stroke '+t);
const velocity=t=>(cycleState(t+.00001).x-cycleState(t-.00001).x)/.00002;assert(Math.abs(velocity(10.999)-velocity(11.001))<.02,'continuous acceleration/braking handoff');assert(Math.abs(velocity(12.5))<.001);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await page.goto((process.env.PREVIEW_URL||'http://127.0.0.1:5001')+'/projects/carrier-launch/index.html?mode=live&v=4');await page.waitForFunction(()=>window.carrierExplorer);await page.evaluate(()=>carrierFilm.seek(30.8));await page.click('#explore-catapult');assert(await page.evaluate(()=>carrierFilm.audio.paused&&carrierExplorer.opened&&document.querySelector('#play').disabled));
 const probes=[];for(const view of['section','deck','field','exploded'])for(const t of[1.5,4.7,6.5,8.8,11.8,13,15,17.7]){
  const r=await page.evaluate(({view,t})=>{carrierExplorer.seek(t);const s=carrierExplorer.setView(view);const c=carrierFilm.canvas,ctx=c.getContext('2d'),d=ctx.getImageData(0,0,c.width,c.height).data;let sum=0,sq=0,hash=2166136261;for(let i=0;i<d.length;i+=16){const l=(d[i]+d[i+1]+d[i+2])/3;sum+=l;sq+=l*l;hash=Math.imul(hash^d[i],16777619);}const k=d.length/16,m=sum/k;return{t,view,phase:s.phase,x:s.x,explosion:s.explosion,mean:m,std:Math.sqrt(sq/k-m*m),hash:hash>>>0,png:c.toDataURL().split(',')[1]};},{view,t});assert(r.mean>8&&r.std>5);const{png,...probe}=r;probes.push(probe);if([6.5,8.8,11.8,15].includes(t))await writeFile(new URL(`inspect-${view}-${t}.png`,out),Buffer.from(png,'base64'));
 }
 // Scrubbing the same stage must restore pixels even after exploded inspection.
 for(const p of probes.filter((_,i)=>i%7===0).reverse()){const hash=await page.evaluate(({t,view})=>{carrierExplorer.seek(t);carrierExplorer.setView(view);const c=carrierFilm.canvas,d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=2166136261;for(let i=0;i<d.length;i+=16)h=Math.imul(h^d[i],16777619);return h>>>0;},p);assert.equal(hash,p.hash,'explorer deterministic '+p.view+' '+p.t);}
 await page.evaluate(()=>{carrierExplorer.setView('section');carrierExplorer.seek(7.2);});await page.click('#cycle-play');await page.waitForTimeout(1200);const playback=await page.evaluate(()=>({time:carrierExplorer.time,playing:carrierExplorer.playing,audioPaused:carrierFilm.audio.paused}));assert(playback.time>7.7&&playback.playing&&playback.audioPaused);
 await page.evaluate(()=>carrierExplorer.setView('exploded'));assert(!await page.evaluate(()=>carrierExplorer.playing));
 await page.click('#cycle-film');assert(await page.evaluate(()=>!carrierExplorer.opened&&!document.querySelector('#play').disabled&&carrierFilm.meta.time===30.8&&carrierFilm.audio.paused));
 // Re-entered working views restore the assembled plate/motor positions.
 const restored=await page.evaluate(()=>{carrierExplorer.open();carrierExplorer.seek(8);carrierExplorer.setView('section');const s=carrierFilm.system;return{motor:s.motorBed.position.y,plate:s.armature.position.y};});assert.equal(restored.motor,0);assert.equal(restored.plate,1.36);
 await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.evaluate(()=>carrierExplorer.close());assert.deepEqual(errors,[]);
 const report={passed:true,cycleStateChecks:1081,stages:[...new Set(stages)],viewProbes:probes,independentSilentPlayback:playback,restoresNarrationTime:true,explodedPauses:true,assembledPositionsRestored:restored,mobile390:true,errors,limits:'Live explorer only. No MP4 generated; motor-field and timing visuals are illustrative.'};await writeFile(new URL('explorer-report.json',out),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({...report,viewProbes:probes.length},null,2));
}finally{await browser.close();}
