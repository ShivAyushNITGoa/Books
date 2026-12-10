import * as THREE from '../../engine/vendor/three.module.js';
const mat=(c,r=.82)=>new THREE.MeshStandardMaterial({color:c,roughness:r,side:THREE.DoubleSide});
/** Small generic wooden sailboat with open cockpit, mast, sail and paired oars. */
export function createWoodenBoat(parent,{length=4.2,beam=1.55,woodColor=0x8b6844,sailColor=0xe9dfc8,sail=true,oars=true}={}){
 const root=new THREE.Group();root.name='Generic wooden sailboat';parent.add(root);
 const hullMat=mat(woodColor),deckMat=mat(0x6f5237),sailMat=mat(sailColor);
 const sections=[[-.5,0],[-.42,.36],[-.2,.5],[.22,.5],[.44,.34],[.5,0]];
 const vertices=[],indices=[];for(const[x,w]of sections){vertices.push(x*length,-.15,-w*beam/2,x*length,.45,-w*beam/2,x*length,.45,w*beam/2,x*length,-.15,w*beam/2);}
 for(let i=0;i<sections.length-1;i++){const a=i*4,b=a+4;indices.push(a,b,a+1,a+1,b,b+1,a+2,b+2,a+3,a+3,b+2,b+3,a,a+2,b,b,b+2,b+2);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();root.add(new THREE.Mesh(geo,hullMat));
 const deck=new THREE.Mesh(new THREE.BoxGeometry(length*.78,.1,beam*.72),deckMat);deck.position.y=.36;root.add(deck);
 const cockpit=new THREE.Mesh(new THREE.BoxGeometry(length*.24,.12,beam*.35),mat(0x263d43));cockpit.position.set(-length*.05,.44,0);root.add(cockpit);
 const mast=new THREE.Mesh(new THREE.CylinderGeometry(.035,.05,2.8,10),deckMat);mast.position.set(0,1.75,0);root.add(mast);
 if(sail){const sailGeo=new THREE.BufferGeometry();const v=[.04,.35,0,1.15,2.65,0,.04,2.55,0];sailGeo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));sailGeo.setIndex([0,1,2]);sailGeo.computeVertexNormals();root.add(new THREE.Mesh(sailGeo,sailMat));}
 if(oars)for(const side of[-1,1]){const o=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,1.65,8),deckMat);o.rotation.z=Math.PI/2;o.position.set(0,.42,side*beam*.55);root.add(o);}
 return{root,geometry:geo,dispose(){root.removeFromParent();geo.dispose();}};
}
