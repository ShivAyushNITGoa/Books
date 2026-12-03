import{T,mat,mesh,box,ball,rod,slab,batch}from'./geometry.js';
export const DECK=14, BOW=135;
export function deckHeight(x,ski=false){return DECK+(ski&&x>91?4.6*((Math.min(135,x)-91)/44)**2:0);}
export function deckSlope(x,ski=false){return ski&&x>91?9.2*(Math.min(135,x)-91)/(44*44):0;}
export function carrier(parent,{ski=false}={}){
 const root=new T.Group();root.name=ski?'Ski-jump carrier · no catapult':'Catapult carrier · flat deck';parent.add(root);const fixed=new T.Group();root.add(fixed);
 const hullMat=mat(0x688493,.7,.25),side=mat(0x93acb5,.72,.2),deckMat=mat(0x304b5c,.88),trim=mat(0xd3e0dc),gold=mat(0xf3b35c),black=mat(0x142f40),blue=mat(0x203f50,.4,.3);
 // Continuous welded rings form the hull from keel to deck. No floating capsule.
 const rings=[[-137,8],[-120,18],[-60,23],[50,23],[103,17],[130,5],[139,.2]],verts=[],idx=[];
 for(const[x,w]of rings)for(const[y,z]of[[-4,-w*.52],[-1,-w*.88],[7,-w],[12,-w*.98],[12,w*.98],[7,w],[-1,w*.88],[-4,w*.52]])verts.push(x,y,z);
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<8;j++){let a=i*8+j,b=i*8+(j+1)%8,c=(i+1)*8+j,d=(i+1)*8+(j+1)%8;idx.push(a,c,b,b,c,d);}
 for(const[n,reverse]of[[0,true],[rings.length-1,false]])for(let j=1;j<7;j++)idx.push(n*8,n*8+(reverse?j+1:j),n*8+(reverse?j:j+1));
 const hullGeo=new T.BufferGeometry();hullGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));hullGeo.setIndex(idx);hullGeo.computeVertexNormals();mesh(fixed,hullGeo,hullMat).material.side=T.DoubleSide;
 // Deck is a continuous side-walled mesh including the ski-jump curvature.
 const xs=[-139,-125,-90,-40,20,65,91,96,101,106,111,116,121,126,131,135],v=[],indices=[];
 function width(x){return x< -125?22+(x+139)*.65:x>91?31-(x-91)*.2:34;}
 for(const x of xs){const y=deckHeight(x,ski),w=width(x);v.push(x,y,-w,x,y,w,x,y-1.3,-w,x,y-1.3,w);}
 for(let i=0;i<xs.length-1;i++){const a=i*4,b=a+4;indices.push(a,a+1,b,b,a+1,b+1,a,b,a+2,a+2,b,b+2,a+1,a+3,b+1,b+1,a+3,b+3,a+2,b+2,a+3,a+3,b+2,b+3);}
 indices.push(0,2,1,1,2,3);let a=(xs.length-1)*4;indices.push(a,a+1,a+2,a+1,a+3,a+2);
 const deckGeo=new T.BufferGeometry();deckGeo.setAttribute('position',new T.Float32BufferAttribute(v,3));deckGeo.setIndex(indices);deckGeo.computeVertexNormals();mesh(fixed,deckGeo,deckMat).material.side=T.DoubleSide;
 // Safety edge stripes, ramp continuous centre-line, landing-area dashes.
 for(const x of[-125,-110,-95,-80,-65,-50,-35,-20,-5,10,25,40,55,70,85,100,115,130]){
  const yy=deckHeight(x,ski)+.055,sl=deckSlope(x,ski),w=width(x);
  for(const z of[-w+2,w-2]){const o=box(fixed,trim,[x,yy,z],[7,.045,.4]);o.rotation.z=Math.atan(sl);}
  if(!ski||x<82)for(const z of[-7,19])box(fixed,trim,[x,14.07,z],[7,.045,.24]);
  if(ski){const o=box(fixed,gold,[x,yy,6],[7,.055,.30]);o.rotation.z=Math.atan(sl);}
 }
 if(ski){for(let x=91;x<135;x+=2)rod(fixed,gold,[x,deckHeight(x,true)+.10,width(x)-.7],[x+2,deckHeight(x+2,true)+.10,width(x+2)-.7],.115);}
 if(!ski){
  // Track is visibly recessed between raised metal cheeks, not painted speed magic.
  box(fixed,black,[12,14.026,6],[238,.022,.70]);for(const z of[5.55,6.45])box(fixed,side,[12,14.05,z],[238,.06,.12]);
  // A secondary catapult lane communicates a working deck without extra launches.
  box(fixed,black,[35,14.024,-7],[190,.02,.5]);
 }
 // Nonfunctional illustrative landing runway, aft arresting wires and angled markings.
 for(let i=0;i<4;i++)rod(fixed,side,[-115+i*8,14.12,-24],[-110+i*8,14.12,14],.05);
 for(let i=0;i<22;i++){const x=-126+i*11;for(const z of[-28,27]){const pad=mesh(fixed,new T.CircleGeometry(.18,8),side,[x,14.07,z]);pad.rotation.x=-Math.PI/2;}}
 // Sponsons, deck supports, hangar bays, galleries and railings all belong to hull.
 for(const z of[-1,1]){
  for(const x of[-108,-80,-52,-24,4,32,60,88]){
   box(fixed,side,[x,8.9,z*24],[19,3.8,3.1]);box(fixed,black,[x,9.25,z*25.62],[12,2.0,.06]);
   rod(fixed,hullMat,[x,4,z*20],[x,12.4,z*31],.8);
  }
  for(let x=-122;x<88;x+=7){rod(fixed,side,[x,12.9,z*33],[x,14.2,z*33],.07);}
  rod(fixed,side,[-125,14.2,z*33],[88,14.2,z*33],.065);
 }
 // Starboard island behind the primary launch lane, stepped bridge and local antennas.
 box(fixed,hullMat,[-29,19,-24],[48,10,12]);box(fixed,side,[-17,25.5,-24],[34,5,11]);box(fixed,side,[-12,30,-24],[25,4.8,10]);
 for(let i=0;i<8;i++)box(fixed,blue,[-24+i*3.2,30.2,-18.94],[2.3,2.0,.08]);
 for(let i=0;i<5;i++)box(fixed,blue,[.6,30.2,-28.1+i*2.0],[.08,2,1.4]);
 box(fixed,black,[-35,28,-24],[8,9,6]);box(fixed,side,[-36,33,-24],[10,1.3,8]);
 rod(fixed,side,[-13,32.5,-24],[-13,50,-24],.38);for(const y of[37,42,47])rod(fixed,side,[-18,y,-24],[-8,y,-24],.12);
 ball(fixed,trim,[-13,48.5,-24],[2.9,3.1,2.9]);rod(fixed,side,[-25,31,-24],[-25,42,-24],.17);
 const radar=new T.Group();radar.position.set(-25,42,-24);root.add(radar);box(radar,side,[0,0,0],[9,3,.35]);
 // Compact rescue boat and mooring details give visible reverse sides depth.
 for(const z of[-1,1]){ball(fixed,side,[-90,5,z*24],[8,1.6,1.4]);box(fixed,black,[-90,6,z*24],[4,.8,1.6]);}
 // Raised jet-blast deflector lives aft of the launch start, never in front of wheels.
 const deflector=new T.Group();deflector.position.set(-84,14.12,6);root.add(deflector);box(deflector,side,[-2,0,0],[4,.24,13]);for(let z=-5;z<=5;z+=2)box(deflector,hullMat,[-2,-.18,z],[3.6,.2,.13]);
 const shuttle=new T.Group();root.add(shuttle);box(shuttle,gold,[0,.11,0],[1.65,.18,.86]);box(shuttle,side,[.4,.23,0],[.35,.22,.8]);for(const z of[-.35,.35]){box(shuttle,side,[0,.23,z],[.65,.27,.10]);ball(shuttle,black,[0,.23,z*1.23],[.065,.065,.03]);}for(const x of[-.55,.55])for(const z of[-.26,.26])ball(shuttle,black,[x,.215,z],[.035,.025,.035]);
 const holdback=new T.Group();holdback.position.set(-64.4,14.08,6);root.add(holdback);box(holdback,side,[0,0,0],[.6,.10,.6]);const holdArm=new T.Group();holdback.add(holdArm);rod(holdArm,side,[0,0,0],[3.15,.87,0],.075);ball(holdArm,gold,[3.15,.87,0],[.1,.1,.12]);batch(holdArm);
 const flag=new T.Group();flag.position.set(-10,39,-24);root.add(flag);rod(flag,side,[0,0,0],[0,3,0],.05);slab(flag,[[0,0],[2.8,.4],[2.3,1.1],[0,.8]],.02,gold,2.7).rotation.x=0;
 batch(fixed);batch(radar);batch(deflector);batch(shuttle);
 return{root,radar,deflector,shuttle,update(t,{power=0,shuttleX=-59.85}={}){radar.rotation.y=t*.3;holdback.visible=!ski;holdArm.rotation.z=shuttleX>-59.80?-.25:0;deflector.rotation.z=-power*.9;deflector.visible=!ski;shuttle.visible=!ski;shuttle.position.set(Math.min(126,shuttleX),14,6);flag.rotation.x=.08*Math.sin(t*4);},ski};
}
