import {TELEGRAPH_PORTS,routedCable} from './electrical.js';
import {T,group,box,tube,segment,tree,building,material,batch,label,C,pole,wire,curve,currentMarkers} from './common.js';
import {PLACES,TELEGRAPH_ROUTE,groundHeight,localToWorld} from './spatial.js';
import {seedRandom} from '../engine/math.js';
import {makeLandscape} from './landscape.js';
export const RESEARCH_APPROACH=[[10,0,80],[90,0,120],[190,0,170],[300,0,220],[360,0,255],[435,0,247]];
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
export function makeGeography(scene){
 const root=group(scene),fixed=group(root);
 const landscape=makeLandscape(scene);root.userData.landscape=landscape;
 const rural=TELEGRAPH_ROUTE.map(p=>[p[0]-8,0,p[2]]);road(fixed,rural,5,{color:0x777362,markings:false});
 // Boston and Portland are separate built-up towns connected through rural
 // coastline. Both branch off the SAME line/road, not one shared office.
 for(const name of ['boston','portland']){
  const origin=PLACES[name],town=group(fixed,[origin[0],0,origin[2]]);
  road(town,[[-38,0,18],[0,0,18],[32,0,18]],5,{color:0x77715f,markings:false});
  road(town,[[-28,0,18],[-28,0,-18],[-28,0,-40]],4,{color:0x77715f,markings:false});
  road(town,[[22,0,18],[22,0,-18],[22,0,-40]],4,{color:0x77715f,markings:false});
  road(town,[[-28,0,-28],[0,0,-28],[22,0,-28]],4,{color:0x77715f,markings:false});
  for(const x of [-38,-17,-7,4,13,32])for(const z of [-18,-38]){
   building(town,{x,z,w:5,h:3.4+(Math.abs(x)%3),d:5,color:x<0?0x98745d:0x786e5c});
   if(z===-38)tree(town,x+3,z-3,Math.abs(x)+z+100);
  }
 }
 const bridgePath=road(fixed,RESEARCH_APPROACH,7);
 for(let d=0;d<bridgePath.getLength();d+=24){const p=bridgePath.getPointAt(d/bridgePath.getLength());for(const dz of [-3.2,3.2])tube(fixed,0x7a8c87,[p.x,-1.2,p.z+dz],.32,2.8);}
 // Regional routes join all modern districts. Streets and substation feeder
 // corridor are continuous surfaces, not independent display plinths.
 // Each modern city now owns the SAME reserved street plan as its lots and
 // traffic. Regional link stops at the district, not through service buildings.
 for(const [name,p] of Object.entries(PLACES))if(name==='redhill'){
  const r=group(fixed,[p[0],0,p[2]]);
  if(['boston','portland','redhill'].includes(name)){
   road(r,[[-32,0,8],[0,0,8],[32,0,8]],5,{color:0x69685c,markings:false});
   for(const x of [-24,-16,16,24])building(r,{x,z:-14,w:5,h:4,d:5,color:x>0?0x95775e:0x766959});
  }
 }
 // Project detailed static regional geometry onto the same Earth sphere.
 // Sea already projected; all other objects get a local surface offset.
 fixed.updateMatrixWorld(true);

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
  if(i===0)a.fromArray(localToWorld('boston',TELEGRAPH_PORTS.entry));if(i===samples.length-2)b.fromArray(localToWorld('portland',TELEGRAPH_PORTS.entry));
  if(i===0||i===samples.length-2){
   const from=a.toArray(),to=b.toArray(),enter=i!==0,terminal=enter?to:from;
   const neck=[terminal[0],terminal[1],terminal[2]-1.4],riser=[terminal[0],terminal[1]+.4,terminal[2]-2.0];
   const pts=enter?[from,[(from[0]+riser[0])/2,5.2+groundHeight(from[0],from[2]),(from[2]+riser[2])/2],riser,neck,to]:[from,neck,riser,[(to[0]+riser[0])/2,5.2+groundHeight(to[0],to[2]),(to[2]+riser[2])/2],to];
   paths.push(routedCable(fixed,pts,0x29312d,.032,.5).curve);
  }else paths.push(wire(fixed,a.toArray(),b.toArray(),0x29312d,.42,.032).curve);
 }
 batch(fixed);
 const flow=paths.map(p=>currentMarkers(fixed,p,C.cyan,2,.07));
 return {root:fixed,route,paths,update(t){flow.forEach(f=>f(t));}};
}
