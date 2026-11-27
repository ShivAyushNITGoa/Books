import * as T from '../../../engine/vendor/three.module.js';
import {ISLAND,HUT,heightAt,islandPierHeight} from './terrain.js';
const wood=new T.MeshStandardMaterial({color:'#96724f',roughness:1}),dark=new T.MeshStandardMaterial({color:'#684c38',roughness:1}),wall=new T.MeshStandardMaterial({color:'#c6b498',roughness:1}),leaf=new T.MeshStandardMaterial({color:'#80965d',roughness:1});
function box(parent,x,y,z,w,h,d,mat){const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);parent.add(o);return o;}
export function buildIsland(scene){const group=new T.Group();scene.add(group);const vertices=[],indices=[],steps=40;
 for(let i=0;i<=steps;i++){const x=225+i;for(const z of [ISLAND.z-4,ISLAND.z+4])vertices.push(x,islandPierHeight(x,z),z);if(i<steps){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();group.add(new T.Mesh(g,new T.MeshStandardMaterial({color:'#a9855e',side:T.DoubleSide,roughness:1})));
 for(let x=225;x<=265;x+=5){const h=islandPierHeight(x,ISLAND.z);box(group,x,h+.03,ISLAND.z,.12,.05,8,dark);for(const z of [ISLAND.z-3.8,ISLAND.z+3.8]){box(group,x,(h-4)/2,z,.3,h+4,.3,wood);box(group,x,h+.5,z,.14,1,.14,dark);}}
 const h=heightAt(HUT.x,HUT.z),root=new T.Group();root.position.set(HUT.x,h,HUT.z);group.add(root);box(root,0,2,0,12,4,12,wall);box(root,-6.08,1.3,0,.15,2.6,2.2,dark);for(const z of [-3.7,3.7])box(root,-6.08,2,z,.15,1.4,1.8,new T.MeshStandardMaterial({color:'#688790',roughness:.45}));
 for(const side of [-1,1]){const panel=box(root,0,5.1,side*3.25,13,.3,7.5,wood);panel.rotation.x=side*.32;}
 // A pair of low planter beds makes the small outpost readable from the island jetty.
 for(const z of [-4,4]){box(root,-8,.55,z,2.2,1.1,1.4,wood);for(let i=0;i<3;i++){const plant=new T.Mesh(new T.IcosahedronGeometry(.55,1),leaf);plant.position.set(-8.6+i*.6,1.35,z);root.add(plant);}}
 // Field equipment and a shaded work area sit beside the outpost.
 for(const x of [8,13])for(const z of [-9,-4])box(root,x,1.5,z,.25,3,.25,wood);box(root,10.5,3.1,-6.5,6,.25,6,wood);box(root,10.5,1,-6.5,4,.2,2,dark);for(const x of [9,12])box(root,x,.5,-6.5,.2,1,.2,wood);for(const x of [9.5,11.5]){box(root,x,1.2,-6.5,.7,.3,.8,wall);box(root,x,1.4,-6.5,.5,.1,.5,dark);}for(const z of [4,6,8]){box(root,9,.6,z,1.2,1.2,1.2,wood);box(root,9,1.25,z,1.3,.1,1.3,dark);}box(root,-3,.8,9,4,.2,1,wood);for(const x of [-4.4,-1.6])box(root,x,.4,9,.2,.8,.8,dark);
 // Roof-mounted navigation beacon stays within the existing outpost footprint.
 const tower=new T.Mesh(new T.CylinderGeometry(1.4,1.8,5,16),new T.MeshStandardMaterial({color:'#e7e0d2',roughness:.85}));tower.position.set(0,7.8,0);root.add(tower);
 const stripe=new T.Mesh(new T.CylinderGeometry(1.54,1.58,.6,16),new T.MeshStandardMaterial({color:'#a75143',roughness:.8}));stripe.position.set(0,7.6,0);root.add(stripe);
 const beacon=new T.Group();beacon.position.set(0,10.4,0);root.add(beacon);const base=new T.Mesh(new T.CylinderGeometry(1.45,1.45,.3,16),dark);beacon.add(base);const lamp=new T.Mesh(new T.SphereGeometry(.62,16,10),new T.MeshBasicMaterial({color:'#ffe79e'}));lamp.position.y=.8;beacon.add(lamp);for(let i=0;i<4;i++){const angle=i*Math.PI/2;box(beacon,Math.cos(angle)*1.2,.8,Math.sin(angle)*1.2,.14,1.6,.14,dark);}const cap=new T.Mesh(new T.ConeGeometry(1.6,.8,16),dark);cap.position.y=2;beacon.add(cap);const marker=box(beacon,1,.8,0,.9,.12,.12,new T.MeshBasicMaterial({color:'#fff2c4'}));
 const glow=new T.PointLight('#ffd780',0,45,2);glow.position.y=.8;beacon.add(glow);
 return {root:group,setNight(n){lamp.material.color.set('#ffe79e').multiplyScalar(.28+n*.72);marker.visible=n>.15;glow.intensity=n*24;},update(t){beacon.rotation.y=t*.7;}};
}
export function buildWildlife(scene){const birds=[];for(let i=0;i<6;i++){const root=new T.Group(),wings=[];for(const side of [-1,1]){const wing=new T.Mesh(new T.BoxGeometry(1.2,.06,.18),new T.MeshStandardMaterial({color:'#e0ddd2'}));wing.position.x=side*.6;root.add(wing);wings.push(wing);}scene.add(root);birds.push({root,wings});}
 const dolphins=[];const material=new T.MeshStandardMaterial({color:'#728b90',roughness:.6});for(let i=0;i<3;i++){const root=new T.Group(),body=new T.Mesh(new T.SphereGeometry(1,12,8),material);body.scale.set(.45,.35,1.5);root.add(body);const fin=new T.Mesh(new T.ConeGeometry(.3,.65,4),material);fin.position.y=.45;root.add(fin);scene.add(root);dolphins.push(root);}
 return {update(t){birds.forEach((b,i)=>{const a=t*.08+i*Math.PI/3;b.root.position.set(ISLAND.x+45*Math.cos(a),30+i*2+Math.sin(t+i),ISLAND.z+45*Math.sin(a));b.root.rotation.y=-a;for(let k=0;k<2;k++)b.wings[k].rotation.z=(k?1:-1)*Math.sin(t*5+i)*.3;});dolphins.forEach((d,i)=>{const a=t*.07+i*2;d.position.set(165+27*Math.cos(a),-.1+Math.max(0,Math.sin(t*1.5+i))*.55,215+25*Math.sin(a));d.rotation.y=-a;});}};
}
