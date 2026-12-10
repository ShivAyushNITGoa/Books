import {T,group,box,ball,segment,tube,batch,material} from '../compat/carrington/common.js';
import {seedRandom} from '../compat/carrington/common.js';
export function boat(parent,{rust=true,scale=1}={}){
 const root=group(parent);root.scale.setScalar(scale);root.name=rust?'stranded-fishing-boat':'working-fishing-boat';
 const fixed=group(root),sections=[[-4,.035],[-3.45,.56],[-2.2,1.15],[1.7,1.2],[3,.93]],vertices=[],tri=[];
 // Continuous closed ring hull. Keel, chine and gunwale share vertices.
 for(const [z,w] of sections){vertices.push(-w*.32,0,z,w*.32,0,z,w,.55,z,w,1.48,z,-w,1.48,z,-w,.55,z);}
 for(let i=0;i<sections.length-1;i++)for(let j=0;j<6;j++){const a=i*6+j,b=i*6+(j+1)%6,c=(i+1)*6+j,d=(i+1)*6+(j+1)%6;tri.push(a,b,d,a,d,c);}
 for(const base of [0,(sections.length-1)*6])for(let j=1;j<5;j++)tri.push(base,base+j,base+j+1);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(tri);geo.computeVertexNormals();
 const hull=new T.Mesh(geo,new T.MeshStandardMaterial({color:rust?0x8f5039:0x315e65,roughness:.91,side:T.DoubleSide}));fixed.add(hull);
 const deckShape=new T.Shape();sections.forEach(([z,w],i)=>i?deckShape.lineTo(w,z):deckShape.moveTo(w,z));[...sections].reverse().forEach(([z,w])=>deckShape.lineTo(-w,z));deckShape.closePath();
 const deck=new T.Mesh(new T.ShapeGeometry(deckShape),new T.MeshStandardMaterial({color:0x9c896a,side:T.DoubleSide,roughness:1}));deck.rotation.x=Math.PI/2;deck.position.y=1.495;fixed.add(deck);
 box(fixed,rust?0xb4b3a0:0xe2d7b9,[0,2.17,.9],[1.65,1.3,1.85]);box(fixed,0x4b6b70,[0,2.24,-.035],[1.35,.66,.055]);
 for(const side of [-1,1]){box(fixed,0x425d63,[side*.837,2.24,.8],[.035,.65,1.3]);for(const z of [.3,.85,1.4])segment(fixed,0xc3b896,[side*.862,1.92,z],[side*.862,2.57,z],.035);}
 box(fixed,0x5f746e,[0,2.88,.9],[1.94,.16,2.15]);tube(fixed,0x454b43,[0,3.2,1.32],.17,.7);
 // Mast rigging and joined handrails follow both gunwales to the bow.
 segment(fixed,0x75634b,[0,1.5,-1.1],[0,5.4,-1.1],.065);segment(fixed,0x6e5c44,[-1.25,4.7,-1.1],[1.25,4.7,-1.1],.043);
 for(const x of [-1,1]){
  for(let i=1;i<sections.length;i++){
   const [z,w]=sections[i];segment(fixed,0x6d6b56,[x*w,1.46,z],[x*w,2.05,z],.025);
   if(i>1){const [pz,pw]=sections[i-1];segment(fixed,0x6d6b56,[x*pw,2.05,pz],[x*w,2.05,z],.025);}
  }
  segment(fixed,0x6d614c,[0,5.25,-1.1],[x*.95,1.6,2.5],.012);segment(fixed,0x6d614c,[0,5.25,-1.1],[0,1.5,-3.9],.012);
 }
 const rng=seedRandom(73);
 if(rust)for(let i=0;i<30;i++){
  const z=-2+rng()*4,w=z<1.7?1.16:1.1;
  for(const side of [-1,1])box(fixed,i%2?0x633d2b:0xb16b43,[side*(w+.012),.72+rng()*.55,z],[.018,.08+rng()*.3,.12+rng()*.5]);
 }
 for(let i=0;i<6;i++)box(fixed,0x786d53,[0,1.52,-2.5+i*.35],[1.7,.04,.045]);
 // Net: close woven lines and buoy balls attached to the starboard stern.
 for(let i=0;i<12;i++)segment(fixed,0x595d48,[.8,1.52,-.4+i*.2],[1.13,.65,-.4+i*.2],.008);
 for(let i=0;i<7;i++)segment(fixed,0x595d48,[.8+i*.05,1.52-i*.14,-.4],[.8+i*.05,1.52-i*.14,1.8],.008);
 for(let i=0;i<6;i++)ball(fixed,0xc3a267,[.83,1.57,-.4+i*.4],.07);
 // Rounded stern rudder and propeller are attached, not floating in the bed.
 segment(fixed,0x565b4e,[0,.3,2.4],[0,.3,3.3],.05);box(fixed,0x5d6559,[0,.37,3.2],[.08,.6,.5]);
 for(let i=0;i<3;i++){const blade=ball(fixed,0x867d53,[Math.sin(i*Math.PI*2/3)*.16,.3+Math.cos(i*Math.PI*2/3)*.16,2.92],[.07,.23,.035]);blade.rotation.z=-i*Math.PI*2/3;}
 batch(fixed);return root;
}
