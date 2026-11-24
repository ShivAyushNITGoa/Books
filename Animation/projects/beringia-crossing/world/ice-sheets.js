import {T,group,box,ball,tube,segment,batch,material,contactShadow} from '../engine/geometry.js';
import {terrain,snow,dust,water,fire,boulder} from './common.js';
import {Actor} from '../cast/actor.js';
import {iceState} from '../direction/timeline.js';
export function buildIceSheets(parent,n){
 const root=group(parent);terrain(root,'ice');
 const fixed=group(root);
 // Massive glacial ice walls — the two great ice sheets blocking the route south.
 // A towering ice face with strata bands.
 const iceFace=group(fixed,[0,0,-18]);
 for(let band=0;band<8;band++){const y=2+band*4.5;const h=4+(band%3)*1.5;box(iceFace,band%2?0xbfe0ea:0x9fc4d2,[0,y,0],[60,h,8]);box(iceFace,0x7fa8b8,[0,y,-4],[60,h,1.5]);}
 // Ice cliffs on both sides
 for(const side of [-1,1]){
  const cliff=group(fixed,[side*22,0,-10]);
  for(let band=0;band<6;band++){const y=1+band*4;box(cliff,band%2?0xb0d4e0:0x8cb4c4,[0,y,0],[16,3.5+(band%2),14]);}
 }
 // Frozen ground with pressure ridges
 for(let i=0;i<18;i++){const x=(i*8.9%80)-40,z=(i*6.3%30)-10;const ridge=group(fixed,[x,0,z]);box(ridge,0xc0d8e0,[0,.6,0],[6+(i%3)*2,1.2,2]);box(ridge,0x9ab8c8,[0,.3,0],[6+(i%3)*2,.6,2]);}
 // Meltwater pools at the ice base
 for(let i=0;i<5;i++){const pool=water(root,8,6,-30+i*12,8,0x5a8a9a);pool.position.y=.08;pool.material.opacity=.75;}
 const snowField=snow(root,550,29);
 const actors=[
  new Actor(root,{id:'ice-traveller',color:0x5a4a3a,hair:0x2a1a0a,hat:'sailor',facing:0,route:[[0,0,10,.3],[120,0,10,.3],[240,0,12,.3],[420,0,12,.3]],actions:[{start:0,end:420,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  const st=iceState(shot,t,n);
  iceFace.visible=st.ice===1;
  snowField.update(t,.35);
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {ice:st.ice,melt:st.melt,corridor:st.corridor,iceFaceVisible:iceFace.visible};
 }};
}
