import * as THREE from '../../engine/vendor/three.module.js';
const mat=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
function box(p,m,pos,size){const o=new THREE.Mesh(new THREE.BoxGeometry(...size),m);o.position.set(...pos);p.add(o);return o;}
/** Modular railway platform kit: platform, rails, sleepers, canopy supports and benches. */
export function createRailwayPlatform(parent,{length=30,width=5,platformHeight=.45,railGauge=1.435,sleepers=48,canopy=true}={}){
 const root=new THREE.Group();root.name='Reusable railway platform';parent.add(root);
 const stone=mat(0x858d89),brick=mat(0x874f49),steel=mat(0x4e6268,.42,.65),timber=mat(0x76583b),roof=mat(0x43575b);
 box(root,stone,[0,platformHeight/2,0],[length,platformHeight,width]);
 for(const side of[-1,1]){box(root,steel,[0,.12,side*railGauge/2],[length,.24,.12]);box(root,steel,[0,.12,side*railGauge/2+railGauge],[length,.24,.12]);}
 for(let i=0;i<sleepers;i++){const x=-length/2+length*(i+.5)/sleepers;box(root,timber,[x,.08,railGauge/2+railGauge/2],[.48,.16,railGauge+1.1]);}
 for(const x of[-length*.46,length*.46])box(root,brick,[x,platformHeight+1.7,0],[.35,3.4,width*.9]);
 if(canopy){for(let x=-length*.45;x<=length*.45;x+=length/6)for(const z of[-width*.42,width*.42])box(root,steel,[x,3,z],[.14,5.1,.14]);box(root,roof,[0,5.6,0],[length*.96,.25,width]);}
 for(const x of[-length*.2,length*.2]){box(root,timber,[x,platformHeight+.55,0],[2,.14,.55]);for(const z of[-.22,.22])box(root,steel,[x,platformHeight+.28,z],[.1,.55,.1]);}
 return{root,dispose(){root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}};
}
