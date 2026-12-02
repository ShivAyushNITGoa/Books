import{batch}from'../../carrington-event/engine/geometry.js';
import * as T from '../../../engine/vendor/three.module.js';
export {T};
const materials=new Map();
export function material(color,roughness=.75,metalness=0){const key=[color,roughness,metalness].join(':');if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness,metalness}));return materials.get(key);}
const sphere=new T.SphereGeometry(1,18,12),cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,12);
export function mesh(root,g,m,pos=[0,0,0],scale=[1,1,1]){const o=new T.Mesh(g,typeof m==='number'?material(m):m);o.position.fromArray(pos);o.scale.fromArray(scale);root.add(o);return o;}
export const ball=(r,c,p,s)=>mesh(r,sphere,c,p,typeof s==='number'?[s,s,s]:s);
export const box=(r,c,p,s)=>mesh(r,cube,c,p,s);
export function rod(root,c,a,b,r=.04){const v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=mesh(root,cylinder,c);o.position.fromArray(a).addScaledVector(v,.5);o.scale.set(r,v.length(),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;}
export function waterMolecule(root,scale=1){const m=new T.Group();root.add(m);ball(m,0xf3aa74,[0,0,0],.23);for(const side of[-1,1]){rod(m,0xbdc7c7,[0,0,0],[side*.29,.22,0],.035);ball(m,0xfff5db,[side*.29,.22,0],.13);}m.scale.setScalar(scale);return m;}
export function litScene(color=0x092b46){const scene=new T.Scene();scene.background=new T.Color(color);scene.add(new T.HemisphereLight(0xdaf5ff,0x193f56,1.8));const key=new T.DirectionalLight(0xffe5c3,3.3);key.position.set(-6,9,12);scene.add(key);const rim=new T.DirectionalLight(0x7dcfff,2.0);rim.position.set(8,-2,-6);scene.add(rim);return scene;}
export function icePlate(root,scale=1){const g=new T.Group();root.add(g);const geometry=new T.CylinderGeometry(.8,.8,.22,6);geometry.rotateX(Math.PI/2);mesh(g,geometry,material(0x9bdff5,.23,.22));const outline=new T.LineSegments(new T.EdgesGeometry(geometry),new T.LineBasicMaterial({color:0xe7fcff}));g.add(outline);for(let i=0;i<6;i++){const a=i*Math.PI/3;rod(g,0xd1f5ff,[0,0,.125],[Math.cos(a)*.69,Math.sin(a)*.69,.125],.016);for(let j=1;j<4;j++)for(const side of[-1,1]){const d=j*.16,b=a+side*.73;rod(g,0xd1f5ff,[Math.cos(a)*d,Math.sin(a)*d,.13],[Math.cos(a)*d+Math.cos(b)*.10,Math.sin(a)*d+Math.sin(b)*.10,.13],.008);}}batch(g);g.scale.setScalar(scale);return g;}
