// District-specific furnishing and separate permanent architecture for R06.
import {THREE,C,group,box,ball,tube,segment,ring,label,table,batch} from './three-kit.js';
import {DISTRICTS} from './district-layout.js';
function clock(g,x,y,z){ring(g,C.brass,[x,y,z],.25,.03,'z');const face=tube(g,C.paper,[x,y,z-.015],.24,.025);face.rotation.x=Math.PI/2;segment(g,C.ink,[x,y,z+.02],[x+.11,y+.05,z+.02],.012);segment(g,C.ink,[x,y,z+.02],[x-.02,y+.17,z+.02],.009);for(let k=0;k<12;k++){const a=k*Math.PI/6;ball(g,C.ink,[x+Math.sin(a)*.20,y+Math.cos(a)*.20,z+.02],.012);}}
function crate(g,x,y,z,w=.65){box(g,C.wood,[x,y,z],[w,.48,.5]);for(let j=0;j<4;j++)box(g,C.woodTop,[x-w/2+.08+j*(w-.16)/3,y,z+.258],[.06,.45,.025]);for(const yy of[-.17,.17])box(g,C.iron,[x,y+yy,z+.28],[w,.025,.018]);}
function radiator(g,x,z){for(let k=0;k<10;k++)box(g,C.iron,[x+k*.08,.48,z],[.05,.68,.18],true);for(const y of[.18,.77])segment(g,C.brass,[x-.08,y,z],[x+.85,y,z],.035);}
export function districtPavilions(root,obstacles){
 const all=group(root);all.name='separated-district-architecture';
 for(const [key,title,color]of [['dispatch','CENTRAL DISPATCH / QUARTIER OUEST',C.brick],['receive','EAST SORTING OFFICE / ARRIVÉES',C.wall],['history','POSTAL HISTORY / CITY NETWORKS',0xb2a18b],['communications','CHANGING POSTAL SERVICES',0xa29584],['modern','PRESENT-DAY COMMUNICATIONS',0x8baaa5]]){
  const p=DISTRICTS[key],g=group(all,p);g.name=key+'-pavilion';
  box(g,C.stone,[0,-.025,0],[9,.05,5]);box(g,color,[0,2.4,-2.5],[9,4.8,.2]);box(g,C.wood,[0,4.88,0],[9.3,.2,5.3]);
  for(const x of[-4.5,4.5]){box(g,color,[x,2.4,0],[.20,4.8,5]);box(g,C.stone,[x,2.3,2.18],[.38,4.6,.40]);box(g,C.cream,[x,4.44,2.18],[.56,.18,.55]);}
  box(g,color,[0,4.25,2.18],[9,1.0,.26]);label(g,title,[0,3.85,2.325],7.6,.34);
  for(const x of[-3,0,3]){box(g,C.wood,[x,4.65,0],[.12,.18,5]);segment(g,C.iron,[x,4.55,.8],[x,4.1,.8],.018);tube(g,C.paper,[x,4.04,.8],.18,.1);}
  for(const side of[-1,1]){box(g,C.ink,[side*3.25,2,-2.38],[1.25,1.8,.025]);box(g,C.glass,[side*3.25,2,-2.35],[1.05,1.6,.02]);box(g,C.cream,[side*3.25,2,-2.32],[.04,1.65,.02]);box(g,C.cream,[side*3.25,1.16,-2.22],[1.42,.10,.35]);}
  clock(g,0,3.25,-2.35);radiator(g,-3.7,-2.05);
  label(g,key==='dispatch'?'WEIGH • STAMP • DISPATCH':key==='receive'?'RECEIVE • SORT • RELAUNCH':key==='history'?'SEPARATE LOCAL SYSTEMS':'MODERN COMPARISON GALLERY',[0,.42,2.51],5.8,.22);
  const add=(name,min,max)=>obstacles.push({name:key+' '+name,box:new THREE.Box3(new THREE.Vector3(...min).add(new THREE.Vector3(...p)),new THREE.Vector3(...max).add(new THREE.Vector3(...p)))});
  add('back',[-4.6,0,-2.6],[4.6,4.8,-2.4]);add('roof',[-4.65,4.78,-2.65],[4.65,4.98,2.65]);for(const x of[-4.5,4.5])add('side',[x-.1,0,-2.5],[x+.1,4.8,2.5]);
  batch(g);
 }
 return all;
}
export function enrichDistricts(world){
 const groups=[];
 for(const [s,name]of [[world.dispatch,'outgoing'],[world.receive,'incoming']]){
  const g=group(s.root);g.name='r06-'+name+'-furniture';
  for(let i=0;i<6;i++)label(g,String(i+1).padStart(2,'0'),[-1.55+i*.62,2.64,-1.52],.20,.10);
  table(g,{x:2.6,z:-.4,w:1.1,d:.8,y:.98});tube(g,C.brass,[2.6,1.04,-.4],.25,.06);segment(g,C.brass,[2.6,1.06,-.4],[2.6,1.55,-.4],.025);segment(g,C.iron,[2.25,1.55,-.4],[2.95,1.55,-.4],.025);for(const x of[2.25,2.95]){segment(g,C.iron,[x,1.55,-.4],[x,1.29,-.4],.008);tube(g,C.brass,[x,1.27,-.4],.17,.025);}
  for(let i=0;i<3;i++){crate(g,-2.8,.24+i*.49,-.3);label(g,name==='outgoing'?'DÉPART':'TRI',[-2.8,.25+i*.49,-.025],.42,.14);}
  const sack=ball(g,0xb3a07a,[2.95,.43,.68],[.35,.44,.25]);ring(g,C.wood,[2.95,.81,.68],.10,.018,'y');label(g,'POSTES',[2.95,.48,.935],.36,.18);
  for(const x of[-3.6,3.6]){box(g,C.iron,[x,.17,1.1],[.13,.34,.25]);box(g,C.woodTop,[x,.38,1.1],[.32,.08,.45]);}
  tube(g,C.brass,[1.32,1.13,.32],.07,.06);ball(g,C.brass,[1.32,1.18,.32],[.075,.035,.075]);
  label(g,name==='outgoing'?'01 / WEST TERMINAL':'02 / EAST TERMINAL',[0,3.20,-1.52],2.7,.18);
  batch(g);groups.push(g);
 }
 const planning=group(world.model.root);planning.name='r06-planning-courtyard';
 box(planning,C.stone,[0,-.04,0],[10,.08,7]);for(const x of[-4.3,4.3]){for(let k=0;k<3;k++)box(planning,C.woodTop,[x,.50,-.8+k*.18],[.8,.07,.12]);for(const z of[-.8,-.44])box(planning,C.iron,[x,.23,z],[.6,.46,.055]);}
 for(const x of[-3.4,3.4]){box(planning,C.wood,[x,1.1,-2.0],[1.8,2.2,.12]);box(planning,C.paper,[x,1.55,-1.92],[1.55,.96,.02]);label(planning,x<0?'PARIS / LOCAL STATIONS':'ILLUSTRATIVE ROUTES',[x,1.65,-1.90],1.45,.22);for(let k=0;k<5;k++)segment(planning,C.teal,[x-.6,.45+k*.16,-1.90],[x+.6,.45+k*.16,-1.90],.01);}
 for(let x=-4.8;x<5;x+=.5)for(let z=-3;z<3;z+=.6)box(planning,0x8f8c79,[x,.008,z],[.006,.008,.57]);
 batch(planning);groups.push(planning);
 const plant=group(world.plant.engineRoot);plant.name='r06-air-plant-workshop';
 for(const x of[-3.0,3.0]){box(plant,C.brick,[x,1.65,-.9],[.38,3.3,.48]);box(plant,C.stone,[x,3.31,-.9],[.65,.20,.7]);}
 segment(plant,C.iron,[-3,3.2,-.9],[3,3.2,-.9],.10);
 for(let i=0;i<3;i++){const x=-2.4+i*.6;tube(plant,C.iron,[x,.55,-.7],.18,1.1);tube(plant,C.brass,[x,1.14,-.7],.08,.07);segment(plant,C.brass,[x,1.18,-.7],[x+.25,1.18,-.7],.02);}
 table(plant,{x:2.4,z:-.3,w:1.4,d:.8,y:.94});for(let k=0;k<5;k++){segment(plant,C.iron,[2.0+k*.18,.99,-.3],[2.08+k*.18,.99,-.10],.025);ring(plant,C.steel,[2.02+k*.18,1.005,-.34],.04,.008,'y');}
 for(const x of[-2.7,2.7]){box(plant,C.iron,[x,.45,1.15],[.14,.9,.14]);segment(plant,C.rust,[x,.9,1.15],[x,.9,-.4],.028);}
 label(plant,'AIR PLANT / WEST SERVICE DISTRICT',[0,2.9,-1.42],4.8,.25);label(plant,'PRESSURE / SUCTION — SCHEMATIC',[0,.25,1.35],3.2,.18);batch(plant);groups.push(plant);
 const repair=group(world.plant.repairRoot);repair.name='r06-repair-equipment';
 for(let i=0;i<4;i++){const x=-2.1+i*.19;segment(repair,C.iron,[x,1.17,-.58],[x+.08,1.17,-.35],.018);ring(repair,C.steel,[x,1.17,-.63],.045,.009,'y');}
 box(repair,C.wood,[2.2,.65,-.45],[1.1,1.3,.16]);for(let j=0;j<4;j++){box(repair,C.woodTop,[2.2,.22+j*.28,-.18],[1.2,.05,.6]);for(let k=0;k<3;k++)box(repair,C.iron,[1.84+k*.36,.35+j*.28,-.18],[.25,.18,.24]);}
 label(repair,'SPARES / SEALS',[2.2,1.48,-.35],1.5,.2);tube(repair,C.rust,[1.5,.36,.12],.13,.72);segment(repair,C.iron,[1.5,.75,.12],[1.7,.75,.12],.02);batch(repair);groups.push(repair);
 const comm=group(world.modern.type);comm.name='r06-communications-workspace';table(comm,{x:2.3,z:0,w:1.6,d:1.0,y:.95});
 for(let i=0;i<6;i++){box(comm,C.paper,[2.3,1.03+i*.025,0],[.85,.02,.55]);segment(comm,C.ink,[2.05,1.18,-.14+i*.05],[2.55,1.18,-.14+i*.05],.003);}
 for(let i=0;i<3;i++)crate(comm,-2.5,.24+i*.49,0);label(comm,'SORTING / TELEGRAPHY / MOTOR POST',[0,2.7,-1.4],4.5,.22);batch(comm);groups.push(comm);
 const history=group(world.exhibits);history.name='r06-archive';for(const x of[-2.7,2.7]){crate(history,x,.24,-.3,.8);crate(history,x,.73,-.3,.8);label(history,'ARCHIVE',[x,.72,-.025],.6,.16);}batch(history);groups.push(history);
 const modern=group(world.modern.root);modern.name='r06-modern-furniture';for(const x of[-2.6,2.6]){box(modern,C.iron,[x,.39,.1],[.10,.78,.10]);box(modern,C.woodTop,[x,.80,.1],[.70,.08,.65]);box(modern,C.woodTop,[x,1.11,-.2],[.70,.55,.06]);}box(modern,C.teal,[2.9,.20,1],[.6,.4,.6]);for(let k=0;k<5;k++)segment(modern,C.teal,[2.9,.4,1],[2.9+(k-2)*.13,.9+Math.abs(k-2)*.12,1],.018);label(modern,'THEN AND NOW / SEPARATE ERAS',[0,2.8,-1.4],3.7,.22);batch(modern);groups.push(modern);
 return groups;
}
