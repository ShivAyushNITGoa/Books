import * as THREE from '../../engine/vendor/three.module.js';
const mat=(color,roughness=.78,metalness=.12)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
function addBox(root,m,pos,size){const o=new THREE.Mesh(new THREE.BoxGeometry(...size),m);o.position.fromArray(pos);root.add(o);return o;}
function addCylinder(root,m,pos,radius,length,radial=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,radial),m);o.position.fromArray(pos);root.add(o);return o;}
function addRod(root,m,a,b,r=.04){const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),d=q.clone().sub(p),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),8),m);o.position.copy(p).add(q).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());root.add(o);return o;}
/** Stylized steam locomotive with boiler, cab, tender, four driving wheels and connecting rods. Local forward is +Z. */
export function createSteamLocomotive(parent,{position=[0,0,0],scale=1,bodyColor=0x20262c,accentColor=0x972821,metalColor=0xa7acb2,number='7'}={}){
 const root=new THREE.Group();root.name='Steam locomotive';root.position.fromArray(position);root.scale.setScalar(scale);parent.add(root);
 const body=mat(bodyColor,.62,.28),accent=mat(accentColor,.55,.1),metal=mat(metalColor,.48,.45),dark=mat(0x171e24,.6,.18),brass=mat(0xc3a354,.55,.4),glass=mat(0x263b43,.35,.2);
 addBox(root,dark,[0,.63,-1.6],[2.2,.27,6.1]);
 const boiler=addCylinder(root,body,[0,1.65,-1.1],.83,3.9,32);boiler.rotation.x=Math.PI/2;
 for(let z=-2.7;z<.9;z+=.6){const ring=addCylinder(root,metal,[0,1.65,z],.842,.045,32);ring.rotation.x=Math.PI/2;}
 const front=addCylinder(root,dark,[0,1.65,.92],.85,.14,32);front.rotation.x=Math.PI/2;
 const door=addCylinder(root,brass,[0,1.65,1.01],.61,.045,32);door.rotation.x=Math.PI/2;
 addBox(root,accent,[0,.76,1.2],[2.15,.18,.25]);
 const pilot=[];for(let i=-8;i<=8;i++)pilot.push([i*.115,.7,1.18]);for(let i=0;i<pilot.length-1;i++)addRod(root,accent,pilot[i],pilot[i+1],.035);
 addRod(root,accent,[-1.12,.15,1.84],[1.12,.15,1.84],.07);
 const stack=addCylinder(root,dark,[0,2.8,.27],.28,.9,16);const stackCap=addCylinder(root,brass,[0,3.26,.27],.34,.11,16);
 const dome=addCylinder(root,brass,[0,2.6,-1.1],.24,.45,16);const domeTop=new THREE.Mesh(new THREE.SphereGeometry(.23,12,8),brass);domeTop.position.set(0,2.83,-1.1);root.add(domeTop);
 addBox(root,dark,[0,1.8,-3.3],[1.96,1.9,1.8]);addBox(root,body,[0,2.85,-3.3],[2.45,.14,2.15]);
 for(const side of[-1,1]){addBox(root,brass,[side*1.02,2.2,-3.1],[.05,.76,.7]);addBox(root,glass,[side*1.055,2.2,-3.1],[.07,.63,.57]);addRod(root,brass,[side*1.1,1.8,-2.2],[side*1.1,1.8,.6],.04);}
 addBox(root,brass,[0,2.43,1.04],[.56,.63,.34]);const headlamp=new THREE.Mesh(new THREE.SphereGeometry(.22,12,8),new THREE.MeshBasicMaterial({color:0xfff3bd}));headlamp.position.set(0,2.45,1.27);root.add(headlamp);
 const wheels=[];for(const side of[-1,1]){const wheelSet=[];for(let i=0;i<4;i++){const z=-2.7+i*.91,group=new THREE.Group();group.position.set(side*1.03,.5,z);root.add(group);const tire=addCylinder(group,dark,[0,0,0],i===3?.30:.49,.16,20);tire.rotation.z=Math.PI/2;const hub=addCylinder(group,brass,[side*.09,0,0],.13,.18,12);hub.rotation.z=Math.PI/2;for(let a=0;a<8;a++){const th=a*Math.PI/4;addRod(group,metal,[side*.12,0,0],[side*.12,Math.sin(th)*.4,Math.cos(th)*.4],.025);}wheelSet.push(group);wheels.push(group);}addRod(root,metal,[side*1.18,.5,-2.7],[side*1.18,.5,0],.08);}
 addBox(root,dark,[0,1.1,-6],[2.05,1.3,2.8]);addBox(root,body,[0,1.81,-6],[1.8,.15,2.6]);
 const random=(()=>{let s=1989;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};})();
 const coalGeo=new THREE.DodecahedronGeometry(.13,0),coalMat=mat(0x131820);
 for(let i=0;i<45;i++){const coal=new THREE.Mesh(coalGeo,coalMat);coal.position.set((random()-.5)*1.7,1.87+random()*.25,-7.1+random()*2.2);root.add(coal);}
 const smokeMat=new THREE.MeshBasicMaterial({color:0x25212d,transparent:true,opacity:.5,depthWrite:false});const smoke=[];
 for(let i=0;i<15;i++){const puff=new THREE.Mesh(new THREE.SphereGeometry(.35,8,6),smokeMat);root.add(puff);smoke.push(puff);}
 root.userData.train={number:String(number),wheelCount:wheels.length,forward:'+Z'};
 return{root,wheels,smoke,update(time){wheels.forEach((w,i)=>w.rotation.x=-time*2.5+(i%4)*.03);for(let i=0;i<smoke.length;i++){const a=(time*.29+i/15)%1;smoke[i].position.set(Math.sin(a*10+time*.3)*a*.7,3.45+a*10,.27-a*1.7);smoke[i].scale.setScalar(.7+a*5);smoke[i].material.opacity=(1-a)*.55;}},dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[body,accent,metal,dark,brass,glass,headlamp.material,coalMat,smokeMat])m.dispose();}};
}
/** Passenger coach with optional luxury lounge seating and glazed side windows. Local forward +Z. */
export function createPassengerCarriage(parent,{position=[0,0,0],scale=1,luxury=false,bodyColor=null,windowColor=0x8cb5bb}={}){
 const root=new THREE.Group();root.name=luxury?'Luxury passenger carriage':'Passenger carriage';root.position.fromArray(position);root.scale.setScalar(scale);parent.add(root);
 const wood=mat(bodyColor??(luxury?0x64432c:0x8a6043)),trim=mat(luxury?0x9c8356:0x785840),glass=mat(windowColor,.28,.18),dark=mat(0x24262a),seat=mat(luxury?0x602b4a:0x805e3d),brass=mat(0xc3a354,.55,.4);
 addBox(root,dark,[0,.6,0],[4,.15,6]);addBox(root,wood,[0,1.4,-2.7],[4,3,.13]);addBox(root,wood,[-2,1.4,0],[.12,3,6]);addBox(root,wood,[2,1.4,0],[.12,3,6]);addBox(root,wood,[0,3,0],[4,.13,6]);
 for(const side of[-1,1]){for(const z of[-1.8,-.6,.6,1.8]){addBox(root,trim,[side*1.92,1.7,z],[.13,1.4,.22]);addBox(root,glass,[side*1.83,1.8,z],[.14,1.2,.18]);}}
 addBox(root,seat,[0,.4,-1],[2.8,.35,1]);addBox(root,seat,[0,1,-1.5],[2.8,1.3,.28]);for(let i=0;i<14;i++)addBox(root,brass,[-1.2+i*.18,1,-1.32],[.025,1.16,.03]);
 if(luxury){for(const x of[-1.65,1.65]){addBox(root,seat,[x,1.7,-2.5],[.4,2.5,.3]);const lamp=addCylinder(root,brass,[x,2.5,-2],.2,.5,10);}addBox(root,seat,[0,.85,.4],[1.3,.08,1]);addRod(root,brass,[0,-.1,.4],[0,.85,.4],.12);}
 const wheels=[];for(const z of[-1.9,1.9])for(const side of[-1,1]){const wheel=addCylinder(root,dark,[side*1.85,.38,z],.35,.15,18);wheel.rotation.z=Math.PI/2;wheels.push(wheel);}
 root.userData.carriage={luxury,forward:'+Z'};
 return{root,wheels,update(time){for(const w of wheels)w.rotation.x=time*2.2;},dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[wood,trim,glass,dark,seat,brass])m.dispose();}};
}
