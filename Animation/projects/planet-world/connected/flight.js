import {heightAt,walkingHeight,RIVER_WEST,RIVER_Z,COAST_WEST,WORLD_EAST,WORLD_SOUTH,WORLD_NORTH,WORLD_LIMIT} from './terrain.js';
// Flight is bounded to the terrain actually built in this prototype.
export const FLIGHT_CEILING=650,CRUISE_HEIGHT=200,EYE_HEIGHT=1.7;
export function insideWorld(x,z){return Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<=WORLD_LIMIT&&Math.abs(z)<=WORLD_LIMIT;}
export function flightFloor(x,z){return Math.max(0,heightAt(x,z),walkingHeight(x,z))+EYE_HEIGHT;}
export function limitAltitude(x,z,y){return Math.max(flightFloor(x,z),Math.min(FLIGHT_CEILING,y));}
// The extended terrain fills the former missing quadrant, so the direct path stays in the same world.
export function flightPath(start,end){if(!insideWorld(start.x,start.z)||!insideWorld(end.x,end.z))return null;return [{x:end.x,z:end.z}];}
export function hoverAltitude(x,z){return Math.min(FLIGHT_CEILING,flightFloor(x,z)+45);}

// Sample the complete movement segment, not just its endpoint, at high flight speeds.
export function flightSegmentClear(start,end,altitude){if(!insideWorld(start.x,start.z)||!insideWorld(end.x,end.z)||!Number.isFinite(altitude))return false;const n=Math.max(1,Math.ceil(Math.hypot(end.x-start.x,end.z-start.z)/10));for(let i=1;i<=n;i++){const t=i/n;if(flightFloor(start.x+(end.x-start.x)*t,start.z+(end.z-start.z)*t)>altitude+.001)return false;}return true;}

// One target per phase avoids opposing pitch adjustments during arrival.
export function flightPitchTarget(phase){return phase==='hover'?-1.02:-.65;}
