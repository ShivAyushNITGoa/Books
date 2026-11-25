import {harbourWater,quayDetail} from './marine-detail.js';
import {enclosedRoom,deskAccessories} from './architecture.js';
import {TELEGRAPH_PORTS,routedCable,wallFeedthrough} from './electrical.js';
import {merchantShip} from './ships.js';
import {T,group,box,ball,tube,segment,label,material,batch,base,table,building,backdrop,lamp,tree,wire,pole,
 chair,C,glow,curve,currentMarkers,sign,fence,staticLayer} from './common.js';
import {Actor} from '../cast/actor.js';
import {clamp,mix,smooth,TAU,seedRandom} from '../engine/math.js';
import {aurora} from './astronomy.js';

export function makeActor(parent,id,{x=0,z=0,color=0x426d7d,hat=null,glasses=false,facing=0,start=0,end=400,action='idle',walk=null,scale=1,seated=false}={}){
 const route=walk||[[0,x,z],[400,x,z]];
 return new Actor(parent,{id,role:'operator',color,hair:0x584033,hat,glasses,facing,route,scale,seated,
 actions:[{start,end,kind:action}]});
}
function room(parent,title,subtitle){
 base(parent,42,25,0x6e726f);
 const r=group(parent);

 box(r,0x344c59,[0,.8,-5.6],[20,1.6,.25]);box(r,0x344c59,[0,5.925,-5.6],[20,1.35,.25]);
 for(const [x,w] of [[-8.7,2.6],[0,9.2],[8.7,2.6]])box(r,0x344c59,[x,3.425,-5.6],[w,3.65,.25]);
 for(const x of [-9.7,-5,0,5,9.7])box(r,C.wood,[x,3.3,-5.4],[.1,6.6,.1]);
 box(r,C.cream,[0,.25,-5.37],[20,.2,.12]);
 for(const x of [-6,6]){
  for(const side of [-1,1])box(r,C.wood,[x+side*1.35,3.5,-5.4],[.1,3.5,.18]);for(const y of [1.75,5.25])box(r,C.wood,[x,y,-5.4],[2.8,.10,.18]);
  box(r,new T.MeshStandardMaterial({color:title==='RICHARD CARRINGTON'?0x94b6c1:0x18334a,transparent:true,opacity:.24,roughness:.15,depthWrite:false}),[x,3.5,-5.56],[2.6,3.4,.035]);
  box(r,C.cream,[x,3.5,-5.23],[2.5,.09,.055]);box(r,C.cream,[x,3.5,-5.23],[.09,3.2,.055]);
 }
 enclosedRoom(parent,{kind:'period'});officeDetail(r,title);batch(r);label(parent,title,[0,5.65,-5.12],7,.48,{background:"#243c46",color:"#ddc89e"});
}
function officeDetail(r,title){
 for(const side of [-1,1]){
  box(r,0x4c6267,[side*9.9,1.6,-3.8],[.2,3.2,3.6]);
  box(r,0x967956,[side*9.78,.72,-3.8],[.07,1.3,3.5]);
  for(const z of [-5.4,-3.9,-2.2])box(r,C.wood,[side*9.7,1.1,z],[.08,2.1,.05]);
 }
 // Panelled dado, skirting, picture rail, framed telegram notices.
 box(r,0x6a6352,[0,.8,-5.23],[19.3,1.3,.08]);
 for(const x of [-9,-7.8,-4.4,-3.2,-2,0,2,3.2,4.4,7.8,9])box(r,C.wood,[x,.8,-5.14],[.04,1.3,.04]);
 for(const y of [.12,1.49,5.03,6.3])box(r,0xbeab84,[0,y,-5.16],[19.5,.09,.10]);
 box(r,C.wood,[8.6,1.55,-5.07],[1.5,3.1,.14]);
 box(r,0x3c5156,[8.6,2.1,-4.98],[1.12,1.45,.035]);ball(r,C.gold,[9.08,1.35,-4.93],.045);
 for(const x of [-7.8,-4.3]){
  box(r,0x74573d,[x,1.05,-4.15],[1.6,2.1,1.5]);
  for(let j=0;j<5;j++){box(r,0x97714e,[x,.3+j*.38,-3.37],[1.43,.32,.07]);box(r,C.gold,[x,.31+j*.38,-3.32],[.23,.04,.04]);}
  for(let k=0;k<4;k++)box(r,0xddd0aa,[x-.42+k*.26,2.2,-4.1],[.20,.15+.07*k,.9]);
 }
 const shelf=group(r,[-2.3,2.9,-5]);box(shelf,C.wood,[0,0,0],[2.3,1.3,.3]);
 for(let j=0;j<2;j++)for(let k=0;k<5;k++){box(shelf,0x332c25,[-.92+k*.46,-.32+j*.63,.18],[.4,.51,.04]);box(shelf,0xc5b892,[-.92+k*.46,-.48+j*.63,.22],[.32,.13,.06]);}
 // A wall clock has modeled hands rather than a screen-space readout.
 const clock=group(r,[3,4.15,-5.02]);const face=tube(clock,0xe3d5b4,[0,0,0],.50,.08);face.rotation.x=Math.PI/2;
 for(let k=0;k<12;k++){const a=k*Math.PI/6;box(clock,C.iron,[Math.sin(a)*.40,Math.cos(a)*.40,.055],[.025,.065,.025]);}
 segment(clock,C.iron,[0,0,.07],[.23,.13,.07],.018);segment(clock,C.iron,[0,0,.075],[-.05,.32,.075],.014);
 // Dispatch bench, bound ledgers, ink and an oil desk lamp.
 table(r,5.2,-3.4,3.5,1,1.0);
 for(let j=0;j<4;j++)box(r,[0x5e6b58,0x805f4a,0x6f7886][j%3],[4.3+j*.47,1.14,-3.4],[.4,.15,.7]);
 box(r,0x83765d,[-7,.024,0],[4.0,.02,2.0]);
 if(title!=='RICHARD CARRINGTON')for(const x of [-1.55]){tube(r,C.gold,[x,1.18,.8],.16,.08);tube(r,C.gold,[x,1.45,.8],.035,.5);ball(r,0xe0c38d,[x,1.72,.8],[.22,.17,.22]);}
}
export function telegraph(parent,x,z){
 const root=group(parent,[x,0,z]);table(root,0,.9,3.8,1.2);
 const fixed=group(root);
 box(fixed,0xc9a16b,[.18,1.15,.75],[.54,.07,.45]);
 for(const a of [-.17,.48])tube(fixed,C.gold,[a,1.21,.8],.04,.1);
 const key=group(root,[.18,1.21,.83]);
 box(key,C.iron,[0,0,-.08],[.08,.055,.38]);ball(key,0x202c32,[0,.025,-.23],[.105,.06,.07]);
 // Electromagnet, paper reel and separate cylindrical cells make the apparatus legible.
 for(const dx of [-.65,-.4])tube(fixed,C.iron,[dx,1.26,1.0],.085,.24);
 box(fixed,C.gold,[-.52,1.42,1.0],[.45,.05,.15]);
 const reel=tube(fixed,C.cream,[-1.08,1.4,1.03],.23,.36);reel.rotation.z=Math.PI/2;
 box(fixed,C.cream,[-.8,1.17,.55],[.55,.015,.25]);
 for(let i=0;i<13;i++)box(fixed,C.iron,[-1+i*.032,1.181,.55],[i%3===0?.02:.009,.005,.025]);
 const battery=group(root,[1.17,0,.94]);
 for(const dx of [-.19,.19]){
  tube(battery,0x8caa9a,[dx,1.36,0],.13,.48);tube(battery,C.wood,[dx,1.61,0],.14,.04);
  for(const side of [-1,1])tube(battery,side<0?C.gold:C.iron,[dx+side*.045,1.68,0],.017,.13);
 }
 curve(fixed,[[1.025,1.68,.94],[1.16,1.77,.94],[1.315,1.68,.94]],C.gold,.018);
 const batteryCable=curve(root,[[.48,1.21,.8],[.74,1.3,.76],[.935,1.68,.94]],C.red,.018).mesh;
 const cutLead=group(root,[.74,1.3,.76]);segment(cutLead,C.red,[0,0,0],[.28,.15,.15],.018);
 curve(fixed,[[-.4,1.3,1],[-.3,1.25,.8],[-.17,1.21,.8]],C.gold,.018);
 wallFeedthrough(root);
 const lineWire=routedCable(root,[TELEGRAPH_PORTS.inside,[-2.4,5,-4.7],[-2.4,1.38,-4.7],[-2.4,1.38,.5],[-1.2,1.26,1],TELEGRAPH_PORTS.instrument],0x745d42,.022,.30);
 const pulses=currentMarkers(root,lineWire.curve,C.cyan,7,.042);
 const earthWire=curve(root,[[1.405,1.68,.94],[1.72,1,.94],[1.8,.07,1.9]],0xc9a16b,.023);
 for(let i=0;i<3;i++)box(fixed,C.gold,[1.8,.06,1.9+i*.09],[.45-i*.11,.03,.025]);
 batch(fixed);
 const sparks=[];
 for(let i=0;i<12;i++)sparks.push(ball(root,glow(0xffd897,3),[0,0,0],.025));
 const flame=ball(root,glow(0xff8845,1.8),[-.85,1.3,.62],[.07,.23,.07]);
 return {root,key,update(t,{disconnected=false,sparking=false,fire=false,working=true}={}){
  key.rotation.x=working?Math.sin(t*13)*.085:0;
  batteryCable.visible=!disconnected;cutLead.visible=disconnected;cutLead.rotation.z=-.8;
  pulses(t);flame.visible=fire;flame.scale.y=.2+Math.abs(Math.sin(t*9))*.17;
  sparks.forEach((o,i)=>{const u=((t*2+i/12)%1);o.visible=sparking&&u<.6;o.position.set(.18+Math.sin(i*2.4)*u*.5,1.25+u*(.5+i%3*.15),.6+Math.cos(i*2.1)*u*.4);});
  return {batteryConnected:!disconnected,lineConnected:true,earthReturnConnected:true,working};
 }};
}
export function makeTelegraphStage(parent,{start,end,id='boston',cityName='BOSTON',windows=[]}){
 room(parent,cityName+' · TELEGRAPH OFFICE','2 SEPTEMBER 1859 · LINE / EARTH-RETURN CIRCUIT');
 const machine=telegraph(parent,0,0);
 const actor=makeActor(parent,'operator-'+id,{x:0,z:0,color:id==='portland'?0x966e70:0x497582,hat:id==='portland'?'cap':null,glasses:id!=='portland',start:0,end:400,action:'telegraph',seated:true});
 chair(parent,0,0);
 // Battery source is bypassed after removal, NOT a break in the line/earth loop.
 const bypass=curve(parent,[[.48,1.21,.8],[.64,1.16,1.18],[1.72,1,.94]],C.gold,.019).mesh;
 const open=group(parent); // Physical bypass and disconnected lead show the state without an editorial banner.
 return {kind:'telegraph',actors:[actor],focus:[0,2,0],update(t,p){
  const cold=windows.find(w=>w.id==='cold-open'),battery=windows.find(w=>w.id==='battery-free'),network=windows.find(w=>w.id==='long-wires');
  const np=network?(t-network.start)/(network.end-network.start):-1,networkEffects=np>.63&&np<.88;
  const disconnected=Boolean((cold&&t>cold.start+3.4&&t<cold.end)||(battery&&t>=battery.start));
  const shock=(cold&&t>cold.start+.8&&t<cold.start+2.3)||(networkEffects&&np>.7&&np<.79);
  const sparking=Boolean(cold&&t>cold.start&&t<cold.start+2.5)||networkEffects&&np<.74;
  const circuits=[machine.update(t,{disconnected,sparking,fire:networkEffects&&np>.79,working:true})];
  bypass.visible=disconnected;open.visible=disconnected;
  actor.definition.actions[0].kind=shock?'shock':disconnected?'telegraph':'telegraph';actor.update(t);
  return {circuits,disconnected,cityName,earthReturnConnected:true};
 }};
}
function projectionTexture(strength){
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
 x.fillStyle='#cbb785';x.fillRect(0,0,512,512);x.fillStyle='#edcb6c';x.beginPath();x.arc(256,256,210,0,TAU);x.fill();
 const rng=seedRandom(1859);
 for(let i=0;i<19;i++){x.fillStyle='#574532';x.beginPath();x.ellipse(210+rng()*110,190+rng()*75,2+rng()*8,2+rng()*5,-.3,0,TAU);x.fill();}
 if(strength>0){x.shadowColor='white';x.shadowBlur=20*strength;x.fillStyle='white';for(const dx of [-26,26]){x.beginPath();x.ellipse(254+dx,220,22,8,-.5,0,TAU);x.fill();}}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
export function makeObservatory(parent,{start,end}){
 room(parent,'RICHARD CARRINGTON','REDHILL, ENGLAND · 1 SEPTEMBER 1859');
 const fixed=group(parent);
 // Mechanically supported solar-projection refractor; optical axis runs
 // objective -> eyepiece -> screen, never an unrelated floating cone.
 const objective=[-3.55,3.90,-3.76],eyepiece=[-1.25,2.90,-1.60],screen=[-.1,2.40,-.52];
 const axis=new T.Vector3(...eyepiece).sub(new T.Vector3(...objective)),mid=new T.Vector3(...objective).add(new T.Vector3(...eyepiece)).multiplyScalar(.5);
 const telescope=group(fixed,mid.toArray());telescope.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize());
 tube(telescope,0xb49b67,[0,0,0],.20,axis.length());
 for(const side of [-1,1]){tube(telescope,C.iron,[0,side*axis.length()/2,0],side<0?.24:.13,.13);tube(telescope,C.gold,[0,side*(axis.length()/2-.2),0],.215,.05);}
 // Objective has a recessed lens and a closed rim; focus rack and mount cradle.
 const lens=tube(telescope,new T.MeshStandardMaterial({color:0x759da7,metalness:.5,roughness:.16}),[0,-axis.length()/2-.07,0],.185,.012);
 box(telescope,C.iron,[.18,.65,0],[.08,.65,.10]);tube(telescope,C.gold,[.25,.65,0],.09,.09).rotation.z=Math.PI/2;
 tube(fixed,C.iron,[-2.4,1.35,-2.68],.10,2.7);
 segment(fixed,C.iron,[-2.4,2.65,-2.68],mid.toArray(),.12);
 for(let i=0;i<3;i++){const a=i/3*TAU;segment(fixed,C.wood,[-2.4,1.65,-2.68],[-2.4+Math.cos(a)*1.05,.06,-2.68+Math.sin(a)*1.05],.055);}
 table(fixed,1.3,1.15,3.4,1.6);
 deskAccessories(fixed,{x:1.7,z:1.05});
 for(let i=0;i<7;i++)ball(fixed,0x5a5146,[1.75+Math.sin(i*5)*.18,1.211,1.08+Math.cos(i*3)*.15],[.018,.003,.015]);
 const frame=group(fixed,[-.1,2.4,-.6]);box(frame,C.wood,[0,0,0],[2.5,2.5,.13]);
 for(const x of [-1.1,1.1]){segment(fixed,C.wood,[x,1.14,-.64],[x,.05,-1.15],.045);segment(fixed,C.wood,[x,1.14,-.64],[x,.05,.10],.045);}
 segment(fixed,C.wood,[-1.1,.55,-.85],[1.1,.55,-.85],.04);
 // Wall chart, bound observation books, brass timepiece and storage cabinet.
 box(fixed,C.wood,[-6,1.2,4.4],[2.1,2.4,1.2]);
 for(let j=0;j<6;j++){box(fixed,0x6c7a6b,[-6.7+j*.27,2.58,4.4],[.22,.33,.78]);}
 box(fixed,0x384f58,[6.7,3.4,-5.05],[2.5,1.6,.06]);
 for(let j=0;j<8;j++)segment(fixed,0xa6bba7,[5.6,2.85+j*.14,-5],[7.7,2.85+j*.14,-5],.008);
 batch(fixed);
 const disk=new T.Mesh(new T.PlaneGeometry(2.3,2.3),new T.MeshBasicMaterial({map:projectionTexture(0)}));disk.position.set(...screen);parent.add(disk);
 const brightMap=projectionTexture(1),normalMap=disk.material.map;
 const beamLength=new T.Vector3(...screen).distanceTo(new T.Vector3(...eyepiece));
 const beam=new T.Mesh(new T.CylinderGeometry(.01,.45,beamLength,24,1,true),new T.MeshBasicMaterial({color:0xf5e8b1,transparent:true,opacity:.035,side:T.DoubleSide,depthWrite:false}));
 beam.position.copy(new T.Vector3(...screen).add(new T.Vector3(...eyepiece)).multiplyScalar(.5));beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...eyepiece).sub(new T.Vector3(...screen)).normalize());parent.add(beam);
 const actor=makeActor(parent,'carrington',{x:1.3,z:0,glasses:true,color:0x5b647e,start,end,action:'sketch',seated:true});
 chair(parent,1.3,0);
 const assistant=makeActor(parent,'observatory-assistant',{x:-5,z:-1,color:0x8a7168,start,end,action:'work'});
 // Safe projected observation is explained by the narration and production notes.
 return {kind:'observatory',actors:[actor,assistant],focus:[-.4,2.5,0],update(t,p){
  const bright=p>.44;disk.material.map=bright?brightMap:normalMap;
  actor.definition.actions[0].kind=bright?(p<.62?'shock':'sky'):'sketch';actor.update(t);assistant.update(t);
  return {projectedObservation:true,brightPatches:bright?2:0};
 }};
}
export function makeHarbour(parent,{start,end,final=false}){
 base(parent,82,46,0x384d57);
 const fixed=group(parent);
 const water=harbourWater(parent);quayDetail(fixed);
 for(let i=0;i<20;i++)box(fixed,i%2?0x273f4b:0x60757a,[-38+i*4,.02,4],[3.94,.07,13]);
 for(const x of [-30,-20,-10,0,10,20,30]){
  fence(fixed,x,-4,8);lamp(fixed,x,3);const palm=tree(fixed,x+3,7.5,x+80,true);palm.scale.y=1.35;
 }
 for(let i=0;i<5;i++)building(fixed,{x:-28+i*13,z:12,w:6,h:4+i%2*2,d:5,color:[0x9e7463,0x647d86,0xa1906f][i%3]});
 // Station-built hulls, decks, cabins, rigging and sewn/billowed sails.
 for(let i=0;i<5;i++){
  const x=-30+i*15,z=-14-i%2*7;
  merchantShip(fixed,{position:[x,.05,z],length:9.5+i%3,beam:2.5+i%2*.2,masts:i%2?1:2,angle:(i%3-1)*.10,color:[0x665342,0x53625b,0x6b4f3f][i%3]});
  // Mooring lines visibly terminate at the hull and quay bollards.
  curve(fixed,[[x+3,.65,z+1.1],[x+2,.35,(z-3)/2],[x,.45,-3.1]],0x857b5b,.025);
 }
 batch(fixed);
 const sky=aurora(parent,2200,[0,350,-1700]);sky.root.scale.y=30;
 const actors=[];
 for(let i=0;i<7;i++){
  const x=[-15,-11.5,-6,-2,2,6,12][i];actors.push(makeActor(parent,`aurora-${start}-${i}`,{x,z:1.5,hat:i%3===0?'cap':null,color:[0x447a86,0x9b7779,0xa58e62][i%3],start:start+5+i*.3,end,action:'sky',
   walk:[[0,x,8],[start,x,8],[start+5+i*.3,x,1.5],[400,x,1.5]],facing:Math.PI}));
 }
 sign(parent,final?'BEAUTY. POWER. VULNERABILITY.':'AURORAS REPORTED IN THE TROPICS',final?'THE EARTH SURVIVES · OUR SYSTEMS NEED PREPARATION':'NIGHT OF 1–2 SEPTEMBER 1859 · STYLISED HARBOUR',0,6.5,-9,20);
 return {kind:'harbour',actors,focus:[0,6,-6],update(t,p){sky.update(t);water.update(t);actors.forEach(a=>a.update(t));return {aurora:true,night:true};}};
}
export function makeTelegraphNetwork(parent,{start,end}){
 base(parent,90,44,0x58605e);
 const fixed=group(parent);backdrop(fixed,{span:80,z:-17});
 box(fixed,0x555d60,[0,-.005,0],[87,.07,8]);
 for(let x=-38;x<=38;x+=9.5){pole(fixed,x,-3);lamp(fixed,x+3,5);}
 const cables=[];
 for(let x=-38;x<37;x+=9.5)for(const dx of [-.7,0,.7])cables.push(wire(fixed,[x+dx,5.8,-3],[x+9.5+dx,5.8,-3],C.iron,.55).curve);
 building(fixed,{x:-21,z:-9,w:8,h:6,d:5});building(fixed,{x:21,z:-9,w:8,h:6,d:5,color:0x8b7b61});
 batch(fixed);sign(parent,'LONG WIRES · CONNECTED CITIES','CHANGING MAGNETIC FIELD → INDUCED CURRENT',0,9,-9,20);
 const flow=cables.filter((_,i)=>i%3===0).map(c=>currentMarkers(parent,c,C.cyan,5,.075));
 const apparatus=telegraph(parent,0,2);
 const actor=makeActor(parent,'line-inspector',{x:0,z:2,start,end,action:'sky',hat:'cap',walk:[[0,-12,1.4],[start,-12,1.4],[start+8,0,1.4],[start+10,0,2],[400,0,2]]});
 return {kind:'network',actors:[actor],focus:[0,3.5,-3],update(t,p){flow.forEach(f=>f(t));actor.definition.actions[0].kind=p>.6&&p<.82?'shock':'telegraph';
  const circuit=apparatus.update(t,{sparking:p>.48&&p<.85,fire:p>.68&&p<.8});actor.update(t);return {longConductors:true,induction:p>.3,circuit};}};
}
