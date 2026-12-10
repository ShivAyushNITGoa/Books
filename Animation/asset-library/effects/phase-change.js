import * as THREE from '../../engine/vendor/three.module.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function rng(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const v=(x,y,z)=>new THREE.Vector3(x,y,z);
/** Seeded water-molecule/ice-lattice explainer; this is not molecular dynamics. */
export function createWaterPhaseDisplay(parent,{moleculeCount=48,crystalCount=128,seed=17,radius=2.4,waterColor=0x65b9d8,iceColor=0xc8f0fa}={}){
 if(!Number.isInteger(moleculeCount)||moleculeCount<1||moleculeCount>500)throw new Error('moleculeCount must be an integer from 1 to 500');
 if(!Number.isInteger(crystalCount)||crystalCount<1||crystalCount>1000)throw new Error('crystalCount must be an integer from 1 to 1000');
 if(!(Number.isFinite(radius)&&radius>0))throw new Error('radius must be positive');
 const root=new THREE.Group();root.name='Water phase-change display';parent.add(root);
 const og=new THREE.SphereGeometry(.105,12,8),hg=new THREE.SphereGeometry(.052,10,7),bg=new THREE.CylinderGeometry(.018,.018,.32,6),cg=new THREE.OctahedronGeometry(.14,0);
 const om=new THREE.MeshStandardMaterial({color:waterColor,roughness:.35,metalness:.05}),hm=new THREE.MeshStandardMaterial({color:0xf5fbff,roughness:.3}),bm=new THREE.MeshStandardMaterial({color:0xb8dce8,roughness:.45}),cm=new THREE.MeshStandardMaterial({color:iceColor,roughness:.24,metalness:.08,transparent:true,opacity:.82});
 const random=rng(seed),molecules=[],liquid=[],solid=[],vapor=[],angle=Math.acos(-1/3);
 for(let i=0;i<moleculeCount;i++){
  const g=new THREE.Group(),o=new THREE.Mesh(og,om);g.name='Water molecule';g.add(o);const hs=[],bonds=[];
  for(let j=0;j<2;j++){const h=new THREE.Mesh(hg,hm),bond=new THREE.Mesh(bg,bm);g.add(h,bond);hs.push(h);bonds.push(bond);}
  const a=i*2.399963229728653,rr=radius*Math.cbrt(random()),z=1-2*random(),q=Math.sqrt(1-z*z);liquid.push(v(rr*q*Math.cos(a),rr*q*Math.sin(a),rr*z));
  const side=Math.ceil(Math.sqrt(moleculeCount)),row=Math.floor(i/side),col=i%side;solid.push(v((col-(side-1)/2)*.42+(row%2)*.21,(row-(side-1)/2)*.36,(i%3-1)*.18));
  const va=i*2.399963229728653,vr=radius*(1.4+random()*1.8);vapor.push(v(Math.cos(va)*vr,(random()-.5)*radius*2,Math.sin(va)*vr));
  root.add(g);molecules.push({root:g,hydrogens:hs,bonds});
 }
 const crystals=new THREE.InstancedMesh(cg,cm,crystalCount);crystals.name='Ice crystal lattice';root.add(crystals);
 const dummy=new THREE.Object3D(),axis=v(0,1,0),direction=v(0,0,0),qrot=new THREE.Quaternion();
 function pose(item,pos,index,time){item.root.position.copy(pos);item.root.rotation.set(Math.sin(time*.31+index)*.08,time*.17+index*.71,Math.cos(time*.23+index)*.06);
  for(let j=0;j<2;j++){const local=v(Math.sin(angle/2)*(j===0?1:-1),Math.cos(angle/2),0).multiplyScalar(.19);item.hydrogens[j].position.copy(local);direction.copy(local).normalize();qrot.setFromUnitVectors(axis,direction);item.bonds[j].position.copy(local).multiplyScalar(.5);item.bonds[j].quaternion.copy(qrot);item.bonds[j].scale.set(1,local.length()/.32,1);}
 }
 function update(phase='liquid',progress=0,time=0){
  if(!['liquid','freezing','solid','sublimating','vapor','condensing'].includes(phase))throw new Error('Unknown water phase');
  if(!Number.isFinite(progress)||!Number.isFinite(time))throw new Error('progress and time must be finite');
  const p=clamp(progress),solidMix=phase==='solid'?1:phase==='freezing'?p:phase==='sublimating'?1-p:0,vaporMix=phase==='vapor'?1:phase==='sublimating'?p:phase==='condensing'?1-p:0;
  for(let i=0;i<molecules.length;i++){const l=liquid[i],s=solid[i],w=vapor[i],target=v(l.x+(s.x-l.x)*solidMix,l.y+(s.y-l.y)*solidMix,l.z+(s.z-l.z)*solidMix);target.lerp(w,vaporMix);target.y+=vaporMix*(.12*Math.sin(time*.7+i*.8)+time*.08);pose(molecules[i],target,i,time);}
  for(let i=0;i<crystalCount;i++){const point=solid[i%moleculeCount],a=i*2.399963229728653,spread=.16+(i%7)*.035;dummy.position.set(point.x+Math.cos(a)*spread,point.y+Math.sin(a*1.7)*spread,point.z+Math.sin(a)*spread);dummy.rotation.set(a,time*.12+i*.03,a*.7);dummy.scale.setScalar(solidMix*(.35+(i%5)*.12));dummy.updateMatrix();crystals.setMatrixAt(i,dummy.matrix);}
  crystals.instanceMatrix.needsUpdate=true;crystals.visible=solidMix>.015;return{phase,progress:p,solidFraction:solidMix,vaporFraction:vaporMix,moleculeCount:molecules.length,crystalCount:crystals.visible?crystalCount:0};
 }
 function dispose(){root.removeFromParent();for(const g of[og,hg,bg,cg])g.dispose();for(const m of[om,hm,bm,cm])m.dispose();}
 return{root,molecules,crystals,update,dispose};
}
