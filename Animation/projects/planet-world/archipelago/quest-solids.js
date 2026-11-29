import {rectCollider} from './collision.js';
import {PARTS,CAMP} from './lost-lantern.js';
import {DELIVERIES} from './deliveries.js';
import {FISH_SPOTS} from './fishing.js';
import {WILDLIFE} from './wildlife.js';

// Match only the visible, grounded props. Glow, cargo carried by the player,
// fishing lines and moving birds are not walls.
export function fixedQuestSolids(){return [
 ...FISH_SPOTS.map(p=>({...rectCollider(p.x+1.6,p.z,.18,.18),kind:'fishing-post',id:p.id})),
 ...WILDLIFE.map(p=>({x:p.x,z:p.z,radius:.84,kind:'bird-perch',id:p.id}))
];}
export function lanternSolids(state){if(!state.started)return [];return [
 {...rectCollider(CAMP.x,CAMP.z,2.5,1.5),kind:'lantern-camp'},
 ...PARTS.filter(p=>!state.found.includes(p.id)).map(p=>({...rectCollider(p.x,p.z,1.6,1.2),kind:'lantern-part',id:p.id}))
];}
export function deliverySolids(state){const out=[];for(const job of DELIVERIES){
 if(!state.active||(state.active.id===job.id&&!state.active.carrying)){
  out.push({...rectCollider(job.from.x,job.from.z,.2,.2),kind:'delivery-post',id:job.id});
  out.push({...rectCollider(job.from.x+1,job.from.z,1,1),kind:'delivery-crate',id:job.id});
 }
 out.push({...rectCollider(job.to.x,job.to.z,.2,.2),kind:'delivery-post',id:job.id});
 if(state.completed.includes(job.id))out.push({...rectCollider(job.to.x+1,job.to.z,1,1),kind:'delivery-crate',id:job.id});
 }return out;}
