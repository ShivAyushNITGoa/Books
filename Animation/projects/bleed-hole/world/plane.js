// Airliner exterior, built at HERO scale (fuselage radius R=7, axis along x
// at y=cy, nose toward +x). The hero aircraft wraps the cabin interior and
// leaves REAL window openings in both window bands (so the camera can fly
// through the hero window and out of the opposite one); model copies (sky
// climb, fleet at the terminal) use solid bands with dark window decals.
import{T,mat,mesh,box,ball,rod,slab,fin,batch,rr,plate,ring}from'./geometry.js';
import{M}from'./props.js';

// Windows: tall rounded airliner shape (W x H, corner radius WIN_R), one per
// seat row; the hero window is the one at x=3.6.
export const HERO={R:7.6,cy:2.6,x0:-15,x1:15,WX:[-13.2,-10.8,-8.4,-6,-3.6,-1.2,1.2,3.6,6,8.4,10.8,13.2],WIN_W:1.7,WIN_H:2.1,WIN_R:.66,BAND:1.35,WIN_Y0:1.55,WIN_Y1:3.65,WIN_HW:.85};

const front=m=>{const c=m.clone();c.side=T.FrontSide;return c;};
const fuselageM=front(M.fuselage),bellyM=front(M.fuselageBelly);

export function airliner(parent,{openings=false,gear=true,ground=-7.5,decalWX=null}={}){
 const{R,cy,x0,x1,WX,WIN_W,WIN_H,WIN_R,BAND}=HERO;
 const g=new T.Group();parent.add(g);
 const S=new T.Group();g.add(S); // static, batched
 const len=x1-x0,xc=(x0+x1)/2;
 const a=Math.asin(BAND/R); // half-angle of each window band
 const arc=(t0,tl,m,r=R)=>{const o=mesh(S,new T.CylinderGeometry(r,r,len,56,1,true,t0,tl),m,[xc,cy,0]);o.rotation.z=Math.PI/2;return o;};
 // theta: 0 -> +z band, PI/2 -> top, PI -> -z band, 3PI/2 -> belly
 arc(a,Math.PI-2*a,fuselageM);
 arc(Math.PI+a,Math.PI*.5-a,fuselageM);arc(Math.PI*1.5,Math.PI*.5-a,bellyM);
 // livery: teal cheatline + thin gold line just under each window band
 arc(Math.PI+a+.03,.11,M.teal,R+.03);arc(Math.PI+a+.15,.035,M.liveryGold,R+.03);
 arc(-a-.14,.11,M.teal,R+.03);arc(-a-.185,.035,M.liveryGold,R+.03);
 // window bands: flat strips (y cy-BAND..cy+BAND) at |z|≈R, rounded windows
 const bz=R*Math.cos(a)+.06;
 for(const side of[-1,1]){
  const z=side*bz;
  if(openings){
   plate(S,fuselageM,rr(len,2*BAND,.001,xc,cy),WX.map(x=>rr(WIN_W,WIN_H,WIN_R,x,cy,true)),.26,[0,0,z]);
   // dark rubber surround on the skin around every opening
   for(const x of WX)ring(S,M.rubber,WIN_W+.24,WIN_H+.24,WIN_R+.12,WIN_W,WIN_H,WIN_R,.05,[x,cy,z+side*.14]);
  }else{
   box(S,fuselageM,[xc,cy,z],[len,2*BAND,.26]);
   for(const x of(decalWX||WX))plate(S,M.glassDark,rr(WIN_W,WIN_H,WIN_R),[],.05,[x,cy,z+side*.14]);
  }
 }
 // nose (front-face ellipsoid; invisible from inside the cabin), cockpit visor
 mesh(S,new T.SphereGeometry(R,40,24,Math.PI/2,Math.PI),fuselageM,[x1,cy,0],[1.55,1,1]); // front half only: never pokes into the cabin
 {const rel=7.4,r=R*Math.sqrt(1-(rel/(1.55*R))**2);ball(S,M.glassDark,[x1+rel,cy+.8*r,0],[2.2,1.65,3.9]);}
 // tail cone (tapers aft) + fin + stabilisers
 const tail=mesh(S,new T.CylinderGeometry(1.4,R,17,40,1,true),fuselageM,[x0-8.5,cy,0]);tail.rotation.z=Math.PI/2;
 ball(S,fuselageM,[x0-17,cy,0],[1.5,1.4,1.4]);
 fin(S,[[0,0],[-9,9.7],[-16,9.7],[-12.5,-4]],.8,M.teal,[x0-3,cy+5.7,-.4]);
 fin(S,[[-7.3,7.6],[-15.3,7.6],[-15.6,8.9],[-8.5,8.9]],.86,M.liveryGold,[x0-3,cy+5.7,-.43]);
 for(const s of[-1,1])slab(S,[[x0-9,s*1],[x0-16,s*10],[x0-19.5,s*10],[x0-15.5,s*1]],.45,M.wing,cy+1.2);
 // low swept wings + winglets
 for(const s of[-1,1]){
  slab(S,[[6,s*5],[-12,s*29],[-16.5,s*29],[-8,s*5]],.6,M.wing,cy-4.2);
  fin(S,[[0,0],[-1.6,3.2],[-3.4,3.2],[-4.2,0]],.25,M.teal,[-12.3,cy-4.4,s*29-.12]);
  // engine nacelle on a pylon
  const ex=1.6,ez=s*13,ey=cy-6.3;
  const nac=mesh(S,new T.CylinderGeometry(1.55,1.3,6,28),M.engine,[ex,ey,ez]);nac.rotation.z=Math.PI/2;
  const intake=mesh(S,new T.CylinderGeometry(1.25,1.25,.2,24),M.holeDark,[ex+3.02,ey,ez]);intake.rotation.z=Math.PI/2;
  ball(S,M.alum,[ex+3.1,ey,ez],[.35,.35,.35]);
  box(S,M.wing,[ex-.8,ey+1.55,ez],[3.6,1.2,.45]);
 }
 // landing gear down to the apron
 if(gear){
  const gy=cy-R+.2,wy=ground+.65;
  for(const[x,z]of[[x1+4,0],[-3,-3.3],[-3,3.3]]){
   rod(S,M.steelDark,[x,gy,z],[x,wy,z],.22);
   for(const dz of[-.45,.45]){const w=mesh(S,new T.CylinderGeometry(.65,.65,.42,20),M.rubber,[x,wy,z+dz]);w.rotation.x=Math.PI/2;}
  }
 }
 batch(S);
 return g;
}
