import {T,group,box,tube,ball,segment,batch,C,glow} from './common.js';
/** All vehicles face local +X. Axles lie on Z; tires touch y=0.
 * Body, door, seats/windows, lamps and wheel transforms are independent. */
export function vehicle(parent,{bus=false,color=0x658e9c}={}){
 const root=group(parent),fixed=group(root),length=bus?7.4:3.6,width=bus?2.2:1.65,radius=bus?.48:.34;
 box(fixed,0x233039,[0,radius+.04,0],[length*.94,.18,width*.64]);
 const bodyShape=new T.Shape(),bottom=radius,top=bus?2.28:1.12,arch=radius+.065,back=-(bus?2.35:1.12),front=bus?2.4:1.1;
 bodyShape.moveTo(-length/2,bottom);bodyShape.lineTo(back-arch,bottom);bodyShape.absarc(back,bottom,arch,Math.PI,0,true);
 bodyShape.lineTo(front-arch,bottom);bodyShape.absarc(front,bottom,arch,Math.PI,0,true);bodyShape.lineTo(length/2,bottom);bodyShape.lineTo(length/2,top);bodyShape.lineTo(-length/2,top);bodyShape.closePath();
 const bodyGeo=new T.ExtrudeGeometry(bodyShape,{depth:width,bevelEnabled:false,curveSegments:14});bodyGeo.translate(0,0,-width/2);
 const bodyMesh=new T.Mesh(bodyGeo,new T.MeshStandardMaterial({color,roughness:.65}));fixed.add(bodyMesh);
 if(bus){
  box(fixed,0xd9d8bc,[0,2.34,0],[length,.15,width]);
  for(const side of [-1,1])for(let x=-2.85;x<=2.5;x+=.9){
   if(side===1&&x>1.5)continue;
   box(fixed,0x223f53,[x,1.87,side*(width/2+.012)],[.72,.66,.035]);
   box(fixed,0x87a9b2,[x,1.6,side*(width/2+.033)],[.7,.025,.02]);
  }
  // Door is inset in the side body, never a wheel or detached panel.
  box(fixed,0x273f4a,[3.32,1.35,width/2+.02],[.6,1.7,.035]);
  for(const x of [3.17,3.47])box(fixed,0x75979f,[x,1.65,width/2+.044],[.24,.8,.018]);
  box(fixed,0x294b5d,[length/2+.012,1.82,0],[.025,.88,width*.84]);
  box(fixed,0x263f4e,[-length/2-.012,1.82,0],[.025,.7,width*.75]);
  box(fixed,0x152e39,[length/2+.03,2.15,0],[.025,.2,width*.6]);
 }else{
  box(fixed,color,[-.25,1.22,0],[1.75,.48,width*.91]);
  for(const side of [-1,1])for(const x of [-.7,.15])box(fixed,0x244557,[x,1.28,side*(width*.455+.012)],[.69,.3,.026]);
  const windshield=box(fixed,0x527b8d,[.65,1.26,0],[.045,.34,width*.8]);windshield.rotation.z=.22;
  const rear=box(fixed,0x34536a,[-1.13,1.25,0],[.035,.3,width*.8]);rear.rotation.z=-.2;
  for(const side of [-1,1])for(const x of [-.65,.25])box(fixed,C.cream,[x,1.02,side*(width/2+.018)],[.18,.035,.02]);
 }
 for(const side of [-1,1]){
  box(fixed,glow(0xffe4aa,.8),[length/2+.025,bus?.9:.75,side*width*.33],[.06,.18,.3]);
  box(fixed,glow(0xc45143,.4),[-length/2-.025,bus?.9:.75,side*width*.33],[.06,.18,.24]);
  segment(fixed,C.iron,[length*.25,bus?1.9:1.3,side*width/2],[length*.23,bus?1.8:1.21,side*(width/2+.23)],.025);
  box(fixed,C.iron,[length*.23,bus?1.8:1.21,side*(width/2+.25)],[.18,.16,.08]);
 }
 const wheels=[];
 for(const x of [-(bus?2.35:1.12),bus?2.4:1.1])for(const side of [-1,1]){
  const wheel=group(root,[x,radius,side*width*.49]);
  tube(wheel,0x172126,[0,0,0],radius,bus?.26:.2).rotation.x=Math.PI/2;
  tube(wheel,0xa4aeb0,[0,0,side*(bus?.145:.115)],radius*.53,.025).rotation.x=Math.PI/2;
  for(let a=0;a<5;a++){const q=a*Math.PI*2/5;segment(wheel,0x576b72,[0,0,side*.14],[Math.cos(q)*radius*.45,Math.sin(q)*radius*.45,side*.14],.019);}
  batch(wheel);wheels.push(wheel);
 }
 batch(fixed);
 return {root,length,width,radius,wheels,update(distance){wheels.forEach(w=>w.rotation.z=-distance/radius);}};
}
export function streetLoop(z=0){
 const points=[[-68,0,z+2],[-35,0,z+2],[0,0,z+2],[35,0,z+2],[68,0,z+2],[76,0,z],[68,0,z-2],[35,0,z-2],[0,0,z-2],[-35,0,z-2],[-68,0,z-2],[-76,0,z]];
 return new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),true,'centripetal');
}
export function traffic(parent,{z=0}={}){
 const path=streetLoop(z),length=path.getLength(),fleet=[];
 for(let i=0;i<7;i++)fleet.push(vehicle(parent,{bus:i===3,color:[0xa76e58,0x648d99,0xbaa478,0xbb8e52][i%4]}));
 return {fleet,path,update(t){fleet.forEach((v,i)=>{
  const d=(t*3.6+i*length/fleet.length)%length,u=d/length,p=path.getPointAt(u),dir=path.getTangentAt(u);
  v.root.position.copy(p);v.root.rotation.y=Math.atan2(-dir.z,dir.x);v.update(d);
 });}};
}
