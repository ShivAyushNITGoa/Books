import{T,mat,mesh,box,ball,rod,batch}from'./geometry.js';
import{M,C,crate,barrel,house,person,ship,ledger}from'./props.js';

// R05: staged environments support the spoken idea. All decoration is static
// and batched separately; only explicitly registered activity is time-driven.
// Ground levels: rooms/yard/square = 0, deck = .22, quays = .75/.5.
const E={oak:mat(0x684b39),plank:mat(0x947353),joint:mat(0x343e3b),brick:mat(0x855346),mortar:mat(0x9c8a70),sand:mat(0x958770),linen:mat(0xc5b68e),leaf:mat(0x4b6b58),darkLeaf:mat(0x304f48),blue:mat(0x728f96),glass:mat(0x669399,.3,.25),slate:mat(0x455f66),light:mat(0xf1cb85),charcoal:mat(0x22353b)};
const plans={
 modern:['Modern investing','Contemporary architectural studio with a distant city, glazed frames, desk accessories and a planted edge. The oversized phone remains a visual metaphor.'],
 harbor:['Amsterdam and the VOC','Layered canal-side warehouses, loading quay, mooring ropes, smaller shipping and distant rooflines.'],
 yard:['Cost of outfitting ships','Timber slipway, carpentry bench, spare masts, sail loft, tool racks and materials awaiting fitting.'],
 storm:['Voyage risk and ships lost','Open-water swells, low cloud banks, rain, foam and a distant vessel; no safe coast beside the sinking ship.'],
 ledger:['Capital and future profits','Merchant counting room with secure chest, account cabinets, bound registers, wax, scales and clerk seating.'],
 ownership:['Many people owning a business','A deliberately schematic ownership display in a tiered civic gallery, not literal share denominations.'],
 market:['Reselling ownership in Amsterdam','Cobbled exchange courtyard, covered arcade, benches, counting desks, merchants and a side canal edge.'],
 spice:['Profitable spice trade','A spice merchant warehouse with sacks, drying trays, storage jars, balance weights and sample racks.'],
 routes:['Worldwide commercial routes','A physical chart table inside a navigation room, with a raised chart border, dividers, compass and surrounding woodwork. Routes remain schematic.'],
 fort:['Coercion, territorial power and exploitation','Restrained tropical fortified compound, controlled gate, storage, village roofs and crops beyond the perimeter.'],
 archive:['Historical records and the legacy','Archival counting room with bound accounts, pigeonholes, document rolls and a storage chest; reconstructed receipt remains on its table.'],
 crew:['Crews required','A ship deck with hatch grating, rigging, belaying rail, a capstan and companionway.'],
 cargo:['Supplies and trading goods','A warehouse loading bay with slatted pallets, sack stacks, handcart, shelving and an attached hoist.'],
 cannon:['Weapons and military force','A period gun deck with planking, braced bulwark, breeching rope, tackle, rammer and secured stores. No celebratory firing.'],
 voyage:['Months of travel','Navigator’s cabin with chart drawers, rolled charts, a porthole, instruments and sea-facing light. Calendar/clock remain a time-compression metaphor.'],
 subscription:['Investing in the company','An investor-registration office with a waiting bench, ink, sealing tools, account shelves and a clerk station.'],
 pool:['Pooled money from many investors','An architectural teaching model surrounded by participants, with radial paving and a low arcade framing the pooled-capital action.'],
 stake:['A small piece of ownership','A miniature ship and ownership diagram in a display workshop, with a cradle, model tools and drafting materials. Not a purchase of a physical ship fraction.'],
 transfer:['Selling and recording shares','A transfer-registration office with two clerk stations, a secure record cabinet and transaction tools; the ledger is the ownership record.'],
 labour:['Exploited people','A non-graphic warehouse work yard with packed earth, storage shelter, baskets, weighing station and a controlled exit.'],
 returns:['Some voyages returned with fortunes','A working unloading quay with mooring bollards, rope, a warehouse frontage, handcart and receiving stock.']
};
function group(parent,name){const g=new T.Group();g.name=name;parent.add(g);return g;}
function planks(g,{x=0,z=0,y=.012,w=24,d=19,axis='x'}={}){box(g,E.joint,[x,y-.025,z],[w,.04,d]);const count=Math.ceil(d/.65);for(let i=0;i<count;i++){const zz=z-d/2+(i+.5)*d/count;box(g,i%3===0?E.oak:E.plank,[x,y,zz],[w,.025,d/count-.028]);for(let j=0;j<4;j++){const xx=x-w/2+(j+(i%2)*.5)*w/4;box(g,E.joint,[xx,y+.014,zz],[.025,.008,d/count]);}}}
function cobbles(g,{x=0,z=0,y=.015,w=28,d=24}={}){box(g,E.mortar,[x,y-.025,z],[w,.04,d]);for(let row=0;row<Math.ceil(d/.72);row++)for(let col=0;col<Math.ceil(w/1.1);col++){const xx=x-w/2+col*1.1+(row%2)*.5;if(xx>x+w/2-.35)continue;box(g,[E.sand,M.stone,E.mortar][(row+col*3)%3],[xx,y,z-d/2+row*.72],[1.02,.035,.65]);}}
function shelf(g,x,z,{w=3.2,h=3.4,books=true}={}){for(const xx of[x-w/2,x+w/2])box(g,E.oak,[xx,h/2,z],[.13,h,.65]);for(let r=0;r<4;r++){const y=.16+r*(h-.25)/3;box(g,E.oak,[x,y,z],[w,.12,.78]);if(r<3)for(let i=0;i<7;i++){const xx=x-w/2+.28+i*(w-.5)/7;if(books){const height=.47+(i%3)*.13;box(g,[M.teal,M.red,E.linen][i%3],[xx,y+.06+height/2,z],[.23,height,.48]);box(g,M.gold,[xx,y+.19,z+.248],[.18,.025,.012]);}else{mesh(g,new T.CylinderGeometry(.13,.18,.38,10),i%2?M.wood:M.stone,[xx,y+.25,z]);box(g,M.wood,[xx,y+.46,z],[.3,.045,.3]);}}}}
function bench(g,x,z,w=3){box(g,E.oak,[x,.63,z],[w,.15,.75]);for(const dx of[-w*.38,w*.38])for(const dz of[-.23,.23])box(g,E.oak,[x+dx,.29,z+dz],[.12,.58,.12]);}
function desk(g,x,z,w=2.8){box(g,E.oak,[x,1.05,z],[w,.14,1.6]);for(const dx of[-w*.4,w*.4])for(const dz of[-.55,.55])box(g,E.oak,[x+dx,.49,z+dz],[.12,.98,.12]);}
function lantern(g,x,y,z){const a=group(g,'lantern');a.position.set(x,y,z);box(a,E.charcoal,[0,0,0],[.42,.06,.42]);box(a,E.light,[0,.30,0],[.27,.5,.27]);for(const xx of[-.18,.18])for(const zz of[-.18,.18])rod(a,E.charcoal,[xx,0,zz],[xx,.6,zz],.022);mesh(a,new T.ConeGeometry(.34,.27,4),E.charcoal,[0,.72,0]);rod(a,E.charcoal,[0,.86,0],[0,1.1,0],.03);}
function chest(g,x,z){box(g,E.oak,[x,.4,z],[1.8,.8,1]);box(g,M.wood,[x,.85,z],[1.85,.13,1.05]);for(const dx of[-.58,.58])box(g,E.charcoal,[x+dx,.46,z+.51],[.10,.8,.025]);box(g,M.gold,[x,.65,z+.54],[.16,.2,.04]);}
function rolls(g,x,y,z){for(let i=0;i<5;i++){const a=mesh(g,new T.CylinderGeometry(.10,.10,.9+(i%2)*.2,12),M.paper,[x+i*.23,y+.11,z]);a.rotation.z=Math.PI/2;}}
function sack(g,x,y,z,s=1){ball(g,E.linen,[x,y+.38*s,z],[.36*s,.4*s,.3*s]);rod(g,E.oak,[x-.12*s,y+.71*s,z],[x+.12*s,y+.71*s,z],.035*s);}
function palm(g,x,z,h=7){rod(g,E.oak,[x,0,z],[x+.35,h,z],.15);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const leaf=ball(g,i%2?E.leaf:E.darkLeaf,[x+.35+Math.cos(a)*1.05,h-.2,z+Math.sin(a)*1.05],[1.5,.10,.42]);leaf.rotation.y=-a;leaf.rotation.z=Math.sin(a)*.12;}}
function coil(g,x,y,z,r=.5){for(let i=0;i<4;i++)mesh(g,new T.TorusGeometry(r+i*.05,.023,5,24),E.linen,[x,y+i*.012,z]).rotation.x=-Math.PI/2;}
function cart(g,x,y,z){box(g,E.oak,[x,y+.65,z],[2,.12,1.2]);for(const dx of[-.85,.85]){rod(g,E.oak,[x+dx,y+.6,z],[x+dx,y+.85,z+2.5],.045);const wheel=mesh(g,new T.TorusGeometry(.43,.06,6,20),E.charcoal,[x+dx,y+.44,z]);wheel.rotation.y=Math.PI/2;for(let i=0;i<6;i++){const a=i*Math.PI/3;rod(g,E.oak,[x+dx,y+.44,z],[x+dx,y+.44+Math.sin(a)*.4,z+Math.cos(a)*.4],.025);}}crate(g,[x-.3,y+.72,z],.7);}
function roomShell(g,{kind='accounts'}={}){planks(g,{w:27,d:20,z:2});
 // Keep the camera-facing side open: theatrical cutaway, not hidden walls.
 for(const x of[-12.6,12.6]){box(g,E.oak,[x,2,-2],[.25,4,8]);for(let j=0;j<5;j++)box(g,M.wood,[x,1.2,-5+j*1.6],[.28,.035,1.5]);}
 box(g,E.oak,[0,.35,-5.44],[26,.7,.18]);box(g,E.oak,[0,7.35,-5.42],[26,.28,.22]);for(const x of[-12.4,-7.5,-2.5,2.5,7.5,12.4]){box(g,E.oak,[x,3.7,-5.36],[.22,7.3,.25]);}
 for(const x of[-8,8]){shelf(g,x,-4.85,{books:kind!=='spice'&&kind!=='cargo'});lantern(g,x,3.7,-4.9);}
 bench(g,-6,2,2.8);chest(g,6,-3.8);
 // Sunlit floor patches remain low-contrast so the subject/captions dominate.
 for(let i=0;i<3;i++)box(g,E.sand,[-5+i*4,.04,-2.4],[2.25,.006,2.6]);
}
function quay(g,{z=-9,y=.75,width=58}={}){for(let i=0;i<Math.floor(width/1.5);i++){const x=-width/2+i*1.5;box(g,E.mortar,[x,y-.3,z+2.98],[1.4,.4,.16]);}for(const x of[-10,-5,5,10]){mesh(g,new T.CylinderGeometry(.15,.22,.5,12),E.charcoal,[x,y+.25,z+2.5]);coil(g,x+.5,y+.025,z+2.35,.28);}for(let j=0;j<7;j++)box(g,E.oak,[-14+j*4,y+.012,z],[.025,.008,5.7]);}
function skyline(g,z){for(let i=0;i<13;i++){const x=-26+i*4.5,h=5+(i*7%9);box(g,i%2?E.slate:E.blue,[x,h/2,z+(i%3)*2],[3.3,h,3]);for(let r=0;r<5;r++)for(let c=0;c<2;c++)box(g,E.light,[x-.8+c*1.6,.8+r*(h-1)/5,z+1.52+(i%3)*2],[.55,.42,.025]);}}
function waves(g,dark){for(let i=0;i<85;i++){const x=-34+(i*17%70),z=-25+(i*13%51);if(Math.abs(x)<6&&Math.abs(z)<2)continue;const line=mesh(g,new T.TorusGeometry(.8+(i%4)*.3,.018,4,14,Math.PI*.65),dark?E.slate:E.blue,[x,-.025,z]);line.rotation.x=-Math.PI/2;line.rotation.z=i*.7;}}
function tropical(g,{labour=false}={}){for(const x of[-15,13,19])palm(g,x,-9,6+(x%3));for(let i=0;i<4;i++){const x=-18+i*4;box(g,E.sand,[x,1.2,-13],[3,2.4,3]);const roof=mesh(g,new T.ConeGeometry(2.6,1.4,4),E.oak,[x,3.1,-13]);roof.rotation.y=Math.PI/4;}
 for(let i=0;i<45;i++){const x=-22+(i*7%44),z=-22+(i*11%10);rod(g,E.leaf,[x,0,z],[x,1.2+(i%3)*.25,z],.045);ball(g,E.leaf,[x,.9,z],[.35,.12,.18]);}
 for(const x of[-9,9]){for(const z of[-2,2])rod(g,E.oak,[x,0,z],[x,3.4,z],.075);box(g,E.linen,[x,3.4,0],[3.4,.12,5]);for(let j=0;j<4;j++)sack(g,x-.6+(j%2)*1.1,0,-1+Math.floor(j/2)*1.2);}
 if(labour){box(g,E.mortar,[0,.018,1],[11,.025,8]);for(let i=0;i<8;i++)box(g,E.sand,[-4+i*1.2,.037,2.2],[.85,.007,3]);desk(g,-7,-1,2);mesh(g,new T.CylinderGeometry(.5,.35,.35,14,1,true),E.oak,[-7,1.29,-1]);}
}
function exhibit(g,{pool=false}={}){const radius=pool?10:9;mesh(g,new T.CylinderGeometry(radius,radius,.12,64),E.slate,[0,-.055,1]);for(const r of[5.8,8.5])mesh(g,new T.TorusGeometry(r,.025,5,64),M.gold,[0,.015,1]).rotation.x=-Math.PI/2;for(let i=0;i<16;i++){const a=i*Math.PI/8;rod(g,E.blue,[Math.cos(a)*6,.02,1+Math.sin(a)*6],[Math.cos(a)*radius,.02,1+Math.sin(a)*radius],.015);}for(const x of[-12,-8,8,12]){box(g,E.charcoal,[x,3,-6],[.5,6,.5]);box(g,E.slate,[x,6.1,-6],[2,.15,2]);}box(g,E.charcoal,[0,6.4,-6],[30,.45,1]);for(const x of[-10,10])bench(g,x,-3,2);}

export function expandEnvironments(worlds){
 for(const[name,world]of Object.entries(worlds)){
  const scene=world.scene,root=group(scene,'R05 environment · '+name),motion=[],staticRoot=group(root,'static architectural layers');const g=staticRoot;
  world.environment={revision:5,purpose:plans[name][0],design:plans[name][1],zones:['foreground context','subject/action clearance','midground workplace','background depth']};
  const addActor=(x,y,z,color=C.teal)=>{const a=person(root,{hat:false,color});a.root.position.set(x,y,z);motion.push(t=>a.update(t,.5));return a;};
  if(['ledger','archive','subscription','transfer','spice','cargo'].includes(name))roomShell(g,{kind:name});
  if(name==='modern'){
   planks(g,{w:34,d:30,z:2,y:.012});box(g,E.charcoal,[0,5,-8],[34,10,.3]);for(let i=0;i<7;i++){const x=-13+i*4.3;box(g,E.glass,[x,5.6,-7.8],[3.8,8,.06]);for(let r=0;r<4;r++)box(g,E.blue,[x,1.8+r*1.6,-7.75],[3.3,.8+(i%2)*.3,.035]);box(g,E.charcoal,[x-2,5,-7.7],[.16,10,.16]);}skyline(g,-20);
   desk(g,-7,-1,4);box(g,E.charcoal,[-7,1.65,-1.25],[1.6,.9,.07]);rod(g,E.charcoal,[-7,1.1,-1.3],[-7,1.65,-1.3],.06);box(g,E.slate,[-7,1.15,-.6],[1.5,.03,.6]);mesh(g,new T.CylinderGeometry(.16,.14,.35,14),M.cream,[-5.8,1.3,-.7]);
   for(const x of[-10,9]){mesh(g,new T.CylinderGeometry(.5,.35,.85,12),M.stone,[x,.43,-3]);for(let i=0;i<6;i++){const a=i*1.05;rod(g,E.darkLeaf,[x,.8,-3],[x+Math.cos(a)*.6,2.3+i*.12,-3+Math.sin(a)*.4],.025);ball(g,E.leaf,[x+Math.cos(a)*.6,2.3+i*.12,-3+Math.sin(a)*.4],[.4,.16,.22]);}}
   // A physical support gives the oversized interface a deliberate exhibit base.
   box(g,E.charcoal,[0,-.02,0],[6.2,.16,1.5]);
  }
  if(name==='harbor'){
   quay(g);for(let i=0;i<10;i++)house(g,-33+i*7,-23,6+i%4,[0x6b7976,0x9c7e62,0x765746][i%3]);for(const x of[-23,22]){box(g,E.brick,[x,3.5,-11],[7,7,5]);box(g,E.charcoal,[x,.95,-8.46],[2,1.9,.04]);box(g,E.oak,[x,7.15,-11],[7.7,.3,5.6]);rod(g,E.oak,[x,7,-8],[x,9,-7],.15);rod(g,E.charcoal,[x,9,-7],[x,1,-7],.025);}
   for(let i=0;i<9;i++){barrel(g,[-18+i*.8,.75,-8.5],.8);sack(g,14+i%3*.8,.75,-9+Math.floor(i/3)*.8,.8);}cart(g,9,.75,-8.6);for(const x of[-4,3])rod(g,E.linen,[x,.45,-1.4],[x+1,1,-6.5],.025);
   const distant=ship(root,{scale:.26});distant.root.position.set(14,0,-1);motion.push(t=>{distant.update(t);distant.root.position.x=14+Math.sin(t*.06)*.5;});addActor(-9,.75,-8);addActor(12,.75,-7.6,0x8d6349);waves(g,false);
  }
  if(name==='yard'){
   planks(g,{x:0,z:0,w:12,d:5,y:.016});for(const x of[-9,9]){box(g,E.oak,[x,2.5,-7],[.3,5,.3]);box(g,E.oak,[x,5.05,-7],[3,.25,1]);}box(g,E.brick,[0,2.7,-12],[34,5.4,1]);for(let i=0;i<6;i++)box(g,E.charcoal,[-14+i*5.5,2.8,-11.4],[2.4,2.5,.04]);for(let i=0;i<8;i++)rod(g,E.plank,[-11+i*.4,.17,-4],[-11+i*.4,.17,4],.14);
   desk(g,-9,1,3);for(let i=0;i<3;i++){rod(g,E.charcoal,[-10+i*.7,1.17,1],[-9.65+i*.7,1.17,1.5],.04);box(g,E.oak,[-9.8+i*.7,1.22,1.25],[.5,.11,.25]);}coil(g,7,.03,3,.6);rolls(g,7,.15,-4);cart(g,-8,0,6);addActor(-10,0,-1,0x907553);
  }
  if(name==='storm'){
   waves(g,true);for(let i=0;i<15;i++)ball(g,E.charcoal,[-35+i*5,12+(i%3),-28+(i%2)*6],[6,1.4,3]);
   const distant=ship(root,{scale:.16});distant.root.position.set(-16,0,-23);motion.push(t=>distant.update(t,true));
   const spray=group(root,'low water foam');for(let i=0;i<18;i++)box(spray,E.blue,[-10+i*1.3,.02,3+(i%3)*.3],[.8,.018,.04]);motion.push(t=>{spray.position.x=Math.sin(t*.7)*.6;spray.position.z=Math.sin(t*.3)*.2;});
  }
  if(['ledger','subscription','transfer','archive'].includes(name)){
   desk(g,7,0,2.6);ledger(g,[7,1.15,0],.37);bench(g,7,1.5,2);rolls(g,5.7,1.14,-.5);mesh(g,new T.CylinderGeometry(.13,.18,.25,10),E.charcoal,[8,1.25,.4]);
   for(const x of[-4.6,4.6]){mesh(g,new T.CylinderGeometry(.2,.28,.06,12),M.gold,[x,1.54,-1.65]);rod(g,M.gold,[x,1.57,-1.65],[x,1.92,-1.65],.035);mesh(g,new T.CylinderGeometry(.07,.07,.44,10),M.paper,[x,2.13,-1.65]);}
   if(name==='transfer'){shelf(g,-6,-3.8,{w:2.4,h:2.7});addActor(7,0,-1.3,0x69604d);}
   if(name==='subscription'){box(g,E.oak,[4.9,1.3,-3.8],[2.5,2.6,.7]);for(let r=0;r<5;r++){box(g,E.plank,[4.9,.3+r*.48,-3.4],[2.25,.38,.05]);mesh(g,new T.SphereGeometry(.045,8,6),M.gold,[4.9,.3+r*.48,-3.35]);}bench(g,-5,4,3);addActor(-6,0,3.2,0x8b6751);}
   if(name==='ledger'){for(let i=0;i<3;i++){box(g,E.oak,[-4.6,.5+i*.28,-4],[1.4,.22,.9]);box(g,M.paper,[-4.6,.5+i*.28,-3.54],[1.2,.12,.02]);}chest(g,-6,-3.5);addActor(7,0,-1.4,0x6b7771);}
   if(name==='archive'){const files=group(g,'archive pigeonholes');files.position.set(-4.1,0,-4.8);for(let c=0;c<4;c++)box(files,E.oak,[c*.58,1.6,0],[.055,3.2,.7]);for(let r=0;r<6;r++){box(files,E.oak,[.87,.15+r*.57,0],[1.8,.055,.72]);if(r<5)for(let c=0;c<3;c++)box(files,M.paper,[.29+c*.58,.36+r*.57,.03],[.43,.28,.45]);}for(let i=0;i<4;i++){box(g,E.oak,[-5.7,1.1+i*.27,-2.5],[1.5,.23,.85]);box(g,M.paper,[-5.7,1.1+i*.27,-2.05],[1.28,.12,.02]);}rolls(g,6.4,1.14,.2);}
  }
  if(name==='spice'){
   for(let i=0;i<12;i++)sack(g,-7+(i%3)*.8,0,-1+Math.floor(i/3)*.9);for(let i=0;i<7;i++)sack(g,6+i%2*.9,0,Math.floor(i/2)*.85);
   desk(g,-6,2,2.3);for(let i=0;i<3;i++){mesh(g,new T.CylinderGeometry(.22,.25,.16,16),E.oak,[-6.7+i*.65,1.2,2]);ball(g,i%2?M.wood:M.ink,[-6.7+i*.65,1.32,2],[.15,.08,.15]);}addActor(5.5,0,-2,0x6d795b);
  }
  if(name==='cargo'){
   for(const x of[-5,4]){planks(g,{x,z:0,w:2,d:2,y:.08});for(let i=0;i<3;i++)sack(g,x-.5+i*.5,.1,0,.8);}cart(g,5,0,3);coil(g,-5,.03,3.3,.45);box(g,E.oak,[0,7.3,-5.3],[24,.35,.35]);for(let i=0;i<4;i++)rod(g,E.oak,[-11+i*7,7.3,-5],[-11+i*7,7.3,1],.13);addActor(5.7,0,1,0x887454);
  }
  if(name==='crew'){
   planks(g,{w:15,d:6.7,y:.225});box(g,E.oak,[1,.34,-1],[2.4,.18,1.7]);for(let i=0;i<10;i++)box(g,E.charcoal,[-.05+i*.23,.45,-1],[.06,.05,1.6]);for(let i=0;i<7;i++)box(g,E.charcoal,[1,.45,-1.7+i*.23],[2.3,.05,.06]);
   mesh(g,new T.CylinderGeometry(.45,.65,.85,12),E.oak,[5,.65,-1.3]);for(let i=0;i<6;i++){const a=i*Math.PI/3;rod(g,E.oak,[5,.95,-1.3],[5+Math.cos(a)*1.15,.95,-1.3+Math.sin(a)*1.15],.05);}const rigTop=[[-3.1,8,-.6],[-2.9,8,-.6]],rigFoot=[[-5.8,.3,-3.2],[-4.2,.3,-3.2]];for(let j=0;j<2;j++)rod(g,E.linen,rigTop[j],rigFoot[j],.024);for(let i=1;i<9;i++){const v=i/10,ends=rigTop.map((top,j)=>top.map((n,k)=>n+(rigFoot[j][k]-n)*v));rod(g,E.linen,ends[0],ends[1],.02);}coil(g,-5,.26,-1,.3);for(let i=0;i<4;i++)box(g,E.oak,[6.7,.3+i*.18,1.8-i*.32],[1.3,.16,.38]);
  }
  if(name==='cannon'){
   planks(g,{w:18,d:15,z:2});for(const x of[-6,-3,3,6])box(g,E.oak,[x,1.4,-2.65],[.15,2.8,.25]);
   const curve=new T.CatmullRomCurve3([new T.Vector3(-1.8,.7,-2.5),new T.Vector3(-1.4,.3,1.1),new T.Vector3(0,.28,1.6),new T.Vector3(1.4,.3,1.1),new T.Vector3(1.8,.7,-2.5)]);mesh(g,new T.TubeGeometry(curve,36,.045,6,false),E.linen);
   for(const x of[-2.1,2.1]){box(g,E.oak,[x,.18,-1.7],[.22,.3,.5]);rod(g,E.linen,[x,.22,-1.7],[x*.5,.48,-.5],.025);}coil(g,3,.04,1.8,.45);rod(g,E.oak,[-4,.1,-.4],[-4,.1,3.8],.055);ball(g,E.linen,[-4,.1,3.8],[.12,.12,.22]);
   chest(g,5,-1);barrel(g,[-5,0,-1.6],.8);
  }
  if(name==='voyage'){
   planks(g,{w:20,d:20,z:2});box(g,E.oak,[0,3.5,-5.5],[22,7,.35]);for(const x of[-8,-4,4,8])box(g,E.plank,[x,3.5,-5.26],[.15,7,.14]);
   mesh(g,new T.TorusGeometry(1.3,.13,8,40),M.gold,[0,4.2,-5.2]);mesh(g,new T.CircleGeometry(1.2,40),E.blue,[0,4.2,-5.23]);rod(g,E.oak,[-1.2,4.2,-5.08],[1.2,4.2,-5.08],.035);rod(g,E.oak,[0,3,-5.08],[0,5.4,-5.08],.035);shelf(g,-6,-4.6,{w:3,h:3});chest(g,6,-4);
   rolls(g,-4,1.52,.1);mesh(g,new T.CylinderGeometry(.38,.38,.1,24),M.gold,[4,1.56,-1]);rod(g,E.charcoal,[3.7,1.63,-1],[4.3,1.63,-1],.025);lantern(g,5,3,-5);
  }
  if(name==='routes'){
   planks(g,{w:44,d:35,y:-.35});box(g,E.oak,[0,0,0],[25,.3,16]);for(const x of[-12.2,12.2])box(g,E.oak,[x,.5,0],[.25,.18,15.6]);for(const z of[-7.6,7.6])box(g,E.oak,[0,.5,z],[24.6,.18,.25]);
   for(let x=-11;x<=11;x++)for(const z of[-7.35,7.35])box(g,E.charcoal,[x,.435,z],[.025,.014,.18]);for(let z=-6;z<=6;z++)for(const x of[-11.8,11.8])box(g,E.charcoal,[x,.435,z],[.17,.014,.025]);
   const compass=group(g,'compass outside chart');compass.position.set(-9,.6,5.5);mesh(compass,new T.TorusGeometry(.8,.045,6,32),M.gold).rotation.x=-Math.PI/2;rod(compass,M.red,[-.55,.02,0],[.55,.02,0],.04);rod(compass,E.charcoal,[0,.02,-.55],[0,.02,.55],.025);rolls(g,7,.65,6);rod(g,M.gold,[8,.6,-6],[9,.6,-5],.04);rod(g,M.gold,[8,.6,-6],[8.1,.6,-4.7],.04);
  }
  if(['pool','ownership','stake'].includes(name)){
   exhibit(g,{pool:name==='pool'});
   if(name==='stake'){for(const x of[-2,2]){box(g,E.oak,[x,.55,-1],[.2,1.1,2.4]);rod(g,E.oak,[x,1.1,-2.2],[x,1.55,-1],.08);rod(g,E.oak,[x,1.1,.2],[x,1.55,-1],.08);}desk(g,-7,1,2.6);rolls(g,-7,1.15,1);}
   if(name==='ownership'){for(const x of[-3,3])box(g,E.charcoal,[x,.8,0],[.15,1.6,.7]);box(g,E.charcoal,[0,1.6,0],[6.2,.12,.75]);}
  }
  if(name==='market'){
   cobbles(g,{w:34,d:24,z:3});for(let i=0;i<9;i++){const x=-16+i*4;box(g,E.oak,[x,5,-5],[3.4,.18,2]);lantern(g,x,2.6,-4.75);}for(const x of[-12,12]){bench(g,x,3,3.2);desk(g,x,-1,2.2);ledger(g,[x,1.15,-1],.3);addActor(x,0,-2,0x6e6456);}for(let i=0;i<4;i++)house(g,-24+i*16,-22,8+i%2,0x7a7161);
   box(g,E.charcoal,[-20,-.02,3],[3,.05,30]);for(let i=0;i<8;i++)box(g,E.mortar,[-18.5,.16,-8+i*3],[.5,.32,2.8]);
  }
  if(name==='fort'||name==='labour'){tropical(g,{labour:name==='labour'});for(let i=0;i<10;i++)box(g,E.mortar,[-5+i, .02,-2],[.8,.025,1.8]);if(name==='fort'){for(const x of[-9,9]){box(g,E.sand,[x,1.5,-8],[3,3,6]);box(g,E.oak,[x,3.1,-8],[3.4,.15,6.4]);}for(let j=0;j<8;j++)box(g,E.oak,[-.9+j*.26,1.3,-4.22],[.14,2.6,.05]);}}
  if(name==='returns'){
   quay(g,{z:1,y:.5,width:22});for(let i=0;i<17;i++)box(g,E.mortar,[-10+i*1.25,.51,3.5],[1.17,.025,.65]);cart(g,-7,.5,2);coil(g,6,.53,2.8,.45);rod(g,E.linen,[2,.4,-4.5],[4,.9,-1.2],.025);
   // The receiving warehouse is on the far quay, not in front of the ship.
   box(g,E.mortar,[0,.2,-13],[45,.4,5]);for(let i=0;i<8;i++)house(g,-19+i*5.5,-17,5+i%3,[0x8c6b50,0x756d60,0x6c807c][i%3]);for(let i=0;i<5;i++)barrel(g,[-8+i*.85,.4,-12],.85);addActor(8,.5,1,0x8b6b53);waves(g,false);
  }
  batch(staticRoot);
  world.environment.staticDrawCalls=staticRoot.children.filter(o=>o.isMesh).length;
  world.environment.animatedLayers=motion.length;
  const original=world.update;world.update=(t,u,context)=>{original(t,u,context);for(const update of motion)update(t,u,context);};
  // Deliberately restrained shadows ground the toy-like figures and props.
  scene.traverse(o=>{if(o.isMesh&&!o.material?.transparent){o.castShadow=true;o.receiveShadow=true;}});
  const sun=scene.children.find(o=>o.isDirectionalLight);if(sun){sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-22,right:22,top:23,bottom:-18,near:.5,far:100});sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;sun.shadow.camera.updateProjectionMatrix();}
 }
 return worlds;
}
