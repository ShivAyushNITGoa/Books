import {START,isInside,isRetiredIslandArea,islandAt} from './world.js';
import {DOCKS,canSail,canTravel,canWalk,walkingHeight,heightAt,isSwimming} from './terrain.js';
export const CHECKPOINT_KEY='planet-world-checkpoint-v1';
export function validateCheckpoint(value){
 if(value===null)return null;
 if(!value||value.version!==1||!['foot','boat','flight'].includes(value.mode)||!isInside(value.x,value.z)||!Number.isFinite(value.yaw)||!Number.isFinite(value.pitch)||Math.abs(value.pitch)>1.15||!Number.isFinite(value.flyY)||value.flyY<0||value.flyY>650||!value.boat||!isInside(value.boat.x,value.boat.z)||!Number.isFinite(value.boat.yaw)||typeof value.boat.name!=='string'||!(['open water',...Object.keys(DOCKS),'rondo','deston','paramo','karakin','haven','livik','nusa','aftermath'].includes(value.boat.name)))throw Error('Invalid world checkpoint.');
 return {version:1,mode:value.mode,x:value.x,z:value.z,yaw:value.yaw,pitch:value.pitch,flyY:value.flyY,boat:{x:value.boat.x,z:value.boat.z,yaw:value.boat.yaw,name:value.boat.name}};
}
export function restoreCheckpoint(value,colliders=[]){
 const cp=validateCheckpoint(value);if(!cp)return null;
 let safe=null;for(let r=0;r<=100&&!safe;r+=5)for(let a=0;a<8&&!safe;a++){const x=START.x+r*Math.cos(a*Math.PI/4),z=START.z+r*Math.sin(a*Math.PI/4);if(canWalk(x,z,colliders))safe={x,z};}
 if(!safe)throw Error('No safe checkpoint fallback near the starting village.');
 const fallback={...safe,yaw:START.yaw,pitch:-.04,flying:false,aboard:false,flyY:walkingHeight(safe.x,safe.z)+1.7,boat:{x:DOCKS.erangel.x,z:DOCKS.erangel.z,yaw:0,name:'erangel'},adjusted:true};
 const clear=(x,z)=>canTravel(x,z,colliders),boatValid=canSail(cp.boat.x,cp.boat.z),dock=DOCKS[cp.boat.name];
 if((cp.mode==='foot'&&!islandAt(cp.x,cp.z)&&isRetiredIslandArea(cp.x,cp.z))||(cp.boat.name!=='open water'&&!dock)||!boatValid || (dock&&Math.hypot(cp.boat.x-dock.x,cp.boat.z-dock.z)>2))return fallback;
 if(cp.mode==='boat'&&!canSail(cp.x,cp.z))return fallback;
 if(cp.mode==='foot'&&!clear(cp.x,cp.z)){
  // Preserve a nearby safe place when newly solid scenery occupies an old save.
  const swimming=isSwimming(cp.x,cp.z);for(let r=1;r<=12;r+=.5)for(let a=0;a<16;a++){const x=cp.x+r*Math.cos(a*Math.PI/8),z=cp.z+r*Math.sin(a*Math.PI/8);if(isSwimming(x,z)===swimming&&clear(x,z))return {x,z,yaw:cp.yaw,pitch:cp.pitch,flying:false,aboard:false,flyY:cp.flyY,boat:cp.boat,adjusted:true};}
  return fallback;
 }
 if(cp.mode==='flight'&&cp.flyY<Math.max(0,heightAt(cp.x,cp.z),walkingHeight(cp.x,cp.z))+1.7)return fallback;
 return {x:cp.x,z:cp.z,yaw:cp.yaw,pitch:cp.pitch,flying:cp.mode==='flight',aboard:cp.mode==='boat',flyY:cp.flyY,boat:cp.boat,adjusted:false};
}
