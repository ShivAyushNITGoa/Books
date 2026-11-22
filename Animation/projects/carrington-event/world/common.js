import {T,box,ball,tube,segment,group,material,batch,label} from '../engine/geometry.js';
import {seedRandom,TAU} from '../engine/math.js';
export {T,box,ball,tube,segment,group,material,batch,label};
export const C={navy:0x111e36,blue:0x266b8c,cyan:0x68dce3,gold:0xffc278,
  cream:0xf5e9cb,brick:0x9e5c48,wood:0x805a3f,iron:0x344953,
  green:0x72f3b0,red:0xff7775,stone:0x8e9699,dark:0x101820};
export const glow=(c,intensity=1)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:intensity,roughness:.6});
export function line(parent,points,color=C.cyan,opacity=1) {
 const g=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p)));
 const l=new T.Line(g,new T.LineBasicMaterial({color,transparent:opacity<1,opacity}));parent.add(l);return l;
}
export function curve(parent,points,color=C.cyan,radius=.025) {
 const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 const m=new T.Mesh(new T.TubeGeometry(c,48,radius,5,false),material(color));parent.add(m);return {mesh:m,curve:c};
}
export function ring(parent,center,radius,color,rotation=[Math.PI/2,0,0],thickness=.025) {
 const m=new T.Mesh(new T.TorusGeometry(radius,thickness,6,64),glow(color,.4));
 m.position.fromArray(center);m.rotation.set(...rotation);parent.add(m);return m;
}
export function base(parent,w=64,d=36,color=0x273e4b) {
 // Locations share continuous terrain; no floating per-chapter platforms.
}
export function table(parent,x=0,z=0,w=3,d=1.25,y=1.04) {
 const r=group(parent,[x,0,z]);r.userData.tableCollider={min:[-w/2,y-.08,-d/2],max:[w/2,y+.08,d/2]};box(r,C.wood,[0,y,0],[w,.16,d]);
 for(const a of [-1,1])for(const b of [-1,1])box(r,0x493d36,[a*(w/2-.18),y/2,b*(d/2-.12)],[.12,y,.12]);
 return r;
}
export function fence(parent,x,z,width=20) {
 for(let a=-width/2;a<=width/2;a+=2){box(parent,C.iron,[x+a,.75,z],[.09,1.5,.09]);}
 for(const y of [.4,1.2])box(parent,C.iron,[x,y,z],[width,.07,.07]);
}
export function lamp(parent,x,z,modern=false) {
 const r=group(parent,[x,0,z]);tube(r,C.iron,[0,2.1,0],.075,4.2);
 box(r,C.iron,[.35,4.18,0],[.8,.1,.12]);
 if(modern)box(r,glow(0xffdba4,2),[.65,4.09,0],[.65,.07,.32]);
 else {box(r,glow(0xffca79,1.5),[0,4.42,0],[.35,.55,.35]);box(r,C.iron,[0,4.75,0],[.48,.1,.48]);}
 return r;
}
export function tree(parent,x,z,seed=1,palm=false) {
 const r=group(parent,[x,0,z]);const rng=seedRandom(seed);
 if(palm){
  segment(r,0x735f46,[0,0,0],[.5,5,0],.15);
  for(let i=0;i<8;i++){
   const a=i/8*TAU;curve(r,[[.5,5,0],[.5+Math.cos(a),5.7,Math.sin(a)],[.5+Math.cos(a)*2.6,4.7,Math.sin(a)*2.6]],0x416c5c,.13);
  }
 }else{
  tube(r,0x67513d,[0,1.2,0],.14,2.4);
  for(let i=0;i<4;i++)ball(r,0x365e58,[rng()-.5,2.7+i*.35,rng()-.5],[.9,1,.9]);
 }
 return r;
}
const historicalWindowMaterial=glow(0xe0bf7d,.65),modernWindowMaterial=glow(0xffd48a,.65);
export function building(parent,{x,z,w=5,h=6,d=5,color=C.brick,modern=false,windows=null}) {
 const r=group(parent,[x,0,z]);r.userData.building={x,z,w,h,d};box(r,color,[0,h/2,0],[w,h,d]);
 box(r,C.cream,[0,.15,0],[w+.12,.3,d+.12]);box(r,C.iron,[0,h+.1,0],[w+.3,.2,d+.3]);
 const wm=windows||(modern?modernWindowMaterial:historicalWindowMaterial);
 for(let row=1;row<h-1;row+=1.55)for(let col=-w/2+.6;col<w/2-.35;col+=1.15){
  box(r,C.iron,[col,row+.4,d/2+.016],[.69,1.0,.055]);
  box(r,wm,[col,row+.4,d/2+.05],[.52,.78,.025]);
  if(!modern){box(r,C.cream,[col,row+.4,d/2+.075],[.035,.79,.026]);box(r,C.cream,[col,row+.4,d/2+.075],[.53,.04,.027]);}
 }
 box(r,0x22303a,[0,.85,d/2+.02],[.9,1.7,.06]);
 // Side elevations, recessed entrance, parapet, roof plant and drainage.
 for(const side of [-1,1]){
  for(let row=1;row<h-1;row+=1.8)for(let zz=-d/2+.9;zz<d/2-.5;zz+=1.5){
   box(r,C.iron,[side*(w/2+.012),row+.35,zz],[.04,.92,.68]);
   box(r,wm,[side*(w/2+.035),row+.35,zz],[.02,.68,.49]);
  }
  box(r,C.stone,[side*(w/2-.12),h+.38,0],[.22,.55,d+.1]);
  tube(r,0x637475,[side*(w/2-.18),h/2,-d/2-.08],.055,h);
 }
 for(const zz of [-d/2+.12,d/2-.12])box(r,C.stone,[0,h+.38,zz],[w,.55,.22]);
 box(r,C.iron,[0,1.95,d/2+.4],[1.6,.1,.85]);
 box(r,0x8f9c99,[w*.2,h+.5,-d*.18],[w*.24,.75,d*.25]);
 for(let j=0;j<4;j++)box(r,0x4b6266,[w*.2,h+.9,-d*.26+j*.15],[w*.20,.025,.065]);
 if(!modern){for(let y=.7;y<h;y+=.48)line(r,[[-w/2,y,d/2+.012],[w/2,y,d/2+.012]],0xad7860,.35);}
 return r;
}
export function backdrop(parent,{modern=false,seed=9,windows=null,span=65,z=-15}={}) {
 const r=group(parent),rng=seedRandom(seed);
 for(let x=-span/2;x<span/2;x+=5.5){
  const h=modern?6+rng()*14:4+rng()*6;
  building(r,{x,z:z-rng()*5,w:4.5+rng(),h,d:4+rng()*2,
    color:modern?[0x334e65,0x526879,0x456172][Math.floor(rng()*3)]:[0x925b4c,0xb17a5b,0x7a685c][Math.floor(rng()*3)],modern,windows});
 }
 return r;
}
export function wire(parent,a,b,color=0x242d32,sag=.7,r=.028) {
 return curve(parent,[a,[(a[0]+b[0])/2,(a[1]+b[1])/2-sag,(a[2]+b[2])/2],b],color,r);
}
export function pole(parent,x,z,height=6) {
 tube(parent,0x70533d,[x,height/2,z],.10,height);
 for(const y of [height-.2,height-.65]){
  box(parent,C.wood,[x,y,z],[2.5,.1,.14]);
  for(const dx of [-1,-.5,.5,1])tube(parent,0xd6c3a0,[x+dx,y+.12,z],.08,.22);
 }
}
export function currentMarkers(parent,path,color=C.cyan,count=12,radius=.065) {
 // Same spherical geometry, positions and phase as individual markers, in one
 // instanced draw. This is batching, not a lower-resolution picture or fewer dots.
 const geometry=new T.SphereGeometry(1,radius<.07?8:24,radius<.07?6:16);
 const mesh=new T.InstancedMesh(geometry,glow(color,2),count);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(mesh);
 const matrix=new T.Matrix4(),size=new T.Vector3(radius,radius,radius),quaternion=new T.Quaternion();
 const update=t=>{
  for(let i=0;i<count;i++)matrix.compose(path.getPoint(((t*.18+i/count)%1+1)%1),quaternion,size),mesh.setMatrixAt(i,matrix);
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
 };
 update(0);update.mesh=mesh;return update;
}
export function sign(parent,title,subtitle,x=0,y=5,z=-3,w=10) {
 // Keep only wall-mounted local signs; editorial titles live in the HUD.
 if(y>7||w>14)return;
 label(parent,title,[x,y,z],w,.8,{background:'#152b3b',color:'#f8d39b'});
 if(subtitle)label(parent,subtitle,[x,y-.7,z+.01],w,.5,{background:'#152b3b',color:'#95dfe5'});
}
export function staticLayer(parent,build) {const r=group(parent);build(r);batch(r);return r;}

/** Physical chair matched to the actor's supported seated pelvis. */
export const SEAT={top:.62,hip:.76,torso:1.11,head:1.93,ankleZ:.37};
export function chair(parent,x=0,z=0,{modern=false}={}){
 const r=group(parent,[x,0,z]);r.name='chair';r.userData.seat={top:SEAT.top,x,z,backZ:z-.39};
 const frame=modern?0x3d5058:0x654732,seat=modern?0x52717c:0x967350;
 box(r,seat,[0,.565,-.045],[.80,.11,.76]);
 for(const xx of [-.31,.31])for(const zz of [-.34,.24]){
  box(r,frame,[xx,.265,zz],[.075,.53,.075]);
  if(zz<0)box(r,frame,[xx,1.04,zz-.045],[.075,.92,.075]);
 }
 for(const y of [.94,1.25,1.47])box(r,seat,[0,y,-.39],[.72,.105,.10]);
 for(const xx of [-.31,.31])segment(r,frame,[xx,.23,-.34],[xx,.23,.24],.025);
 r.userData.seat.width=.80;r.userData.seat.depth=.76;return r;
}
