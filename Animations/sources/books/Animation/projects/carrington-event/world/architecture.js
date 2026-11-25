import {T,group,box,ball,tube,segment,batch,C,glow} from './common.js';

/** Complete opaque envelopes, with actual window/door apertures. No removed
 * front wall/roof, camera-dependent wall fading or cutaway presentation. */
export const ROOMS={
 period:{width:20,back:-5.8,front:12.8,height:7.4,doorWidth:6.4,doorHeight:5.8},
 gallery:{width:14,back:-4,front:12.8,height:7.4,doorWidth:6.4,doorHeight:5.8},
 control:{width:29,back:-6,front:19,height:12,doorWidth:12,doorHeight:9.8},
};
export function enclosedRoom(parent,{kind='period',color=0x746a59}={}){
 const d=ROOMS[kind],r=group(parent);r.name='enclosed-'+kind+'-building';r.userData.envelope={...d,opaqueRoof:true,completeWalls:true};
 const {width:w,back:b,front:f,height:h,doorWidth:dw,doorHeight:dh}=d,depth=f-b,mid=(b+f)/2;
 const brick=kind==='period'?0x937d64:0x788a8c,trim=kind==='period'?0xc4b391:0xb6c5c5;
 box(r,color,[0,-.17,mid],[w+.6,.34,depth+.6]);
 if(kind==='period'){box(r,0x79583e,[0,-.008,mid],[w-.4,.035,depth-.4]);for(let x=-w/2+.35;x<w/2-.2;x+=.62)box(r,0x9b7754,[x,.012,mid],[.014,.006,depth-.4]);}
 // Rear wall is behind original panelled working elevation.
 if(kind==='period'){
  box(r,brick,[0,.8,b-.24],[w+.5,1.6,.32]);box(r,brick,[0,(h+5.25)/2,b-.24],[w+.5,h-5.25,.32]);
  for(const [x,ww] of [[-8.7,2.6],[0,9.2],[8.7,2.6]])box(r,brick,[x,3.425,b-.24],[ww,3.65,.32]);
 }else box(r,brick,[0,h/2,b-.24],[w+.5,h,.32]);
 for(const side of [-1,1]){
  const wall=group(r,[side*w/2,0,mid]);
  // Four masonry piers, sill and lintel leave three real glazed apertures.
  box(wall,brick,[0,.65,0],[.32,1.3,depth]);
  box(wall,brick,[0,(h+4.8)/2,0],[.32,h-4.8,depth]);
  for(let k=0;k<=3;k++)box(wall,brick,[0,3.05,-depth/2+k*depth/3],[.32,3.5,.48]);
  for(let k=0;k<3;k++){
   const z=-depth/2+(k+.5)*depth/3,ww=depth/3-.48;
   const pane=box(wall,new T.MeshStandardMaterial({color:0xa5ced2,transparent:true,opacity:.20,roughness:.14,depthWrite:false}),[0,3.05,z],[.035,3.5,ww]);pane.name='glazed-window';
   for(const y of [1.3,3.0,4.8])box(wall,trim,[0,y,z],[.43,.10,ww]);
   box(wall,trim,[0,3.05,z],[.44,3.5,.09]);
  }
  box(r,trim,[side*(w/2-.16),.14,mid],[.12,.24,depth]);
  box(r,trim,[side*(w/2-.16),h-.25,mid],[.12,.20,depth]);
 }
 // Open entrance DOORS in an otherwise complete front elevation; wide enough
 // for the authored camera dolly, not a wall deleted to expose a stage.
 for(const side of [-1,1]){
  box(r,brick,[side*(w+dw)/4,h/2,f],[(w-dw)/2,h,.32]);
  box(r,trim,[side*(dw/2+.08),dh/2,f-.18],[.22,dh,.24]);
  const leaf=group(r,[side*dw/2,0,f]);leaf.rotation.y=side*1.46;
  box(leaf,kind==='period'?C.wood:0x435c63,[-side*dw/4,dh/2,0],[dw/2,dh,.16]);
  for(const y of [dh*.25,dh*.7])box(leaf,trim,[-side*dw/4,y,-.09],[dw*.38,dh*.28,.035]);
  ball(leaf,C.gold,[-side*(dw/2-.25),dh*.43,-.15],.07);
 }
 box(r,brick,[0,(h+dh)/2,f],[dw,h-dh,.32]);
 box(r,trim,[0,dh+.08,f-.18],[dw+.4,.18,.26]);
 box(r,0x536169,[0,h+.12,mid],[w+1,.24,depth+1]);
 for(const side of [-1,1]){
  box(r,0x394e55,[side*(w/2+.35),h-.08,mid],[.18,.22,depth+.8]);
  tube(r,0x4f6467,[side*(w/2+.28),h/2,f-.7],.075,h);
 }
 for(let z=b+1;z<f;z+=2.1){
  box(r,kind==='period'?0x6b5139:0x879b9c,[0,h-.25,z],[w,.20,.17]);
  if(z>b+4&&z<f-1){
   segment(r,0x53636a,[0,h-.4,z],[0,h-1.0,z],.035);
   box(r,glow(0xffe2b1,.7),[0,h-1.05,z],[1.5,.10,.38]);
  }
 }
 // Entrance landing, enclosed vestibule partition and architectural surrounds.
 box(r,0xa1a28f,[0,-.04,f+1],[dw+1,.08,2]);
 const vestibuleZ=f-2.1;
 for(const side of [-1,1])box(r,trim,[side*(w/2-1.4),1.7,vestibuleZ],[2.4,3.4,.18]);
 if(kind==='control'){
  // Weatherproof rooftop solar-observation enclosure and service plant.
  const dome=group(r,[-9,h+.25,8]);tube(dome,0x8b9fa0,[0,.22,0],2.05,.44);
  const cover=new T.Mesh(new T.SphereGeometry(2.0,48,24,.12,Math.PI*2-.24,0,Math.PI/2),new T.MeshStandardMaterial({color:0xb1c3bf,metalness:.3,roughness:.5,side:T.DoubleSide}));cover.position.y=.44;dome.add(cover);
  const scope=group(dome,[0,1.2,0]);scope.rotation.z=-.55;tube(scope,0x526f7c,[0,.45,0],.18,1.9);tube(scope,0x293f4c,[0,1.4,0],.20,.10);
  for(const x of [7,10]){box(r,0x76908e,[x,h+.65,3],[2.1,.85,2.0]);for(let k=0;k<8;k++)box(r,0x38555e,[x-.8+k*.23,h+1.1,3],[.10,.02,1.7]);}
  tube(r,C.iron,[11,h+1.7,12],.06,3.4);for(let k=0;k<4;k++){const a=k/4*Math.PI*2;segment(r,0x82999c,[11,h+3,12],[11+Math.cos(a)*.9,h+3,12+Math.sin(a)*.9],.018);ball(r,0x9dafab,[11+Math.cos(a)*.9,h+3,12+Math.sin(a)*.9],.11);}
  box(r,0x48646e,[0,h+.3,9],[1.6,.12,2.0]);
 }
 batch(r);return r;
}
export function deskAccessories(parent,{x=0,z=0,y=1.12}={}){
 const r=group(parent,[x,y,z]);
 box(r,0x355663,[0,.02,0],[1.25,.035,.8]);
 for(let k=0;k<3;k++)box(r,0xeee4c8,[.18+k*.03,.05+k*.012,.03],[.62,.012,.49]);
 tube(r,0x293d47,[-.47,.085,-.15],.07,.14);
 for(let k=0;k<3;k++)segment(r,0x967342,[-.48+k*.035,.10,-.15],[-.52+k*.05,.37,-.2],.009);
 const lamp=group(r,[.65,0,-.25]);tube(lamp,0x546b69,[0,.035,0],.14,.07);segment(lamp,0x5b7673,[0,.08,0],[0,.48,-.08],.022);segment(lamp,0x5b7673,[0,.48,-.08],[-.17,.60,-.06],.022);
 const shade=new T.Mesh(new T.ConeGeometry(.19,.18,20,1,true),new T.MeshStandardMaterial({color:0x8aab8b,side:T.DoubleSide}));shade.position.set(-.17,.54,-.06);lamp.add(shade);
 ball(lamp,glow(0xffde9a,.6),[-.17,.50,-.06],.05);return r;
}
export function researchDetail(parent){
 const r=group(parent);r.name='research-office-fixtures';
 for(const side of [-1,1]){
  box(r,0x61717a,[side*5.7,1.65,-2.8],[1.35,3.3,.65]);
  for(let y=.3;y<3.3;y+=.54){box(r,0x182f3d,[side*5.7,y,-2.44],[1.15,.43,.035]);for(let j=0;j<6;j++)box(r,[0x89745e,0x6e8e8f,0xb6aa86][j%3],[side*5.7-.46+j*.18,y,-2.40],[.13,.34,.06]);}
 }
 for(let x=-4;x<=4;x+=2){box(r,0x334b57,[x,4.7,-3.78],[1.6,1.1,.07]);box(r,0xc9d8cc,[x,4.7,-3.73],[1.35,.85,.02]);}
 box(r,0x798f88,[-4.7,1,5.5],[1.2,2,1.1]);box(r,0x314e57,[-4.7,1.3,6.08],[.85,.8,.025]);
 for(const z of [3,7,10]){box(r,0x809c79,[5.8,.25,z],[.8,.5,.8]);for(let i=0;i<5;i++)segment(r,0x54755e,[5.8,.5,z],[5.8+Math.sin(i*3)*.3,1.2+i*.12,z+Math.cos(i*3)*.3],.045);}
 deskAccessories(r,{x:-1,z:1.05});return r;
}
