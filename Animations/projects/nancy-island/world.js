import {THREE,C,mat,group,mesh,box,ball,rod,barrel,crate,tree,person,batch,sail} from './geometry.js';
import {detailShip,addDeepDetails} from './deep-details.js';
import {addStoryScenes} from './story-scenes.js';
import {addCraftDetails} from './craft-details.js';
import {HULL_WATER_UNIFORMS,HULL_WATER_CLIP,createWaterExclusion} from './water-exclusion.js';
export const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export const mix=(a,b,u)=>a+(b-a)*u;
function width(z){return 1.65*Math.pow(Math.max(0,1-Math.pow((z+.25)/6.5,2)),.55);}
export function schooner(parent,{war=false}={}){
 const root=group(parent),lower=group(root),upper=group(root),rig=group(upper);lower.name='surviving-lower-hull';upper.name='combustible-upper-works';
 // Smooth longitudinally lofted hull; lower timbers survive the historical fire.
 const v=[],idx=[];for(let j=0;j<=28;j++){const z=-5.8+j*12/28,w=width(z);for(let k=0;k<=16;k++){const a=Math.PI*k/16;v.push(-w*Math.cos(a),.7-2.1*Math.sin(a),z);}}
 for(let j=0;j<28;j++)for(let k=0;k<16;k++){const a=j*17+k;idx.push(a,a+17,a+1,a+1,a+17,a+18);}// Close bow and stern, rather than leaving the loft as an open-ended tube.
 for(const j of[0,28]){const center=v.length/3;v.push(0,.7,-5.8+j*12/28);for(let k=0;k<16;k++)idx.push(center,j*17+k,j*17+k+1);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();
 const hullMaterial=new THREE.MeshStandardMaterial({color:C.wood,side:THREE.DoubleSide,roughness:.93});const hull=mesh(lower,geo,hullMaterial);hull.name='original-hull-shell';
 for(let z=-5.2;z<5.6;z+=.55){const w=width(z);for(let k=0;k<12;k++){const a=Math.PI*k/12,b=Math.PI*(k+1)/12;rod(lower,C.wood,[-w*Math.cos(a),.73-2.06*Math.sin(a),z],[-w*Math.cos(b),.73-2.06*Math.sin(b),z],.065);}}
 rod(lower,C.rail,[0,-1.45,-5.7],[0,-1.45,6.05],.14);
 // Deck planks narrow towards bow and stern; no solid rectangular floating deck.
 for(let z=-5.55;z<5.8;z+=.25)box(upper,C.plank,[0,.76,z],[width(z)*1.95,.11,.235]);
 for(const side of[-1,1])for(let z=-5.45;z<5.8;z+=.65){const x=side*width(z);rod(upper,C.rail,[x,.8,z],[x,1.45,z],.055);if(z<5.2)rod(upper,C.plank,[x,1.44,z],[side*width(z+.65),1.44,z+.65],.07);}
 box(upper,C.wood,[0,1.12,-4.15],[1.8,.7,1.5]);box(upper,C.plank,[0,1.53,-4.15],[2,.13,1.7]);for(const x of[-.5,.5])box(upper,0xd8c799,[x,1.24,-3.38],[.39,.21,.025]);
 box(upper,C.rail,[0,.86,-.7],[1.2,.2,1.8]);for(let i=0;i<5;i++)box(upper,C.wood,[-.48+i*.24,.99,-.7],[.08,.08,1.65]);
 for(const [z,h]of [[-2.6,9.2],[1.9,10]]){rod(rig,C.wood,[0,.8,z],[0,h,z],.11);rod(rig,C.wood,[0,1.7,z],[0,2.1,z-3.8],.07);rod(rig,C.wood,[0,h-1,z],[0,h-2.1,z-3.8],.07);sail(rig,[[0,h-.9,z-.12],[0,2,z-.12],[0,2.2,z-3.65]]);for(const side of[-1,1])for(const dz of[-1.2,1.2])rod(rig,C.rope,[0,h*.7,z],[side*1.4,1,z+dz],.014);}
 rod(rig,C.wood,[0,1.1,5.7],[0,2.1,9],.08);sail(rig,[[0,8.7,1.9],[0,2.1,2.4],[0,2.1,8.7]]);rod(rig,C.rope,[0,10,1.9],[0,2.1,9],.018);
 for(let i=0;i<7;i++){if(i<4)barrel(upper,[i%2?-.82:.82,.84,-2+i*.95],.8);else crate(upper,[-.65,.84,2+(i-4)*.8],.8);}
 for(let i=0;i<4;i++)person(upper,[i%2?.7:-.7,.82,-3+i*1.6],i===0?C.blue:0x7d7565).scale.setScalar(.7);
 const guns=group(upper);guns.userData.dynamic=true;for(const x of[-1.3,1.3])for(const z of[-2.3,.9]){box(guns,C.wood,[x,.96,z],[.55,.2,.6]);const gun=rod(guns,C.iron,[x,1.2,z],[x+Math.sign(x)*.75,1.24,z],.105);for(const dz of[-.22,.22])ball(guns,C.rail,[x,.94,z+dz],.14);}guns.visible=war;
 // Aft wheel, rudder, anchor and fur bundles give the ship recognisable details.
 mesh(upper,new THREE.TorusGeometry(.3,.035,5,14),C.wood,[0,1.65,-3]);rod(upper,C.wood,[0,.8,-3],[0,1.65,-3],.05);
 rod(lower,C.iron,[-1.05,.1,4.3],[-1.05,-.8,4.3],.035);rod(lower,C.iron,[-1.4,-.5,4.3],[-.7,-.5,4.3],.035);
 detailShip(lower,upper);batch(lower);batch(upper);return {root,lower,upper,rig,hull,hullMaterial,guns};
}
function rowboat(parent,pos){const g=group(parent,pos),o=schooner(g);o.upper.visible=false;o.upper.clear();o.root.scale.set(.35,.25,.32);
 // A real wooden inner sole lies below the thwarts. Water is excluded by the
 // transformed outer hull volume, not by painting a false floor over the river.
 for(let z=-4.8;z<5;z+=.4)box(o.root,0x96734e,[0,-.72,z],[width(z)*1.25,.08,.37]);
 for(const z of[-3.8,-1.8,.2,2.2,4.2])box(o.root,C.wood,[0,-.59,z],[width(z)*1.27,.12,.1]);
 for(let i=0;i<3;i++){box(g,C.plank,[0,.12,-1+i*.9],[1,.09,.22]);person(g,[0,.1,-1+i*.9],0x7f7567).scale.setScalar(.46);}const oars=[];for(const x of[-1,1]){const a=group(g,[x*.45,.23,0]);a.userData.dynamic=true;rod(a,C.wood,[0,0,0],[x*1.45,0,0],.035);box(a,C.plank,[x*1.45,0,0],[.45,.05,.18]);oars.push(a);}batch(g);return{root:g,oars,hullRoot:o.root};}
export function createWorld(){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xa8c1bd);scene.fog=new THREE.FogExp2(0xa8c1bd,.0045);scene.add(new THREE.HemisphereLight(0xe6ede0,0x314853,2.4));const sun=new THREE.DirectionalLight(0xffdc9e,3.2);sun.position.set(-40,60,35);scene.add(sun);const fill=new THREE.DirectionalLight(0x93c3de,.9);fill.position.set(25,8,-25);scene.add(fill);
 const root=group(scene);root.name='great-lakes-nancy-world';
 const bed=box(root,0x68735c,[0,-7,18],[260,4,320]);
 // Stylized wide Nottawasaga section opens into a larger bay; not a surveyed map.
 const shores=group(root);for(const side of[-1,1]){
  const bank=box(shores,0x78866b,[side*65,-.1,-28],[75,3.8,145]);bank.rotation.y=side*.055;
  box(shores,C.sand,[side*28,-.25,-24],[8,2.3,140]);
  for(let i=0;i<95;i++){const x=side*(33+(i*13.71)%53),z=-95+(i*8.13)%135;tree(shores,x,z,.65+(i%7)*.12);}
  for(let i=0;i<14;i++)ball(shores,0x7e857b,[side*(26+(i%3)*1.4),.2,-65+i*8],[1.4,.7,1.8]);
 }
 for(let j=0;j<28;j++){const a=j/28*Math.PI*2;tree(shores,100*Math.sin(a),110*Math.cos(a),2.5);}
 batch(shores);
 const waterGeo=new THREE.PlaneGeometry(280,340,60,70);waterGeo.rotateX(-Math.PI/2);
 const waterMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},opacity:{value:.77}},vertexShader:`uniform float time;varying vec3 p;varying float wave;varying vec3 surfaceWorld;void main(){p=position;wave=sin(position.x*.39+time*.7)*cos(position.z*.28-time*.35)*.065+sin(position.z*.9+time)*.018;vec3 q=position;q.y+=wave;surfaceWorld=(modelMatrix*vec4(q,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,fragmentShader:`${HULL_WATER_UNIFORMS}uniform float time;uniform float opacity;varying vec3 p;varying float wave;void main(){${HULL_WATER_CLIP}float streak=pow(max(0.,sin(p.x*1.4+p.z*.45+time*.6)),22.)*.12;vec3 c=mix(vec3(.12,.30,.31),vec3(.40,.61,.59),smoothstep(-.08,.08,wave));c+=streak;gl_FragColor=vec4(c,opacity);}`});const water=mesh(root,waterGeo,waterMat,[0,0,12]);water.renderOrder=3;
 // Construction/trade landing at the bay side.
 const port=group(root,[22,0,63]);box(port,0x78866b,[10,0,0],[26,2.4,35]);for(let i=0;i<30;i++)box(port,C.plank,[-6,.75,-7+i*.48],[13,.16,.44]);for(const z of[-6,0,6])for(const x of[-11,-5,0])rod(port,C.wood,[x,-3,z],[x,1.2,z],.16);
 for(let i=0;i<12;i++)crate(port,[-1+(i%3)*1.1,.9,-5+Math.floor(i/3)*1.1],.9);for(let i=0;i<6;i++)barrel(port,[1+(i%2),1,-2+i]);
 for(let i=0;i<9;i++)person(port,[-6+(i%3)*2,.9,-4+Math.floor(i/3)*3],i%2?0x81705d:C.blue);
 for(let x=1;x<20;x+=1.25)rod(port,C.wood,[x,1,-11],[x,5.5,-11],.17);box(port,C.wood,[10,4.5,-11],[22,1,.8]);
 const fort=group(root,[35,1,73]);for(const side of[-1,1])for(let i=0;i<20;i++)rod(fort,C.wood,[side*9,0,-9+i],[side*9,3.5,-9+i],.22);for(let i=0;i<20;i++)rod(fort,C.wood,[-9+i,0,-9],[-9+i,3.5,-9],.22);box(fort,C.wood,[0,2,-4],[8,4,7]);const roof=mesh(fort,new THREE.ConeGeometry(6,2,4),C.rail,[0,5,-4]);roof.rotation.y=Math.PI/4;
 batch(port);batch(fort);
 const block=group(root,[-23,.9,-1]);for(let y=0;y<10;y++)for(const side of[-1,1]){rod(block,C.wood,[-2.5,.2+y*.25,side*2.2],[2.5,.2+y*.25,side*2.2],.16);rod(block,C.wood,[side*2.4,.2+y*.25,-2.4],[side*2.4,.2+y*.25,2.4],.16);}box(block,C.wood,[0,2.75,0],[5.8,.65,5.5]);const blockRoof=mesh(block,new THREE.ConeGeometry(4.5,2.5,4),C.rail,[0,4.3,0]);blockRoof.rotation.y=Math.PI/4;for(const x of[-1.2,0,1.2])box(block,0x272e2b,[x,2.7,2.8],[.6,.2,.025]);batch(block);
 const defenders=group(root,[-23,1,5]);for(let i=0;i<10;i++)person(defenders,[-3+(i%4)*1.6,0,Math.floor(i/4)*1.8],i%3===0?C.blue:i%3===1?0x75694f:0x916a53);batch(defenders);
 const nancy=schooner(root);nancy.root.name='nancy-single-tracked-vessel';
 const enemies=[];for(let i=0;i<3;i++){const e=schooner(root,{war:true});e.root.position.set(-15+i*16,0,65+i*15);e.root.rotation.y=Math.PI*.18;e.root.scale.setScalar(i===0?1.35:.95);enemies.push(e);}
 const boats=[];for(let i=0;i<4;i++)boats.push(rowboat(root,[i*2.7-4,0,23+i*3]));
 const island=group(root,[6,-.45,1]);const moundGeo=new THREE.SphereGeometry(1,40,20);const a=moundGeo.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);a.setXYZ(i,x*(1+.06*Math.sin(z*9)),y,z*(1+.06*Math.cos(x*12)));}moundGeo.computeVertexNormals();mesh(island,moundGeo,C.sand).scale.set(12,2.2,16);const mound=island.children[0];const turf=mesh(island,new THREE.SphereGeometry(1,32,16),0x7e8963,[.6,.38,.3]);turf.scale.set(10.7,1.95,14.3);
 const vegetation=group(root,[6,1.4,1]);for(let i=0;i<20;i++){const x=-1.5+(i%5)*1.5,z=-11.5-Math.floor(i/5)*.55;const treeRoot=tree(vegetation,x,z,.35+(i%3)*.12);const sand=-.45+2.2*Math.sqrt(Math.max(0,1-(x/12)**2-(z/16)**2)),grass=-.07+1.95*Math.sqrt(Math.max(0,1-((x-.6)/10.7)**2-((z-.3)/14.3)**2));treeRoot.position.y=Math.max(sand,grass)-1.4;}batch(vegetation);
 const shelter=group(root,[6,1.7,1]);for(const x of[-4.2,4.2])for(const z of[-8,-4,0,4,8])rod(shelter,0xddd8bf,[x,0,z],[x,6.4,z],.09);for(const z of[-8,-4,0,4,8]){rod(shelter,C.wood,[-4.8,6.3,z],[0,8.1,z],.1);rod(shelter,C.wood,[0,8.1,z],[4.8,6.3,z],.1);}const roofMat=new THREE.MeshStandardMaterial({color:0x7d908c,transparent:true,opacity:.32,side:THREE.DoubleSide,depthWrite:false});for(const side of[-1,1]){const r=box(shelter,roofMat,[side*2.3,7.2,0],[5,.08,18]);r.rotation.z=-side*.36;}
 for(const x of[-4.2,4.2]){box(shelter,C.wood,[x,.1,0],[1.25,.15,18]);for(let z=-7;z<=7;z+=2){rod(shelter,C.iron,[x,.1,z],[x,1.1,z],.035);rod(shelter,C.iron,[x,1.1,z],[x,1.1,z+2],.025);}}batch(shelter);
 const excavation=group(root);for(let i=0;i<6;i++){person(excavation,[-3+i*1.2,1.6,8],i%2?0x8d7960:0x626d6c).scale.setScalar(.9);crate(excavation,[-2+i*1.3,1.5,10],.6);}batch(excavation);
 const discoveryBoat=rowboat(root,[-7.3,0,5]);
 const projectile=ball(root,C.iron,[0,0,0],.17);
 const supports=group(root,[6,1.7,1]);for(let z=-4;z<=4;z+=2)box(supports,C.wood,[0,.17,z],[3.4,.3,.34]);batch(supports);
 const cradle=group(root);for(let z=-4;z<=4;z+=2){box(cradle,C.wood,[0,-1.5,z],[4,.25,.3]);for(const x of[-2,2])rod(cradle,C.rope,[x,-1.5,z],[x,5.5,z],.035);}const lifting=group(root,[6,1.7,1]);for(const z of[-5,5]){for(const x of[-4.5,4.5])rod(lifting,C.wood,[x,0,z],[0,9,z],.16);rod(lifting,C.wood,[-4.5,0,z],[4.5,0,z],.14);}rod(lifting,C.wood,[0,9,-5],[0,9,5],.2);batch(lifting);
 // Original procedural particle geometry: current, settling silt, smoke and sparks.
 function particles(n,color,size){const coords=new Float32Array(n*3);for(let i=0;i<n;i++){coords[i*3]=Math.sin(i*18.4)*12;coords[i*3+1]=(i%43)/43*6;coords[i*3+2]=Math.cos(i*7.3)*15;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(coords,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color,size,transparent:true,opacity:.5,depthWrite:false}));root.add(m);return m;}
 const silt=particles(900,0xd2b985,.055);silt.position.y=-5;
 const fire=group(root),flames=[],smoke=[];for(let i=0;i<26;i++){const f=mesh(fire,new THREE.ConeGeometry(.3,.9,5),new THREE.MeshBasicMaterial({color:i%2?0xe3953e:0xcb552e}));flames.push(f);}for(let i=0;i<24;i++)smoke.push(ball(fire,new THREE.MeshStandardMaterial({color:0x5e625c,transparent:true,opacity:.4,depthWrite:false}),[0,0,0],1));
 const blockFire=group(root,[-23,1,-1]);for(let i=0;i<12;i++){const m=mesh(blockFire,new THREE.ConeGeometry(.5,2.4,5),new THREE.MeshBasicMaterial({color:i%2?0xdd7b31:0xd7a94f}),[Math.sin(i*2.4)*1.8,2.5,Math.cos(i*2.4)*1.8]);}
 const wake=group(root);for(let i=0;i<30;i++){const m=box(wake,new THREE.MeshBasicMaterial({color:0xc8d9cc,transparent:true,opacity:.25,depthWrite:false}),[Math.sin(i)*2,.1,-i*.5],[.08,.025,.7]);m.rotation.y=i*.27;}batch(wake);
 const terrain=[mound,turf].map(m=>({mesh:m,base:m.geometry.attributes.position.array.slice()}));
 const world={scene,root,sun,water,waterMat,terrain,blockFire,supports,excavation,discoveryBoat,projectile,nancy,enemies,boats,island,vegetation,shelter,cradle,lifting,fire,flames,smoke,silt,wake,block,defenders,bed};world.details=addDeepDetails(world);world.story=addStoryScenes(world);world.craft=addCraftDetails(world);world.waterExclusion=createWaterExclusion([nancy.root,...enemies.map(e=>e.root),...boats.map(b=>b.hullRoot),discoveryBoat.hullRoot],waterMat);return world;
}
