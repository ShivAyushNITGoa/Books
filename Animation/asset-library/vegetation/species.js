import * as THREE from '../../engine/vendor/three.module.js';
const TYPES=['conifer','fir','broadleaf','birch','acacia','sapling','snag'];
/** Build a reusable low-poly tree species prefab; caller owns placement and instancing. */
export function createTreeSpecies(type='broadleaf',{height=1,foliageColor=0x55764b,barkColor=0x756346,detail=1}={}){
 if(!TYPES.includes(type))throw new Error('Unknown tree species: '+type);
 const root=new THREE.Group();root.name='Tree species: '+type;root.scale.setScalar(height);
 const bark=new THREE.MeshStandardMaterial({color:barkColor,roughness:.95}),leaf=new THREE.MeshStandardMaterial({color:foliageColor,roughness:.9,flatShading:true});
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.035,.065,.62,6),bark);trunk.position.y=.31;root.add(trunk);
 const add=(geometry,pos,scale=[1,1,1])=>{const o=new THREE.Mesh(geometry,leaf);o.position.set(...pos);o.scale.set(...scale);root.add(o);};
 if(type==='conifer'||type==='fir'){const layers=type==='fir'?4:3;for(let i=0;i<layers;i++){const y=.58+i*.14;add(new THREE.ConeGeometry(.32-i*.035,.62,7),[0,y,0],[1,1,1]);}}
 else if(type==='acacia'){add(new THREE.IcosahedronGeometry(1,1),[-.1,.82,0],[.42,.18,.33]);add(new THREE.IcosahedronGeometry(1,1),[.2,.86,0],[.28,.16,.27]);}
 else if(type==='birch'){add(new THREE.IcosahedronGeometry(1,1),[-.06,.75,0],[.19,.31,.18]);add(new THREE.IcosahedronGeometry(1,1),[.08,.96,.03],[.16,.22,.16]);}
 else if(type==='snag'){for(let i=0;i<3;i++){const branch=new THREE.Mesh(new THREE.CylinderGeometry(.012,.035,.42,5),bark);branch.position.set((i-1)*.12,.68+i*.07,0);branch.rotation.z=(i-1)*-.55;root.add(branch);}}
 else {const n=type==='sapling'?1:3;for(let i=0;i<n;i++)add(new THREE.IcosahedronGeometry(1,1),[(i%2-.5)*.18,.68+i*.1,(i%3-1)*.08],[type==='sapling'?.2:.28,type==='sapling'?.25:.29,.26]);}
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 return{root,dispose(){root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();if(o.material!==bark&&o.material!==leaf)o.material?.dispose();});bark.dispose();leaf.dispose();}};
}
export const TREE_SPECIES=Object.freeze(TYPES.slice());
