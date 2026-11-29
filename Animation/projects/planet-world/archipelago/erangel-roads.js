import * as T from '../assets/vendor/three.module.js';
import {heightAt} from './world.js';
// Main village cross-street and two neighbourhood lanes connect to the
// hamlets, outposts, civic avenue, themed sites and the existing pier path.
// Branching at local streets rather than one hub avoids a star-shaped junction.
const anchors=[
 [[-3000,-2935],[-3112,-2938]],[[-3112,-3088],[-3112,-2888]],
 [[-3000,-2935],[-2888,-2938]],[[-2888,-3088],[-2888,-2888]],
 [[-3112,-2888],[-3190,-2795],[-3250,-2780]],
 [[-2888,-2888],[-2810,-2795],[-2750,-2780]],
 [[-3112,-3038],[-3240,-3035],[-3250,-3045],[-3400,-3075]],
 [[-2888,-2988],[-2600,-2835]],
 [[-2888,-3038],[-2860,-3035],[-2740,-3120]],
 [[-3112,-3088],[-3140,-3085],[-3200,-3105],[-3400,-3215],[-3400,-3213]],
 [[-2888,-3038],[-2620,-2985],[-2600,-2973]],
 [[-3000,-2935],[-3000,-2855]]
];
// Small quadratic fillets soften turns without shifting the surveyed junctions.
function rounded(path){const out=[{x:path[0][0],z:path[0][1]}];for(let i=1;i<path.length-1;i++){const [ax,az]=path[i-1],[bx,bz]=path[i],[cx,cz]=path[i+1],l1=Math.hypot(bx-ax,bz-az),l2=Math.hypot(cx-bx,cz-bz),r=Math.min(6,l1*.25,l2*.25),p={x:bx+(ax-bx)*r/l1,z:bz+(az-bz)*r/l1},q={x:bx+(cx-bx)*r/l2,z:bz+(cz-bz)*r/l2};out.push(p);for(let j=1;j<=5;j++){const t=j/5;out.push({x:(1-t)*(1-t)*p.x+2*(1-t)*t*bx+t*t*q.x,z:(1-t)*(1-t)*p.z+2*(1-t)*t*bz+t*t*q.z});}}const last=path.at(-1);out.push({x:last[0],z:last[1]});return Object.freeze(out.map(Object.freeze));}
export const ERANGEL_ROADS=Object.freeze(anchors.map(rounded));
export function roadDistance(x,z){let best=Infinity;for(const path of ERANGEL_ROADS)for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,den=dx*dx+dz*dz,t=den?Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/den)):0;best=Math.min(best,Math.hypot(x-a.x-t*dx,z-a.z-t*dz));}return best;}
// Use the same interpolated 5 m terrain triangles the player sees. The narrow,
// finely sampled ribbons follow that surface and have clean diagonal edges.
export function terrainSurface(x,z){const a=Math.floor(x/5)*5,b=Math.floor(z/5)*5,u=(x-a)/5,v=(z-b)/5,A=heightAt(a,b),B=heightAt(a,b+5),C=heightAt(a+5,b),D=heightAt(a+5,b+5);return u+v<=1?A*(1-u-v)+B*v+C*u:B*(1-u)+C*(1-v)+D*(u+v-1);}
export function createErangelRoads(material){const vertices=[],indices=[],half=4.5,columns=6;
 function vertex(x,z){vertices.push(x,terrainSurface(x,z)+.24,z);return vertices.length/3-1;}
 for(const path of ERANGEL_ROADS){const samples=[];for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],length=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(length/2));for(let j=0;j<n;j++){const t=j/n;samples.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});}}samples.push(path.at(-1));
  const base=vertices.length/3;for(let i=0;i<samples.length;i++){const a=samples[Math.max(0,i-1)],b=samples[Math.min(samples.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||1;for(let k=0;k<=columns;k++){const offset=(k/columns*2-1)*half;vertex(samples[i].x-dz/len*offset,samples[i].z+dx/len*offset);}}
  for(let i=0;i<samples.length-1;i++)for(let k=0;k<columns;k++){const a=base+i*(columns+1)+k,b=a+columns+1;indices.push(a,a+1,b,b,a+1,b+1);}
  // Round endcaps cover the seams where one road meets another.
  for(const end of [samples[0],samples.at(-1)]){const center=vertex(end.x,end.z),edge=[];for(let j=0;j<20;j++){const a=j*Math.PI*2/20;edge.push(vertex(end.x+Math.cos(a)*half,end.z+Math.sin(a)*half));}for(let j=0;j<20;j++)indices.push(center,edge[(j+1)%20],edge[j]);}
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();const mesh=new T.Mesh(geometry,material);mesh.userData.erangelRoads=true;return mesh;}
