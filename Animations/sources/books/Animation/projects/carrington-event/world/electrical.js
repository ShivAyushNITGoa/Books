import {T,group,box,ball,tube,segment,material,C} from './common.js';
/** Coordinates are connection contracts, not independently eyeballed wires. */
export const TELEGRAPH_PORTS={entry:[-2.4,5,-6.12],inside:[-2.4,5,-5.12],instrument:[-.65,1.26,1],earth:[1.8,.07,1.9]};
export const TRANSFORMER_PORTS={hv:[-1.25,0,1.25].map(x=>[x,4.65,.25]),lv:[-1.25,0,1.25].map(x=>[x,2.4,-1.8]),neutral:[-2.32,1.2,1]};
export const translatedPorts=(ports,x,z)=>ports.map(p=>[p[0]+x,p[1],p[2]+z]);
/** Exact endpoints, straight conduits, quadratic filleted bends. No Catmull
 * overshoot through cabinets, no 90-degree corner into a terminal lug. */
export function routedCable(parent,points,color=0x384c4d,radius=.025,bend=.25){
 const p=points.map(a=>new T.Vector3(...a)),path=new T.CurvePath();let previous=p[0];
 for(let i=1;i<p.length-1;i++){
  const d=Math.min(bend,p[i].distanceTo(p[i-1])*.35,p[i].distanceTo(p[i+1])*.35);
  const a=p[i].clone().addScaledVector(p[i-1].clone().sub(p[i]).normalize(),d),b=p[i].clone().addScaledVector(p[i+1].clone().sub(p[i]).normalize(),d);
  if(previous.distanceTo(a)>1e-7)path.add(new T.LineCurve3(previous,a));
  path.add(new T.QuadraticBezierCurve3(a,p[i],b));previous=b;
 }
 path.add(new T.LineCurve3(previous,p.at(-1)));
 const mesh=new T.Mesh(new T.TubeGeometry(path,Math.max(32,points.length*12),radius,6,false),material(color));
 mesh.name='terminated-rounded-cable';mesh.userData.connection={from:points[0],to:points.at(-1),bendRadius:bend};parent.add(mesh);return {mesh,curve:path};
}
export function wallFeedthrough(parent){
 const r=group(parent);r.name='telegraph-wall-feedthrough';
 for(const z of [-6.12,-5.12]){
  box(r,0x4b4b3e,[-2.4,5,z],[.58,.58,.08]);
  for(let k=0;k<5;k++){const ins=tube(r,0xd6cbb2,[-2.4,5,z+(z<-6?-1:1)*k*.07],.13-k*.01,.045);ins.rotation.x=Math.PI/2;}
  ball(r,C.gold,[-2.4,5,z],.045);
 }
 segment(r,C.gold,TELEGRAPH_PORTS.entry,TELEGRAPH_PORTS.inside,.025);
 return r;
}
export function connectBay(parent,{source,bay,target,phase=0}){
 const x=bay[0],z=bay[2],r=group(parent);r.name='phase-'+phase+'-connected-bay';
 const input=[x,bay[1],z-.42],output=[x,bay[1],z+.42];
 const incoming=routedCable(r,[source,[source[0],source[1]-.6,source[2]],[x,6.1+phase*.32,z-1.5],[x,4.2,z-.42],input],0x3c4543,.035,.42);
 // Physically separate incoming/outgoing lugs, joined by a closed switch blade.
 segment(r,0xb5a273,input,output,.045);for(const p of [input,output])ball(r,C.gold,p,.065);
 routedCable(r,[output,[x,4.05,z+1.1],[target[0],5.8,z+1.5],[target[0],5.8,target[2]],[target[0],5.1,target[2]],target],0x3c4543,.035,.35);
 return {root:r,curve:incoming.curve,source,input,output,target};
}
