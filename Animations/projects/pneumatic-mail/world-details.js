// R04 deliberate set dressing, all supported and batched with the owning set.
// Geometry is authored once; nothing disappears in response to the camera.
import {THREE,C,mat,group,box,ball,tube,segment,ring,label,letter,roundedPath,batch} from './three-kit.js';
const postal=new Set(['dispatch','receiver','sorting','final']);
function boltRing(p,x,y,z,r=.3){for(let i=0;i<8;i++){const a=i*Math.PI/4;const b=tube(p,C.brass,[x,y+Math.cos(a)*r,z+Math.sin(a)*r],.022,.035);b.rotation.z=Math.PI/2;}}
function rack(p,x,z){const g=group(p,[x,1.1,z]);box(g,C.wood,[0,.025,0],[.4,.05,.18]);for(const side of [-1,1])box(g,C.wood,[side*.19,.09,0],[.025,.14,.18]);box(g,C.wood,[0,.09,-.08],[.4,.14,.025]);for(let i=0;i<3;i++)box(g,C.paper,[0,.065+i*.018,0],[.32,.012,.14]);return g;}
function deskObjects(p){
 const tray=rack(p,-.92,-.45);p.userData.sortingTrayBounds=new THREE.Box3().setFromObject(tray);label(p,'TRI',[-.92,1.24,-.345],.33,.14);
 tube(p,C.ink,[.83,1.16,.38],.065,.11);tube(p,C.brass,[.83,1.23,.38],.048,.035);
 segment(p,C.wood,[.67,1.12,.35],[.58,1.15,.51],.014);
 box(p,C.rust,[.10,1.12,.43],[.27,.035,.19],true);tube(p,C.wood,[.10,1.18,.43],.035,.12);box(p,C.wood,[.1,1.25,.43],[.14,.035,.055],true);
 const ledger=group(p,[.48,1.115,.40]);box(ledger,C.ink,[0,0,0],[.40,.025,.26]);box(ledger,C.paper,[0,.018,0],[.37,.019,.23]);for(let i=0;i<5;i++)segment(ledger,C.wood,[-.15,.029,-.08+i*.035],[.12,.029,-.08+i*.035],.002);
 // Real terminal flanges and fasteners, not freestanding blue boxes alone.
 for(const x of [-1.33,1.17])boltRing(p,x+.43,1.62,x<0?-.2:-.14,.22);
}
function cityDetails(p){
 for(let x=-5.7;x<6;x+=.42){box(p,0x8f7154,[x,-.65,.63],[.012,.65,.012]);box(p,0xa68b68,[x,-.33,.64],[.35,.02,.012]);}
 label(p,'STREET LEVEL',[-.8,-.22,1.82],1.4,.19);label(p,'SERVICE GALLERY',[-.6,-1.92,3.69],1.9,.21);
 for(let x=-4;x<=4;x+=2){segment(p,C.iron,[x,-1.48,3.22],[x,-1.25,3.22],.018);box(p,C.brass,[x,-1.1,3.27],[.12,.05,.07]);}
}
function river(p){const path=roundedPath([[-2,0,-1.1],[-1.25,0,-.6],[-.4,0,-.65],[.3,0,.5],[1.2,0,.5],[2,0,1.1]],.45),geo=new THREE.TubeGeometry(path,40,.09,8,false),m=new THREE.Mesh(geo,mat(0x718f97,0,.65));m.scale.y=.035;m.position.y=.952;p.add(m);for(const [x,z]of [[-.9,-.62],[.3,.3],[1.4,.65]]){box(p,C.stone,[x,.967,z],[.26,.025,.22]);}
 label(p,'SELECTED STATIONS / SCHEMATIC',[0,1.02,1.46],2.8,.15);
}
export function enrichWorld(w){
 const p=w.root;
 // Move background signs into the actual camera-facing wall region, rather
 // than leaving half a large title off the right edge throughout the scene.
 p.traverse(o=>{if(o.userData.label&&o.position.z<-3){o.position.x=w.kind==='compressor'?-3:-1.8;o.scale.multiplyScalar(.68);}});
 const details=group(p);details.name='r04-supported-details';
 if(postal.has(w.kind))deskObjects(details);
 if(w.kind==='cutaway')cityDetails(details);
 if(['tube','mechanism','jam','repair'].includes(w.kind)){
  for(const x of [-1.6,1.6])boltRing(details,x,1.46,0,.33);
  for(const x of [-1.45,1.45])label(details,x<0?'AIR →':'POST',[x,1.1,.54],.42,.14);
 }
 if(w.kind==='repair'){
  // Wrench head meets this exposed service bolt; spare cover, gasket and nuts
  // are deliberately laid on the bench, not suspended behind the pipe.
  segment(details,C.brass,[-.30,1.78,-.10],[-.30,2.06,-.10],.035);tube(details,C.brass,[-.30,2.09,-.10],.035,.08);
  box(details,C.wood,[-.68,.265,-.95],[1.1,.53,.9]);const deck=box(details,C.woodTop,[-.68,.54,-.95],[1.15,.02,.94]);w.supportSurfaces=[new THREE.Box3().setFromObject(deck)];box(details,C.wood,[-.68,.1375,-1.6],[1.1,.275,.4]);
  segment(details,C.iron,[-1,.94,-.49],[-1,1.84,-.49],.025);segment(details,C.iron,[-1.2,1.84,-.49],[-.8,1.84,-.49],.025);
  const cover=ring(details,C.steel,[-1.05,.99,.22],.26,.035,'y');cover.rotation.z=.05;
  ring(details,C.ink,[-1.05,1.005,.22],.21,.014,'y');
  box(details,C.rust,[-.7,1.08,.28],[.46,.27,.34],true);box(details,C.iron,[-.7,1.23,.28],[.50,.045,.38],true);
  for(let i=0;i<3;i++)tube(details,C.brass,[-1.45+i*.11,.96,.31],.035,.035);
 }
 if(w.kind==='compressor'){
  for(const x of [.28,1.33])boltRing(details,x,1.15,.66,.32);
  box(details,C.iron,[1.48,.29,-.85],[.9,.13,.9],true);
  for(const s of [-1,1])for(const z of [-1.12,-.58])tube(details,C.brass,[1.48+s*.32,.38,z],.035,.07);
  tube(details,C.brass,[1.48,2.15,-.67],.035,.28);
  label(details,'PRESSURE',[-.15,.34,1],.72,.16);
  for(let i=0;i<7;i++)box(details,C.iron,[.45+i*.1,1.15,1.015],[.035,.40,.018]);
 }
 if(['map','blueprint'].includes(w.kind))river(details);
 if(w.kind==='cities'){
  box(details,C.stone,[0,-1.18,0],[15,.16,9]);
  for(let i=0;i<3;i++){const x=(i-1)*3.5;box(details,C.brick,[x,-.65,-.30],[3.15,.90,2.05]);for(const side of [-1,1])box(details,C.iron,[x+side*.65,-.85,1],[.10,.40,.34]);}
 }
 if(['phone','comparison'].includes(w.kind)){
  const x=w.kind==='comparison'?.75:0;box(details,C.iron,[x,.992,.08],[.65,.045,.48],true);segment(details,C.iron,[x,1.02,-.12],[x,1.43,-.30],.035);
 }
 if(w.kind==='decades')for(let i=0;i<4;i++){const x=-1.35+i*.9;segment(details,C.wood,[x,1.0,-.47],[x,1.25,-.3],.018);}
 if(w.kind==='closure'){segment(details,C.wood,[0,.98,.04],[0,1.93,.04],.03);box(details,C.wood,[0,.986,.04],[.65,.04,.36]);}
 if(w.kind==='replacement'){
  const roller=tube(details,C.iron,[.8,1.42,-.15],.075,.95);roller.rotation.z=Math.PI/2;
  segment(details,C.steel,[.27,1.39,-.15],[.27,1.25,-.15],.02);segment(details,C.steel,[1.33,1.39,-.15],[1.33,1.25,-.15],.02);
 }
 // Post bags travel rigidly with each cart, instead of sliding through it.
 const vehicles=[];p.traverse(o=>{if(o.userData.vehicle)vehicles.push(o);});
 for(const g of vehicles){box(g,C.rust,[-.55,.78,.46],[.55,.42,.12],true);label(g,'POST',[-.55,.78,.528],.39,.15);segment(g,C.ink,[-.78,.98,.53],[-.32,.98,.53],.012);batch(g);}
 w.contentBounds=[];const content=(name,min,max)=>w.contentBounds.push({name,box:new THREE.Box3(new THREE.Vector3(...min),new THREE.Vector3(...max))});
 if(w.kind==='cities')content('all three city islands',[-5.1,-.60,-1.1],[5.1,4.7,1.8]);
 if(['map','blueprint'].includes(w.kind))content('station network',[-1.82,.93,-1.2],[1.67,1.28,1.2]);
 if(w.kind==='compressor')content('complete air plant',[-1.6,.05,-1.25],[1.98,3.0,1.05]);
 w.detailRevision=4;w.detailGroup=details;
}
