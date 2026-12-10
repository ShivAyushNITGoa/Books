import * as THREE from '../../engine/vendor/three.module.js';
const mat=(color,roughness=.85,metalness=.05)=>new THREE.MeshStandardMaterial({color,roughness,metalness,flatShading:true});
/** Portable VOC-era trade props: ledger, coin, cargo crate and barrel. */
export function createTradeLedger(parent,{position=[0,0,0],scale=1,woodColor=0x79523a,paperColor=0xf0d9a8,inkColor=0x263d44}={}){
 const root=new THREE.Group();root.position.fromArray(position);root.scale.setScalar(scale);parent.add(root);const wood=mat(woodColor),paper=mat(paperColor),ink=mat(inkColor);
 const box=(m,x,y,z,w,h,d)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);root.add(o);return o;};
 box(wood,0,.12,0,4.4,.24,3);for(const side of[-1,1]){box(paper,side*1.05,.25,0,2.08,.12,2.82);for(let row=0;row<10;row++){const z=-1.1+row*.23;box(ink,side*1.05,.315,z,1.7,.008,.014);for(let col=0;col<3;col++)box(ink,side*1.05-.65+col*.52,.32,z-.035,.22+((row+col)%3)*.08,.008,.025);}}
 box(ink,0,.32,0,.025,.02,2.8);return {root,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[wood,paper,ink])m.dispose();}};
}
export function createTradeCoin(parent,{position=[0,0,0],scale=1,color=0xe9b65c,edgeColor=0xf4e2be}={}){
 const root=new THREE.Group();root.position.fromArray(position);root.scale.setScalar(scale);parent.add(root);const gold=mat(color,.35,.5),edge=mat(edgeColor,.45,.25);
 const disk=new THREE.Mesh(new THREE.CylinderGeometry(.31,.31,.075,24),gold);disk.rotation.x=Math.PI/2;root.add(disk);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.245,.016,6,28),edge);ring.position.z=.045;root.add(ring);
 return {root,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());gold.dispose();edge.dispose();}};
}
export function createCargoCrate(parent,{position=[0,0,0],size=1,woodColor=0x79523a,bandColor=0xe9b65c}={}){
 if(!(size>0))throw new Error('Crate size must be positive');const root=new THREE.Group();root.position.fromArray(position);root.scale.setScalar(size);parent.add(root);const wood=mat(woodColor),band=mat(bandColor,.5,.25),dark=mat(0x263d44);
 const box=(m,x,y,z,w,h,d)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);root.add(o);return o;};
 box(wood,0,.4,0,.8,.8,.8);for(const z of[-.41,.41])for(const y of[.16,.64])box(band,0,y,z,.84,.045,.025);for(const x of[-.31,.31])box(dark,x,.4,0,.035,.8,.82);
 return {root,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[wood,band,dark])m.dispose();}};
}
export function createCargoBarrel(parent,{position=[0,0,0],scale=1,woodColor=0x79523a,hoopColor=0x263d44}={}){
 const root=new THREE.Group();root.position.fromArray(position);root.scale.setScalar(scale);parent.add(root);const wood=mat(woodColor),hoop=mat(hoopColor,.55,.35);
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.32,.29,.8,16),wood);body.position.y=.4;root.add(body);
 for(const y of[.12,.65]){const ring=new THREE.Mesh(new THREE.TorusGeometry(.315,.025,6,20),hoop);ring.rotation.x=Math.PI/2;ring.position.y=y;root.add(ring);}
 return {root,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());wood.dispose();hoop.dispose();}};
}
