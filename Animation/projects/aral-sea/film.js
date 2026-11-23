import {T} from './engine/geometry.js';
import {buildShots,shotAt,cameraAt} from './direction/timeline.js';
import {buildHarbour} from './world/harbour.js';
import {buildIrrigation} from './world/irrigation.js';
import {buildVillage} from './world/village.js';
import {buildBasin} from './world/basin.js';
import {buildDam} from './world/dam.js';
import {buildOrbit,loadOrbitAssets} from './world/orbit.js';
import {overlay} from './ui/overlay.js';
const query=new URLSearchParams(location.search),W=Number(query.get('width')||1280),H=W*9/16;
if(!Number.isInteger(W)||W%32||W<320||W>2560)throw Error('16:9 native width must be a multiple of 32 in 320…2560');
const canvas=document.querySelector('#film'),ctx=canvas.getContext('2d',{alpha:false});canvas.width=W;canvas.height=H;
const renderer=new T.WebGLRenderer({antialias:query.get('aa')!=='off',preserveDrawingBuffer:true,powerPreference:'high-performance'});renderer.setSize(W,H,false);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,W/H,.08,650);scene.background=new T.Color(0xb2c8c7);scene.fog=new T.Fog(0xb2c8c7,60,165);
scene.add(new T.HemisphereLight(0xd7e5e6,0x6c654b,2.1));const sun=new T.DirectionalLight(0xffdda3,2.8);sun.position.set(-25,40,-15);scene.add(sun);const fill=new T.DirectionalLight(0x9bd7ed,.8);fill.position.set(20,8,20);scene.add(fill);
const audio=document.querySelector('#vo'),play=document.querySelector('#play'),seek=document.querySelector('#seek');
let n,shots,world,time=0,cc=true,sfx=true,playing=false,raf=null;
const clock=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function render(t){
 time=Math.min(n.duration,Math.max(0,Number(t)));const shot=shotAt(shots,time),state=cameraAt(shot,time);
 for(const [name,site] of Object.entries(world))site.root.visible=name===shot.scene;
 const detail=world[shot.scene].update(time,shot);
 const orbit=shot.scene==='orbit';scene.background.set(orbit?0x071622:shot.scene==='map'?0xc2b28f:0xb2c8c7);scene.fog.color.copy(scene.background);scene.fog.near=orbit?160:shot.scene==='map'?100:60;scene.fog.far=orbit?500:165;
 if(shot.scene==='village'&&detail.storm>.5){scene.background.set(0xc5b08d);scene.fog.color.copy(scene.background);scene.fog.near=22;scene.fog.far=93;}
 camera.position.fromArray(state.position);camera.lookAt(...state.target);camera.fov=state.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();scene.updateMatrixWorld(true);renderer.render(scene,camera);ctx.drawImage(renderer.domElement,0,0,W,H);
 // Tiny film-dip at motivated scene cuts instead of flying through structures.
 const age=time-shot.start,remaining=shot.end-time;const dip=shot.index>0&&age<.16?.18*(1-age/.16):remaining<.12&&shot.index<shots.length-1?.12*(1-remaining/.12):0;
 if(dip>0){ctx.fillStyle=`rgba(14,29,32,${dip})`;ctx.fillRect(0,0,W,H);}
 const ui=overlay(ctx,W,H,time,n,shot,detail,cc);
 window.frameInfo={t:time,shot:shot.id,scene:shot.scene,native:[W,H],camera:state.position,target:state.target,...ui,...detail,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
  actors:(world[shot.scene].actors||[]).filter(a=>a.root.visible).map(a=>a.telemetry)};
 seek.value=time;document.querySelector('#clock').textContent=`${clock(time)} / ${clock(n.duration+.5)}`;
 document.querySelector('#chapters').value=shot.index;
}
function inspect(){
 const issues=[];scene.updateMatrixWorld(true);
 const site=world[shotAt(shots,time).scene];
 site.root.traverse(o=>{
  if(!o.matrixWorld.elements.every(Number.isFinite))issues.push({error:'nonfinite matrix',object:o.name||o.id});
  if(!o.isMesh||o.isInstancedMesh||o.material.transparent||o.visible===false)return;
  for(let p=o.parent;p;p=p.parent)if(p.visible===false)return;
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  const point=o.worldToLocal(camera.position.clone());
  if(!o.geometry.boundingBox.containsPoint(point))return;
  const parts=o.userData.colliderParts;
  const inside=parts?parts.some(p=>p.box.containsPoint(point.clone().applyMatrix4(p.inverse))):o.geometry.type==='SphereGeometry'?point.length()<o.geometry.parameters.radius-.001:true;
  if(inside)issues.push({error:'camera inside opaque mesh bounds',object:o.name||o.id});
 });
 for(const a of site.actors||[]){if(!a.root.visible)continue;if(a.state.walking&&a.state.speed<.015)issues.push({error:'stationary walking',id:a.id});
  for(const arm of a.arms)if(!arm.hand.position.toArray().every(Number.isFinite))issues.push({error:'invalid limb',id:a.id});
 }
 return {issues};
}
function stop(){audio.pause();playing=false;play.textContent='Play';play.setAttribute('aria-label','Play film');if(raf!==null)cancelAnimationFrame(raf);raf=null;}
function tick(){if(!playing)return;render(audio.currentTime);raf=requestAnimationFrame(tick);}
async function toggle(){if(playing){stop();return;}if(time>=n.duration-.05)time=0;audio.currentTime=time;await audio.play();playing=true;play.textContent='Pause';play.setAttribute('aria-label','Pause film');raf=requestAnimationFrame(tick);}
async function boot(){
 const response=await fetch('narration.json');if(!response.ok)throw Error('Narration timeline missing');n=await response.json();shots=buildShots(n);
 await Promise.all([document.fonts.load('550 27px Film'),document.fonts.load('650 31px Film'),loadOrbitAssets()]);
 world={harbour:buildHarbour(scene,n),irrigation:buildIrrigation(scene,n),village:buildVillage(scene,n),map:buildBasin(scene,n),dam:buildDam(scene,n),orbit:buildOrbit(scene)};
 const chapters=document.querySelector('#chapters');chapters.replaceChildren();shots.forEach(s=>{const opt=document.createElement('option');opt.value=s.index;opt.textContent=`${clock(s.start)} · ${s.id.replaceAll('-',' ')}`;chapters.append(opt);});
 chapters.onchange=()=>{time=shots[Number(chapters.value)].start+.2;audio.currentTime=time;render(time);};
 seek.max=n.duration;seek.oninput=()=>{render(Number(seek.value));audio.currentTime=time;};
 play.disabled=false;play.onclick=()=>toggle().catch(e=>{stop();document.querySelector('#status').textContent=e.message;});
 document.querySelector('#cc').onclick=()=>{cc=!cc;document.querySelector('#cc').textContent=`CC ${cc?'on':'off'}`;document.querySelector('#cc').setAttribute('aria-pressed',String(cc));render(time);};
 document.querySelector('#sfx').onclick=async()=>{
  const wasPlaying=playing,at=time;stop();sfx=!sfx;audio.src=sfx?'delivery/narration-with-external-sfx.mp3':'delivery/aral-sea-directed-voice04-1.2x.mp3';
  await new Promise((resolve,reject)=>{audio.addEventListener('loadedmetadata',resolve,{once:true});audio.addEventListener('error',reject,{once:true});audio.load();});audio.currentTime=at;
  document.querySelector('#sfx').textContent=`SFX ${sfx?'on':'off'}`;document.querySelector('#sfx').setAttribute('aria-pressed',String(sfx));if(wasPlaying)await toggle();
 };
 document.querySelector('#fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.querySelector('#screen').requestFullscreen();
 document.addEventListener('keydown',e=>{if(['INPUT','SELECT','BUTTON'].includes(document.activeElement.tagName))return;if(e.code==='Space'){e.preventDefault();toggle().catch(console.error);}if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();render(time+(e.code==='ArrowLeft'?-5:5));audio.currentTime=time;}});
 audio.onended=()=>{stop();render(n.duration);};
 window.setT=render;window.inspectWorld=inspect;window.getShots=()=>shots;window.filmWorld=world;window.filmCamera=camera;window.filmScene=scene;window.filmRenderer=renderer;window.narration=n;
 render(0);window.renderSafe=true;document.querySelector('#loading').remove();
}
boot().catch(e=>{window.renderError=e.stack||String(e);document.querySelector('#loading').textContent='Preview failed: '+e.message;console.error(e);});
