import assert from'node:assert/strict';
import{chromium}from'playwright';
import{readFile,writeFile,mkdir}from'node:fs/promises';
import{createHash}from'node:crypto';
const P=new URL('../',import.meta.url),out=new URL('../../../output/carrier-launch/qa/',import.meta.url),n=JSON.parse(await readFile(new URL('narration.json',P)));await mkdir(out,{recursive:true});
for(const t of[...n.takes,{file:n.losslessMix,sha256:n.losslessMasterSha256}])assert.equal(createHash('sha256').update(await readFile(new URL(t.file,P))).digest('hex'),t.sha256);
assert.equal(n.voiceId,'voice-19');assert.equal(n.speed,1);assert.equal(n.phrases.length,36);assert.equal(n.captions.length,63);
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');assert.equal(normalize(n.phrases.map(p=>p.text).join(' ')),normalize(await readFile(new URL('script.txt',P),'utf8')));assert.equal(normalize(n.captions.map(p=>p.text).join(' ')),normalize(await readFile(new URL('script.txt',P),'utf8')));
for(let i=0;i<n.captions.length;i++){const c=n.captions[i];assert(c.start>=0&&c.end>c.start&&c.end<n.duration);if(i)assert(c.start>=n.captions[i-1].end-.001);}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[],failed=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(r.status()>=400)failed.push(r.url())});await page.goto((process.env.PREVIEW_URL||'http://127.0.0.1:5001')+'/projects/carrier-launch/index.html?mode=live');await page.waitForFunction(()=>window.carrierFilm?.ready);await page.evaluate(()=>carrierFilm.setResolution(360));
 const allFrames=await page.evaluate(()=>{
  const f=carrierFilm,total=Math.ceil(f.narration.duration*24),fail=[],framing=[];let previous=null,maxStep=0,maxWheelError=0;
  for(let frame=0;frame<total;frame++){
   const t=frame/24,m=f.render(t,{draw:false}),q=f.camera.quaternion.clone();
   if(![...m.eye,...m.aim].every(Number.isFinite))fail.push(['finite',t]);if(m.eye[1]<1)fail.push(['sea-clearance',t]);
   if(previous&&previous.shot===m.shot)maxStep=Math.max(maxStep,previous.q.angleTo(q));previous={q,shot:m.shot};
   if(m.scene==='ski'&&m.pose.catapultVisible)fail.push(['catapult-on-ski',t]);
   if(m.scene==='cat'&&m.pose.rampVisible)fail.push(['ramp-on-cat',t]);
   if(m.pose.attached&&Math.abs(m.pose.shuttleX-Math.min(126,m.pose.x+5.15))>1e-6)fail.push(['shuttle-detached',t]);
   if(m.pose.airborne===0&&m.pose.x<=125&&['cat','ski'].includes(m.scene))maxWheelError=Math.max(maxWheelError,Math.abs(m.pose.y-m.pose.deck));
   if(m.scene==='ski'&&m.pose.attached)fail.push(['ski-pull',t]);
  }
  // Conservative endpoint framing for the full-aircraft explanation and departures.
  for(const t of[38.2,39.5,40.5,42,61.4,63,71,79.5,87,89]){
   const m=f.render(t,{draw:false}),root=m.scene==='wing'?f.scenes.wing.children.find(o=>o.name==='Generic naval fighter'):f.jet.root;
   root.updateMatrixWorld(true);let minX=1,maxX=-1,minY=1,maxY=-1;
   for(const p of[[-8,2,0],[10.05,2,0],[-3,2,7],[-3,2,-7],[-7,6,0]]){const v=root.position.clone().fromArray(p).applyMatrix4(root.matrixWorld).project(f.camera);minX=Math.min(minX,v.x);maxX=Math.max(maxX,v.x);minY=Math.min(minY,v.y);maxY=Math.max(maxY,v.y);}
   framing.push({t,minX,maxX,minY,maxY});
  }
  return{total,fail,maxStep,maxWheelError,framing};
 });
 assert.deepEqual(allFrames.fail,[]);assert(allFrames.maxStep<.12,JSON.stringify(allFrames));assert(allFrames.maxWheelError<1e-6);for(const p of allFrames.framing)assert(p.minX>-.99&&p.maxX<.99&&p.minY>-.55&&p.maxY<.76,JSON.stringify(p));
 const times=[0,1.5,5,10,14.5,17.5,20,25,30,33.5,35.5,38.3,39.5,40.5,42,44.5,45.7,48.5,52,56,58.5,60.5,61.4,62.5,65,68,71,75,77.5,80,83.5,86.5,89.5];
 for(const s of(await page.evaluate(()=>carrierFilm.shots)))for(const offset of[-.04,.04])if(s.start+offset>0)times.push(s.start+offset);
 const probes=[];for(const t of times){const r=await page.evaluate(t=>{const f=carrierFilm,m=f.render(t),ctx=f.canvas.getContext('2d'),d=ctx.getImageData(0,0,f.canvas.width,f.canvas.height).data;let sum=0,sq=0,hash=2166136261;for(let i=0;i<d.length;i+=16){const l=(d[i]+d[i+1]+d[i+2])/3;sum+=l;sq+=l*l;hash=Math.imul(hash^d[i],16777619);}const k=d.length/16,mean=sum/k;return{t,mean,std:Math.sqrt(sq/k-mean*mean),hash:hash>>>0,shot:m.shot,png:f.canvas.toDataURL().split(',')[1]}},t);assert(r.mean>8&&r.std>5,JSON.stringify(r));const{png,...probe}=r;probes.push(probe);if(times.indexOf(t)<33)await writeFile(new URL(`probe-${String(t).replace('.','_')}.png`,out),Buffer.from(png,'base64'));}
 // Repeat reverse/random seeks and compare actual rendered pixels, not just source coordinates.
 for(const p of probes.filter((_,i)=>i%7===0).reverse()){const hash=await page.evaluate(t=>{const f=carrierFilm;f.render(t);const d=f.canvas.getContext('2d').getImageData(0,0,f.canvas.width,f.canvas.height).data;let h=2166136261;for(let i=0;i<d.length;i+=16)h=Math.imul(h^d[i],16777619);return h>>>0;},p.t);if(hash!==p.hash)await writeFile(new URL('determinism-failed.png',out),Buffer.from(await page.evaluate(()=>carrierFilm.canvas.toDataURL().split(',')[1]),'base64'));assert.equal(hash,p.hash,'seek determinism '+p.t);}
 await page.evaluate(()=>carrierFilm.seek(28.1));await page.click('#play');await page.waitForTimeout(1300);const playback=await page.evaluate(()=>({current:carrierFilm.audio.currentTime,visual:carrierFilm.meta.time,rate:carrierFilm.audio.playbackRate,paused:carrierFilm.audio.paused}));assert(playback.current>29&&Math.abs(playback.current-playback.visual)<.3&&playback.rate===1&&!playback.paused);await page.evaluate(()=>carrierFilm.pause());
 await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const full=await page.evaluate(()=>{carrierFilm.setResolution(1440);carrierFilm.render(61.4);return{width:carrierFilm.canvas.width,height:carrierFilm.canvas.height,png:carrierFilm.canvas.toDataURL().split(',')[1]};});assert.equal(full.width,1440);assert.equal(full.height,2560);await writeFile(new URL('capability-2k.png',out),Buffer.from(full.png,'base64'));
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);const report={passed:true,voice:n.voiceId,speed:n.speed,duration:n.duration,clauses:n.phrases.length,captions:n.captions.length,allFrames,probes,playback,mobile390:true,native2KCapability:true,errors,failed,limits:'Source geometry/picture tests and native2K still, not a completed encoded film or exhaustive artistic approval.'};await writeFile(new URL('source-report.json',out),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({...report,probes:probes.length},null,2));
}finally{await browser.close();}
