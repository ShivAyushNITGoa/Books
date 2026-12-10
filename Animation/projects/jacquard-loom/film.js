import{T}from'./world/geometry.js';
import{buildScenes}from'./world/scenes.js';
import{shotAt,cameraPose,compileDirection,globalKeys,rawPoseAt}from'./direction.js';
import{createPicture}from'./ui/picture.js';
import{FPS}from'./world/timing.js';
const BUILD=new URL(import.meta.url).searchParams.get('build')||'loom-r05';
const[n,story]=await Promise.all(['narration.json','storyboard.json'].map(p=>fetch(p+'?build='+BUILD).then(r=>{if(!r.ok)throw Error(p+' unavailable');return r.json();})));await document.fonts.load('750 32px Film');
const canvas=document.querySelector('#film'),ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true}),gl=document.createElement('canvas'),renderer=new T.WebGLRenderer({canvas:gl,antialias:true,preserveDrawingBuffer:true,logarithmicDepthBuffer:new URLSearchParams(location.search).get('logz')!=='0'});renderer.setPixelRatio(1);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
const runs=compileDirection(story.shots),world=buildScenes(runs),camera=new T.PerspectiveCamera(42,9/16,.3,1600),paint=createPicture(ctx,n,story.shots),audio=document.querySelector('#voice');audio.src=n.audio+'?build='+BUILD;audio.playbackRate=1;let width=540,height=960,time=0,playing=false,ready=false,cc=true,meta={};
const play=document.querySelector('#play'),seekbar=document.querySelector('#seek'),clock=document.querySelector('#clock'),status=document.querySelector('#status');const format=t=>Math.floor(t/60)+':'+Math.floor(t%60).toString().padStart(2,'0');
function poseScene(t,shot,draw,jit){const pose=cameraPose(shot,t,null,runs),r=runs[pose.run],ru=r?Math.max(0,Math.min(1,(t-r.start)/(r.end-r.start))):pose.u;world.update(t,ru,{shot,phrase:n.phrases[shot.phrase],shots:story.shots,phrases:n.phrases});camera.position.fromArray(pose.eye);camera.up.set(0,1,0);camera.lookAt(...pose.aim);if(pose.roll)camera.rotateZ(pose.roll);if(jit){camera.updateMatrixWorld();const R=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0),U=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,1);camera.position.addScaledVector(R,jit[0]).addScaledVector(U,jit[1]);camera.lookAt(...pose.aim);if(pose.roll)camera.rotateZ(pose.roll);}camera.updateMatrixWorld();camera.updateProjectionMatrix();if(draw){world.scene.updateMatrixWorld();world.view&&world.view(camera,height);renderer.render(world.scene,camera);}return pose;}
const Q=new URLSearchParams(location.search),MB=Math.max(1,Math.min(24,Number(Q.get('mb')??8)||1)),DOF=Math.max(1,Math.min(24,Number(Q.get('dof')??6)||1)),FIN=Q.get('finish')!=='0',HF=2*Math.atan(Math.tan(21*Math.PI/180)*9/16);
// Image finish (R06, house reference: "glow, darker image edges, softened
// backgrounds and fast-motion blur are visible treatments").
// samples(): [count, shutter fraction (0 = none), aperture radius (m)].
// Motion blur: 180-degree shutter on fast moves, shortened so steps stay <=6 px.
// R10: the shutter now ramps in with speed (0 at 1.5 px, full by 9.5 px) and the
// sample count follows the smear length, so blur never pops on/off between frames.
// Depth of field: close views (subject < 4.5 m) get an accumulation aperture
// sized for ~5 px of background softening at 540 px width; the subject stays sharp.
function samples(t,shot){const a=rawPoseAt(Math.max(0,t-1/(4*FPS))),b=rawPoseAt(Math.min(n.duration,t+1/(4*FPS))),d=p=>{const v=[0,1,2].map(j=>p.aim[j]-p.eye[j]),l=Math.hypot(...v);return[v.map(x=>x/l),l];},[da,la]=d(a),[db]=d(b);
 const ang=Math.acos(Math.min(1,da[0]*db[0]+da[1]*db[1]+da[2]*db[2]))+Math.hypot(b.eye[0]-a.eye[0],b.eye[1]-a.eye[1],b.eye[2]-a.eye[2])/Math.max(.5,la)*.5,px=ang/HF*width;
 let k=1,sh=0;if(MB>1&&px>1.5){const s=Math.min(px*Math.min(1,(px-1.5)/8),6*(MB-1));k=Math.min(MB,1+Math.ceil(s/6));sh=s/px;}
 let ap=0;if(DOF>1){const w=Math.max(0,Math.min(1,(4.5-la)/2));if(w>0){ap=w*la*5/(width*.5/Math.tan(HF/2));k=Math.max(k,DOF);}}
 return[k,sh,ap,px];}
const glow=document.createElement('canvas'),gctx=glow.getContext('2d');
function finish(){if(!FIN)return;
 // soft glow: a small blurred bright-pass screened over the frame
 glow.width=Math.round(width/6);glow.height=Math.round(height/6);gctx.filter='brightness(1.05) contrast(3.2) saturate(1.15)';gctx.drawImage(canvas,0,0,glow.width,glow.height);
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.11;ctx.filter='blur('+Math.round(width/90)+'px)';ctx.drawImage(glow,0,0,width,height);ctx.restore();
 // darker image edges
 const g=ctx.createRadialGradient(width/2,height*.46,height*.28,width/2,height*.46,height*.62);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(12,18,30,.30)');ctx.fillStyle=g;ctx.fillRect(0,0,width,height);}
function render(t,{draw=true}={}){
 time=Math.max(0,Math.min(n.duration,Number(t)||0));const shot=shotAt(story.shots,time);
 // One connected world, one continuous camera journey: no dissolves, no
 // cuts — boundaries are welded and zone changes fly through real doors.
 // Shutter (R05): fast camera moves get a 180-degree shutter (1/48 s) of
 // motion blur by sub-frame accumulation, so swish flights read as one smooth
 // smear instead of strobing steps. Slow dwells need one sample (no cost).
 // Extreme moves shorten the shutter so the smear stays continuous (<=6 px steps).
 let pose;
 if(draw){const[k,sh,ap]=samples(time,shot);
  if(k>1){const kmb=sh>0;for(let i=0;i<k;i++){const ts=kmb?Math.max(0,Math.min(n.duration,time+(i/(k-1)-.5)*sh/(2*FPS))):time;
    // Vogel-spiral aperture jitter about the focus point (accumulation depth of field)
    const r=ap*Math.sqrt((i+.5)/k),th=i*2.39996;poseScene(ts,shotAt(story.shots,ts),true,ap>0?[r*Math.cos(th),r*Math.sin(th)]:null);
    ctx.globalAlpha=1/(i+1);ctx.drawImage(gl,0,0,width,height);}
   ctx.globalAlpha=1;pose=poseScene(time,shot,false);}
  else{pose=poseScene(time,shot,true);ctx.drawImage(gl,0,0,width,height);}
  finish();}
 else pose=poseScene(time,shot,false);
 if(draw)paint(time,shot,width,height,cc);
 meta={time,shot:shot.id,scene:shot.scene,eye:pose.eye,aim:pose.aim,run:pose.run,actionU:pose.u,transition:'continuous'};seekbar.value=time;clock.textContent=format(time)+' / '+format(n.duration);document.querySelector('#shot').textContent=shot.label;document.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-current',String(b.dataset.scene===shot.scene)));return meta;}
function pause(){playing=false;audio.pause();play.textContent='Play with sound';if(ready)status.textContent='R04 · live preview paused';}
function seek(t){pause();audio.currentTime=Math.max(0,Math.min(n.duration,t));return render(t);}
async function toggle(){if(!ready)return;if(playing){pause();return;}try{if(time>=n.duration-.1)seek(0);render(time);audio.currentTime=time;audio.playbackRate=1;await audio.play();playing=true;play.textContent='Pause';status.textContent='Live picture + narration';}catch(e){pause();document.querySelector('#error').textContent='Tap Play to enable audio. '+e.message;}}
function setResolution(w){if(![360,540,720,1440].includes(w))throw Error('Invalid resolution');width=w;height=w*16/9;canvas.width=w;canvas.height=height;renderer.setSize(w,height,false);render(time);}
play.onclick=toggle;document.querySelector('#restart').onclick=()=>seek(0);seekbar.max=n.duration;seekbar.oninput=e=>seek(+e.target.value);document.querySelector('#cc').onclick=e=>{cc=!cc;e.target.textContent=cc?'Captions on':'Captions off';render(time);};document.querySelector('#quality').onchange=e=>setResolution(+e.target.value);
const seen=new Set();for(const shot of story.shots){if(seen.has(shot.scene))continue;seen.add(shot.scene);const b=document.createElement('button');b.dataset.scene=shot.scene;b.innerHTML='<small>'+format(shot.start)+'</small>'+({fabric:'The fabric',loom:'The loom',inventor:'Jacquard',head:'The loom head',threads:'Every thread',cards:'Punch cards',reader:'How the pins read',weave:'New cards, new pattern',journey:'Something bigger',babbage:'Charles Babbage',engine:'Analytical Engine',ada:'Ada Lovelace',notes:'Algebraic patterns',portrait:'Woven in silk',digital:'To modern computing'}[shot.scene]||shot.scene);b.onclick=()=>seek(shot.start+.04);document.querySelector('#chapters').append(b);}
document.querySelector('#reader-beat').onclick=()=>seek((runs.find(r=>r.scene==='reader')||runs[0]).start+1.2);document.querySelector('#swap-beat').onclick=()=>seek((runs.find(r=>r.scene==='weave')||runs.at(-1)).start+2.5);
audio.onended=()=>{pause();render(n.duration);};audio.onerror=()=>{pause();document.querySelector('#error').textContent='Narration unavailable; playback stopped.';};gl.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;pause();play.disabled=true;status.textContent='Picture unavailable';});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('keydown',e=>{if(/INPUT|SELECT|BUTTON/.test(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();toggle();}if(e.code==='ArrowRight')seek(time+5);if(e.code==='ArrowLeft')seek(time-5);});
function tick(){if(playing){try{render(audio.currentTime);}catch(e){pause();ready=false;play.disabled=true;document.querySelector('#error').textContent='Picture unavailable: '+e.message;}}requestAnimationFrame(tick);}requestAnimationFrame(tick);
setResolution(Number(new URLSearchParams(location.search).get('width'))||540);render(Number(new URLSearchParams(location.search).get('t'))||0);const proof=document.createElement('canvas');proof.width=30;proof.height=54;const proofCtx=proof.getContext('2d');proofCtx.drawImage(gl,0,0,30,54);const pixels=proofCtx.getImageData(0,0,30,54).data;let sum=0,sq=0;for(let i=0;i<pixels.length;i+=4){const v=(pixels[i]+pixels[i+1]+pixels[i+2])/3;sum+=v;sq+=v*v;}const count=pixels.length/4;if(Math.sqrt(sq/count-(sum/count)**2)<3)window.__uniformProof=sum/count;ready=true;play.disabled=false;seekbar.disabled=false;status.textContent='R04 · live picture ready · 30 fps';document.querySelector('#summary').textContent=story.shots.length+' visual beats / '+runs.length+' scene runs · '+format(n.duration)+' · voice 24 · fast pace';
window.jacquardLoom={fps:FPS,samples:t=>samples(t,shotAt(story.shots,t)),render,seek,pause,play:toggle,setResolution,narration:n,story,world,runs,camera,renderer,canvas,audio,gkeys:()=>globalKeys()?globalKeys().keys:[],plan:()=>globalKeys()?globalKeys().transfers.map(tr=>({pair:tr.pair,t0:tr.t0,t1:tr.t1,T:+tr.T.toFixed(2),arrivalAt:+tr.arrivalAt.toFixed(2),flyby:!!tr.flyby,fullL:+(tr.fullL??0).toFixed(1),st:tr.st?.length??0,wps:(tr.wps||[]).map(w=>[+w.t.toFixed(2),w.eye.map(v=>+v.toFixed(1)),w.aim.map(v=>+v.toFixed(1))])})):[],get ready(){return ready;},get meta(){return meta;}};
