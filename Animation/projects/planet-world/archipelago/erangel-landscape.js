import * as T from '../assets/vendor/three.module.js';
import {heightAt} from './world.js';
import {rectCollider} from './collision.js';
import {ERANGEL_RIDGE,ERANGEL_POND,ERANGEL_GEOGRAPHY} from './erangel-geography.js';

// Authored natural scenery. Each solid trunk or rock has a matching collider;
// reeds are deliberately decorative. All coordinates share the terrain height function.
export function createErangelLandscape(parent){
 const group=new T.Group(),colliders=[];parent.add(group);
 const mats={stone:new T.MeshStandardMaterial({color:'#7c8580',roughness:1,flatShading:true}),bark:new T.MeshStandardMaterial({color:'#695746',roughness:1}),birch:new T.MeshStandardMaterial({color:'#dfdfcb',roughness:1}),pine:new T.MeshStandardMaterial({color:'#335d4b',roughness:1,flatShading:true}),leaf:new T.MeshStandardMaterial({color:'#80a565',roughness:1,flatShading:true}),reed:new T.MeshStandardMaterial({color:'#a09d5d',roughness:1}),chalk:new T.MeshStandardMaterial({color:'#d9d6be',roughness:1,flatShading:true}),moss:new T.MeshStandardMaterial({color:'#657c57',roughness:1,flatShading:true}),fern:new T.MeshStandardMaterial({color:'#43815c',roughness:1,flatShading:true}),gold:new T.MeshStandardMaterial({color:'#eac25f',roughness:1}),violet:new T.MeshStandardMaterial({color:'#ad8cbb',roughness:1}),boat:new T.MeshStandardMaterial({color:'#9e553d',roughness:1,flatShading:true}),boatBlue:new T.MeshStandardMaterial({color:'#557d88',roughness:1,flatShading:true})};
 const rockGeo=new T.DodecahedronGeometry(1,0),trunkGeo=new T.CylinderGeometry(.6,.8,1,6),pineGeo=new T.ConeGeometry(1,1,7),leafGeo=new T.IcosahedronGeometry(1,0),reedGeo=new T.CylinderGeometry(.08,.12,1,4);
 let activeLandmark='';
 function mesh(geo,mat,x,z,y,sx,sy,sz,rotation=0){const m=new T.Mesh(geo,mat);m.userData.landmark=activeLandmark;m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=rotation;group.add(m);}
 function rock(x,z,s){const y=heightAt(x,z);if(y<2)return;mesh(rockGeo,mats.stone,x,z,y+s*.45,s*1.4,s,s, x*.02);colliders.push({x,z,radius:s*.9});}
 function tree(x,z,birch=false,h=16){const y=heightAt(x,z);if(y<2)return;mesh(trunkGeo,birch?mats.birch:mats.bark,x,z,y+h*.29,1,h*.58,1);mesh(birch?leafGeo:pineGeo,birch?mats.leaf:mats.pine,x,z,y+h*.72,h*.25,h*(birch?.20:.64),h*.25);colliders.push({x,z,radius:.8});}
 activeLandmark='nature:erangel:ridge';
 // A broken arc of tall conifers and exposed stone frames a clear ridge viewpoint.
 for(let i=0;i<16;i++){const a=i*Math.PI*2/16,r=45+(i%3)*17;tree(ERANGEL_RIDGE.x+Math.cos(a)*r,ERANGEL_RIDGE.z+Math.sin(a)*r,false,16+(i%4)*3);}
 for(const [dx,dz,s] of [[-24,-15,5],[-30,-10,3],[27,-30,4],[40,18,3],[-42,27,4]])rock(ERANGEL_RIDGE.x+dx,ERANGEL_RIDGE.z+dz,s);
 activeLandmark='nature:erangel:pond';
 // Pale birches and fine reeds ring the shore, leaving the eastern viewing bank clear.
 for(let i=0;i<20;i++){const a=i*Math.PI*2/20,r=95+(i%3)*7;if(Math.cos(a)>.82)continue;tree(ERANGEL_POND.x+Math.cos(a)*r,ERANGEL_POND.z+Math.sin(a)*r,true,12+(i%4)*2);}
 for(let i=0;i<48;i++){const a=i*Math.PI*2/48,r=62+(i%4)*4,x=ERANGEL_POND.x+Math.cos(a)*r,z=ERANGEL_POND.z+Math.sin(a)*r,y=heightAt(x,z);if(y>1)mesh(reedGeo,mats.reed,x,z,y+1.4,.6,2.8,.6);}
 activeLandmark='nature:erangel:headland';
 // Sea-facing stone outcrops make the exposed western headland recognizable.
 const byId=id=>ERANGEL_GEOGRAPHY.find(p=>p.id===`nature:erangel:${id}`);
 const head=byId('headland');for(const [dx,dz,s] of [[-36,-14,8],[-45,5,6],[-30,23,5],[-12,-34,4],[20,-39,5],[30,25,4],[-5,40,3]])rock(head.x+dx,head.z+dz,s);
 activeLandmark='nature:erangel:stone-arch';
 // Northern stone arch: two grounded solid piers support a high open span.
 const arch=byId('stone-arch'),az=arch.z+35;
 for(const dx of [-10,10]){const x=arch.x+dx,y=heightAt(x,az);mesh(rockGeo,mats.stone,x,az,y+6,5,8,4,dx*.02);colliders.push({x,z:az,radius:4.4});}
 const archY=Math.max(heightAt(arch.x-10,az),heightAt(arch.x+10,az));mesh(rockGeo,mats.stone,arch.x,az,archY+13,15,4,4);
 for(const [dx,dz,size] of [[-32,20,5],[32,22,6],[-40,48,4],[34,55,3]])rock(arch.x+dx,arch.z+dz,size);
 activeLandmark='nature:erangel:chalk-bluff';
 // Pale, stratified outcrops follow the existing eastern coastal slope.
 const bluff=byId('chalk-bluff');
 for(const [dx,dz,sx,sy,sz] of [[39,-30,9,13,8],[52,-10,10,16,9],[56,15,11,18,9],[46,40,10,12,8],[23,50,6,8,7]]){const x=bluff.x+dx,z=bluff.z+dz,y=heightAt(x,z);if(y<2)continue;mesh(rockGeo,mats.chalk,x,z,y+sy*.35,sx,sy,sz,.3);colliders.push({x,z,radius:sx*.72});}
 activeLandmark='nature:erangel:flower-meadow';
 // Deterministic flower clusters, batched as lightweight decorative instances.
 const meadow=byId('flower-meadow'),flowerGeo=new T.IcosahedronGeometry(1,0),dummy=new T.Object3D();
 for(const [material,phase] of [[mats.gold,0],[mats.violet,1]]){const flowers=new T.InstancedMesh(flowerGeo,material,100);for(let i=0;i<100;i++){const a=i*2.399+phase,r=16+Math.sqrt(i/100)*70,x=meadow.x+Math.cos(a)*r,z=meadow.z+Math.sin(a)*r;dummy.position.set(x,heightAt(x,z)+.8,z);dummy.scale.set(1.05,.65,1.05);dummy.updateMatrix();flowers.setMatrixAt(i,dummy.matrix);}flowers.computeBoundingSphere();flowers.userData.landmark=meadow.id;group.add(flowers);}
 activeLandmark='nature:erangel:fern-grove';
 // Broadleaf canopy and low ferns create a cool sheltered woodland clearing.
 const grove=byId('fern-grove');
 for(let i=0;i<14;i++){const a=i*Math.PI*2/14,r=45+(i%3)*13;tree(grove.x+Math.cos(a)*r,grove.z+Math.sin(a)*r,true,13+(i%4)*2);}
 for(const [dx,dz,s] of [[-24,-15,4],[30,-25,4],[-35,22,3],[26,32,3]]){const x=grove.x+dx,z=grove.z+dz,y=heightAt(x,z);mesh(rockGeo,mats.moss,x,z,y+s*.45,s*1.4,s,s);colliders.push({x,z,radius:s*.9});}
 const fernGeo=new T.ConeGeometry(1,1,5);for(let i=0;i<45;i++){const a=i*2.399,r=15+Math.sqrt(i/45)*63,x=grove.x+Math.cos(a)*r,z=grove.z+Math.sin(a)*r,y=heightAt(x,z);if(y>2)mesh(fernGeo,mats.fern,x,z,y+1.1,1.6,2.2,1.6,a);}
 activeLandmark='nature:erangel:mountain';
 // A high rocky summit, with a clear destination and conifers on its lower slopes.
 const mountain=byId('mountain');
 for(let i=0;i<18;i++){const a=i*Math.PI*2/18,r=90+(i%3)*12;tree(mountain.x+Math.cos(a)*r,mountain.z+Math.sin(a)*r,false,13+(i%4)*2);}
 for(const [dx,dz,s] of [[-25,-18,6],[25,-22,7],[-34,22,5],[32,25,5],[0,39,4]])rock(mountain.x+dx,mountain.z+dz,s);
 activeLandmark='nature:erangel:river';
 // Willow-like trees, river stones and reeds mark the accessible southern bank.
 const river=byId('river');
 for(const [dx,dz,h] of [[-58,5,14],[-36,-2,16],[36,6,15],[72,8,13]])tree(river.x+dx,river.z+dz,true,h);
 for(const [dx,dz,s] of [[-20,0,3],[25,17,4],[55,-5,3]])rock(river.x+dx,river.z+dz,s);
 for(let i=0;i<24;i++){const x=river.x-72+i*6,z=river.z-18+(i%3)*2,y=heightAt(x,z);if(y>2)mesh(reedGeo,mats.reed,x,z,y+1,.7,2,.7);}
 activeLandmark='nature:erangel:beach';
 // Beached rowboats are scenery only; the existing player boat remains at the pier.
 const beach=byId('beach'),hullGeo=new T.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2),plankGeo=new T.BoxGeometry(1,1,1);
 for(const [dx,dz,material,angle] of [[25,12,mats.boat,.25],[-35,22,mats.boatBlue,-.3]]){const x=beach.x+dx,z=beach.z+dz,y=heightAt(x,z);const hull=new T.Mesh(hullGeo,material);hull.position.set(x,y+1.1,z);hull.scale.set(5,1.15,2.3);hull.rotation.set(Math.PI,angle,0);hull.userData.landmark=activeLandmark;hull.userData.sceneryBoat=true;group.add(hull);mesh(plankGeo,mats.bark,x,z,y+1.12,2,.2,3.4,angle);colliders.push({...rectCollider(x,z,10,4.6,angle),kind:'scenery-boat'});}
 for(const [dx,dz] of [[-22,-8],[20,-12],[0,30]]){const x=beach.x+dx,z=beach.z+dz,y=heightAt(x,z);mesh(plankGeo,mats.bark,x,z,y+.35,4,.5,.5,.4);colliders.push({...rectCollider(x,z,4,.5,.4),kind:'log'});}
 activeLandmark='nature:erangel:rock-field';
 // Tall isolated granite towers stand out against the eastern skyline.
 const stones=byId('rock-field');
 for(const [dx,dz,sx,sy,sz] of [[-24,-22,6,18,6],[30,-18,7,24,6],[36,22,9,17,7],[-30,28,8,20,7],[5,43,5,13,6]]){const x=stones.x+dx,z=stones.z+dz,y=heightAt(x,z);mesh(rockGeo,mats.stone,x,z,y+sy*.45,sx,sy,sz,dx*.02);colliders.push({x,z,radius:sx*.8});}
 for(const [dx,dz,s] of [[-50,0,4],[53,0,5],[-8,-45,4]])rock(stones.x+dx,stones.z+dz,s);
 return {group,colliders};
}
