import * as THREE from '../../engine/vendor/three.module.js';
const mat=(color,roughness=.65,metalness=.08)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const box=(p,m,pos,size)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(...size),m);o.position.set(...pos);p.add(o);return o;};
const rod=(p,m,a,b,r=.025)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),8),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());p.add(o);return o;};
function disposeKit(root,materials){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of materials)m.dispose();}
/** Wall/bench thermometer with a caller-controlled Celsius reading. */
export function createAnalogThermometer(parent,{position=[0,0,0],height=3,min=-20,max=50,value=20,bodyColor=0x536f72,fluidColor=0xd65e48}={}){
 if(!(Number.isFinite(height)&&height>.5&&Number.isFinite(min)&&Number.isFinite(max)&&max>min&&Number.isFinite(value)))throw new Error('Invalid thermometer dimensions or range');
 const root=new THREE.Group();root.position.set(...position);parent.add(root);const body=mat(bodyColor,.48,.25),glass=new THREE.MeshPhysicalMaterial({color:0xdcebf0,roughness:.12,transparent:true,opacity:.34,depthWrite:false}),fluid=mat(fluidColor,.28),mark=mat(0xe5e5d8),dark=mat(0x293c40);
 box(root,body,[0,0,0],[.72,height+.28,.18]);const tube=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,height*.72,16),glass);tube.position.set(0,height*.08,.105);root.add(tube);
 const column=new THREE.Mesh(new THREE.CylinderGeometry(.037,.037,height*.66,12),fluid);column.position.set(0,-height*.19,.11);root.add(column);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.13,16,12),fluid);bulb.position.set(0,-height*.48,.12);root.add(bulb);
 const ticks=[];for(let i=0;i<=10;i++){const y=-height*.42+i*height*.084,long=i%5===0?.18:.1;ticks.push(rod(root,mark,[.17,y,.12],[.17+long,y,.12],.012));}
 box(root,dark,[.28,height*.43,.105],[.12,.16,.035]);
 const setValue=n=>{if(!Number.isFinite(n))throw new Error('Thermometer value must be finite');const t=Math.max(0,Math.min(1,(n-min)/(max-min)));column.scale.y=.08+t*height*.58;column.position.y=-height*.48+column.scale.y*height*.66/2;return n;};setValue(value);
 return{root,column,bulb,ticks,setValue,dispose(){disposeKit(root,[body,glass,fluid,mark,dark]);}};
}
/** Analog relative-humidity dial with a pivoting pointer. */
export function createAnalogHygrometer(parent,{position=[0,0,0],radius=1,value=50,frameColor=0x6b7d76,faceColor=0xe9e2ca,needleColor=0x9a5948}={}){
 if(!(Number.isFinite(radius)&&radius>.2&&Number.isFinite(value)))throw new Error('Invalid hygrometer dimensions or value');
 const root=new THREE.Group();root.position.set(...position);parent.add(root);const frame=mat(frameColor,.45,.4),face=mat(faceColor,.85),needleMat=mat(needleColor,.4,.25),tickMat=mat(0x43524c);
 root.add(new THREE.Mesh(new THREE.TorusGeometry(radius,.075,10,48),frame));const dial=new THREE.Mesh(new THREE.CircleGeometry(radius*.91,48),face);dial.position.z=-.035;root.add(dial);
 for(let i=0;i<=10;i++){const a=Math.PI*(.05+i*.09),inner=radius*.68,outer=radius*.82;rod(root,tickMat,[Math.cos(a)*inner,Math.sin(a)*inner,.025],[Math.cos(a)*outer,Math.sin(a)*outer,.025],i%5===0?.025:.014);}
 const pivot=new THREE.Group();pivot.position.z=.07;root.add(pivot);const pointer=rod(pivot,needleMat,[0,0,0],[radius*.68,0,0],.035),hub=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),frame);hub.position.z=.02;pivot.add(hub);
 const setValue=n=>{if(!Number.isFinite(n))throw new Error('Humidity must be finite');const t=Math.max(0,Math.min(100,n))/100;pivot.rotation.z=Math.PI*(.05+t*.9);return n;};setValue(value);
 return{root,pivot,pointer,setValue,dispose(){disposeKit(root,[frame,face,needleMat,tickMat]);}};
}
