import * as THREE from '../../engine/vendor/three.module.js';
const mat=(c,r=.7,m=.18)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function box(p,m,pos,size){const o=new THREE.Mesh(new THREE.BoxGeometry(...size),m);o.position.set(...pos);p.add(o);return o;}
/** Modular illustrative carrier hull/deck. X is bow-to-stern axis; deck is y=0. */
export function createCarrier(parent,{skiJump=false,length=150,beam=36,deckHeight=14,detail=true}={}){
 const root=new THREE.Group();root.name='Generic aircraft carrier';parent.add(root);
 const hull=mat(0x718996),deck=mat(0x344f60,.9),trim=mat(0xd4dedb),dark=mat(0x172d3a),island=mat(0x8da3aa);
 const shape=new THREE.Shape();shape.moveTo(-length*.5,-beam*.28);shape.lineTo(-length*.43,-beam*.5);shape.lineTo(length*.36,-beam*.5);shape.lineTo(length*.5,-beam*.08);shape.lineTo(length*.5,beam*.08);shape.lineTo(length*.36,beam*.5);shape.lineTo(-length*.43,beam*.5);shape.lineTo(-length*.5,beam*.28);shape.closePath();
 const hullMesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:8,bevelEnabled:true,bevelSegments:2,bevelSize:1,bevelThickness:1}),hull);hullMesh.rotation.x=Math.PI/2;hullMesh.position.y=deckHeight-1;root.add(hullMesh);
 const y=x=>deckHeight+(skiJump&&x>length*.34?4.5*((x-length*.34)/(length*.16))**2:0);
 const verts=[],indices=[];const xs=Array.from({length:25},(_,i)=>-length/2+i*length/24);
 for(const x of xs){const h=y(x);verts.push(x,h,-beam/2,x,h,beam/2,x,h-1,-beam/2,x,h-1,beam/2);}
 for(let i=0;i<xs.length-1;i++){const a=i*4,b=a+4;indices.push(a,a+1,b,b,a+1,b+1,a,b,a+2,a+2,b,b+2,a+1,a+3,b+1,b+1,a+3,b+3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(indices);g.computeVertexNormals();const deckMesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x344f60,side:THREE.DoubleSide,roughness:.9}));root.add(deckMesh);
 if(detail){for(let i=0;i<18;i++){const x=-length*.46+i*length*.92/17;for(const z of[-beam/2+2,beam/2-2])box(root,trim,[x,y(x)+.04,z],[4,.08,.35]);}
  box(root,island,[-length*.12,deckHeight+7,-beam*.32],[length*.18,14,beam*.28]);
  box(root,dark,[0,deckHeight+.02,beam*.08],[length*.8,.04,.55]);
  for(let i=0;i<4;i++)box(root,trim,[-length*.4+i*length*.2,deckHeight+.08,beam*.12],[6,.06,.22]);
 }
 return{root,deckHeightAt:y,dispose(){root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose();});}};
}
