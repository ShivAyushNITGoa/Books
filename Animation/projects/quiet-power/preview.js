import {createDepthCamera} from './depth-camera.js';
import {drawSet} from './sets.js';
import {drawPerformance} from './performance.js';
import {compileShots,findShot,cameraAt} from './storyboard.js';

await document.fonts.load('700 28px NotoDeva');
const response=await fetch('./audio-timing.json');
if(!response.ok)throw Error('Narration timing manifest unavailable');
const manifest=await response.json();
const shots=compileShots(manifest),canvas=document.querySelector('#stage');
const ctx=canvas.getContext('2d',{alpha:false});
const bg=document.createElement('canvas'),fg=document.createElement('canvas');
for(const layer of [bg,fg]){layer.width=canvas.width;layer.height=canvas.height}
const b=bg.getContext('2d'),f=fg.getContext('2d'),camera=createDepthCamera(canvas.width,canvas.height);
const scale=canvas.width/540;
const audio=document.querySelector('#audio'),seek=document.querySelector('#seek'),button=document.querySelector('#play');
const clock=document.querySelector('#clock'),list=document.querySelector('#shots'),status=document.querySelector('#status');
seek.max=manifest.duration;
const format=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const entries=shots.map((shot,index)=>{
 const element=document.createElement('button');element.className='shot';element.type='button';
 const at=document.createElement('time');at.textContent=format(shot.start);
 const details=document.createElement('span');details.textContent=`${String(index+1).padStart(2,'0')} · ${shot.title}`;
 const small=document.createElement('small');small.textContent=shot.place+' · '+shot.note;
 details.append(small);element.append(at,details);list.append(element);
 element.addEventListener('click',()=>{audio.currentTime=shot.start;seek.value=shot.start;paint(shot.start)});
 return element;
});
document.querySelector('#shotHeading').textContent=`${shots.length} planned shots`;
let active=-1,dragging=false;
function setup(layer){layer.setTransform(1,0,0,1,0,0);layer.clearRect(0,0,canvas.width,canvas.height);layer.setTransform(scale,0,0,scale,0,0)}
function caption(text,alpha){
 if(!text)return;ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle='#201d20e8';ctx.beginPath();ctx.roundRect(25,810,490,76,10);ctx.fill();
 ctx.font='700 25px NotoDeva, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f7ecda';ctx.fillText(text,270,849,448);ctx.restore();
}
function paint(time){
 const t=Math.min(Math.max(0,time),manifest.duration-.00001),shot=findShot(shots,t),index=shots.indexOf(shot);
 setup(b);drawSet(b,shot.place);setup(f);drawPerformance(f,shot,t);
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(camera.render(bg,fg,cameraAt(shot,t)),0,0);
 ctx.setTransform(scale,0,0,scale,0,0);
 const vignette=ctx.createRadialGradient(270,470,230,270,470,630);vignette.addColorStop(0,'#100e1200');vignette.addColorStop(1,'#100d1790');ctx.fillStyle=vignette;ctx.fillRect(0,0,540,960);
 const alpha=Math.min(1,(t-shot.start)/.3,(shot.endTime-t)/.3);caption(shot.overlay,Math.max(0,alpha));
 if(index!==active){if(active>=0)entries[active].classList.remove('active');entries[index].classList.add('active');active=index;status.textContent=`${shot.title} · ${shot.note}`;}
 seek.value=t;clock.textContent=`${format(t)} / ${format(manifest.duration)}`;
}
seek.addEventListener('input',()=>{dragging=true;paint(Number(seek.value))});
seek.addEventListener('change',()=>{audio.currentTime=Number(seek.value);dragging=false});
button.addEventListener('click',async()=>{
 if(audio.paused){try{await audio.play()}catch(e){status.textContent='Narration audio could not be played: '+e.message;status.classList.add('error')}}
 else audio.pause();
});
audio.addEventListener('play',()=>button.textContent='Pause');
audio.addEventListener('pause',()=>button.textContent='Play');
audio.addEventListener('error',()=>{status.textContent='Narration file is missing or could not be loaded.';status.classList.add('error')});
audio.addEventListener('ended',()=>{button.textContent='Play';paint(manifest.duration-.001)});
let last=0;
function tick(now){if(!audio.paused&&!dragging&&now-last>45){paint(audio.currentTime);last=now}requestAnimationFrame(tick)}
paint(0);requestAnimationFrame(tick);
window.quietPreview={paint,shots,manifest};window.ready=true;
