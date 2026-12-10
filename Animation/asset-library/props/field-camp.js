import * as THREE from '../../engine/vendor/three.module.js';
const mat=(color,roughness=.82,metalness=.08)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const box=(p,m,pos,size)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(...size),m);o.position.set(...pos);p.add(o);return o;};
const rod=(p,m,a,b,r)=>{const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),8),m);o.position.fromArray(a).addScaledVector(v,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());p.add(o);return o;};
/** A compact modular remote-field camp: shelter, weather mast, tripod and crates. */
export function createFieldCamp(parent,{position=[0,0,0],tentCount=2,spacing=5,tentColor=0xd8734a,groundColor=0x6e6257,includeWeatherMast=true,includeTripod=true,crates=2,seed=17}={}){
 if(!parent?.add)throw new TypeError('A Three.js parent is required');
 if(!Number.isInteger(tentCount)||tentCount<0||!Number.isInteger(crates)||crates<0||!(spacing>0))throw new RangeError('Invalid camp counts or spacing');
 const root=new THREE.Group();root.position.fromArray(position);parent.add(root);
 const fabric=mat(tentColor),edge=mat(0x9c5437),gear=mat(0x31424e,.55,.42),metal=mat(0x9ba9ad,.42,.68),crateMat=mat(0xb38b50),marker=mat(0xe9b65c);
 const tents=[];
 for(let i=0;i<tentCount;i++){
  const g=new THREE.Group();g.position.x=(i-(tentCount-1)/2)*spacing;root.add(g);
  const half=1.55,height=2.15,depth=2.55;
  const shape=new THREE.Shape();shape.moveTo(-half,0);shape.lineTo(half,0);shape.lineTo(0,height);shape.closePath();
  const shell=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,steps:1}),fabric);shell.position.z=-depth/2;g.add(shell);
  const back=new THREE.Mesh(new THREE.PlaneGeometry(half*2,height),edge);back.position.set(0,height/2,-depth/2);back.rotation.y=Math.PI/2;g.add(back);
  rod(g,gear,[0,0,-depth/2],[0,height+.12,-depth/2],.045);
  rod(g,gear,[0,0,depth/2],[0,height+.12,depth/2],.045);
  box(g,edge,[0,.05,0],[half*2+.12,.1,depth+.12]);
  g.userData.kind='field-tent';tents.push(g);
 }
 let mast=null,anemometer=null;
 if(includeWeatherMast){
  mast=new THREE.Group();root.add(mast);mast.position.set(spacing*(tentCount/2+.65),0,0);
  rod(mast,gear,[0,0,0],[0,5.6,0],.055);
  rod(mast,metal,[0,5.2,0],[0,5.2,1.0],.04);
  anemometer=new THREE.Group();anemometer.position.set(0,5.2,0);mast.add(anemometer);
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3;rod(anemometer,metal,[0,0,0],[Math.cos(a)*.72,.08,Math.sin(a)*.72],.035);const cup=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),marker);cup.scale.set(1,.65,1);cup.position.set(Math.cos(a)*.76,.08,Math.sin(a)*.76);anemometer.add(cup);}
  const vane=box(mast,marker,[0,5.55,-.42],[.12,.08,.9]);vane.rotation.y=.25;
 }
 let tripod=null;
 if(includeTripod){
  tripod=new THREE.Group();root.add(tripod);tripod.position.set(-spacing*(tentCount/2+.55),0,1.8);
  const top=[0,1.15,0];for(let i=0;i<3;i++){const a=i*Math.PI*2/3;rod(tripod,gear,top,[Math.cos(a)*.62,.04,Math.sin(a)*.62],.045);}
  box(tripod,metal,[0,1.32,0],[.72,.38,.58]);
  box(tripod,gear,[0,1.56,0],[.22,.12,.22]);
 }
 const supplies=[];
 const hash=i=>{const s=Math.sin((i+seed)*127.1+311.7)*43758.5453;return s-Math.floor(s);};
 for(let i=0;i<crates;i++){const x=(hash(i)-.5)*Math.max(spacing*tentCount,2),z=2.6+hash(i+19)*1.8;const crate=box(root,crateMat,[x,.38,z],[.78,.76,.72]);crate.rotation.y=hash(i+31)*Math.PI;supplies.push(crate);}
 const markers=[];
 for(let i=0;i<5;i++){const x=-spacing*2.2+i*spacing*.55;rod(root,gear,[x,0,-3.5],[x,1.35,-3.5],.025);const flag=new THREE.Mesh(new THREE.PlaneGeometry(.58,.34),marker);flag.position.set(x,1.18,-3.78);root.add(flag);markers.push(flag);}
 let disposed=false;
 function update(time){if(disposed)throw new Error('Cannot update a disposed field camp');if(!Number.isFinite(time))throw new TypeError('time must be finite');if(anemometer)anemometer.rotation.y=time*2.4;return root;}
 function dispose(){if(disposed)return;disposed=true;root.removeFromParent();const gs=new Set(),ms=new Set();root.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)for(const m of(Array.isArray(o.material)?o.material:[o.material]))ms.add(m);});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());}
 return{root,tents,mast,anemometer,tripod,supplies,markers,update,dispose};
}
