import * as THREE from '/vendor/three.module.js';
import {buildWorld} from './world3d.js';
import {createStaging,updateStaging} from './staging3d.js';
import {compileCoverage,findCoverage,cameraPose} from './cinematography.js';
import {createEffects,drawVisualEffects,drawInsertEffects} from './effects.js';

await document.fonts.load('700 28px NotoDeva');
const response=await fetch('./audio-timing.json');if(!response.ok)throw Error('Narration timing unavailable');
const manifest=await response.json(),shots=compileCoverage(manifest);
const canvas=document.querySelector('#stage'),ctx=canvas.getContext('2d',{alpha:false}),scale=canvas.width/540;
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});
renderer.setPixelRatio(1);renderer.setSize(canvas.width,canvas.height,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
const scene=new THREE.Scene();buildWorld(scene);scene.fog=new THREE.Fog(0xb1a59a,32,90);
const stage=createStaging(scene),camera=new THREE.PerspectiveCamera(34,canvas.width/canvas.height,.1,200);
const audio=document.querySelector('#audio'),seek=document.querySelector('#seek'),button=document.querySelector('#play');
const clock=document.querySelector('#clock'),list=document.querySelector('#shots'),status=document.querySelector('#status');seek.max=manifest.duration;
// Fetch the complete file rather than relying on browser media range requests
// through the preview proxy. The release is a fallback if local media is absent.
const releaseAudio='https://github.com/ShivAyushNITGoa/Books/releases/download/quiet-power-hi-vo/narration-1.15x.mp3';
const audioHelp=document.querySelector('#audioHelp');let audioUrl=null,audioLoad=null,audioGeneration=0;
function setAudioBlob(blob){
 if(!blob.size)throw Error('empty audio file');
 const previous=audioUrl;audioUrl=URL.createObjectURL(blob);audio.src=audioUrl;audio.load();if(previous)URL.revokeObjectURL(previous);
 audioHelp.hidden=true;status.classList.remove('error');status.textContent='Narration ready. Press play.';
}
async function loadNarration(){
 if(audioLoad)return audioLoad;
 status.textContent='Loading narration…';audioHelp.hidden=true;const generation=++audioGeneration;
 audioLoad=(async()=>{
  for(const url of ['./media/narration-1.15x.mp3',releaseAudio])try{
   const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);
   const blob=await r.blob();if(blob.size<100000)throw Error('audio file incomplete');if(generation!==audioGeneration)return !!audio.src;setAudioBlob(blob);return true;
  }catch(e){console.warn('Narration source unavailable',url,e.message)}
  if(generation!==audioGeneration)return !!audio.src;
  audioHelp.hidden=false;status.textContent='Narration could not be loaded. Retry or choose the MP3 below.';status.classList.add('error');return false;
 })();
 try{return await audioLoad}finally{audioLoad=null}
}
document.querySelector('#retryAudio').addEventListener('click',()=>loadNarration());
document.querySelector('#audioFile').addEventListener('change',e=>{const file=e.target.files[0];if(file){audioGeneration++;setAudioBlob(file)}});
loadNarration();

const format=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const entries=shots.map((shot,index)=>{
 const element=document.createElement('button');element.className='shot';element.type='button';
 const at=document.createElement('time');at.textContent=format(shot.start);
 const details=document.createElement('span');details.textContent=`${String(index+1).padStart(2,'0')} · ${shot.title}`;
 const small=document.createElement('small');small.textContent=shot.place+' · '+shot.note;
 details.append(small);element.append(at,details);list.append(element);
 element.addEventListener('click',()=>{audio.currentTime=shot.start;seek.value=shot.start;paint(shot.start)});return element;
});
document.querySelector('#shotHeading').textContent=`${shots.length} camera setups`;
let active=-1,dragging=false,sfxOn=true,vfxOn=true,shownTime=0;const effects=createEffects(shots);
const controls={yaw:0,distance:1,height:0};
const yaw=document.querySelector('#cameraYaw'),distance=document.querySelector('#cameraDistance'),height=document.querySelector('#cameraHeight');
function refreshCamera(){controls.yaw=Number(yaw.value);controls.distance=Number(distance.value)/100;controls.height=Number(height.value)/100;paint(shownTime)}
for(const input of [yaw,distance,height])input.addEventListener('input',refreshCamera);
document.querySelector('#resetCamera').addEventListener('click',()=>{yaw.value=0;distance.value=100;height.value=0;refreshCamera()});
document.querySelector('#sfxVolume').addEventListener('input',e=>effects.setLevel(Number(e.target.value)/100));
document.querySelector('#vfx').addEventListener('click',e=>{vfxOn=!vfxOn;e.currentTarget.textContent=vfxOn?'VFX on':'VFX off';e.currentTarget.setAttribute('aria-pressed',String(vfxOn));paint(shownTime)});
function jumpShot(delta){const n=Math.max(0,Math.min(shots.length-1,active+delta));audio.currentTime=shots[n].start;seek.value=shots[n].start;paint(shots[n].start)}
document.querySelector('#previous').addEventListener('click',()=>jumpShot(-1));document.querySelector('#next').addEventListener('click',()=>jumpShot(1));
const fxButton=document.querySelector('#effects');
async function unlockEffects(){const missing=await effects.unlock();if(missing.length){status.textContent=`Some sound effects unavailable (${missing.length}); narration and remaining effects still work.`;status.classList.add('error')}}
fxButton.addEventListener('click',async()=>{sfxOn=!sfxOn;effects.setEnabled(sfxOn);fxButton.textContent=sfxOn?'SFX on':'SFX off';fxButton.setAttribute('aria-pressed',String(sfxOn));if(sfxOn&&!audio.paused){try{await unlockEffects()}catch(e){sfxOn=false;effects.setEnabled(false);fxButton.textContent='SFX off';fxButton.setAttribute('aria-pressed','false');status.textContent='Sound effects unavailable: '+e.message;status.classList.add('error')}}});
function caption(text,alpha){if(!text)return;ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle='#201d20e8';ctx.beginPath();ctx.roundRect(25,810,490,76,10);ctx.fill();ctx.font='700 25px NotoDeva, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f7ecda';ctx.fillText(text,270,849,448);ctx.restore()}
function paint(time){
 const t=Math.min(Math.max(0,time),manifest.duration-.00001),shot=findCoverage(shots,t),index=shots.indexOf(shot);
 shownTime=t;const pose=cameraPose(shot,t,controls);updateStaging(stage,shot,t,pose.angle);if(!vfxOn){const visualStage=stage[shot.place];for(const bubble of visualStage.bubbles)bubble.visible=false;visualStage.plan.visible=false;visualStage.spark.visible=false}for(const [name,set] of Object.entries(scene.userData.sets))set.visible=name===shot.place;camera.position.set(...pose.position);camera.lookAt(...pose.target);camera.updateMatrixWorld();
 renderer.render(scene,camera);
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(renderer.domElement,0,0);
 ctx.setTransform(scale,0,0,scale,0,0);
 const vignette=ctx.createRadialGradient(270,470,230,270,470,650);vignette.addColorStop(0,'#100e1200');vignette.addColorStop(1,'#100d1770');ctx.fillStyle=vignette;ctx.fillRect(0,0,540,960);
 if(vfxOn){
  // Project the actual animated head/device position; do not paint accents for
  // hidden performers or points outside the visible camera frustum.
  scene.updateMatrixWorld(true);const anchors={};
  for(const who of ['A','B','C']){const figure=stage[shot.place][who];if(!figure.visible)continue;
   const node=(figure.userData.nodes.device.visible&&['reply','pause','boundary'].includes(shot.action))?figure.userData.nodes.device:figure.userData.nodes.head;
   const world=new THREE.Vector3();node.getWorldPosition(world);const v=world.clone().project(camera);
   const radius=node===figure.userData.nodes.head?Math.abs(world.clone().add(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0).multiplyScalar(.58)).project(camera).x-v.x)*270:18;
   if(v.z>-1&&v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1)anchors[who]={x:(v.x+1)*270,y:(1-v.y)*480,radius};
  }
  drawVisualEffects(ctx,shot,t,anchors);
  if(shot.insert==='papers'&&stage[shot.place].notes){const v=stage[shot.place].notes.getWorldPosition(new THREE.Vector3()).project(camera);if(v.z>-1&&v.z<1)drawInsertEffects(ctx,shot,t,{x:(v.x+1)*270,y:(1-v.y)*480})}
 }
 const alpha=Math.min(1,(t-shot.beatStart)/.3,(shot.beatEnd-t)/.3);caption(shot.overlay,Math.max(0,alpha));
 const cutTime=t-shot.start;if(vfxOn&&cutTime<.12&&index>0&&shots[index-1].place!==shot.place){ctx.fillStyle=`rgba(255,232,199,${.12*(1-cutTime/.12)})`;ctx.fillRect(0,0,540,960)}
 if(index!==active){if(active>=0)entries[active].classList.remove('active');entries[index].classList.add('active');active=index;if(!status.classList.contains('error'))status.textContent=`${shot.title} · ${shot.note}`}
 seek.value=t;clock.textContent=`${format(t)} / ${format(manifest.duration)}`;
}
seek.addEventListener('input',()=>{dragging=true;paint(Number(seek.value))});seek.addEventListener('change',()=>{audio.currentTime=Number(seek.value);dragging=false});
button.addEventListener('click',async()=>{if(audio.paused){
 try{if(sfxOn)await unlockEffects()}catch(e){sfxOn=false;effects.setEnabled(false);fxButton.textContent='SFX off';fxButton.setAttribute('aria-pressed','false');status.textContent='Sound effects unavailable: '+e.message;status.classList.add('error')}
 try{if(!audio.src&&!await loadNarration())return;effects.reset(audio.currentTime);await audio.play()}catch(e){status.textContent='Narration could not play: '+e.message;status.classList.add('error');audioHelp.hidden=false}
 }else audio.pause()});
audio.addEventListener('seeking',()=>effects.reset());audio.addEventListener('seeked',()=>effects.reset(audio.currentTime));
audio.addEventListener('play',()=>button.textContent='Pause');audio.addEventListener('pause',()=>{button.textContent='Play';effects.reset(audio.currentTime)});audio.addEventListener('error',()=>{status.textContent='This browser could not decode the narration. Retry or select the MP3 below.';status.classList.add('error');audioHelp.hidden=false});audio.addEventListener('ended',()=>{button.textContent='Play';paint(manifest.duration-.001)});
let last=0;function tick(now){if(!audio.paused&&!dragging&&now-last>50){effects.advance(audio.currentTime);paint(audio.currentTime);last=now}requestAnimationFrame(tick)}
paint(0);requestAnimationFrame(tick);window.quietPreview={paint,shots,manifest,scene,camera,renderer,effects,stage};window.ready=true;
