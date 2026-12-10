import * as THREE from '../../engine/vendor/three.module.js';
import {hullGeometry,BULBOUS_SHIP} from './bulbous-bow-hull.js';
/** Full stylized container vessel built around the continuous integrated bulbous-bow hull. */
export function createBulbousBowCargoShip(parent,{position=[0,0,0],scale=.22,bulb=true,miniature=false,name='Container vessel',containerRows=8,containerColumns=4}={}){
 if(!(scale>0)||!Number.isInteger(containerRows)||containerRows<0||!Number.isInteger(containerColumns)||containerColumns<0)throw new Error('Invalid cargo ship dimensions');
 const root=new THREE.Group();root.name=name;root.position.fromArray(position);root.scale.setScalar(scale);parent.add(root);
 const M=(color,roughness=.78,metalness=.08)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const hullM=[M(0x9b463d,.62,.15),M(0x253f4c,.65,.18),M(0xe3d7bb,.88,0)];
 const hull=new THREE.Mesh(hullGeometry({bulb,miniature}),hullM);hull.name='continuous integrated bulbous hull';root.add(hull);
 const deck=M(0x987b51,.92),bridge=M(0xd8d1bd),trim=M(0x526b70,.7,.15),glass=M(0x29444c,.35,.25),dark=M(0x29363a,.55,.25),steel=M(0x9da8a2,.48,.45);
 const box=(parent,material,pos,size)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(...size),material);o.position.fromArray(pos);parent.add(o);return o;};
 const deckShape=new THREE.Shape(),stations=[[-66,0],[-63,3.4],[-57,7.2],[-46,10.9],[-28,12.5],[0,12.5],[30,12.2],[48,11.5],[59,9.2],[66,4.6]];stations.forEach(([z,w],i)=>i?deckShape.lineTo(w,z):deckShape.moveTo(w,z));for(const [z,w] of [...stations].reverse())deckShape.lineTo(-w,z);deckShape.closePath();const deckMesh=new THREE.Mesh(new THREE.ShapeGeometry(deckShape),deck);deckMesh.rotation.x=Math.PI/2;deckMesh.position.y=BULBOUS_SHIP.deckY+.025;root.add(deckMesh);
 const colors=[0xba6c4c,0x6c8a82,0xd3b066,0x526f7a,0xa6ac8a].map(x=>M(x));
 const containers=[],ribPositions=[];
 for(let row=0;row<containerRows;row++){const levels=row>5?2:3;for(let col=0;col<containerColumns;col++)for(let level=0;level<levels;level++){const x=(col-(containerColumns-1)/2)*5.3,z=-37+row*9.3,y=10+level*3.4,material=colors[(row*3+col+level)%colors.length],container=box(root,material,[x,y,z],[4.9,3.2,8.8]);container.name='cargo container';containers.push(container);if(!miniature){for(const side of[-1,1])for(let i=0;i<6;i++)ribPositions.push([x+side*2.47,y,z-3.7+i*1.45]);box(root,steel,[x,y-1.5,z-4.43],[4.7,.08,.05]);}}}
 if(ribPositions.length){const ribGeo=new THREE.BoxGeometry(.055,2.9,.075),ribs=new THREE.InstancedMesh(ribGeo,dark,ribPositions.length),dummy=new THREE.Object3D();ribPositions.forEach((p,i)=>{dummy.position.fromArray(p);dummy.updateMatrix();ribs.setMatrixAt(i,dummy.matrix);});root.add(ribs);}\n // Aft accommodation block and bridge.
 box(root,bridge,[0,14.1,51],[20,12,16]);box(root,trim,[0,21,51],[23,2.8,17.5]);
 for(const side of[-1,1]){box(root,trim,[side*11.55,21,51],[.06,1.3,16]);for(let z=45;z<=57;z+=3)box(root,glass,[side*10.05,14.4,z],[.05,1.4,1.5]);}
 box(root,trim,[0,21,42.19],[20.5,1.3,.05]);box(root,dark,[3.5,25,55],[4,6,5]);box(root,trim,[3.5,28.1,55],[4.2,.45,5.2]);
 const mast=new THREE.Group();mast.position.set(-4,22.5,51);root.add(mast);const mastRod=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,11.5,8),steel);mastRod.position.y=5.75;mast.add(mastRod);const cross=new THREE.Mesh(new THREE.BoxGeometry(9,.2,.2),steel);cross.position.set(0,8.5,0);mast.add(cross);
 for(const z of[-60,-53])for(const x of[-3,3]){const bollard=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.8,10),steel);bollard.position.set(x,8.65,z);root.add(bollard);}
 for(const side of[-1,1])for(let z=-58;z<65;z+=8){const rail=box(root,steel,[side*12,8.9,z],[.06,1.2,.06]);}
 const propeller=new THREE.Group();propeller.position.set(0,-7.5,65);root.add(propeller);const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,10,10),steel);shaft.rotation.x=Math.PI/2;shaft.position.z=5;propeller.add(shaft);for(let i=0;i<4;i++){const blade=box(propeller,dark,[Math.sin(i*Math.PI/2)*1.1,Math.cos(i*Math.PI/2)*1.1,0],[.65,2.8,.24]);blade.rotation.z=i*Math.PI/2;}
 box(root,dark,[0,-6.5,69],[.25,5.5,3]);
 root.userData.vessel={length:BULBOUS_SHIP.length,beam:BULBOUS_SHIP.beam,draft:BULBOUS_SHIP.draft,integratedBulb:bulb,containerCount:containers.length};
 return{root,hull,containers,propeller,update(time=0,propellerSpeed=0){propeller.rotation.z=time*propellerSpeed;},dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[...hullM,deck,bridge,trim,glass,dark,steel,...colors])m.dispose();}};
}
