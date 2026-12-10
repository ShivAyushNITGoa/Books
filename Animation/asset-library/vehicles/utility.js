import * as THREE from '../../engine/vendor/three.module.js';
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness,flatShading:true});
/** Generic off-road jeep or dune buggy; local forward axis +Z. */
export function createUtilityVehicle(parent,{type='jeep',bodyColor=0x697c55,glassColor=0x9fc3c3,scale=1,roof=true}={}){
 if(!['jeep','buggy'].includes(type))throw new Error('Vehicle type must be jeep or buggy');
 const root=new THREE.Group();root.name='Utility '+type;root.scale.setScalar(scale);parent.add(root);
 const paint=mat(bodyColor),dark=mat(0x29332f),glass=mat(glassColor,.4),lamp=mat(0xebdda3,.5);
 const box=(m,x,y,z,w,h,d)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);root.add(o);return o;};
 box(paint,0,.95,0,2.8,.85,4.5);box(paint,0,1.7,-.45,2.5,.75,2.2);box(glass,0,1.72,.7,2.3,.62,.08);for(const side of[-1,1]){box(glass,side*1.28,1.7,-.45,.08,.6,1.7);box(lamp,side*.9,1.1,2.28,.38,.25,.08);}
 if(roof||type==='jeep')box(dark,0,2.15,-.45,2.7,.14,2.5);
 const wheels=[];for(const x of[-1,1])for(const z of[-1.5,1.5]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.32,12),dark);w.rotation.z=Math.PI/2;w.position.set(x, .48,z);root.add(w);wheels.push(w);}
 return{root,wheels,update(speed=0,dt=0){for(const w of wheels)w.rotation.x+=speed*dt/.48;},dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[paint,dark,glass,lamp])m.dispose();}};
}
