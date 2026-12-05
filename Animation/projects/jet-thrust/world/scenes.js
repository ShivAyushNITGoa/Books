// ONE persistent, connected world (Carrington model). Zones live apart in
// space — hangar at the origin, apron through the big back-door opening,
// runway beyond it, street district east, sky above — and every shot frames
// a place inside this single scene graph. The turbofan, the airliner and
// the cast are built ONCE; per-scene effects are grouped and toggled by the
// active scene family. All motion is a pure function of absolute time.
import{T,mat,mesh,box,ball,rod,arrow,batch}from'./geometry.js';
import{C,M,label,airliner,turbofan,flow,cloud,sun}from'./props.js';
import{character,passengerHead,SKINS,HAIRS,IRIS}from'./characters.js';
export const ZONES={hangar:[0,0,0],apron:[0,0,-18],street:[26,0,-30],sky:[0,0,0]};
function stage(){const scene=new T.Scene();scene.background=new T.Color(0xa9bfd0);scene.fog=new T.Fog(0xa9bfd0,70,240);scene.add(new T.HemisphereLight(0xffeac7,0x2a3c51,2.5));const sunL=new T.DirectionalLight(0xffd8a3,3);sunL.position.set(18,30,14);scene.add(sunL);const rim=new T.DirectionalLight(0x9cc3d8,1.1);rim.position.set(-16,12,-10);scene.add(rim);return scene;}
function ground(parent,color,size=70,y=-.15){box(parent,mat(color),[0,y-.15,0],[size,.3,size]);}
const faceTo=(c,x,z)=>{c.root.rotation.y=Math.atan2(x-c.root.position.x,z-c.root.position.z);};
function tarmac(parent){
 ground(parent,C.grass,80);
 box(parent,mat(C.tarmac),[0,-.05,2],[62,.1,15]);
 box(parent,mat(C.tarmacDark),[0,-.02,1.4],[56,.09,8]);
 for(let i=0;i<14;i++)box(parent,mat(C.cream),[-24.5+i*3.8,.05,1.4],[1.7,.02,.4]);
 for(const s of[-1,1])for(let i=0;i<11;i++)ball(parent,mat(C.gold),[-25+i*5,.12,1.4+s*4.2],[.14,.14,.14]);
 // Perimeter fence, distant hangars, approach masts, hold-short line.
 for(let i=0;i<9;i++){rod(parent,mat(0x4a565e),[-32,0,-14+i*3.5],[-32,2,-14+i*3.5],.07);rod(parent,mat(0x4a565e),[32,0,-14+i*3.5],[32,2,-14+i*3.5],.07);}
 rod(parent,mat(0x4a565e),[-32,1.9,-14],[-32,1.9,14],.04);rod(parent,mat(0x4a565e),[32,1.9,-14],[32,1.9,14],.04);
 rod(parent,mat(0x4a565e),[-32,.9,-14],[-32,.9,14],.04);rod(parent,mat(0x4a565e),[32,.9,-14],[32,.9,14],.04);
 box(parent,mat(0x46525a),[26,3.2,-20],[11,6.4,5]);box(parent,mat(0x3a4750),[26,6.7,-20],[11.4,.5,5.4]);box(parent,mat(0x31424e),[26,2.6,-17.4],[7,4,.2]);
 box(parent,mat(0x46525a),[-26,2.6,-22],[9,5.2,4.5]);
 for(const[mx,mz]of[[-18,9],[-22,11.5]]){rod(parent,mat(0x4a565e),[mx,0,mz],[mx,7,mz],.12);rod(parent,mat(0x4a565e),[mx-1.5,6.6,mz],[mx+1.5,6.6,mz],.06);for(const lx of[-1,-.5,.5,1])ball(parent,mat(0xf2e2b8),[mx+lx,6.6,mz],[.08,.08,.08]);}
 box(parent,mat(0xd8a23c),[-2.5,.05,3.2],[.5,.02,4.2]);
}
function hangar(parent){
 ground(parent,C.concrete);
 // Back wall with a real doorway opening onto the apron (x 7.3..12.3).
 box(parent,mat(0x6d7479),[-4.85,7,-9],[24.3,14,.6]);
 box(parent,mat(0x6d7479),[14.65,7,-9],[4.7,14,.6]);
 box(parent,mat(0x6d7479),[9.8,11.6,-9],[5,4.8,.6]);
 box(parent,mat(0x3a4750),[3,4.5,-8.6],[10,9,.25]);
 for(const x of[-11,-5.5,0,5.5])rod(parent,mat(0x4a565e),[x,13.4,-8.2],[x,7,-8.2],.16);
 for(const x of[-8,-2.5,3]){rod(parent,mat(0x56646c),[x-2.4,12.2,-8.1],[x+2.4,12.2,-8.1],.12);rod(parent,mat(0x56646c),[x,13.4,-8.1],[x-2.4,12.2,-8.1],.09);rod(parent,mat(0x56646c),[x,13.4,-8.1],[x+2.4,12.2,-8.1],.09);}
 for(const x of[-8,0,8]){ball(parent,mat(0xf2e2b8),[x,10.6,2.5],[.32,.14,.32]);rod(parent,mat(0x3a4750),[x,12.6,2.5],[x,10.7,2.5],.05);}
 box(parent,mat(0x56646c),[0,-.1,7.5],[34,.2,3]);
 // Tool wall with hanging wrenches and drivers.
 for(const[x,y,w,h,c]of[[-12.5,7.4,.18,.9,0x9aa4a8],[-11.7,7.6,.14,.6,0xd8a23c],[-10.9,7.3,.2,1.0,0x9aa4a8],[-10.1,7.7,.12,.5,0xb84f42],[-9.3,7.4,.16,.8,0x9aa4a8],[-8.5,7.6,.14,.6,0xd8a23c]])
  {rod(parent,mat(c),[x,y+h/2,-8.7],[x,y-h/2,-8.7],w/2);ball(parent,mat(c),[x,y+h/2,-8.7],[.05,.05,.05]);}
 for(const x of[-12.5,-10.9,-9.3])box(parent,mat(0x4a565e),[x,8.1,-8.7],[.3,.06,.06]);
 // Workbench with vise and oil cans.
 box(parent,mat(0x79523a),[12.5,1.05,2.5],[3.4,.18,1.6]);box(parent,mat(0x3a4750),[12.5,.5,2.5],[3.2,.7,1.4]);
 box(parent,mat(0x9aa4a8),[13.4,1.35,2.5],[.3,.34,.4]);box(parent,mat(0x9aa4a8),[13.4,1.22,2.24],[.34,.1,.12]);
 mesh(parent,new T.CylinderGeometry(.14,.12,.34,10),mat(0xb84f42),[11.6,1.32,2.3]);
 mesh(parent,new T.CylinderGeometry(.14,.12,.34,10),mat(0x8a8d90),[11.9,1.32,2.75]);
 mesh(parent,new T.TorusGeometry(.55,.16,8,16),mat(0x8a6a3f),[-12.6,.55,4.2]).rotation.x=Math.PI/2;
 mesh(parent,new T.CylinderGeometry(.3,.3,.3,10),mat(0x56646c),[-12.6,.55,4.2]).rotation.x=Math.PI/2;
 for(const[x,z,c]of[[11.8,5.6,0xb84f42],[11.8,7.0,0x6d7479]]){mesh(parent,new T.CylinderGeometry(.42,.42,1.1,12),mat(c),[x,.55,z]);mesh(parent,new T.TorusGeometry(.43,.03,6,14),mat(0x3a4750),[x,.85,z]).rotation.x=Math.PI/2;mesh(parent,new T.TorusGeometry(.43,.03,6,14),mat(0x3a4750),[x,.3,z]).rotation.x=Math.PI/2;}
 // Low foreground crates for near-frame parallax on wide shots.
 box(parent,mat(0x79523a),[5.9,.36,9.7],[.9,.72,.9]);box(parent,mat(0x8a6a3f),[6.9,.3,10.3],[.7,.6,.7]);
 rod(parent,mat(0x56646c),[5.9,.86,9.7],[6.9,.74,10.3],.05);
 // Safety stripes boxing the engine stand area.
 for(const[x,z,w,d]of[[0,3.3,13.5,.16],[0,-3.3,13.5,.16],[-6.7,0,.16,6.6],[6.7,0,.16,6.6]])box(parent,mat(0xd8a23c),[x,.005,z],[w,.02,d]);
 // Blast deflector behind the exhaust.
 const defl=new T.Group();parent.add(defl);defl.position.set(9.6,0,0);defl.rotation.z=-.62;
 box(defl,mat(0x4a565e),[0,1.5,0],[2.6,3,.14]);
 for(let i=0;i<4;i++)box(defl,mat(0xd8a23c),[0,.5+i*.6,.09],[2.6,.12,.02]);
 rod(parent,mat(0x37424a),[8.8,0,.6],[9.2,2.2,.5],.09);rod(parent,mat(0x37424a),[8.8,0,-.6],[9.2,2.2,-.5],.09);
 // Control console.
 box(parent,mat(0x3a4750),[-3.4,.62,4.3],[1.1,1.24,.6]);box(parent,mat(0x263036),[-3.4,1.35,4.15],[.95,.5,.06]).rotation.x=-.5;
 ball(parent,mat(0xb84f42),[-3.7,1.32,4.5],[.05,.05,.05]);ball(parent,mat(0xd8a23c),[-3.55,1.32,4.5],[.05,.05,.05]);ball(parent,mat(0x53d3c0),[-3.4,1.32,4.5],[.05,.05,.05]);
 // Side walls with support columns and a personnel door to the street (z 1..3).
 box(parent,mat(0x5d6a72),[-17.2,7,-.5],[.6,14,19]);
 box(parent,mat(0x5d6a72),[17.2,7,-3.5],[.6,14,13]);
 box(parent,mat(0x5d6a72),[17.2,7,6.5],[.6,14,7]);
 box(parent,mat(0x5d6a72),[17.2,11.6,2],[.6,4.8,2]);
 for(const zz of[-6,-1,4]){rod(parent,mat(0x4a565e),[-16.7,0,zz],[-16.7,13,zz],.24);rod(parent,mat(0x4a565e),[16.7,0,zz],[16.7,13,zz],.24);}
 for(const zz of[1,3])rod(parent,mat(0x4a565e),[17.2,0,zz],[17.2,9.2,zz],.09);
 // Gantry crane rail over the test stand with trolley and hook.
 rod(parent,mat(0x37424a),[-16,12.6,1.2],[16,12.6,1.2],.14);rod(parent,mat(0x37424a),[-16,12.6,-3],[16,12.6,-3],.14);
 box(parent,mat(0xd8a23c),[6.5,12.3,-.9],[.9,.5,.7]);rod(parent,mat(0x37424a),[6.5,12.05,-.9],[6.5,10.9,-.9],.06);ball(parent,mat(0x37424a),[6.5,10.75,-.9],[.14,.18,.14]);
 // Partially rolled-up door slats over the apron doorway.
 for(let j=0;j<4;j++)box(parent,mat(0x5f6b73),[9.8,7+j*.75,-8.55],[4.9,.6,.1]);
 rod(parent,mat(0x4a565e),[7.3,0,-8.4],[7.3,9.4,-8.4],.1);rod(parent,mat(0x4a565e),[12.3,0,-8.4],[12.3,9.4,-8.4],.1);
 // Concrete floor: expansion joints and oil stains.
 for(const xx of[-13.5,-6.75,0,6.75,13.5])box(parent,mat(0x39424a),[xx,.006,0],[.09,.012,19]);
 mesh(parent,new T.CylinderGeometry(.85,.85,.015,14),mat(0x2b3439),[9.2,.012,6.2]);
 mesh(parent,new T.CylinderGeometry(.6,.6,.015,12),mat(0x2b3439),[-10.4,.012,4.8]);
 // Safety station: extinguisher, first-aid box, ladder, notice board.
 mesh(parent,new T.CylinderGeometry(.14,.14,.62,10),mat(0xb84f42),[-8.6,1.35,-8.4]);
 box(parent,mat(0x8a9296),[-8.6,1.35,-8.52],[.34,.1,.1]);rod(parent,mat(0x263036),[-8.6,1.72,-8.4],[-8.45,1.9,-8.4],.03);
 box(parent,mat(0xb84f42),[-8.6,2.3,-8.55],[.5,.34,.05]);
 box(parent,mat(0x2f8f6f),[6.8,1.7,-8.55],[.62,.46,.18]);box(parent,mat(0xf2e2b8),[6.8,1.7,-8.45],[.34,.1,.02]);box(parent,mat(0xf2e2b8),[6.8,1.7,-8.45],[.1,.34,.02]);
 for(const zz of[2.0,2.6])rod(parent,mat(0x8a9296),[16.5,0,zz],[16.5,4.4,zz],.05);
 for(let j=0;j<7;j++)rod(parent,mat(0x8a9296),[16.5,.45+j*.55,1.9],[16.5,.45+j*.55,2.7],.045);
 box(parent,mat(0xd8a23c),[-6.2,5.4,-8.62],[1.5,2,.05]);box(parent,mat(0x263036),[-6.2,5.4,-8.56],[1.26,1.76,.05]);
 for(let j=0;j<3;j++)box(parent,mat(0xf2e2b8),[-6.55,6-.55*j,-8.53],[.55-((j+1)%2)*.2,.1,.02]);
 // Wall clock high on the back wall.
 mesh(parent,new T.CylinderGeometry(.62,.62,.1,20),mat(0x263036),[4.4,10.4,-8.7]).rotation.x=Math.PI/2;
 mesh(parent,new T.CylinderGeometry(.52,.52,.11,20),mat(0xf2e8d8),[4.4,10.4,-8.68]).rotation.x=Math.PI/2;
 rod(parent,mat(0x263036),[4.4,10.4,-8.6],[4.4,10.82,-8.6],.045);rod(parent,mat(0x263036),[4.4,10.4,-8.6],[4.66,10.4,-8.6],.045);
 // Shelving bay with stacked parts boxes.
 box(parent,mat(0x4a565e),[-14.6,4.6,-7.4],[2.6,7.4,.7]);
 for(const yy of[1.7,3.5,5.3,7.1])box(parent,mat(0x56646c),[-14.6,yy,-7.0],[2.5,.12,1.1]);
 for(const[yy,xx,c]of[[1.95,-15.2,0xb84f42],[1.95,-14.0,0xd8a23c],[3.75,-15.4,0x53a687],[3.75,-14.2,0x9aa4a8],[5.55,-14.9,0xd8a23c],[5.55,-13.9,0xb84f42]])box(parent,mat(c),[xx,yy,-7.0],[.7,.5,.8]);
 // Dark ceiling closes the interior (the camera never sees the sky from inside).
 box(parent,mat(0x2c343a),[0,13.9,.5],[35.6,.5,20.6]);
}
// Closed-form airliner path shared by the world update and the camera
// direction (tracking framings) — one source of truth.
export function planeAt(t,runs){
 // ONE continuous flight: gate hold, accelerating ground roll during the
 // thrust run, then liftoff and a steady climb that carries through the
 // hangar interlude into the sky finale — never a teleport.
 const thrustRun=runs.find(r=>r.scene==='thrust');
 const GATE=[-2,0,-16.5];
 if(!thrustRun||t<thrustRun.start)return[...GATE];
 const te=thrustRun.end;
 if(t<=te){const du=(t-thrustRun.start)/(te-thrustRun.start);
  return[GATE[0],0,GATE[2]-34*du*du*(.55+.45*du)];}
 const dt=t-te;
 // Steady pitch-up then a gentle bank west: the climb arcs toward a cruise
 // altitude and slows, so the finale stays near the airfield (no runaway
 // distance) and the camera's look never has to reverse.
 return[-2-24*(1-Math.exp(-Math.max(0,dt-.6)/2.2)),
        // Steep early climb-out: the airliner clears the terminal band
        // (y5.4) within a second of liftoff, so the chase always frames it
        // against open sky — never against the building face.
        Math.min(16,1.5+11*(1-Math.exp(-Math.max(0,dt-.35)/1.5))),
        GATE[2]-34-14*Math.tanh(dt/2.2)];}
export function buildScenes(runs){
 const scene=stage();
 // Continuous base ground so no transfer ever crosses a void.
 box(scene,mat(C.grass),[0,-.35,-30],[260,.3,260]);
 const H=new T.Group();scene.add(H);
 const A=new T.Group();scene.add(A);A.position.set(...ZONES.apron);
 const S=new T.Group();scene.add(S);S.position.set(...ZONES.street);
 hangar(H);
 const fx={};const G=name=>{const g=new T.Group();H.add(g);fx[name]=g;return g;};
 // --- THE engine (built once) + interior cast.
 const engine=turbofan(H,{scale:1.15});
 const crew=(parent)=>({
  mara:character(parent,{skin:SKINS[3],hair:{style:'bun',color:HAIRS[0]},headgear:'hardhat',outfit:{jacket:0xd8a23c,pants:0x3a4750,vest:true},accessory:'tablet',pose:'hold',phase:.2}),
  kai:character(parent,{skin:SKINS[1],hair:{style:'curly',color:HAIRS[2]},headgear:'headphones',outfit:{jacket:0xd97b3a,pants:0x31424e},mouth:'open',pose:'point',phase:1.5}),
  walker:character(parent,{skin:SKINS[5],hair:{style:'short',color:HAIRS[3]},headgear:'eardefenders',outfit:{jacket:0xd8a23c,pants:0x3a4750,vest:true},walk:true,phase:.6})});
 const hc=crew(H);hc.mara.root.position.set(-2.6,0,3.4);hc.mara.root.scale.setScalar(1.12);faceTo(hc.mara,-4,3);
 hc.kai.root.position.set(1.8,0,5.6);faceTo(hc.kai,-4.1,3);
 hc.walker.root.position.set(-5,0,2.2);hc.walker.root.rotation.y=Math.PI/2;
 // --- Per-family effect groups (toggled by the active scene family).
 const gf=G('fan');label(gf,'THE FAN',[-4.7,7.6,0],.9);rod(gf,mat(0x56646c),[-4.7,7.1,0],[-4.7,4.3,0],.03);
 const gi=G('intake');const intakeStreams=[];
 for(const[dy,dz,seed]of[[.9,-2.6,3],[-.6,-2.2,6],[2.4,0,9],[-1.8,1.8,12]]){
  const curve=new T.CatmullRomCurve3([new T.Vector3(-13,3.6+dy,1.5+dz*.8),new T.Vector3(-9.5,3.4+dy*.5,1+dz*.5),new T.Vector3(-7,3.2+dy*.2,.6+dz*.25),new T.Vector3(-6.05,3,0)]);
  intakeStreams.push(flow(gi,curve,{count:38,color:0xaed4ea,color2:0xe8f2f8,rate:.46,seed,along:u=>1-.38*u}));}
 arrow(gi,0x8ee1dd,[-9.5,1.6,2.2],[-6.6,2.8,1.4],.13);arrow(gi,0x8ee1dd,[-10,5.2,-1.6],[-7,4,-.9],.13);
 const gc=G('compressor');
 const core=new T.CatmullRomCurve3([new T.Vector3(-5.4,3.45,0),new T.Vector3(-3,3.3,0),new T.Vector3(-2.3,3.2,0),new T.Vector3(-.35,3.12,0),new T.Vector3(1.45,3.06,0),new T.Vector3(2.1,3.05,0)]);
 const coreStream=flow(gc,core,{count:46,color:0xaed4ea,color2:0xe9b46a,rate:.26,size:.085,seed:5,along:u=>1-.55*u});
 for(const[x,y,z,dx,dy,dz]of[[.6,5.2,0,0,-1,0],[.6,1,0,0,1,0],[.6,3,3.4,0,0,-1],[.6,3,-1.1,0,0,1]])arrow(gc,0xe9b65c,[x,y,z],[x+dx*1.4,y+dy*1.4,z+dz*1.4],.11);
 label(gc,'COMPRESSORS',[-.5,7.2,0],.85);rod(gc,mat(0x56646c),[-.5,6.7,0],[.3,4.2,0],.03);
 const gb=G('combustor');const sprays=[];
 for(const[dy,dz,seed]of[[.86,0,3],[-.4,.72,7],[-.4,-.72,11]]){
  const curve=new T.CatmullRomCurve3([new T.Vector3(1.72,3+dy-.35,dz*.9),new T.Vector3(1.95,3+dy*.6,dz*.5),new T.Vector3(2.22,3+dy*.28,dz*.2)]);
  sprays.push(flow(gb,curve,{count:18,color:0xe9c06a,rate:.55,size:.05,seed,along:u=>1.6-.9*u}));}
 const hot=new T.CatmullRomCurve3([new T.Vector3(2.4,3,0),new T.Vector3(3.1,3,0),new T.Vector3(4,3,0),new T.Vector3(5.2,3,0),new T.Vector3(6.3,3,0)]);
 const exhaust=flow(gb,hot,{count:48,color:0xfff3d8,color2:0xff8c3a,rate:.46,size:.07,seed:9,opacity:.92,along:u=>.5+1.7*u});
 const spark=new T.Group();gb.add(spark);spark.position.set(2.3,3.45,1.05);
 ball(spark,new T.MeshBasicMaterial({color:0xffe9b8,transparent:true,opacity:.95}),[0,0,0],.09);
 for(const s of[-1,1])rod(spark,new T.MeshBasicMaterial({color:0xffd9a0}),[s*.16,.16,0],[-s*.16,-.16,0],.02);
 label(gb,'COMBUSTION CHAMBER',[2,7.4,0],.8);rod(gb,mat(0x56646c),[2,6.9,0],[2,4.4,0],.03);
 const gt=G('turbine');
 const hot2=new T.CatmullRomCurve3([new T.Vector3(2.4,3,0),new T.Vector3(3.55,3,0),new T.Vector3(4.65,3,0),new T.Vector3(5.6,3,0),new T.Vector3(6.6,3,0),new T.Vector3(7.8,3.05,0)]);
 const turbStream=flow(gt,hot2,{count:56,color:0xffe2c2,color2:0xff9a4a,rate:.52,size:.08,seed:13,opacity:.9,along:u=>.5+1.5*u});
 arrow(gt,0xe9b65c,[3.2,4.3,0],[-.2,4.3,0],.12);arrow(gt,0xe9b65c,[-.9,4.9,0],[-4.1,4.9,0],.12);
 label(gt,'TURBINES',[4.2,7.4,0],.8);rod(gt,mat(0x56646c),[4.2,6.9,0],[4.2,4.6,0],.03);
 label(gt,'POWER TO THE FAN',[-1.6,5.7,0],.55,'#8ee1dd');
 const gy=G('bypass');const bypassStreams=[];
 for(const s of[-1,1]){
  const curve=new T.CatmullRomCurve3([new T.Vector3(-5.6,3,s*2.1),new T.Vector3(-3.4,3.15,s*2.5),new T.Vector3(-.5,3.3,s*2.65),new T.Vector3(2.5,3.35,s*2.6),new T.Vector3(4.4,3.2,s*2.2),new T.Vector3(5.8,3.05,s*1.4),new T.Vector3(6.9,3,s*.7)]);
  bypassStreams.push(flow(gy,curve,{count:54,color:0x9cc8e8,rate:.3,size:.11,seed:s*5+2}));
  const mid=new T.CatmullRomCurve3([new T.Vector3(-5.6,3.45,s*.9),new T.Vector3(-3.2,3.6,s*1.3),new T.Vector3(-.4,3.7,s*1.5),new T.Vector3(2.6,3.7,s*1.45),new T.Vector3(4.6,3.5,s*1.05),new T.Vector3(6.2,3.3,s*.5)]);
  bypassStreams.push(flow(gy,mid,{count:48,color:0x9cc8e8,rate:.3,size:.09,seed:s*3+7}));}
 const core2=new T.CatmullRomCurve3([new T.Vector3(-2,3.1,0),new T.Vector3(0,3.05,0),new T.Vector3(2,3,0),new T.Vector3(4,3,0),new T.Vector3(6.4,3,0)]);
 const coreStream2=flow(gy,core2,{count:18,color:0xfff3d8,color2:0xff8c3a,rate:.4,size:.065,seed:17,opacity:.9,along:u=>.6+1.3*u});
 arrow(gy,0x53d3c0,[4.2,4.9,2.35],[9.8,4.9,2.35],.20);
 arrow(gy,0xf2b53c,[4.6,3.0,0],[6.0,3.0,0],.08);
 label(gy,'BYPASS AIR',[0,7.8,0],.85,'#8ee1dd');rod(gy,mat(0x56646c),[0,7.3,0],[1.2,5.1,1.6],.03);
 label(gy,'HOT CORE',[-2.2,6.4,0],.55,'#f4b26a');rod(gy,mat(0x56646c),[-1.6,6.1,0],[1.8,4.2,0],.03);
 // --- APRON ZONE: terminal, tower, parked airliner, ground support, runway.
 tarmac(A);
 box(A,mat(0xe4ded0),[-2,2.6,-10],[26,5.2,5]);
 box(A,mat(0x31424e),[-2,3.7,-7.4],[25.4,1.5,.2]);
 box(A,mat(0x9aa4a8),[-2,5.4,-9.4],[27,.3,6]);
 mesh(A,new T.CylinderGeometry(.9,1.1,9,12),mat(0xd8d3c6),[13,4.5,-9]);
 mesh(A,new T.CylinderGeometry(2,2.2,1.5,12),mat(C.accent),[13,9.6,-9]);
 box(A,mat(0x31424e),[13,9.6,-7.9],[3.4,1.1,.15]);
 rod(A,mat(0x9aa4a8),[13,10.4,-9],[13,12,-9],.05);ball(A,mat(C.red),[13,12.1,-9],[.09,.09,.09]);
 const bridge=new T.Group();A.add(bridge);bridge.position.set(4.4,2.6,-5.4);bridge.rotation.y=.6;
 box(bridge,mat(0x8a9296),[0,0,0],[4.2,.9,1.1]);box(bridge,mat(0x31424e),[2.2,0,0],[.7,1,.9]);
 const plane=airliner(A,{skipWindows:[0,4,8,13,17]});plane.root.position.set(-2,0,1.5);
 rod(A,mat(0x9aa4a8),[-14.5,0,10.5],[-14.5,3.4,10.5],.06);
 const sock=mesh(A,new T.ConeGeometry(.3,1.4,10).rotateZ(Math.PI/2),mat(0xe07b3a),[-13.8,3.35,10.5]);
 const radar=mesh(A,new T.CylinderGeometry(.5,.7,.22,10),mat(0xd8d3c6),[13,10.75,-9]);
 const truck=new T.Group();A.add(truck);truck.position.set(-8,0,6.5);
 box(truck,mat(C.red),[0,.75,0],[1.6,1,3]);box(truck,mat(0x31424e),[0,1.5,.9],[1.3,.7,1]);
 mesh(truck,new T.CylinderGeometry(.5,.5,2.2,10),mat(C.steel),[0,1.9,.4]).rotation.z=Math.PI/2;
 for(const w of[[-.7,.35,1.1],[.7,.35,1.1],[-.7,.35,-1.1],[.7,.35,-1.1]])mesh(truck,new T.CylinderGeometry(.35,.35,.22,10).rotateX(Math.PI/2),mat(0x263036),w);
 for(let i=0;i<7;i++)mesh(A,new T.ConeGeometry(.16,.42,8),mat(0xe07b3a),[1.2+i*2.2,.21,6.6]);
 const fuel=new T.Group();A.add(fuel);fuel.position.set(7.2,0,6.6);fuel.rotation.y=-.35;
 box(fuel,mat(0xd8d3c6),[0,.95,-.4],[1.7,1.1,2.6]);box(fuel,mat(0x31424e),[0,1.0,1.5],[1.5,.9,1.0]);
 for(const[x,z]of[[-.7,1.1],[.7,1.1],[-.7,-.9],[.7,-.9]])mesh(fuel,new T.CylinderGeometry(.35,.35,.22,10).rotateX(Math.PI/2),mat(0x263036),[x,.35,z]);
 rod(A,mat(0x263036),[6.9,1.7,5.7],[6.6,2.4,4.4],.05);
 // Runway extension with edge lights and a taxiway from the gate.
 box(A,mat(C.tarmac),[0,-.05,-55],[62,.1,72]);
 box(A,mat(C.tarmacDark),[0,-.02,-55],[40,.09,66]);
 for(const s of[-1,1])for(let i=0;i<14;i++)ball(A,mat(0xf2e2b8),[-19+s*38,.1,-22-i*5],[.13,.13,.13]);
 for(let i=0;i<12;i++)box(A,mat(C.cream),[0,.05,-24-i*5],[1.4,.02,.5]);
 rod(A,mat(0xf2e2b8),[-2,.06,1.2],[-2,.06,-22],.07);
 const marshal=character(A,{skin:SKINS[2],hair:{style:'crop',color:HAIRS[1]},headgear:'eardefenders',outfit:{jacket:0xd8a23c,pants:0x33424a,vest:true},accessory:'wands',pose:'up',phase:.4});
 marshal.root.position.set(2.6,0,6.2);marshal.root.scale.setScalar(1.05);faceTo(marshal,-2,1.5);
 const crew1=character(A,{skin:SKINS[4],hair:{style:'bald'},headgear:'hardhat',outfit:{jacket:0xd8a23c,pants:0x3a4750},accessory:'wrench',pose:'hold',phase:1.2});
 crew1.root.position.set(-5.4,0,4.6);faceTo(crew1,-2,1.5);
 const heads=[];for(const[x,i]of[[4.9,0],[2.9,1],[.9,2],[-1.6,3]]){const h=passengerHead(plane.body,{skin:SKINS[i%5],hair:{style:['crop','bun','curly','ponytail'][i],color:HAIRS[i%6]},iris:IRIS[i%4],phase:i*.9});h.root.position.set(x,.22,1.0);heads.push(h);}
 // Display turbofan on a plinth beside the taxiway (museum piece outdoors).
 const display=turbofan(A,{scale:.8});display.root.position.set(-11,0,6.4);
 box(A,mat(0x8a8d90),[-11,.25,6.4],[4.6,.5,3.4]);
 const gth=G('thrust');arrow(gth,0xe9b65c,[-2.4,.9,3.2],[-.6,.9,3.2],.13);arrow(gth,0xe9b65c,[-6.4,.7,5.2],[-4.4,.7,5.2],.13);
 const jet=new T.CatmullRomCurve3([new T.Vector3(-2,2.42,4.4),new T.Vector3(-2,2.5,1),new T.Vector3(-2,2.55,-2),new T.Vector3(-2,2.6,-5)]);
 const jetwash=flow(gth,jet,{count:30,color:0xd8e6ee,rate:.42,size:.08,seed:23,opacity:.8});
 // --- STREET ZONE (Newton's third law).
 ground(S,0x354852,50,-.02);
 for(let i=0;i<9;i++)box(S,mat(0x7c8f96),[-8+i*2,.03,0],[1.5,.02,.07]);
 box(S,mat(0x314653),[0,6,-9],[40,12,.5]);
 for(let i=0;i<6;i++)box(S,mat(0x3c5462),[i*7-17.5,2.2,-8.7],[4.6,1.2,.08]);
 for(const xx of[-14,-7,7,14])box(S,mat(0x56646c),[xx,1,-8.45],[1.1,.62,.5]);
 for(const xx of[-9,5]){rod(S,mat(0x31424e),[xx,0,-7.7],[xx,4.7,-7.7],.09);rod(S,mat(0x31424e),[xx,4.7,-7.7],[xx-.8,4.55,-7.4],.05);ball(S,mat(0xf2e2b8),[xx-.85,4.5,-7.35],[.16,.1,.16]);}
 box(S,mat(0x8a9296),[0,.045,4.6],[40,.06,1.7]);
 for(let i=0;i<5;i++)box(S,mat(0xcfd8dc),[4.4+i*.85,.02,0],[.5,.02,3.4]);
 box(S,mat(0x2f4450),[22,7,-14],[10,14,6]);box(S,mat(0x34495a),[-22,6,-13],[9,12,5]);
 mesh(S,new T.CylinderGeometry(.16,.18,.5,10),mat(0xb84f42),[8.8,.25,2.4]);ball(S,mat(0xb84f42),[8.8,.56,2.4],[.14,.14,.14]);
 const car=new T.Group();S.add(car);car.position.set(10.5,0,-2.8);
 box(car,mat(0x2b777b),[0,.55,0],[3.4,.6,1.5]);box(car,mat(0x31424e),[-.3,1.05,0],[1.8,.55,1.35]);
 for(const[wx,wz]of[[-1.1,.78],[1.1,.78],[-1.1,-.78],[1.1,-.78]])mesh(car,new T.CylinderGeometry(.3,.3,.22,10).rotateX(Math.PI/2),mat(0x263036),[wx,.3,wz]);
 box(S,mat(0x79523a),[-3.6,.5,5.4],[2,.12,.7]);box(S,mat(0x31424e),[-4.4,.25,5.4],[.12,.5,.6]);box(S,mat(0x31424e),[-2.8,.25,5.4],[.12,.5,.6]);box(S,mat(0x79523a),[-3.6,.95,5.75],[2,.5,.1]);
 mesh(S,new T.CylinderGeometry(.3,.26,.8,10),mat(0x3a4750),[-1.6,.4,5.8]);
 const demo=new T.Group();S.add(demo);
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
 const observer=character(S,{skin:SKINS[3],hair:{style:'ponytail',color:HAIRS[0]},outfit:{jacket:0x2b777b,pants:0x31424e},accessory:'clipboard',pose:'hold',phase:1.9});
 observer.root.position.set(3.4,0,2.6);observer.root.scale.setScalar(1.08);observer.root.rotation.y=-2.2;
 // --- SKY above the airfield: sun, haze, clouds, birds, contrail.
 sun(scene,[30,20,-135],4);
 mesh(scene,new T.PlaneGeometry(160,14),mat(0xe8c8a8),[0,-.4,-150]).rotation.x=-.06;
 const clouds=[];for(const[x,y,z,s]of[[-30,12,-30,1.5],[8,15,-48,2],[26,18,-66,2.4],[-26,16,-84,1.9],[14,11,-100,1.6],[-14,20,-112,2.8],[30,24,-92,2.2],[-38,14,-52,2],[4,26,-128,3.2],[-6,9,-64,1.4],[36,13,-40,1.5],[-22,23,-72,2.5],[18,21,-122,2.6],[-34,27,-106,2.2],[10,28,-160,2.4],[-12,30,-182,2.6]])clouds.push({g:cloud(scene,[x,y,z],s),x});
 clouds.forEach(c=>c.g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.set(0xffd9b8);}}));
 const flock=new T.Group();scene.add(flock);flock.position.set(-16,11,-56);
 for(let i=0;i<4;i++){const bx=i*1.7-2.5;rod(flock,mat(0x263036),[bx-.5,i*.5,i*.4],[bx,i*.5+.14,i*.4],.035);rod(flock,mat(0x263036),[bx+.5,i*.5,i*.4],[bx,i*.5+.14,i*.4],.035);}
 const trail=flow(scene,new T.CatmullRomCurve3([new T.Vector3(-2,4,-98),new T.Vector3(-2,7,-120),new T.Vector3(-2,10,-138),new T.Vector3(-2,11.5,-155)]),{count:46,color:0xfff1e2,rate:.25,size:.22,seed:31,opacity:0});
 // --- Schedule (baked from the compiled runs) for the plane and the cart.
 const runOf=n=>runs.find(r=>r.scene===n);
 const thrustRun=runOf('thrust'),skyRun=runOf('sky'),newtonRun=runOf('newton');
 const fanRuns=runs.filter(r=>r.scene==='fan');
 const GATE=[-2,0,1.5];
 scene.userData={planeWheels:plane.wheels,cart:demo,plane};
 const update=(t,runU,info)=>{
  const fam=info.shot.scene;
  for(const k in fx)fx[k].visible=k===fam;
  engine.update(t);display.update(t);
  // Airliner: the one continuous flight from planeAt (hold, roll, climb).
  const P=planeAt(t,runs);plane.root.position.set(P[0],P[1],P[2]);
  plane.root.rotation.z=P[1]>2?.12:0;
  for(const g of plane.gearPivots)g.rotation.z=P[1]>3?Math.min(1.45,Math.max(0,(P[1]-3)*1.2)):0;
  plane.update(t,{roll:Math.max(.6,-(P[2]+62.5))});
  jetwash.update(t);heads.forEach(h=>h.update(t));
  [marshal,crew1].forEach(c=>c.update(t,{look:Math.sin(t*.4)*.1}));
  radar.rotation.y=t*.8;sock.rotation.z=.12*Math.sin(t*1.3);
  // Hangar cast: the walker patrols only during fan narration, otherwise stands.
  const fr=fanRuns.find(r=>t>=r.start&&t<r.end);
  if(fr){const u=(t-fr.start)/(fr.end-fr.start);hc.walker.root.position.x=-6.5+9*u;hc.walker.update(t);}
  else{hc.walker.root.position.x=2.5;hc.walker.update(t,{pose:'hold'});}
  [hc.mara,hc.kai].forEach(c=>c.update(t,{look:Math.sin(t*.35)*.12}));
  // Engine family effects.
  intakeStreams.forEach(s=>s.update(t));coreStream.update(t);
  sprays.forEach(s=>s.update(t));exhaust.update(t);
  if(fam==='combustor'){const cyc=(t%1.1)/1.1,flash=cyc<.16?1-cyc/.16:0;spark.visible=flash>0;spark.scale.setScalar(.5+flash*1.1);}
  turbStream.update(t);bypassStreams.forEach(s=>s.update(t));coreStream2.update(t);
  // Street: the cart performs one glide across the Newton run.
  const nu=newtonRun?Math.max(0,Math.min(1,(t-newtonRun.start)/(newtonRun.end-newtonRun.start))):0;
  const w=(1-Math.cos(Math.PI*2*Math.max(0,Math.min(1,nu))))/2;
  demo.position.x=-4.6+4.8*(nu-Math.sin(Math.PI*2*nu)/Math.PI/2);
  demo.rotation.z=-.05*w;spray.update(t);spray.mesh.material.opacity=.3+.55*w;
  action.scale.set(.3+.95*w,1,1);reaction.scale.set(.5+.8*w,1,1);
  rider.update(t,{pose:nu<.5?'hold':'point',look:0});
  cwheels.forEach(w2=>w2.rotation.z=-(demo.position.x)/.13);
  observer.update(t,{look:-.2});
  // Sky life.
  clouds.forEach(c=>c.g.position.x=c.x-t*.45);
  trail.mesh.material.opacity=Math.min(.5,Math.max(0,P[1]-1.8)*.12);
  trail.update(t);
  flock.position.x=-16+Math.sin(t*.11)*2;flock.position.y=11+Math.sin(t*.23)*.4;};
 return{scene,update};
}
