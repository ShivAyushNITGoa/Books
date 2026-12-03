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
export{launchSystem}from'./catapult.js';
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
