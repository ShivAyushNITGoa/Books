import * as T from '../../../engine/vendor/three.module.js';
import {BUILDINGS,COMMUNITY,COMMUNITY_FURNITURE,GUIDE,PIER_Z,PIER_START,PIER_END,pierHeight,heightAt} from './terrain.js';
const mat=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.9,...opts});
const stone=mat('#c0b59c'),wood=mat('#826446'),dark=mat('#333e3d'),roof=mat('#895e4c'),glass=mat('#6b9099',{emissive:'#7c6844',emissiveIntensity:0});
const cube=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,12,8);function box(p,x,y,z,w,h,d,m){const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;}
function column(p,x,z,y,h,r,m){const o=new T.Mesh(new T.CylinderGeometry(r,r,h,8),m);o.position.set(x,y+h/2,z);p.add(o);return o;}
export function buildTown(scene){const root=new T.Group();scene.add(root);
 // Graded town roads, pavements and a land-side harbour connection.
 box(root,-70,5.04,0,11,.08,410,dark);box(root,-83,5.06,0,7,.12,410,stone);box(root,-70,5.07,-80,80,.1,9,dark);
 for(let z=-195;z<200;z+=12)box(root,-70,5.10,z,.18,.02,4,stone);
 const windows=[];for(let i=0;i<BUILDINGS.length;i++){const b=BUILDINGS[i],y=heightAt(b.x,b.z),c=[stone,mat('#a5b9af'),mat('#d1b59c'),mat('#b8c1b2')][i%4];if(b===COMMUNITY){
  // Four physical walls, with an actual 4.4 m opening in the east wall.
  box(root,b.x-b.w/2+.25,y+b.h/2,b.z,.5,b.h,b.d,c);for(const side of [-1,1])box(root,b.x,y+b.h/2,b.z+side*(b.d/2-.25),b.w,b.h,.5,c);
  const segment=(b.d-4.4)/2;for(const side of [-1,1])box(root,b.x+b.w/2-.25,y+b.h/2,b.z+side*(2.2+segment/2),.5,b.h,segment,c);
  box(root,b.x+b.w/2-.25,y+(b.h+3.4)/2,b.z,.5,b.h-3.4,4.4,c);box(root,b.x,y+.04,b.z,b.w-.8,.08,b.d-.8,wood);
  for(const side of [-1,1])box(root,b.x+b.w/2+.08,y+1.7,b.z+side*2.18,.22,3.4,.18,wood);
  // Interior table, stools and a filled bookcase.
  const [table,cabinet]=COMMUNITY_FURNITURE;box(root,table.x,y+1.2,table.z,table.w,.18,table.d,wood);for(const xx of [-119.2,-116.8])for(const zz of [-29.7,-28.3])box(root,xx,y+.57,zz,.13,1.14,.13,dark);
  box(root,cabinet.x,y+1.5,cabinet.z,cabinet.w,3,cabinet.d,wood);for(let k=0;k<8;k++)box(root,-121.15,y+1.1+(k%2)*.75,-38.2+k*.6,.2,.6,.35,[roof,glass,stone][k%3]);
 }else{box(root,b.x,y+b.h/2,b.z,b.w,b.h,b.d,c);box(root,b.x+b.w/2+.08,y+1.4,b.z,.16,2.8,2.4,wood);}box(root,b.x,y+b.h+.22,b.z,b.w+1,.45,b.d+1,roof);
  for(let floor=0;floor<Math.floor((b.h-1)/3);floor++)for(let k=-2;k<=2;k++){if(floor===0&&k===0)continue;windows.push({x:b.x+b.w/2+.11,y:y+1.9+floor*3,z:b.z+k*3.5});}
  box(root,b.x+b.w/2+.1,y+3.5,b.z,.35,.2,b.d,wood);
  // Framed windows, cornices and planters add street-level architectural detail.
  box(root,b.x,y+b.h-.2,b.z,b.w+1,.25,b.d+1,stone);for(const z of [-7,7]){box(root,b.x+b.w/2+.2,y+.6,b.z+z,.6,.9,2,wood);for(const dz of [-.6,0,.6])box(root,b.x+b.w/2+.2,y+1.15,b.z+z+dz,.5,.5,.35,mat('#79905f'));}
  if(b!==COMMUNITY){for(const z of [-4,4])box(root,b.x+b.w/2+.2,y+2,b.z+z,.25,2,2,stone);box(root,b.x+b.w/2+.5,y+3.2,b.z,1.3,.25,3.5,roof);}
 }
 const ws=new T.InstancedMesh(cube,glass,windows.length),d=new T.Object3D();for(let i=0;i<windows.length;i++){const p=windows[i];d.position.set(p.x,p.y,p.z);d.scale.set(.12,1.65,1.6);d.updateMatrix();ws.setMatrixAt(i,d.matrix);}ws.computeBoundingSphere();root.add(ws);
 // Timber deck with supports reaching below water, quay railing and access path.
 box(root,(PIER_START+PIER_END)/2,pierHeight(0)-.2,PIER_Z,PIER_END-PIER_START,.4,10,wood);
 for(let x=PIER_START;x<=PIER_END;x+=5){box(root,x,pierHeight(x)+.03,PIER_Z,.09,.03,9.9,dark);for(const z of [PIER_Z-4.7,PIER_Z+4.7]){column(root,x,z,pierHeight(x),1,.1,wood);if(x%10===0)column(root,x,z,-3.8,9,.22,wood);}}
 for(const z of [PIER_Z-4.7,PIER_Z+4.7])box(root,(PIER_START+PIER_END)/2,pierHeight(0)+.98,z,PIER_END-PIER_START,.12,.12,wood);
 for(const x of [20,80,140]){box(root,x,5.65,PIER_Z-3,1.1,.9,1.1,stone);box(root,x+.9,5.5,PIER_Z-3,.6,.6,.6,wood);}
 // Simple street lamps; their bulbs glow when the sky is dark.
 const bulbMat=mat('#e7d2a1',{emissive:'#f8cf82',emissiveIntensity:.05});for(let z=-180;z<=180;z+=40){column(root,-81,z,5,5,.12,dark);box(root,-80.5,9.95,z,1,.12,.12,dark);const bulb=new T.Mesh(sphere,bulbMat);bulb.position.set(-80,9.85,z);bulb.scale.setScalar(.22);root.add(bulb);}
 return {setNight(n){glass.emissiveIntensity=n*.55;bulbMat.emissiveIntensity=.05+n*1.6;}};
}
export function boat(){const root=new T.Group(),hull=mat('#8a4b37'),white=mat('#ebe4d5');const hullMesh=new T.Mesh(new T.CylinderGeometry(.8,1,1,8),hull);hullMesh.rotation.z=Math.PI/2;hullMesh.scale.set(1,4,1.1);hullMesh.position.y=.75;root.add(hullMesh);box(root,0,1.45,0,3.2,.45,1.7,white);box(root,-.4,2.15,0,1.4,1,1.1,white);box(root,.32,2.2,0,.05,.55,.8,glass);column(root,-.7,0,2.6,1,.06,dark);return root;}
function person(color){const root=new T.Group(),shirt=mat(color),skin=mat('#9b755d');box(root,0,1.25,0,.5,.7,.3,shirt);const head=new T.Mesh(sphere,skin);head.position.y=1.83;head.scale.setScalar(.22);root.add(head);const legs=[];for(const s of [-1,1]){const leg=new T.Group();leg.position.set(s*.15,.9,0);box(leg,0,-.38,0,.15,.75,.18,dark);root.add(leg);legs.push(leg);}return{root,legs};}
function car(color){const root=new T.Group(),body=mat(color);box(root,0,.8,0,2,1,4,body);box(root,0,1.52,-.1,1.75,.65,2.1,glass);for(const x of [-1,1])for(const z of [-1.2,1.2]){const wheel=new T.Mesh(new T.CylinderGeometry(.35,.35,.25,10),dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.45,z);root.add(wheel);}return root;}
export function buildLife(scene){const boats=[boat(),boat()];for(const b of boats)scene.add(b);const cars=[car('#b35b45'),car('#7793a0')];for(const c of cars)scene.add(c);const people=[person('#ae785e'),person('#718e87'),person('#bd9c6f')];for(const p of people)scene.add(p.root);const guide=person('#c97f5c');guide.root.position.set(GUIDE.x,heightAt(GUIDE.x,GUIDE.z),GUIDE.z);guide.root.rotation.y=Math.PI/2;scene.add(guide.root);
 return {update(t){boats.forEach((b,i)=>{const a=t*.035+i*2.5;b.position.set(180+55*Math.cos(a),.05+Math.sin(t*1.3+i)*.12,65+110*Math.sin(a));b.rotation.y=-a-Math.PI/2;b.rotation.z=Math.sin(t*.8+i)*.025;});cars.forEach((c,i)=>{const q=((t*5+i*160)%360)-180;c.position.set(i?-67:-73,5,i?-q:q);c.rotation.y=i?Math.PI:0;});people.forEach((p,i)=>{const z=-160+((t*1.1+i*100)%320);p.root.position.set(-83,5,z);p.root.rotation.y=0;for(let j=0;j<p.legs.length;j++)p.legs[j].rotation.x=Math.sin(t*4+j*Math.PI)*.45;});}};
}
