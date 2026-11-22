import {T} from './engine/geometry.js';
import {clamp} from './engine/math.js';
import {PLACES} from './world/spatial.js';
import {loadEarthAssets,prepareEarthGPU} from './world/astronomy.js';
import {buildWorld} from './world/index.js';
import {cameraAt,cameraSpeed,cameraAudit,stageAt,DURATION,stages} from './direction/camera.js';
import {overlay} from './ui/overlay.js';
const params=new URLSearchParams(location.search),W=Number(params.get('width')||1280),H=W*9/16;
if(!Number.isInteger(W)||W%32||W<320||W>2560)throw Error('Landscape width must be divisible by 32');
const canvas=document.querySelector('#film'),ctx=canvas.getContext('2d',{alpha:false});canvas.width=W;canvas.height=H;
const scene=new T.Scene();scene.background=new T.Color(0x0b1b2e);scene.fog=new T.Fog(0x0b1b2e,800,4200);
const nightSky=new T.Color(0x0b1b2e),daySky=new T.Color(0x9ebbc3);
const camera=new T.PerspectiveCamera(47,W/H,.08,5000000);
const renderer=new T.WebGLRenderer({antialias:params.get('aa')!=='off',preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.setPixelRatio(1);renderer.setSize(W,H,false);renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
scene.add(new T.HemisphereLight(0xcbe3f1,0x4f5c64,2.0));
const key=new T.DirectionalLight(0xffd9ad,2.5);key.position.set(-20,45,25);scene.add(key);
const fill=new T.DirectionalLight(0x96cde3,1.1);fill.position.set(30,15,-30);scene.add(fill);
let world,narration,time=0,playing=false,cc=params.get('captions')!=='off';
function render(t){
 time=clamp(t,0,DURATION);const c=cameraAt(time),data=world.update(time,c.position,c.target);
 const toObservatory=Math.hypot(...c.position.map((v,i)=>v-PLACES.redhill[i])),daylight=clamp(1-(toObservatory-100)/350);
 scene.background.copy(nightSky).lerp(daySky,daylight);scene.fog.color.copy(scene.background);scene.getObjectByName('starfield').material.opacity=.8*(1-daylight);
 const altitude=Math.hypot(c.position[0],c.position[1]+20000,c.position[2])-20000;
 // Keep enough depth precision for the ocean/terrain above the globe during
 // descent; a fixed 8 cm near plane caused kilometre-distance z-fighting.
 scene.fog.near=altitude>12000?3000000:Math.max(500,altitude*1.2);scene.fog.far=altitude>12000?5000000:Math.max(3400,altitude*5+2000);
 camera.near=Math.max(.08,Math.min(100,Math.max(0,altitude-12)*.003));camera.updateProjectionMatrix();
 camera.position.fromArray(c.position);camera.lookAt(...c.target);camera.updateMatrixWorld();renderer.render(scene,camera);
 ctx.drawImage(renderer.domElement,0,0,W,H);const ui=overlay(ctx,W,H,time,narration,cc,c.position);
 window.frameInfo={t:time,chapter:stageAt(time).id,camera:c.position,target:c.target,cameraSpeed:cameraSpeed(time),
 native:[W,H],drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,...ui,...data};
 document.querySelector('#seek').value=time;document.querySelector('#clock').textContent=`${Math.floor(time/60)}:${String(Math.floor(time%60)).padStart(2,'0')}`;
}
function inspect(){
 const issues=[],tables=[];
 for(const s of world.systems)if(s.root.visible&&s.inspectTraffic)issues.push(...s.inspectTraffic());scene.updateMatrixWorld(true);
 for(const s of world.systems)if(s.root.visible)s.root.traverse(o=>{if(o.userData.tableCollider)tables.push(o);});
 for(const s of world.systems)if(s.root.visible)s.root.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))issues.push({object:o.name||o.id,error:'nonfinite matrix'});});
 for(const a of world.actors)if(a.root.parent.visible&&a.root.visible){
  if(a.state.walking&&a.state.speed<.015)issues.push({id:a.id,error:'walking without root travel'});
  for(const side of a.arms){if(![...side.hand.position.toArray()].every(Number.isFinite))issues.push({id:a.id,error:'nonfinite hand'});}
  for(const table of tables){
   const b=table.userData.tableCollider;
   for(const [name,part,radii] of [['head',a.head,[.48,.515,.46]],['torso',a.body,[.335,.49,.265]]]){
    const center=table.worldToLocal(part.getWorldPosition(new T.Vector3()));
    // All task tables have world-aligned tops. For turned walkers the
    // horizontal maximum is conservative; direct task actors use the real radii.
    const turned=Math.abs(Math.sin(a.root.rotation.y))>.05;
    const rx=(turned?.48:radii[0])*a.scale,rz=(turned?.48:radii[2])*a.scale,ry=radii[1]*a.scale;
    const ds=[center.x,center.y,center.z].map((v,i)=>v-clamp(v,b.min[i],b.max[i]));
    const q=(ds[0]/rx)**2+(ds[1]/ry)**2+(ds[2]/rz)**2;
    if(q<.999)issues.push({id:a.id,error:name+' intersects tabletop envelope',q});
   }
  }
 }
 return {issues};
}
async function boot(){
 const response=await fetch('narration.json');if(!response.ok)throw Error('Missing narration timeline');narration=await response.json();
 await document.fonts.load('600 24px Film');await document.fonts.load('750 25px Film');
 await loadEarthAssets();prepareEarthGPU(renderer);world=buildWorld(scene);window.setT=render;window.auditCamera=cameraAudit;window.inspectWorld=inspect;
 window.filmCamera=camera;window.filmWorld=world;window.filmScene=scene;window.getShots=()=>stages;
 render(0);window.renderSafe=true;
 const audio=document.querySelector('#vo'),play=document.querySelector('#play');
 play.onclick=async()=>{
  if(playing){audio.pause();playing=false;play.textContent='Play';return;}
  try{audio.currentTime=time;await audio.play();playing=true;play.textContent='Pause';requestAnimationFrame(tick);}
  catch(error){playing=false;play.textContent='Play';console.error(error);}
 };
 const seek=document.querySelector('#seek');seek.max=DURATION;seek.oninput=e=>{render(Number(e.target.value));audio.currentTime=time;};
 document.querySelector('#cc').onclick=()=>{cc=!cc;render(time);};audio.onended=()=>{playing=false;play.textContent='Play';};
 function tick(){if(!playing)return;render(audio.currentTime);requestAnimationFrame(tick);}
}
boot().catch(e=>{window.renderError=e.stack||String(e);console.error(e);});
