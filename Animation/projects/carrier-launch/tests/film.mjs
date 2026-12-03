import assert from'node:assert/strict';
import{chromium}from'playwright';
import{readFile,writeFile,mkdir}from'node:fs/promises';
import{createHash}from'node:crypto';
const P=new URL('../',import.meta.url),out=new URL('../../../output/carrier-launch/review04-qa/',import.meta.url),n=JSON.parse(await readFile(new URL('narration.json',P)));await mkdir(out,{recursive:true});
for(const t of[...n.takes,{file:n.losslessMix,sha256:n.losslessMasterSha256}])assert.equal(createHash('sha256').update(await readFile(new URL(t.file,P))).digest('hex'),t.sha256);
const policy=JSON.parse(await readFile(new URL('render-policy.json',P)));assert.equal(policy.pictureRevision,4);assert.equal(policy.approvedRevision,null);assert.equal(policy.mode,'live-preview-only');
assert.equal(n.voiceId,'voice-19');assert.equal(n.speed,1);assert.equal(n.phrases.length,36);assert.equal(n.captions.length,96);for(const c of n.captions)assert([2,3].includes(c.text.split(' ').length));
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');assert.equal(normalize(n.phrases.map(p=>p.text).join(' ')),normalize(await readFile(new URL('script.txt',P),'utf8')));assert.equal(normalize(n.captions.map(p=>p.text).join(' ')),normalize(await readFile(new URL('script.txt',P),'utf8')));
for(let i=0;i<n.captions.length;i++){const c=n.captions[i];assert(c.start>=0&&c.end>c.start&&c.end<n.duration);if(i)assert(c.start>=n.captions[i-1].end-.001);}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[],failed=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(r.status()>=400)failed.push(r.url())});await page.goto((process.env.PREVIEW_URL||'http://127.0.0.1:5001')+'/projects/carrier-launch/index.html?mode=live');await page.waitForFunction(()=>window.carrierFilm?.ready);await page.evaluate(()=>carrierFilm.setResolution(360));assert.equal(await page.evaluate(()=>carrierFilm.revision),4);
 const allFrames=await page.evaluate(()=>{
  const f=carrierFilm,total=Math.ceil(f.narration.duration*24),fail=[],framing=[];let previous=null,maxStep=0,maxWheelError=0;
  for(let frame=0;frame<total;frame++){
   const t=frame/24,m=f.render(t,{draw:false}),q=f.camera.quaternion.clone();
   if(![...m.eye,...m.aim].every(Number.isFinite))fail.push(['finite',t]);if(m.eye[1]<1)fail.push(['sea-clearance',t]);
   if(previous&&previous.shot===m.shot)maxStep=Math.max(maxStep,previous.q.angleTo(q));previous={q,shot:m.shot};
   if(m.scene==='ski'&&m.pose.catapultVisible)fail.push(['catapult-on-ski',t]);
   if(m.scene==='cat'&&m.pose.rampVisible)fail.push(['ramp-on-cat',t]);
   if(['cat','ski'].includes(m.scene)&&m.pose.attached&&Math.abs(m.pose.shuttleX-Math.min(126,m.pose.x+5.15))>1e-6)fail.push(['shuttle-detached',t]);
   if(m.pose.airborne===0&&m.pose.x<=125&&['cat','ski'].includes(m.scene))maxWheelError=Math.max(maxWheelError,Math.abs(m.pose.y-m.pose.deck));
   if(m.scene==='ski'&&m.pose.attached)fail.push(['ski-pull',t]);
  }
  // Conservative endpoint framing for the full-aircraft explanation and departures.
  for(const t of[1,21.6,39.5,40.5,42,43.7,61.4,63,71,79.5,82,83.8,85,87,89]){
   const m=f.render(t,{draw:false}),root=m.scene==='system'?f.system.aircraft.root:m.scene==='land'?f.land.jet.root:m.scene==='wing'?f.scenes.wing.children.find(o=>o.name==='Generic naval fighter'):f.jet.root;
   root.updateMatrixWorld(true);let minX=1,maxX=-1,minY=1,maxY=-1;
   for(const p of[[-8,2,0],[10.05,2,0],[-3,2,7],[-3,2,-7],[-7,6,0]]){const v=root.position.clone().fromArray(p).applyMatrix4(root.matrixWorld).project(f.camera);minX=Math.min(minX,v.x);maxX=Math.max(maxX,v.x);minY=Math.min(minY,v.y);maxY=Math.max(maxY,v.y);}
   framing.push({t,minX,maxX,minY,maxY});
  }
  return{total,fail,maxStep,maxWheelError,framing};
 });
 assert.deepEqual(allFrames.fail,[]);assert(allFrames.maxStep<.12,JSON.stringify(allFrames));assert(allFrames.maxWheelError<1e-6);for(const p of allFrames.framing)assert(p.minX>-.99&&p.maxX<.99&&p.minY>-.55&&p.maxY<.76,JSON.stringify(p));
 const newActions=await page.evaluate(()=>{
 const f=carrierFilm;f.render(34.0,{draw:false});f.jet.root.updateMatrixWorld(true);const raised=f.jet.root.position.clone().set(1.15,-.76,0).applyMatrix4(f.jet.bar.matrixWorld).y;
 f.render(35.9,{draw:false});f.jet.root.updateMatrixWorld(true);const tip=f.jet.root.position.clone().set(1.15,-.76,0).applyMatrix4(f.jet.bar.matrixWorld);const tipError=tip.distanceTo(f.jet.root.position.clone().add({x:5.15,y:.14,z:0}));
 f.render(34.5,{draw:false});const open=f.system.latch.rotation.z;f.render(35.8,{draw:false});const closed=f.system.latch.rotation.z;
 f.render(36.5,{draw:false});const signal=f.crew.rightSignal.rotation.x;
 f.render(53.5,{draw:false});const reference=f.profileGuide.visible;
 return{raised,tipError,open,closed,signal,reference,captionWordCounts:[...new Set(f.narration.captions.map(c=>c.text.split(' ').length))]};
 });assert(newActions.raised>14.7&&newActions.tipError<1e-6);assert(newActions.open<-.8&&Math.abs(newActions.closed)<1e-6&&newActions.signal>1.7&&newActions.reference);assert.deepEqual(newActions.captionWordCounts.sort(),[2,3]);
 const mechanism=await page.evaluate(()=>{
 const f=carrierFilm,result={samples:[]};
 for(const t of[25.05,26,27,27.9,35.8,38,38.5,39.1]){
  const m=f.render(t,{draw:false}),s=f.system;s.aircraft.root.updateMatrixWorld(true);const pin=s.aircraft.root.position.clone().set(1.15,-.76,0).applyMatrix4(s.aircraft.bar.matrixWorld),shoe=s.shuttle.position.clone().add({x:0,y:3.94,z:0});
  result.samples.push({t,phase:s.state.phase,x:s.state.x,pinError:pin.distanceTo(shoe),coupled:s.state.coupled,active:s.state.activeSegments,plateClearance:s.armature.position.y-s.armature.scale.y/2-1.115});
 }
 f.render(43.02,{draw:false});const a={shuttle:f.system.state.x,jet:f.system.aircraft.root.position.x};f.render(43.22,{draw:false});result.release={stopped:Math.abs(a.shuttle-f.system.state.x)<1e-8,aircraftForward:f.system.aircraft.root.position.x-a.jet,barHidden:!f.system.aircraft.bar.visible};return result;
 });for(const s of mechanism.samples){assert(s.coupled&&s.pinError<1e-6,JSON.stringify(s));assert(s.plateClearance>.10&&s.plateClearance<.12);if(s.phase!=='couple')assert(s.active.length>=2&&s.active.length<=5);}
 assert(mechanism.release.stopped&&mechanism.release.aircraftForward>3&&mechanism.release.barHidden);
 const times=[0,1.5,4,5.5,8.5,10,12,14.5,16,17.8,20,21.6,23.7,25.3,26.5,27.6,29,31,33,34,35.2,36.5,37.4,38.3,39.8,41.7,43,44.5,45.7,48,49.7,51.5,53.5,56,58.5,60.5,61.4,63,65,67,68.7,70.5,72.5,75,77.1,78.2,80,82.5,83.8,85,87,89.5];
 for(const s of(await page.evaluate(()=>carrierFilm.shots)))for(const offset of[-.04,.04])if(s.start+offset>0)times.push(s.start+offset);
 const probes=[];for(const t of times){const r=await page.evaluate(t=>{const f=carrierFilm,m=f.render(t),ctx=f.canvas.getContext('2d'),d=ctx.getImageData(0,0,f.canvas.width,f.canvas.height).data;let sum=0,sq=0,hash=2166136261;for(let i=0;i<d.length;i+=16){const l=(d[i]+d[i+1]+d[i+2])/3;sum+=l;sq+=l*l;hash=Math.imul(hash^d[i],16777619);}const k=d.length/16,mean=sum/k;return{t,mean,std:Math.sqrt(sq/k-mean*mean),hash:hash>>>0,shot:m.shot,png:f.canvas.toDataURL().split(',')[1]}},t);assert(r.mean>8&&r.std>5,JSON.stringify(r));const{png,...probe}=r;probes.push(probe);if(times.indexOf(t)<50)await writeFile(new URL(`probe-${String(t).replace('.','_')}.png`,out),Buffer.from(png,'base64'));}
 // Repeat reverse/random seeks and compare actual rendered pixels, not just source coordinates.
 for(const p of probes.filter((_,i)=>i%7===0).reverse()){const hash=await page.evaluate(t=>{const f=carrierFilm;f.render(t);const d=f.canvas.getContext('2d').getImageData(0,0,f.canvas.width,f.canvas.height).data;let h=2166136261;for(let i=0;i<d.length;i+=16)h=Math.imul(h^d[i],16777619);return h>>>0;},p.t);if(hash!==p.hash)await writeFile(new URL('determinism-failed.png',out),Buffer.from(await page.evaluate(()=>carrierFilm.canvas.toDataURL().split(',')[1]),'base64'));assert.equal(hash,p.hash,'seek determinism '+p.t);}
 await page.evaluate(()=>carrierFilm.seek(28.1));await page.click('#play');await page.waitForTimeout(1300);const playback=await page.evaluate(()=>({current:carrierFilm.audio.currentTime,visual:carrierFilm.meta.time,rate:carrierFilm.audio.playbackRate,paused:carrierFilm.audio.paused}));assert(playback.current>29&&Math.abs(playback.current-playback.visual)<.45&&playback.rate===1&&!playback.paused);await page.evaluate(()=>carrierFilm.pause());
 await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const full=await page.evaluate(()=>{carrierFilm.setResolution(1440);carrierFilm.render(61.4);return{width:carrierFilm.canvas.width,height:carrierFilm.canvas.height,png:carrierFilm.canvas.toDataURL().split(',')[1]};});assert.equal(full.width,1440);assert.equal(full.height,2560);await writeFile(new URL('capability-2k.png',out),Buffer.from(full.png,'base64'));
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);const report={passed:true,voice:n.voiceId,speed:n.speed,duration:n.duration,clauses:n.phrases.length,captions:n.captions.length,allFrames,newActions,mechanism,probes,playback,mobile390:true,native2KCapability:true,errors,failed,limits:'Source geometry/picture tests and native2K still, not a completed encoded film or exhaustive artistic approval.'};await writeFile(new URL('source-report.json',out),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({...report,probes:probes.length},null,2));
}finally{await browser.close();}
