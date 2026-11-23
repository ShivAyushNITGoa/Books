/* Connected three-dimensional sets for the portrait story. Everything here
 * is geometry (floors, walls, furniture and props), not painted backdrop cards.
 * Rooms are arranged alongside a corridor; the corridor leads to the courtyard.
 */
import * as THREE from '/vendor/three.module.js';
import {decorateLocation} from './location-details.js';
export const LOCATIONS={
 office:[-15,0],meeting:[0,0],studio:[15,0],
 corridor:[0,11],atrium:[-15,21],courtyard:[0,24],home:[20,24]
};
const colors={ink:0x27282b,metal:0x35383b,gold:0xc39b67,paper:0xe6d3b4,
 slate:0x53686b,wine:0x6f4a51,olive:0x7b8869,wood:0x936f53,cream:0xd3bda0};
const cache=new Map();
function mat(color,roughness=.87){let k=String(color)+roughness;if(!cache.has(k))cache.set(k,new THREE.MeshStandardMaterial({color,roughness,metalness:0}));return cache.get(k)}
const edgeMaterial=new THREE.LineBasicMaterial({color:0x302721,transparent:true,opacity:.7,toneMapped:false});
function box(parent,x,y,z,w,h,d,color){let geometry=new THREE.BoxGeometry(w,h,d);let m=new THREE.Mesh(geometry,mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);
 // Draw architectural ink outlines on substantial objects, but not tiny tile lines.
 if(Math.min(w,h,d)>.075&&Math.max(w,h,d)<20){m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry),edgeMaterial))}return m}
function cyl(parent,x,y,z,r,h,color,segments=12){let m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,segments),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function sphere(parent,x,y,z,r,color){let m=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),mat(color));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
function framedPanel(parent,x,y,z,w,h,color){box(parent,x,y,z,w+.14,h+.14,.12,colors.ink);box(parent,x,y,z+.08,w,h,.06,color)}
function window3(parent,x,y,z,w,h){
 framedPanel(parent,x,y,z,w,h,0xb5dce8);
 // Depth behind panes gives a visible skyline rather than a painted window.
 for(let i=0;i<5;i++){
  const bx=x-w*.43+i*w*.21,bh=.45+(i%3)*.25;
  box(parent,bx,y-h*.3+bh/2,z+.15,w*.16,bh,.04,[0x788b83,0x899a90,0x6f837f][i%3]);
  for(let j=0;j<2;j++)box(parent,bx-.08+j*.16,y-h*.3+bh*.7,z+.18,.07,.1,.025,colors.paper);
 }
 box(parent,x,y,z+.24,.09,h,.11,colors.ink);box(parent,x,y-h*.15,z+.24,w,.09,.11,colors.ink);
}
function door(parent,x,y,z){
 box(parent,x,y,z,1.6,3.5,.2,colors.ink);box(parent,x,y,z+.12,1.38,3.3,.1,0x987961);
 for(let i=0;i<2;i++)box(parent,x,y+(i?-.65:.65),z+.2,1.07,.9,.04,0x866b59);
 sphere(parent,x+.5,y-.05,z+.26,.07,colors.gold);
}
function bench(parent,x,z){box(parent,x,.7,z,2.8,.18,.65,colors.wood);for(let k of [-1,1])box(parent,x+k*1.05,.36,z,.12,.72,.48,colors.ink);box(parent,x,1.18,z-.26,2.8,.8,.12,colors.wood)}
function solid(mesh,label){mesh.userData.collision=label;return mesh}
function table(parent,x,z,w=3.3,d=1.4){
 solid(box(parent,x,1.15,z,w,.14,d,colors.wood),'tabletop');
 // Inset legs leave a clear seated-leg corridor at either end.
 for(const a of [-1,1])for(const b of [-1,1])solid(box(parent,x+a*w*.25,.55,z+b*(d/2-.15),.12,1.1,.12,colors.ink),'table leg');
}
function chair(parent,x,z){
 solid(box(parent,x,.68,z,.72,.12,.7,colors.wood),'chair seat');
 solid(box(parent,x,1.15,z-.405,.72,.90,.12,colors.wood),'chair back');
 for(const a of [-1,1])for(const b of [-1,1])solid(box(parent,x+a*.29,.33,z+b*.27,.08,.66,.08,colors.ink),'chair leg');
}
function plant(parent,x,z,s=1){
 cyl(parent,x,.25*s,z,.32*s,.5*s,0xa77155);cyl(parent,x,.53*s,z,.09*s,.17*s,0x5c7058);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;let m=sphere(parent,x+Math.cos(a)*.22*s,(.85+(i%2)*.13)*s,z+Math.sin(a)*.22*s,.25*s,i%2?0x789275:0x93a280);m.scale.set(.62,1.5,.55)}
}
function lamp(parent,x,z){
 // Raise pendant fixtures well above character silhouettes. The old low cones
 // repeatedly lined up with heads in close shots and read as black hats.
 const fixture=new THREE.Group();fixture.userData.visualGuard='pendant';parent.add(fixture);
 cyl(fixture,x,6.02,z,.025,1.15,colors.ink);let m=new THREE.Mesh(new THREE.ConeGeometry(.38,.35,16,1,true),mat(colors.ink));m.position.set(x,5.44,z);m.rotation.x=Math.PI;fixture.add(m);sphere(fixture,x,5.34,z,.10,0xe5c593);
}
function shelf(parent,x,y,z){
 box(parent,x,y,z,2.7,2.6,.28,0x453a37);
 for(let j=0;j<3;j++){
  box(parent,x,y-1+j*.85,z+.18,2.6,.09,.5,colors.wood);
  for(let i=0;i<8;i++){const h=.35+(i%3)*.12;box(parent,x-1.07+i*.3,y-.92+j*.85+h/2,z+.22,.21,h,.25,[0xe39b74,0x7cb6ac,0xf1cc78,0x7298be][i%4])}
 }
}
function tiledFloor(g,w,d,color){
 box(g,0,-.12,0,w,.24,d,color);
 for(let x=-w/2+.4;x<w/2;x+=1.2)box(g,x,.006,0,.025,.012,d,0x6a5547);
 for(let z=-d/2+.4;z<d/2;z+=1.2)box(g,0,.007,z,w,.012,.025,0x6a5547);
}
function walls(g,color,w=12,d=10){
 box(g,0,4.5,-d/2,40,9,.22,color);box(g,-w/2,2.25,-d/2+1.4,.22,4.5,2.8,color);box(g,w/2,2.25,-d/2+1.4,.22,4.5,2.8,color);
 box(g,0,.18,-d/2+.15,w,.14,.1,colors.ink);box(g,0,2.65,-d/2+.15,w,.10,.1,colors.gold);
}
function board(g,x,y,z){
 framedPanel(g,x,y,z,3.4,2,0xe4d9bf);
 box(g,x-.92,y+.25,z+.16,.65,.55,.05,0xb76e60);box(g,x+.95,y+.25,z+.16,.65,.55,.05,0x88a287);
 box(g,x,y+.25,z+.18,.9,.045,.04,colors.gold);
 for(let i=0;i<3;i++)box(g,x-.35,y-.4-i*.2,z+.18,2.4-i*.25,.035,.04,0xa79a82);
}
function room(scene,place,color){
 const [x,z]=LOCATIONS[place],g=new THREE.Group();g.position.set(x,0,z);scene.add(g);tiledFloor(g,12,10,place==='meeting'?0xb18c78:place==='studio'?0xb0a18d:0xa68d77);walls(g,color);return g;
}
function buildOffice(scene){let g=room(scene,'office',0x66969e);window3(g,-3.4,2.7,-4.85,3.1,2.5);window3(g,3.4,2.7,-4.85,3.1,2.5);framedPanel(g,0,3,-4.82,1.5,1.4,colors.paper);table(g,0,-.9,3.7,1.35);chair(g,-1.75,-1.95);chair(g,1.75,-1.95);shelf(g,4.65,1.65,-4.7);plant(g,-5,-3.6,.8);lamp(g,-4,-3);lamp(g,4,-3);door(g,-5.1,1.75,-4.81);decorateLocation(g,'office')}
function buildMeeting(scene){let g=room(scene,'meeting',0xb87973);window3(g,-3.7,2.75,-4.85,2.5,2.4);board(g,1.8,2.7,-4.8);table(g,0,-.4,4.3,1.6);chair(g,-1.75,-1.95);chair(g,1.75,-1.95);chair(g,0,-2.75);plant(g,5,-3.5,.85);lamp(g,-4,-3);lamp(g,4,-3);door(g,-5.05,1.75,-4.82);decorateLocation(g,'meeting')}
function buildStudio(scene){let g=room(scene,'studio',0x8aa1a1);window3(g,-3.7,2.7,-4.85,3.5,2.5);board(g,2.35,2.65,-4.8);table(g,0,-.85,4.2,1.3);solid(box(g,0,1.85,-1,1.8,1.15,.13,colors.ink),'monitor');box(g,0,1.85,-.9,1.65,1,.05,0x93a8a0);shelf(g,4.9,1.7,-4.7);plant(g,-5,-3.3,.7);lamp(g,-4.5,-3);door(g,-5.1,1.75,-4.81);decorateLocation(g,'studio')}
function buildCorridor(scene){
 const [x,z]=LOCATIONS.corridor,g=new THREE.Group();g.position.set(x,0,z);scene.add(g);tiledFloor(g,40,8,0x9a866e);
 box(g,0,4.5,-4,40,9,.2,0x53656a);box(g,0,2.65,-3.86,40,.1,.08,colors.gold);
 for(let x of [-15,0,15]){door(g,x,1.75,-3.85);framedPanel(g,x+2.4,2.8,-3.84,1.3,1.1,0xd8c7a8);}
 // Wall sconces provide corridor lighting without near-camera pendant tangencies.
 for(let x=-18;x<=18;x+=6)box(g,x,.02,3.2,4.2,.025,.07,colors.gold);
 plant(g,-18,2,.7);plant(g,18,2,.7);decorateLocation(g,'corridor');
}
function tree(g,x,z,s=1){cyl(g,x,1.4*s,z,.13*s,2.8*s,0x6d5548);for(let i=0;i<5;i++){let a=i*Math.PI*2/5;sphere(g,x+Math.cos(a)*.45*s,(2.8+(i%2)*.2)*s,z+Math.sin(a)*.4*s,.68*s,i%2?0x718b70:0x8b9c7b)}}
function buildOutdoor(scene,place){
 const [x,z]=LOCATIONS[place],g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 tiledFloor(g,12,11,place==='home'?0x987e6d:0xa5947a);
 if(place==='courtyard'){
  // The shared glazed facade connects this outdoor space to the office complex.
  // A low facade with open sky and cloud silhouettes distinguishes outdoors.
  box(g,0,6.55,-5.55,40,6.9,.2,0x94c8d4);
  box(g,0,2.45,-5.3,40,4.9,.2,0x82a99b);window3(g,-3,2.8,-5.15,4,3);window3(g,3,2.8,-5.15,4,3);box(g,0,2.65,-5.02,12,.1,.1,colors.gold);
  for(const x of [-4,0,4]){for(let i=-1;i<=1;i++){const cloud=sphere(g,x+i*.36,5.4+(i===0?.12:0),-5.34,.34,0xf7f0d9);cloud.scale.set(1.5,.58,.35)}}
  box(g,0,.06,-4.6,11,.12,.65,0x799d72);
  bench(g,3.3,-2.8);tree(g,-8,-2.5,1.1);plant(g,4.8,2,.8);
 }else if(place==='atrium'){
  walls(g,0x94b392,12,10);window3(g,-3.2,2.7,-4.85,3.7,2.6);window3(g,3.2,2.7,-4.85,3.7,2.6);tree(g,-4.3,-2.8,.9);tree(g,4.3,-2.8,.9);bench(g,0,-2.8);
 }else{
  walls(g,0xc78a7a,12,10);window3(g,-3.5,2.7,-4.85,3.5,2.5);framedPanel(g,2.3,2.8,-4.8,2.2,1.5,0xb69a7e);
  // Sofa in a home rather than another copy of the office.
  solid(box(g,0,.38,-2.5,4,.70,1.3,0x73554a),'sofa seat');solid(box(g,0,1.18,-3.03,4,.88,.3,0xa07c6b),'sofa back');table(g,3.8,.35,1.2,.8);plant(g,4.9,-3.4,.75);lamp(g,-3,-1);
 }
 decorateLocation(g,place);
}
export function buildWorld(scene){
 const sets={};
 for(const [name,build] of Object.entries({office:buildOffice,meeting:buildMeeting,studio:buildStudio,corridor:buildCorridor})) {const g=new THREE.Group();scene.add(g);build(g);sets[name]=g}
 for(const name of ['atrium','courtyard','home']) {const g=new THREE.Group();scene.add(g);buildOutdoor(g,name);sets[name]=g}
 scene.userData.sets=sets;
 const obstacles={};for(const [name,set] of Object.entries(sets)){obstacles[name]=[];set.traverse(o=>{if(o.userData.collision)obstacles[name].push(o)})}scene.userData.obstacles=obstacles;
 // Shared walkways physically link the corridor and the outdoor sets.
 box(scene,0,-.12,18,6,.24,8,0xa89377);box(scene,-7.5,-.12,21,15,.24,3,0xa89377);box(scene,10,-.12,24,20,.24,3,0xa89377);
 box(scene,0,-.27,10,150,.24,110,0x947c66);
 scene.background=new THREE.Color(0xb1a59a);
 const ambient=new THREE.HemisphereLight(0xffecd1,0x514449,2.1);scene.add(ambient);
 const key=new THREE.DirectionalLight(0xffe4bc,2.5);key.position.set(-15,20,14);scene.add(key);
 return scene;
}
