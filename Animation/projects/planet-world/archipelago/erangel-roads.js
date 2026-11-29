import * as T from '../assets/vendor/three.module.js';
import {heightAt} from './world.js';
// Pre-surveyed routes between the village, civic avenue, hamlets, outposts,
// themed sites and pier. Local lanes join the neighbourhood footpaths.
const hub=[-3000,-2935];
const paths=[
 [hub,[-3195,-2795],[-3250,-2780]],[hub,[-2805,-2795],[-2750,-2780]],
 [hub,[-3205,-2985],[-3295,-3020],[-3400,-3075]],[hub,[-2760,-2910],[-2750,-2900],[-2725,-2900],[-2600,-2835]],
 [hub,[-2950,-2950],[-2785,-3100],[-2740,-3120]],[hub,[-3050,-2955],[-3340,-3195],[-3400,-3213]],
 [hub,[-2755,-2935],[-2750,-2940],[-2605,-2970],[-2600,-2973]],[hub,[-3000,-2855]],
 [hub,[-3040,-2990],[-3085,-3030],[-3112,-3088]],[hub,[-3040,-2990],[-3112,-3038]],
 [hub,[-3112,-2988]],[hub,[-3112,-2938]],[hub,[-3112,-2888]],
 [hub,[-2955,-2990],[-2915,-3025],[-2888,-3088]],[hub,[-2955,-2990],[-2888,-3038]],
 [hub,[-2945,-2955],[-2888,-2988]],[hub,[-2888,-2938]],[hub,[-2888,-2888]]
];
export const ERANGEL_ROADS=Object.freeze(paths.map(path=>Object.freeze(path.map(([x,z])=>Object.freeze({x,z})))));
export function roadDistance(x,z){let best=Infinity;for(const path of ERANGEL_ROADS)for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));best=Math.min(best,Math.hypot(x-a.x-t*dx,z-a.z-t*dz));}return best;}
// Match the terrain's 5 m grid and triangles exactly, making a continuous
// surface with no floating slabs; a set deduplicates overlaps at junctions.
export function createErangelRoads(material){const cells=new Set(),step=5;
 for(const path of ERANGEL_ROADS)for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],distance=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(distance/2);for(let j=0;j<=n;j++){const t=j/n,cx=Math.floor((a.x+(b.x-a.x)*t)/step),cz=Math.floor((a.z+(b.z-a.z)*t)/step);for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const gx=cx+dx,gz=cz+dz,x=(gx+.5)*step,z=(gz+.5)*step;if(roadDistance(x,z)<6)cells.add(`${gx},${gz}`);}}}
 const vertices=[],indices=[];for(const key of cells){const [gx,gz]=key.split(',').map(Number),x=gx*step,z=gz*step,n=vertices.length/3;for(const [dx,dz] of [[0,0],[0,step],[step,0],[step,step]])vertices.push(x+dx,heightAt(x+dx,z+dz)+.16,z+dz);indices.push(n,n+1,n+2,n+1,n+3,n+2);}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();const mesh=new T.Mesh(geometry,material);mesh.userData.erangelRoads=true;return mesh;}
