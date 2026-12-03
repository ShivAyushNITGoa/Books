import{T,mat,mesh,box,ball,rod,batch,arrow}from'./geometry.js';
import{fighter}from'./fighter.js';
import{clamp,smooth}from'../direction.js';
// A deliberately identified electromagnetic example, not a universal carrier
// mechanism. Electrical energy -> travelling stator field -> induction plate
// -> neck through slot -> deck shuttle -> launch bar -> aircraft.
export function launchSystem(){
 const scene=new T.Scene();scene.background=new T.Color(0x0a2438);scene.add(new T.HemisphereLight(0xe5f5ff,0x203547,2.7));const key=new T.DirectionalLight(0xffdfb1,3.5);key.position.set(10,25,18);scene.add(key);const rim=new T.DirectionalLight(0x7cdbe6,2.0);rim.position.set(-18,8,-15);scene.add(rim);
 const fixed=new T.Group();scene.add(fixed);const deck=mat(0x405d6e,.84),steel=mat(0x9cb4c1,.38,.65),dark=mat(0x193848,.65,.3),copper=mat(0xb87e46,.40,.6),gold=mat(0xffbc65,.4,.4),ivory=mat(0xe2e9e3,.52,.3);
 const deckY=3.8,runStart=-10,runEnd=12;
 for(const s of[-1,1]){
  box(fixed,deck,[0,deckY-.20,s<0?-3.65:1.15],[36,.40,s<0?6.8:1.8]);
  box(fixed,steel,[0,deckY+.025,s*.34],[36,.07,.15]);
  box(fixed,dark,[0,-1.45,s*2.8],[37,.55,.55]);
  box(fixed,steel,[0,1.43,s*1.50],[36,.18,.17]);
  for(let x=-16;x<=16;x+=4){if(s<0||Math.abs(x)>=16)rod(fixed,steel,[x,-1.3,s*2.8],[x,3.55,s*3.3],.11);box(fixed,steel,[x,-.72,s*1.1],[.17,.2,4.5]);}
  for(let x=-16;x<=16;x+=2){box(fixed,gold,[x,deckY+.03,s*1.2],[.95,.026,.12]);for(const z of[s*.6,s*1.8])ball(fixed,steel,[x,deckY+.065,z],[.045,.025,.045]);}
 }
 // Near-side service/deck strip is surgically removed for this section; deck
 // rails beneath both main-wheel paths are retained as real support surfaces.
 const sectionPanel=new T.Group();scene.add(sectionPanel);box(sectionPanel,deck,[0,deckY-.2,5.3],[25,.40,3.5]);
 // End-of-stroke guide and service access details, not an invented rubber band.
 for(const x of[-17,17]){box(fixed,steel,[x,1.0,0],[.4,3.2,4.3]);for(const z of[-1.7,1.7])box(fixed,gold,[x,1.2,z],[.45,1.2,.15]);}
 const segments=[];
 for(let i=0;i<19;i++){
  const x=-15.3+i*1.7,m=new T.MeshStandardMaterial({color:0x56757e,roughness:.43,metalness:.55,emissive:0x13cddb,emissiveIntensity:0});
  box(fixed,dark,[x,.05,0],[1.40,.40,3.5]);
  for(const s of[-1,1]){box(fixed,m,[x,.65,s*.89],[1.32,.75,.48]);for(let j=0;j<5;j++)box(fixed,copper,[x-.50+j*.25,.68,s*1.17],[.09,.58,.16]);}
  box(fixed,m,[x,1.06,0],[1.32,.10,1.55]);segments.push({x,m});
 }
 const shuttle=new T.Group();scene.add(shuttle);
 // The under-deck plate, vertical neck and top shoe are one rigid moving body.
 const armature=box(shuttle,steel,[0,1.36,0],[2.25,.28,2.30]);
 for(const z of[-1.55,1.55]){box(shuttle,dark,[0,1.94,z],[2.2,.38,.32]);for(const x of[-.75,.75]){const w=mesh(shuttle,new T.CylinderGeometry(.17,.17,.15,14),steel,[x,1.70,z]);w.rotation.x=Math.PI/2;}}
 box(shuttle,steel,[0,2.65,0],[.33,2.30,.32]);box(shuttle,gold,[0,3.91,0],[1.60,.19,.86]);
 for(const z of[-.35,.35]){box(shuttle,steel,[.02,4.07,z],[.55,.28,.12]);ball(shuttle,dark,[.03,4.08,z*1.2],[.07,.07,.035]);}
 const latch=new T.Group();latch.position.set(.10,4.03,0);shuttle.add(latch);box(latch,steel,[0,.13,0],[.18,.38,.80]);
 const aircraft=fighter(scene);aircraft.root.position.set(runStart-5.15,deckY,0);
 // Separate generic power-storage and converter housings. Rotating disks
 // represent stored mechanical energy, not a battery icon or pressure cylinder.
 const energy=new T.Group();scene.add(energy);const rotors=[];
 for(let i=0;i<3;i++){
  const x=-15+i*2.7;box(energy,dark,[x,-.95,6.3],[2.3,.55,3]);const shell=mesh(energy,new T.CylinderGeometry(1.12,1.12,1.65,28,1,true),steel,[x,.4,6.3]);shell.rotation.x=Math.PI/2;
  const rotor=new T.Group();rotor.position.set(x,.4,7.18);energy.add(rotor);mesh(rotor,new T.CircleGeometry(.96,28),dark);for(let j=0;j<8;j++){const a=j*Math.PI/4;rod(rotor,copper,[0,0,.03],[Math.cos(a)*.82,Math.sin(a)*.82,.03],.055);}rotors.push(rotor);
  rod(energy,steel,[x,1.5,6.4],[x,1.8,6.4],.06);
 }
 box(energy,dark,[-4.8,.25,6.3],[3.4,3.6,2.3]);for(let i=0;i<7;i++)box(energy,steel,[-4.8,-.65+i*.31,7.50],[2.7,.07,.025]);
 for(const z of[7.50,5.10])box(energy,gold,[-4.8,1.5,z],[1.9,.15,.05]);
 const cableCurve=new T.CatmullRomCurve3([[-10,.1,6.3],[-7,.1,6.3],[-5,.1,6.3],[-2,-.6,5.1],[-2,-.65,2.9],[-11,-.65,1.5]].map(p=>new T.Vector3(...p)));
 mesh(energy,new T.TubeGeometry(cableCurve,52,.095,8,false),copper);const packets=[];const glow=new T.MeshBasicMaterial({color:0x6bf3f3});for(let i=0;i<8;i++)packets.push(ball(scene,glow,[0,0,0],[.14,.14,.14]));
 const force=arrow(shuttle,0x6bf3f3,[-.5,1.90,2.1],[2.8,1.90,2.1],.08);
 const pull=arrow(shuttle,0xffca76,[-.4,4.85,1.0],[3.1,4.85,1.0],.065);
 const brake=new T.Group();scene.add(brake);for(let x=13.3;x<17;x+=.55)for(const z of[-1.3,1.3])box(brake,copper,[x,.70,z],[.16,.65,.28]);
 for(const r of rotors)r.removeFromParent();batch(energy);for(const r of rotors){energy.add(r);batch(r);}
 for(const o of[latch,force,pull,armature])o.removeFromParent();batch(shuttle);for(const o of[latch,force,pull,armature])shuttle.add(o);batch(latch);batch(fixed);
 const anchors={storage:new T.Vector3(-12,.8,7.3),converter:new T.Vector3(-4.8,1.8,7.5),stator:new T.Vector3(-1,.8,1.2),armature:new T.Vector3(0,1.4,1.2),shuttle:new T.Vector3(0,4.0,.4),bar:new T.Vector3(-.8,4.5,.4)};
 let state={};
 function update(t,phase='overview'){
  let u=0;if(phase==='drive')u=clamp((t-24.9)/3.1);if(phase==='launch')u=clamp((t-37.89)/3.12);if(phase==='release')u=1;
  let x=runStart+(runEnd-runStart)*u*u,depart=phase==='release'?smooth(42.5,43.3,t):0;
  if(phase==='recap'){u=.50;x=runStart+(runEnd-runStart)*.25;}
  shuttle.position.x=x;
  const coupled=phase==='drive'||phase==='launch'||phase==='release'||phase==='recap',closing=phase==='couple'?smooth(34.5,35.8,t):coupled?1:0;
  latch.rotation.z=-.9*(1-closing);aircraft.root.position.set(x-5.15+depart*15,deckY+depart*2.3,0);aircraft.root.rotation.set(0,0,depart*.14);aircraft.update(t,{power:coupled?.65:0,airborne:depart,barAttached:depart<.15});aircraft.bar.rotation.z=.9*(1-closing);
  sectionPanel.visible=phase==='couple';energy.visible=['overview','energy'].includes(phase);
  for(const r of rotors)r.rotation.z=t*3.5;
  const energized=['drive','launch','energy','recap'].includes(phase);
  for(const seg of segments){const distance=seg.x-(x+1.1);seg.m.emissiveIntensity=energized?Math.max(0,1-Math.abs(distance)/3.8)*1.4:0;seg.m.color.set(energized&&Math.abs(distance)<3.8?0x5cbac0:0x56757e);}
  for(let i=0;i<packets.length;i++){packets[i].visible=energized&&phase==='energy';packets[i].position.copy(cableCurve.getPoint((t*.35+i/packets.length)%1));}
  force.visible=energized&&phase!=='energy';pull.visible=['drive','launch','recap'].includes(phase);
  anchors.stator.x=x+1.1;anchors.armature.x=x;anchors.shuttle.x=x;aircraft.root.updateMatrixWorld(true);anchors.bar.set(.575,-.38,0).applyMatrix4(aircraft.bar.matrixWorld);
  state={phase,x,progress:u,coupled:closing===1&&depart<.15,depart,closing,energized,activeSegments:segments.filter(s=>s.m.emissiveIntensity>.05).map(s=>s.x),armatureY:1.36,deckY,example:'electromagnetic',shuttleStopped:phase==='release'};return state;
 }
 return{scene,shuttle,latch,aircraft,armature,segments,anchors,update,get state(){return state;}};
}
