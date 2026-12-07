// VO08 cut QA: the revision-08-echo variant (?vo=08) — recovered script,
// voice-24 replacement takes, re-paced direction on the same world, chrome.
import assert from'node:assert/strict';
import{chromium}from'playwright';
import{readFile,mkdir,writeFile}from'node:fs/promises';
import{createHash}from'node:crypto';
const P=new URL('../',import.meta.url),out=new URL('../../../output/blood-falls/review01/',import.meta.url);await mkdir(out,{recursive:true});
const n=JSON.parse(await readFile(new URL('narration-vo08.json',P))),story=JSON.parse(await readFile(new URL('storyboard-vo08.json',P)));
assert.equal(n.voiceId,'voice-24');assert(n.vo08===true);assert(n.duration>131.5&&n.duration<132.0);
assert.equal(n.phrases.length,31);assert(n.words.length>=310);assert(story.shots.length>=90);
for(const c of n.captions){assert([2,3].includes(c.text.split(' ').length));assert.equal(c.start,c.words[0].start);assert(c.end>=c.words.at(-1).end);assert.equal(c.words.map(w=>w.text).join(' '),c.text);}
for(const a of story.anchors){const p=n.phrases[a.phrase];const w=n.words[p.wordStart+a.wordIndex];assert.equal(a.time,w.start);assert.equal(a.trigger,w.text);const shot=story.shots.find(s=>a.time>=s.start&&a.time<s.end);assert.equal(shot.scene,a.scene,'anchor '+a.trigger);}
for(const a of[...n.takes,{file:n.losslessMix,sha256:n.losslessMasterSha256}])assert.equal(createHash('sha256').update(await readFile(new URL(a.file,P))).digest('hex'),a.sha256);
for(let i=0;i<story.shots.length;i++){const s=story.shots[i];assert(s.end>s.start);if(i)assert(Math.abs(s.start-story.shots[i-1].end)<.001);}assert(Math.abs(story.shots.at(-1).end-n.duration)<.001);
assert.deepEqual(story.chrome.chapters.map(c=>c.n+' '+c.name),['00 THE BLEEDING','01 THE DISCOVERY','02 THE WATER BELOW','03 THE RUST','04 THE HIDDEN WORLD']);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});
try{const p=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[],failed=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('response',r=>{if(r.status()>=400)failed.push(r.url());});
 await p.goto((process.env.PREVIEW_URL||'http://127.0.0.1:5019')+'/projects/blood-falls/index.html');await p.waitForFunction(()=>window.bloodFalls?.ready);await p.evaluate(()=>bloodFalls.setResolution(360));
 assert(await p.evaluate(()=>!!bloodFalls.narration.chrome),'default page is not the VO08 recreation');
 // whip gates over the re-paced journey
 const poses=await p.evaluate(()=>{const f=bloodFalls,total=Math.ceil(f.narration.duration*24);let maxA=0,maxT=0,prior=null;for(let i=0;i<total;i++){const m=f.render(i/24,{draw:false});const q=f.camera.quaternion.clone();if(prior?.shot===m.shot){const a=prior.q.angleTo(q);const tMid=(m.time+prior.time)/2;const GK=f.gkeys();const inT=GK.some((k,ki)=>k.tag&&tMid>=k.t&&tMid<(GK[ki+1]?GK[ki+1].t:k.t));if(inT)maxT=Math.max(maxT,a);else maxA=Math.max(maxA,a);}prior={shot:m.shot,q,time:i/24};}return{maxWithinShotAngle:maxA,maxTransferAngle:maxT};});
 assert(poses.maxWithinShotAngle<.025,'within-shot whip '+poses.maxWithinShotAngle);assert(poses.maxTransferAngle<.50,'transfer whip '+poses.maxTransferAngle);
 // picture probes across shots + chrome stills
 const shots=await p.evaluate(()=>bloodFalls.story.shots.map(s=>({id:s.id,start:s.start,end:s.end,scene:s.scene})));
 for(const s of[shots[0],...shots.filter(s2=>['sub','micro','falls'].includes(s2.scene)).slice(0,12),shots.at(-1)]){const t=(s.start+s.end)/2;const r=await p.evaluate(t=>{const f=bloodFalls;f.render(t);const d=f.canvas.getContext('2d').getImageData(0,0,f.canvas.width,f.canvas.height).data;let sum=0,sq=0;for(let i=0;i<d.length;i+=16){const v=(d[i]+d[i+1]+d[i+2])/3;sum+=v;sq+=v*v;}const k=d.length/16;return{mean:sum/k,std:Math.sqrt(sq/k-(sum/k)**2),png:f.canvas.toDataURL().split(',')[1]};},t);assert(r.mean>8&&r.std>5,s.id+' flat frame');}
 // chapter HUD draws during chapter 02 and the statement shows at its beat
 const chromeDraws=await p.evaluate(()=>{const f=bloodFalls;const t=f.narration.chrome.statements[2].t+.5;f.render(t);const a=f.canvas.getContext('2d').getImageData(60,20,240,60).data;let s1=0;for(let i=0;i<a.length;i+=16)s1+=a[i]+a[i+1]+a[i+2];f.render(t+3.2);const b=f.canvas.getContext('2d').getImageData(60,20,240,60).data;let s2=0;for(let i=0;i<b.length;i+=16)s2+=b[i]+b[i+1]+b[i+2];return{statementRegionDelta:Math.abs(s1-s2),footerVisible:(()=>{f.render(50);const d=f.canvas.getContext('2d').getImageData(0,Math.round(f.canvas.height*.965),f.canvas.width,20).data;let sum=0,k=0;for(let i=0;i<d.length;i+=16){sum+=(d[i]+d[i+1]+d[i+2])/3;k++;}return sum/k>30;})()};});
 assert(chromeDraws.statementRegionDelta>300,'statement title does not draw');assert(chromeDraws.footerVisible,'cutaway footer missing');
 const deterministic=await p.evaluate(()=>{const f=bloodFalls;const t=f.story.shots[5].start+.2;f.render(t);const a=f.canvas.toDataURL();f.render(90);f.render(2);f.render(t);return a===f.canvas.toDataURL();});assert(deterministic);
 function narrationT(nn,pi){return nn.phrases[pi].start;}
await p.evaluate(()=>bloodFalls.seek(0));await p.click('#play');await p.waitForTimeout(1400);const playback=await p.evaluate(()=>({time:bloodFalls.audio.currentTime,visual:bloodFalls.meta.time,paused:bloodFalls.audio.paused,rate:bloodFalls.audio.playbackRate}));assert(!playback.paused&&playback.time>1&&playback.rate===1&&Math.abs(playback.time-playback.visual)<.3);await p.evaluate(()=>bloodFalls.pause());
 // stills for review
 for(const[name,t]of[['vo08-open.png',1.4],['vo08-salt.png',narrationT(n,14)+.6],['vo08-rust.png',narrationT(n,18)+.6],['vo08-micro.png',narrationT(n,23)+.6],['vo08-close.png',n.duration-1.5]]){await p.evaluate(t=>bloodFalls.render(t),t);await writeFile(new URL(name,out),Buffer.from(await p.evaluate(()=>bloodFalls.canvas.toDataURL().split(',')[1]),'base64'));}
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
 const report={passed:true,variant:'vo08',duration:n.duration,voice:n.voiceId,phrases:n.phrases.length,words:n.words.length,captions:n.captions.length,shots:story.shots.length,sceneFamilies:new Set(story.shots.map(s=>s.scene)).size,poses,chromeDraws,deterministic,playback,errors,failed};await writeFile(new URL('vo08-report.json',out),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));}
finally{await browser.close();}
