import * as T from '../../../engine/vendor/three.module.js';
import {batchStaticMeshes} from '../legacy/src/batching.js';
export {T};
export const C={iron:0x344953};
export const material=(color,roughness=.82,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
export function group(parent,position=[0,0,0]){const g=new T.Group();g.position.fromArray(position);parent.add(g);return g;}
export function box(parent,color,position,size){const m=new T.Mesh(new T.BoxGeometry(...size),typeof color==='number'?material(color):color);m.position.fromArray(position);parent.add(m);return m;}
export function ball(parent,color,position,size){const m=new T.Mesh(new T.SphereGeometry(1,12,8),typeof color==='number'?material(color):color);m.position.fromArray(position);if(Array.isArray(size))m.scale.fromArray(size);else m.scale.setScalar(size);parent.add(m);return m;}
export function tube(parent,color,position,radius,length){const m=new T.Mesh(new T.CylinderGeometry(radius,radius,length,10),typeof color==='number'?material(color):color);m.position.fromArray(position);parent.add(m);return m;}
export function segment(parent,color,a,b,radius=.03){const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p);const m=new T.Mesh(new T.CylinderGeometry(radius,radius,d.length(),8),typeof color==='number'?material(color):color);m.position.copy(p).add(q).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());parent.add(m);return m;}
export function line(parent,points,color=0x344953,opacity=1){const g=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p)));const m=new T.Line(g,new T.LineBasicMaterial({color,transparent:opacity<1,opacity}));parent.add(m);return m;}
export function curve(parent,points,color=0x344953,radius=.025){const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const m=new T.Mesh(new T.TubeGeometry(c,Math.max(12,points.length*8),radius,6,false),material(color));parent.add(m);return{mesh:m,curve:c};}
export const batch=parent=>batchStaticMeshes(parent);

export function wire(parent,a,b,color=0x344953,sag=.7,radius=.028){const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2-sag,(a[2]+b[2])/2];return curve(parent,[a,mid,b],color,radius);}

export function seedRandom(seed=1){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
