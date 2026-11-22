import {T,group,box,tube,ball,segment,line,material,batch,curve} from './common.js';
/** Period-inspired moored merchant sailboats. Continuous station-built hull,
 * real deck / bulwark thickness, framed sails and attached standing rigging.
 * Original geometry; not taken from or modifying the frozen bulbous-bow film. */
export const SHIP_SECTIONS=[[-.50,.02],[-.43,.62],[-.31,.94],[-.12,1],[.12,.96],[.31,.72],[.44,.37],[.51,.005]];
export function hullGeometry(length=11,beam=3){
 const positions=[],indices=[],rings=SHIP_SECTIONS.length,profile=[[0,-.70],[.64,-.54],[1,-.12],[.96,.55],[-.96,.55],[-1,-.12],[-.64,-.54]];
 for(const [u,w] of SHIP_SECTIONS)for(const [side,y] of profile)positions.push(u*length,y+Math.abs(u)*.36,side*w*beam/2);
 for(let i=0;i<rings-1;i++)for(let j=0;j<profile.length;j++){const a=i*profile.length+j,b=i*profile.length+(j+1)%profile.length,c=a+profile.length,d=b+profile.length;indices.push(a,c,b,b,c,d);}
 for(let j=1;j<profile.length-1;j++){indices.push(0,j+1,j);const end=(rings-1)*profile.length;indices.push(end,end+j,end+j+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function sail(parent,a,b,c,{color=0xdbd2ad,billow=.28}={}){
 const n=14,positions=[],uv=[],indices=[];
 for(let j=0;j<=n;j++)for(let i=0;i<=n-j;i++){
  const u=i/n,v=j/n,w=1-u-v;positions.push(a[0]*w+b[0]*u+c[0]*v,a[1]*w+b[1]*u+c[1]*v,a[2]*w+b[2]*u+c[2]*v+Math.sin(u*Math.PI)*Math.sin(v*Math.PI)*billow);uv.push(u,v);
 }
 const start=j=>j*(n+1)-j*(j-1)/2;
 for(let j=0;j<n;j++)for(let i=0;i<n-j;i++){
  const k=start(j)+i,l=start(j+1)+i;indices.push(k,k+1,l);if(i<n-j-1)indices.push(k+1,l+1,l);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:1}));parent.add(mesh);
 for(const [p,q] of [[a,b],[b,c],[c,a]])segment(parent,0x9c8c67,p,q,.018);
 for(let k=1;k<6;k++){const t=k/6,p=a.map((x,i)=>x+(b[i]-x)*t),q=c.map((x,i)=>x+(b[i]-x)*t);line(parent,[p,q],0xb4a77f,.6);}
}
export function merchantShip(parent,{position=[0,0,0],length=11,beam=3,masts=2,angle=0,color=0x5c5144}={}){
 const root=group(parent,position);root.rotation.y=angle;const fixed=group(root);
 const hull=new T.Mesh(hullGeometry(length,beam),new T.MeshStandardMaterial({color,roughness:.85,side:T.DoubleSide}));fixed.add(hull);
 const deckShape=new T.Shape();SHIP_SECTIONS.forEach(([u,w],i)=>i?deckShape.lineTo(u*length,w*beam*.46):deckShape.moveTo(u*length,w*beam*.46));
 for(const [u,w] of [...SHIP_SECTIONS].reverse())deckShape.lineTo(u*length,-w*beam*.46);deckShape.closePath();
 const deck=new T.Mesh(new T.ShapeGeometry(deckShape),material(0x987b51));deck.rotation.x=-Math.PI/2;deck.position.y=.49;fixed.add(deck);
 for(let x=-length*.4;x<length*.42;x+=.28){const width=beam*(1-(Math.abs(x)/length*1.8)**2)*.82;box(fixed,0x5f533b,[x,.503,0],[.015,.012,Math.max(.1,width)]);}
 for(const side of [-1,1]){
  for(const y of [-.28,.10,.42,.68])line(fixed,SHIP_SECTIONS.map(([u,w])=>[u*length,y+Math.abs(u)*.36,side*w*beam*(y===.68?.475:.50)]),y===.68?0xb7a17a:0x393e36);
  for(let k=1;k<SHIP_SECTIONS.length-1;k++){const [u,w]=SHIP_SECTIONS[k];segment(fixed,0x715a3e,[u*length,.5,side*w*beam*.46],[u*length,.78,side*w*beam*.46],.035);}
 }
 box(fixed,0x746349,[-length*.23,.89,0],[1.65,.75,beam*.66]);box(fixed,0xbbb090,[-length*.23,1.3,0],[1.85,.13,beam*.74]);
 for(const side of [-1,1])for(const x of [-length*.28,-length*.19])box(fixed,0x2d4147,[x,.98,side*beam*.34],[.38,.29,.025]);
 box(fixed,0x564c3c,[.2,.64,0],[1.5,.28,1.1]);for(let i=0;i<5;i++)box(fixed,0x99815a,[.2,.80,-.45+i*.22],[1.45,.05,.05]);
 tube(fixed,0x514c40,[length*.3,.9,0],.18,.7);for(const side of [-1,1])segment(fixed,0x8b7956,[length*.3,.98,0],[length*.3,.98,side*.6],.035);
 const mastPositions=masts===2?[-length*.1,length*.21]:[0];
 for(const [j,x] of mastPositions.entries()){
  const height=(j?6.6:8.3)*(length/11),top=[x,height,.02],foot=[x,.52,0];
  segment(fixed,0x755b36,foot,top,.065);segment(fixed,0x8a6f43,[x,1.6,0],[x-length*.30,1.6,.10],.043);
  sail(fixed,[x,1.8,.04],[x,height-.5,.04],[x-length*.30,1.8,.12],{color:j?0xc9bfa0:0xe0d4b4});
  // Shrouds meet actual deck chainplates; fine ratlines supply depth.
  for(const side of [-1,1]){
   for(const dx of [-.55,.55])segment(fixed,0x4b5046,[x+dx,.68,side*beam*.45],top,.014);
   for(let r=0;r<13;r++){const u=r/15+.07;line(fixed,[[x-.55*(1-u),.68+(height-.68)*u,side*beam*.45*(1-u)],[x+.55*(1-u),.68+(height-.68)*u,side*beam*.45*(1-u)]],0x6d6b53);}
  }
  const bow=[length*.62,.95,0];segment(fixed,0x8b714d,[length*.40,.60,0],bow,.045);segment(fixed,0x555847,bow,top,.016);
  if(j===mastPositions.length-1)sail(fixed,[x,2.2,-.04],top,[length*.59,1.12,-.04],{color:0xc6b995,billow:.15});
 }
 // Rudder/tiller, stern rail, fenders and anchor are attached, not floating.
 box(fixed,0x4a4b40,[-length*.48,-.25,0],[.10,.8,.45]);segment(fixed,0x65553e,[-length*.47,.63,0],[-length*.30,.72,0],.045);
 for(const side of [-1,1])for(const x of [-length*.2,length*.15])ball(fixed,0x5b6559,[x,.21,side*beam*.50],[.16,.36,.16]);
 const anchor=[length*.38,.20,beam*.34];segment(fixed,0x3c4946,anchor,[anchor[0],-.55,anchor[2]],.028);for(const side of [-1,1])segment(fixed,0x3c4946,[anchor[0],-.55,anchor[2]],[anchor[0]+side*.24,-.35,anchor[2]],.035);
 // Deck cargo, capstan, belaying pins, companionway, lifeboat and brass
 // wheel stay within the station-built hull and clear the mast foundations.
 for(let j=0;j<3;j++){
  const x=-length*.02+j*.55;
  box(fixed,0x8b704a,[x,.78,-beam*.28],[.45,.5,.42]);
  for(const dx of [-.14,.14])box(fixed,0x564a37,[x+dx,.78,-beam*.28],[.028,.52,.44]);
 }
 for(const side of [-1,1]){
  const x=-length*.34,z=side*beam*.23;
  tube(fixed,0x7d6847,[x,.78,z],.19,.5);
  for(const y of [.59,.76,.97]){const hoop=new T.Mesh(new T.TorusGeometry(.195,.018,5,24),material(0x424e4a));hoop.rotation.x=Math.PI/2;hoop.position.set(x,y,z);fixed.add(hoop);}
 }
 for(const x of mastPositions){
  for(const side of [-1,1]){
   box(fixed,0x6a583b,[x-.45,1.10,side*.56],[.75,.08,.12]);
   for(let k=0;k<5;k++){tube(fixed,0x9b8258,[x-.72+k*.14,1.12,side*.56],.018,.22);}
   curve(fixed,[[x,2.0,side*.08],[x-.3,1.3,side*.5],[x-.5,1.12,side*.56]],0x887d58,.012);
  }
 }
 const helm=group(fixed,[-length*.37,1.1,0]);
 const wheel=new T.Mesh(new T.TorusGeometry(.23,.025,6,28),material(0xa08a57));helm.add(wheel);
 for(let k=0;k<8;k++){const a=k/8*Math.PI*2;segment(helm,0x9e8959,[0,0,0],[Math.cos(a)*.28,Math.sin(a)*.28,0],.013);}
 segment(helm,0x6b573e,[0,-.6,-.08],[0,0,-.08],.045);
 // A small clinker tender lies supported in two deck chocks.
 const tender=group(fixed,[length*.04,.90,beam*.31]);tender.scale.set(.20,.24,.18);
 const tenderHull=new T.Mesh(hullGeometry(7.5,2.2),new T.MeshStandardMaterial({color:0x88744e,side:T.DoubleSide}));tender.add(tenderHull);
 for(const xx of [-1.8,0,1.8])box(tender,0xb39e70,[xx,.45,0],[.34,.10,1.4]);
 for(const xx of [length*.04-.5,length*.04+.5])box(fixed,0x4e4c3c,[xx,.66,beam*.31],[.14,.22,.7]);
 batch(fixed);root.userData.ship={length,beam,masts,hullStations:SHIP_SECTIONS.length,mode:'moored'};return root;
}
