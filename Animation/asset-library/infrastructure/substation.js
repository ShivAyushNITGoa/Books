import {T,group,box,tube,ball,segment,curve,wire,batch,material,C} from '../compat/carrington/common.js';
/** Dimensional supporting hardware; port geometry is shared with conductors. */
export function insulator(parent,position,{height=1.35,radius=.18}={}){
 const r=group(parent,position);tube(r,0x5f716f,[0,height/2,0],radius*.40,height);
 for(let y=.10;y<height;y+=.14)tube(r,0xbcc4ad,[0,y,0],radius,.055);
 ball(r,0xab9d73,[0,height+.04,0],radius*.45);return [position[0],position[1]+height+.04,position[2]];
}
export function switchBay(parent,x,z){
 const r=group(parent,[x,0,z]);r.name='switch-bay';
 box(r,0x86958d,[0,.12,0],[5.3,.24,4.8]);
 const terminals=[];
 for(const dx of [-1.25,0,1.25]){
  box(r,C.iron,[dx,.65,0],[.12,1.05,.12]);
  const top=insulator(r,[dx,1.13,0],{height:1.95,radius:.20});
  tube(r,0x647d79,[dx,1.4,0],.28,.58);
  segment(r,0xbca776,[dx,3.12,-.42],[dx,3.12,.42],.045);
  terminals.push([x+dx,top[1],z]);
  curve(r,[[dx,1.15,0],[dx,.6,.5],[dx,.12,1.8]],0x4b635d,.026);
 }
 box(r,0x607c7c,[2,.9,.7],[.75,1.5,.9]);
 box(r,0xd1c5a4,[2,1.1,1.17],[.43,.5,.025]);
 for(const y of [.65,.86])ball(r,y<.7?0x8cbd7d:0xd5ad61,[2,y,1.18],.04);
 r.userData.terminals=terminals;return r;
}
export function yardDetail(parent,{compact=false}={}){
 const r=group(parent);r.name='substation-yard-detail';
 // Gravel, oil bund, drainage and underground cable routes are all supported.
 box(r,0x7f8980,[0,-.02,-4],[compact?53:82,.06,28]);
 for(const x of compact?[-5,10]:[-7,9]){
  for(const z of [-2.65,2.8])box(r,0x9b9f8f,[x,.18,z],[7.8,.30,.18]);
  for(const dx of [-3.8,3.8])box(r,0x9b9f8f,[x+dx,.18,.05],[.18,.30,5.5]);
  box(r,0x535c56,[x,.025,.1],[7.3,.03,5.0]);
 }
 for(const x of [-21,-17,19,23]){
  box(r,0x666e67,[x,.015,-4],[.65,.04,18]);
  for(let z=-12;z<5;z+=.5)box(r,0xa5aa98,[x,.044,z],[.70,.025,.25]);
 }
 for(const x of [-24,24]){
  box(r,0x5f7979,[x,.8,1.2],[2,1.6,1.2]);
  box(r,0x324d55,[x,1.03,1.82],[1.55,.95,.04]);
  for(let y=.3;y<.7;y+=.1)box(r,0x263e47,[x,y,1.86],[1.5,.035,.025]);
 }
 // Interior rear gantry beams stay behind the three phase jumpers.
 for(const x of [-18,18]){
  for(const z of [-10,-6])box(r,0x647571,[x,3.3,z],[.17,6.6,.17]);
  box(r,0x6d7f78,[x,6.7,-8],[.20,.18,4.2]);
  segment(r,0x70827e,[x,5.0,-10],[x,6.7,-8],.045);
  for(const z of [-9.3,-8,-6.7])insulator(r,[x,6.85,z],{height:.65,radius:.13});
 }
 // Visible bonding conductor and bolted earth terminations, not phase wires.
 for(const z of [-13,8])segment(r,0xa28759,[-25,.06,z],[25,.06,z],.022);
 for(const x of [-25,25])segment(r,0xa28759,[x,.06,-13],[x,.06,8],.022);
 const bays=[switchBay(r,-7,-5),switchBay(r,9,-7)];
 // Spark gaps and arrester columns beside the source-side connection points.
 for(const x of [-11,13])for(const z of [-8,-6.8,-5.6]){
  const port=insulator(r,[x,.25,z],{height:1.9,radius:.13});
  curve(r,[port,[x+.32,2.5,z],[x+.6,2.5,z]],0xb4a16f,.028);
 }
 r.userData.bays=bays.map(b=>b.userData.terminals);return {root:r,bays};
}
export function transmissionDetail(parent){
 // Bundled conductors reunite at the insulator hardware, with physical spacers.
 const r=group(parent);r.name='bundled-phase-lines';
 for(let j=0;j<3;j++)for(const dz of [-2.7,0,2.7]){
  const x=-36+j*24,z=-12+dz;
  for(const offset of [-.075,.075])curve(r,[[x,11,z],[x+6,10.15,z+offset],[x+12,9.9,z+offset],[x+18,10.15,z+offset],[x+24,11,z]],0x3e4744,.018);
  for(const d of [6,12,18])segment(r,0x87948c,[x+d,d===12?9.9:10.15,z-.075],[x+d,d===12?9.9:10.15,z+.075],.018);
 }
 for(let j=0;j<3;j++)for(const z of [-13.6,-10.4])wire(r,[-36+j*24,13.35,z],[-12+j*24,13.35,z],0x52635e,.75,.018);
 return r;
}
