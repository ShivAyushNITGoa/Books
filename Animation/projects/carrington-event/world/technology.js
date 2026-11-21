import {T,group,box,ball,tube,segment,material,batch,base,table,C,glow,curve,currentMarkers,sign,ring,label,staticLayer} from './common.js';
import {makeActor} from './history.js';
import {makeEarth,makeSun} from './astronomy.js';
import {clamp,TAU} from '../engine/math.js';

function satellite(parent,x,y,z,scale=1){
 const root=group(parent,[x,y,z]);root.scale.setScalar(scale);
 const fixed=group(root);
 box(fixed,0xc6b78c,[0,0,0],[1.4,1.3,1.3]);
 for(const side of [-1,1]){
  segment(fixed,0xb3bfc6,[side*.5,0,0],[side*4,0,0],.045);
  box(fixed,0x204f82,[side*2.9,0,0],[3.2,.09,2]);
  for(let a=-1;a<=1;a+=.5)box(fixed,0x84b5cf,[side*2.9+a,.052,0],[.018,.009,1.95]);
  for(let b=-.8;b<=.8;b+=.4)box(fixed,0x84b5cf,[side*2.9,.053,b],[3.15,.009,.018]);
 }
 const dish=ball(fixed,0xe0d8be,[0,.3,1],[.65,.65,.16]);dish.rotation.x=.2;
 segment(fixed,0xe0d8be,[0,.3,1],[0,.3,1.7],.018);ball(fixed,C.gold,[0,.3,1.7],.08);
 for(const x of [-.4,.4])segment(fixed,C.iron,[x,.5,0],[x,2,0],.018);
 batch(fixed);return root;
}
export function makeOrbit(parent,{start,end}){
 base(parent,85,46,0x111f35);
 const earth=makeEarth(parent,[0,1,-7],10);
 const sats=[satellite(parent,-14,14,-2,.9),satellite(parent,12,12,3,.8),satellite(parent,0,18,-11,.6)];
 const paths=[[-14,14,-2],[12,12,3],[0,18,-11]].map(a=>curve(parent,[a,[a[0]*.4,10,3],[a[0]*.2,6,7]],C.cyan,.028));
 const markers=paths.map(p=>currentMarkers(parent,p.curve,C.cyan,10,.07));
 for(const y of [0,.6])ring(parent,[0,y,-7],14+y,C.blue,[.5,.2,0],.025);
 sign(parent,'SPACE SYSTEMS CAN BE DISRUPTED','SATELLITES · GNSS / GPS · RADIO · NOT TO SCALE',0,23,-14,28);
 const interference=Array.from({length:12},(_,i)=>{const r=ring(parent,[10,6,6],.5+i*.27,C.red,[0,.2,0],.018);return r;});
 return {kind:'orbit',actors:[],focus:[0,9,0],update(t,p){
  earth.update(t);sats.forEach((s,i)=>{s.rotation.y=.2+Math.sin(t*.13+i)*.25;s.rotation.z=Math.sin(t*.11+i)*.13;s.position.y=[14,12,18][i]+Math.sin(t*.12+i)*.5;});
  paths.forEach((path,i)=>path.mesh.visible=!(p>.55&&i===1));markers.forEach(f=>f(t));
  interference.forEach((r,i)=>{r.material.opacity=.15+.25*Math.abs(Math.sin(t*.7+i));r.material.transparent=true;});
  return {conditionalDisruption:true,earthDestroyed:false};
 }};
}
function phone(parent,x,z){
 box(parent,C.iron,[x,1.5,z],[1.5,2.8,.16]);box(parent,glow(0x387e9c,.4),[x,1.6,z+.09],[1.32,2.33,.02]);
 for(let i=0;i<6;i++)box(parent,[0x9de1d4,0xf1bc7d,0x9eacd0][i%3],[x-.37+(i%3)*.37,1.2+Math.floor(i/3)*.6,z+.11],[.23,.23,.02]);
}
export function makeGallery(parent,{start,end}){
 base(parent,75,35,0x344651);const fixed=group(parent);
 for(const x of [-24,-8,8,24]){
  box(fixed,C.cream,[x,.35,0],[9,.7,6]);box(fixed,0x1c3444,[x,3.4,-2.7],[10,6.8,.18]);
 }
 // Telegraph-era wiring, not a fake smartphone actually existing in 1859.
 table(fixed,-24,0,4,1.4);tube(fixed,C.gold,[-24,1.5,0],.15,.6);
 for(let x=-27;x<-21;x+=1)segment(fixed,C.iron,[x,2,-1],[x+.8,2.3,-1],.035);
 sign(parent,'1859','LIMITED ELECTRICAL DEPENDENCE',-24,5,-2.55,9);
 phone(fixed,-8,0);sign(parent,'LATER: SMARTPHONES','NOT PRESENT IN 1859',-8,5,-2.55,9);
 for(let i=0;i<3;i++){
  box(fixed,0x3b566b,[6+i*2,2,0],[1.4,3,.8]);
  for(let y=.8;y<3.3;y+=.35){box(fixed,0x192e3f,[6+i*2,y,.42],[1.15,.2,.04]);ball(fixed,glow(C.green,.5),[6+i*2+.4,y,.46],.035);}
 }
 sign(parent,'LATER: INTERNET','NOT PRESENT IN 1859',8,5,-2.55,9);
 satellite(fixed,24,2.5,0,.5);sign(parent,'LATER: GPS','NOT PRESENT IN 1859',24,5,-2.55,9);
 batch(fixed);sign(parent,'THEN ≠ NOW','HISTORICAL EVENT / MODERN HYPOTHETICAL CONSEQUENCES',0,9,-7,30);
 const actor=makeActor(parent,'gallery-researcher',{x:0,z:5,start,end,action:'work',glasses:true,
 walk:[[0,-25,5],[start,-25,5],[end,25,5],[400,25,5]]});
 return {kind:'gallery',actors:[actor],focus:[0,3,0],update(t,p){actor.update(t);return {anachronismsExplicitlyLabeled:true};}};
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
  ctx.fillText(protect?'PROTECTIVE ACTIONS · OPERATOR CONTROL':warning?'ALERT · CHECK GRID / SATELLITE PROCEDURES':'MONITORING · FORECAST UNCERTAINTY',25,360);
  texture.needsUpdate=true;
 }};
}
export function makeControl(parent,{start,end}){
 base(parent,56,34,0x52636c);const fixed=group(parent);
 box(fixed,0x1c344b,[0,5,-5],[26,10,.3]);
 for(const x of [-9,0,9])table(fixed,x,1.12,5,1.5);
 for(const x of [-10,-5,0,5,10])box(fixed,0x94c9c3,[x,9.5,-4.7],[3,.12,.12]);
 const screens=[monitor(parent,-8,6,-4.7,7,3.6),monitor(parent,0,6,-4.7,7,3.6),monitor(parent,8,6,-4.7,7,3.6)];
 for(const x of [-9,0,9]){
  box(fixed,0x293e4d,[x,1.16,.7],[2,.07,.65]);
  for(let a=-.8;a<.9;a+=.16)for(let b=.5;b<.95;b+=.15)box(fixed,0x77919b,[x+a,1.203,b],[.1,.018,.1]);
 }
 batch(fixed);sign(parent,'MONITOR · WARN · PROTECT','WARNINGS CAN HELP · THEY CANNOT STOP ERUPTIONS',0,11,-5,24);
 const actors=[-9,0,9].map((x,i)=>makeActor(parent,'controller-'+i,{x,z:0,color:[0x6b829b,0x8d8c63,0x9c7479][i],glasses:i===1,start,end,action:'monitor'}));
 const earth=makeEarth(parent,[-19,5,-2],2.8);
 const upstream=satellite(parent,-20,10,-1,.25);
 const link=curve(parent,[[-20,10,-1],[-12,12,-1],[0,10,-1]],C.cyan,.025);const flow=currentMarkers(parent,link.curve,C.cyan,14,.08);
 label(parent,'UPSTREAM MONITOR · NOT TO SCALE',[-18,1,-1],9,.45);
 return {kind:'control',actors,focus:[0,4,0],update(t,p){
  actors.forEach(a=>a.update(t));earth.update(t);flow(t);
  screens[0].update(t,{title:'SOLAR OBSERVATIONS',solar:true});
  screens[1].update(t,{title:'SPACE WEATHER ALERT',warning:p>.18,protect:p>.6});
  screens[2].update(t,{title:'GRID / SATELLITE OPERATIONS',warning:p>.3,protect:p>.6});
  return {warning:p>.18,protectiveAction:p>.6,guaranteedProtection:false};
 }};
}
