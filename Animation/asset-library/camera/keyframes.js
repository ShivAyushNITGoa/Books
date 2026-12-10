import * as THREE from '../../engine/vendor/three.module.js';
export function clamp(value,min=0,max=1){return Math.max(min,Math.min(max,value));}
export function smooth(value){const t=clamp(value);return t*t*(3-2*t);}
/** Shape-preserving cubic interpolation for rows [time,...channels]. */
export function sampleKeys(keys,time,startColumn=1,dimensions=3){
 if(!Array.isArray(keys)||keys.length<2||!Number.isFinite(time))throw new Error('At least two keyframes and finite time required');
 let index=0;while(index<keys.length-2&&time>keys[index+1][0])index++;
 const a=keys[index],b=keys[index+1],span=b[0]-a[0];if(!(span>0))throw new Error('Keyframe times must increase');
 const u=clamp((time-a[0])/span),u2=u*u,u3=u2*u;
 const tangent=(i,col)=>{if(i===0||i===keys.length-1)return 0;const p=keys[i-1],c=keys[i],n=keys[i+1],left=(c[col]-p[col])/(c[0]-p[0]),right=(n[col]-c[col])/(n[0]-c[0]);return left*right<=0?0:.8*2*left*right/(left+right);};
 return Array.from({length:dimensions},(_,axis)=>{const col=startColumn+axis;return(2*u3-3*u2+1)*a[col]+(u3-2*u2+u)*span*tangent(index,col)+(-2*u3+3*u2)*b[col]+(u3-u2)*span*tangent(index+1,col);});
}
export function pointSegmentDistance(point,start,end){const d=end.map((v,i)=>v-start[i]),o=point.map((v,i)=>v-start[i]),l=d.reduce((s,v)=>s+v*v,0),t=l?clamp(o.reduce((s,v,i)=>s+v*d[i],0)/l):0;return Math.hypot(...point.map((v,i)=>v-start[i]-t*d[i]));}
/** Compute perspective camera distance for a sphere with margin. */
export function fitSphereDistance(camera,radius,margin=1.15){if(!(radius>=0)||!(margin>0)||!(camera.fov>0&&camera.fov<180))throw new Error('Invalid sphere or camera');const half=Math.min(camera.fov,2*Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect))*Math.PI/360;return radius*margin/Math.sin(half);}
export function orbitPosition(target,yaw,pitch,distance){const c=Math.cos(pitch);return new THREE.Vector3(target.x+distance*c*Math.cos(yaw),target.y+distance*Math.sin(pitch),target.z+distance*c*Math.sin(yaw));}
