import * as THREE from '../../engine/vendor/three.module.js';
import {batchStaticMeshes} from '../compat/legacy/src/batching.js';
/** Compact GNSS-style satellite with solar wings, antenna dish and service bus. */
export function createSatellite(parent,{position=[0,0,0],scale=1,bodyColor=0xc6b78c,panelColor=0x204f82,frameColor=0xb3bfc6,antennaColor=0xe0d8be}={}){
 const root=new THREE.Group();root.name='Reusable solar-panel satellite';root.position.fromArray(position);root.scale.setScalar(scale);parent.add(root);
 const fixed=new THREE.Group();root.add(fixed);
 const mat=(color,roughness=.7,metalness=.15)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const body=mat(bodyColor),panel=mat(panelColor,.42,.45),frame=mat(frameColor,.55,.6),antenna=mat(antennaColor,.85,.1),gold=mat(0xffc278,.5,.35);
 const box=(m,p,s)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(...s),m);o.position.fromArray(p);fixed.add(o);return o;};
 const segment=(m,a,b,r)=>{const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),d=q.clone().sub(p),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),8),m);o.position.copy(p).add(q).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());fixed.add(o);return o;};
 const dishPivot=new THREE.Group();dishPivot.position.set(0,.3,1);fixed.add(dishPivot);
 box(body,[0,0,0],[1.4,1.3,1.3]);
 for(const side of[-1,1]){segment(frame,[side*.5,0,0],[side*4,0,0],.045);box(panel,[side*2.9,0,0],[3.2,.09,2]);for(let a=-1;a<=1;a+=.5)box(frame,[side*2.9+a,.052,0],[.018,.009,1.95]);for(let b=-.8;b<=.8;b+=.4)box(frame,[side*2.9,.053,b],[3.15,.009,.018]);}
 const dish=new THREE.Mesh(new THREE.SphereGeometry(.65,16,10,0,Math.PI*2,0,Math.PI/2),antenna);dish.scale.z=.25;dish.rotation.x=.2;dishPivot.add(dish);
 segment(frame,[0,0,0],[0,0,.7],.018);const feed=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),gold);feed.position.set(0,0,.7);dishPivot.add(feed);
 for(const x of[-.4,.4])segment(frame,[x,.5,0],[x,2,0],.018);
 batchStaticMeshes(fixed);
 return{root,dishPivot,update(time){dishPivot.rotation.y=Math.sin(time*.2)*.12;},dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[body,panel,frame,antenna,gold])m.dispose();}};
}
