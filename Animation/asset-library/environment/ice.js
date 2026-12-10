import * as THREE from '../../engine/vendor/three.module.js';
const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.82});
/** Deterministic glacial cliff bands, pressure ridges and melt pools; no story/timeline imports. */
export function createGlacialSet(parent,{width=60,height=30,depth=8,ridges=18,pools=5,seed=17}={}){
 const root=new THREE.Group();root.name='Reusable glacial environment';parent.add(root);
 const ice=[mat(0xb9d9e3),mat(0x91bac9),mat(0xd2e8ed)],ground=mat(0xc8dce2),water= new THREE.MeshStandardMaterial({color:0x4e8494,roughness:.2,metalness:.1,transparent:true,opacity:.82});
 for(let i=0;i<7;i++){const h=height/7*(.8+(i%3)*.2),b=new THREE.Mesh(new THREE.BoxGeometry(width,h,depth),ice[i%3]);b.position.set(0,h*(i+.5),-depth*.5);root.add(b);}
 for(const side of[-1,1])for(let i=0;i<5;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(width*.27,height*.16,depth*1.5),ice[(i+1)%3]);c.position.set(side*width*.38,height*(.08+i*.15),-depth);root.add(c);}
 let state=seed>>>0;const rand=()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296;};
 for(let i=0;i<ridges;i++){const w=3+rand()*5,h=.6+rand()*1.2;const r=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),ground);r.position.set((rand()-.5)*width*.9,h*.45,(rand()-.5)*depth*2);r.scale.set(w,h,w*.35);root.add(r);}
 for(let i=0;i<pools;i++){const p=new THREE.Mesh(new THREE.CircleGeometry(2+rand()*3,24),water);p.rotation.x=-Math.PI/2;p.position.set((rand()-.5)*width*.8,.04,depth*.5+(rand()-.5)*depth);root.add(p);}
 return{root,dispose(){root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();if(o.material!==water)o.material?.dispose();});water.dispose();}};
}
