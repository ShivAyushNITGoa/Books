import * as T from '../assets/vendor/three.module.js';
import {heightAt} from './world.js';

// A single continuous surface, aligned to the detailed terrain's 5 m grid.
// Shared vertices and triangle diagonals match the ground instead of placing
// disconnected level blocks that disappear into slopes or float above them.
export function createPierPath(island,dock,material){
 const start=island.z+145,end=dock.landZ,step=5,zs=[];
 if(end<=start)return null;
 for(let z=start;z<end;z+=step)zs.push(z);zs.push(end);
 const positions=[],indices=[];
 for(const z of zs)for(const dx of [-5,0,5]){const x=island.x+dx;positions.push(x,heightAt(x,z)+.12,z);}
 for(let row=0;row<zs.length-1;row++)for(let col=0;col<2;col++){const a=row*3+col,b=a+3;indices.push(a,b,a+1,b,b+1,a+1);}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const path=new T.Mesh(geometry,material);path.userData.pierPath={island:island.id,start,end,rows:zs.length};return path;
}
