import {blocks} from './collision.js';
import {ISLANDS,LIMIT,heightAt,surfaceHeight,isWater,isInside,islandAt} from './world.js';
export {heightAt,islandAt};
export const WORLD_LIMIT=LIMIT;
// Each pier is placed along the southern coast, at the first deep water.
export const DOCKS=Object.freeze(Object.fromEntries(ISLANDS.map(i=>{
 let land=i.z,water=i.z;for(let d=0;d<1800;d+=2){const z=i.z+d,h=heightAt(i.x,z);if(h>=3)land=z;if(h< -5&&d>100){water=z+12;break;}}
 return [i.id,Object.freeze({id:i.id,name:i.name,x:i.x,z:water,landZ:land,landY:heightAt(i.x,land),land:{x:i.x,z:land-4}})];
})));
export function dockAt(x,z){return Object.values(DOCKS).find(d=>Math.abs(x-d.x)<=3&&z>=d.landZ-5&&z<=d.z+4)||null;}
export function dockHeight(x,z){const d=dockAt(x,z);if(!d)return null;const t=Math.max(0,Math.min(1,(z-d.landZ)/Math.max(1,d.z-d.landZ)));return d.landY*(1-t)+1.2*t;}
export function walkingHeight(x,z){return dockHeight(x,z)??(isWater(x,z)?.1:surfaceHeight(x,z));}
export function isSwimming(x,z){return !dockAt(x,z)&&isWater(x,z);}
export function canTravel(x,z,colliders=[]){return isInside(x,z)&&!colliders.some(c=>Math.abs(c.x-x)<c.radius+1&&Math.abs(c.z-z)<c.radius+1&&blocks(c,x,z));}
export function canWalk(x,z,colliders=[]){return canTravel(x,z,colliders)&&!isSwimming(x,z);}
export function canSail(x,z){if(!isInside(x,z)||Math.abs(x)>LIMIT-8||Math.abs(z)>LIMIT-8)return false;for(const [dx,dz] of [[0,0],[4,0],[-4,0],[0,4],[0,-4]])if(heightAt(x+dx,z+dz)>-1)return false;return true;}
export function nearbyDock(x,z,distance=40){return Object.values(DOCKS).find(d=>Math.hypot(x-d.x,z-d.z)<distance)||null;}
