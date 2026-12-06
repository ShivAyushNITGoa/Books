import assert from'node:assert/strict';
import{chromium}from'playwright';
import{readFile,mkdir,writeFile}from'node:fs/promises';
import{createHash}from'node:crypto';
import{spawnSync}from'node:child_process';
const P=new URL('../',import.meta.url),out=new URL('../../../output/blood-falls/review01/',import.meta.url);await mkdir(out,{recursive:true});const n=JSON.parse(await readFile(new URL('narration.json',P))),story=JSON.parse(await readFile(new URL('storyboard.json',P))),policy=JSON.parse(await readFile(new URL('render-policy.json',P))),photos=JSON.parse(await readFile(new URL('photos.json',P)));
// New film: encoding stays blocked until the user explicitly authorizes the
// 2K render for THIS project. The policy gate must reject full renders.
const gate=spawnSync(process.execPath,[new URL('tools/render.mjs',P).pathname,'--check-policy'],{encoding:'utf8'});assert.notEqual(gate.status,0);assert.equal(JSON.parse(gate.stdout).authorized,false);
const invalid=spawnSync(process.execPath,[new URL('tools/render.mjs',P).pathname,'--width','1440','--approved'],{encoding:'utf8'});assert.notEqual(invalid.status,0);assert.match(invalid.stderr,/Rendering paused/);
assert.equal(n.voiceId,'voice-24');assert.equal(n.speed,1);assert.equal(policy.pictureRevision,2);assert.equal(policy.mode,'preview-only');assert.equal(n.phrases.length,26);assert(story.shots.length>=60);assert.equal(new Set(story.shots.map(s=>s.scene)).size,7);
// Every mapped photo/figure must exist on disk and in the manifest.
for(const f of[...photos.stills.map(s=>s.file),...Object.values(photos.figures).map(x=>x.file)])await readFile(new URL(f,P));
for(const c of n.captions){assert([2,3].includes(c.text.split(' ').length));assert.equal(c.start,c.words[0].start);assert(c.end>=c.words.at(-1).end&&c.end-c.words.at(-1).end<=.091);assert.equal(c.words.map(w=>w.text).join(' '),c.text);}
assert(n.words.length>=225);for(const a of story.anchors){const w=n.words.filter(w=>w.phrase===a.phrase)[a.wordIndex];assert.equal(a.time,w.start);assert.equal(a.trigger,w.text);const shot=story.shots.find(s=>a.time>=s.start&&a.time<s.end);assert.equal(shot.scene,a.scene,'spoken-word scene anchor '+a.trigger);}
for(const a of[...n.takes,{file:n.losslessMix,sha256:n.losslessMasterSha256}])assert.equal(createHash('sha256').update(await readFile(new URL(a.file,P))).digest('hex'),a.sha256);
const normalize=s=>s.replace(/[^a-z0-9]/gi,'').toLowerCase();assert.equal(normalize(n.captions.map(c=>c.text).join(' ')),normalize(await readFile(new URL('script.txt',P),'utf8')));assert.equal(normalize(n.phrases.map(c=>c.text).join(' ')),normalize(await readFile(new URL('script.txt',P),'utf8')));
for(let i=0;i<story.shots.length;i++){const s=story.shots[i];assert(s.end>s.start);if(i)assert(Math.abs(s.start-story.shots[i-1].end)<.001);}assert(Math.abs(story.shots.at(-1).end-n.duration)<.001);
// A science cue must never lead its spoken words.
for(const s of story.shots)if(s.cue)assert(s.cueAt>=n.phrases[s.phrase].start-.001);
assert.equal(story.shots.filter(s=>s.transition==='chapter-dissolve').length,3);
// The film must actually use the pulled photographs: every shot maps to a
// real file, and the time-lapse phrases cycle distinct dated stills.
const tlPhrases=[...new Set(story.shots.filter(s=>s.scene==='timelapse').map(s=>s.phrase))];assert.deepEqual(tlPhrases.sort((a,b)=>a-b),[8,9,10,24]);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});
try{const p=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[],failed=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('response',r=>{if(r.status()>=400)failed.push(r.url());});await p.goto((process.env.PREVIEW_URL||'http://127.0.0.1:5019')+'/');await p.waitForFunction(()=>window.bloodFalls?.ready);await p.evaluate(()=>bloodFalls.setResolution(360));
 const photoHealth=await p.evaluate(async photos=>{const problems=[];const files=[...photos.stills.map(s=>s.file),...Object.values(photos.figures).map(f=>f.file)];for(const f of files){const r=await fetch(f);if(!r.ok)problems.push(f+' '+r.status);}return{files:files.length,problems};},photos);assert.equal(photoHealth.files,71);assert.deepEqual(photoHealth.problems,[]);
 // Shot-by-shot picture probes: every shot renders non-trivially, timelapse
 // advances through distinct stills, the title and credits actually draw.
 const probes=[];const scenePics={};let tlFiles=new Set(),titleChanged=false,creditsDarkened=false;
 for(const s of story.shots){const t=(s.start+s.end)/2;const r=await p.evaluate(t=>{const f=bloodFalls;f.render(t);const d=f.canvas.getContext('2d').getImageData(0,0,f.canvas.width,f.canvas.height).data;let sum=0,sq=0;for(let i=0;i<d.length;i+=16){const v=(d[i]+d[i+1]+d[i+2])/3;sum+=v;sq+=v*v;}const k=d.length/16;return{...f.meta,mean:sum/k,std:Math.sqrt(sq/k-(sum/k)**2),png:f.canvas.toDataURL().split(',')[1]};},t);assert(r.mean>8&&r.std>5,JSON.stringify({scene:r.scene,mean:r.mean,std:r.std}));if(r.photoFile)tlFiles.add(r.photoFile);const{png,...probe}=r;probes.push(probe);if(!scenePics[s.scene]){scenePics[s.scene]=1;await writeFile(new URL(s.scene+'.png',out),Buffer.from(png,'base64'));}}
 for(const s of story.shots)if(s.scene==='timelapse')for(let t=s.start+.1;t<s.end-.1;t+=(s.end-s.start)/4)tlFiles.add(await p.evaluate(t=>bloodFalls.render(t).photoFile,t));
 assert(tlFiles.size>=20,'timelapse cycled too few stills: '+tlFiles.size);
 titleChanged=await p.evaluate(()=>{const f=bloodFalls;f.render(1.5);const a=f.canvas.getContext('2d').getImageData(150,380,240,140).data;f.render(8);const b=f.canvas.getContext('2d').getImageData(150,380,240,140).data;let da=0,db=0;for(let i=0;i<a.length;i+=16){da+=a[i]+a[i+1]+a[i+2];db+=b[i]+b[i+1]+b[i+2];}return Math.abs(da-db)>2000;});
 assert(titleChanged,'opening title never draws');
 creditsDarkened=await p.evaluate(()=>{const f=bloodFalls;f.render(f.narration.duration-.5);const d=f.canvas.getContext('2d').getImageData(0,Math.round(f.canvas.height*.74),f.canvas.width,40).data;let sum=0,k=0;for(let i=0;i<d.length;i+=16){sum+=(d[i]+d[i+1]+d[i+2])/3;k++;}return sum/k<120;});
 assert(creditsDarkened,'end credit card missing or too faint');
 // Exact photo-mapping guard: the painted frame must match a reference
 // draw of the shot's mapped photo at the painter's own Ken Burns params
 // (rows 1-2 of a 4x4 grid dodge captions, stamps and cue overlays).
 const figCheck=await p.evaluate(async()=>{const f=bloodFalls,shots=f.story.shots,paint=f.paint;const bad=[];
  const sm=u=>u*u*(3-2*u);
  const grid=cv=>{const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;const g=[];for(let gy=1;gy<3;gy++)for(let gx=0;gx<4;gx++){let sum=0,k=0;for(let y=gy*cv.height/4;y<(gy+1)*cv.height/4;y+=9)for(let x=gx*cv.width/4;x<(gx+1)*cv.width/4;x+=9){const i=(y*cv.width+x)*4;sum+=(d[i]+d[i+1]+d[i+2])/3;k++;}g.push(sum/k);}return g;};
  const dmax=(a,b2)=>Math.max(...a.map((v,i)=>Math.abs(v-b2[i])));
  for(const id of['038-sensor','039-sensor','046-sensor','055-map','030-timelapse']){
   const shot=shots.find(x=>x.id===id);const t=(shot.start+shot.end)/2;
   const kb=paint.kb(t,shot);if(!kb){bad.push(id+' unmapped');continue;}
   f.render(t);const A=grid(f.canvas);
   const[file,params]=kb;const im=new Image();im.src=file;await im.decode();
   const cv=document.createElement('canvas');cv.width=360;cv.height=640;const c2=cv.getContext('2d');
   const[z0,z1,fx0,fx1,fy0,fy1]=params;const u=sm((t-shot.start)/(shot.end-shot.start));
   const z=z0+(z1-z0)*u,fx=fx0+(fx1-fx0)*u,fy=fy0+(fy1-fy0)*u;
   const scale=Math.max(360/im.naturalWidth,640/im.naturalHeight)*z;const dw=im.naturalWidth*scale,dh=im.naturalHeight*scale;
   c2.drawImage(im,(360-dw)*fx,(640-dh)*fy,dw,dh);
   const d=dmax(A,grid(cv));if(d>12)bad.push(id+' d='+d.toFixed(1));}
  return bad;});
 assert.deepEqual(figCheck,[],'painted frame does not match the mapped photo: '+JSON.stringify(figCheck));
 const deterministic=await p.evaluate(()=>{const f=bloodFalls;const t=f.story.shots[3].start+.2;f.render(t);const a=f.canvas.toDataURL();f.render(40);f.render(2);f.render(t);return a===f.canvas.toDataURL();});assert(deterministic,'photo render not deterministic');
 const dissolve=story.shots.find(s=>s.transition==='chapter-dissolve');
 const blended=await p.evaluate(id=>{const f=bloodFalls;const shots=f.story.shots;const i=shots.findIndex(s=>s.id===id);const mid=(shots[i].start+shots[i].end)/2;f.render(mid);const a=f.canvas.toDataURL();f.render(shots[i-1].start+.05);const b=f.canvas.toDataURL();return a!==b;},dissolve.id);assert(blended,'chapter dissolve shows nothing new');
 await p.evaluate(()=>bloodFalls.seek(0));await p.click('#play');await p.waitForTimeout(1500);const playback=await p.evaluate(()=>({time:bloodFalls.audio.currentTime,visual:bloodFalls.meta.time,paused:bloodFalls.audio.paused,rate:bloodFalls.audio.playbackRate}));assert(!playback.paused&&playback.time>1&&playback.rate===1&&Math.abs(playback.time-playback.visual)<.3);await p.evaluate(()=>bloodFalls.pause());await p.click('#falls-beat');assert.equal(await p.evaluate(()=>bloodFalls.meta.scene),'falls');await p.click('#micro-beat');assert.equal(await p.evaluate(()=>bloodFalls.meta.scene),'sensor');
 await p.evaluate(()=>bloodFalls.seek(4));await p.screenshot({path:new URL('desktop.png',out).pathname,fullPage:true});await p.setViewportSize({width:390,height:844});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:new URL('mobile.png',out).pathname,fullPage:true});
 await p.evaluate(()=>{bloodFalls.setResolution(1440);bloodFalls.render(30);});assert.deepEqual(await p.evaluate(()=>[bloodFalls.canvas.width,bloodFalls.canvas.height]),[1440,2560]);await writeFile(new URL('native2k-still.png',out),Buffer.from(await p.evaluate(()=>bloodFalls.canvas.toDataURL().split(',')[1]),'base64'));assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
 const report={passed:true,duration:n.duration,voice:n.voiceId,speed:1,phrases:n.phrases.length,captions:n.captions.length,words:n.words.length,shots:story.shots.length,averageShotSeconds:+(n.duration/story.shots.length).toFixed(4),sceneFamilies:7,photoFiles:photoHealth.files,timelapseStillsCycled:tlFiles.size,titleChanged,creditsDarkened,deterministic,actualPictureProbes:probes.length,playback,mobile390:true,native2kStill:true,renderAuthorization:'preview-only until the user explicitly authorizes this film',errors,failed,source:photos.source,license:photos.license,limits:'Live source and diagnostic still checks only. Not an encoded film, complete manual listen or artistic approval. Word timestamps are model-based acoustic forced alignment. Photographs CC BY-NC 4.0, attribution on screen.'};await writeFile(new URL('source-report.json',out),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));}finally{await browser.close();}
