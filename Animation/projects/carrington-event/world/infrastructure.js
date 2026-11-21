import {T,group,box,ball,tube,segment,material,batch,base,building,backdrop,lamp,tree,wire,
 C,glow,curve,currentMarkers,sign,ring,label,fence,staticLayer,table} from './common.js';
import {makeActor} from './history.js';
import {makeEarth,aurora} from './astronomy.js';
import {clamp,mix,TAU,seedRandom} from '../engine/math.js';
import {traffic,vehicle} from './vehicles.js';
import {GRID_PHASES} from './spatial.js';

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
 r.userData.terminals={hv:[-1.25,0,1.25].map(dx=>[x+dx,4.65,z+.25]),lv:[-1.25,0,1.25].map(dx=>[x+dx,2.4,z-1.8]),neutral:[x-2.32,1.2,z+1]};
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
 backdrop(fixed,{modern:true,span:90,z:-25});
 for(const x of [-36,-12,12,36])pylon(fixed,x,-12,13);
 const paths=[];
 for(let i=0;i<3;i++)for(const dz of GRID_PHASES){
  paths.push(wire(fixed,[-36+i*24,11,-12+dz],[-12+i*24,11,-12+dz],0x2b3535,1.1).curve);
 }
 const left=transformer(fixed,-7,0,{cutaway:true});transformer(fixed,9,-2);
 const feederPaths=GRID_PHASES.map((dz,i)=>curve(fixed,[[-12,11,-12+dz],[-12+i*1.25,8,-5+i],[-8.25+i*1.25,4.65,.25]],0x363d39,.035).curve);
 for(const [i,dz] of GRID_PHASES.entries())curve(fixed,[[12,11,-12+dz],[12-i*1.2,7.2,-7+i],[7.75+i*1.25,4.65,-1.75]],0x363d39,.035);
 for(const [i,a] of left.userData.terminals.lv.entries())curve(fixed,[a,[a[0],2,-4-i*.4],[a[0],.1,-5-i*.4],[32,.1,-5-i*.4]],0x657876,.035);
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
export function makeCity(parent,{start,end,quebec=false,services=false,windows:timeWindows=[]}){
 base(parent,102,65,0x354b57);
 const fixed=group(parent),rng=seedRandom(1989);
 box(fixed,0x263640,[0,.03,0],[98,.08,8]);
 // Cross street joins the main road at the east district, not through traffic actors.
 for(let x=-44;x<44;x+=5)box(fixed,C.cream,[x,.084,0],[2,.014,.09]);

 const windows=[];
 for(let i=0;i<5;i++)windows.push(glow(0xffdc98,.85));
 for(let x=-40,k=0;x<=40;x+=10,k++)for(const z of [-13,-26]){
  if(Math.abs(x)<3)continue;
  building(fixed,{x,z,w:7,h:7+rng()*12,d:7,color:[0x354d66,0x607283,0x405c71][k%3],modern:true,windows:windows[k%5]});
 }
 for(let x=-42;x<=42;x+=12)lamp(fixed,x,5,true);
 const hospital=building(fixed,{x:-22,z:-2,w:9,h:5,d:6,color:0x557d87,modern:true,windows:glow(0xa4e8db,.8)});
 label(hospital,'HOSPITAL · BACKUP POWER',[0,4,3.1],8,.6,{background:'#254b50',color:'#f4f0d4'});
 box(hospital,0xd67f6a,[0,5.6,0],[1.5,.25,.3]);box(hospital,0xd67f6a,[0,5.6,0],[.3,1.5,.3]);
 const pump=group(fixed,[17,0,-6]);
 for(const x of [-1.5,1.5])for(const z of [-1.5,1.5])segment(pump,C.iron,[x,0,z],[x,6,z],.08);
 tube(pump,0x91aaa5,[0,7,0],2,2.5);tube(pump,0x77918f,[0,8.3,0],2.08,.13);
 segment(pump,C.iron,[2,0,0],[2,7,0],.16);label(pump,'WATER',[0,7,2.03],2.8,.55);
 const bank=building(fixed,{x:32,z:-2,w:8,h:5,d:6,color:0x7f7d71,modern:true,windows:windows[3]});label(bank,'FINANCE',[0,4,3.1],5,.5);
 // Communications mast and bus platform, separate from overhead grid mechanisms.
 const mast=group(fixed,[29,0,-17]);segment(mast,C.iron,[0,0,0],[0,22,0],.13);
 for(let y=12;y<22;y+=2.7){const d=ball(mast,0xb0bfc2,[.3,y,0],[.7,.8,.15]);d.rotation.y=.4;}
 const sub=transformer(fixed,13,-9);batch(fixed);
 const sky=aurora(parent,180,[0,30,-65]);
 const cars=traffic(parent);
 const warning=label(parent,'RECONSTRUCTION · NOT REAL TIME',[0,6,5],11,.6,{background:'#233a4a',color:'#ffc78e'});
 warning.visible=quebec;
 sign(parent,quebec?'QUÉBEC · 13 MARCH 1989':services?'ELECTRICITY SUPPORTS MODERN LIFE':'MODERN NETWORKS · CONDITIONAL RISK',
  quebec?'≈90 SECONDS TO COLLAPSE · ≈6 MILLION PEOPLE · ≈9 HOURS':services?'WATER · TRANSPORT · HEALTH · COMMUNICATION · FINANCE':'NOT A PREDICTION OF UNIVERSAL FAILURE',0,24,-20,38);
 const actors=[];
 for(let i=0;i<5;i++)actors.push(makeActor(parent,`city-${start}-${i}`,{x:i*5-10,z:6,start,end,action:'idle',color:[0x5b8b8e,0xad8a77,0x706d92][i%3],walk:[[0,i*5-13,6],[start,i*5-13,6],[start+12,i*5-5,6],[400,i*5-5,6]]}));
 return {kind:'city',actors,focus:[0,7,-5],update(t,p){
  const active=timeWindows.find(s=>t>=s.start&&t<s.end);
  const progress=active?clamp((t-active.start)/(active.end-active.start)):0;
  const dark=active?.id==='quebec'?clamp((progress-.28)/.45):active?.id==='services'?.4:0;
  windows.forEach((mat,i)=>{const lit=dark<i/6+.14;mat.emissiveIntensity=lit?.85:.015;mat.color.setHex(lit?0xf0ca88:0x172a39);});
  cars.update(t);cars.fleet.forEach(v=>v.root.position.y=.071);
  actors.forEach(a=>a.update(t));sky.update(t);return {blackoutFraction:dark,hospitalBackupVisible:true};
 }};
}
export function makeTransformerStage(parent,{start,end}){
 base(parent,66,36,0x4a5f61);const fixed=group(parent);
 transformer(fixed,-5,0,{cutaway:true});transformer(fixed,10,-4);
 label(fixed,'ISOLATED SPARE',[10,5.4,-3.7],5,.4);
 for(const x of [-20,20])pylon(fixed,x,-12,11);
 for(const dz of GRID_PHASES)wire(fixed,[-20,9,-12+dz],[20,9,-12+dz],0x293739,1.1);
 for(const [i,dx] of [-1.25,0,1.25].entries())curve(fixed,[[-20,9,-12+GRID_PHASES[i]],[-12+i,7,-7+i],[-5+dx,4.65,.25]],0x2f3a39,.035);
 for(const z of [-10,9])fence(fixed,0,z,55);
 // Heavy-haul trailer with many axles; the replacement cannot be a handheld prop.
 const trailer=group(fixed,[11,0,5]);box(trailer,C.red,[0,.65,0],[12,.4,3.2]);
 for(let x=-4.8;x<5;x+=1.2)for(const z of [-1.5,1.5]){const w=tube(trailer,0x202d33,[x,.36,z],.36,.2);w.rotation.x=Math.PI/2;}
 box(trailer,0xa7b8ae,[0,2.2,0],[4,2.6,2.5]);
 for(let i=-3;i<=3;i++)box(trailer,0x4d6667,[i*.5,2.2,1.3],[.08,2.4,.3]);
 const tractor=vehicle(parent,{color:0xa96e57});tractor.root.position.set(20,.03,5);
 for(const x of [8.7,13.3])for(const z of [3.6,6.4])segment(fixed,C.gold,[x,.9,z],[11,3.6,5],.035);
 batch(fixed);sign(parent,'TRANSFORMERS ARE SPECIALISED INFRASTRUCTURE','CONDITIONAL DAMAGE · REPLACEMENT MAY TAKE TIME',0,9,-10,29);
 const engineer=makeActor(parent,'transformer-technician',{x:1,z:3,start,end,action:'work',hat:'cap',color:0xbb975c,
  walk:[[0,-1,6],[start,-1,6],[start+4,1,3],[400,1,3]]});
 const neutral=groundConnection(parent,-5,0),flow=currentMarkers(parent,neutral,C.gold,12,.08);
 return {kind:'transformer',actors:[engineer],focus:[0,3,1],update(t,p){flow(t);engineer.update(t);return {specialisedReplacement:true};}};
}
