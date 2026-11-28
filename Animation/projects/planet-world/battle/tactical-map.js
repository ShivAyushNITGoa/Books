import {BOUNDS} from './maps.js';

// Both canvases share the same north-up projection. World +x is east; +z is south.
export function mapProjection(size,zoom=1,centerX=0,centerZ=0){
 const scale=size*zoom/(2*BOUNDS);
 return {scale,x:x=>(x-centerX)*scale+size/2,z:z=>(z-centerZ)*scale+size/2,worldX:px=>(px-size/2)/scale+centerX,worldZ:pz=>(pz-size/2)/scale+centerZ};
}
export function panMap(center,dx,dz,zoom){
 const limit=BOUNDS*(1-1/zoom),clamp=n=>Math.max(-limit,Math.min(limit,n))||0;
 return {x:clamp(center.x+dx),z:clamp(center.z+dz)};
}
// Never draw opponents, even when a snapshot includes their visible positions.
export function friendlyMapPlayers(data,selfId){
 const self=data.players.find(p=>p.id===selfId);
 if(!self)return [];
 return data.players.filter(p=>p.alive&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&(p.id===selfId||p.team===self.team));
}
