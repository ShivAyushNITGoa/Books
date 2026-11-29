import {canTravel,canSail} from './terrain.js';
import {bounds} from './collision.js';
class Heap{constructor(){this.a=[]}push(v){const a=this.a;a.push(v);let i=a.length-1;while(i){const p=(i-1)>>1;if(a[p].f<=v.f)break;a[i]=a[p];i=p}a[i]=v}pop(){const a=this.a,first=a[0],v=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let c=i*2+1;if(c+1<a.length&&a[c+1].f<a[c].f)c++;if(a[c].f>=v.f)break;a[i]=a[c];i=c}a[i]=v}return first}get length(){return this.a.length}}
export function colliderIndex(colliders,size=24){const m=new Map();for(const c of colliders){const b=bounds(c);for(let x=Math.floor(b.minX/size);x<=Math.floor(b.maxX/size);x++)for(let z=Math.floor(b.minZ/size);z<=Math.floor(b.maxZ/size);z++){const k=`${x},${z}`;if(!m.has(k))m.set(k,[]);m.get(k).push(c);}}return(x,z)=>{const a=[],seen=new Set(),ix=Math.floor(x/size),iz=Math.floor(z/size);for(let i=ix-1;i<=ix+1;i++)for(let j=iz-1;j<=iz+1;j++){const b=m.get(`${i},${j}`);if(b)for(const c of b)if(!seen.has(c)){seen.add(c);a.push(c)}}return a;};}
export function segmentClear(a,b,clear,spacing=4){const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/spacing));for(let i=0;i<=n;i++){const t=i/n;if(!clear(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}return true;}
function route(start,goal,clear,step,maxNodes){
 if(!clear(start.x,start.z)||!clear(goal.x,goal.z))return null;
 if(segmentClear(start,goal,clear,Math.min(step/4,.4)))return [{...goal}];
 const key=(x,z)=>`${x},${z}`;
 function anchor(p){const cx=Math.round(p.x/step),cz=Math.round(p.z/step),candidates=[];for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++)candidates.push({x:(cx+dx)*step,z:(cz+dz)*step});candidates.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));return candidates.find(q=>clear(q.x,q.z)&&segmentClear(p,q,clear,Math.min(step/4,.4)));}
 const a=anchor(start),b=anchor(goal);if(!a||!b)return null;const id=key(a.x,a.z),end=key(b.x,b.z),open=new Heap(),cost=new Map([[id,0]]),prev=new Map(),pass=new Map();open.push({...a,g:0,f:Math.hypot(a.x-b.x,a.z-b.z)});let found=false,visits=0;
 function valid(x,z){const k=key(x,z);if(!pass.has(k))pass.set(k,clear(x,z));return pass.get(k)}
 while(open.length&&visits++<maxNodes){const p=open.pop(),pk=key(p.x,p.z);if(p.g!==cost.get(pk))continue;if(pk===end){found=true;break;}for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=p.x+dx*step,z=p.z+dz*step,k=key(x,z);if(!valid(x,z)||!segmentClear(p,{x,z},clear,Math.min(step/4,.4)))continue;const g=p.g+step*(dx&&dz?Math.SQRT2:1);if(g>=(cost.get(k)??Infinity))continue;cost.set(k,g);prev.set(k,pk);open.push({x,z,g,f:g+Math.hypot(x-b.x,z-b.z)});}}
 if(!found)return null;const path=[];for(let k=end;k!==id;k=prev.get(k)){const [x,z]=k.split(',').map(Number);path.push({x,z});}path.push(a);path.reverse();path.push({...goal});
 // Simplify only when every intervening segment is clear.
 const out=[];let from=start;for(let i=0;i<path.length;){let j=path.length-1;while(j>i&&!segmentClear(from,path[j],clear,Math.min(step/4,.4)))j--;out.push(path[j]);from=path[j];i=j+1;}return out;
}
export function walkingRoute(start,goal,colliders=[],allowed=()=>true){if(Math.hypot(goal.x-start.x,goal.z-start.z)>3000)return null;const near=colliderIndex(colliders);return route(start,goal,(x,z)=>allowed(x,z)&&canTravel(x,z,near(x,z)),5,100000);}
export function sailingRoute(start,goal,allowed=()=>true){return route(start,goal,(x,z)=>allowed(x,z)&&canSail(x,z),40,100000);}
export function routeDistance(start,path){let p=start,total=0;for(const q of path){total+=Math.hypot(q.x-p.x,q.z-p.z);p=q;}return total;}
