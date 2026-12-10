import * as THREE from '../../engine/vendor/three.module.js';
function mat(color,opts={}){return new THREE.MeshPhongMaterial({color,...opts});}
/** Pressurized clear vessel with rising bubbles and an optional animated cap release. */
export function createEffervescentVessel(parent,{position=[0,0,0],radius=1.1,height=7,liquidColor=0xd9a441,glassColor=0xcfe9ee,capColor=0xb84f42,bubbleCount=24,releaseTime=5,release=false}={}){
 if(!(radius>0&&height>radius*3&&Number.isInteger(bubbleCount)&&bubbleCount>=0&&releaseTime>=0))throw new Error('Invalid vessel dimensions or animation settings');
 const root=new THREE.Group();root.position.fromArray(position);parent.add(root);const glass=mat(glassColor,{shininess:90,specular:0xffffff,transparent:true,opacity:.3,side:THREE.DoubleSide}),liquid=mat(liquidColor,{shininess:46,specular:0xf4e3b0}),capMat=mat(capColor);
 const cylinder=(rTop,rBottom,h,m,y)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rTop,rBottom,h,24),m);o.position.y=y;root.add(o);return o;};
 cylinder(radius,radius,height*.66,glass,height*.34);cylinder(radius*.88,radius*.96,height*.43,liquid,height*.215);
 cylinder(radius*.28,radius*.95,height*.16,glass,height*.74);cylinder(radius*.24,radius*.28,height*.16,glass,height*.90);
 const cap=cylinder(radius*.3,radius*.3,height*.055,capMat,height*.99),bubGeo=new THREE.SphereGeometry(1,8,6),bubMat=new THREE.MeshBasicMaterial({color:0xfdf3d0,transparent:true,opacity:.72,depthWrite:false}),bubbles=new THREE.InstancedMesh(bubGeo,bubMat,bubbleCount),dummy=new THREE.Object3D(),random=[];
 let seed=53;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<bubbleCount;i++)random.push({phase:rand(),angle:rand()*Math.PI*2,rad:rand()*.72,size:.035+rand()*.05});root.add(bubbles);
 function update(time){if(!Number.isFinite(time))throw new Error('Time must be finite');for(let i=0;i<bubbleCount;i++){const p=random[i],u=(p.phase+time*(.12+p.rad*.08))%1;dummy.position.set(Math.cos(p.angle)*p.rad*radius,height*.08+u*height*.56,Math.sin(p.angle)*p.rad*radius);dummy.scale.setScalar(p.size);dummy.updateMatrix();bubbles.setMatrixAt(i,dummy.matrix);}bubbles.instanceMatrix.needsUpdate=true;
 const tau=time-releaseTime;if(release&&tau>0){cap.position.set(tau*.55,height*.99+1.8*tau-.7*tau*tau,tau*.24);cap.rotation.set(tau*3,0,tau*4);cap.visible=tau<2.8;}else{cap.position.set(0,height*.99,0);cap.rotation.set(0,0,0);cap.visible=true;}return root;}
 update(0);
 return {root,cap,bubbles,update,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[glass,liquid,capMat,bubMat])m.dispose();}};
}
