import {T,group,box,material,batch,C} from './common.js';
import {makeCosmos,starfield} from './astronomy.js';
import {makeTelegraphStage,makeObservatory,makeHarbour,makeTelegraphNetwork} from './history.js';
import {makeCity,makeGrid,makeTransformerStage} from './infrastructure.js';
import {makeGallery,makeOrbit,makeControl} from './technology.js';
import {clamp} from '../engine/math.js';
import {stages} from '../direction/timeline.js';

export function buildWorld(scene){
 const roots=[],systems=[],actors=[];
 const floor=new T.Mesh(new T.PlaneGeometry(1900,600),material(0x0d1d2c));floor.rotation.x=-Math.PI/2;floor.position.set(750,-.7,0);scene.add(floor);
 starfield(scene);
 // One continuous low guideway joins the explanatory stages. It is not a
 // physical map of England, Canada, New England or the solar system.
 const guide=group(scene);
 box(guide,0x203c4c,[760,-.25,15],[1700,.3,4]);
 for(let x=-60;x<1640;x+=6)box(guide,0x8ca69d,[x,-.085,15],[1.6,.018,.08]);
 batch(guide);
 for(const s of stages){
  const root=group(scene,[s.x,0,0]);root.name='stage:'+s.id;
  const options={...s,twin:s.id==='battery-free',cold:s.id==='cold-open',quebec:s.id==='quebec',services:s.id==='services',arrival:s.id==='eruption',final:s.id==='star'||s.id==='conclusion'};
  let system;
  if(s.kind==='cosmos')system=makeCosmos(root,options);
  if(s.kind==='telegraph')system=makeTelegraphStage(root,options);
  if(s.kind==='city')system=makeCity(root,options);
  if(s.kind==='observatory')system=makeObservatory(root,options);
  if(s.kind==='harbour')system=makeHarbour(root,options);
  if(s.kind==='network')system=makeTelegraphNetwork(root,options);
  if(s.kind==='gallery')system=makeGallery(root,options);
  if(s.kind==='grid')system=makeGrid(root,options);
  if(s.kind==='orbit')system=makeOrbit(root,options);
  if(s.kind==='transformer')system=makeTransformerStage(root,options);
  if(s.kind==='control')system=makeControl(root,options);
  if(!system)throw Error('Unknown stage kind '+s.kind);
  roots.push(root);systems.push({...system,definition:s,root});actors.push(...system.actors||[]);
 }
 return {roots,systems,actors,update(t,camera){
  const telemetry=[];
  for(const s of systems){
   const near=Math.abs(camera[0]-s.definition.x)<140;
   // Spatial broad-phase only. All nearby stages may coexist; no time-based
   // world replacement. Each animated state is evaluated from absolute t.
   s.root.visible=near;
   if(near){const p=clamp((t-s.definition.start)/(s.definition.end-s.definition.start));telemetry.push({id:s.definition.id,...s.update(t,p)});}
  }
  return {stages:telemetry,actors:actors.filter(a=>a.root.parent.visible).map(a=>a.telemetry),spatialCulling:true};
 }};
}
