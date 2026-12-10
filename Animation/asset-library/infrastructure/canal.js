import * as THREE from '../../engine/vendor/three.module.js';
const mat=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
/** Build connected open canal branches from caller-owned XZ polylines. */
export function createCanalNetwork(parent,{paths=[],width=2,depth=.55,liningColor=0x9c967f,waterColor=0x4d8290,waterLevel=.18,segments=12}={}){
 if(!Array.isArray(paths)||paths.some(p=>!Array.isArray(p)||p.length<2))throw new Error('Each canal path needs at least two [x,z] points');
 if(!(width>0&&depth>0))throw new Error('Canal width and depth must be positive');
 const root=new THREE.Group();root.name='Reusable canal network';parent.add(root);const lining=mat(liningColor),water=mat(waterColor,.24),channels=[];
 for(const path of paths){const pts=path.map(p=>new THREE.Vector3(p[0],0,p[1]));const curve=new THREE.CatmullRomCurve3(pts);const samples=Math.max(segments,path.length*4),vertices=[],indices=[];
  for(let i=0;i<=samples;i++){const u=i/samples,p=curve.getPoint(u),t=curve.getTangent(u),n=new THREE.Vector3(-t.z,0,t.x).normalize();for(const side of[-1,1])vertices.push(p.x+n.x*width*side/2,-depth,p.z+n.z*width*side/2);}
  for(let i=0;i<samples;i++){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();const bed=new THREE.Mesh(g,lining);root.add(bed);
  const surface=new THREE.Mesh(new THREE.BufferGeometry(),water);surface.geometry.copy(g);surface.position.y=waterLevel+depth;surface.scale.set(.94,1,.94);root.add(surface);channels.push({bed,surface,curve});
 }
 return{root,channels,setWaterLevel(y){for(const c of channels)c.surface.position.y=y+depth;},dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());lining.dispose();water.dispose();}};
}
/** Optional handwheel control attached to a caller-specified gate pivot. */
export function createGateHandwheel(parent,{radius=.42,tube=.04,color=0x9a704b}={}){const root=new THREE.Group();parent.add(root);const m=mat(color,.55),ring=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,8,24),m);root.add(ring);for(let i=0;i<4;i++){const a=i*Math.PI/2,bar=new THREE.Mesh(new THREE.CylinderGeometry(tube*.5,tube*.5,radius,6),m);bar.position.set(Math.cos(a)*radius/2,Math.sin(a)*radius/2,0);bar.rotation.z=-a;root.add(bar);}const hub=new THREE.Mesh(new THREE.CylinderGeometry(tube*1.4,tube*1.4,tube*2,12),m);hub.rotation.x=Math.PI/2;root.add(hub);return{root,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());m.dispose();}};}
