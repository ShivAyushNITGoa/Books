import * as THREE from '../../engine/vendor/three.module.js';
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.9,flatShading:true});
/** Generic horse-drawn utility cart. update(distance,time) is absolute and story-free. */
export function createHorseCart(parent,{horseColor=0x836044,coatColor=0x79583d,cartColor=0x8c6949,wheelRadius=.46,scale=1}={}){
 if(!(wheelRadius>0&&scale>0))throw new Error('Invalid horse-cart dimensions');
 const root=new THREE.Group();root.scale.setScalar(scale);parent.add(root);
 const horse=mat(horseColor),coat=mat(coatColor),wood=mat(cartColor),dark=mat(0x39372f),iron=mat(0x514733);
 const box=(p,m,pos,size)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(...size),m);o.position.set(...pos);p.add(o);return o;};
 const ball=(p,m,pos,size)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),m);o.position.set(...pos);o.scale.set(...size);p.add(o);return o;};
 const segment=(p,m,a,b,r)=>{const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),7),m);o.position.fromArray(a).addScaledVector(v,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());p.add(o);return o;};
 const body=new THREE.Group();root.add(body);ball(body,horse,[0,1.25,0],[.38,.48,.85]);ball(body,horse,[0,1.68,.64],[.25,.52,.28]);ball(body,horse,[0,2.03,.81],[.24,.31,.32]);ball(body,dark,[0,1.96,1.07],[.23,.18,.26]);
 for(const x of[-.16,.16]){ball(body,dark,[x,2.29,.69],[.07,.2,.065]);ball(body,dark,[x*1.44,2.1,.89],[.021,.026,.018]);}
 const legs=[];for(const x of[-.23,.23])for(const z of[-.52,.52]){const pivot=new THREE.Group();pivot.position.set(x,1.13,z);body.add(pivot);segment(pivot,horse,[0,0,0],[0,-.55,.05],.065);segment(pivot,horse,[0,-.55,.05],[0,-1.02,.1],.052);ball(pivot,dark,[0,-1.03,.12],[.09,.1,.12]);legs.push(pivot);}
 segment(body,dark,[0,1.45,-.73],[0,.85,-1.15],.055);
 const cart=new THREE.Group();cart.position.set(0,0,-2.2);root.add(cart);box(cart,wood,[0,.7,0],[1.55,.16,2.2]);for(const x of[-.72,.72])box(cart,coat,[x,1,0],[.1,.48,2.2]);
 const wheels=[];for(const x of[-.88,.88])for(const z of[-.7,.7]){const w=new THREE.Mesh(new THREE.TorusGeometry(wheelRadius,.055,6,24),iron);w.rotation.y=Math.PI/2;w.position.set(x,.47,z);cart.add(w);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;segment(cart,wood,[x,.47,z],[x,.47+Math.sin(a)*wheelRadius*.9,z+Math.cos(a)*wheelRadius*.9],.018);}wheels.push(w);}
 for(const x of[-.45,.45])segment(root,iron,[x,.85,-2],[x,1,.3],.035);
 return {root,horse:body,cart,wheels,legs,update(distance,time=0){if(!Number.isFinite(distance)||!Number.isFinite(time))throw new Error('Distance and time must be finite');wheels.forEach(w=>{w.rotation.x=distance/wheelRadius;});legs.forEach((leg,i)=>{leg.rotation.x=Math.sin(time*7+(i%2)*Math.PI)*.32;leg.rotation.z=Math.sin(time*7+Math.floor(i/2)*Math.PI)*.08;});body.position.y=Math.abs(Math.sin(time*7))*.035;},dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[horse,coat,wood,dark,iron])m.dispose();}};
}
