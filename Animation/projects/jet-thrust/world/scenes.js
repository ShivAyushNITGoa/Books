// Ten scene families. The turbofan cutaway, airliner and character cast are
// built fresh per scene so every world stays independent and deterministic.
// All motion is a pure function of absolute time; window passengers are
// parented to the moving plane; the physics cart integrates a closed-form
// thrust pulse so it never teleports between cycles.
import{T,mat,mesh,box,ball,rod,arrow,batch}from'./geometry.js';
import{C,M,label,airliner,turbofan,flow,cloud,sun}from'./props.js';
import{character,passengerHead,SKINS,HAIRS,IRIS}from'./characters.js';
function stage(color=0x9db9c4,fogNear=60,fogFar=140,warm=false){const scene=new T.Scene();scene.background=new T.Color(color);scene.fog=new T.Fog(color,fogNear,fogFar);scene.add(new T.HemisphereLight(warm?0xffd2a0:0xffeac7,warm?0x54436a:0x2a3c51,2.5));const sun=new T.DirectionalLight(warm?0xffb069:0xffd8a3,warm?3.2:3);sun.position.set(warm?18:14,warm?10:26,18);scene.add(sun);const rim=new T.DirectionalLight(warm?0xff9a5e:0x9cc3d8,1.1);rim.position.set(-16,12,-10);scene.add(rim);return scene;}
function ground(scene,color,size=70,y=-.15){box(scene,mat(color),[0,y-.15,0],[size,.3,size]);}
function tarmac(scene){
 ground(scene,C.grass);
 box(scene,mat(C.tarmac),[0,-.05,2],[62,.1,15]);
 box(scene,mat(C.tarmacDark),[0,-.02,1.4],[56,.09,8]);
 for(let i=0;i<14;i++)box(scene,mat(C.cream),[-24.5+i*3.8,.05,1.4],[1.7,.02,.4]);
 for(const s of[-1,1])for(let i=0;i<11;i++)ball(scene,mat(C.gold),[-25+i*5,.12,1.4+s*4.2],[.14,.14,.14]);
 // Perimeter fence on both flanks, distant hangar, approach masts,
 // hold-short line: the airfield keeps going beyond the apron.
 for(let i=0;i<9;i++){rod(scene,mat(0x4a565e),[-32,0,-14+i*3.5],[-32,2,-14+i*3.5],.07);rod(scene,mat(0x4a565e),[32,0,-14+i*3.5],[32,2,-14+i*3.5],.07);}
 rod(scene,mat(0x4a565e),[-32,1.9,-14],[-32,1.9,14],.04);rod(scene,mat(0x4a565e),[32,1.9,-14],[32,1.9,14],.04);
 rod(scene,mat(0x4a565e),[-32,.9,-14],[-32,.9,14],.04);rod(scene,mat(0x4a565e),[32,.9,-14],[32,.9,14],.04);
 box(scene,mat(0x46525a),[26,3.2,-20],[11,6.4,5]);box(scene,mat(0x3a4750),[26,6.7,-20],[11.4,.5,5.4]);box(scene,mat(0x31424e),[26,2.6,-17.4],[7,4,.2]);
 box(scene,mat(0x46525a),[-26,2.6,-22],[9,5.2,4.5]);
 for(const[mx,mz]of[[-18,9],[-22,11.5]]){rod(scene,mat(0x4a565e),[mx,0,mz],[mx,7,mz],.12);rod(scene,mat(0x4a565e),[mx-1.5,6.6,mz],[mx+1.5,6.6,mz],.06);for(const lx of[-1,-.5,.5,1])ball(scene,mat(0xf2e2b8),[mx+lx,6.6,mz],[.08,.08,.08]);}
 box(scene,mat(0xd8a23c),[-2.5,.05,3.2],[.5,.02,4.2]);
}
function hangar(scene){
 ground(scene,C.concrete);
 box(scene,mat(0x6d7479),[0,7,-9],[34,14,.6]);
 box(scene,mat(0x3a4750),[3,4.5,-8.6],[10,9,.25]);
 for(const x of[-11,-5.5,0,5.5,11])rod(scene,mat(0x4a565e),[x,13.4,-8.2],[x,7,-8.2],.16);
 for(const x of[-8,-2.5,3,8.5]){rod(scene,mat(0x56646c),[x-2.4,12.2,-8.1],[x+2.4,12.2,-8.1],.12);rod(scene,mat(0x56646c),[x,13.4,-8.1],[x-2.4,12.2,-8.1],.09);rod(scene,mat(0x56646c),[x,13.4,-8.1],[x+2.4,12.2,-8.1],.09);}
 for(const x of[-8,0,8]){ball(scene,mat(0xf2e2b8),[x,10.6,2.5],[.32,.14,.32]);rod(scene,mat(0x3a4750),[x,12.6,2.5],[x,10.7,2.5],.05);}
 box(scene,mat(0x56646c),[0,-.1,7.5],[34,.2,3]);
 // Tool wall with hanging wrenches and drivers.
 for(const[x,y,w,h,c]of[[-12.5,7.4,.18,.9,0x9aa4a8],[-11.7,7.6,.14,.6,0xd8a23c],[-10.9,7.3,.2,1.0,0x9aa4a8],[-10.1,7.7,.12,.5,0xb84f42],[-9.3,7.4,.16,.8,0x9aa4a8],[-8.5,7.6,.14,.6,0xd8a23c]])
  {rod(scene,mat(c),[x,y+h/2,-8.7],[x,y-h/2,-8.7],w/2);ball(scene,mat(c),[x,y+h/2,-8.7],[.05,.05,.05]);}
 for(const x of[-12.5,-10.9,-9.3])box(scene,mat(0x4a565e),[x,8.1,-8.7],[.3,.06,.06]);
 // Wall clock high on the back wall.
 mesh(scene,new T.CylinderGeometry(.62,.62,.1,20),mat(0x263036),[7.6,10.4,-8.7]).rotation.x=Math.PI/2;
 mesh(scene,new T.CylinderGeometry(.52,.52,.11,20),mat(0xf2e8d8),[7.6,10.4,-8.68]).rotation.x=Math.PI/2;
 rod(scene,mat(0x263036),[7.6,10.4,-8.6],[7.6,10.82,-8.6],.045);rod(scene,mat(0x263036),[7.6,10.4,-8.6],[7.86,10.4,-8.6],.045);
 // Shelving bay with stacked parts boxes.
 box(scene,mat(0x4a565e),[-14.6,4.6,-7.4],[2.6,7.4,.7]);
 for(const yy of[1.7,3.5,5.3,7.1])box(scene,mat(0x56646c),[-14.6,yy,-7.0],[2.5,.12,1.1]);
 for(const[yy,xx,c]of[[1.95,-15.2,0xb84f42],[1.95,-14.0,0xd8a23c],[3.75,-15.4,0x53a687],[3.75,-14.2,0x9aa4a8],[5.55,-14.9,0xd8a23c],[5.55,-13.9,0xb84f42]])box(scene,mat(c),[xx,yy,-7.0],[.7,.5,.8]);
 // Workbench with vise and oil cans.
 box(scene,mat(0x79523a),[12.5,1.05,2.5],[3.4,.18,1.6]);box(scene,mat(0x3a4750),[12.5,.5,2.5],[3.2,.7,1.4]);
 box(scene,mat(0x9aa4a8),[13.4,1.35,2.5],[.3,.34,.4]);box(scene,mat(0x9aa4a8),[13.4,1.22,2.24],[.34,.1,.12]);
 mesh(scene,new T.CylinderGeometry(.14,.12,.34,10),mat(0xb84f42),[11.6,1.32,2.3]);
 mesh(scene,new T.CylinderGeometry(.14,.12,.34,10),mat(0x8a8d90),[11.9,1.32,2.75]);
 // Cable reel.
 mesh(scene,new T.TorusGeometry(.55,.16,8,16),mat(0x8a6a3f),[-12.6,.55,4.2]).rotation.x=Math.PI/2;
 mesh(scene,new T.CylinderGeometry(.3,.3,.3,10),mat(0x56646c),[-12.6,.55,4.2]).rotation.x=Math.PI/2;
 // Oil drums.
 for(const[x,z,c]of[[11.8,5.6,0xb84f42],[11.8,7.0,0x6d7479]]){mesh(scene,new T.CylinderGeometry(.42,.42,1.1,12),mat(c),[x,.55,z]);mesh(scene,new T.TorusGeometry(.43,.03,6,14),mat(0x3a4750),[x,.85,z]).rotation.x=Math.PI/2;mesh(scene,new T.TorusGeometry(.43,.03,6,14),mat(0x3a4750),[x,.3,z]).rotation.x=Math.PI/2;}
 // Low foreground crates for near-frame parallax on wide shots.
 box(scene,mat(0x79523a),[5.9,.36,9.7],[.9,.72,.9]);box(scene,mat(0x8a6a3f),[6.9,.3,10.3],[.7,.6,.7]);
 rod(scene,mat(0x56646c),[5.9,.86,9.7],[6.9,.74,10.3],.05);
 // Safety stripes boxing the engine stand area.
 for(const[x,z,w,d]of[[0,3.3,13.5,.16],[0,-3.3,13.5,.16],[-6.7,0,.16,6.6],[6.7,0,.16,6.6]])box(scene,mat(0xd8a23c),[x,.005,z],[w,.02,d]);
 // Blast deflector behind the exhaust.
 const defl=new T.Group();scene.add(defl);defl.position.set(9.6,0,0);defl.rotation.z=-.62;
 box(defl,mat(0x4a565e),[0,1.5,0],[2.6,3,.14]);
 for(let i=0;i<4;i++)box(defl,mat(0xd8a23c),[0,.5+i*.6,.09],[2.6,.12,.02]);
 rod(scene,mat(0x37424a),[8.8,0,.6],[9.2,2.2,.5],.09);rod(scene,mat(0x37424a),[8.8,0,-.6],[9.2,2.2,-.5],.09);
 // Control console.
 box(scene,mat(0x3a4750),[-3.4,.62,4.3],[1.1,1.24,.6]);box(scene,mat(0x263036),[-3.4,1.35,4.15],[.95,.5,.06]).rotation.x=-.5;
 ball(scene,mat(0xb84f42),[-3.7,1.32,4.5],[.05,.05,.05]);ball(scene,mat(0xd8a23c),[-3.55,1.32,4.5],[.05,.05,.05]);ball(scene,mat(0x53d3c0),[-3.4,1.32,4.5],[.05,.05,.05]);
 // Side walls with support columns frame the wide shots (level horizon,
 // depth on both frame edges).
 box(scene,mat(0x5d6a72),[-17.2,7,-.5],[.6,14,19]);box(scene,mat(0x5d6a72),[17.2,7,-.5],[.6,14,19]);
 for(const zz of[-6,-1,4]){rod(scene,mat(0x4a565e),[-16.7,0,zz],[-16.7,13,zz],.24);rod(scene,mat(0x4a565e),[16.7,0,zz],[16.7,13,zz],.24);}
 // Gantry crane rail over the test stand with trolley and hook.
 rod(scene,mat(0x37424a),[-16,12.6,1.2],[16,12.6,1.2],.14);rod(scene,mat(0x37424a),[-16,12.6,-3],[16,12.6,-3],.14);
 box(scene,mat(0xd8a23c),[6.5,12.3,-.9],[.9,.5,.7]);rod(scene,mat(0x37424a),[6.5,12.05,-.9],[6.5,10.9,-.9],.06);ball(scene,mat(0x37424a),[6.5,10.75,-.9],[.14,.18,.14]);
 // Roll-up door on the back wall with slat grooves.
 box(scene,mat(0x5f6b73),[9.8,4.7,-8.5],[5,9.4,.14]);
 for(let j=0;j<11;j++)box(scene,mat(0x525d64),[9.8,.6+j*.8,-8.4],[5,.07,.03]);
 rod(scene,mat(0x4a565e),[7.2,0,-8.4],[7.2,9.6,-8.4],.1);rod(scene,mat(0x4a565e),[12.4,0,-8.4],[12.4,9.6,-8.4],.1);
 // Concrete floor: expansion joints and oil stains.
 for(const xx of[-13.5,-6.75,0,6.75,13.5])box(scene,mat(0x39424a),[xx,.006,0],[.09,.012,19]);
 mesh(scene,new T.CylinderGeometry(.85,.85,.015,14),mat(0x2b3439),[9.2,.012,6.2]);
 mesh(scene,new T.CylinderGeometry(.6,.6,.015,12),mat(0x2b3439),[-10.4,.012,4.8]);
 // Safety station: extinguisher, first-aid box, ladder, notice board.
 mesh(scene,new T.CylinderGeometry(.14,.14,.62,10),mat(0xb84f42),[-8.6,1.35,-8.4]);
 box(scene,mat(0x8a9296),[-8.6,1.35,-8.52],[.34,.1,.1]);rod(scene,mat(0x263036),[-8.6,1.72,-8.4],[-8.45,1.9,-8.4],.03);
 box(scene,mat(0xb84f42),[-8.6,2.3,-8.55],[.5,.34,.05]);
 box(scene,mat(0x2f8f6f),[6.8,1.7,-8.55],[.62,.46,.18]);box(scene,mat(0xf2e2b8),[6.8,1.7,-8.45],[.34,.1,.02]);box(scene,mat(0xf2e2b8),[6.8,1.7,-8.45],[.1,.34,.02]);
 for(const zz of[2.0,2.6])rod(scene,mat(0x8a9296),[16.5,0,zz],[16.5,4.4,zz],.05);
 for(let j=0;j<7;j++)rod(scene,mat(0x8a9296),[16.5,.45+j*.55,1.9],[16.5,.45+j*.55,2.7],.045);
 box(scene,mat(0xd8a23c),[-6.2,5.4,-8.62],[1.5,2,.05]);box(scene,mat(0x263036),[-6.2,5.4,-8.56],[1.26,1.76,.05]);
 for(let j=0;j<3;j++)box(scene,mat(0xf2e2b8),[-6.55,6-.55*j,-8.53],[.55-((j+1)%2)*.2,.1,.02]);
}
const faceTo=(c,x,z)=>{c.root.rotation.y=Math.atan2(x-c.root.position.x,z-c.root.position.z);};
const presets={
 airport:[[[16,9,20],[-1,3.2,1]],[[10,4.6,12.5],[-2.2,2.8,1.2]],[[-5.5,3.2,10.5],[.6,2.6,1.3]],[[7.8,4.2,11],[2.4,2.7,1.5]]],
 fan:[[[8.4,4.4,10.5],[-2.2,3.2,.4]],[[-7.8,4.8,9.5],[-4.1,3.05,0]],[[3.2,5.6,8],[-3.5,3.05,.5]]],
 intake:[[[3.5,7.2,13],[-3.8,3.3,0]],[[-10.8,4.2,8.5],[-5.4,3.1,.2]],[[-8.8,3.2,6.8],[-5.9,3.2,0]]],
 compressor:[[[4.8,3.5,7.6],[-1.4,3,.05]],[[-2.8,5.4,7.2],[-1.6,3.05,0]],[[2.2,3.8,4.8],[.4,3.02,.12]]],
 combustor:[[[4.8,4.1,5.8],[2.05,3,.15]],[[1.3,2.7,5.6],[2.15,3.05,.1]],[[5.4,6.4,6.2],[2,3.15,0]]],
 turbine:[[[9.2,4.4,8.2],[4.35,3,.1]],[[10,3.3,4.8],[4.1,3.05,0]],[[1.8,5.2,9.5],[4.5,3.1,0]]],
 newton:[[[7.5,3.2,11],[-.6,1.15,0]],[[-5,3.6,9.5],[-.8,1.05,0]],[[1.5,2.2,7.5],[-1.4,1,0]]],
 bypass:[[[9.8,6.8,11.5],[.9,3.55,.6]],[[4.6,5.2,7.8],[1.5,3.5,.5]],[[-3.2,6.2,10.8],[-1.6,3.5,.3]]],
 thrust:[[[-15,7.5,17],[-1,2.7,1.2]],[[-6.5,4,12.5],[-3.2,2.4,1.5]],[[1.5,6.5,13.5],[-1.8,2.7,1.3]]],
 sky:[[[-4,9.5,17],[1,8.6,0]],[[5,11.5,15],[3,9.4,0]],[[-11,10.5,20],[-1,8.2,0]]]};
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
  for(let i=0;i<7;i++)mesh(scene,new T.ConeGeometry(.16,.42,8),mat(0xe07b3a),[1.2+i*2.2,.21,6.6],[1,1,1]);
  for(let i=0;i<4;i++)mesh(scene,new T.ConeGeometry(.16,.42,8),mat(0xe07b3a),[6.5+i*1.6,.21,4.2],[1,1,1]);
  // Fuel truck with sagging hose to the right wing.
  const fuel=new T.Group();scene.add(fuel);fuel.position.set(7.2,0,8.6);fuel.rotation.y=-.35;
  box(fuel,mat(0xd8d3c6),[0,.95,-.4],[1.7,1.1,2.6]);box(fuel,mat(0x31424e),[0,1.0,1.5],[1.5,.9,1.0]);
  mesh(fuel,new T.CylinderGeometry(.35,.35,.22,10).rotateX(Math.PI/2),mat(0x263036),[-.7,.35,1.1]);
  mesh(fuel,new T.CylinderGeometry(.35,.35,.22,10).rotateX(Math.PI/2),mat(0x263036),[.7,.35,1.1]);
  mesh(fuel,new T.CylinderGeometry(.35,.35,.22,10).rotateX(Math.PI/2),mat(0x263036),[-.7,.35,-.9]);
  mesh(fuel,new T.CylinderGeometry(.35,.35,.22,10).rotateX(Math.PI/2),mat(0x263036),[.7,.35,-.9]);
  rod(scene,mat(0x263036),[6.9,1.7,7.7],[6.6,2.4,6.2],.05);rod(scene,mat(0x263036),[6.6,2.4,6.2],[6.1,2.35,4.9],.05);
  // Baggage tug pulling two loaded carts.
  const tug=new T.Group();scene.add(tug);tug.position.set(-9.6,0,8.4);tug.rotation.y=.25;
  box(tug,mat(0x31424e),[0,.55,0],[1.2,.8,1.7]);box(tug,mat(0x263036),[0,1.15,.35],[1.0,.55,.8]);
  for(const w of[[-.6,.3,.6],[.6,.3,.6],[-.6,.3,-.6],[.6,.3,-.6]])mesh(tug,new T.CylinderGeometry(.3,.3,.2,10).rotateX(Math.PI/2),mat(0x263036),w);
  const bcart1=new T.Group();scene.add(bcart1);bcart1.position.set(-11.5,0,8.6);
  box(bcart1,mat(0x31424e),[0,.3,0],[1.7,.12,1.0]);rod(bcart1,mat(0x31424e),[.8,.36,.4],[1.25,.9,.3],.045);rod(bcart1,mat(0x31424e),[.8,.36,-.4],[1.25,.9,-.3],.045);
  for(const w of[[-.7,.15,.4],[.7,.15,.4],[-.7,.15,-.4],[.7,.15,-.4]])mesh(bcart1,new T.CylinderGeometry(.15,.15,.1,10).rotateX(Math.PI/2),mat(0x263036),w);
  box(bcart1,mat(0xb84f42),[-.4,.5,.2],[.5,.36,.6]);box(bcart1,mat(0x2b777b),[.3,.46,-.1],[.55,.3,.5]);box(bcart1,mat(0x8a6a3f),[.25,.78,.15],[.4,.26,.45]);
  const bcart2=new T.Group();scene.add(bcart2);bcart2.position.set(-13.5,0,8.7);
  box(bcart2,mat(0x31424e),[0,.3,0],[1.7,.12,1.0]);rod(bcart2,mat(0x31424e),[.8,.36,.4],[1.25,.9,.3],.045);rod(bcart2,mat(0x31424e),[.8,.36,-.4],[1.25,.9,-.3],.045);
  for(const w of[[-.7,.15,.4],[.7,.15,.4],[-.7,.15,-.4],[.7,.15,-.4]])mesh(bcart2,new T.CylinderGeometry(.15,.15,.1,10).rotateX(Math.PI/2),mat(0x263036),w);
  box(bcart2,mat(0x8a6a3f),[-.35,.48,0],[.5,.34,.55]);box(bcart2,mat(0x9aa4a8),[.35,.46,.15],[.45,.3,.5]);
  // Boarding stairs at the forward door.
  const stairs=new T.Group();scene.add(stairs);stairs.position.set(6.1,0,4.4);stairs.rotation.y=-2.1;
  box(stairs,mat(0x8a9296),[0,.9,0],[1.1,1.8,.2]);
  for(let i=0;i<6;i++)box(stairs,mat(0x9aa4a8),[0,.2+i*.26,.35-i*.17],[.9,.05,.34]);
  for(const s of[-1,1])rod(stairs,mat(0x31424e),[s*.5,.2,.55],[s*.5,2.0,-.35],.035);
  // Windsock on a pole.
  rod(scene,mat(0x9aa4a8),[-14.5,0,10.5],[-14.5,3.4,10.5],.06);
  const sock=mesh(scene,new T.ConeGeometry(.3,1.4,10).rotateZ(Math.PI/2),mat(0xe07b3a),[-13.8,3.35,10.5]);
  // Rotating radar dish on the tower roof.
  const radar=mesh(scene,new T.CylinderGeometry(.5,.7,.22,10),mat(0xd8d3c6),[13,10.75,-9]);
  scene.userData.radar=radar;scene.userData.sock=sock;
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
  add('airport',scene,(t,u)=>{plane.root.position.x=-6+u*14;plane.update(t,{roll:u*14});heads.forEach(h=>h.update(t));[marshal,crew1,crew2,kai].forEach(c=>c.update(t,{look:Math.sin(t*.4)*.1}));scene.userData.radar.rotation.y=t*.8;scene.userData.sock.rotation.z=.12*Math.sin(t*1.3);});}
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
   const curve=new T.CatmullRomCurve3([new T.Vector3(-13,3.6+dy,1.5+dz*.8),new T.Vector3(-9.5,3.4+dy*.5,1+dz*.5),new T.Vector3(-7,3.2+dy*.2,.6+dz*.25),new T.Vector3(-6.05,3,0)]);
   streams.push(flow(scene,curve,{count:38,color:0xaed4ea,color2:0xe8f2f8,rate:.46,seed,along:u=>1-.38*u}));}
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
  const stream=flow(scene,core,{count:46,color:0xaed4ea,color2:0xe9b46a,rate:.26,size:.085,seed:5,along:u=>1-.55*u});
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
   const curve=new T.CatmullRomCurve3([new T.Vector3(1.72,3+dy-.35,dz*.9),new T.Vector3(1.95,3+dy*.6,dz*.5),new T.Vector3(2.22,3+dy*.28,dz*.2)]);
   sprays.push(flow(scene,curve,{count:18,color:0xe9c06a,rate:.55,size:.05,seed,along:u=>1.6-.9*u}));}
  const hot=new T.CatmullRomCurve3([new T.Vector3(2.4,3,0),new T.Vector3(3.1,3,0),new T.Vector3(4,3,0),new T.Vector3(5.2,3,0),new T.Vector3(6.3,3,0)]);
  const exhaust=flow(scene,hot,{count:48,color:0xfff3d8,color2:0xff8c3a,rate:.46,size:.07,seed:9,opacity:.92,along:u=>.5+1.7*u});
  const spark=new T.Group();scene.add(spark);spark.position.set(2.3,3.45,1.05);
  ball(spark,new T.MeshBasicMaterial({color:0xffe9b8,transparent:true,opacity:.95}),[0,0,0],.09);
  for(const s of[-1,1])rod(spark,new T.MeshBasicMaterial({color:0xffd9a0}),[s*.16,.16,0],[-s*.16,-.16,0],.02);
  scene.userData.spark=spark;
  const mara=character(scene,{skin:SKINS[3],hair:{style:'bun',color:HAIRS[0]},headgear:'hardhat',outfit:{jacket:0xd8a23c,pants:0x3a4750,vest:true},accessory:'extinguisher',pose:'hold',phase:1.1});
  mara.root.position.set(4.4,0,3.4);mara.root.scale.setScalar(1.12);faceTo(mara,2,3);
  const kai=character(scene,{skin:SKINS[1],hair:{style:'curly',color:HAIRS[2]},headgear:'headphones',outfit:{jacket:0xd97b3a,pants:0x31424e},mouth:'open',pose:'point',phase:.4});
  kai.root.position.set(0,0,4.6);faceTo(kai,2,3);
  label(scene,'COMBUSTION CHAMBER',[2,7.4,0],.8);rod(scene,mat(0x56646c),[2,6.9,0],[2,4.4,0],.03);
  add('combustor',scene,(t,u)=>{engine.update(t);sprays.forEach(s=>s.update(t));exhaust.update(t);const cyc=(t%1.1)/1.1,flash=cyc<.16?1-cyc/.16:0;scene.userData.spark.visible=flash>0;scene.userData.spark.scale.setScalar(.5+flash*1.1);[mara,kai].forEach(c=>c.update(t,{look:Math.sin(t*.4)*.1}));});}
 // ---- Turbines: hot gas spins them; they power the front.
 {const scene=stage(0x33393d,40,90);hangar(scene);
  const engine=turbofan(scene,{scale:1.15});
  const hot=new T.CatmullRomCurve3([new T.Vector3(2.4,3,0),new T.Vector3(3.55,3,0),new T.Vector3(4.65,3,0),new T.Vector3(5.6,3,0),new T.Vector3(6.6,3,0),new T.Vector3(7.8,3.05,0)]);
  const stream=flow(scene,hot,{count:56,color:0xffe2c2,color2:0xff9a4a,rate:.52,size:.08,seed:13,opacity:.9,along:u=>.5+1.5*u});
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
  for(const xx of[-14,-7,7,14])box(scene,mat(0x56646c),[xx,1,-8.45],[1.1,.62,.5]);
  for(const xx of[-9,5]){rod(scene,mat(0x31424e),[xx,0,-7.7],[xx,4.7,-7.7],.09);rod(scene,mat(0x31424e),[xx,4.7,-7.7],[xx-.8,4.55,-7.4],.05);ball(scene,mat(0xf2e2b8),[xx-.85,4.5,-7.35],[.16,.1,.16]);}
  box(scene,mat(0x8a9296),[0,.045,4.6],[40,.06,1.7]);
  for(let i=0;i<5;i++)box(scene,mat(0xcfd8dc),[4.4+i*.85,.02,0],[.5,.02,3.4]);
  box(scene,mat(0x2f4450),[22,7,-14],[10,14,6]);box(scene,mat(0x34495a),[-22,6,-13],[9,12,5]);
  mesh(scene,new T.CylinderGeometry(.16,.18,.5,10),mat(0xb84f42),[8.8,.25,2.4]);ball(scene,mat(0xb84f42),[8.8,.56,2.4],[.14,.14,.14]);
  const car=new T.Group();scene.add(car);car.position.set(10.5,0,-2.8);
  box(car,mat(0x2b777b),[0,.55,0],[3.4,.6,1.5]);box(car,mat(0x31424e),[-.3,1.05,0],[1.8,.55,1.35]);
  for(const[wx,wz]of[[-1.1,.78],[1.1,.78],[-1.1,-.78],[1.1,-.78]])mesh(car,new T.CylinderGeometry(.3,.3,.22,10).rotateX(Math.PI/2),mat(0x263036),[wx,.3,wz]);
  box(car,mat(0xf2e2b8),[1.72,.55,.5],[.1,.16,.3]);box(car,mat(0xb84f42),[1.72,.55,-.5],[.1,.16,.3]);
  box(scene,mat(0x79523a),[-3.6,.5,5.4],[2,.12,.7]);box(scene,mat(0x31424e),[-4.4,.25,5.4],[.12,.5,.6]);box(scene,mat(0x31424e),[-2.8,.25,5.4],[.12,.5,.6]);box(scene,mat(0x79523a),[-3.6,.95,5.75],[2,.5,.1]);
  mesh(scene,new T.CylinderGeometry(.3,.26,.8,10),mat(0x3a4750),[-1.6,.4,5.8]);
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
  // One glide per run: position is the integral of a velocity pulse that
  // starts and ends at zero, as a pure function of run progress u — no
  // teleports, deterministic under seeks, cart always on set.
  const ext=new T.Group();scene.add(ext);ext.position.set(-2.4,0,-8.5);
  mesh(ext,new T.CylinderGeometry(.11,.11,.4,10),mat(0xb84f42),[0,1.5,-8.5]);
  box(ext,mat(0x56646c),[0,1.25,-8.62],[.3,.16,.12]);
  scene.userData.cart=demo;
  const TAU=Math.PI*2;
  add('newton',scene,(t,u)=>{
   const w=(1-Math.cos(TAU*Math.max(0,Math.min(1,u))))/2;
   demo.position.x=-4.6+4.8*(u-Math.sin(TAU*u)/TAU);
   demo.rotation.z=-.05*w;spray.update(t);spray.mesh.material.opacity=.3+.55*w;
   action.scale.set(.3+.95*w,1,1);reaction.scale.set(.5+.8*w,1,1);
   rider.update(t,{pose:u<.5?'hold':'point',look:0});
   cwheels.forEach(w2=>w2.rotation.z=-(demo.position.x)/.13);
   mara.update(t,{look:-.2});});}
 // ---- Bypass: the giant fan's clever trick.
 {const scene=stage(0x33393d,40,90);hangar(scene);
  const engine=turbofan(scene,{scale:1.15});
  const bypassStreams=[];
  for(const s of[-1,1]){
   const curve=new T.CatmullRomCurve3([new T.Vector3(-5.6,3,s*2.1),new T.Vector3(-3.4,3.15,s*2.5),new T.Vector3(-.5,3.3,s*2.65),new T.Vector3(2.5,3.35,s*2.6),new T.Vector3(4.4,3.2,s*2.2),new T.Vector3(5.8,3.05,s*1.4),new T.Vector3(6.9,3,s*.7)]);
   bypassStreams.push(flow(scene,curve,{count:54,color:0x9cc8e8,rate:.3,size:.11,seed:s*5+2}));
   const mid=new T.CatmullRomCurve3([new T.Vector3(-5.6,3.45,s*.9),new T.Vector3(-3.2,3.6,s*1.3),new T.Vector3(-.4,3.7,s*1.5),new T.Vector3(2.6,3.7,s*1.45),new T.Vector3(4.6,3.5,s*1.05),new T.Vector3(6.2,3.3,s*.5)]);
   bypassStreams.push(flow(scene,mid,{count:48,color:0x9cc8e8,rate:.3,size:.09,seed:s*3+7}));}
  const core=new T.CatmullRomCurve3([new T.Vector3(-2,3.1,0),new T.Vector3(0,3.05,0),new T.Vector3(2,3,0),new T.Vector3(4,3,0),new T.Vector3(6.4,3,0)]);
  const coreStream=flow(scene,core,{count:18,color:0xfff3d8,color2:0xff8c3a,rate:.4,size:.065,seed:17,opacity:.9,along:u=>.6+1.3*u});
  arrow(scene,0x53d3c0,[4.2,4.9,2.35],[9.8,4.9,2.35],.20);
  arrow(scene,0xf2b53c,[4.6,3.0,0],[6.0,3.0,0],.08);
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
 {const scene=stage(0xb96a3e,70,180,true);
  sun(scene,[26,3.5,-42],3.6);
  mesh(scene,new T.PlaneGeometry(120,10),mat(0xe8a86e),[0,-6.6,-46]).rotation.x=-.06;
  box(scene,mat(C.tarmac),[0,-7,4],[50,.4,10]);
  box(scene,mat(C.grass),[0,-7.2,0],[70,.4,30]);
  const plane=airliner(scene,{scale:1.1,skipWindows:[0,4,8,13,17]});
  const clouds=[];for(const[x,y,z,s]of[[-16,13,-14,1.5],[10,16,-18,2],[0,19,-26,2.4],[-24,17,-8,1.2],[18,10,-6,1.3],[-6,12,-10,1.7],[-30,22,-34,2.8],[26,24,-30,2.2],[-2,26,-44,3.2],[36,15,-20,1.4],[-34,24,-50,2.6],[26,28,-54,3],[2,32,-58,3.4]])clouds.push({g:cloud(scene,[x,y,z],s),x});
  const trail=flow(scene,new T.CatmullRomCurve3([new T.Vector3(-9,3.8,0),new T.Vector3(-18,4.6,.5),new T.Vector3(-30,6,1.1),new T.Vector3(-44,8,1.8)]),{count:46,color:0xfff1e2,rate:.25,size:.22,seed:31,opacity:0});
  const flock=new T.Group();scene.add(flock);flock.position.set(-14,11,-6);
  for(let i=0;i<4;i++){const bx=i*1.7-2.5;rod(flock,mat(0x263036),[bx-.5,i*.5,i*.4],[bx,i*.5+.14,i*.4],.035);rod(flock,mat(0x263036),[bx+.5,i*.5,i*.4],[bx,i*.5+.14,i*.4],.035);}
  clouds.forEach(c=>c.g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.set(0xffd9b8);}}));
  const heads=[];for(const[x,i]of[[4.9,0],[2.9,1],[.9,2],[-1.6,3],[-3.6,4]]){const h=passengerHead(plane.body,{skin:SKINS[(i+2)%6],hair:{style:['crop','bun','curly','ponytail','bald'][i],color:HAIRS[i%6]},iris:IRIS[i%4],phase:i*.7});h.root.position.set(x,.22,1.0);heads.push(h);}
  const marshal=character(scene,{skin:SKINS[2],hair:{style:'crop',color:HAIRS[1]},headgear:'eardefenders',outfit:{jacket:0xd8a23c,pants:0x33424a,vest:true},accessory:'wands',pose:'up',phase:.2});
  marshal.root.position.set(2,-6.8,3.4);marshal.root.scale.setScalar(.6);marshal.root.rotation.y=2.9;
  add('sky',scene,(t,u)=>{
   plane.root.position.set(-6+u*10,3.6+u*5.2,0);plane.root.rotation.z=.17;
   for(const g of plane.gearPivots)g.rotation.z=u>.3?Math.min(1.45,Math.max(0,(u-.3)*6)):0;
   plane.update(t,{roll:u*10,spin:2});
   clouds.forEach(c=>c.g.position.x=c.x-t*.45);
   trail.mesh.material.opacity=Math.min(.5,u*1.15);trail.update(t);
   flock.position.x=-14+Math.sin(t*.11)*2;flock.position.y=11+Math.sin(t*.23)*.4;
   heads.forEach(h=>h.update(t));marshal.update(t,{look:.3});});}
 return all;}
