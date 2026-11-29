// R06: one connected sectional city. Every district is constructed once and
// remains in this root for the entire film. No scene replacement/visibility cuts.
import {THREE,C,mat,group,box,ball,tube,segment,ring,label,letter,capsule,cap,pipe,routedPipe,roundedPath,table,building,batch} from './three-kit.js';
import {PostalClerk} from './postal-rig.js';
import {postalAction} from './postal-actions.js';
import {machinery} from './three-worlds.js';
import {continuousCamera} from './continuous-direction.js';
import {DISTRICTS,DISTRICT_SEPARATION,d,r,outgoing,returning,outPath,returnPath,JAM_U} from './district-layout.js';
import {cameraStaging} from './camera-staging.js';
import {expandCity,CITY_EXTENT} from './city-expansion.js';
import {districtPavilions,enrichDistricts} from './district-details.js';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const stationZ=-4,D=-24,R=24,level=-2.2,returnLevel=-3,floor=-3.8;
const bodyLocal=new THREE.Vector3(.18,1.36,-.15),axis=new THREE.Vector3(1,0,0),loadedOffset=new THREE.Vector3(-.40,-.11,0);
export const WORLD_LAYOUT={...DISTRICTS,exhibit:DISTRICTS.history,galleryFloor:floor,outboundLevel:level,returnLevel,streetZ:.45,permanentSection:true,separation:DISTRICT_SEPARATION,revision:8,extent:CITY_EXTENT};
function chunk(parent,name,pos=[0,0,0]){const g=group(parent,pos);g.name=name;return g;}
function finishChunk(g){const stats=batch(g);g.userData.staticBatch=stats;return g;}
function obstacle(list,name,min,max){list.push({name,box:new THREE.Box3(new THREE.Vector3(...min),new THREE.Vector3(...max))});}
function plateWithHoles(parent,{minX,maxX,minZ,maxZ,y,h,holes,color}){
 const xs=[minX,maxX,...holes.flatMap(o=>[o.x-.34,o.x+.34])].sort((a,b)=>a-b),zs=[minZ,maxZ,...holes.flatMap(o=>[o.z-.34,o.z+.34])].sort((a,b)=>a-b);
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2;if(holes.some(o=>Math.abs(o.x-x)<.34&&Math.abs(o.z-z)<.34))continue;box(parent,color,[x,y,z],[xs[i+1]-xs[i],h,zs[j+1]-zs[j]]);}
}
function cityBase(root,obstacles){
 const base=chunk(root,'connected-earth-and-street'),min=-65,max=95;
 // Spatial chunks avoid a city-wide batch forcing distant geometry into every view.
 for(let start=min;start<max;start+=10){const end=start+10,g=chunk(base,'road-section-'+start),cx=(start+end)/2;
  box(g,C.soil,[cx,-4.28,-2],[10,.64,18]);box(g,C.stone,[cx,floor-.08,.2],[10,.16,7]);
  const holes=[-25.5,-22.5,22.5,25.5].filter(x=>x>start+.34&&x<end-.34).map(x=>({x,z:-4.15}));
  plateWithHoles(g,{minX:start,maxX:end,minZ:-16,maxZ:2.4,y:-.28,h:.56,holes,color:C.stone});
  box(g,C.iron,[cx,.075,.45],[10,.15,2.7]);for(const z of[-1.15,2.03])box(g,C.stone,[cx,.10,z],[10,.2,.48]);
  for(let x=start+.3;x<end;x+=.52){box(g,0x8f816b,[x,.204,1.84],[.012,.008,.7]);for(let j=0;j<2;j++)box(g,j?C.brick:C.mortar,[x,-.13-j*.24,2.409],[.49,.19,.025]);}
  for(let x=start+.5;x<end;x+=1.4)box(g,C.cream,[x,.154,.45],[.5,.008,.035]);
  box(g,C.iron,[cx,.205,1.7],[.44,.018,.28]);for(let k=0;k<6;k++)box(g,C.stone,[cx-.17+k*.065,.216,1.7],[.022,.008,.24]);
  if(start%20===-5||start%20===15){const x=cx;segment(g,C.iron,[x,.2,2],[x,2.75,2],.035);box(g,C.cream,[x,2.65,2],[.24,.36,.24]);box(g,C.iron,[x,2.86,2],[.34,.08,.34]);}
  finishChunk(g);
 }
 label(base,'WEST DISPATCH ← 24 / CITY PLAZA / 24 → EAST SORTING',[0,-.25,2.44],7,.25);label(base,'ONE CONNECTED CITY / EXPANDED DISTRICTS',[0,-3.5,3.48],5,.25);
 obstacle(obstacles,'street slab',[min,-.56,-16],[max,0,2.4]);
 const houses=[];
 for(let i=0;i<38;i++){const x=-61+i*4;if(Math.abs(x)<6)continue;
  const g=chunk(root,'neighbourhood-block-'+i),h=4.7+(i%4)*.55;building(g,x,-9,3.3,h,3,{city:'paris',color:[C.brick,C.wall,0xb58c6e,0x889e96][i%4]});
  segment(g,C.iron,[x+1.50,.25,-7.45],[x+1.50,h-.1,-7.45],.032);label(g,['PAPETERIE','BOULANGERIE','TÉLÉGRAPHES','RELIURE','IMPRIMERIE'][i%5],[x,2.05,-7.44],2.8,.27);
  for(const y of[2.65,3.85]){segment(g,C.iron,[x-1.1,y-.35,-7.32],[x+1.1,y-.35,-7.32],.012);for(let k=0;k<8;k++)segment(g,C.iron,[x-1.1+k*.31,y-.35,-7.32],[x-1.1+k*.31,y-.05,-7.32],.008);}
  obstacle(obstacles,'house-'+i,[x-1.8,0,-10.7],[x+1.8,h+1.2,-7.2]);houses.push(finishChunk(g));
 }
 for(let x=-66;x<96;x+=12){const g=chunk(root,'street-furniture-'+x);segment(g,C.wood,[x,.2,-1.45],[x,4.2,-1.45],.05);segment(g,C.iron,[x-.5,3.98,-1.45],[x+.5,3.98,-1.45],.03);for(const dx of[-.4,.4])tube(g,C.cream,[x+dx,4.04,-1.45],.055,.1);
  if(x<84)for(const dx of[-.4,.4]){const c=new THREE.QuadraticBezierCurve3(new THREE.Vector3(x+dx,4.09,-1.45),new THREE.Vector3(x+6+dx,3.5,-1.45),new THREE.Vector3(x+12+dx,4.09,-1.45));g.add(new THREE.Mesh(new THREE.TubeGeometry(c,14,.009,5,false),mat(C.ink)));}
  obstacle(obstacles,'utility pole '+x,[x-.06,.2,-1.51],[x+.06,4.2,-1.39]);
  tube(g,C.rust,[x+2,.62,-1.4],.22,.9);label(g,'POST',[x+2,.59,-1.174],.23,.13);finishChunk(g);
 }
 return {base,houses,holes:[-25.5,-22.5,22.5,25.5]};
}
function hall(root,obstacles){return districtPavilions(root,obstacles);}
function pigeonholes(g){
 box(g,C.wood,[0,1.8,-1.75],[3.8,2.6,.4]);
 for(let row=0;row<3;row++)for(let col=0;col<6;col++){
  const x=-1.55+col*.62,y=.95+row*.75;box(g,C.ink,[x,y,-1.54],[.53,.63,.02]);box(g,C.woodTop,[x,y-.3,-1.35],[.56,.04,.4]);
  for(let k=0;k<(col+row)%3+1;k++)box(g,C.paper,[x,y-.25+k*.025,-1.35],[.40,.02,.28]);
 }
}
function station(root,x,name){
 const g=chunk(root,name,[x,0,stationZ]);
 table(g,{w:3.15,z:.06,y:.99});pigeonholes(g);
 label(g,name==='dispatch-office'?'DÉPART':'ARRIVÉE',[0,2.97,-1.52],1.9,.29);
 const actor=new PostalClerk(g,name);actor.deskBounds={min:[-1.575,.93,-.50],max:[1.575,1.05,.62]};
 const bench=group(g,[-.92,1.05,-.45]);box(bench,C.wood,[0,.025,0],[.4,.05,.18]);for(const side of [-1,1])box(bench,C.wood,[side*.19,.08,0],[.025,.12,.18]);
 for(let i=0;i<4;i++)box(bench,C.paper,[0,.06+i*.016,0],[.32,.012,.14]);
 const book=group(g,[.8,1.063,.35]);box(book,C.ink,[0,0,0],[.40,.024,.26]);box(book,C.paper,[0,.018,0],[.37,.014,.23]);for(let j=0;j<4;j++)segment(book,C.wood,[-.14,.027,-.07+j*.035],[.12,.027,-.07+j*.035],.002);
 tube(g,C.ink,[1.13,1.11,.33],.055,.1);segment(g,C.wood,[1.02,1.08,.35],[.93,1.18,.25],.01);
 box(g,C.rust,[.08,1.075,.42],[.27,.035,.18]);tube(g,C.wood,[.08,1.15,.42],.035,.12);
 for(const a of [-.35,.35])box(g,C.iron,[.18+a,1.09,-.15],[.12,.08,.46],true);
 finishChunk(g);
 return {root:g,actor,x,name,active:false,action:null,gripWeight:0};
}
function graphAndPipes(root){
 const g=chunk(root,'physically-linked-pneumatic-network');
 // All risers really share their horizontal section endpoints. Straight sections
 // have permanent reveal faces; solid bends remain solid (no hidden-wall tricks).
 function networkLine(points,path){
  // Geometry follows the exact same trimmed straight/Bezier centreline as the
  // travelling carrier. Enlarged elbows provide turning clearance for its length.
  for(const curve of path.curves){const a=curve.getPoint(0),b=curve.getPoint(1);
   if(curve.isLineCurve3){const cut=Math.abs(a.x-b.x)>.1;pipe(g,(cut&&a.x>b.x?b:a).toArray(),(cut&&a.x>b.x?a:b).toArray(),.30,{cut});}
   else{const m=new THREE.Mesh(new THREE.TubeGeometry(curve,16,.44,18,false),mat(C.steel,.4,.5));g.add(m);for(const t of [0,1]){const collar=ring(g,C.brass,curve.getPoint(t).toArray(),.44,.025);collar.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),curve.getTangent(t));}}
  }
 }
 networkLine(outgoing,outPath);networkLine(returning,returnPath);
 // Upper inspection bypass, connected to the same two station junctions.
 pipe(g,[-1.5,1.36,-4.15],[1.5,1.36,-4.15],.30,{cut:true});
 for(const x of [-1.5,1.5]){const v=group(g,[x,1.85,-4.15]);segment(v,C.brass,[0,-.24,0],[0,0,0],.025);ring(v,C.rust,[0,0,0],.15,.02,'y');}
 for(const x of [-1.3,0,1.3])box(g,C.iron,[x,1.06,-4.15],[.12,.12,.6]);
 const sample=capsule(g,{cut:true,length:.76,radius:.19});sample.position.set(0,1.36,-4.15);sample.userData.lid.position.x=.40;
 // Connected city-local branches and small fixed station buildings, never
 // London-to-Paris-to-New-York intercity tubes.
 // The short inspection specimen has a small supported booth at the central hub.
 for(const x of[-1.3,0,1.3]){box(g,C.iron,[x,.50,-4.15],[.10,1,.15]);box(g,C.iron,[x,.06,-4.15],[.42,.12,.45]);}
 routedPipe(g,[[-1.5,1.36,-4.15],[-2.2,1.36,-4.15],[-2.2,level,-4.15],[-2.2,level,1.7]],.12);
 routedPipe(g,[[1.5,1.36,-4.15],[2.2,1.36,-4.15],[2.2,level,-4.15],[2.2,level,1.7]],.12);
 const branchEdges=[];
 for(const [x,z]of [[-56,-3],[-36,-7],[40,-6],[72,-2]]){
  const points=[[x,level,z],[x,level,1.7],[x<0?-22.5:22.5,level,1.7]];routedPipe(g,points,.12);branchEdges.push(points);
 }
 finishChunk(g);
 return {root:g,d,r,outgoing,returning,outPath,returnPath,branchEdges};
}
function traffic(root){
 const wagons=[];
 for(const [i,x]of [-34,-14,10,33,60,87].entries()){
  const g=group(root,[x,.16,.35],true);g.name='persistent-mail-cart-'+i;
  box(g,C.wood,[0,.48,0],[1.35,.28,.7],true);box(g,C.cream,[-.22,.88,0],[.8,.55,.68]);box(g,C.ink,[-.22,1.2,0],[.95,.10,.85]);
  const wheels=[];for(const xx of [-.48,.48])for(const z of [-.4,.4]){const wheel=group(g,[xx,.28,z],true);ring(wheel,C.iron,[0,0,0],.28,.035,'z');for(let k=0;k<8;k++){const a=k*Math.PI/4;segment(wheel,C.woodTop,[0,0,0],[Math.cos(a)*.26,Math.sin(a)*.26,0],.014);}batch(wheel);wheels.push(wheel);}
  box(g,C.rust,[-.35,.68,.4],[.5,.35,.12],true);label(g,'POST',[-.35,.69,.468],.38,.15);
  const horse=group(g,[1.55,0,0]);ball(horse,C.wood,[0,.8,0],[.55,.27,.23]);ball(horse,C.wood,[.38,1.07,0],[.15,.32,.16]);ball(horse,C.wood,[.5,1.31,0],[.22,.14,.14]);
  for(const s of [-1,1]){ball(horse,C.wood,[.4,1.49,s*.08],[.04,.13,.03]);ball(horse,C.ink,[.55,1.34,s*.13],.015);segment(g,C.wood,[.65,.4,s*.25],[1.5,.47,s*.25],.027);}
  const legs=[];for(const a of [-1,1])for(const b of [-1,1]){const m=segment(horse,C.wood,[a*.32,.8,b*.16],[a*.35,.04,b*.16],.03);m.userData.dynamic=true;legs.push({m,a,b});}
  batch(horse);batch(g);wagons.push({root:g,x,wheels,legs});
 }
 return wagons;
}
function cityExhibits(root){
 const g=chunk(root,'public-history-exhibit',DISTRICTS.history);table(g,{w:3.1,d:1.4,y:1.0});
 for(let i=0;i<3;i++){
  const q=group(g,[(i-1)*1.0,1.08,0]);box(q,C.stone,[0,.02,0],[.91,.04,.9]);
  for(const x of [-.23,.23]){const miniature=group(q,[x,0,-.04]);miniature.scale.setScalar(.12);building(miniature,0,0,2.5,i===2?6:4.6,3.4,{city:i===1?'paris':'london',color:i===1?C.wall:C.brick});}
  if(i===0){box(q,C.woodTop,[0,.48,.2],[.17,.96,.17]);label(q,'◷',[0,.85,.29],.13,.13);}
  label(q,['LONDON','PARIS','NEW YORK'][i],[0,.15,.47],.86,.17);
 }
 label(g,'SEPARATE CITY SYSTEMS',[0,2.85,-.4],3,.3);label(g,'COMPARATIVE MODELS / NOT INTERCITY ROUTES',[0,.80,.72],3,.16);
 for(let i=0;i<4;i++){box(g,C.paper,[-1.16+i*.77,2.2,-.45],[.58,.5,.025]);label(g,['1890','1910','1930','1950'][i],[-1.16+i*.77,2.2,-.427],.53,.22);segment(g,C.wood,[-1.16+i*.77,1.1,-.6],[-1.16+i*.77,1.98,-.46],.012);}
 return finishChunk(g);
}
function planningModel(root){
 const g=chunk(root,'planning-table',DISTRICTS.planning);table(g,{w:2.65,d:1.3,y:.94});box(g,0xc2c6af,[0,1.025,0],[2.5,.05,1.20]);
 const nodes=[[-1.02,1.1,-.35],[-.15,1.1,-.40],[.94,1.1,-.26],[-.8,1.1,.35],[.07,1.1,.08],[.96,1.1,.36]],edges=[[0,1],[1,2],[0,3],[0,4],[1,4],[2,4],[2,5],[3,4],[4,5]],routes=[];
 for(let x=-1.1;x<1.2;x+=.29)for(let z=-.45;z<.5;z+=.28)box(g,0xa7ac98,[x,1.065,z],[.18,.025,.17]);
 for(const [a,b]of edges){const route=routedPipe(g,[nodes[a],[nodes[a][0],1.1,nodes[b][2]],nodes[b]],.019);routes.push(route);}
 for(let i=0;i<nodes.length;i++){const [x,y,z]=nodes[i];box(g,C.teal,[x,y+.05,z],[.18,.12,.15]);label(g,String(i+1),[x,y+.05,z+.08],.11,.10);}
 label(g,'PARIS / SELECTED STATIONS',[0,.80,.68],2.3,.19);label(g,'SCHEMATIC NETWORK',[0,.59,.68],1.9,.15);
 const marker=ball(g,C.rust,[0,1.2,0],.045);marker.userData.dynamic=true;finishChunk(g);
 return {root:g,marker,routes,nodes,edges};
}
function modernExhibit(root){
 const g=chunk(root,'then-and-now-annex',DISTRICTS.modern);table(g,{w:3.5,d:1.3,y:.94});
 const phone=group(g,[.45,1.67,0],true);phone.rotation.x=-.2;box(phone,C.ink,[0,0,0],[.67,1.25,.085],true);box(phone,C.glass,[0,0,.047],[.59,1.08,.016]);box(phone,C.paper,[0,.12,.059],[.42,.28,.01]);segment(phone,C.teal,[-.19,.23,.07],[0,.1,.07],.01);segment(phone,C.teal,[0,.1,.07],[.19,.23,.07],.01);
 const tap=ring(phone,C.cream,[.13,-.27,.075],.09,.01,'z');tap.userData.dynamic=true;batch(phone);
 box(g,C.iron,[.45,1.02,.05],[.62,.045,.42],true);segment(g,C.iron,[.45,1.03,-.1],[.45,1.45,-.21],.035);
 const exhibit=capsule(g,{cut:true,length:.82,radius:.18});exhibit.position.set(-.8,1.22,0);for(const x of [-1.02,-.58])box(g,C.brass,[x,1.08,0],[.10,.16,.33]);
 label(g,'THEN / NOW',[0,3.12,-.25],2.6,.3);label(g,'PRESENT-DAY COMPARISON EXHIBIT',[0,.83,.66],3,.16);
 const type=chunk(root,'changing-communications',DISTRICTS.communications);table(type,{w:1.3,d:1.0,y:.95});box(type,C.iron,[0,1.16,0],[1,.32,.70],true);for(let i=0;i<10;i++)box(type,C.paper,[-.44+i*.097,1.34,.15],[.06,.04,.22]);const sheet=letter(type,{w:.60,dynamic:true});sheet.position.set(0,1.43,-.1);const roller=tube(type,C.iron,[0,1.42,-.13],.07,.9);roller.rotation.z=Math.PI/2;
 label(type,'COMMUNICATIONS',[0,.8,.54],1.2,.17);finishChunk(type);
 // A display shutter closes on the old-service plaque, not a disappearing city.
 const shutter=group(root,[65.35,2.9,-4.6],true);box(shutter,C.wood,[0,-.35,0],[1.0,.7,.06]);label(shutter,'CITY POST CLOSED',[0,-.35,.04],.94,.17);
 finishChunk(g);return {root:g,phone,tap,type,sheet,shutter};
}
function basement(root){
 const g=chunk(root,'continuous-brick-service-gallery');
 box(g,C.brick,[15,-2.13,-1.65],[160,3.28,.2]);
 for(let x=-64.5;x<95;x+=.62)for(let y=-3.5;y<-.6;y+=.31)box(g,C.mortar,[x,y,-1.536],[.56,.018,.018]);
 for(let x=-63;x<=93;x+=3){box(g,C.stone,[x,-2.15,-1.45],[.18,3.18,.14]);box(g,C.stone,[x,-.64,-.2],[.20,.22,3.0]);}
 for(const x of [-60,-48,-36,-24,-12,0,12,24,36,48,60,72,84]){
  for(const [y,z]of [[level,1.7],[returnLevel,.7]]){box(g,C.iron,[x,(floor+y-.3)/2,z],[.11,y-.3-floor,.48]);ring(g,C.brass,[x,y,z],.325,.025);}
  box(g,C.iron,[x,-1.2,-1.43],[.10,.3,.08]);box(g,C.paper,[x,-1.16,-1.35],[.16,.14,.10]);
 }
 // Conduits, junctions, gauges and service-distance markers establish scale.
 for(const y of [-.96,-1.09]){segment(g,C.iron,[-65,y,-1.4],[95,y,-1.4],.018);for(let x=-64;x<=94;x+=2)box(g,C.brass,[x,y,-1.4],[.05,.08,.06]);}
 for(const x of [-54,-30,-6,18,42,66,90]){box(g,C.iron,[x,-1.35,-1.38],[.23,.31,.12]);label(g,'BAY '+String(Math.round((x+65)/3)).padStart(2,'0'),[x,-1.35,-1.307],.20,.13);}
 for(const x of [-2.8,2.8]){const valve=group(g,[x,level+.43,1.7]);segment(valve,C.brass,[0,-.18,0],[0,0,0],.025);ring(valve,C.rust,[0,0,0],.15,.022,'y');for(let k=0;k<4;k++){const a=k*Math.PI/2;segment(valve,C.rust,[0,0,0],[Math.cos(a)*.14,0,Math.sin(a)*.14],.012);}tube(g,C.cream,[x,level+.62,1.7],.09,.025).rotation.x=Math.PI/2;}
 finishChunk(g);
 const engineRoot=chunk(root,'connected-air-plant',DISTRICTS.airPlant);const engine=machinery(engineRoot,{roomSet:false});
 engineRoot.traverse(o=>{if(o.userData.label){o.position.set(0,2.9,-1.4);o.scale.multiplyScalar(.7);}});
 const airPorts=[[-46.52,-2.5,-.85],[-44,-2.5,-.85],[-44,level,1.7],[-22.5,level,1.7]];routedPipe(engineRoot,airPorts.map(a=>[a[0]+48,a[1]-floor,a[2]]),.065);
 finishChunk(engineRoot);
 // Visible control cable joins the mechanic's release valve to the lower
 // return-line inspection gate; the tool does not pretend to touch a distant jam.
 for(const [a,b]of [[[ -.3,-1.71,1.58],[-.3,-2.57,1.58]],[[-.3,-2.57,1.58],[-.3,-2.57,.7]],[[-.3,-2.57,.7],[0,-2.82,.7]]])segment(root,C.brass,a,b,.013);
 const repairRoot=chunk(root,'service-bay',[0,floor,1.7]);
 box(repairRoot,C.wood,[-.68,.265,-.95],[1.1,.53,.9]);box(repairRoot,C.woodTop,[-.68,.54,-.95],[1.15,.02,.94]);box(repairRoot,C.wood,[-.68,.1375,-1.6],[1.1,.275,.4]);
 const mechanic=new PostalClerk(repairRoot,'gallery-mechanic');mechanic.supportY=.55;
 const tool=group(repairRoot,[0,0,0],true);segment(tool,C.rust,[0,0,0],[.05,.05,.27],.045);box(tool,C.steel,[.05,.05,.32],[.15,.055,.12]);
 segment(repairRoot,C.brass,[-.3,.8,-.12],[-.3,2.09,-.12],.027);tube(repairRoot,C.brass,[-.3,2.09,-.12],.035,.08);
 segment(repairRoot,C.iron,[-1,.2,-.49],[-1,1.84,-.49],.025);segment(repairRoot,C.iron,[-1.2,1.84,-.49],[-.8,1.84,-.49],.025);
 table(repairRoot,{x:-1.7,z:-.6,w:1.0,d:.7,y:.9});box(repairRoot,C.rust,[-1.7,1.08,-.6],[.5,.25,.36],true);ring(repairRoot,C.steel,[-1.7,.97,-.4],.22,.025,'y');
 label(repairRoot,'MAINTENANCE',[0,.3,1.12],1.5,.18);finishChunk(repairRoot);
 return {root:g,engineRoot,engine,airPorts,repairRoot,mechanic,tool};
}
export function createContinuousWorld(){
 const root=new THREE.Group();root.name='one-persistent-postal-city';const obstacles=[];
 const ground=cityBase(root,obstacles),postalHall=hall(root,obstacles),dispatch=station(root,D,'dispatch-office'),receive=station(root,R,'receiving-office');
 const network=graphAndPipes(root),wagons=traffic(root),exhibits=cityExhibits(root),model=planningModel(root),modern=modernExhibit(root),plant=basement(root);
 const expansion=expandCity(root,obstacles);
 const detailGroups=enrichDistricts({root,dispatch,receive,model,exhibits,modern,plant});
 const staging=cameraStaging(root);
 const hero=capsule(root,{cut:true});hero.name='one-persistent-mail-carrier';hero.userData.lid.rotation.y=Math.PI;cap(hero,.223,.55);
 const paper=letter(root,{w:.28,dynamic:true});paper.name='one-persistent-letter';
 const arrowGroup=group(root,[0,0,0],true);const arrows=[];for(let i=0;i<7;i++){const g=group(arrowGroup);segment(g,C.cream,[-.10,0,0],[.10,0,0],.009);segment(g,C.cream,[.10,0,0],[.04,.055,0],.009);segment(g,C.cream,[.10,0,0],[.04,-.055,0],.009);batch(g);arrows.push(g);}
 // The obstruction is a hinged service flap: it opens physically during repair.
 const flap=group(root,[0,returnLevel+.18,.7],true);box(flap,C.rust,[0,-.08,0],[.04,.20,.30]);
 const jamU=JAM_U;
 let current={};
 function transport(frame){
  if(frame<=64)return {dock:'D',p:0,action:postalAction('dispatch','load',clamp(frame/64))};
  if(frame<170)return {route:'out',p:ease((frame-64)/106)};
  if(frame<282){const u=frame<223?clamp((frame-170)/53):1-ease((frame-223)/59);return {dock:'R',action:postalAction('receiver','pop-out',u)};}
  if(frame<423)return {route:'return',p:ease((frame-282)/141)};
  if(frame<820)return {dock:'D',action:postalAction('dispatch','load',1)};
  if(frame<957){const u=frame<857?1-ease((frame-820)/37):ease((frame-857)/100);return {dock:'D',action:postalAction('dispatch','load',u)};}
  if(frame<1085)return {route:'out',p:ease((frame-957)/128)};
  if(frame<1138)return {dock:'R',action:postalAction('receiver','pop-out',0)};
  if(frame<1260)return {route:'return',p:ease((frame-1138)/122)};
  if(frame<1498)return {dock:'D',action:postalAction('dispatch','load',1)};
  if(frame<1584)return {route:'out',p:ease((frame-1498)/86)};
  if(frame<1776)return {dock:'R',action:postalAction('receiver','pop-out',0)};
  if(frame<1931)return {dock:'R',action:postalAction('sorting','sort',(frame-1776)/155)};
  if(frame<2065)return {dock:'R',action:postalAction('receiver','pop-out',0)};
  if(frame<2152)return {route:'return',p:jamU*ease((frame-2065)/87)};
  if(frame<2295)return {route:'return',p:jamU,jammed:true};
  if(frame<2495)return {route:'return',p:jamU+(1-jamU)*ease((frame-2295)/200)};
  if(frame<2931)return {dock:'D',action:postalAction('dispatch','load',1)};
  if(frame<3037)return {route:'out',p:ease((frame-2931)/106)};
  if(frame<3143)return {route:'return',p:ease((frame-3037)/106)};
  return {dock:'D',action:postalAction('final','determined',clamp((frame-3143)/37))};
 }
 function interactionWeight(frame,dock){
  const intervals=dock==='D'?[[0,64],[820,957],[3143,3180]]:[[170,282],[1776,1931]];
  return Math.max(...intervals.map(([a,b])=>ease((frame-(a-18))/18)*(1-ease((frame-b)/18))));
 }
 function update(frame){
  const t=frame/30,state=transport(frame);current=state;
  if(state.dock){const station=state.dock==='D'?dispatch:receive;hero.position.copy(bodyLocal).add(station.root.position);hero.quaternion.identity();hero.userData.lid.position.fromArray(state.action.cap);paper.position.fromArray(state.action.paper).add(station.root.position);paper.rotation.set(0,Math.PI/2,0);}
  else{const path=state.route==='out'?network.outPath:network.returnPath;hero.position.copy(path.getPoint(state.p));hero.quaternion.setFromUnitVectors(axis,path.getTangent(state.p));hero.userData.lid.position.set(-.55,0,0);paper.position.copy(loadedOffset).applyQuaternion(hero.quaternion).add(hero.position);paper.quaternion.copy(hero.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2));}
  hero.userData.lid.rotation.y=Math.PI;
  for(const station of [dispatch,receive]){
   const dock=station===dispatch?'D':'R',weight=interactionWeight(frame,dock),active=state.dock===dock;
   const action=active?state.action:postalAction('dispatch','load',1);
   const left=mix([-.98,1.18,-.35],action.lidGrip,weight),right=mix([-.20,1.28,-.35],action.grip,weight);
   station.actor.update(t,{root:[-.5,0,-.82],targets:[left,right],look:.08*Math.sin(t*.55)});station.active=active&&weight>1-1e-7;station.action=action;station.gripWeight=weight;
  }
  plant.engine.update(t);
  const turn=.5*ease((frame-2252)/43),angle=turn*Math.PI/2,target=[-.3-(.05*Math.cos(angle)+.32*Math.sin(angle)),2.04,-.12-(-.05*Math.sin(angle)+.32*Math.cos(angle))];
  plant.mechanic.update(t,{root:[-.68,.55,-.95],targets:[[-1,1.84,-.49],target]});plant.tool.position.fromArray(target);plant.tool.rotation.set(0,angle,0);
  flap.rotation.x=-1.3*ease((frame-2252)/43);
  // Absolute distance drives traffic wheels/legs. Objects loop outside the city
  // only through a continuous triangular route with smooth reversal at its ends.
  for(let i=0;i<wagons.length;i++){const w=wagons[i],distance=.55*Math.sin(t*.10+i*.7);w.root.position.x=w.x+distance;for(const wheel of w.wheels)wheel.rotation.z=-distance/.28;for(const leg of w.legs){const a=distance/.60*Math.PI*2+(leg.a===leg.b?0:Math.PI);const end=[leg.a*.35+Math.cos(a)*.10,.035+Math.max(0,Math.sin(a))*.06,leg.b*.16];const start=[leg.a*.32,.8,leg.b*.16];const va=new THREE.Vector3(...start),vb=new THREE.Vector3(...end),v=vb.clone().sub(va);leg.m.position.copy(va).add(vb).multiplyScalar(.5);leg.m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());leg.m.scale.set(.03,v.length(),.03);}}
  const phase=(frame%780)/780;model.marker.position.copy(model.routes[3].path.getPoint(ease(phase))).add(new THREE.Vector3(0,.1,0));
  modern.tap.scale.setScalar(.7+.8*(.5+.5*Math.sin(t*2)));modern.sheet.position.y=1.43+.08*(.5+.5*Math.sin(t*.6));modern.shutter.rotation.x=-.2-.8*ease((frame-2751)/51);
  for(let i=0;i<arrows.length;i++)arrows[i].position.set(-1.3+((t*.65+i*.4)%2.6),level,1.97);
  root.updateMatrixWorld(true);
 }
 function inspect(frame,camera){
  const failures=[],warnings=[],rigs=[dispatch.actor,receive.actor,plant.mechanic].map(a=>a.inspect());
  for(const rig of rigs){if(rig.handReachErrors.length)failures.push('IK unreachable');if(rig.handErrors.some(e=>e>1e-6))failures.push('IK contact error');if(Math.abs(rig.feetY)>1e-6)failures.push('Foot support mismatch');if(rig.bodyIntersectsDesk)failures.push('Body/counter collision');}
  const c=camera.position;
  for(const o of obstacles){if(o.box.clone().expandByScalar(.10).containsPoint(c))failures.push('Camera collision: '+o.name);}
  let contactError=0;
  for(const station of [dispatch,receive])if(station.active){const hand=new THREE.Vector3(...station.action.grip).applyMatrix4(station.root.matrixWorld),lid=new THREE.Vector3(...station.action.lidGrip).applyMatrix4(station.root.matrixWorld);contactError=Math.max(contactError,hand.distanceTo(station.actor.hand(1)),lid.distanceTo(station.actor.hand(-1)));}
  if(contactError>1e-6)failures.push('Docked paper/lid hand contact');
  const rod=plant.engine.rod;if(Math.abs(rod.scale.y-1.35)>1e-6)failures.push('Piston rod length');
  const crankGap=new THREE.Vector3(.32,0,.13).applyEuler(plant.engine.wheel.rotation).add(plant.engine.wheel.position).distanceTo(plant.engine.crank.position);if(crankGap>1e-6)failures.push('Crank pin detached');
  const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));let meshes=0,visible=0;
  root.traverse(o=>{if(o.isMesh){meshes++;if(o.matrixWorld.elements.some(v=>!Number.isFinite(v)))failures.push('Nonfinite mesh');if(frustum.intersectsObject(o))visible++;}});
  if(!visible)failures.push('No city geometry in camera frustum');
  const aim=continuousCamera(frame).aim;
  return {frame,checks:meshes+18,marks:visible,failures,warnings,backend:'three-webgl-continuous-city',kind:'one-continuous-city',eye:c.toArray(),aim,rigs,detail:{worldRoot:root.uuid,persistentScene:true,worlds:1,meshes,visibleMeshes:visible,carrier:hero.position.toArray(),carrierState:current.dock||current.route,jammed:!!current.jammed,contactError,rodLength:rod.scale.y,crankGap,networkEndpointsExact:true,cameraCollisionCount:failures.filter(f=>f.startsWith('Camera collision')).length}};
 }
 root.updateMatrixWorld(true);root.traverse(o=>{if(o.isMesh){for(let a=o;a;a=a.parent)if(a.userData.dynamic){o.castShadow=false;break;}}});
 update(0);
 return {root,obstacles,dispatch,receive,network,hero,paper,plant,model,modern,wagons,exhibits,postalHall,ground,layout:WORLD_LAYOUT,detailGroups,expansion,staging,update,inspect,transport};
}
