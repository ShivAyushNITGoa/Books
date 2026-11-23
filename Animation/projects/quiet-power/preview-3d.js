import * as THREE from '/vendor/three.module.js';
import {buildWorld} from './world3d.js';
import {createStaging,updateStaging} from './staging3d.js';
import {compileCoverage,findCoverage,cameraPose} from './cinematography.js';
import {createEffects,drawVisualEffects} from './effects.js';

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
let active=-1,dragging=false,sfxOn=true;const effects=createEffects(shots);
const fxButton=document.querySelector('#effects');
fxButton.addEventListener('click',async()=>{sfxOn=!sfxOn;effects.setEnabled(sfxOn);fxButton.textContent=sfxOn?'SFX on':'SFX off';fxButton.setAttribute('aria-pressed',String(sfxOn));if(sfxOn&&!audio.paused){try{await effects.unlock()}catch(e){sfxOn=false;effects.setEnabled(false);fxButton.textContent='SFX off';fxButton.setAttribute('aria-pressed','false');status.textContent='Sound effects unavailable: '+e.message;status.classList.add('error')}}});
function caption(text,alpha){if(!text)return;ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle='#201d20e8';ctx.beginPath();ctx.roundRect(25,810,490,76,10);ctx.fill();ctx.font='700 25px NotoDeva, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f7ecda';ctx.fillText(text,270,849,448);ctx.restore()}
function paint(time){
 const t=Math.min(Math.max(0,time),manifest.duration-.00001),shot=findCoverage(shots,t),index=shots.indexOf(shot);
 const pose=cameraPose(shot,t);updateStaging(stage,shot,t,pose.angle);for(const [name,set] of Object.entries(scene.userData.sets))set.visible=name===shot.place;camera.position.set(...pose.position);camera.lookAt(...pose.target);camera.updateMatrixWorld();
 renderer.render(scene,camera);
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(renderer.domElement,0,0);
 ctx.setTransform(scale,0,0,scale,0,0);
 const vignette=ctx.createRadialGradient(270,470,230,270,470,650);vignette.addColorStop(0,'#100e1200');vignette.addColorStop(1,'#100d1770');ctx.fillStyle=vignette;ctx.fillRect(0,0,540,960);
 drawVisualEffects(ctx,shot,t);
 const alpha=Math.min(1,(t-shot.beatStart)/.3,(shot.beatEnd-t)/.3);caption(shot.overlay,Math.max(0,alpha));
 const cutTime=t-shot.start;if(cutTime<.12&&index>0){ctx.fillStyle=`rgba(255,232,199,${.12*(1-cutTime/.12)})`;ctx.fillRect(0,0,540,960)}
 if(index!==active){if(active>=0)entries[active].classList.remove('active');entries[index].classList.add('active');active=index;if(!status.classList.contains('error'))status.textContent=`${shot.title} · ${shot.note}`}
 seek.value=t;clock.textContent=`${format(t)} / ${format(manifest.duration)}`;
}
seek.addEventListener('input',()=>{dragging=true;paint(Number(seek.value))});seek.addEventListener('change',()=>{audio.currentTime=Number(seek.value);dragging=false});
button.addEventListener('click',async()=>{if(audio.paused){
 try{if(sfxOn)await effects.unlock()}catch(e){sfxOn=false;effects.setEnabled(false);fxButton.textContent='SFX off';fxButton.setAttribute('aria-pressed','false');status.textContent='Sound effects unavailable: '+e.message;status.classList.add('error')}
 try{effects.reset(audio.currentTime);await audio.play()}catch(e){status.textContent='Narration unavailable: '+e.message;status.classList.add('error')}
 }else audio.pause()});
audio.addEventListener('seeking',()=>effects.reset());audio.addEventListener('seeked',()=>effects.reset(audio.currentTime));
audio.addEventListener('play',()=>button.textContent='Pause');audio.addEventListener('pause',()=>{button.textContent='Play';effects.reset(audio.currentTime)});audio.addEventListener('error',()=>{status.textContent='Preview audio is missing or cannot be loaded.';status.classList.add('error')});audio.addEventListener('ended',()=>{button.textContent='Play';paint(manifest.duration-.001)});
let last=0;function tick(now){if(!audio.paused&&!dragging&&now-last>50){effects.advance(audio.currentTime);paint(audio.currentTime);last=now}requestAnimationFrame(tick)}
paint(0);requestAnimationFrame(tick);window.quietPreview={paint,shots,manifest,scene,camera,effects,stage};window.ready=true;
