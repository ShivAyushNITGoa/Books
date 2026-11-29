// R02: permanent modeled detail, grouped by its real parent/era, never camera visibility.
import {THREE,C,group,mesh,box,ball,rod,barrel,crate,person,batch} from './geometry.js';
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
function ring(p,pos,r=.2,c=C.rope){const m=mesh(p,new THREE.TorusGeometry(r,.024,5,16),c,pos);m.rotation.x=Math.PI/2;return m;}
function coil(p,pos,r=.24){for(let i=0;i<4;i++)ring(p,[pos[0],pos[1]+i*.015,pos[2]],r-i*.04);}
function bundle(p,pos,c=0x97876b){const g=group(p,pos);box(g,c,[0,.17,0],[.6,.34,.85]);for(const z of[-.22,.22]){box(g,C.rope,[0,.35,z],[.62,.025,.035]);for(const x of[-.31,.31])box(g,C.rope,[x,.17,z],[.024,.35,.035]);}return g;}
function tool(p,pos,kind=0){const g=group(p,pos);rod(g,C.wood,[0,0,0],[0,.8,0],.027);box(g,C.iron,[0,.82,0],kind?[.37,.07,.12]:[.19,.3,.035]);return g;}
export function detailShip(lower,upper){
 const structure=group(lower),deck=group(upper);structure.name='keelson-fasteners-strakes';deck.name='working-deck-fittings';
 // Inner keelson, scarfs, limber holes, treenails and overlapping hull strakes.
 box(structure,0x4c4134,[0,-1.3,0],[.21,.17,11.6]);
 for(let z=-5;z<=5;z+=.48){const width=1.65*Math.sqrt(Math.max(0,1-((z+.25)/6.5)**2));for(const side of[-1,1]){ball(structure,0x302e2b,[side*width*.91,-.02,z],.023);rod(structure,0x554734,[side*width*.2,-1.13,z],[side*width*.73,-.65,z],.035);}}
 for(const side of[-1,1])for(let row=0;row<4;row++){const yy=.55-row*.3;for(let z=-5.2;z<5.5;z+=.5){const w=q=>1.65*Math.sqrt(Math.max(0,1-((q+.25)/6.5)**2))*(.98-row*.07);rod(structure,0x433a2e,[side*w(z),yy,z],[side*w(z+.5),yy,z+.5],.015);}}
 // Hatches, cleats, belaying pins, shroud deadeyes, ratlines and tension blocks.
 for(const z of[-2.6,1.9])for(const side of[-1,1]){
  box(deck,C.wood,[side*.62,1.02,z],[.42,.11,.7]);for(let i=0;i<4;i++)rod(deck,C.wood,[side*.62,1,z-.24+i*.16],[side*.62,1.22,z-.24+i*.16],.022);
  for(const dz of[-.9,.9]){ball(deck,C.rail,[side*1.42,1.2,z+dz],[.07,.1,.07]);rod(deck,C.rope,[side*1.42,1.2,z+dz],[side*.12,6.7,z],.018);}
  for(let r=0;r<8;r++){const u=r/10;rod(deck,C.rope,[side*(1.42-1.3*u),1.4+5.2*u,z-.9*(1-u)],[side*(1.42-1.3*u),1.4+5.2*u,z+.9*(1-u)],.012);}
 }
 for(const side of[-1,1])for(const z of[-4.6,-.1,4.1]){rod(deck,C.iron,[side*1.3,.83,z],[side*1.3,1.05,z],.035);rod(deck,C.iron,[side*1.12,1.03,z],[side*1.48,1.03,z],.03);coil(deck,[side*.9,.85,z],.22);}
 // Capstan, windlass, pump, wheel spokes, stern lantern and compass housing.
 mesh(deck,new THREE.CylinderGeometry(.18,.23,.55,10),C.wood,[0,1.05,3.9]);for(let i=0;i<4;i++){const a=i*Math.PI/2;rod(deck,C.wood,[0,1.3,3.9],[Math.cos(a)*.7,1.3,3.9+Math.sin(a)*.7],.03);}
 rod(deck,C.iron,[-.7,1.1,4.9],[.7,1.1,4.9],.12);for(const x of[-.7,.7])box(deck,C.wood,[x,.99,4.9],[.16,.5,.2]);
 rod(deck,C.iron,[.7,.8,-1],[.7,1.4,-1],.045);rod(deck,C.wood,[.7,1.4,-1],[.7,1.48,-.5],.035);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;rod(deck,C.wood,[0,1.65,-3],[Math.cos(a)*.34,1.65+Math.sin(a)*.34,-3],.018);}
 box(deck,C.wood,[.6,1.1,-3.05],[.32,.48,.32]);mesh(deck,new THREE.CylinderGeometry(.14,.14,.035,12),C.brass,[.6,1.36,-3.05]);
 rod(deck,C.iron,[0,1.5,-5.2],[0,2.1,-5.2],.025);box(deck,C.brass,[0,1.97,-5.2],[.22,.3,.2]);box(deck,0xe8be74,[0,1.98,-5.315],[.15,.19,.02]);
 bundle(deck,[.72,.84,2.5]);bundle(deck,[.7,1.18,2.5],0x6f6556);bundle(deck,[-.65,.84,-4.8],0x9eac9b);
 // Sail seams and reef points, not printed graphics or text.
 for(const [z,h]of[[-2.6,9.2],[1.9,10]])for(let i=1;i<6;i++){const u=i/7;rod(deck,0xc4b58e,[.016,2.06,z-.15-u*3.4],[.016,h-.94-(h-3.05)*u,z-.15-u*3.4],.007);}
 for(let i=0;i<10;i++)ball(deck,C.iron,[.92,.86,1.2+i*.105],.047);
 upper.userData.detailFeatures=['ratlines','deadeyes','belaying-pins','capstan','windlass','bilge-pump','compass','stern-lantern','lashed-fur-bales','sail-seams'];
 lower.userData.detailFeatures=['keelson','limber-frames','treenails','strake-seams'];return {structure,deck};
}
export function addDeepDetails(w){
 const groups={},make=(name,parent=w.root,pos=[0,0,0])=>{const g=group(parent,pos);g.name='r02-'+name;groups[name]=g;return g;};
 const bank=make('shoreline');
 // Break up straight bank silhouettes with erosion shelves, stones and driftwood.
 for(const side of[-1,1])for(let i=0;i<64;i++){
  const z=-84+i*2.3,x=side*(25.1+.75*Math.sin(i*1.7));
  ball(bank,i%3?0x8d927b:0x686e64,[x,.1+(i%4)*.08,z],[.5+(i%3)*.3,.3,.65]);
  if(i%3===0){rod(bank,0x6d6250,[x,1.2,z],[x+side*1.6,1.1,z+.8],.13);}
  for(let j=0;j<3;j++){const xx=side*(27.5+(i%3)*.2)+j*.15;rod(bank,0x74835a,[xx,1.05,z+j*.12],[xx+.11,1.7+(j%2)*.28,z+.1],.016);}
 }
 const port=make('trade-yard',w.root,[22,1.05,63]);
 for(let i=0;i<10;i++){bundle(port,[2+i%3*.8,Math.floor(i/6)*.35,-5+Math.floor(i/3)*1.1],i%2?0x7b7560:0xaea08b);}
 for(let i=0;i<6;i++){rod(port,C.wood,[4,.15,2+i*.35],[13,.15,2+i*.35],.13);}
 for(const z of[-5,5]){coil(port,[-8,.05,z],.55);rod(port,C.iron,[-10,-.1,z],[-10,.5,z],.13);}
 const workbench=group(port,[5,0,-7]);box(workbench,C.plank,[0,.75,0],[2.6,.13,1]);for(const x of[-1,1])for(const z of[-.35,.35])box(workbench,C.wood,[x,.35,z],[.13,.7,.13]);for(let i=0;i<3;i++){const t=tool(workbench,[-.7+i*.6,.85,0],i%2);t.rotation.z=Math.PI/2;}
 const quay=make('landing-crane',w.root,[15,1,66]);rod(quay,C.wood,[0,0,0],[0,5,0],.15);rod(quay,C.wood,[0,4.8,0],[-4,4,0],.12);rod(quay,C.rope,[-4,4,0],[-4,1,0],.025);crate(quay,[-4,.35,0],.8);rod(quay,C.wood,[0,2.5,0],[-2.5,4.2,0],.07);
 const battery=make('defence-battery',w.root,[-23,1.05,4]);
 for(let i=0;i<15;i++)ball(battery,0x8e8065,[-3.8+(i%8)*.9,(i>7?.5:.15),-2+Math.floor(i/8)*.55],[.5,.24,.3]);
 for(const x of[-2.4,2.4]){box(battery,C.wood,[x,.35,0],[1.1,.3,1.5]);rod(battery,C.iron,[x,.7,.5],[x,.95,-1.2],.18);for(const xx of[-.6,.6])for(const z of[-.45,.45]){const wheel=mesh(battery,new THREE.CylinderGeometry(.27,.27,.13,12),C.rail,[x+xx,.25,z]);wheel.rotation.z=Math.PI/2;}tool(battery,[x+.8,0,1],1);barrel(battery,[x+.8,0,.1],.7);}
 for(let i=0;i<7;i++)ball(battery,C.iron,[-.4+(i%3)*.2,.12+Math.floor(i/3)*.13,.6+Math.floor(i/3)*.15],.09);
 const wreck=make('broken-wreck-timbers',w.nancy.lower);
 for(let i=0;i<12;i++){const z=-5+i*.85;rod(wreck,0x302e29,[-.7,-.9,z],[.1,-.4+(i%3)*.1,z+.35],.045);box(wreck,0x4c4236,[.5,-.95,z],[.09,.06,.6]);}
 const bottom=make('riverbed');for(let i=0;i<40;i++){const a=i*2.4,r=3+(i%8)*.8;ball(bottom,i%2?0x7d7b64:0x96917b,[Math.cos(a)*r,-4.72,Math.sin(a)*r*1.7],[.18+(i%3)*.1,.12,.25]);}
 const layers=make('deposition-layers');for(let i=0;i<8;i++){const m=mesh(layers,new THREE.CylinderGeometry(3.8+i*.25,4+i*.28,.18,32),i%2?0x9c8a6b:0xb2a07b,[2,-4.4+i*.21,.3]);m.scale.z=1.6;}
 const island=make('island-ecology',w.vegetation);for(let i=0;i<32;i++){const a=i*2.4,x=2+Math.abs(Math.cos(a))*(2+i%4),z=Math.sin(a)*(3+i%5);ball(island,0x697d51,[x,.1,z],[.5,.17,.6]);for(let j=0;j<3;j++)rod(island,0x8c965b,[x,.05,z],[x+(j-1)*.1,.45+(j%2)*.14,z+.08],.012);}
 const excavation=make('archaeology-tools',w.excavation);for(let i=0;i<5;i++){const x=-2+i*1.3;const t=tool(excavation,[x,1.8,9],i%2);t.rotation.z=.4;coil(excavation,[x,1.65,9.7],.2);box(excavation,0xc3b99b,[x,1.9,10.5],[.7,.05,.45]);for(let j=0;j<3;j++)rod(excavation,0x74634a,[x-.2,1.94,10.4+j*.08],[x+.2,1.94,10.4+j*.08],.015);}
 for(const x of[-4,3])for(const z of[-7,7])rod(excavation,C.wood,[x,-.5,z],[x,1.8,z],.035);for(const x of[-4,3])rod(excavation,C.rope,[x,1.7,-7],[x,1.7,7],.013);
 const tackle=make('lifting-tackle',w.lifting);for(const z of[-5,5]){for(const y of[7.7,8.4]){const r=mesh(tackle,new THREE.TorusGeometry(.22,.055,6,14),C.iron,[0,y,z]);}coil(tackle,[3,.08,z],.55);rod(tackle,C.rope,[0,8.4,z],[3,.2,z],.025);}
 const museum=make('museum-furniture',w.shelter);for(const z of[-5,4]){
  box(museum,0x6e5c47,[5,.55,z],[1.15,.12,2.1]);for(const zz of[-.7,.7])box(museum,C.iron,[5,.25,z+zz],[.12,.5,.13]);
  box(museum,0xb0a996,[-5,.6,z],[.85,1.1,1.25]);box(museum,0x394747,[-5,1.18,z],[.95,.09,1.35]);
  // Blank artifact case: no printed interpretation text reintroduced.
  for(let i=0;i<3;i++)ball(museum,C.brass,[-5+.16*(i-1),1.26,z-.35+i*.3],[.08,.055,.12]);
 }
 for(const x of[-4.2,4.2])for(let z=-7;z<=7;z+=2){box(museum,0x81745c,[x,.2,z],[1.15,.035,.035]);ball(museum,0xd7bd81,[x,1.17,z],.045);}
 for(const g of Object.values(groups))batch(g);
 const boarders=w.enemies.slice(0,2).map((e,i)=>{const g=group(e.upper);g.userData.dynamic=true;g.name='r02-boarding-sailor';person(g,[0,0,0],C.blue).scale.setScalar(.65);
  // Bridge the intentional water gap; never sink the boat into the ship to
  // make the boarding actor appear attached. Local coordinates follow yaw/scale.
  const gangway=group(e.upper);gangway.name='r07-boarding-gangway';gangway.userData.dynamic=true;
  for(let j=0;j<9;j++){const u=j/8;box(gangway,C.plank,[3.6-2*u,.12+.7*u,-2.8],[.27,.075,.8]);}
  for(const z of[-3.2,-2.4]){rod(gangway,C.rope,[3.6,.72,z],[1.6,1.42,z],.018);for(const x of[3.6,1.6]){const y=.12+(3.6-x)*.35;rod(gangway,C.wood,[x,y,z],[x,y+.6,z],.035);}}
  return{root:g,gangway};});
 const siltBase=w.silt.geometry.attributes.position.array.slice();
 const stats={revision:2,categories:Object.keys(groups),shipFeatures:w.nancy.upper.userData.detailFeatures,lowerHullFeatures:w.nancy.lower.userData.detailFeatures,groups:Object.keys(groups).length,boardingActors:boarders.length,textMeshes:0};
 return{stats,groups,update(s,t,phase,frame){
  layers.visible=s.sink>.9&&s.recovery===0;layers.scale.y=Math.max(.001,s.deposit);layers.position.y=-4.6*(1-layers.scale.y);
  bottom.visible=s.sink>.4;wreck.visible=s.burn>.6;
  const v=w.silt.geometry.attributes.position;for(let i=0;i<v.count;i++){v.setX(i,siltBase[i*3]+Math.sin(t*.18+i)*.3);v.setY(i,((siltBase[i*3+1]-t*.22)%6+6)%6);v.setZ(i,siltBase[i*3+2]+Math.sin(t*.13+i)*.2);}v.needsUpdate=true;
  boarders.forEach(({root:g,gangway},i)=>{const p=i?45:44,u=phase(frame,p,p+1),climb=Math.min(1,u/.7),walk=Math.max(0,(u-.7)/.3);g.visible=gangway.visible=s.paragraph>=p&&s.paragraph<=47;g.position.set(3.5-1.85*climb-.95*walk,.12+.72*climb+.06*walk,-2.8+1.5*walk);});
 }};
}
