import {T,group,box,ball,segment,tube,batch,material,contactShadow} from '../engine/geometry.js';
import {terrain,house,crate,fish,dust,water,flowParticles,barrel,windmill} from './common.js';
import {boat} from './boat.js';
import {Actor} from '../cast/actor.js';
import {harbourState} from '../direction/timeline.js';
export function buildHarbour(parent,n){
 const root=group(parent);terrain(root,'salt');const fixed=group(root);
 // Land, quay and berth are one connected site: no buildings in the dock lane.
 box(fixed,0xb9aa8b,[0,.15,13],[60,.4,18]);box(fixed,0x8c8b78,[0,.45,3.5],[18,.9,2.3]);
 box(fixed,0x91846c,[5,.55,-.8],[2,.36,7]);
 for(const x of [-8,-5,-2,1,4,7]){
  tube(fixed,0x655d49,[x,.55,2.3],.16,1.8);tube(fixed,0x434d46,[x,1.06,2.6],.12,.22);
  // Mooring rope loop remains on the quay, safely above its surface.
  const ring=new T.Mesh(new T.TorusGeometry(.22,.018,5,24),material(0x76684e));ring.rotation.x=Math.PI/2;ring.position.set(x,.93,2.65);fixed.add(ring);
 }
 for(const z of [-3,0,2])tube(fixed,0x675f4d,[5,.05,z],.13,1.2);
 house(fixed,-8,13,9,0xb4ab8f);house(fixed,9,14,10,0xafa184);
 box(fixed,0xa5a084,[0,2.1,18],[7,4.2,5]);
 const roof=new T.Mesh(new T.ConeGeometry(5.3,1.8,4),material(0x5e6b66));roof.rotation.y=Math.PI/4;roof.scale.z=.7;roof.position.set(0,4.8,18);fixed.add(roof);
 for(let i=0;i<6;i++)crate(fixed,-6+i*.94,.9,3.5+(i%2)*.7);
 for(const x of [-6,1,7]){crate(fixed,x,0,8);crate(fixed,x+.1,.64,8);}
 segment(fixed,0x626b60,[7,0,4],[7,7,4],.15);segment(fixed,0x626b60,[7,7,4],[2.5,6,-1],.13);segment(fixed,0x9b987b,[2.5,6,-1],[2.5,2.7,-1],.02);
 const hook=new T.Mesh(new T.TorusGeometry(.16,.035,6,16,Math.PI*1.6),material(0x596258));hook.position.set(2.5,2.6,-1);fixed.add(hook);
 // Fence and bollards keep yards apart from open service lane z=7.
 for(let i=0;i<18;i++)box(fixed,0x8d896e,[-18+i*1.9,1.1,19.8],[.08,2.2,.08]);
 segment(fixed,0x98957b,[-18,1.8,19.8],[15,1.8,19.8],.035);
 // Additional stored barrels, stacked crates and a shore windmill for depth.
 for(let i=0;i<6;i++)barrel(fixed,-16+(i%3)*1.4,6+Math.floor(i/3)*1.4);
 for(let i=0;i<4;i++)barrel(fixed,10+(i%2)*1.4,9+Math.floor(i/2)*1.4,0x6a5a3e);
 for(let i=0;i<5;i++)crate(fixed,-14+i*1.3,1.3,12+(i%2)*.8);
 const wind=windmill(fixed,-20,20);
 // More moored boats, a second crane, bollards and a storage shed for depth.
 const fleet2=group(root);for(let i=0;i<6;i++){const b=boat(fleet2,{scale:.4+(i%3)*.07});b.position.set(-22+(i%3)*8,0,-24-Math.floor(i/3)*10);b.rotation.y=(i%2?-.2:.15);}
 for(let i=0;i<10;i++)box(fixed,0x655d49,[-24+i*3,.55,3.2],[.16,1.8,.2]);
 box(fixed,0x9c9a7e,[14,1.6,17],[5,3.2,6]);box(fixed,0xb0a482,[14,3.2,17],[5.2,.3,6.2]);
 for(let i=0;i<4;i++)box(fixed,0x6a5a3e,[14-2+i*1.4,.4,17],[.2,.8,.2]);
 for(let i=0;i<8;i++)box(fixed,0x6a5a3e,[-26+i*4,.4,4],[.2,.9,.2]);
 batch(fixed);
 const hullShadow=contactShadow(root,4,.24);hullShadow.position.set(-1,-.06,-2.6);hullShadow.scale.x=.4;
 const hero=boat(root);hero.position.set(-1,0,-2.6);hero.rotation.y=-.08;
 const fleet=group(root);for(let i=0;i<9;i++){const b=boat(fleet,{scale:.45+(i%3)*.08});b.position.set((i%3-1)*12-11,0,-13-Math.floor(i/3)*11);b.rotation.y=(i%2?-.22:.18);}
 const sea=water(root,135,105,0,-49);sea.position.y=.4;
 const ripples=[];for(let i=0;i<18;i++){
  const line=new T.Mesh(new T.TorusGeometry(.6+i*.15,.012,4,40),new T.MeshBasicMaterial({color:0xd1e2cb,transparent:true,opacity:.26,depthWrite:false}));line.rotation.x=-Math.PI/2;root.add(line);ripples.push(line);
 }
 const actorDefs=[
  {id:'fisher',color:0x3e6b78,hat:'sailor',hair:0x66503b,facing:Math.PI,route:[[0,-4,6,.35],[143,-4,6,.35],[152,-4,5.1,.35],[311,-4,5.1,.35]],actions:[{start:149,end:311,kind:'idle'}]},
  {id:'dock-worker',color:0x9d6546,hair:0x47382c,facing:Math.PI,route:[[0,3,7,.35],[49,3,7,.35],[60,0,6,.35],[65,-2,6,.35],[311,-2,6,.35]],actions:[{start:0,end:311,kind:'pull'}]},
 ];
 const actors=actorDefs.map(d=>new Actor(root,d));
 const fishGroup=group(root);for(let i=0;i<10;i++)fish(fishGroup,-5+i*.22,1.66,3.4,.17);batch(fishGroup);
 const floatingFish=[];for(let i=0;i<8;i++)floatingFish.push(fish(root,-2+i*.5,.37,-7-i*.3,.2));
 const grit=dust(root,550,7);
 return {root,actors,hero,sea,update(t,shot){
  const state=harbourState(shot,t,n),wet=state.water;
  const remoteDesert=['desert-bow','ship-graveyard','no-natural-disaster','sea-became-memory'].includes(shot.beatId||shot.id);
  fixed.visible=!remoteDesert;hullShadow.visible=wet<.01;
  sea.position.z=-49-(1-wet)*100;sea.material.opacity=wet>.01?.9:0;sea.visible=wet>.01;
  hero.position.y=wet>0?-.5*wet+Math.sin(t*1.1)*.025*wet:-.04;
  hero.rotation.z=wet>0?Math.sin(t*.8)*.006*wet:.035;hero.rotation.x=wet>0?Math.sin(t*.5)*.005*wet:0;
  fleet.visible=!state.recovery;fleet2.visible=!state.recovery;for(const b of fleet.children)b.position.y=-.4*wet;for(const b of fleet2.children)b.position.y=-.4*wet;
  for(let i=0;i<ripples.length;i++){
   const r=ripples[i],u=(t*.25+i*.17)%1;r.visible=wet>.8;r.position.set(-1+(i%3-1)*4,.43,-3-Math.floor(i/3)*3);r.scale.setScalar(.5+u*2);r.material.opacity=.18*(1-u);
  }
  for(let i=0;i<floatingFish.length;i++){const f=floatingFish[i];f.visible=!!state.recovery;f.position.x=-4+i*.9+Math.sin(t*.7+i)*.65;}
  for(const a of actors){a.root.visible=!remoteDesert&&(a.id==='fisher'||state.working);a.update(t);}
  wind.blades.rotation.z=t*.12;
  fishGroup.visible=state.working;grit.update(t,wet>.8?.06:.22);
  return {water:wet,working:state.working,boatKeel:hero.position.y,remoteDesert,swimmingFishVisible:floatingFish.filter(f=>f.visible===true).length};
 }};
}
