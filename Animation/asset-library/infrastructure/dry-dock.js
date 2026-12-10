import * as THREE from '../../engine/vendor/three.module.js';
const mat=(c,r=.8,m=.1)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const box=(p,m,pos,size)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(...size),m);o.position.fromArray(pos);p.add(o);return o;};
const rod=(p,m,a,b,r=.06)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),8),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());p.add(o);return o;};
/** Parametric excavated dry dock with hinged gate, access ladders and quay fittings. */
export function createDryDock(parent,{position=[0,0,0],length=100,width=32,depth=8,wallThickness=1.8,wallColor=0xb5b19c,metalColor=0x596a68,gateAngle=0,fenderSpacing=12,bollardSpacing=18}={}) {
 if(![length,width,depth,wallThickness,fenderSpacing,bollardSpacing].every(Number.isFinite)||length<12||width<8||depth<2||wallThickness<=0||fenderSpacing<=0||bollardSpacing<=0)throw Error('Invalid dry dock dimensions');
 const root=new THREE.Group();root.name='Modular dry dock';root.position.fromArray(position);parent.add(root);const stone=mat(wallColor,.9),metal=mat(metalColor,.52,.48),rubber=mat(0x343b3a,.92);
 box(root,stone,[0,-depth-wallThickness/2,0],[width+2*wallThickness,wallThickness,length+2*wallThickness]);
 for(const s of[-1,1])box(root,stone,[s*(width/2+wallThickness/2),-depth/2,0],[wallThickness,depth,length+2*wallThickness]);
 box(root,stone,[0,-depth/2,-(length/2+wallThickness/2)],[width+2*wallThickness,depth,wallThickness]);
 const gatePivot=new THREE.Group();gatePivot.position.set(-width/2,-depth/2,length/2);root.add(gatePivot);box(gatePivot,metal,[width/2,0,0],[width,depth,.55]);
 for(let x=-width/2+1;x<width/2;x+=Math.max(2,width/10))rod(gatePivot,metal,[x,-depth/2+.4,.3],[x,depth/2-.4,.3],.045);
 const ladders=[];for(const s of[-1,1])for(const z of[-length*.35,length*.35]){const x=s*(width/2-.22),r=[];for(let i=0;i<7;i++){const y=-depth+i*depth/6;r.push(rod(root,metal,[x-.32,y,z],[x+.32,y,z],.035));}rod(root,metal,[x-.32,-depth,z],[x-.32,.5,z],.04);rod(root,metal,[x+.32,-depth,z],[x+.32,.5,z],.04);ladders.push(r);}
 const fenders=[],bollards=[];for(const s of[-1,1]){for(let z=-length/2+fenderSpacing/2;z<length/2;z+=fenderSpacing)fenders.push(box(root,rubber,[s*(width/2-.16),-depth*.45,z],[.38,Math.min(2.4,depth*.38),1.5]));for(let z=-length/2+bollardSpacing/2;z<length/2;z+=bollardSpacing){const g=new THREE.Group();g.position.set(s*(width/2+wallThickness*.65),.15,z);root.add(g);const stem=new THREE.Mesh(new THREE.CylinderGeometry(.18,.24,.65,12),metal);stem.position.y=.32;g.add(stem);const cap=new THREE.Mesh(new THREE.CylinderGeometry(.31,.31,.13,12),metal);cap.position.y=.68;g.add(cap);bollards.push(g);}}
 function setGateAngle(a){if(!Number.isFinite(a))throw Error('Gate angle must be finite');gatePivot.rotation.y=Math.max(0,Math.min(Math.PI/2,a));return gatePivot.rotation.y;}setGateAngle(gateAngle);
 return{root,gatePivot,fenders,bollards,ladders,setGateAngle,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[stone,metal,rubber])m.dispose();}};
}