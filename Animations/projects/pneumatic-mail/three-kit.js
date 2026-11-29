// Project-local Three.js construction kit. Carrington patterns studied at
// 653206fdd3e351fd42a7bbf4c3fe1ea4567dd848; see docs/productions/pneumatic-mail/carrington-analysis-r3.json.
// Existing Animation/ and its protected assets are not modified/imported as a second runtime.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export {THREE};
export const C={cream:0xf3e8d0,paper:0xfff1cf,ink:0x1b3039,brick:0x9c624c,mortar:0xbea180,wall:0xd4c2a0,teal:0x377f81,steel:0x739ca7,iron:0x354955,brass:0xcda460,wood:0x795437,woodTop:0xa87a4f,rust:0xbc6349,glass:0x8ebcc7,soil:0x8d7660,stone:0xaaa18a};
const materials=new Map(),geometries=new Map();
const cube=new THREE.BoxGeometry(1,1,1),sphere=new THREE.SphereGeometry(1,16,12),cylinder=new THREE.CylinderGeometry(1,1,1,16),rounded=new RoundedBoxGeometry(1,1,1,2,.08);
export function mat(color,metalness=0,roughness=.76){if(color?.isMaterial)return color;const key=[color,metalness,roughness].join(':');if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color,metalness,roughness}));return materials.get(key);}
export function group(parent,pos=[0,0,0],dynamic=false){const g=new THREE.Group();g.position.fromArray(pos);g.userData.dynamic=dynamic;parent?.add(g);return g;}
export function mesh(parent,geometry,color,pos=[0,0,0],size=[1,1,1]){const m=new THREE.Mesh(geometry,mat(color));m.position.fromArray(pos);m.scale.fromArray(size);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
export const box=(p,c,pos,size,soft=false)=>mesh(p,soft?rounded:cube,c,pos,size);
export const ball=(p,c,pos,size)=>mesh(p,sphere,c,pos,typeof size==='number'?[size,size,size]:size);
export const tube=(p,c,pos,r,h)=>mesh(p,cylinder,c,pos,[r,h,r]);
export function segment(p,c,a,b,r=.03){const m=mesh(p,cylinder,c);return poseSegment(m,a,b,r);}
export function poseSegment(m,a,b,r=.03){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),d=vb.clone().sub(va),n=d.length();m.position.copy(va).add(vb).multiplyScalar(.5);m.scale.set(r,Math.max(n,1e-6),r);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;}
export function ring(p,c,pos,r=.28,thick=.022,axis='x'){const key=`ring:${r}:${thick}`;if(!geometries.has(key))geometries.set(key,new THREE.TorusGeometry(r,thick,6,24));const m=mesh(p,geometries.get(key),mat(c,.6,.3),pos);if(axis==='x')m.rotation.y=Math.PI/2;else if(axis==='y')m.rotation.x=Math.PI/2;return m;}
// Caption-only treatment: retain non-rendering anchors for authored sign transforms,
// but generate no sign geometry, printed letters, numbers, textures or placards.
export function label(p,text,pos,w=1.8,h=.35,{dark=false}={}){
 const anchor=new THREE.Object3D();anchor.position.fromArray(pos);
 anchor.userData.label=text;anchor.userData.textSuppressed=true;p.add(anchor);return anchor;
}
export function contactShadow(p,x,z,r=.5,opacity=.18){const m=new THREE.Mesh(new THREE.CircleGeometry(r,32),new THREE.MeshBasicMaterial({color:0x273129,transparent:true,opacity,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.008,z);m.scale.y=.55;p.add(m);return m;}
export function letter(p,{w=.53,standing=true,dynamic=false}={}){const g=group(p,[0,0,0],dynamic),h=w*.64;box(g,C.paper,[0,h/2,0],[w,h,.016]);segment(g,C.wood,[-w*.47,h*.94,.012],[0,h*.43,.012],.004);segment(g,C.wood,[0,h*.43,.012],[w*.47,h*.94,.012],.004);box(g,C.rust,[w*.31,h*.72,.013],[w*.13,w*.15,.004]);if(!standing)g.rotation.x=-Math.PI/2;g.userData.letter=true;return g;}
export function cap(p,r=.23,x=0){const g=group(p,[x,0,0],true),m=tube(g,mat(C.brass,.55,.35),[0,0,0],r,.065);m.rotation.z=Math.PI/2;ring(g,C.iron,[.035,0,0],r*.78,.013);box(g,C.iron,[.049,0,r*.52],[.035,.07,.14],true);return g;}
export function capsule(p,{length=1.06,radius=.215,cut=false}={}){
 const g=group(p,[0,0,0],true),body=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,32,1,cut,cut?Math.PI*.2:0,cut?Math.PI*1.35:Math.PI*2),mat(C.steel,.58,.29));body.rotation.z=Math.PI/2;g.add(body);body.castShadow=true;
 if(cut){const inner=new THREE.Mesh(new THREE.CylinderGeometry(radius-.018,radius-.018,length,32,1,true,Math.PI*.2,Math.PI*1.35),new THREE.MeshStandardMaterial({color:0x354a51,side:THREE.BackSide,metalness:.3,roughness:.5}));inner.rotation.z=Math.PI/2;g.add(inner);for(let i=0;i<5;i++){const l=letter(g,{w:.25});l.rotation.y=Math.PI/2;l.position.set(-.23+i*.1,-.13,0);}}
 for(const x of [-length*.36,length*.36]){const b=tube(g,mat(C.brass,.6,.3),[x,0,0],radius+.011,.08);b.rotation.z=Math.PI/2;ring(g,C.iron,[x-.045,0,0],radius+.012,.007);}
 const lid=cap(g,radius+.008,length/2+.02);g.userData.radius=radius;g.userData.length=length;g.userData.lid=lid;g.userData.body=body;batch(g);return g;
}
export function pipe(p,a,b,r=.29,{cut=false}={}){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),d=vb.clone().sub(va),n=d.length();const g=group(p,va.clone().add(vb).multiplyScalar(.5).toArray());g.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),d.clone().normalize());
 const body=new THREE.Mesh(new THREE.CylinderGeometry(r,r,n,24,1,true,cut?Math.PI*.25:0,cut?Math.PI*1.35:Math.PI*2),mat(C.iron,.35,.54));body.rotation.z=Math.PI/2;g.add(body);
 const inner=new THREE.Mesh(new THREE.CylinderGeometry(r-.028,r-.028,n,24,1,true,cut?Math.PI*.25:0,cut?Math.PI*1.35:Math.PI*2),new THREE.MeshStandardMaterial({color:0x647e85,side:THREE.BackSide,roughness:.6,metalness:.25}));inner.rotation.z=Math.PI/2;g.add(inner);
 for(const x of [-n/2,n/2]){ring(g,C.brass,[x,0,0],r-.014,.014);ring(g,C.steel,[x,0,0],r+.022,.026);}
 g.userData.pipe={a:[...a],b:[...b],outer:r,inner:r-.028,cut};return g;
}
// Bounded straight-to-curve route with exact end ports, unlike an overshooting Catmull spline.
export function roundedPath(points,radius=.3){const path=new THREE.CurvePath(),vs=points.map(p=>new THREE.Vector3(...p));let start=vs[0];for(let i=1;i<vs.length-1;i++){const prev=vs[i-1],v=vs[i],next=vs[i+1],r=Math.min(radius,v.distanceTo(prev)*.35,v.distanceTo(next)*.35),a=v.clone().addScaledVector(prev.clone().sub(v).normalize(),r),b=v.clone().addScaledVector(next.clone().sub(v).normalize(),r);if(start.distanceTo(a)>1e-6)path.add(new THREE.LineCurve3(start,a));path.add(new THREE.QuadraticBezierCurve3(a,v,b));start=b;}path.add(new THREE.LineCurve3(start,vs.at(-1)));return path;}
export function routedPipe(p,ports,r=.16){const path=roundedPath(ports,.3),m=new THREE.Mesh(new THREE.TubeGeometry(path,48,r,10,false),mat(C.steel,.4,.48));p.add(m);m.userData.ports={start:[...ports[0]],end:[...ports.at(-1)]};return {mesh:m,path};}
export function table(p,{x=0,z=0,w=2.9,d=1.12,y=1.04}={}){const g=group(p,[x,0,z]);box(g,C.woodTop,[0,y,0],[w,.12,d],true);for(const a of [-1,1])for(const b of [-1,1])box(g,C.wood,[a*(w/2-.13),y/2,b*(d/2-.12)],[.12,y,.12]);box(g,C.wood,[0,y-.19,d*.43],[w,.22,.08]);g.userData.tableCollider={min:[-w/2,y-.06,-d/2],max:[w/2,y+.06,d/2]};return g;}
export function room(p,{modern=false,w=11,d=12,h=5.3}={}){
 const r=group(p);r.name='opaque-enclosed-room';r.userData.envelope={w,d,h,roof:true,walls:4,doorWidth:2.6,doorHeight:3.2};
 box(r,modern?C.stone:C.wood,[0,-.12,0],[w,.24,d]);box(r,modern?0xd1d9d2:C.wall,[0,h/2,-d/2],[w,h,.24]);
 for(const side of [-1,1]){
  // Four piers + sill + lintel leave real window openings, not painted blue rectangles.
  box(r,C.wall,[side*w/2,.65,0],[.24,1.3,d]);box(r,C.wall,[side*w/2,(h+3.8)/2,0],[.24,h-3.8,d]);
  for(let k=0;k<4;k++)box(r,C.wall,[side*w/2,2.55,-d/2+k*d/3],[.24,2.5,.38]);
  const glass=new THREE.MeshStandardMaterial({color:C.glass,transparent:true,opacity:.18,roughness:.12,depthWrite:false});
  for(let k=0;k<3;k++){const z=-d/2+(k+.5)*d/3;box(r,glass,[side*w/2,2.55,z],[.03,2.5,d/3-.38]);box(r,C.cream,[side*(w/2-.13),2.55,z],[.1,.07,d/3-.35]);box(r,C.cream,[side*(w/2-.13),2.55,z],[.1,2.5,.06]);}
  box(r,C.brick,[side*(w+2.6)/4,h/2,d/2],[(w-2.6)/2,h,.24]);const door=box(r,C.wood,[side*1.68,1.6,d/2+.53],[.1,3.2,1.2]);door.rotation.y=side*.28;
  box(r,C.wood,[side*(w/2-.18),.14,0],[.1,.22,d]);
 }
 box(r,C.brick,[0,(h+3.2)/2,d/2],[2.6,h-3.2,.24]);box(r,C.wood,[0,h+.1,0],[w+.4,.22,d+.4]);
 for(let z=-5;z<=5;z+=2.2){box(r,C.wood,[0,h-.22,z],[w,.2,.14]);segment(r,C.iron,[0,h-.3,z],[0,h-.75,z],.022);tube(r,mat(0xffe5b0,0,.5),[0,h-.8,z],.26,.12);}
 for(let x=-w/2+.3;x<w/2;x+=.6)box(r,0x99734f,[x,.008,0],[.012,.008,d-.2]);return r;
}
export function building(p,x,z,w=3,h=4,d=3,{city='paris',color=C.brick}={}){const g=group(p,[x,0,z]);g.userData.buildingEnvelope={w,h:h+1.1,d};box(g,color,[0,h/2,0],[w,h,d]);box(g,C.stone,[0,.12,0],[w+.12,.24,d+.1]);box(g,C.cream,[0,h-.18,0],[w+.15,.18,d+.15]);box(g,C.iron,[0,h+.12,0],[w+.24,.2,d+.24]);
 for(let y=1;y<h-.4;y+=1.1)for(let xx=-w/2+.5;xx<w/2-.1;xx+=.9){box(g,C.ink,[xx,y,d/2+.025],[.56,.8,.07]);box(g,mat(0xc4d4c5,0,.32),[xx,y,d/2+.067],[.43,.66,.025]);box(g,C.cream,[xx,y,d/2+.088],[.03,.7,.026]);}
 for(const s of [-1,1])for(let y=1.1;y<h-.4;y+=1.2)box(g,C.glass,[s*(w/2+.02),y,0],[.035,.6,.48]);
 box(g,C.wood,[0,.8,d/2+.03],[.8,1.6,.08]);box(g,C.cream,[0,1.75,d/2+.2],[1.15,.09,.48]);
 if(city==='paris'){const roof=box(g,C.iron,[0,h+.35,0],[w*.8,.6,d*.8]);roof.rotation.z=0;for(const a of [-1,1])box(g,C.cream,[a*w*.2,h+.4,d*.4],[.32,.43,.12]);}
 box(g,C.brick,[w*.25,h+.6,-d*.2],[.32,.9,.4]);return g;}
export function batch(root){root.updateMatrixWorld(true);const inverse=root.matrixWorld.clone().invert(),bins=new Map(),remove=[];root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.material.transparent||o.material.map)return;for(let a=o;a&&a!==root;a=a.parent)if(a.userData.dynamic)return;const m=inverse.clone().multiply(o.matrixWorld),g=o.geometry.clone().applyMatrix4(m),flat=g.index?g.toNonIndexed():g;if(!bins.has(o.material))bins.set(o.material,[]);bins.get(o.material).push(flat);remove.push(o);});for(const o of remove)o.removeFromParent();for(const [material,parts]of bins){const geo=mergeGeometries(parts,false);if(!geo)throw Error('Static merge failed');const m=new THREE.Mesh(geo,material);m.receiveShadow=true;m.castShadow=true;m.userData.batched=true;root.add(m);for(const p of parts)p.dispose();}root.updateMatrixWorld(true);return {parts:remove.length,batches:bins.size};}
