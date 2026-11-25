import {TRANSFORMER_PORTS,translatedPorts,routedCable,connectBay} from './electrical.js';
import {cityDressing} from './urban-detail.js';
import {T,group,box,ball,tube,segment,material,batch,base,building,backdrop,lamp,tree,wire,
 chair,C,glow,curve,currentMarkers,sign,ring,label,fence,staticLayer,table} from './common.js';
import {makeActor} from './history.js';
import {makeEarth,aurora} from './astronomy.js';
import {clamp,mix,TAU,seedRandom} from '../engine/math.js';
import {traffic,vehicle} from './vehicles.js';
import {makeHeavyHaul} from './heavy-haul.js';
import {yardDetail,transmissionDetail} from './substation-detail.js';
import {road} from './geography.js';
import {CITY_STREETS,CITY_LOTS,SERVICE_LOTS,footprint,vehicleFootprint,overlaps} from './urban-layout.js';
import {PLANET_RADIUS,GRID_PHASES} from './spatial.js';

export function pylon(parent,x,z,height=13){
 const r=group(parent,[x,0,z]);
 for(const a of [-1,1])for(const b of [-1,1]){
  segment(r,C.iron,[a*1.6,0,b*1.6],[a*.45,height,b*.45],.07);
  for(let y=0;y<height-2.5;y+=2.5){const w=1.6-y/height*1.15,wn=1.6-(y+2.5)/height*1.15;
   segment(r,C.iron,[a*w,y,b*w],[-a*wn,y+2.5,b*wn],.04);}
 }
 // Line runs along X; phase crossarm MUST run across Z, not along line.
 box(r,C.iron,[0,height-1,0],[.22,.18,7.4]);
 for(const z of GRID_PHASES){
  for(let j=0;j<7;j++)tube(r,0xb6c6ba,[0,height-1.12-j*.12,z],.14,.055);
  segment(r,C.iron,[0,height-1, z],[0,height-2,z],.026);
  ball(r,C.iron,[0,height-2,z],.055);
 }
 for(const a of [-1,1])for(const b of [-1,1]){
  box(r,0x99a08f,[a*1.6,.13,b*1.6],[.85,.26,.85]);
  for(const y of [2,4,6,8]){
   const w=1.6-y/height*1.15;segment(r,0x657675,[a*w,y,b*w],[a*w,y,-b*w],.03);
  }
  segment(r,0x6c7c74,[a*.45,height,b*.45],[a*1.6,height-1,b*3.6],.038);
 }
 for(let y=.6;y<height-2;y+=.4)segment(r,0x8a9584,[-.24,y,1.55-y/height*1.15],[.24,y,1.55-y/height*1.15],.018);
 for(const z of [-1.6,1.6])segment(r,C.iron,[0,height-1,z],[0,height+.35,z],.035);
 r.userData.terminals=GRID_PHASES.map(d=>[x,height-2,z+d]);return r;
}
export function transformer(parent,x=0,z=0,{cutaway=false}={}){
 const r=group(parent,[x,0,z]);
 box(r,0x596d70,[0,.15,0],[6.5,.3,4.6]);
 box(r,0x76918d,[0,1.7,0],[3.8,3,2.6]);
 for(const side of [-1,1]){
  for(let i=0;i<14;i++)box(r,0x456467,[side*2.25,1.5,-1.45+i*.22],[.8,2.3,.065]);
  for(const z of [-1.25,1.25])segment(r,0x9caea2,[side*1.65,2.8,z],[side*2.55,2.8,z],.06);
 }
 tube(r,0x6e8583,[0,3.6,-.8],.45,3.8).rotation.z=Math.PI/2;
 for(const x of [-1.25,0,1.25]){
  tube(r,0x67513f,[x,3.85,.25],.12,1.5);
  for(let y=3.3;y<4.5;y+=.16)tube(r,0xb0a98e,[x,y,.25],.25,.08);
  ball(r,C.gold,[x,4.65,.25],.13);
 }
 for(const x of [-1.25,0,1.25]){
  tube(r,0xc5c3a0,[x,2.4,-1.42],.13,.7).rotation.x=Math.PI/2;
  ball(r,C.gold,[x,2.4,-1.8],.09);
 }
 tube(r,0xc4b88f,[-2.05,1.2,1],.12,.5).rotation.z=Math.PI/2;
 ball(r,C.gold,[-2.32,1.2,1],.09);
 for(const side of [-1,1]){
  curve(r,[[side*1.7,3.1,-1.1],[side*2.5,3.1,-1.1],[side*2.5,1.0,-1.1]],0x647f7d,.07);
  for(const zz of [-.75,.75]){tube(r,0x334a50,[side*2.69,1.5,zz],.38,.12).rotation.z=Math.PI/2;}
 }
 box(r,0x758b83,[1.35,1.0,1.38],[.75,1.25,.26]);
 for(const dx of [-.45,.45])ball(r,0xd5cfb1,[dx,3.28,1.05],.11);
 for(let j=0;j<4;j++)segment(r,C.iron,[1.8,.6+j*.48,1.45],[2.3,.6+j*.48,1.45],.025);
 r.userData.terminals={hv:translatedPorts(TRANSFORMER_PORTS.hv,x,z),lv:translatedPorts(TRANSFORMER_PORTS.lv,x,z),neutral:[x+TRANSFORMER_PORTS.neutral[0],TRANSFORMER_PORTS.neutral[1],z+TRANSFORMER_PORTS.neutral[2]]};
 box(r,C.iron,[0,1.6,1.33],[1.25,.9,.05]);
 label(r,'HV TRANSFORMER',[0,1.6,1.37],1.16,.4,{background:'#243c40',color:'#f8d69b'});
 for(const dx of [-2.2,2.2])for(const zz of [-1.3,1.3]){
  const wheel=tube(r,C.iron,[dx,.38,zz],.25,.15);wheel.rotation.x=Math.PI/2;
 }
 if(cutaway){
  const c=group(r,[0,0,3]);
  box(c,0x1b303c,[0,1.75,0],[3.8,3.2,.25]);
  for(const dx of [-1,0,1]){
   box(c,0xa5a592,[dx,1.7,.2],[.2,2.2,.3]);
   for(let y=.8;y<2.7;y+=.12){const coil=new T.Mesh(new T.TorusGeometry(.34,.043,5,20),material(0xc4864b));coil.rotation.x=Math.PI/2;coil.position.set(dx,y,.4);c.add(coil);}
  }
  for(const y of [.6,2.85])box(c,0xa5a592,[0,y,.2],[2.6,.16,.3]);
  label(c,'SIMPLIFIED CORE + WINDINGS',[0,3.7,.2],5,.45);
 }
 return r;
}
function groundConnection(parent,x=0,z=0){
 const path=curve(parent,[[x-2.32,1.2,z+1],[x-3,1,z+1],[x-3,.07,z+3],[x-5,.07,z+3]],C.gold,.045);
 for(let i=0;i<3;i++)box(parent,C.gold,[x-5,.08,z+3+i*.16],[.9-i*.2,.03,.04]);
 return path.curve;
}
export function makeGrid(parent,{start,end,large=false}){
 base(parent,96,50,0x3e5555);
 const fixed=group(parent);
 // The city is independently planned; no extra row of buildings in the electrical corridor.
 const yard=yardDetail(fixed);transmissionDetail(fixed);
 for(const x of [-36,-12,12,36])pylon(fixed,x,-12,13);
 const paths=[];
 for(let i=0;i<3;i++)for(const dz of GRID_PHASES){
  paths.push(new T.CatmullRomCurve3([new T.Vector3(-36+i*24,11,-12+dz),new T.Vector3(-24+i*24,9.9,-12+dz),new T.Vector3(-12+i*24,11,-12+dz)]));
 }
 const left=transformer(fixed,-7,0,{cutaway:true}),right=transformer(fixed,9,-2);
 const connections=[];
 for(const [i,dz] of GRID_PHASES.entries()){
  connections.push(connectBay(fixed,{source:[-12,11,-12+dz],bay:yard.bays[0].userData.terminals[i],target:left.userData.terminals.hv[i],phase:i}));
  connections.push(connectBay(fixed,{source:[12,11,-12+dz],bay:yard.bays[1].userData.terminals[i],target:right.userData.terminals.hv[i],phase:i}));
 }
 for(const [i,a] of left.userData.terminals.lv.entries()){
  // The regional feeder in world/index owns the single outgoing cable.
  // This sealed vault is its supported ground transition, not a dead-end spur.
  box(fixed,0x8f9c93,[a[0],.10,a[2]],[.5,.20,.65]);
 }
 fence(fixed,0,-14,70);
 for(const x of [-14,0,18])lamp(fixed,x,6,true);
 const neutral=groundConnection(fixed,-7,0);
 batch(fixed);
 const flows=paths.map(p=>currentMarkers(parent,p,C.cyan,8,.08));
 const gic=currentMarkers(parent,neutral,C.gold,9,.08);
 const fieldLines=[];
 for(let i=0;i<9;i++)fieldLines.push(curve(parent,[[-35+i*8,15,-18],[-30+i*8,10,-8],[-33+i*8,5,0],[-28+i*8,.2,8]],0x6aa4d9,.025).mesh);
 sign(parent,'CHANGING FIELD → UNWANTED CURRENT','GROUNDED LONG CONDUCTORS · SIMPLIFIED MECHANISM',0,18,-15,30);
 const actor=makeActor(parent,'grid-engineer-'+start,{x:3,z:4,hat:'cap',color:0xa08a52,start,end,action:'work',walk:[[0,20,5],[start,20,5],[start+7,3,4],[400,3,4]]});
 return {kind:'grid',actors:[actor],focus:[0,5,0],update(t,p){
  flows.forEach(f=>f(t));gic(t*.7);fieldLines.forEach((m,i)=>{m.material.transparent=true;m.material.opacity=.15+.18*(.5+.5*Math.sin(t*.5));});actor.update(t);
  return {changingField:true,inducedNeutralCurrent:true,noDirectSolarWire:true};
 }};
}
export const citySurface=(x,z)=>Math.sqrt(PLANET_RADIUS**2-x*x-z*z)-PLANET_RADIUS;
export function makeCity(parent,{start,end,quebec=false,services=false,windows:timeWindows=[]}){
 base(parent,102,65,0x354b57);
 const fixed=group(parent),rng=seedRandom(1989);
 for(const street of CITY_STREETS)road(fixed,[[street.a[0],0,street.a[1]],[street.b[0],0,street.b[1]]],street.width);
 const windows=Array.from({length:5},()=>glow(0xffdc98,.85));
 for(const [i,lot] of CITY_LOTS.entries()){
  const block=group(fixed);building(block,{...lot,modern:true,windows:windows[i%5]});
  // Individually laid sidewalks, doorstep access and planting, outside streets.
  box(block,0x8d968b,[lot.x,.055,lot.z+lot.d/2+1],[lot.w+1.2,.11,1.7]);
  if(i%4===0){box(block,0x536e56,[lot.x+lot.w/2+1,.22,lot.z],[1.2,.44,3]);tree(block,lot.x+lot.w/2+1,lot.z,200+i);}
 }
 // Street trees / benches have explicit verges, never traffic-lane positions.
 for(const x of [-112,-90,-68,-45,6,70,92,118,144,170]){
  box(fixed,0x929a92,[x,.07,-5.25],[9,.14,1.6]);
  if(x!==6)tree(fixed,x,-6.8,x+500);
 }
 for(const x of [-85,-52,70,120]){
  box(fixed,0x7f6b4d,[x,.57,7.5],[2.5,.10,.65]);
  for(const dx of [-.9,.9])box(fixed,C.iron,[x+dx,.28,7.5],[.07,.56,.48]);
 }
 const shelter=group(fixed,[-4,0,8.3]);
 for(const x of [-2.3,2.3])segment(shelter,C.iron,[x,.1,0],[x,2.8,0],.055);
 box(shelter,0x687e7d,[0,2.8,0],[5.5,.14,2.2]);
 box(shelter,0x526b73,[0,1.55,.8],[4.9,2.2,.08]);box(shelter,C.wood,[0,.65,.4],[3.8,.13,.6]);
 for(let x=-42;x<=42;x+=12)lamp(fixed,x,5,true);
 const hospital=building(fixed,{...SERVICE_LOTS.find(p=>p.id==='hospital'),color:0x557d87,modern:true,windows:glow(0xa4e8db,.8)});
 label(hospital,'HOSPITAL',[0,4.1,4.05],4.8,.55,{background:'#254b50',color:'#f4f0d4'});
 box(hospital,0xd67f6a,[0,5.6,0],[1.5,.25,.3]);box(hospital,0xd67f6a,[0,5.6,0],[.3,1.5,.3]);
 const pump=group(fixed,[17,0,-25]);
 for(const x of [-1.5,1.5])for(const z of [-1.5,1.5])segment(pump,C.iron,[x,0,z],[x,6,z],.08);
 tube(pump,0x91aaa5,[0,7,0],2,2.5);tube(pump,0x77918f,[0,8.3,0],2.08,.13);
 segment(pump,C.iron,[2,0,0],[2,7,0],.16);label(pump,'WATER',[0,7,2.03],2.8,.55);
 const bank=building(fixed,{...SERVICE_LOTS.find(p=>p.id==='bank'),color:0x7f7d71,modern:true,windows:windows[3]});label(bank,'BANK',[0,4,4.05],3,.45);
 // Communications mast and bus platform, separate from overhead grid mechanisms.
 const mast=group(fixed,[41,0,-31]);segment(mast,C.iron,[0,0,0],[0,22,0],.13);
 for(let y=12;y<22;y+=2.7){const d=ball(mast,0xb0bfc2,[.3,y,0],[.7,.8,.15]);d.rotation.y=.4;}
 const sub=transformer(fixed,13,-9);cityDressing(fixed,CITY_LOTS);batch(fixed);
 // City-scale roads and buildings share the curved local support surface,
 // including at the newly extended district edges (no raised flat city plate).
 fixed.updateWorldMatrix(true,true);const worldToCity=fixed.matrixWorld.clone().invert();
 fixed.traverse(o=>{if(!o.isMesh)return;const toCity=worldToCity.clone().multiply(o.matrixWorld),back=toCity.clone().invert(),g=o.geometry.clone(),a=g.attributes.position,p=new T.Vector3();
  for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(toCity);p.y+=citySurface(p.x,p.z);p.applyMatrix4(back);a.setXYZ(i,...p.toArray());}
  a.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();o.geometry=g;
 });
 const sky=aurora(parent,2200,[0,350,-1700]);sky.root.scale.y=30;
 const cars=traffic(parent);
 const warning=label(parent,'RECONSTRUCTION · NOT REAL TIME',[0,6,5],11,.6,{background:'#233a4a',color:'#ffc78e'});
 warning.visible=false;
 sign(parent,quebec?'QUÉBEC · 13 MARCH 1989':services?'ELECTRICITY SUPPORTS MODERN LIFE':'MODERN NETWORKS · CONDITIONAL RISK',
  quebec?'≈90 SECONDS TO COLLAPSE · ≈6 MILLION PEOPLE · ≈9 HOURS':services?'WATER · TRANSPORT · HEALTH · COMMUNICATION · FINANCE':'NOT A PREDICTION OF UNIVERSAL FAILURE',0,24,-20,38);
 const actors=[];
 for(let i=0;i<5;i++)actors.push(makeActor(parent,`city-${start}-${i}`,{x:i*5-10,z:6,start,end,action:'idle',color:[0x5b8b8e,0xad8a77,0x706d92][i%3],walk:[[0,i*5-13,6],[start,i*5-13,6],[start+12,i*5-5,6],[400,i*5-5,6]]}));
 const trafficLots=[...CITY_LOTS,...SERVICE_LOTS.filter(p=>['hospital','bank'].includes(p.id))];
 return {kind:'city',actors,cars,trafficLots,streetPlan:CITY_STREETS,focus:[0,7,-5],inspectTraffic(){return cars.fleet.flatMap(v=>trafficLots.filter(p=>overlaps(vehicleFootprint(v.root.position,v.root.rotation.y,v.length,v.width),footprint(p),.05)).map(p=>({error:'vehicle intersects building footprint',lot:p.id})));},update(t,p){
  const active=timeWindows.find(s=>t>=s.start&&t<s.end);
  const progress=active?clamp((t-active.start)/(active.end-active.start)):0;
  const dark=active?.id==='quebec'?clamp((progress-.28)/.45):active?.id==='services'?.4:0;
  windows.forEach((mat,i)=>{const lit=dark<i/6+.14;mat.emissiveIntensity=lit?.85:.015;mat.color.setHex(lit?0xf0ca88:0x172a39);});
  cars.update(t);cars.fleet.forEach(v=>v.root.position.y=citySurface(v.root.position.x,v.root.position.z)+.018);
  actors.forEach(a=>{a.update(t);a.root.position.y+=citySurface(a.state.x,a.state.z);});sky.update(t);return {blackoutFraction:dark,hospitalBackupVisible:true};
 }};
}
export function makeTransformerStage(parent,{start,end}){
 base(parent,66,36,0x4a5f61);const fixed=group(parent);yardDetail(fixed,{compact:true});
 transformer(fixed,-5,0,{cutaway:true});transformer(fixed,10,-4);
 label(fixed,'ISOLATED SPARE',[10,5.4,-3.7],5,.4);
 for(const x of [-20,20])pylon(fixed,x,-12,11);
 for(const dz of GRID_PHASES)wire(fixed,[-20,9,-12+dz],[20,9,-12+dz],0x293739,1.1);
 // Spare remains explicitly isolated; live unit has three terminated phases.
 for(const [i,dx] of [-1.25,0,1.25].entries())routedCable(fixed,[[-20,9,-12+GRID_PHASES[i]],[-20,8.3,-12+GRID_PHASES[i]],[-10+i*1.25,6.9+i*.4,-6],[-5+dx,6.9+i*.4,.25],[-5+dx,5.2,.25],[-5+dx,4.65,.25]],0x2f3a39,.035,.4);
 for(const z of [-10,9])fence(fixed,0,z,55);
 const hauler=makeHeavyHaul(parent);
 batch(fixed);sign(parent,'TRANSFORMERS ARE SPECIALISED INFRASTRUCTURE','CONDITIONAL DAMAGE · REPLACEMENT MAY TAKE TIME',0,9,-10,29);
 const engineer=makeActor(parent,'transformer-technician',{x:1,z:1,start,end,action:'work',hat:'cap',color:0xbb975c,
  walk:[[0,2,1],[start,2,1],[start+4,1,1],[400,1,1]]});
 const neutral=groundConnection(parent,-5,0),flow=currentMarkers(parent,neutral,C.gold,12,.08);
 return {kind:'transformer',actors:[engineer],focus:[0,3,1],update(t,p){flow(t);engineer.update(t);const transport=hauler.update(p);return {specialisedReplacement:true,transport};}};
}
