import {T} from './engine/geometry.js';
import {buildShots,shotAt,cameraAt} from './direction/timeline.js';
import {buildWorld} from './world/index.js';
import {updateAllWater} from './world/common.js';
import {overlay} from './ui/overlay.js';
const query=new URLSearchParams(location.search),W=Number(query.get('width')||1280),H=W*9/16;
if(!Number.isInteger(W)||W%32||W<320||W>2560)throw Error('16:9 native width must be a multiple of 32 in 320…2560');
const canvas=document.querySelector('#film'),ctx=canvas.getContext('2d',{alpha:false});canvas.width=W;canvas.height=H;
const renderer=new T.WebGLRenderer({antialias:query.get('aa')!=='off',preserveDrawingBuffer:true,powerPreference:'high-performance'});renderer.setSize(W,H,false);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,W/H,.08,650);
scene.background=new T.Color(0x9aa8b0);scene.fog=new T.Fog(0x9aa8b0,60,165);
scene.add(new T.HemisphereLight(0xcfe0e8,0x4a5240,2.1));
const sun=new T.DirectionalLight(0xffe8c8,2.8);sun.position.set(-25,40,-15);scene.add(sun);
const fill=new T.DirectionalLight(0x9bd7ed,.8);fill.position.set(20,8,20);scene.add(fill);
const audio=document.querySelector('#vo'),play=document.querySelector('#play'),seek=document.querySelector('#seek');
let n,shots,world,time=0,cc=true,sfx=true,playing=false,raf=null;
const clock=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function render(t){
 time=Math.min(n.duration,Math.max(0,Number(t)));
 const shot=shotAt(shots,time),state=cameraAt(shot,time);
 for(const [name,site] of Object.entries(world))site.root.visible=name===shot.scene;
 const detail=world[shot.scene].update(time,shot);
 const underwater=shot.scene==='kelp-forest',mapFamily=shot.scene==='americas-spread';
 const sceneBg=shot.scene==='tundra-dusk'?0x2a2440:shot.scene==='snowstorm'?0xb8c4cc:shot.scene==='glacial-valley'?0x6a8aa0:shot.scene==='coastal-cliffs'?0x4a6a7a:shot.scene==='prehistoric-forest'?0x1a2a22:shot.scene==='river-crossing'?0x4a6a5a:shot.scene==='tundra-night'?0x0a0a1a:shot.scene==='volcanic-steppe'?0x1a1a22:shot.scene==='coastal-fjord'?0x2a3a4a:shot.scene==='tundra-fog'?0xb8c0c8:shot.scene==='glacial-cave'?0x1a2a3a:0x9aa8b0;
 scene.background.set(underwater?0x0a2a35:mapFamily?0x2d5a6a:sceneBg);scene.fog.color.copy(scene.background);
 scene.fog.near=underwater?120:mapFamily?300:shot.scene==='glacial-cave'?40:60;scene.fog.far=underwater?400:mapFamily?600:shot.scene==='glacial-cave'?120:165;
 camera.position.fromArray(state.position);camera.lookAt(...state.target);camera.fov=state.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();scene.updateMatrixWorld(true);updateAllWater(time,camera);renderer.render(scene,camera);ctx.drawImage(renderer.domElement,0,0,W,H);
 const ui=overlay(ctx,W,H,time,n,shot,detail,cc,camera);
 window.frameInfo={t:time,shot:shot.id,beatId:shot.beatId,comparison:shot.comparison,shotDuration:shot.end-shot.start,scene:shot.scene,native:[W,H],camera:state.position,target:state.target,...ui,...detail,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,actors:(world[shot.scene].actors||[]).filter(a=>a.root.visible).map(a=>a.telemetry)};
 seek.value=time;document.querySelector('#clock').textContent=`${clock(time)} / ${clock(n.duration+.5)}`;
 document.querySelector('#chapters').value=shot.index;
}
function stop(){audio.pause();playing=false;play.textContent='Play';play.setAttribute('aria-label','Play film');if(raf!==null)cancelAnimationFrame(raf);raf=null;}
function tick(){if(!playing)return;render(audio.currentTime);raf=requestAnimationFrame(tick);}
async function toggle(){if(playing){stop();return;}if(time>=n.duration-.05)time=0;audio.currentTime=time;await audio.play();playing=true;play.textContent='Pause';play.setAttribute('aria-label','Pause film');raf=requestAnimationFrame(tick);}
async function boot(){
 const [response,wordResponse]=await Promise.all([fetch('narration.json'),fetch('delivery/captions-word-timed.json')]);
 if(!response.ok||!wordResponse.ok)throw Error('Narration or word-caption timeline missing');
 n=await response.json();n.wordCaptions=await wordResponse.json();
 if(n.wordCaptions.narrationSha256!==n.voiceoverSha256)throw Error('Word captions do not match the narration master');
 shots=buildShots(n);
 await Promise.all([document.fonts.load('550 27px Film'),document.fonts.load('650 31px Film')]);
 world=buildWorld(scene,n);
 const chapters=document.querySelector('#chapters');chapters.replaceChildren();
 shots.forEach(s=>{const opt=document.createElement('option');opt.value=s.index;opt.textContent=`${clock(s.start)} · ${s.id.replaceAll('-',' ')}`;chapters.append(opt);});
 chapters.onchange=()=>{time=shots[Number(chapters.value)].start+.2;audio.currentTime=time;render(time);};
 seek.max=n.duration;seek.oninput=()=>{render(Number(seek.value));audio.currentTime=time;};
 play.disabled=false;play.onclick=()=>toggle().catch(e=>{stop();document.querySelector('#status').textContent=e.message;});
 document.querySelector('#cc').onclick=()=>{cc=!cc;document.querySelector('#cc').textContent=`CC ${cc?'on':'off'}`;document.querySelector('#cc').setAttribute('aria-pressed',String(cc));render(time);};
 document.querySelector('#sfx').onclick=async()=>{
  const wasPlaying=playing,at=time;stop();sfx=!sfx;
  audio.src=sfx?'delivery/narration-with-external-sfx.mp3':'delivery/narration-voice.mp3';
  await new Promise((resolve,reject)=>{audio.addEventListener('loadedmetadata',resolve,{once:true});audio.addEventListener('error',reject,{once:true});audio.load();});
  audio.currentTime=at;
  document.querySelector('#sfx').textContent=`SFX ${sfx?'on':'off'}`;document.querySelector('#sfx').setAttribute('aria-pressed',String(sfx));if(wasPlaying)await toggle();
 };
 document.querySelector('#fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.querySelector('#screen').requestFullscreen();
 document.addEventListener('keydown',e=>{
  if(['INPUT','SELECT','BUTTON'].includes(document.activeElement.tagName))return;
  if(e.code==='Space'){e.preventDefault();toggle().catch(console.error);}
  if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();render(time+(e.code==='ArrowLeft'?-5:5));audio.currentTime=time;}
 });
 audio.onended=()=>{stop();render(n.duration);};
 window.setT=render;window.getShots=()=>shots;window.filmWorld=world;window.filmCamera=camera;window.filmScene=scene;window.filmRenderer=renderer;window.narration=n;
 render(0);window.renderSafe=true;document.querySelector('#loading').remove();
}
boot().catch(e=>{window.renderError=e.stack||String(e);document.querySelector('#loading').textContent='Preview failed: '+e.message;console.error(e);});
