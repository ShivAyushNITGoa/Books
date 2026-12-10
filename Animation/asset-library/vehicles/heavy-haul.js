import {T,group,box,tube,segment,ball,material,batch,line} from '../compat/carrington/common.js';
import {smooth,clamp} from '../compat/legacy/src/math.js';
export const HAUL={deckTop:1.04,deckLength:12.8,deckWidth:3.6,tireRadius:.46,kingpin:[6.0,1.58,0],fifthWheel:[6.0,1.58,0],loadBottom:1.16,loadHeight:2.8,loadWidth:2.55,loadLength:4.8};
/** Connected heavy-haul low-loader and purpose-built three-axle tractor.
 * Transport bushings are removed/capped, cargo rests on timber saddles and
 * chains terminate at actual deck/cargo lugs. No passenger car as a tractor. */
export function makeHeavyHaul(parent){
 const root=group(parent),fixed=group(root),wheels=[];
 const tireMat=material(0x172527),rimMat=material(0xaab4ad);
 function axle(x,zs,r=.46){
  segment(fixed,0x293c42,[x,r,-1.65],[x,r,1.65],.11);
  for(const z of zs){const wheel=group(root,[x,r,z]);tube(wheel,tireMat,[0,0,0],r,.30).rotation.x=Math.PI/2;
   tube(wheel,rimMat,[0,0,Math.sign(z)*.17],r*.54,.035).rotation.x=Math.PI/2;
   for(let j=0;j<8;j++){const a=j*Math.PI/4;ball(wheel,0x4a5c60,[Math.cos(a)*r*.32,Math.sin(a)*r*.32,Math.sign(z)*.195],.025);}
   batch(wheel);wheels.push({root:wheel,radius:r});}
 }
 box(fixed,0x743e32,[0,.98,0],[HAUL.deckLength,.12,HAUL.deckWidth]);
 for(const z of [-1.35,1.35])box(fixed,0x354649,[0,.64,z],[12.3,.20,.20]);
 for(let x=-6;x<6.4;x+=.7)box(fixed,0xa39470,[x,1.055,0],[.64,.03,3.34]);
 for(const x of [-5.4,-4.1,-2.8,-1.5])axle(x,[-1.75,1.75]);
 // Deck front rises into a gooseneck which overlaps the fifth-wheel bearing.
 for(const z of [-.88,.88]){
  segment(fixed,0x743e32,[3.7,.87,z],[4.7,1.60,z],.20);
  box(fixed,0x743e32,[5.4,1.62,z],[2.0,.28,.35]);
 }
 box(fixed,0x743e32,[6.0,1.70,0],[1.25,.18,2.10]);
 tube(fixed,0x354348,HAUL.kingpin,.09,.30);
 box(fixed,0x303f44,[7.75,.82,0],[6.7,.25,1.4]);
 const fifth=new T.Mesh(new T.CylinderGeometry(.50,.50,.09,24),rimMat);fifth.position.fromArray(HAUL.fifthWheel);fixed.add(fifth);
 for(const x of [5.3,6.65])axle(x,[-1.18,-.86,.86,1.18],.48);axle(10.15,[-1.12,1.12],.48);
 // Raised working cab, chassis, fuel tanks, steps, bumper, grille and mirrors.
 box(fixed,0x9b684d,[9.8,1.96,0],[2.7,1.8,2.35]);box(fixed,0xb7926c,[9.8,2.94,0],[2.8,.15,2.42]);
 box(fixed,0x355966,[11.165,2.16,0],[.03,.85,2.03]);
 box(fixed,0x283b43,[11.18,1.14,0],[.04,.62,1.5]);for(let j=0;j<7;j++)box(fixed,0x97a4a0,[11.21,.90+j*.08,0],[.02,.025,1.48]);
 box(fixed,0x85928b,[11.29,.67,0],[.25,.25,2.55]);
 for(const side of [-1,1]){
  box(fixed,0x3a5963,[9.7,2.20,side*1.19],[1.8,.73,.035]);box(fixed,0xd0b78d,[9.8,1.72,side*1.22],[.27,.045,.04]);
  for(let i=0;i<3;i++)box(fixed,0x606e69,[10.0,.57+i*.20,side*1.25],[1.05,.10,.3]);
  const tank=tube(fixed,0x84958e,[7.85,.68,side*.98],.27,1.2);tank.rotation.z=Math.PI/2;
  segment(fixed,0x3b4a4e,[10.5,2.5,side*1.16],[10.65,2.5,side*1.60],.035);box(fixed,0x253d43,[10.65,2.35,side*1.62],[.23,.45,.10]);
  box(fixed,0xe7c88d,[11.20,.79,side*.88],[.07,.23,.32]);
  box(fixed,0xc36a4e,[-6.45,.82,side*1.40],[.06,.16,.26]);
  segment(fixed,0xc7b581,[-6.45,1.22,side*1.82],[-6.45,1.22,side*2.15],.04);
 }
 for(const z of [-.65,.65]){
  const hose=[];for(let i=0;i<=30;i++){const u=i/30;hose.push([7.8-u*1.4,1.4+Math.sin(u*Math.PI)*.45,z+Math.sin(u*Math.PI*10)*.07]);}line(fixed,hose,0x36443c);
 }
 // Timber cradles, tank, radiators, shipping caps and lifting eyes.
 for(const x of [-1.8,1.8])box(fixed,0x846b45,[x,1.10,0],[.50,.12,3.0]);
 box(fixed,0x86968b,[0,HAUL.loadBottom+HAUL.loadHeight/2,0],[HAUL.loadLength,HAUL.loadHeight,HAUL.loadWidth]);
 box(fixed,0x657c74,[0,4.0,0],[4.95,.15,2.7]);
 for(const side of [-1,1])for(let j=0;j<22;j++)box(fixed,0x536b65,[-2.1+j*.20,2.50,side*1.38],[.07,2.3,.24]);
 for(const x of [-1.6,0,1.6]){tube(fixed,0xc7b494,[x,4.13,.3],.16,.18);tube(fixed,0x65756d,[x,4.25,.3],.21,.08);}
 for(const x of [-2.2,2.2])for(const side of [-1,1]){
  const lug=[x,3.70,side*1.28],deck=[x*1.65,1.12,side*1.65];
  const ring=new T.Mesh(new T.TorusGeometry(.10,.025,6,12),material(0xb6a275));ring.position.fromArray(lug);fixed.add(ring);
  segment(fixed,0x98845b,lug,deck,.026);ball(fixed,0x675744,deck,.07);
 }
 for(const z of [-1.42,1.42])for(let x=-5.5;x<6;x+=1.1)box(fixed,0xe4c77c,[x,.96,z],[.28,.04,.025]);
 batch(fixed);
 root.userData.haul={...HAUL,tractorType:'three-axle prime mover',trailerAxles:4,tractorAxles:3,coupled:true};
 return {root,wheels,update(p){const traveled=4*smooth(clamp((p-.38)/.38));root.position.set(9+traveled,0,5.8);for(const w of wheels)w.root.rotation.z=-traveled/w.radius;return {connected:true,traveled,kingpin:HAUL.kingpin,fifthWheel:HAUL.fifthWheel};}};
}
