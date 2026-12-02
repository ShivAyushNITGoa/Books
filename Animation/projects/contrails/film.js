import{volumeCompositor}from'./world/volume-compositor.js';
import * as T from '../../engine/vendor/three.module.js';
import{groundSky}from'./world/ground-sky.js';import{aircraft}from'./world/aircraft.js';import{atmosphere}from'./world/atmosphere.js';import{contrail}from'./world/vapour.js';import{microphysics}from'./world/microphysics.js';import{cockpit}from'./world/cockpit.js';import{lookout}from'./world/lookout.js';import{engineLab}from'./world/engine-lab.js';import{scienceProps}from'./world/science-props.js';import{picture}from'./ui/picture.js';import{directionAt,smooth,shots}from'./direction.js';
const narration=await(await fetch('./narration.json')).json(),storyboard=await(await fetch('./storyboard.json')).json();await document.fonts.load('700 32px Film');
const canvas=document.querySelector('#film'),ctx=canvas.getContext('2d',{alpha:false}),glCanvas=document.createElement('canvas');
const renderer=new T.WebGLRenderer({canvas:glCanvas,antialias:true,preserveDrawingBuffer:true,alpha:true,powerPreference:'high-performance'});renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const volumeScale=Number(new URLSearchParams(location.search).get('volumeScale'))||1,compositor=volumeScale<1?volumeCompositor(renderer,volumeScale):null;
const flight=new T.Scene(),air=atmosphere(flight),jet=aircraft(flight),trail=contrail(jet.root,{length:124,spread:1.15,strength:1.0});
const sky=groundSky();
const micro=microphysics(),pilot=cockpit(),ground=lookout(),engine=engineLab(),science=scienceProps();
const compare=new T.Scene();compare.background=new T.Color(0x205a7a);compare.add(new T.HemisphereLight(0xecf8ff,0x537b92,2.0));const sun=new T.DirectionalLight(0xffdfb1,3.2);sun.position.set(-20,35,35);compare.add(sun);
const lanes=[];for(const y of[8,-6.5]){const root=new T.Group();root.position.set(6,y,0);root.rotation.set(-.20,-Math.PI/2,.015);root.scale.setScalar(.53);compare.add(root);const plane=aircraft(root),vapour=contrail(root,{length:75,spread:1.4,strength:1.15});lanes.push({root,plane,vapour});}
// Faint advecting cloud ribs make the final comparison a sky, not two static
// diagram cards. They sit behind both complete aircraft and their wakes.
const ribs=new T.Group();compare.add(ribs);ribs.visible=false;for(let i=0;i<12;i++){const curve=new T.CatmullRomCurve3([new T.Vector3(-20,-14+i*2.7,-9),new T.Vector3(-5,-13.5+i*2.7,-10),new T.Vector3(13,-14+i*2.7,-10)]);ribs.add(new T.Mesh(new T.TubeGeometry(curve,30,.012,4,false),new T.MeshBasicMaterial({color:0x3c7895})));}
const insetCamera=new T.PerspectiveCamera(42,1,.12,100);insetCamera.position.set(3.2,2.7,-6);insetCamera.lookAt(0,1.4,-.35);
const camera=new T.PerspectiveCamera(44,9/16,.12,5000),audio=document.querySelector('#vo');audio.src=narration.audio;audio.playbackRate=1;let width=540,height=960,time=0,playing=false,captions=true,ready=false,lastMeta={};const paint=picture(ctx,narration);
export function setResolution(w){if(!Number.isInteger(w)||w<180||w>1440||w%9)throw Error('Width must be a multiple of 9, up to 1440');width=w;height=w*16/9;canvas.width=width;canvas.height=height;renderer.setSize(width,height,false);render(time);}
export function render(t){
 time=Math.max(0,Math.min(narration.duration,Number(t)||0));const d=directionAt(time);camera.fov=d.fov;camera.aspect=9/16;camera.position.fromArray(d.eye);camera.up.set(0,1,0);camera.lookAt(...d.aim);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 let scene,action={};
 if(d.scene==='groundSky'){
  const u=sky.trail.material.uniforms;u.spread.value=1.05;u.strength.value=4.5;u.persistence.value=1;u.extent.value=1;u.wind.value=.07;u.flatness.value=.68;
  if(d.id==='first-cloud-reveal'){u.strength.value=4.8;u.spread.value=1.15;}
  if(d.id==='a-trail-appears')u.extent.value=.09+.91*smooth(50.144,52.59,time);
  if(d.id==='short-lived-trail'){const dry=smooth(59,61.9,time);u.persistence.value=1-dry*.965;u.strength.value=4.5*(1-dry*.9);action.dryness=dry;}
  if(d.id==='hours-in-the-sky'){const age=smooth(62.254,64.668,time);u.spread.value=1.05+age*1.5;u.wind.value=age*.85;action.persistentAge=age;}
  if(d.id==='spreading-contrail-cirrus'){const spread=smooth(78.052,80.8,time);u.spread.value=2.5+spread*3.8;u.wind.value=.5+spread*1.5;u.flatness.value=.36;u.strength.value=1.55;action.cirrusGrowth=spread;}
  Object.assign(action,sky.update(time,camera,d));scene=sky.scene;action.groundObserver=true;action.eyeHeight=camera.position.y;
 }else if(d.scene==='flight'){
  jet.root.rotation.set(.018*Math.sin(time*.3),.018*Math.sin(time*.13),-.045+.018*Math.sin(time*.4));jet.update(time);air.update(time);air.clouds.position.y=0;air.earth.root.visible=true;
  const u=trail.material.uniforms;u.spread.value=1.15;u.strength.value=1.0;u.persistence.value=1;u.extent.value=1;u.wind.value=.12;u.flatness.value=.68;
  air.sky.material.uniforms.zenith.value.set(0x14558d);air.sky.material.uniforms.horizon.value.set(0xb5dce9);air.sun.color.set(0xffe5bc);air.sun.position.set(-35,60,-30);
  if(d.id==='first-cloud-reveal'){u.spread.value=1.5+smooth(15.781,17.4,time)*.8;u.strength.value=1.2;}
  if(d.id==='a-trail-appears'){u.extent.value=.04+.96*smooth(50.144,52.59,time);}
  if(d.id==='short-lived-trail'){const dry=smooth(59.0,61.9,time);u.persistence.value=1-dry*.965;u.strength.value=1-dry*.86;action={dryness:dry};}
  if(d.id==='hours-in-the-sky'){const age=smooth(62.254,64.668,time);u.spread.value=1.25+age*2.2;u.wind.value=age*2.0;u.flatness.value=.47;air.clouds.position.z+=age*90;air.sun.position.set(-35+age*65,60-age*28,-30);air.sun.color.lerp(new T.Color(0xf2bc89),age*.5);action={persistentAge:age};}
  if(d.id==='spreading-contrail-cirrus'){air.clouds.position.y=-130;air.earth.root.visible=false;const spread=smooth(78.052,80.8,time);u.spread.value=3+spread*4.2;u.wind.value=1.3+spread*2.2;u.flatness.value=.26;u.strength.value=.73;action={cirrusGrowth:spread};}
  trail.update(camera,time);scene=flight;
 }else if(d.scene==='lookout'){ground.update(time,camera);scene=ground.scene;action={watcher:true,aircraftX:ground.planeRoot.position.x};}
 else if(d.scene==='cockpit'){pilot.update(time);scene=pilot.scene;action={drawnVertices:pilot.drawing.geometry.drawRange.count};}
 else if(d.scene==='engine'){action=engine.update(time);scene=engine.scene;}
 else if(d.scene==='micro'){action=micro.update(time,d.phase,camera);scene=micro.scene;}
 else if(['cold','identity','moisture'].includes(d.scene)){science.update(time,camera);scene=science[d.scene];action={instrument:d.scene,iceScale:science.central.scale.x,smokeVisible:science.soot.visible,iceVisible:science.ice.visible,ambientMolecules:science.motes.filter(m=>m.visible).length};}
 else{
  const growth=smooth(89.07,93.2,time),dryFade=smooth(85.868,88.5,time),dry=lanes[0].vapour.material.uniforms,humid=lanes[1].vapour.material.uniforms;
  dry.persistence.value=.45*(1-dryFade)+.025;dry.strength.value=.85*(1-dryFade)+.10;dry.spread.value=1.05;dry.flatness.value=.68;dry.extent.value=1;dry.wind.value=.1;
  humid.persistence.value=.95;humid.strength.value=1.12;humid.spread.value=1.7+growth*5.8;humid.wind.value=.2+growth*1.1;humid.flatness.value=.65-growth*.31;humid.extent.value=1;
  lanes[0].vapour.root.visible=dryFade<1;
  for(const lane of lanes){lane.root.position.x=6+.35*Math.sin(time*.1);lane.plane.update(time);lane.vapour.update(camera,time);}ribs.position.x=Math.sin(time*.1)*.3;scene=compare;action={finaleGrowth:growth,dryFade};
 }
 if(compositor)compositor.render(scene,camera,ctx,width,height);else{renderer.render(scene,camera);ctx.drawImage(glCanvas,0,0,width,height);}paint(time,d,{width,height,captions});
 // Resolve the final pilot/artist line without ever replacing either lane.
 if(d.scene==='compare'&&time>=91.27){pilot.update(8.8+2.3*smooth(91.27,95.433,time));renderer.render(pilot.scene,insetCamera);const k=width/540;ctx.save();ctx.scale(k,k);ctx.beginPath();ctx.roundRect(350,90,124,124,15);ctx.clip();ctx.drawImage(glCanvas,350,90,124,124);ctx.restore();ctx.save();ctx.scale(k,k);ctx.strokeStyle='rgba(190,231,242,.55)';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(350,90,124,124,15);ctx.stroke();ctx.restore();action.pilotArtistInset=true;}

 document.querySelector('#seek').value=time;document.querySelector('#clock').textContent=format(time)+' / '+format(narration.duration);document.querySelector('#shot').textContent=d.id.replaceAll('-',' ');
 lastMeta={time,shot:d.id,scene:d.scene,phase:d.phase||null,width,height,eye:camera.position.toArray(),aim:d.aim,action,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles};return lastMeta;
}
function format(t){return Math.floor(t/60)+':'+Math.floor(t%60).toString().padStart(2,'0');}
function pause(){playing=false;audio.pause();document.querySelector('#play').textContent='Play with sound';}
function seek(t){pause();audio.currentTime=Math.max(0,Math.min(narration.duration,t));render(audio.currentTime);}
async function play(){if(!ready)return;if(playing){pause();return;}if(time>=narration.duration-.05)seek(0);audio.currentTime=time;audio.playbackRate=1;try{await audio.play();playing=true;document.querySelector('#play').textContent='Pause';document.querySelector('#error').textContent='';}catch(e){document.querySelector('#error').textContent='Tap Play again to enable narration. '+e.message;}}
document.querySelector('#play').onclick=play;document.querySelector('#restart').onclick=()=>seek(0);document.querySelector('#seek').max=narration.duration;document.querySelector('#seek').oninput=e=>seek(+e.target.value);document.querySelector('#quality').onchange=e=>setResolution(+e.target.value);document.querySelector('#cc').onclick=e=>{captions=!captions;e.target.textContent=captions?'Captions on':'Captions off';render(time);};document.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>seek(+b.dataset.time));audio.onended=()=>{pause();render(narration.duration);};audio.onpause=()=>{playing=false;document.querySelector('#play').textContent='Play with sound';};audio.onerror=()=>{pause();document.querySelector('#error').textContent='Narration could not load. Please reload.';};
window.addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();play();}if(e.code==='ArrowRight')seek(time+5);if(e.code==='ArrowLeft')seek(time-5);});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});glCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();ready=false;document.querySelector('#error').textContent='Graphics interrupted. Reload to restore the preview.';});let last=-1;function tick(){if(playing&&Math.abs(audio.currentTime-last)>1/30){last=audio.currentTime;try{render(last);}catch(e){pause();ready=false;document.querySelector('#error').textContent='Live picture failed: '+e.message;document.querySelector('#connection').textContent='Graphics unavailable';document.querySelector('#play').disabled=true;}}requestAnimationFrame(tick);}requestAnimationFrame(tick);
window.contrails={revision:6,volumeScale,render,seek,play,pause,setResolution,renderer,camera,scenes:{groundSky:sky.scene,flight,micro:micro.scene,pilot:pilot.scene,compare,lookout:ground.scene,engine:engine.scene,cold:science.cold,identity:science.identity,moisture:science.moisture},jet,trail,sky,lanes,micro,pilot,engine,ground,science,audio,narration,storyboard,directionAt,shots,canvas,get ready(){return ready;},get meta(){return lastMeta;},setCaptions(value){captions=value;render(time);}};
setResolution(Number(new URLSearchParams(location.search).get('width'))||540);render(Number(new URLSearchParams(location.search).get('t'))||0);ready=true;document.querySelector('#play').disabled=false;document.querySelector('#seek').disabled=false;document.querySelector('#play').textContent='Play with sound';document.querySelector('#connection').textContent='Final picture · ready to render';
