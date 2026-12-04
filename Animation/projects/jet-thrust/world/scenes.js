// Ten scene families. The turbofan cutaway, airliner and character cast are
// built fresh per scene so every world stays independent and deterministic.
// All motion is a pure function of absolute time; window passengers are
// parented to the moving plane; the physics cart integrates a closed-form
// thrust pulse so it never teleports between cycles.
import{T,mat,mesh,box,ball,rod,arrow,batch}from'./geometry.js';
import{C,M,label,airliner,turbofan,flow,cloud,sun}from'./props.js';
import{character,passengerHead,SKINS,HAIRS,IRIS}from'./characters.js';
function stage(color=0x9db9c4,fogNear=60,fogFar=140){const scene=new T.Scene();scene.background=new T.Color(color);scene.fog=new T.Fog(color,fogNear,fogFar);scene.add(new T.HemisphereLight(0xffeac7,0x2a3c51,2.5));const sun=new T.DirectionalLight(0xffd8a3,3);sun.position.set(14,26,18);scene.add(sun);const rim=new T.DirectionalLight(0x9cc3d8,1.1);rim.position.set(-16,12,-10);scene.add(rim);return scene;}
function ground(scene,color,size=70,y=-.15){box(scene,mat(color),[0,y-.15,0],[size,.3,size]);}
function tarmac(scene){
 ground(scene,C.grass);
 box(scene,mat(C.tarmac),[0,-.05,2],[62,.1,15]);
 box(scene,mat(C.tarmacDark),[0,-.02,1.4],[56,.09,8]);
 for(let i=0;i<14;i++)box(scene,mat(C.cream),[-24.5+i*3.8,.05,1.4],[1.7,.02,.4]);
 for(const s of[-1,1])for(let i=0;i<11;i++)ball(scene,mat(C.gold),[-25+i*5,.12,1.4+s*4.2],[.14,.14,.14]);
}
function hangar(scene){
 ground(scene,C.concrete);
 box(scene,mat(0x6d7479),[0,7,-9],[34,14,.6]);
 box(scene,mat(0x3a4750),[3,4.5,-8.6],[10,9,.25]);
 for(const x of[-11,-5.5,0,5.5,11])rod(scene,mat(0x4a565e),[x,13.4,-8.2],[x,7,-8.2],.16);
 for(const x of[-8,-2.5,3,8.5]){rod(scene,mat(0x56646c),[x-2.4,12.2,-8.1],[x+2.4,12.2,-8.1],.12);rod(scene,mat(0x56646c),[x,13.4,-8.1],[x-2.4,12.2,-8.1],.09);rod(scene,mat(0x56646c),[x,13.4,-8.1],[x+2.4,12.2,-8.1],.09);}
 for(const x of[-8,0,8]){ball(scene,mat(0xf2e2b8),[x,10.6,2.5],[.32,.14,.32]);rod(scene,mat(0x3a4750),[x,12.6,2.5],[x,10.7,2.5],.05);}
 box(scene,mat(0x56646c),[0,-.1,7.5],[34,.2,3]);
}
const faceTo=(c,x,z)=>{c.root.rotation.y=Math.atan2(x-c.root.position.x,z-c.root.position.z);};
const presets={
 airport:[[[16,9,20],[-1,3.2,1]],[[8,5.5,13],[-2,2.8,1.5]],[[-4,6,17],[1,3,.8]],[[3,4,12],[-.5,2.4,1.5]]],
 fan:[[[7,7,11],[-1.5,3.4,0]],[[-1,5,8.5],[-3,3.2,-.5]],[[5,3.6,7],[-2.6,3,.3]]],
 intake:[[[4,7,13],[-4.5,3.4,0]],[[-3,4.6,9],[-5,3.1,0]],[[9,6.5,16],[-3.5,3.2,0]]],
 compressor:[[[5,6.4,9],[-.4,3,0]],[[-3.6,4.6,6.5],[-.2,3,.1]],[[3.4,4,6.5],[.4,3,.2]]],
 combustor:[[[6.6,5.6,8.5],[2,3.1,0]],[[4.4,4.4,6],[2.05,3,.2]],[[.5,4.8,7],[2.2,3,.2]]],
 turbine:[[[9.5,6,10],[4.2,3,0]],[[7.4,4.6,6.5],[4.3,3,.2]],[[3.4,5,8],[4.6,3,0]]],
 newton:[[[8,6.5,12],[-.5,1.2,0]],[[-4.5,4,9],[-1,1.1,0]],[[2,2.6,7],[-1.5,1,0]]],
 bypass:[[[8,7.5,12.5],[1,3.6,0]],[[2,5,9],[1.2,3.7,.4]],[[-3.4,6,10.5],[-1.8,3.5,0]]],
 thrust:[[[-16,8,18],[-1,2.8,1]],[[-6,4.5,12.5],[-3.5,2.4,1.4]],[[1,6,14],[-2,2.6,1.2]]],
 sky:[[[-4,9,17],[1,8.5,0]],[[4,11,15],[3,9.5,0]],[[-10,10,20],[-1,8,0]]]};
export function buildScenes(){
 const all={};const add=(name,scene,update)=>all[name]={scene,update,presets:presets[name]};
 // ---- Airport apron: the airliner, ground crew, marshal, presenter, passengers.
 {const scene=stage();tarmac(scene);
  box(scene,mat(0xe4ded0),[-2,2.6,-10],[26,5.2,5]);
  box(scene,mat(0x31424e),[-2,3.7,-7.4],[25.4,1.5,.2]);
  box(scene,mat(0x9aa4a8),[-2,5.4,-9.4],[27,.3,6]);
  mesh(scene,new T.CylinderGeometry(.9,1.1,9,12),mat(0xd8d3c6),[13,4.5,-9],[1,1,1]);
  mesh(scene,new T.CylinderGeometry(2,2.2,1.5,12),mat(C.accent),[13,9.6,-9],[1,1,1]);
  box(scene,mat(0x31424e),[13,9.6,-7.9],[3.4,1.1,.15]);
  rod(scene,mat(0x9aa4a8),[13,10.4,-9],[13,12,-9],.05);ball(scene,mat(C.red),[13,12.1,-9],[.09,.09,.09]);
  const bridge=new T.Group();scene.add(bridge);bridge.position.set(4.4,2.6,-5.4);bridge.rotation.y=.6;
  box(bridge,mat(0x8a9296),[0,0,0],[4.2,.9,1.1]);box(bridge,mat(0x31424e),[2.2,0,0],[.7,1,.9]);
  const plane=airliner(scene,{skipWindows:[0,4,8,13]});plane.root.position.set(0,0,1.5);scene.userData.planeWheels=plane.wheels;
  const truck=new T.Group();scene.add(truck);truck.position.set(-6,0,8.5);
  box(truck,mat(C.red),[0,.75,0],[1.6,1,3]);box(truck,mat(0x31424e),[0,1.5,.9],[1.3,.7,1]);mesh(truck,new T.CylinderGeometry(.5,.5,2.2,10),mat(C.steel),[0,1.9,.4],[1,1,1]).rotation.z=Math.PI/2;
  for(const w of[[-.7,.35,1.1],[.7,.35,1.1],[-.7,.35,-1.1],[.7,.35,-1.1]])mesh(truck,new T.CylinderGeometry(.35,.35,.22,10).rotateX(Math.PI/2),mat(0x263036),w);
  for(let i=0;i<5;i++)mesh(scene,new T.ConeGeometry(.16,.42,8),mat(0xe07b3a),[2+i*2.6,.21,6.4],[1,1,1]);
  const marshal=character(scene,{skin:SKINS[2],hair:{style:'crop',color:HAIRS[1]},headgear:'eardefenders',outfit:{jacket:0xd8a23c,pants:0x33424a,vest:true},accessory:'wands',pose:'up',phase:.4});
  marshal.root.position.set(2.6,0,6.2);marshal.root.scale.setScalar(1.05);faceTo(marshal,0,1.5);
  const crew1=character(scene,{skin:SKINS[4],hair:{style:'bald'},headgear:'hardhat',outfit:{jacket:0xd8a23c,pants:0x3a4750},accessory:'wrench',pose:'hold',phase:1.2});
  crew1.root.position.set(-1.4,0,4.6);faceTo(crew1,0,1.5);
  const crew2=character(scene,{skin:SKINS[0],hair:{style:'bun',color:HAIRS[0]},headgear:'hardhat',outfit:{jacket:0xd8a23c,pants:0x3a4750},accessory:'clipboard',pose:'hold',phase:2.1});
  crew2.root.position.set(-4.2,0,6.8);faceTo(crew2,0,1.5);
  const cart=new T.Group();scene.add(cart);cart.position.set(-3.4,0,7.6);
  box(cart,mat(0x31424e),[0,.3,0],[1.9,.12,1.1]);rod(cart,mat(0x31424e),[-.9,.36,.5],[-1.3,.9,.7],.04);rod(cart,mat(0x31424e),[-.9,.36,-.5],[-1.3,.9,-.7],.04);
  for(const[x,z]of[[-.8,.5],[.8,.5],[-.8,-.5],[.8,-.5]])mesh(cart,new T.CylinderGeometry(.15,.15,.1,10).rotateX(Math.PI/2),mat(0x263036),[x,.15,z]);
  box(cart,mat(0xb84f42),[-.4,.62,0],[.55,.4,.5]);box(cart,mat(0x2b777b),[.4,.58,0],[.55,.35,.5]);box(cart,mat(0x8a6a3f),[0,.55,.2],[.5,.32,.5]);
  const kai=character(scene,{skin:SKINS[1],hair:{style:'curly',color:HAIRS[2]},headgear:'headphones',outfit:{jacket:0xd97b3a,pants:0x31424e},mouth:'open',pose:'point',phase:.8});
  kai.root.position.set(.4,0,8.6);kai.root.scale.setScalar(1.1);faceTo(kai,0,1.5);
  const heads=[];for(const[x,i]of[[4.9,0],[2.9,1],[.9,2],[-1.6,3]]){const h=passengerHead(plane.body,{skin:SKINS[i%5],hair:{style:['crop','bun','curly','ponytail'][i],color:HAIRS[i%6]},iris:IRIS[i%4],phase:i*.9});h.root.position.set(x,.22,1.0);heads.push(h);}
  add('airport',scene,(t,u)=>{plane.root.position.x=-6+u*14;plane.update(t,{roll:u*14});heads.forEach(h=>h.update(t));[marshal,crew1,crew2,kai].forEach(c=>c.update(t,{look:Math.sin(t*.4)*.1}));});}
 // ---- The giant fan: cutaway engine in the test hangar, engineer at work.
 {const scene=stage(0x33393d,40,90);hangar(scene);
  const engine=turbofan(scene,{scale:1.15});
  const mara=character(scene,{skin:SKINS[3],hair:{style:'bun',color:HAIRS[0]},headgear:'hardhat',outfit:{jacket:0xd8a23c,pants:0x3a4750,vest:true},accessory:'tablet',pose:'hold',phase:.2});
  mara.root.position.set(-2.6,0,3.4);mara.root.scale.setScalar(1.12);faceTo(mara,-4,3);
  const kai=character(scene,{skin:SKINS[1],hair:{style:'curly',color:HAIRS[2]},headgear:'headphones',outfit:{jacket:0xd97b3a,pants:0x31424e},mouth:'open',pose:'point',phase:1.5});
  kai.root.position.set(1.8,0,5.6);faceTo(kai,-4.1,3);
  const walker=character(scene,{skin:SKINS[5],hair:{style:'short',color:HAIRS[3]},headgear:'eardefenders',outfit:{jacket:0xd8a23c,pants:0x3a4750,vest:true},walk:true,phase:.6});
  walker.root.position.set(-5,0,2.2);walker.root.rotation.y=Math.PI/2;
  label(scene,'THE FAN',[-4.7,7.6,0],.9);rod(scene,mat(0x56646c),[-4.7,7.1,0],[-4.7,4.3,0],.03);
  add('fan',scene,(t,u)=>{engine.update(t);walker.root.position.x=-6.5+u*9;walker.update(t);[mara,kai].forEach(c=>c.update(t,{look:Math.sin(t*.35)*.12}));});}
 // ---- Air pump: airflow streaming into the intake.
 {const scene=stage(0x33393d,40,90);hangar(scene);
  const engine=turbofan(scene,{scale:1.15});
  const streams=[];
  for(const[dy,dz,seed]of[[.9,-2.6,3],[-.6,-2.2,6],[2.4,0,9],[-1.8,1.8,12]]){
   const curve=new T.CatmullRomCurve3([new T.Vector3(-13,3.6+dy,1.5+dz*.8),new T.Vector3(-9.5,3.4+dy*.5,1+dz*.5),new T.Vector3(-7,3.2+dy*.2,.6+dz*.25),new T.Vector3(-5.4,3,0)]);
   streams.push(flow(scene,curve,{count:34,color:0xaed4ea,rate:.34,seed}));}
  arrow(scene,0x8ee1dd,[-9.5,1.6,2.2],[-6.6,2.8,1.4],.13);arrow(scene,0x8ee1dd,[-10,5.2,-1.6],[-7,4,-.9],.13);
  const kai=character(scene,{skin:SKINS[1],hair:{style:'curly',color:HAIRS[2]},headgear:'headphones',outfit:{jacket:0xd97b3a,pants:0x31424e},mouth:'open',pose:'point',phase:.9});
  kai.root.position.set(-8.6,0,5.4);faceTo(kai,-5.4,3);
  const mara=character(scene,{skin:SKINS[3],hair:{style:'bun',color:HAIRS[0]},headgear:'hardhat',outfit:{jacket:0xd8a23c,pants:0x3a4750,vest:true},accessory:'tablet',pose:'hold',phase:1.8});
  mara.root.position.set(-3,0,3.8);mara.root.scale.setScalar(1.12);faceTo(mara,-4.5,3);
  add('intake',scene,(t,u)=>{engine.update(t);streams.forEach(s=>s.update(t));[kai,mara].forEach(c=>c.update(t,{look:Math.sin(t*.4)*.12}));});}
 // ---- Compressors: the squeeze.
 {const scene=stage(0x33393d,40,90);hangar(scene);
  const engine=turbofan(scene,{scale:1.15});
  const core=new T.CatmullRomCurve3([new T.Vector3(-5.4,3.45,0),new T.Vector3(-3,3.3,0),new T.Vector3(-2.3,3.2,0),new T.Vector3(-.35,3.12,0),new T.Vector3(1.45,3.06,0),new T.Vector3(2.1,3.05,0)]);
  const stream=flow(scene,core,{count:42,color:0xaed4ea,rate:.22,size:.075,seed:5});
  for(const[x,y,z,dx,dy,dz]of[[.6,5.2,0,0,-1,0],[.6,1,0,0,1,0],[.6,3,3.4,0,0,-1],[.6,3,-1.1,0,0,1]])arrow(scene,0xe9b65c,[x,y,z],[x+dx*1.4,y+dy*1.4,z+dz*1.4],.11);
  const mara=character(scene,{skin:SKINS[3],hair:{style:'bun',color:HAIRS[0]},headgear:'hardhat',outfit:{jacket:0xd8a23c,pants:0x3a4750,vest:true},accessory:'tablet',pose:'point',phase:.3});
  mara.root.position.set(2.6,0,3.2);mara.root.scale.setScalar(1.12);faceTo(mara,0,3);
  const kai=character(scene,{skin:SKINS[1],hair:{style:'curly',color:HAIRS[2]},headgear:'headphones',outfit:{jacket:0xd97b3a,pants:0x31424e},mouth:'open',pose:'hold',phase:2.2});
  kai.root.position.set(-3.6,0,3.6);faceTo(kai,0,3);
  label(scene,'COMPRESSORS',[-.5,7.2,0],.85);rod(scene,mat(0x56646c),[-.5,6.7,0],[.3,4.2,0],.03);
  add('compressor',scene,(t,u)=>{engine.update(t);stream.update(t);[mara,kai].forEach(c=>c.update(t,{look:Math.sin(t*.4)*.1}));});}
 // ---- Combustion chamber: fuel, ignition, steady flame.
 {const scene=stage(0x33393d,40,90);hangar(scene);
  const engine=turbofan(scene,{scale:1.15});
  const sprays=[];
  for(const[dy,dz,seed]of[[.86,0,3],[-.4,.72,7],[-.4,-.72,11]]){
   const curve=new T.CatmullRomCurve3([new T.Vector3(1.62,3+dy-.35,dz*.9),new T.Vector3(1.8,3+dy*.6,dz*.5),new T.Vector3(1.95,3+dy*.28,dz*.2)]);
   sprays.push(flow(scene,curve,{count:14,color:0xe9c06a,rate:.5,size:.05,seed}));}
  const hot=new T.CatmullRomCurve3([new T.Vector3(2.4,3,0),new T.Vector3(3.1,3,0),new T.Vector3(4,3,0),new T.Vector3(5.2,3,0),new T.Vector3(6.3,3,0)]);
  const exhaust=flow(scene,hot,{count:44,color:0xffa45e,rate:.4,size:.08,seed:9,opacity:.9});
  const mara=character(scene,{skin:SKINS[3],hair:{style:'bun',color:HAIRS[0]},headgear:'hardhat',outfit:{jacket:0xd8a23c,pants:0x3a4750,vest:true},accessory:'extinguisher',pose:'hold',phase:1.1});
  mara.root.position.set(4.4,0,3.4);mara.root.scale.setScalar(1.12);faceTo(mara,2,3);
  const kai=character(scene,{skin:SKINS[1],hair:{style:'curly',color:HAIRS[2]},headgear:'headphones',outfit:{jacket:0xd97b3a,pants:0x31424e},mouth:'open',pose:'point',phase:.4});
  kai.root.position.set(0,0,4.6);faceTo(kai,2,3);
  label(scene,'COMBUSTION CHAMBER',[2,7.4,0],.8);rod(scene,mat(0x56646c),[2,6.9,0],[2,4.4,0],.03);
  add('combustor',scene,(t,u)=>{engine.update(t);sprays.forEach(s=>s.update(t));exhaust.update(t);[mara,kai].forEach(c=>c.update(t,{look:Math.sin(t*.4)*.1}));});}
 // ---- Turbines: hot gas spins them; they power the front.
 {const scene=stage(0x33393d,40,90);hangar(scene);
  const engine=turbofan(scene,{scale:1.15});
  const hot=new T.CatmullRomCurve3([new T.Vector3(2.4,3,0),new T.Vector3(3.55,3,0),new T.Vector3(4.65,3,0),new T.Vector3(5.6,3,0),new T.Vector3(6.6,3,0),new T.Vector3(7.8,3.05,0)]);
  const stream=flow(scene,hot,{count:52,color:0xffa45e,rate:.34,size:.085,seed:13,opacity:.9});
  arrow(scene,0xe9b65c,[3.2,4.3,0],[-.2,4.3,0],.12);arrow(scene,0xe9b65c,[-.9,4.9,0],[-4.1,4.9,0],.12);
  const mara=character(scene,{skin:SKINS[3],hair:{style:'bun',color:HAIRS[0]},headgear:'hardhat',outfit:{jacket:0xd8a23c,pants:0x3a4750,vest:true},accessory:'tablet',pose:'point',phase:2.4});
  mara.root.position.set(5.8,0,3.4);mara.root.scale.setScalar(1.12);faceTo(mara,4.2,3);
  const kai=character(scene,{skin:SKINS[1],hair:{style:'curly',color:HAIRS[2]},headgear:'headphones',outfit:{jacket:0xd97b3a,pants:0x31424e},mouth:'open',pose:'hold',phase:1.3});
  kai.root.position.set(2.6,0,5);faceTo(kai,4.2,3);
  label(scene,'TURBINES',[4.2,7.4,0],.8);rod(scene,mat(0x56646c),[4.2,6.9,0],[4.2,4.6,0],.03);
  label(scene,'POWER TO THE FAN',[-1.6,5.7,0],.55,'#8ee1dd');
  add('turbine',scene,(t,u)=>{engine.update(t);stream.update(t);[mara,kai].forEach(c=>c.update(t,{look:Math.sin(t*.4)*.1}));});}
 // ---- Newton's third law: scooter, extinguisher, equal and opposite.
 {const scene=stage(0x2a3f4c,40,110);ground(scene,0x354852,50,-.02);
  for(let i=0;i<9;i++)box(scene,mat(0x7c8f96),[-8+i*2,.03,0],[1.5,.02,.07]);
  box(scene,mat(0x314653),[0,6,-9],[40,12,.5]);
  for(let i=0;i<6;i++)box(scene,mat(0x3c5462),[i*7-17.5,2.2,-8.7],[4.6,1.2,.08]);
  const demo=new T.Group();scene.add(demo);
  const cart=new T.Group();demo.add(cart);cart.position.y=.14;
  box(cart,mat(0x2b777b),[0,.05,0],[1.2,.12,.7]);box(cart,mat(0x3a4750),[0,.12,0],[1.0,.05,.55]);
  const cwheels=[];for(const[x,z]of[[-.45,.32],[.45,.32],[-.45,-.32],[.45,-.32]]){const w=mesh(cart,new T.CylinderGeometry(.13,.13,.09,10).rotateX(Math.PI/2),mat(0x263036),[x,.03,z]);cwheels.push(w);}
  rod(cart,mat(0x31424e),[.55,.1,-.3],[.75,.75,-.3],.045);rod(cart,mat(0x31424e),[.55,.1,.3],[.75,.75,.3],.045);rod(cart,mat(0x31424e),[.75,.75,-.3],[.75,.75,.3],.05);
  const rider=character(demo,{skin:SKINS[1],hair:{style:'curly',color:HAIRS[2]},headgear:'headphones',outfit:{jacket:0xd97b3a,pants:0x31424e},mouth:'open',accessory:'extinguisher',pose:'hold',phase:.5});
  rider.root.position.set(-.15,.14,0);rider.root.rotation.y=Math.PI/2;
  const sprayCurve=new T.CatmullRomCurve3([new T.Vector3(-.6,1.3,0),new T.Vector3(-1.3,1.32,0),new T.Vector3(-2.2,1.36,0),new T.Vector3(-3.2,1.42,0)]);
  const spray=flow(demo,sprayCurve,{count:40,color:0xe8eef2,rate:.6,size:.07,seed:21,opacity:.75});
  const action=arrow(demo,0xf2b53c,[0,0,0],[-2.0,0,0],.16);action.position.set(-.75,2.05,0);
  const reaction=arrow(demo,0x53d3c0,[0,0,0],[2.0,0,0],.16);reaction.position.set(.85,.75,0);
  const mara=character(scene,{skin:SKINS[3],hair:{style:'ponytail',color:HAIRS[0]},outfit:{jacket:0x2b777b,pants:0x31424e},accessory:'clipboard',pose:'hold',phase:1.9});
  mara.root.position.set(3.4,0,2.6);mara.root.scale.setScalar(1.08);mara.root.rotation.y=-2.2;
  // Closed-form thrust pulse: velocity v(c) starts and ends at zero, so the
  // integrated position is continuous across every cycle. No teleports.
  const vel=c=>Math.min(1,c/.45)*Math.min(1,(1-c)/.55);
  const phi=c=>{let s=0;for(let i=0;i<40;i++)s+=vel((i+.5)/40*c)*c/40;return s;};
  const J=(()=>{let s=0;for(let i=0;i<200;i++)s+=vel((i+.5)/200)/200;return s;})();
  add('newton',scene,(t,u)=>{
   const T=2.8,n=Math.floor(t/T),c=(t-n*T)/T;
   demo.position.x=-4.6+1.45*(n*J+phi(c));
   spray.update(t);spray.mesh.material.opacity=.3+.55*vel(c);
   action.scale.set(.3+.95*vel(c),1,1);reaction.scale.set(.5+.8*vel(c),1,1);
   rider.update(t,{pose:c<.5?'hold':'point',look:0});
   cwheels.forEach(w=>w.rotation.z=-(demo.position.x)/.13);
   mara.update(t,{look:-.2});});}
 // ---- Bypass: the giant fan's clever trick.
 {const scene=stage(0x33393d,40,90);hangar(scene);
  const engine=turbofan(scene,{scale:1.15});
  const bypassStreams=[];
  for(const s of[-1,1]){
   const curve=new T.CatmullRomCurve3([new T.Vector3(-5.6,3,s*2.1),new T.Vector3(-3.4,3.15,s*2.5),new T.Vector3(-.5,3.3,s*2.65),new T.Vector3(2.5,3.35,s*2.6),new T.Vector3(4.4,3.2,s*2.2),new T.Vector3(5.8,3.05,s*1.4),new T.Vector3(6.9,3,s*.7)]);
   bypassStreams.push(flow(scene,curve,{count:46,color:0x9cc8e8,rate:.3,size:.11,seed:s*5+2}));}
  const core=new T.CatmullRomCurve3([new T.Vector3(-2,3.1,0),new T.Vector3(0,3.05,0),new T.Vector3(2,3,0),new T.Vector3(4,3,0),new T.Vector3(6.4,3,0)]);
  const coreStream=flow(scene,core,{count:26,color:0xffa45e,rate:.36,size:.07,seed:17,opacity:.9});
  const mara=character(scene,{skin:SKINS[3],hair:{style:'bun',color:HAIRS[0]},headgear:'hardhat',outfit:{jacket:0xd8a23c,pants:0x3a4750,vest:true},accessory:'tablet',pose:'point',phase:.7});
  mara.root.position.set(3.2,0,3.8);mara.root.scale.setScalar(1.12);faceTo(mara,1.5,3.5);
  const kai=character(scene,{skin:SKINS[1],hair:{style:'curly',color:HAIRS[2]},headgear:'headphones',outfit:{jacket:0xd97b3a,pants:0x31424e},mouth:'open',pose:'hold',phase:2.6});
  kai.root.position.set(-2.8,0,5);faceTo(kai,1,3);
  label(scene,'BYPASS AIR',[0,7.8,0],.85,'#8ee1dd');rod(scene,mat(0x56646c),[0,7.3,0],[1.2,5.1,1.6],.03);
  label(scene,'HOT CORE',[-2.2,6.4,0],.55,'#f4b26a');rod(scene,mat(0x56646c),[-1.6,6.1,0],[1.8,4.2,0],.03);
  add('bypass',scene,(t,u)=>{engine.update(t);bypassStreams.forEach(s=>s.update(t));coreStream.update(t);[mara,kai].forEach(c=>c.update(t,{look:Math.sin(t*.4)*.1}));});}
 // ---- Thrust versus size: compact machine, enormous airplane.
 {const scene=stage();tarmac(scene);
  const plane=airliner(scene,{skipWindows:[1,6,11]});plane.root.position.set(0,0,.8);scene.userData.planeWheels=plane.wheels;
  const engine=turbofan(scene,{scale:.8});engine.root.position.set(-9,0,6.4);
  const jet=new T.CatmullRomCurve3([new T.Vector3(-4.2,2.42,6.4),new T.Vector3(-2.6,2.45,6.4),new T.Vector3(-1,2.5,6.4),new T.Vector3(.6,2.55,6.4)]);
  const jetwash=flow(scene,jet,{count:30,color:0xd8e6ee,rate:.42,size:.08,seed:23,opacity:.8});
  arrow(scene,0xe9b65c,[-2.4,.9,3.2],[-.6,.9,3.2],.13);arrow(scene,0xe9b65c,[-6.4,.7,5.2],[-4.4,.7,5.2],.13);
  const marshal=character(scene,{skin:SKINS[2],hair:{style:'crop',color:HAIRS[1]},headgear:'eardefenders',outfit:{jacket:0xd8a23c,pants:0x33424a,vest:true},accessory:'wands',pose:'up',phase:1.6});
  marshal.root.position.set(4.2,0,6.6);faceTo(marshal,0,.8);
  const kai=character(scene,{skin:SKINS[1],hair:{style:'curly',color:HAIRS[2]},headgear:'headphones',outfit:{jacket:0xd97b3a,pants:0x31424e},mouth:'open',pose:'point',phase:2.8});
  kai.root.position.set(-6.8,0,9.2);faceTo(kai,-5,6.4);
  const heads=[];for(const[x,i]of[[4.4,0],[1.9,1],[-.6,2]]){const h=passengerHead(plane.body,{skin:SKINS[i+1],hair:{style:['curly','crop','bun'][i],color:HAIRS[i]},iris:IRIS[i],phase:i});h.root.position.set(x,.22,1.0);heads.push(h);}
  add('thrust',scene,(t,u)=>{plane.root.position.x=-7+u*15;plane.update(t,{roll:u*15});engine.update(t);jetwash.update(t);heads.forEach(h=>h.update(t));[marshal,kai].forEach(c=>c.update(t,{look:Math.sin(t*.4)*.1}));});}
 // ---- Finale: up into the sky.
 {const scene=stage(0x35608b,70,180);
  sun(scene,[22,20,-30],2.6);
  box(scene,mat(C.tarmac),[0,-7,4],[50,.4,10]);
  box(scene,mat(C.grass),[0,-7.2,0],[70,.4,30]);
  const plane=airliner(scene,{scale:1.1,skipWindows:[0,4,8,13,17]});
  const clouds=[];for(const[x,y,z,s]of[[-16,13,-14,1.5],[10,16,-18,2],[0,19,-26,2.4],[-24,17,-8,1.2],[18,10,-6,1.3],[-6,12,-10,1.7]])clouds.push({g:cloud(scene,[x,y,z],s),x});
  const heads=[];for(const[x,i]of[[4.9,0],[2.9,1],[.9,2],[-1.6,3],[-3.6,4]]){const h=passengerHead(plane.body,{skin:SKINS[(i+2)%6],hair:{style:['crop','bun','curly','ponytail','bald'][i],color:HAIRS[i%6]},iris:IRIS[i%4],phase:i*.7});h.root.position.set(x,.22,1.0);heads.push(h);}
  const marshal=character(scene,{skin:SKINS[2],hair:{style:'crop',color:HAIRS[1]},headgear:'eardefenders',outfit:{jacket:0xd8a23c,pants:0x33424a,vest:true},accessory:'wands',pose:'up',phase:.2});
  marshal.root.position.set(2,-6.8,3.4);marshal.root.scale.setScalar(.6);marshal.root.rotation.y=2.9;
  add('sky',scene,(t,u)=>{
   plane.root.position.set(-6+u*10,3.6+u*5.2,0);plane.root.rotation.z=.17;
   for(const g of plane.gearPivots)g.rotation.z=u>.3?Math.min(1.45,Math.max(0,(u-.3)*6)):0;
   plane.update(t,{roll:u*10,spin:2});
   clouds.forEach(c=>c.g.position.x=c.x-t*.45);
   heads.forEach(h=>h.update(t));marshal.update(t,{look:.3});});}
 return all;}
