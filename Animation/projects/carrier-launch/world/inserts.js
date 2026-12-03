import{T,mat,mesh,box,ball,rod,slab,fin,batch,arrow}from'./geometry.js';
import{fighter}from'./fighter.js';
const smooth=(a,b,t)=>{let u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
function lit(bg=0x113348){const scene=new T.Scene();scene.background=new T.Color(bg);scene.add(new T.HemisphereLight(0xecf8ff,0x304b5b,3));const sun=new T.DirectionalLight(0xffe0aa,3);sun.position.set(15,30,25);scene.add(sun);return scene;}
export function landRunway(){
 const scene=lit(0x91c7da),fixed=new T.Group();scene.add(fixed);const grass=mat(0x598777),asphalt=mat(0x344d58),white=mat(0xf4eed8),gold=mat(0xefb967),dark=mat(0x274252);
 box(fixed,grass,[0,-.4,0],[2100,.7,1800]);box(fixed,asphalt,[450,-.02,0],[1700,.12,48]);
 for(let x=-350;x<1280;x+=38){box(fixed,white,[x,.055,0],[18,.03,.65]);for(const z of[-23,23])box(fixed,white,[x,.055,z],[35,.03,.3]);}
 for(const z of[-16,-10,-4,4,10,16])box(fixed,white,[-340,.065,z],[20,.03,2.2]);
 for(let i=0;i<25;i++)for(const s of[-1,1])ball(fixed,gold,[-350+i*60,.25,s*25],[.25,.25,.25]);
 box(fixed,dark,[140,8,-100],[60,16,35]);box(fixed,white,[140,16,-100],[63,.4,38]);box(fixed,dark,[75,18,-98],[9,36,9]);box(fixed,white,[75,36,-98],[17,6,14]);
 for(let i=0;i<7;i++){box(fixed,dark,[70+i*1.6,36,-90.9],[1.1,3,.06]);}batch(fixed);
 const jet=fighter(scene);jet.root.position.set(-290,.06,0);
 return{scene,jet,update(t){jet.root.position.x=-290+smooth(0,2.9,t)*23;jet.update(t,{power:.25});}};
}
export function launchSystem(){
 const scene=lit(),fixed=new T.Group();scene.add(fixed);const deck=mat(0x456574),edge=mat(0x9db5bd),dark=mat(0x163747),gold=mat(0xffbc5b),cream=mat(0xf7e8cc);
 // Explanatory section: only the slot, shuttle, launch bar and structural guides.
 // No invented universal steam piston/electromagnetic drive or elastic cable.
 box(fixed,deck,[0,2,-2.35],[26,.65,3.9]);box(fixed,deck,[0,2,4.0],[26,.65,.65]);
 for(const z of[-.55,.55]){box(fixed,edge,[0,2.37,z],[26,.10,.12]);box(fixed,dark,[0,.9,z*.9],[26,.4,.26]);}
 for(const x of[-11,-7,-3,1,5,9]){box(fixed,edge,[x,-.15,0],[.24,2.0,3]);box(fixed,dark,[x,-1.1,0],[3.8,.3,5]);}
 const shuttle=new T.Group();scene.add(shuttle);box(shuttle,gold,[0,1.18,0],[2.0,.7,.80]);box(shuttle,edge,[0,1.95,0],[.4,1.3,.34]);box(shuttle,gold,[0,2.62,0],[1.6,.28,.92]);
 const gear=new T.Group();shuttle.add(gear);rod(gear,cream,[-1.4,3.2,0],[-.2,2.75,0],.105);rod(gear,edge,[-1.4,3.2,0],[-1.6,4.8,0],.13);
 ball(gear,edge,[-1.5,5.25,0],[4.8,.55,1.35]);
 const tire=mesh(gear,new T.CylinderGeometry(.48,.48,.34,24),dark,[-1.55,2.9,0]);tire.rotation.x=Math.PI/2;
 for(const z of[-.18,.18])mesh(gear,new T.CircleGeometry(.25,20),edge,[-1.55,2.9,z]).rotation.y=z<0?Math.PI:0;
 const latch=new T.Group();latch.position.set(-.17,2.76,0);shuttle.add(latch);box(latch,edge,[0,.12,0],[.2,.45,1.0]);
 const force=arrow(scene,0xffca70,[-10,4.1,3],[-2,4.1,3],.10);batch(fixed);batch(gear);
 return{scene,shuttle,latch,update(t,phase){const u=phase==='boost'?smooth(25.0,27.9,t):0;shuttle.position.x=-5+u*14;latch.rotation.z=phase==='boost'?0:-.7*(1-smooth(34.5,35.8,t));force.visible=phase==='boost';}};
}
export function wingSection(){
 const scene=lit(),root=new T.Group();scene.add(root);const wing=mat(0xd9e1dc),edge=mat(0x6f929e),blue=new T.MeshBasicMaterial({color:0x5de9ed}),gold=mat(0xffc467);
 const points=[[6,0],[5.7,.4],[4.7,.77],[2.8,.9],[0,.72],[-3,.32],[-6,0],[-3,-.13],[0,-.22],[3,-.22],[5.5,-.15]];
 fin(root,points,3.4,wing,[0,0,-1.7]);for(const z of[-1.73,1.73])rod(root,edge,[-6,0,z],[5.8,0,z],.022);
 const markers=[];
 for(const upper of[true,false])for(const z of[-1,1]){
  const y=upper?1.2:-1.0,c=new T.CatmullRomCurve3([[11,y,z],[6,y,z],[1,y+(upper?1.0:-.32),z],[-6,y,z],[-11,y,z]].map(p=>new T.Vector3(...p)));
  mesh(root,new T.TubeGeometry(c,55,.045,6,false),blue);
  for(let i=0;i<4;i++){const tip=mesh(root,new T.ConeGeometry(.18,.65,10),blue);markers.push({tip,c,phase:i/4});}
 }
 arrow(root,0xffc467,[0,1.4,0],[0,6.4,0],.13);
 return{scene,update(t){for(const{tip,c,phase}of markers){const u=(t*.35+phase)%1;tip.position.copy(c.getPoint(u));tip.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),c.getTangent(u));}}};
}
export function deckDetail(parent){
 const fixed=new T.Group();parent.add(fixed);const steel=mat(0x9ab0b5),gold=mat(0xe8af56),dark=mat(0x1d3846),red=mat(0xb95841);
 // Tie-down crosses, deck equipment and island-side utility pipework.
 for(let x=-120;x<90;x+=13)for(const z of[-15,24]){rod(fixed,steel,[x-.23,14.10,z],[x+.23,14.10,z],.035);rod(fixed,steel,[x,14.10,z-.23],[x,14.10,z+.23],.035);}
 box(fixed,gold,[-91,14.6,23],[4.4,1.1,2.1]);for(const x of[-92.5,-89.5])for(const z of[22,24]){const w=mesh(fixed,new T.CylinderGeometry(.44,.44,.25,16),dark,[x,14.44,z]);w.rotation.x=Math.PI/2;}
 box(fixed,dark,[-90.6,15.3,23],[1.3,.3,1.4]);rod(fixed,steel,[-88.8,14.35,23],[-86.2,14.2,23],.07);
 for(const x of[-50,-44,-38]){box(fixed,red,[x,15.1,-17],[.7,1.8,.65]);rod(fixed,steel,[x,16,-17],[x+.3,16.2,-17],.04);}
 for(const x of[-46,-39,-32])rod(fixed,steel,[x,15,-17.8],[x,22,-17.8],.10);
 for(let y=16;y<22;y+=.7)rod(fixed,steel,[-48,y,-17.7],[-46,y,-17.7],.045);
 batch(fixed);return fixed;
}
