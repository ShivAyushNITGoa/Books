// R03 story action. Historical geography and choreography are illustrative.
// Every placement follows the source frame, never camera visibility.
import {THREE,C,group,mesh,box,ball,rod,barrel,crate,batch,person} from './geometry.js';
const mix=(a,b,u)=>a+(b-a)*u;
function performer(parent,pos=[0,0,0],color=C.blue){
 const root=group(parent,pos),legs=[],arms=[];
 box(root,color,[0,.86,0],[.42,.55,.28]);box(root,0xddd2ae,[0,.75,.149],[.06,.31,.025]);ball(root,0xc69c78,[0,1.3,0],[.18,.22,.18]);mesh(root,new THREE.CylinderGeometry(.23,.23,.11,10),C.rail,[0,1.52,0]);
 for(const side of[-1,1]){const leg=group(root,[side*.11,.59,0]);box(leg,0x454b4b,[0,-.22,0],[.15,.44,.16]);box(leg,C.rail,[0,-.5,.06],[.19,.13,.3]);legs.push(leg);const arm=group(root,[side*.28,1.06,0]);rod(arm,color,[0,0,0],[0,-.36,0],.075);ball(arm,0xc69c78,[0,-.4,0],.075);arms.push(arm);}
 root.userData.dynamic=true;return{root,arms,legs,walk(t,amount=1){legs.forEach((g,i)=>g.rotation.x=Math.sin(t*5+i*Math.PI)*.42*amount);arms.forEach((g,i)=>g.rotation.x=-Math.sin(t*5+i*Math.PI)*.3*amount);}};
}
function poleBetween(mesh,a,b){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),v=bv.clone().sub(av);mesh.position.copy(av.add(bv).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());mesh.scale.y=v.length();}
export function addStoryScenes(w){
 const zones={},zone=(name,parent=w.root,pos=[0,0,0])=>{const g=group(parent,pos);g.name='r03-'+name;zones[name]=g;return g;};
 const yard=zone('shipwright-slipway',w.root,[11,1,62]);
 for(let z=-4;z<=4;z+=1.2){box(yard,C.wood,[1,.1,z],[5,.2,.2]);for(const x of[-1,3])box(yard,C.wood,[x,.25,z],[.3,.35,.3]);}
 box(yard,C.plank,[2,.75,0],[2.2,.12,.9]);for(const x of[1.2,2.8])box(yard,C.wood,[x,.35,0],[.12,.7,.7]);for(let i=0;i<5;i++)rod(yard,C.wood,[2,.84,-.3+i*.14],[3,.84,-.3+i*.14],.03);
 const shipwright=performer(yard,[1,.25,1],0x807966);const mallet=box(shipwright.arms[1],C.wood,[.05,-.46,.08],[.3,.1,.12]);
 const loading=zone('supply-loading');const cargo=crate(loading,[0,0,0],.85),porter=performer(loading,[0,0,0],0x77765f);porter.arms.forEach(a=>a.rotation.x=-.7);
 const gangway=zone('cargo-gangway');for(let i=0;i<10;i++)box(gangway,C.plank,[i*.29,0,0],[.27,.07,.8]);batch(gangway);
 const trading=zone('trading-post',w.root,[31,1.2,70]);for(let y=0;y<8;y++){rod(trading,C.wood,[-2,y*.23,-2],[2,y*.23,-2],.14);for(const x of[-2,2])rod(trading,C.wood,[x,y*.23,-2],[x,y*.23,1],.14);}box(trading,C.rail,[0,2.12,-.5],[4.5,.2,3.7]);for(let i=0;i<5;i++){barrel(trading,[-1.5+i*.75,0,2],.75);box(trading,0x8c7e67,[-1+i*.5,.9,1.2],[.42,.32,.7]);}batch(trading);
 const search=zone('wood-gathering-party',w.root,[-26,1.8,10]);for(let i=0;i<4;i++)rod(search,C.wood,[i*.35,0,-1.4],[i*.35,0,1.4],.13);const scouts=[performer(search,[-.7,0,0],0x717a7d),performer(search,[.8,0,1.2],0x696f70)];rod(scouts[0].arms[0],C.wood,[0,-.35,0],[0,-.9,0],.025);box(scouts[0].arms[0],C.iron,[0,-.86,.07],[.07,.2,.25]);
 const captain=zone('worsley-on-deck',w.nancy.upper,[.72,.84,-2.85]);const officer=performer(captain,[0,0,0],0x2c455d);officer.root.scale.setScalar(.78);box(officer.root,0xb59c66,[0,1.13,.17],[.36,.04,.04]);rod(officer.arms[1],C.brass,[0,-.38,0],[0,-.38,.38],.03);
 const retreat=zone('forest-escape',w.root,[-25,1.8,6]);const escapees=Array.from({length:5},(_,i)=>performer(retreat,[(i%2)*.75,0,i*.8],i%2?0x7e725a:C.blue));escapees.forEach((a,i)=>box(a.root,0x8b7a5f,[0,.88,-.23],[.34,.43,.25]));
 const mackinac=zone('mackinac-landing',w.root,[-30,1.8,69]);box(mackinac,0x7d876d,[-6,-1.1,2],[22,2.2,24]);for(const side of[-1,1])for(let i=0;i<16;i++){if(side===1&&i>=3&&i<=8)continue;rod(mackinac,C.wood,[side*7,0,-8+i],[side*7,3.4,-8+i],.2);}rod(mackinac,C.wood,[7,4,-5.6],[7,4,.6],.18);for(let i=0;i<15;i++)if(Math.abs(i-7)>1)rod(mackinac,C.wood,[-7+i,0,-8],[-7+i,3.4,-8],.2);
 box(mackinac,C.wood,[-3,1.4,1],[4,2.8,4]);const r=mesh(mackinac,new THREE.ConeGeometry(3.4,1.6,4),C.rail,[-3,3.6,1]);r.rotation.y=Math.PI/4;
 for(let i=0;i<21;i++)box(mackinac,C.plank,[8,.05,-5+i*.37],[6,.1,.34]);for(const x of[6,10])for(const z of[-5,2])rod(mackinac,C.wood,[x,-3,z],[x,.5,z],.12);batch(mackinac);
 const arrival=zone('fort-arrival',w.root,[-23,1.85,66]);const arriving=performer(arrival,[0,0,0],C.blue),guard=performer(arrival,[-1.8,0,-2],0x4b5a62);
 const prizes=w.enemies.slice(0,2).map((e,i)=>{const g=zone(i?'scorpion-capture':'tigress-capture',e.upper);g.userData.dynamic=true;const watch=performer(g,[-.7,.82,-1.5],0x797d78);watch.root.scale.setScalar(.7);for(const z of[-2.4,-1.8])rod(g,C.rope,[1.6,-.65,z],[1.6,1.3,z],.015);for(let j=0;j<8;j++)rod(g,C.wood,[1.6,-.6+j*.24,-2.4],[1.6,-.6+j*.24,-1.8],.025);box(g,C.brass,[1.25,1.4,-2.7],[.15,.24,.15]);ball(g,0xe2c17d,[1.25,1.43,-2.61],.06);return{root:g,watch};});
 const discovery=zone('snider-probing',w.discoveryBoat.root,[0,0,0]);const snider=performer(discovery,[.2,.12,-1.4],0x8c7a64);snider.root.scale.setScalar(.62);const pole=mesh(discovery,new THREE.CylinderGeometry(.023,.023,1,6),C.wood);pole.userData.dynamic=true;snider.arms[1].rotation.x=-.7;
 const uncover=zone('exposed-frame-work',w.root,[1.8,1.6,7]);const digger=performer(uncover,[0,0,0],0x7f7664);digger.root.scale.setScalar(.8);digger.root.rotation.x=.27;const brush=rod(digger.arms[0],C.wood,[0,-.4,0],[0,-.7,.05],.015);box(digger.arms[0],0xc5ad7f,[0,-.7,.05],[.07,.04,.12]);for(let i=0;i<4;i++)box(uncover,C.wood,[-.8+i*.4,-.05,.7],[.2,.09,.35]);
 const opening=zone('museum-opening',w.root,[11,1.7,6]);for(let i=0;i<8;i++){const a=person(opening,[(i%3)*.65,0,Math.floor(i/3)*.75],i%2?0x7b7065:0x59646b);a.rotation.y=-1.1;}
 const conservation=zone('conservation-task',w.root,[8.3,1.8,3.7]);const keeper=performer(conservation,[0,0,0],0x9a9a83);keeper.root.rotation.y=-Math.PI/2;keeper.arms[1].rotation.x=-1.05;rod(keeper.arms[1],C.wood,[0,-.4,0],[0,-.65,0],.012);box(keeper.arms[1],0xc7b694,[0,-.65,0],[.07,.04,.1]);crate(conservation,[.8,0,.8],.5);
 // Immutable geometry is batched per physical task. Moving performers keep joints.
 cargo.userData.dynamic=true;for(const g of [yard,loading,search,captain,retreat,arrival,discovery,uncover,opening,conservation])batch(g);
 return{zones,stats:{revision:3,newStoryScenes:Object.keys(zones).length,coverage:['shipbuilding','loading','trading','wood-party-discovery','worsley-choice','forest-retreat','fort-mackinac-arrival','tigress-boarding','scorpion-boarding','snider-probe','1925-uncovering','1928-opening','modern-conservation'],geography:'Compressed illustrative locations; not a surveyed map.'},
  update(s,t,phase,frame){const p=s.paragraph;
   yard.visible=p>=8&&p<=9;shipwright.arms[1].rotation.x=-.7+Math.sin(t*5)*.4;
   loading.visible=p===10||p>=14&&p<=15;gangway.visible=loading.visible;
   const u=(p<=11?phase(frame,10,11):phase(frame,14,15)),x=mix(13,9.4,u);loading.position.set(x,1.02,s.position[2]+1);cargo.position.set(0,.6,.32);porter.walk(t,.45);porter.arms.forEach(a=>a.rotation.x=-1);gangway.position.set(9.4,1.05,s.position[2]+1);
   trading.visible=p>=8&&p<=16;
   search.visible=p>=18&&p<=21;scouts.forEach((a,i)=>{const u=phase(frame,18,20);a.root.position.z=6*(1-u)+i*1.2;a.walk(t,u<.98?1:0);a.arms[0].rotation.x=-.6;});
   captain.visible=p>=19&&p<=32;officer.arms[1].rotation.x=-.8+.12*Math.sin(t*.8);
   retreat.visible=p>=35&&p<=38;escapees.forEach((a,i)=>{a.root.position.z=phase(frame,35,38)*12+i*.8;a.walk(t,1);});
   mackinac.visible=p>=38&&p<=47;arrival.visible=p>=41&&p<=43;arriving.root.position.x=mix(0,-5,phase(frame,41,42));arriving.walk(t,p===41?1:0);guard.arms[1].rotation.x=-.5;
   for(let i=0;i<w.boats.length;i++){
    const b=w.boats[i];if(p>=35&&p<=39)b.root.position.x=mix(-23+i*.6,-4+i*2.6,phase(frame,37,39));
    if(p>=40&&p<42)b.root.position.x=mix(-4+i*2.6,-17.5+(i%2)*1.5,phase(frame,40,41));
    if(p>=42&&p<=47){const u=i<2?phase(frame,42,44):phase(frame,43,45);b.root.position.x=mix(-17.5+(i%2)*1.5,i<2?-13.6:2.2,u);b.root.position.z=mix(64+i*.7,(i<2?63:79)+(i%2)*.8,u);}
   }
   prizes.forEach(({root,watch},i)=>{root.visible=p>=43&&p<=47;const u=phase(frame,i?45:44,i?46:45);watch.arms.forEach(a=>a.rotation.x=-u*2.4);});
   discovery.visible=p>=58&&p<=60;poleBetween(pole,[.35,.62,-1.2],[2.5+.15*Math.sin(t),-3.25,-4.8]);
   uncover.visible=p>=59&&p<=61;digger.arms[0].rotation.x=-.7+.14*Math.sin(t*4);
   opening.visible=p===62;conservation.visible=p>=63;keeper.arms[1].rotation.x=-1.05+.07*Math.sin(t*3);
  }
 };
}
