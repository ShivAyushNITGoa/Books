import * as THREE from '../../engine/vendor/three.module.js';
const M=(c,r=.8,metal=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:metal});
const box=(p,c,pos,size)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(...size),M(c));o.position.fromArray(pos);p.add(o);return o;};
const ball=(p,c,pos,r)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),M(c));o.position.fromArray(pos);p.add(o);return o;};
const tube=(p,c,pos,r,h)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10),M(c));o.position.fromArray(pos);p.add(o);return o;};
const segment=(p,c,a,b,r=.03)=>{const x=new THREE.Vector3(...a),y=new THREE.Vector3(...b),d=y.clone().sub(x),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),8),M(c));o.position.copy(x).add(y).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());p.add(o);return o;};
const curve=(p,points,c,r=.025)=>{const path=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))),o=new THREE.Mesh(new THREE.TubeGeometry(path,32,r,6,false),M(c));p.add(o);return o;};
/** Parametric four-leg lattice transmission pylon with three phase terminals. */
export function createPowerPylon(parent,{position=[0,0,0],height=13,phaseSpacing=2.7,metalColor=0x344953,insulatorColor=0xb6c6ba}={}){
 if(!(height>5&&phaseSpacing>0))throw new Error('Pylon height and phase spacing must be positive');
 const root=new THREE.Group();root.name='Transmission lattice pylon';root.position.fromArray(position);parent.add(root);const phase=[-phaseSpacing,0,phaseSpacing];
 for(const a of[-1,1])for(const b of[-1,1]){segment(root,metalColor,[a*1.6,0,b*1.6],[a*.45,height,b*.45],.07);for(let y=0;y<height-2.5;y+=2.5){const w=1.6-y/height*1.15,wn=1.6-(y+2.5)/height*1.15;segment(root,metalColor,[a*w,y,b*w],[-a*wn,y+2.5,-b*wn],.04);}}
 box(root,metalColor,[0,height-1,0],[.22,.18,7.4]);
 for(const z of phase){for(let j=0;j<7;j++)tube(root,insulatorColor,[0,height-1.12-j*.12,z],.14,.055);segment(root,metalColor,[0,height-1,z],[0,height-2,z],.026);ball(root,metalColor,[0,height-2,z],.055);}
 for(const a of[-1,1])for(const b of[-1,1]){box(root,0x99a08f,[a*1.6,.13,b*1.6],[.85,.26,.85]);for(const y of[2,4,6,8]){const w=1.6-y/height*1.15;segment(root,0x657675,[a*w,y,b*w],[a*w,y,-b*w],.03);}segment(root,0x6c7c74,[a*.45,height,b*.45],[a*1.6,height-1,b*3.6],.038);}
 for(let y=.6;y<height-2;y+=.4)segment(root,0x8a9584,[-.24,y,1.55-y/height*1.15],[.24,y,1.55-y/height*1.15],.018);
 for(const z of[-1.6,1.6])segment(root,metalColor,[0,height-1,z],[0,height+.35,z],.035);
 root.userData.terminals=phase.map(d=>[position[0],position[1]+height-2,position[2]+d]);return root;
}
/** Utility distribution transformer with HV/LV bushings and optional cutaway winding core. */
export function createTransformer(parent,{position=[0,0,0],cutaway=false,bodyColor=0x76918d}={}){
 const root=new THREE.Group();root.name='Distribution transformer';root.position.fromArray(position);parent.add(root);
 box(root,0x596d70,[0,.15,0],[6.5,.3,4.6]);box(root,bodyColor,[0,1.7,0],[3.8,3,2.6]);
 for(const side of[-1,1]){for(let i=0;i<14;i++)box(root,0x456467,[side*2.25,1.5,-1.45+i*.22],[.8,2.3,.065]);for(const z of[-1.25,1.25])segment(root,0x9caea2,[side*1.65,2.8,z],[side*2.55,2.8,z],.06);}
 tube(root,0x6e8583,[0,3.6,-.8],.45,3.8).rotation.z=Math.PI/2;
 for(const x of[-1.25,0,1.25]){tube(root,0x67513f,[x,3.85,.25],.12,1.5);for(let y=3.3;y<4.5;y+=.16)tube(root,0xb0a98e,[x,y,.25],.25,.08);ball(root,0xdcb975,[x,4.65,.25],.13);}
 for(const x of[-1.25,0,1.25]){tube(root,0xc5c3a0,[x,2.4,-1.42],.13,.7).rotation.x=Math.PI/2;ball(root,0xdcb975,[x,2.4,-1.8],.09);}
 tube(root,0xc4b88f,[-2.05,1.2,1],.12,.5).rotation.z=Math.PI/2;ball(root,0xdcb975,[-2.32,1.2,1],.09);
 for(const side of[-1,1]){curve(root,[[side*1.7,3.1,-1.1],[side*2.5,3.1,-1.1],[side*2.5,1,-1.1]],0x647f7d,.07);for(const zz of[-.75,.75])tube(root,0x334a50,[side*2.69,1.5,zz],.38,.12).rotation.z=Math.PI/2;}
 box(root,0x758b83,[1.35,1,1.38],[.75,1.25,.26]);for(const dx of[-.45,.45])ball(root,0xd5cfb1,[dx,3.28,1.05],.11);for(let j=0;j<4;j++)segment(root,0x344953,[1.8,.6+j*.48,1.45],[2.3,.6+j*.48,1.45],.025);
 root.userData.terminals={hv:[-1.25,0,1.25].map(dx=>[position[0]+dx,position[1]+4.65,position[2]+.25]),lv:[-1.25,0,1.25].map(dx=>[position[0]+dx,position[1]+2.4,position[2]-1.8]),neutral:[position[0]-2.32,position[1]+1.2,position[2]+1]};
 if(cutaway){const c=new THREE.Group();c.position.set(0,0,3);root.add(c);box(c,0x1b303c,[0,1.75,0],[3.8,3.2,.25]);for(const dx of[-1,0,1]){box(c,0xa5a592,[dx,1.7,.2],[.2,2.2,.3]);for(let y=.8;y<2.7;y+=.12){const coil=new THREE.Mesh(new THREE.TorusGeometry(.34,.043,5,20),M(0xc4864b));coil.rotation.x=Math.PI/2;coil.position.set(dx,y,.4);c.add(coil);}}for(const y of[.6,2.85])box(c,0xa5a592,[0,y,.2],[2.6,.16,.3]);}
 return root;
}
