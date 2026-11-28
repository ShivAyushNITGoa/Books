import {BOUNDS,PLAYER_RADIUS} from '../battle/maps.js';
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));

// Search deterministically near the desired point, then across the entire arena.
// The caller supplies the authoritative cover/occupancy predicate.
export function searchLanding(x,z,safe){
 const edge=BOUNDS-PLAYER_RADIUS;
 for(let radius=0;radius<=40;radius+=2){
  const count=radius===0?1:Math.max(24,Math.ceil(Math.PI*radius));
  for(let i=0;i<count;i++){
   const angle=i*Math.PI*2/count,cx=clamp(x+Math.cos(angle)*radius,-edge,edge),cz=clamp(z+Math.sin(angle)*radius,-edge,edge);
   if(safe(cx,cz))return [cx,cz];
  }
 }
 for(let cz=-edge;cz<=edge;cz+=2)for(let cx=-edge;cx<=edge;cx+=2)if(safe(cx,cz))return [cx,cz];
 return null;
}
