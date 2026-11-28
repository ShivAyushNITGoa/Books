import {blocked} from '../battle/maps.js';

export const GRENADE=Object.freeze({fuseMs:3000,cooldownMs:750,radius:8,maxDamage:120,throwSpeed:16,upSpeed:8,gravity:18,bodyRadius:.25});

// Small fixed steps are supplied by the match engine. Obstacles use the same
// top-down collision map as players and are conservatively treated as full height.
export function advanceGrenade(g,map,dt){
 const nx=g.x+g.vx*dt,nz=g.z+g.vz*dt,r=GRENADE.bodyRadius;
 if(blocked(map,nx,g.z,r))g.vx*=-.45;else g.x=nx;
 if(blocked(map,g.x,nz,r))g.vz*=-.45;else g.z=nz;
 g.y+=g.vy*dt-.5*GRENADE.gravity*dt*dt;g.vy-=GRENADE.gravity*dt;
 if(g.y<r){g.y=r;g.vy=g.vy< -1?-g.vy*.35:0;g.vx*=.7;g.vz*=.7;}
}
export function explosionDamage(distance){return Math.max(0,GRENADE.maxDamage*(1-distance/GRENADE.radius));}
