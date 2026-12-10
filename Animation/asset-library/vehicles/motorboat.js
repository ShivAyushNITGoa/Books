import * as THREE from '../../engine/vendor/three.module.js';

const material=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,flatShading:true});
/** Compact open-water motor launch with tapered hull, cabin, glazing and outboard. Bow points +Z. */
export function createMotorboat(parent,{length=6.2,beam=2.4,hullColor=0x915643,deckColor=0xe4ddd0,cabinColor=0xe8e1d1,glassColor=0x83b4be,detailColor=0x374c49,scale=1}={}){
 if(![length,beam,scale].every(Number.isFinite)||length<3||length>30||beam<1.2||beam>10||scale<=0)throw new Error('Invalid motorboat dimensions');
 const root=new THREE.Group();root.name='Reusable motorboat';root.scale.setScalar(scale);parent.add(root);
 const hullMat=material(hullColor),deckMat=material(deckColor),cabinMat=material(cabinColor),glassMat=material(glassColor,.34,.12),detailMat=material(detailColor,.72,.15),metalMat=material(0x9ba9a4,.48,.55);
 const meshes=[];
 const box=(mat,x,y,z,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);root.add(m);meshes.push(m);return m;};
 // Closed, faceted hull: wide at the stern, tapering to a raised bow.
 const half=beam/2,stern=-length*.48,bow=length*.52;
 const outline=[[-half,stern],[half,stern],[half*.94,length*.20],[half*.48,bow],[0,bow+.28],[-half*.48,bow],[-half*.94,length*.20]];
 const verts=[];for(const y of [.18,.92])for(const [x,z] of outline)verts.push(x,y,z);
 const idx=[];for(let i=0;i<outline.length;i++){const j=(i+1)%outline.length;idx.push(i,j,outline.length+j,i,outline.length+j,outline.length+i);}
 for(let i=1;i<outline.length-1;i++)idx.push(outline.length,outline.length+i,outline.length+i+1,0,i+1,i);
 const hullGeo=new THREE.BufferGeometry();hullGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));hullGeo.setIndex(idx);hullGeo.computeVertexNormals();
 const hull=new THREE.Mesh(hullGeo,hullMat);root.add(hull);meshes.push(hull);
 box(deckMat,0,.94,-length*.01,beam*.86,.12,length*.72);
 // Open foredeck and compact wheelhouse aft of the midpoint.
 const cabinLength=length*.30,cabinWidth=beam*.68,cabinZ=-length*.12,cabinY=1.55;
 box(cabinMat,0,cabinY,cabinZ,cabinWidth,.95,cabinLength);
 box(cabinMat,0,cabinY+.53,cabinZ,cabinWidth+.12,.12,cabinLength+.16);
 box(glassMat,0,cabinY+.12,cabinZ+cabinLength/2+.012,cabinWidth*.82,.48,.045);
 for(const side of [-1,1])box(glassMat,side*(cabinWidth/2+.012),cabinY+.1,cabinZ,cabinLength*.72,.43,.04);
 // Gunwale rails, stern bench, cleats and a simple outboard motor.
 for(const side of [-1,1]){
  box(detailMat,side*(half*.91),1.03,-length*.05,.08,.16,length*.76);
  for(const z of [stern*.88,length*.12]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.38,8),metalMat);post.position.set(side*(half*.88),1.18,z);root.add(post);meshes.push(post);}
  box(metalMat,side*(half*.78),1.02,length*.30,.24,.08,.18);
 }
 box(deckMat,0,1.15,stern*.83,beam*.66,.24,.42);
 const motor=box(detailMat,0,.64,stern*.99,beam*.22,.82,.30);
 const propGroup=new THREE.Group();propGroup.position.set(0,.38,stern*1.04);root.add(propGroup);
 const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.42,8),metalMat);shaft.rotation.x=Math.PI/2;propGroup.add(shaft);meshes.push(shaft);
 const blades=[];for(let i=0;i<3;i++){const blade=new THREE.Mesh(new THREE.BoxGeometry(.055,.32,.07),metalMat);blade.position.y=.18;blade.rotation.z=i*Math.PI*2/3;propGroup.add(blade);meshes.push(blade);blades.push(blade);}
 const owned=[hullMat,deckMat,cabinMat,glassMat,detailMat,metalMat];
 return {root,hull,motor,propeller:propGroup,update(time=0){if(!Number.isFinite(time))throw new Error('time must be finite');propGroup.rotation.z=time*8;},dispose(){root.removeFromParent();for(const m of meshes)m.geometry.dispose();hullGeo.dispose();for(const m of owned)m.dispose();}};
}
