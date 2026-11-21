import {T,group,box,tube,segment,tree,building,material,batch,label,C,pole,wire,curve,currentMarkers} from './common.js';
import {PLACES,TELEGRAPH_ROUTE,groundHeight,localToWorld} from './spatial.js';
import {seedRandom} from '../engine/math.js';
export function road(parent,points,width=7,{color=0x34434a,markings=true}={}){
 const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),n=Math.ceil(path.getLength()/2),verts=[],indices=[];
 for(let i=0;i<=n;i++){
  const p=path.getPointAt(i/n),v=path.getTangentAt(i/n),normal=new T.Vector3(-v.z,0,v.x).normalize();
  for(const side of [-1,1])verts.push(p.x+normal.x*width/2*side,.012,p.z+normal.z*width/2*side);
  if(i<n){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:1}));mesh.userData.surface=true;parent.add(mesh);
 if(markings)for(let d=0;d<path.getLength();d+=7){const u=d/path.getLength(),p=path.getPointAt(u),v=path.getTangentAt(u);const m=box(parent,0xc8bea0,[p.x,.023,p.z],[2.3,.016,.09]);m.rotation.y=Math.atan2(-v.z,v.x);}
 return path;
}
function land(parent,points,color){
 const shape=new T.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
 const raw=new T.ShapeGeometry(shape).toNonIndexed(),coords=raw.attributes.position,verts=[];
 function tri(a,b,c){
  const max=Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a));
  if(max>100){const ab=a.clone().add(b).multiplyScalar(.5),bc=b.clone().add(c).multiplyScalar(.5),ca=c.clone().add(a).multiplyScalar(.5);tri(a,ab,ca);tri(ab,b,bc);tri(ca,bc,c);tri(ab,bc,ca);}
  else for(const p of [a,b,c])verts.push(p.x,groundHeight(p.x,-p.y)-.1,-p.y);
 }
 for(let i=0;i<coords.count;i+=3)tri(new T.Vector3().fromBufferAttribute(coords,i),new T.Vector3().fromBufferAttribute(coords,i+1),new T.Vector3().fromBufferAttribute(coords,i+2));
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,material(color));mesh.userData.projected=true;parent.add(mesh);raw.dispose();
}
export function makeGeography(scene){
 const root=group(scene),fixed=group(root);
 const seaGeo=new T.PlaneGeometry(6500,4800,65,48);seaGeo.rotateX(-Math.PI/2);seaGeo.translate(450,0,0);
 const sa=seaGeo.attributes.position;for(let i=0;i<sa.count;i++)sa.setY(i,groundHeight(sa.getX(i),sa.getZ(i))-1.2);
 seaGeo.computeVertexNormals();fixed.add(new T.Mesh(seaGeo,material(0x123345)));
 // A continuous New England coastline with actual rural separation, not tiles.
 land(fixed,[[-900,-1100],[0,-1100],[135,-430],[125,-280],[90,-170],[42,-65],[35,20],[8,115],[-120,190],[-900,300]],0x354c43);
 land(fixed,[[270,-130],[430,-200],[650,-210],[850,-140],[930,80],[900,280],[780,480],[580,530],[370,490],[260,300],[260,50]],0x40574b);
 land(fixed,[[1180,-950],[1850,-970],[1900,-250],[1500,-150],[1200,-370]],0x43584a);
 land(fixed,[[-750,320],[-220,330],[-160,900],[-730,960]],0x4c5c49);
 const coast=[[-15,0,160],[25,0,20],[38,0,-60],[88,0,-168],[122,0,-278],[135,0,-430]];
 const shore=curve(fixed,coast.map(p=>[p[0],-.04,p[2]]),0x8a987b,.35);
 const rural=TELEGRAPH_ROUTE.map(p=>[p[0]-8,0,p[2]]);road(fixed,rural,5,{color:0x777362,markings:false});
 const rng=seedRandom(1859);
 for(let i=0;i<150;i++){
  const z=-30-rng()*250,x=-75+rng()*95;
  // Keep vegetation off the modeled line and road corridor.
  if(x<-25||x>75)tree(fixed,x,z,i+1);
 }
 for(const [x,z] of [[-25,-72],[-10,-140],[20,-218],[55,-255]]){
  building(fixed,{x:x-10,z:z-8,w:5,h:3.5,d:4,color:0x866b52});
  box(fixed,0x65724b,[x-18,-.035,z-15],[18,.08,12]);
 }
 // Boston and Portland are separate built-up towns connected through rural
 // coastline. Both branch off the SAME line/road, not one shared office.
 for(const name of ['boston','portland']){
  const origin=PLACES[name],town=group(fixed,[origin[0],0,origin[2]]);
  road(town,[[-38,0,10],[0,0,10],[32,0,10]],5,{color:0x77715f,markings:false});
  road(town,[[-28,0,10],[-28,0,-18],[-28,0,-40]],4,{color:0x77715f,markings:false});
  road(town,[[22,0,10],[22,0,-18],[22,0,-40]],4,{color:0x77715f,markings:false});
  road(town,[[-28,0,-28],[0,0,-28],[22,0,-28]],4,{color:0x77715f,markings:false});
  for(const x of [-38,-17,-7,4,13,32])for(const z of [-18,-38]){
   building(town,{x,z,w:5,h:3.4+(Math.abs(x)%3),d:5,color:x<0?0x98745d:0x786e5c});
   if(z===-38)tree(town,x+3,z-3,Math.abs(x)+z+100);
  }
 }
 const bridgePath=road(fixed,[[10,0,80],[90,0,120],[190,0,170],[300,0,220],[435,0,225]],7);
 for(let d=0;d<bridgePath.getLength();d+=24){const p=bridgePath.getPointAt(d/bridgePath.getLength());for(const dz of [-3.2,3.2])tube(fixed,0x7a8c87,[p.x,-1.2,p.z+dz],.32,2.8);}
 // Regional routes join all modern districts. Streets and substation feeder
 // corridor are continuous surfaces, not independent display plinths.
 const city=group(fixed,[PLACES.city[0],0,PLACES.city[2]]);
 road(city,[[-125,0,0],[-70,0,0],[0,0,0],[70,0,0],[110,0,0]],8);
 road(city,[[30,0,-100],[30,0,-50],[30,0,0],[30,0,80]],7);
 road(city,[[-125,0,45],[-80,0,45],[-20,0,45],[30,0,45]],7);
 road(city,[[-118,0,-70],[-118,0,-20],[-118,0,0]],6);
 road(city,[[-70,0,-70],[-70,0,-30],[-70,0,0]],6);
 for(const [name,p] of Object.entries(PLACES))if(name!=='space'){
  const r=group(fixed,[p[0],0,p[2]]);
  if(['boston','portland','redhill'].includes(name)){
   road(r,[[-32,0,8],[0,0,8],[32,0,8]],5,{color:0x69685c,markings:false});
   for(const x of [-24,-16,16,24])building(r,{x,z:-14,w:5,h:4,d:5,color:x>0?0x95775e:0x766959});
  }
 }
 // Project detailed static regional geometry onto the same Earth sphere.
 // Sea already projected; all other objects get a local surface offset.
 fixed.updateMatrixWorld(true);
 for(const child of [...fixed.children])if(child.geometry===seaGeo)child.userData.projected=true;
 fixed.traverse(o=>{if(!o.isMesh||o.userData.projected)return;
  if(o.userData.surface){const a=o.geometry.attributes.position;
   for(let i=0;i<a.count;i++){const p=o.localToWorld(new T.Vector3().fromBufferAttribute(a,i));a.setY(i,a.getY(i)+groundHeight(p.x,p.z));}a.needsUpdate=true;o.geometry.computeVertexNormals();
  }else{const p=o.getWorldPosition(new T.Vector3());o.position.y+=groundHeight(p.x,p.z);}
 });
 // Preserve regional bounds: merging towns across an ocean defeats frustum
 // culling and wastes most of the software renderer on off-screen geometry.
 for(const child of [...fixed.children])if(child.isGroup)batch(child);return root;
}
export function makeRegionalLine(scene){
 const fixed=group(scene),route=new T.CatmullRomCurve3(TELEGRAPH_ROUTE.map(p=>new T.Vector3(...p))),samples=route.getSpacedPoints(28),paths=[];
 for(let i=1;i<samples.length-1;i++){
  const p=samples[i];const poleRoot=group(fixed,[0,groundHeight(p.x,p.z),0]);pole(poleRoot,p.x-.5,p.z,5.7); // +.5 insulator tip exactly y=6.02
 }
 // Entrance endpoints are on the equipment's own drop cable, not dangling.
 for(let i=0;i<samples.length-1;i++){
  const a=samples[i],b=samples[i+1];a.y=6.02+groundHeight(a.x,a.z);b.y=6.02+groundHeight(b.x,b.z);
  if(i===0)a.fromArray(localToWorld('boston',[-2.4,5,-2]));if(i===samples.length-2)b.fromArray(localToWorld('portland',[-2.4,5,-2]));
  paths.push(wire(fixed,a.toArray(),b.toArray(),0x29312d,.42,.032).curve);
 }
 batch(fixed);
 const flow=paths.map(p=>currentMarkers(fixed,p,C.cyan,2,.07));
 return {root:fixed,route,paths,update(t){flow.forEach(f=>f(t));}};
}
