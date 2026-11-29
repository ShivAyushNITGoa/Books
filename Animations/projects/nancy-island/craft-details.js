// R04: physical construction, wear and working objects across every era.
// No camera-dependent hiding, random runtime state, text or imported textures.
import {THREE,C,group,mesh,box,ball,rod,barrel,batch} from './geometry.js';
function loop(p,pos,r=.12,color=C.iron){const m=mesh(p,new THREE.TorusGeometry(r,.018,5,12),color,pos);return m;}
function bucket(p,pos,s=1){const g=group(p,pos);g.scale.setScalar(s);mesh(g,new THREE.CylinderGeometry(.17,.13,.28,10,1,true),0x736856,[0,.14,0]);for(const y of[.04,.24])loop(g,[0,y,0],.157).rotation.x=Math.PI/2;loop(g,[0,.3,0],.14);return g;}
function wheel(p,pos){const g=group(p,pos);loop(g,[0,0,0],.38,C.wood);for(let i=0;i<8;i++){const a=i*Math.PI/4;rod(g,C.wood,[0,0,0],[Math.cos(a)*.38,Math.sin(a)*.38,0],.022);}ball(g,C.iron,[0,0,0],.07);return g;}
export function addCraftDetails(w){
 const zones={},zone=(name,parent=w.root,pos=[0,0,0])=>{const g=group(parent,pos);g.name='r04-'+name;zones[name]=g;return g;};
 const hull=zone('worked-hull-and-repair',w.nancy.lower),deck=zone('caulked-working-deck',w.nancy.upper);
 // Scarfs, shorter replacement strakes and fastener pairs stay with surviving timber.
 for(let j=0;j<23;j++){const z=-5+j*.46,width=1.65*Math.sqrt(Math.max(0,1-((z+.25)/6.5)**2));for(const side of[-1,1]){
  for(let row=0;row<3;row++){const a=.27+row*.34,x=side*width*Math.cos(a),y=.7-2.1*Math.sin(a);box(hull,j%5===0?0x766047:0x4e3e2d,[x,y,z],[.018,.035,.32]);for(const dz of[-.16,.16])ball(hull,0x242d2b,[x*1.01,y,z+dz],.018);}
  for(const x of[side*.4,side*.9])if(Math.abs(x)<width*.9)for(const dz of[-.07,.07])ball(deck,0x544a3a,[x,.823,z+dz],.014);
 }}
 for(let z=-4.8;z<5.1;z+=1.3){box(hull,0x312f29,[0,-1.2,z],[.26,.025,.25]);rod(hull,0x796446,[-.12,-1.18,z-.1],[.12,-1.18,z+.1],.012);}
 // Open hatch coaming and slatted grating, companionway steps, scupper drains.
 for(const x of[-.65,.65])box(deck,0x513f2b,[x,.93,-.65],[.08,.27,1.85]);for(const z of[-1.55,.25])box(deck,0x513f2b,[0,.93,z],[1.35,.27,.08]);
 for(let i=0;i<9;i++)box(deck,C.plank,[-.51+i*.125,1.08,-.65],[.04,.035,1.7]);
 for(let i=0;i<4;i++)box(deck,C.plank,[.75,.87+i*.16,-3.18-i*.17],[.38,.07,.2]);
 for(const side of[-1,1])for(let z=-4;z<4.5;z+=1.1){const width=1.65*Math.sqrt(1-((z+.25)/6.5)**2);box(deck,0x302e27,[side*width,.86,z],[.045,.07,.16]);}
 // Gun-carriage fittings follow the existing war-only gun group.
 const gunGear=zone('gun-carriage-gear',w.nancy.guns);
 for(const x of[-1.3,1.3])for(const z of[-2.3,.9]){for(const dz of[-.22,.22]){rod(gunGear,C.rope,[x-Math.sign(x)*.3,1.03,z+dz],[x+Math.sign(x)*.22,.93,z+dz],.024);loop(gunGear,[x,.96,z+dz],.055);}rod(gunGear,C.wood,[x-Math.sign(x)*.3,.88,z-.42],[x-Math.sign(x)*.3,.88,z+.42],.018);}
 const dock=zone('dock-joinery-and-moorings',w.root,[22,0,63]);
 for(const x of[-11,-5,0])for(const z of[-6,0,6]){for(const y of[.1,.35])loop(dock,[x,y,z],.18,C.rope).rotation.x=Math.PI/2;rod(dock,C.wood,[x,-1,z],[x+1.1,.65,z+1.1],.065);}
 for(let i=0;i<30;i++)for(const x of[-10,-6,-2])ball(dock,0x554633,[x,.84,-7+i*.48],.025);
 for(const z of[-4,3])rod(dock,C.rope,[-10,.9,z],[-13,.8,z+1.5],.025);
 const bench=zone('shipwright-hand-tools',w.story.zones['shipwright-slipway']);
 for(let i=0;i<12;i++){const a=i*2.4;const m=box(bench,0xc49a67,[1.5+Math.sin(a)*.5,.16,1.3+Math.cos(a)*.5],[.14,.018,.035]);m.rotation.y=a;}
 for(const z of[-.25,.2])rod(bench,C.iron,[1.2,.84,z],[2.1,.84,z],.025);box(bench,C.wood,[1.15,.84,-.25],[.2,.08,.12]);bucket(bench,[2.8,.25,1],.7);
 const trade=zone('trade-yard-handcart',w.root,[20,1.05,67]);
 box(trade,C.plank,[1,.65,0],[1.5,.12,2.2]);for(const x of[.25,1.75]){wheel(trade,[x,.4,0]).rotation.y=Math.PI/2;rod(trade,C.wood,[x,.6,0],[x,.85,2],.045);for(let i=0;i<4;i++)box(trade,C.wood,[x,.85+i*.17,0],[.07,.08,2.2]);}barrel(trade,[1,.72,-.4],.7);bucket(trade,[1.1,.72,.5],.8);
 const woodland=zone('forest-floor-tracks',w.root,[-26,1.8,10]);
 for(let i=0;i<48;i++){const x=Math.sin(i*5.7)*2.5,z=-2+(i*1.618)%10;ball(woodland,i%3?0x736b4d:0x927b53,[x,.018,z],[.12,.018,.07]);if(i%7===0)rod(woodland,0x675b45,[x,.07,z],[x+.6,.06,z+.3],.024);}
 for(let i=0;i<10;i++)box(woodland,0x5f604b,[.5+(i%2)*.23,.025,i*.55],[.13,.02,.27]);
 const battery=zone('battery-supply-and-rammers',w.root,[-23,1.05,4]);
 for(const x of[-2.4,2.4]){rod(battery,C.wood,[x-1,.12,-.5],[x-1,.12,2.1],.026);ball(battery,0x969684,[x-1,.12,2.15],.1);bucket(battery,[x-.9,0,1.1]);for(let i=0;i<4;i++)ball(battery,0x333733,[x+.8+(i%2)*.18,.1+Math.floor(i/2)*.14,-1],.09);}
 const fort=zone('fort-gate-ironwork',w.story.zones['mackinac-landing']);
 for(const z of[-5.8,.8]){box(fort,C.rail,[7.22,1.65,z],[.08,3.3,.19]);for(const y of[.5,2.7])loop(fort,[7.3,y,z],.12).rotation.y=Math.PI/2;}for(let i=0;i<12;i++)box(fort,0x8a7757,[-2+(i%4)*1.1,.12+Math.floor(i/4)*.18,4],[1,.18,.8]);
 const boats=[...w.boats,w.discoveryBoat].map((b,i)=>{const g=zone('boat-kit-'+i,b.root);bucket(g,[.22,.2,.75],.55);rod(g,C.wood,[-.2,.18,-1.3],[-.2,.18,1.3],.025);for(const z of[-1,.8])loop(g,[0,.18,z],.16,C.rope).rotation.x=Math.PI/2;return g;});
 const captures=w.enemies.slice(0,2).map((e,i)=>{const g=zone('prize-deck-kit-'+i,e.upper);for(const x of[-1,1]){bucket(g,[x,.85,2],.7);rod(g,C.rope,[x,1.3,-3.4],[x*.5,1,-2.6],.025);}box(g,C.wood,[.7,1.03,-.9],[.4,.3,.7]);return g;});
 const bottom=zone('submerged-ecology');const weeds=[];
 for(let i=0;i<28;i++){const x=Math.sin(i*2.4)*(3+i%4),z=Math.cos(i*2.4)*(6+i%5);ball(bottom,0x6f705a,[x,-4.85,z],[.13,.06,.19]);if(i%2===0){const g=group(bottom,[x,-4.8,z]);g.userData.dynamic=true;for(let j=0;j<3;j++)rod(g,0x4e6656,[j*.05,0,0],[j*.1,.4+(i%4)*.13,.14],.018);weeds.push(g);}}
 const decay=zone('charred-grain-and-fractures',w.nancy.lower);
 for(let i=0;i<55;i++){const z=-5+(i*1.619)%10,x=Math.sin(i*3.7)*.8;rod(decay,i%3?0x211f1b:0x837357,[x,-1.12,z],[x+.04,-1.1,z+.24+(i%3)*.1],.012);}
 const island=zone('island-shore-growth',w.vegetation);
 for(let i=0;i<55;i++){const a=i*2.4,x=Math.cos(a)*8,z=Math.sin(a)*11;
  // Follow the permanent elliptical mound surface, not a flat floating plane.
  const y=Math.max(-.45+2.2*Math.sqrt(Math.max(0,1-(x/12)**2-(z/16)**2)),-.07+1.95*Math.sqrt(Math.max(0,1-((x-.6)/10.7)**2-((z-.3)/14.3)**2)))-1.4;
  ball(island,i%3?0x879066:0x9d9879,[x,y,z],[.18,.06,.25]);for(let j=0;j<3;j++)rod(island,0x8a9568,[x,y,z],[x+(j-1)*.08,y+.25+(i%3)*.06,z+.08],.012);
 }
 const archaeology=zone('excavation-grid-and-trays',w.excavation);
 for(let x=-3;x<=3;x+=1.5)rod(archaeology,0xc6b894,[x,1.73,7.4],[x,1.73,10.3],.009);
 for(let z=7.4;z<10.4;z+=.7)rod(archaeology,0xc6b894,[-3,1.73,z],[3,1.73,z],.009);
 for(const x of[-1.5,1.5]){box(archaeology,C.plank,[x,1.76,10.7],[1,.06,.62]);for(const side of[-1,1])box(archaeology,C.wood,[x+side*.48,1.83,10.7],[.04,.12,.62]);for(let i=0;i<5;i++)ball(archaeology,i%2?C.iron:0x7a6249,[x-.3+i*.14,1.83,10.7],[.045,.035,.08]);bucket(archaeology,[x+.6,1.7,10.7],.75);}
 const recovery=zone('lifting-blocks-and-shoes',w.lifting);
 for(const z of[-5,5]){for(const x of[-4.5,4.5])box(recovery,0x4a4033,[x,.09,z],[.8,.15,.85]);for(const y of[7.8,8.4]){box(recovery,C.wood,[0,y,z],[.46,.52,.2]);loop(recovery,[0,y,z+.13],.16);for(const x of[-.19,.19])rod(recovery,C.iron,[x,y-.2,z+.13],[x,y+.2,z+.13],.022);}}
 const museum=zone('museum-braces-and-conservation',w.shelter);
 for(const x of[-4.2,4.2])for(const z of[-8,0,8]){rod(museum,0xb7b59f,[x,4.8,z],[x,6.35,z+Math.sign(-z||1)*1.3],.055);for(const y of[.2,6.1]){box(museum,0x69716b,[x,y,z],[.27,.18,.22]);ball(museum,0x373f3b,[x+.15,y,z],.033);}}
 for(let z=-4;z<=4;z+=2){for(const side of[-1,1]){const shoe=box(museum,0x55584c,[side*1.02,.67,z],[.5,.18,.3]);shoe.rotation.z=side*.42;box(museum,0xb7aa88,[side*1.02,.79,z],[.45,.04,.28]);}}
 box(museum,0x8b8069,[3,.65,4.2],[.65,.07,.8]);for(const z of[3.9,4.5])rod(museum,C.iron,[3,.1,z],[3,.65,z],.03);bucket(museum,[3,.7,4.2],.5);for(let i=0;i<4;i++)rod(museum,i%2?C.wood:0xcbc4a4,[2.8+i*.1,.72,4],[2.8+i*.1,.72,4.3],.014);
 const emberGeo=new THREE.BufferGeometry();emberGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(100*3),3));
 const embers=new THREE.Points(emberGeo,new THREE.PointsMaterial({color:0xf3b965,size:.042,transparent:true,opacity:.7,depthWrite:false}));const emberZone=zone('wind-carried-embers');emberZone.add(embers);
 for(const g of Object.values(zones))batch(g);
 let meshes=0,triangles=0;for(const g of Object.values(zones))g.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
 const stats={revision:4,zones:Object.keys(zones),groups:Object.keys(zones).length,batchedMeshes:meshes,triangles,textMeshes:0,phases:['hook','building','trade','supply','search','battle','fire','escape','mackinac','captures','wreck','sediment','island','discovery','excavation','lifting','museum','recap']};
 return{zones,stats,update(s,t){
  const p=s.paragraph;dock.visible=p>=8&&p<=17;trade.visible=p>=8&&p<=17;woodland.visible=p>=18&&p<=38;battery.visible=p>=18&&p<=34;
  bottom.visible=s.sink>.5&&s.recovery===0;decay.visible=s.burn>.7;
  weeds.forEach((g,i)=>{g.rotation.z=Math.sin(t*.6+i)*.12;g.rotation.x=Math.cos(t*.43+i)*.09;});
  captures.forEach(g=>g.visible=p>=43&&p<=47);
  emberZone.visible=s.burn>.15&&s.burn<.99&&s.sink<.8;emberZone.position.set(s.position[0],s.position[1]+.8,s.position[2]);
  const v=emberGeo.attributes.position;for(let i=0;i<v.count;i++){const age=(t*.23+i*.61803398875)%1;v.setXYZ(i,Math.sin(i*2.4)*.8+age*3.5,.7+age*6,Math.cos(i*2.4)*4+Math.sin(t*.4+i)*.15);}v.needsUpdate=true;
 }};
}
