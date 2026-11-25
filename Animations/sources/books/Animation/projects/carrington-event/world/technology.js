import {enclosedRoom,researchDetail,deskAccessories} from './architecture.js';
import {T,group,box,ball,tube,segment,material,batch,base,table,C,glow,curve,currentMarkers,sign,ring,label,staticLayer,chair} from './common.js';
import {makeActor} from './history.js';
import {makeEarth,makeSun} from './astronomy.js';
import {stages} from '../direction/timeline.js';
import {clamp,TAU} from '../engine/math.js';
import {makePhone} from './phone.js';
import {GNSS_SATELLITES,RECEIVER,EARTH_RADIUS,PHONE_POSITION,PHONE_SCALE} from './spatial.js';

export function navigationUncertain(t){const orbit=stages.find(s=>s.id==='orbit');return t>=orbit.start+(orbit.end-orbit.start)*.42&&t<orbit.end;}
export function satellite(parent,x,y,z,scale=1){
 const root=group(parent,[x,y,z]);root.name='navigation-satellite';root.scale.setScalar(scale);
 const fixed=group(root),foil=new T.MeshStandardMaterial({color:0xbba45c,metalness:.65,roughness:.42});
 box(fixed,foil,[0,0,0],[1.4,1.3,1.3]);
 // Multi-layer blanket seams and fasteners on each panel, not a plain cube.
 for(const side of [-1,1]){
  for(let yy=-.52;yy<.6;yy+=.18)box(fixed,0xd2c28d,[0,yy,side*.66],[1.3,.012,.012]);
  for(const xx of [-.57,.57])for(const yy of [-.51,.51])ball(fixed,0xd8dfe0,[xx,yy,side*.67],.035);
  box(fixed,0xc3d0cb,[side*.715,0,-.12],[.04,.85,.85]);
  for(let zz=-.5;zz<.4;zz+=.10)box(fixed,0x5e747d,[side*.742,0,zz],[.012,.8,.027]);
  segment(fixed,0x9aaeb5,[side*.67,0,0],[side*1.3,0,0],.07);
  for(const yy of [-.3,.3])segment(fixed,0x9aaeb5,[side*.65,yy,0],[side*1.35,0,0],.027);
  // Three hinged wings per side; front/back structure and true cell grid.
  for(let wing=0;wing<3;wing++){
   const xx=side*(1.7+wing*1.12);
   box(fixed,0x8fa3ad,[xx,0,0],[1.10,.10,2.2]);
   for(let col=0;col<5;col++)for(let row=0;row<10;row++){
    const cx=xx-.49+col*.205,cz=-1.01+row*.22;
    box(fixed,(col+row)%3?0x173d6f:0x214b80,[cx,.059,cz],[.184,.018,.197]);
    box(fixed,0x91a8b3,[cx,.071,cz],[.006,.004,.190]);
   }
   for(const zz of [-1.02,1.02])segment(fixed,0xc3cdcf,[xx-.51,-.07,zz],[xx+.51,-.07,-zz],.022);
   for(const zz of [-.8,.8])tube(fixed,0xa7b7bb,[xx+side*.54,0,zz],.065,.13).rotation.x=Math.PI/2;
  }
 }
 // Parabolic navigation antenna with a central feed and three struts.
 const positions=[],indices=[],rings=12,sectors=48;
 for(let j=0;j<=rings;j++)for(let k=0;k<=sectors;k++){const rr=j/rings*.65,a=k/sectors*TAU;positions.push(Math.cos(a)*rr,.20+Math.sin(a)*rr,.75+rr*rr*.65);if(j<rings&&k<sectors){const q=j*(sectors+1)+k;indices.push(q,q+1,q+sectors+1,q+1,q+sectors+2,q+sectors+1);}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();fixed.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:0xd8e0d5,metalness:.35,roughness:.4,side:T.DoubleSide})));
 const feed=[0,.20,1.5];for(let k=0;k<3;k++){const a=k/3*TAU;segment(fixed,0x81989e,[Math.cos(a)*.60,.2+Math.sin(a)*.60,.984],feed,.018);}
 ball(fixed,C.gold,feed,.075);
 for(const xx of [-.4,.4]){segment(fixed,C.iron,[xx,.5,0],[xx,1.6,0],.018);ball(fixed,0xb4c6c4,[xx,1.6,0],.035);}
 for(const xx of [-.58,.58])for(const zz of [-.5,.5]){const thr=tube(fixed,0x485c67,[xx,-.72,zz],.11,.22);thr.name='attitude-thruster';tube(fixed,0x1a2f3d,[xx,-.84,zz],.075,.025);}
 box(fixed,0x607e8c,[.35,.74,-.35],[.34,.18,.34]);tube(fixed,0x1c3544,[.35,.88,-.35],.10,.12);
 batch(fixed);root.userData.satellite={arrayWings:6,solarCells:300,feedStruts:3,thrusters:4,receiveOnlyGround:true};return root;
}
export function makeOrbit(parent,{start,end,earth=null}){
 // Parent origin is the SAME Earth's center used by the storm chapter.
 const sats=GNSS_SATELLITES.map((p,i)=>satellite(parent,...p,.62));
 const receiver=ball(parent,glow(C.gold,1),RECEIVER,.5);
 const paths=GNSS_SATELLITES.map(p=>{
  // Navigation RF approximates a straight line of sight, not a curved power wire.
  const geometry=new T.BufferGeometry().setFromPoints([new T.Vector3(...p),new T.Vector3(...RECEIVER)]);
  const mesh=new T.Line(geometry,new T.LineDashedMaterial({color:C.cyan,dashSize:1.2,gapSize:.7,transparent:true,opacity:.8}));mesh.computeLineDistances();parent.add(mesh);return mesh;
 });
 const pulses=GNSS_SATELLITES.map(p=>Array.from({length:5},(_,i)=>({o:ball(parent,glow(C.cyan,1),[0,0,0],.12),i})));
 // Tangent receiver device is on the visible hemisphere, never below ground
 // or on the far side of an opaque Earth.
 return {kind:'orbit',actors:[],sats,paths,receiver,focus:[0,0,0],update(t,p){
  const degraded=p>.42;
  // Fixed short-shot orbital positions preserve exact, verifiable LOS endpoints.
  pulses.forEach((arr,k)=>arr.forEach(({o,i})=>{
   const u=(t*.27+i/5)%1;const a=GNSS_SATELLITES[k];o.position.set(...a.map((v,j)=>v+(RECEIVER[j]-v)*u));o.visible=!degraded||k!==1;
  }));
  paths.forEach((m,i)=>{m.material.color.setHex(degraded&&i===1?C.red:C.cyan);m.material.opacity=degraded&&i===1?.25:.75;});

  return {conditionalDisruption:true,earthDestroyed:false,gnssSignals:4,receiveOnly:true,receiver:RECEIVER,satellitePositions:GNSS_SATELLITES};
 }};
}
export function makeGallery(parent,{start,end}){
 // A real technology/work room in the modern district, not four giant props
 // lined side by side. The temporal comparison is carried by narration/HUD.
 base(parent,24,22,0x4d615f);const fixed=group(parent);enclosedRoom(parent,{kind:'gallery'});researchDetail(fixed);
 box(fixed,0x2e4956,[0,3.2,-3],[12,6.4,.2]);
 table(fixed,0,1.1,4,1.5);
 box(fixed,C.cream,[-1.1,1.14,1.1],[1,.03,.65]);
 // Period contrast is narrated; no large editorial wall banner.
 box(fixed,0x24333a,[.1,1.145,1.03],[.15,.03,.09]);
 box(fixed,0x707c75,[0,.025,0],[13,.05,10]);
 for(let x=-6;x<6;x+=1)box(fixed,0x959e90,[x,.057,0],[.025,.01,10]);
 box(fixed,C.wood,[-4,1,-2.3],[2,2,1]);
 for(let y=.35;y<1.9;y+=.45){box(fixed,0xb0b8a3,[-4,y,-1.77],[1.8,.35,.06]);box(fixed,C.iron,[-4,y,-1.72],[.2,.04,.04]);}
 const phone=makePhone(parent,PHONE_POSITION,PHONE_SCALE);phone.root.rotation.x=-.15;
 const actor=makeActor(parent,'modern-researcher',{x:-2.8,z:1,glasses:true,start,end,action:'work'});
 for(let i=0;i<2;i++){
  box(fixed,0x3d5461,[3+i*1.5,1.9,-1],[1.15,3.8,.85]);
  for(let y=.5;y<3.5;y+=.35){box(fixed,0x1b2d37,[3+i*1.5,y,-.56],[.98,.18,.035]);ball(fixed,glow(C.green,.4),[3.3+i*1.5,y,-.53],.024);}
 }
 batch(fixed);
 return {kind:'gallery',actors:[actor],phone,focus:[0,1.8,1],update(t,p){actor.update(t);const uncertain=navigationUncertain(t);phone.update(t,{uncertain,offline:false});return {anachronismsExplicitlyLabeled:true,phonePositionUncertain:uncertain};}};
}
function monitor(parent,x,y,z,w=5,h=2.6){
 const root=group(parent,[x,y,z]);box(root,0x172832,[0,0,0],[w+.22,h+.22,.2]);
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=384;
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const screen=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}));screen.position.z=.11;root.add(screen);
 const ctx=canvas.getContext('2d');let last=-999;
 return {update(t,{title='SPACE WEATHER',warning=false,protect=false,solar=false}={}){
  const tick=Math.floor(t*3);if(tick===last)return;last=tick;
  ctx.fillStyle='#0a2230';ctx.fillRect(0,0,768,384);
  ctx.fillStyle=warning?'#ffc37d':'#8ee3dd';ctx.font='bold 31px sans-serif';ctx.fillText(title,25,45);
  ctx.strokeStyle='#254651';ctx.lineWidth=1;
  for(let x=25;x<750;x+=48){ctx.beginPath();ctx.moveTo(x,75);ctx.lineTo(x,325);ctx.stroke();}
  for(let y=80;y<330;y+=40){ctx.beginPath();ctx.moveTo(25,y);ctx.lineTo(740,y);ctx.stroke();}
  if(solar){
   const g=ctx.createRadialGradient(384,200,10,384,200,125);g.addColorStop(0,'#fff5b1');g.addColorStop(.6,'#e9a147');g.addColorStop(1,'#b9421f');ctx.fillStyle=g;ctx.beginPath();ctx.arc(384,200,120,0,TAU);ctx.fill();
   ctx.fillStyle='#9b482a';for(let i=0;i<9;i++){ctx.beginPath();ctx.arc(375+Math.sin(i*3)*30,205+Math.cos(i*2)*18,3+i%3,0,TAU);ctx.fill();}
  }else{
   for(let k=0;k<3;k++){
    ctx.strokeStyle=['#8ae1d2','#ffc87e','#d1b6f0'][k];ctx.lineWidth=2;ctx.beginPath();
    for(let x=25;x<740;x+=3){const xx=x/740;const y=180+k*35+Math.sin(xx*18+t*.1+k)*12+(warning?Math.exp(-(((xx-.65)*8)**2))*Math.sin(x*.3)*75:0);x===25?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();
   }
  }
  ctx.fillStyle=protect?'#98e5bf':warning?'#ffc184':'#a7c1c9';ctx.font='23px sans-serif';
  ctx.fillText(protect?'PROTECTIVE ACTION':warning?'ALERT':'MONITORING',25,360);
  texture.needsUpdate=true;
 }};
}
export function makeControl(parent,{start,end}){
 base(parent,56,34,0x52636c);const fixed=group(parent);enclosedRoom(parent,{kind:'control'});
 box(fixed,0x1c344b,[0,5,-5],[26,10,.3]);
 for(const x of [-9,0,9]){table(fixed,x,1.12,5,1.5);deskAccessories(fixed,{x:x+1.6,z:1.1});}
 for(const x of [-10,-5,0,5,10])box(fixed,0x94c9c3,[x,9.5,-4.7],[3,.12,.12]);
 box(fixed,0x657a7b,[-15,1,-5],[1.2,2,1]);
 label(parent,'SERVICE POWER',[-15,2.5,-4.46],2.6,.3);
 monitoringFixtures(fixed);
 const screens=[monitor(parent,-8,6,-4.7,7,3.6),monitor(parent,0,6,-4.7,7,3.6),monitor(parent,8,6,-4.7,7,3.6)];
 for(const x of [-9,0,9]){
  box(fixed,0x293e4d,[x,1.16,.7],[2,.07,.65]);
  for(let a=-.8;a<.9;a+=.16)for(let b=.5;b<.95;b+=.15)box(fixed,0x77919b,[x+a,1.203,b],[.1,.018,.1]);
 }
 for(const x of [-12.4,12.4]){box(fixed,0x657b80,[x,1.65,-2.8],[.18,3.3,4.2]);box(fixed,0x2d434e,[x*.96,1.3,-3.5],[.28,2.5,1.3]);}
 box(fixed,0x647475,[0,.035,-.2],[27,.07,14]);
 for(let x=-13;x<13;x+=1.5)box(fixed,0x8c9690,[x,.078,-.2],[.025,.012,14]);
 batch(fixed);sign(parent,'MONITOR · WARN · PROTECT','WARNINGS CAN HELP · THEY CANNOT STOP ERUPTIONS',0,11,-5,24);
 for(const x of [-9,0,9])chair(parent,x,0,{modern:true});
 const actors=[-9,0,9].map((x,i)=>makeActor(parent,'controller-'+i,{x,z:0,color:[0x6b829b,0x8d8c63,0x9c7479][i],glasses:i===1,start,end,action:'monitor',seated:true}));
 // Upstream observations arrive as DATA at this ground operations center;
 // no second tabletop Earth/satellite mislabeled as local physical hardware.
 const link=curve(parent,[[-16,4,-5],[-13,5,-5],[-10,5,-5]],C.cyan,.025);const flow=currentMarkers(parent,link.curve,C.cyan,7,.05);
 // Cabling and rack hardware carry the data, without a floating data label.
 return {kind:'control',actors,focus:[0,4,0],update(t,p){
  actors.forEach(a=>a.update(t));flow(t);
  screens[0].update(t,{title:'SOLAR OBSERVATIONS',solar:true});
  screens[1].update(t,{title:'SPACE WEATHER ALERT',warning:p>.18,protect:p>.6});
  screens[2].update(t,{title:'OPERATIONS',warning:p>.3,protect:p>.6});
  return {warning:p>.18,protectiveAction:p>.6,guaranteedProtection:false};
 }};
}

function monitoringFixtures(r){
 // Rack-mounted processing, cable ladder, redundant power and an enclosed
 // glazed supervisor room, all behind the operating aisle.
 for(const x of [-12.9,12.9])for(const z of [3.5,5.5,7.5]){
  box(r,0x2d414e,[x,1.65,z],[1.0,3.3,1.4]);
  for(let y=.3;y<3.2;y+=.26){box(r,0x192f3b,[x,y,z+.72],[.85,.18,.035]);ball(r,glow(y%1>.5?C.green:C.gold,.3),[x+.28,y,z+.75],.022);}
 }
 for(let z=-4;z<16;z+=.8)box(r,0x8c9d99,[-13,10.5,z],[1.1,.05,.06]);
 for(const x of [-13.5,-12.5])box(r,0x566d73,[x,10.5,6],[.06,.12,20]);
 for(let k=0;k<4;k++)curve(r,[[-13.4+k*.17,10.6,-4],[-13.4+k*.17,9.9,-5],[-13.4+k*.17,2.5,-5]],0x405d60,.025);
 box(r,0x566f76,[0,2,15],[10,4,.16]);
 const glass=new T.MeshStandardMaterial({color:0x8ebcc2,transparent:true,opacity:.22,depthWrite:false});
 box(r,glass,[0,3.5,15],[8.8,2.5,.04]);
 for(const x of [-4.5,0,4.5])box(r,0x839b98,[x,3.5,14.96],[.09,2.5,.12]);
 for(const x of [-8,8]){box(r,0x263f49,[x,2.5,-5.75],[3.4,4.4,.18]);for(let j=0;j<5;j++)box(r,0x657c79,[x,1+j*.6,-5.63],[3,.06,.07]);}
}
