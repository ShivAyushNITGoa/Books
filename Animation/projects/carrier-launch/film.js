import{T,mat,mesh,box,rod,batch,arrow}from'./world/geometry.js';
import{carrier,DECK,deckHeight,deckSlope}from'./world/carrier.js';
import{fighter}from'./world/fighter.js';
import{oceanWorld}from'./world/ocean.js';
import{person,cockpit}from'./world/people.js';
import{airflow,analogy}from'./world/explainers.js';
import{directionAt,shots,smooth,clamp}from'./direction.js';
import{picture}from'./ui/picture.js';
import{finishScene}from'./world/finish.js';
import{cycleState,cycleStages,cycleDuration}from'./world/catapult-cycle.js';
import{landRunway,launchSystem,wingSection,deckDetail}from'./world/inserts.js';
const narration=await(await fetch('./narration.json')).json();await document.fonts.load('700 27px Film');
const canvas=document.querySelector('#film'),ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true}),glCanvas=document.createElement('canvas');
const renderer=new T.WebGLRenderer({canvas:glCanvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true});renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const world=oceanWorld(),vessel=new T.Group();world.scene.add(vessel);const flat=carrier(vessel),ramp=carrier(vessel,{ski:true}),jet=fighter(vessel);ramp.root.visible=false;
const crew=person(vessel);crew.root.position.set(-70,14,17);crew.root.scale.setScalar(1.45);crew.root.rotation.y=-Math.PI/2;
const parked=[];for(const[x,z]of[[-106,-18],[-84,-20],[10,-21],[36,-21]]){const f=fighter(vessel,{parked:true});f.root.position.set(x,14,z);f.root.rotation.y=-.18;f.update(0);parked.push(f);}
const contact=new T.Mesh(new T.CircleGeometry(1,40),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{opacity:{value:.23}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float opacity;void main(){float a=1.-smoothstep(.05,.5,length(v-.5));gl_FragColor=vec4(.02,.08,.12,a*opacity);}'}));contact.rotation.x=-Math.PI/2;contact.scale.set(8.5,6.5,1);vessel.add(contact);
const wind=new T.Group();world.scene.add(wind);for(const z of[-80,-44,50,84])arrow(wind,0xade5e7,[190,20,z],[-170,20,z],.50);wind.visible=false;
const wingWorld=oceanWorld(),wingJet=fighter(wingWorld.scene);wingJet.root.position.y=22;const flow=airflow(wingWorld.scene);flow.root.position.y=22;
const pilot=cockpit(),sling=analogy(),land=landRunway(),system=launchSystem(),section=wingSection();deckDetail(vessel);
for(const scene of[world.scene,wingWorld.scene,pilot.scene,sling.scene,land.scene,system.scene,section.scene])finishScene(scene);
const profileGuide=new T.Group();vessel.add(profileGuide);arrow(profileGuide,0x5ee9ed,[91,14.15,29],[135,14.15,29],.11);profileGuide.traverse(o=>{if(o.material){o.material.depthTest=false;o.renderOrder=8;}});
const streaks=new T.Group();vessel.add(streaks);const streakMat=new T.MeshBasicMaterial({color:0xb3dae0,transparent:true,opacity:.38,depthWrite:false});for(let i=0;i<14;i++)rod(streaks,streakMat,[-(i%4)*4,0,-18+i*2.8],[-(i%4)*4-4,0,-18+i*2.8],.025);
const windMarkers=[];for(const z of[-80,-44,50,84])for(let i=0;i<3;i++){const tip=mesh(wind,new T.ConeGeometry(1.3,4,8),new T.MeshBasicMaterial({color:0xd6ffff}));tip.rotation.z=Math.PI/2;windMarkers.push({tip,z,phase:i*120});}
const camera=new T.PerspectiveCamera(43,9/16,.12,5000),paint=picture(ctx,narration),audio=document.querySelector('#vo');audio.src=narration.audio;audio.playbackRate=1;
let width=540,height=960,time=0,playing=false,captions=true,ready=false,lastMeta={};
// Both launches use a fixed deck run, then a separate airborne path. No ramp catapult.
export function launchPose(t,kind='cat',final=false){
 if(kind==='ski'){
  const u=clamp((t-57.49)/4.02),x=20+115*u*u;let y=deckHeight(x,true),pitch=Math.atan(deckSlope(x,true)),airborne=0;
  if(t>61.51){const s=t-61.51;return{x:135+s*48,y:18.6+s*11.0+s*s*.45,pitch:.205+smooth(61.51,63.8,t)*.025,airborne:smooth(61.6,64,t),power:1,attached:false};}
  return{x,y,pitch,airborne,power:t>=57.3?1:0,attached:false};
 }
 const start=final?81.32:37.89,leave=start+3.12;
 if(t<start)return{x:-65,y:14,pitch:0,airborne:0,power:smooth(32.7,34.0,t),attached:true};
 if(t<=leave){const u=(t-start)/(leave-start);const x=-65+194*u*u;return{x,y:14,pitch:0,airborne:0,power:1,attached:x+5.15<=126};}
 const s=t-leave;return{x:129+s*67,y:14+s*8+s*s*.7,pitch:.13+smooth(leave,leave+2,t)*.05,airborne:smooth(leave+.3,leave+2,t),power:1,attached:false};
}
export function setResolution(w){if(!Number.isInteger(w)||w<180||w>1440||w%9)throw Error('Width must be a multiple of9 up to1440');width=w;height=w*16/9;canvas.width=width;canvas.height=height;renderer.setSize(width,height,false);render(time);}
export function render(t,{draw=true}={}){
 time=Math.max(0,Math.min(narration.duration,Number(t)||0));const d=directionAt(time);camera.fov=d.fov;camera.up.set(0,1,0);let scene,pose={},eye=[...d.eye],aim=[...d.aim];
 if(d.scene==='land'){land.update(time);scene=land.scene;eye=eye.map((v,i)=>v+land.jet.root.position.getComponent(i));aim=aim.map((v,i)=>v+land.jet.root.position.getComponent(i));pose={longRunway:true};}
 else if(d.scene==='system'){const state=system.update(time,d.systemPhase||'overview');scene=system.scene;pose={sectioned:true,shuttleX:state.x,latchRotation:system.latch.rotation.z,...state};if(d.follow==='system'){eye[0]+=state.x;aim[0]+=state.x;}}
 else if(d.scene==='section'){section.update(time);scene=section.scene;pose={airflowDirection:'nose-to-tail',liftUp:true,wingCrossSection:true};}
 else if(d.scene==='pilot'){pilot.update(time);scene=pilot.scene;}
 else if(d.scene==='analogy'){sling.update(time);scene=sling.scene;}
 else if(d.scene==='wing'){wingWorld.update(time);wingJet.update(time,{power:0,airborne:1});flow.update(time);scene=wingWorld.scene;eye[1]+=22;aim[1]+=22;pose={airflowDirection:'nose-to-tail',liftUp:true};}
 else{
  const ski=d.scene==='ski',final=time>=81.15;pose=launchPose(time,ski?'ski':'cat',final);
  if(ski&&time<57.45)pose={x:20,y:14,pitch:0,airborne:0,power:0,attached:false};
  // Summary engine insert returns to the launch position; this is an explicit cut.
  if(time>=64.478&&time<81.15)pose={x:ski?20:-65,y:14,pitch:0,airborne:0,power:d.cue==='engines'?1:0,attached:!ski};
  if(time<32.6)pose.power=0;
  const heading=d.cue==='heading'?-.45*(1-smooth(66.3,69.2,time)):0;vessel.rotation.y=heading;world.update(time,heading);flat.root.visible=!ski;ramp.root.visible=ski;
  const ship=ski?ramp:flat;ship.update(time,{power:pose.power,shuttleX:pose.attached?pose.x+5.15:126});
  jet.root.position.set(pose.x,pose.y,6);jet.root.rotation.set(0,0,pose.pitch);jet.update(time,{power:pose.power,airborne:pose.airborne,barAttached:pose.attached});
  // Bar goes from raised to deck engagement before the launch command.
  jet.bar.rotation.z=(time>=64.478?0:.90*(1-smooth(34.5,35.8,time)));
  profileGuide.visible=ski&&d.cue==='profile';streaks.visible=['launch','finalLaunch'].includes(d.cue);streaks.position.set(pose.x-9-((time*32)%9),14.18,6);
  contact.visible=pose.airborne<.05;contact.position.set(pose.x,deckHeight(pose.x,ski)+.065,6);contact.rotation.set(-Math.PI/2,0,0);contact.material.uniforms.opacity.value=.22*(1-pose.airborne);
  crew.update(time,{salute:d.cue==='crew'?smooth(d.start,d.start+.55,time):0});wind.visible=d.cue==='heading';for(const{tip,z,phase}of windMarkers)tip.position.set(190-(time*65+phase)%360,20,z);
  if(['cat','ski','skiRun','final'].includes(d.follow)){
   const target=jet.root.position.clone();eye=eye.map((v,i)=>v+target.getComponent(i));aim=aim.map((v,i)=>v+target.getComponent(i));
  }else if(d.follow==='departure'){const u=smooth(41,44,time);aim=[pose.x-2,pose.y+1,6];eye=[pose.x+45,pose.y+17,55+u*13];}
  scene=world.scene;pose={...pose,heading,deck:deckHeight(pose.x,ski),catapultVisible:!ski,rampVisible:ski,shuttleX:ship.shuttle.position.x};
 }
 camera.position.fromArray(eye);camera.lookAt(...aim);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);if(draw){renderer.render(scene,camera);ctx.drawImage(glCanvas,0,0,width,height);const anchors={};if(d.scene==='system')for(const[k,v]of Object.entries(system.anchors)){const p=v.clone().project(camera);anchors[k]=[(p.x+1)*270,(1-p.y)*480,p.z];}paint(time,d,{width,height,captions,pose,anchors});}
 document.querySelector('#seek').value=time;document.querySelector('#clock').textContent=format(time)+' / '+format(narration.duration);document.querySelector('#shot').textContent=d.id.replaceAll('-',' ');
 lastMeta={time,shot:d.id,scene:d.scene,eye,aim,pose,width,height,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles};return lastMeta;
}
// Silent companion explorer: independent of, and never stretched into, the narration.
export function inspectCatapult(seconds,view='section'){
 pause();const state=cycleState(view==='exploded'?5.8:seconds);const options={...state,explode:view==='exploded'?1:0,showField:view==='field'||state.phase==='launch',fieldCloseup:view==='field'};const result=system.update(seconds,state.phase,options);let eye,aim;
 if(view==='exploded'){eye=[7,13,44];aim=[-5,.5,0];}
 else if(view==='field'){eye=[state.x+2,2.6,10];aim=[state.x,1.45,.3];}
 else if(state.phase==='energy'){eye=[-2,6,38];aim=[-9,.3,6.3];}
 else if(view==='deck'){eye=[state.x+10,14,32];aim=[state.x,4,0];}
 else{eye=[state.x+7,5.2,31];aim=[state.x,2.4,0];}
 camera.fov=44;camera.position.fromArray(eye);camera.up.set(0,1,0);camera.lookAt(...aim);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);renderer.render(system.scene,camera);ctx.drawImage(glCanvas,0,0,width,height);
 const anchors={};for(const[k,v]of Object.entries(system.anchors)){const p=v.clone().project(camera);anchors[k]=[(p.x+1)*270,(1-p.y)*480,p.z];}
 const cue=view==='exploded'?'emExploded':view==='field'?'emField':state.phase==='energy'?'emEnergy':state.phase==='couple'?'emCouple':state.phase==='tension'?'emHoldback':state.phase==='brake'?'emBrake':state.phase==='release'?'emRelease':state.phase==='reset'?'emReset':'emLaunch';
 paint(-1,{scene:'system',cue},{width,height,captions:true,pose:result,anchors,captionOverride:view==='exploded'?'Exploded assembly':state.label});return{...state,view,...result};
}
const format=t=>Math.floor(t/60)+':'+Math.floor(t%60).toString().padStart(2,'0');
function pause(){playing=false;audio.pause();document.querySelector('#play').textContent='Play with sound';}
function seek(t){pause();audio.currentTime=Math.max(0,Math.min(narration.duration,t));render(audio.currentTime);}
async function play(){if(!ready)return;if(playing){pause();return;}if(time>=narration.duration-.1)seek(0);audio.currentTime=time;audio.playbackRate=1;try{await audio.play();playing=true;document.querySelector('#play').textContent='Pause';}catch(e){document.querySelector('#error').textContent=e.message;}}
document.querySelector('#play').onclick=play;document.querySelector('#restart').onclick=()=>seek(0);document.querySelector('#seek').max=narration.duration;document.querySelector('#seek').oninput=e=>seek(+e.target.value);document.querySelector('#quality').onchange=e=>setResolution(+e.target.value);document.querySelector('#cc').onclick=e=>{captions=!captions;e.target.textContent=captions?'Captions on':'Captions off';render(time);};document.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>seek(+b.dataset.time));
audio.onended=()=>{pause();render(narration.duration);};audio.onerror=()=>{pause();document.querySelector('#error').textContent='Narration unavailable. Reload to retry.';};document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});glCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();ready=false;document.querySelector('#error').textContent='Graphics interrupted; reload to restore picture.';});window.addEventListener('keydown',e=>{if(/INPUT|SELECT|BUTTON/.test(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();play();}if(e.code==='ArrowRight')seek(time+5);if(e.code==='ArrowLeft')seek(time-5);});
let previous=-1;function tick(){if(playing&&Math.abs(audio.currentTime-previous)>1/30){previous=audio.currentTime;try{render(previous);}catch(e){pause();ready=false;document.querySelector('#error').textContent='Picture failed: '+e.message;}}requestAnimationFrame(tick);}requestAnimationFrame(tick);
window.carrierFilm={revision:5,render,inspectCatapult,cycleStages,cycleDuration,seek,play,pause,setResolution,launchPose,directionAt,shots,canvas,renderer,camera,jet,flat,ramp,vessel,flow,land,system,section,crew,profileGuide,audio,narration,scenes:{world:world.scene,wing:wingWorld.scene,pilot:pilot.scene,analogy:sling.scene,land:land.scene,system:system.scene,section:section.scene},get ready(){return ready;},get meta(){return lastMeta;}};
setResolution(Number(new URLSearchParams(location.search).get('width'))||540);render(Number(new URLSearchParams(location.search).get('t'))||0);ready=true;document.querySelector('#play').disabled=false;document.querySelector('#seek').disabled=false;document.querySelector('#connection').textContent='Revision 05 · final visual refinement · live';document.querySelector('#play').textContent='Play with sound';

import('./ui/explorer.js').catch(e=>{document.querySelector('#error').textContent='Mechanism explorer unavailable: '+e.message;});
