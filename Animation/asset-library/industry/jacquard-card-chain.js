import * as THREE from '../../engine/vendor/three.module.js';

const DEFAULT_CARD_MATERIAL = new THREE.MeshStandardMaterial({color:0xd8c9a8,roughness:.88});
const DEFAULT_FRAME_MATERIAL = new THREE.MeshStandardMaterial({color:0x765437,roughness:.78});
const V2 = new THREE.Vector2();

/**
 * A continuously laced punched-card chain running over a square reader prism.
 * The chain is an independent mechanism: caller supplies card materials and
 * controls progress in card units. No loom scene, timeline or DOM dependency.
 */
export function createJacquardCardChain(parent,{
  position=[0,0,0], count=17, cardLength=.2, width=.56, rotationY=0,
  cardMaterial=DEFAULT_CARD_MATERIAL, frameMaterial=DEFAULT_FRAME_MATERIAL,
  materialFor=null
}={}){
  if(!parent?.add) throw new TypeError('A Three.js parent is required');
  if(!Number.isInteger(count)||count<4) throw new RangeError('count must be an integer >= 4');
  if(!(cardLength>0&&width>0)) throw new RangeError('cardLength and width must be positive');
  const root=new THREE.Group();
  root.position.fromArray(position);root.rotation.y=rotationY;parent.add(root);
  const radius=2*cardLength/Math.PI;
  const loopLength=count*cardLength;
  const straight=(loopLength-2*Math.PI*radius)/2;
  const pathAt=distance=>{
    const s=((distance%loopLength)+loopLength)%loopLength;
    const arc=Math.PI*radius;
    if(s<arc){const a=Math.PI-s/radius;return [[radius*Math.cos(a),radius*Math.sin(a)],[Math.sin(a),-Math.cos(a)]];}
    let q=s-arc;
    if(q<straight)return [[radius,-q],[0,-1]];
    q-=straight;
    if(q<arc){const a=-q/radius;return [[radius*Math.cos(a),-straight+radius*Math.sin(a)],[Math.sin(a),-Math.cos(a)]];}
    q-=arc;return [[-radius,-straight+q],[0,1]];
  };
  const cardGeometry=new THREE.PlaneGeometry(width,cardLength*.97);
  const cards=[];
  const getMaterial=(index)=>materialFor?materialFor(index):cardMaterial;
  for(let i=0;i<count;i++){
    const card=new THREE.Mesh(cardGeometry,getMaterial(i));
    card.userData.cardIndex=i;root.add(card);cards.push(card);
  }
  const prism=new THREE.Group();root.add(prism);
  const prismMesh=new THREE.Mesh(new THREE.BoxGeometry(cardLength*.86,cardLength*.86,width*1.04),frameMaterial);
  prism.add(prismMesh);
  for(const side of[-1,1]){
    const axle=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.08,10),frameMaterial);
    axle.position.set(0,0,side*(width*.52+.04));axle.rotation.x=Math.PI/2;prism.add(axle);
  }
  const lowerRoller=new THREE.Mesh(new THREE.CylinderGeometry(radius*.7,radius*.7,width*.9,16),frameMaterial);
  lowerRoller.position.set(0,-straight,0);lowerRoller.rotation.x=Math.PI/2;root.add(lowerRoller);
  const tangent=new THREE.Vector3(),normal=new THREE.Vector3(),basisZ=new THREE.Vector3(0,0,1),basis=new THREE.Matrix4();
  let disposed=false;
  function update(step=0){
    if(disposed) throw new Error('Cannot update a disposed card chain');
    if(!Number.isFinite(step)) throw new TypeError('step must be finite');
    for(let i=0;i<count;i++){
      const cycle=count*Math.floor((Math.floor(step)+count/2-i)/count);
      const absoluteIndex=i+cycle;
      const [[x,y],[tx,ty]]=pathAt(Math.PI*radius/2+(step-absoluteIndex)*cardLength);
      tangent.set(tx,ty,0);normal.set(-ty,tx,0);
      basis.makeBasis(basisZ,tangent,normal);
      const card=cards[i];
      card.quaternion.setFromRotationMatrix(basis);
      card.position.set(x-ty*.004,y+tx*.004,0);
      const nextMaterial=getMaterial(absoluteIndex);
      if(card.material!==nextMaterial) card.material=nextMaterial;
      card.userData.absoluteCardIndex=absoluteIndex;
    }
    prism.rotation.z=-step*Math.PI/2;
    lowerRoller.rotation.z=-step*cardLength/(radius*.7);
    return root;
  }
  function dispose(){
    if(disposed)return;
    disposed=true;root.removeFromParent();
    cardGeometry.dispose();prismMesh.geometry.dispose();lowerRoller.geometry.dispose();
    for(const child of prism.children)if(child!==prismMesh)child.geometry?.dispose();
  }
  update(0);
  return {root,cards,prism,lowerRoller,update,dispose,dimensions:{count,cardLength,width,radius,straight,loopLength}};
}
