// Server-only safe-zone plan. Clients receive the current and next circle, not later targets.
import {randomInt} from 'node:crypto';
import {BOUNDS} from '../battle/maps.js';

export const INITIAL_CIRCLE=Object.freeze({x:0,z:0,radius:165});
export const ZONE_PHASES=Object.freeze([
 Object.freeze({waitMs:45000,shrinkMs:35000,radius:115,damage:2}),
 Object.freeze({waitMs:20000,shrinkMs:35000,radius:75,damage:4}),
 Object.freeze({waitMs:15000,shrinkMs:30000,radius:40,damage:6}),
 Object.freeze({waitMs:10000,shrinkMs:25000,radius:18,damage:10})
]);
export const FINAL_DAMAGE=12;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const randomFloat=()=>randomInt(0,16777216)/16777216;
const rounded=n=>Math.round(n*1000)/1000;

export function createZonePlan(random=randomFloat){
 let previous=INITIAL_CIRCLE,offset=0;
 return ZONE_PHASES.map((phase,index)=>{
  const angleSample=random(),distanceSample=random();
  if(!Number.isFinite(angleSample)||angleSample<0||angleSample>=1||!Number.isFinite(distanceSample)||distanceSample<0||distanceSample>=1)throw new Error('Invalid zone random source.');
  // Keep a margin inside the previous circle and fit every target inside the arena.
  const travel=(previous.radius-phase.radius)*.65*Math.sqrt(distanceSample),angle=angleSample*Math.PI*2,edge=BOUNDS-phase.radius;
  const target=Object.freeze({x:rounded(clamp(previous.x+Math.cos(angle)*travel,-edge,edge)),z:rounded(clamp(previous.z+Math.sin(angle)*travel,-edge,edge)),radius:phase.radius});
  const entry=Object.freeze({phase:index+1,from:previous,target,waitStart:offset,shrinkStart:offset+phase.waitMs,end:offset+phase.waitMs+phase.shrinkMs,damage:phase.damage});
  previous=target;offset=entry.end;return entry;
 });
}

export function sampleZone(plan,elapsed,startedAt=0){
 const t=Math.max(0,elapsed);
 for(const item of plan){
  if(t<item.shrinkStart)return {phase:item.phase,stage:'waiting',...item.from,target:{...item.target},endsAt:startedAt+item.shrinkStart,damagePerSecond:item.damage};
  if(t<item.end){const f=(t-item.shrinkStart)/(item.end-item.shrinkStart);return {phase:item.phase,stage:'shrinking',x:item.from.x+(item.target.x-item.from.x)*f,z:item.from.z+(item.target.z-item.from.z)*f,radius:item.from.radius+(item.target.radius-item.from.radius)*f,target:{...item.target},endsAt:startedAt+item.end,damagePerSecond:item.damage};}
 }
 const last=plan.at(-1);return {phase:last.phase,stage:'final',...last.target,target:null,endsAt:null,damagePerSecond:FINAL_DAMAGE};
}
