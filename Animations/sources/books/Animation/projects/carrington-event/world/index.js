import {routedCable} from './electrical.js';
import {T,group,box,batch,C,curve,tube,label} from './common.js';
import {makeCosmos,starfield} from './astronomy.js';
import {makeTelegraphStage,makeObservatory,makeHarbour} from './history.js';
import {makeCity,makeGrid,makeTransformerStage} from './infrastructure.js';
import {makeGallery,makeOrbit,makeControl} from './technology.js';
import {makeGeography,makeRegionalLine} from './geography.js';
import {PLACES,SPACE_SCALE,groundHeight,PLANET_RADIUS,localToWorld} from './spatial.js';
import {clamp} from '../engine/math.js';
import {stages,DURATION} from '../direction/timeline.js';

export function buildWorld(scene){
 const roots=[],systems=[],actors=[];
 starfield(scene);const geography=makeGeography(scene);
 const by=id=>stages.find(s=>s.id===id),regional=makeRegionalLine(scene);
 function place(name,factory,ids,extra={}){
  const windows=ids.map(by),s=windows[0],root=group(scene,PLACES[name]);root.name='location:'+name;if(name==='space')root.scale.setScalar(SPACE_SCALE);else root.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(PLACES[name][0],PLACES[name][1]+PLANET_RADIUS-2,PLACES[name][2]).normalize());
  const opts={...s,...extra,id:name,cityName:name.toUpperCase(),windows,start:s.start,end:windows.at(-1).end};
  const system=factory(root,opts);
  const definition={...s,place:name,origin:PLACES[name],windows:ids};
  roots.push(root);systems.push({...system,definition,root,windows});actors.push(...system.actors||[]);
  return system;
 }
 const cosmos=place('space',makeCosmos,['opening','eruption','star'],{opening:by('opening'),eruption:by('eruption'),star:by('star')});
 const orbit=place('space',makeOrbit,['orbit'],{earth:cosmos.earth});
 place('boston',makeTelegraphStage,['cold-open','long-wires','battery-free']);
 place('portland',makeTelegraphStage,['long-wires','battery-free']);
 place('redhill',makeObservatory,['carrington']);
 place('harbour',makeHarbour,['aurora','conclusion']);
 place('city',makeCity,['modern-preview','services']);
 place('quebec',makeCity,['quebec'],{quebec:true});
 place('gallery',makeGallery,['then-now']);
 place('grid',makeGrid,['induction']);
 place('transformers',makeTransformerStage,['transformers']);
 place('control',makeControl,['warning']);
 // A real outgoing feeder corridor connects substation to urban distribution
 // and operations center. Insulated underground circuits follow the roads;
 // thin cyan/gold paths are labeled explanatory overlays, not bare live wires.
 const duct=group(scene),feeders=[];
 for(let phase=0;phase<3;phase++){
  const dx=phase*.45,entry=localToWorld('grid',[-8.25+phase*1.25,2.4,-1.8]),end=localToWorld('control',[-15+phase*.16,1.1,-4.48]);
  const route=[[433.75+phase*1.25,.1,104-phase*.4],[475+dx,.1,104-phase*.4],[490+dx,.1,150],[560+dx,.1,150],[575+dx,.1,205]].map(p=>[p[0],p[1]+groundHeight(p[0],p[2]),p[2]]);
  const path=routedCable(duct,[entry,[entry[0],.15+groundHeight(entry[0],entry[2]),entry[2]],...route,[end[0],.15+groundHeight(end[0],end[2]),end[2]],end],0x6c9388,.035,.35);feeders.push(path.curve);
  // Branch to the city's actual HV bushing, not to arbitrary ground points.
  const terminal=localToWorld('city',[11.75+phase*1.25,4.65,-8.75]);
  const bend=[terminal[0],groundHeight(terminal[0],terminal[2])+.15,terminal[2]];
  routedCable(duct,[route[3],[570+dx,groundHeight(570,160)+.1,160],bend,[terminal[0],terminal[1]+.6,terminal[2]],terminal],0x657c75,.032,.4);
 }
 batch(duct);
 return {roots,systems,actors,regional,update(t,camera,attention){
  const telemetry=[];regional.update(t);geography.userData.landscape.update(t,camera,attention);
  const active=stages.find(s=>t<s.end)||stages.at(-1);
  const planetAltitude=Math.hypot(camera[0],camera[1]+PLANET_RADIUS,camera[2])-PLANET_RADIUS;
  const spaceDiagram=planetAltitude>12000;
  cosmos.sun.root.visible=spaceDiagram;cosmos.field.root.visible=spaceDiagram&&active.id!=='orbit';
  // Geometric detail LOD, not narrative scene replacement: buildings/poles
  // smaller than a few pixels are omitted in the whole-planet view.
  // Earth raster is already resident before frame zero. Terrain remains
  // resident too; local detail becomes visible before the atlas fills frame.
  cosmos.earth.clouds.material.opacity=.5*clamp((planetAltitude-180)/1800);
  geography.visible=planetAltitude<80000;regional.root.visible=planetAltitude<2500;
  // Navigation annotation layer is activated for its explanation; hardware
  // persists. No scene/location geometry is exchanged at a chapter boundary.
  orbit.paths.forEach(m=>m.visible=active.id==='orbit');
  for(const s of systems){
   const origin=s.definition.origin,d=Math.hypot(...camera.map((v,i)=>v-origin[i]));
   s.root.visible=s.definition.place==='space'?s.kind!=='orbit'||spaceDiagram:d<450;
   if(s.root.visible){
    const w=s.windows.find(w=>t>=w.start&&t<w.end)||s.windows[0],p=clamp((t-w.start)/(w.end-w.start));
    telemetry.push({id:s.definition.place,...s.update(t,p)});
   }
  }
  for(const a of actors){const p=a.root.getWorldPosition(new T.Vector3());a.root.visible=p.distanceTo(new T.Vector3(...camera))<210;}
  return {stages:telemetry,actors:actors.filter(a=>a.root.parent.visible&&a.root.visible).map(a=>a.telemetry),spatialCulling:true,
   geography:{...geography.userData.landscape.stats,bostonPortlandSceneDistance:Math.hypot(95,280),bostonPortlandApproxKm:160,scale:'compressed regional / detailed local; transitions announced'}};
 }};
}
