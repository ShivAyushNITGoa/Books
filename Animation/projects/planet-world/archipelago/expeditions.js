import {ISLANDS} from './world.js';
import {THEMED_SITES} from './themed-sites.js';

// Three findable, non-solid shards per island. The offsets are relative to the
// approach points rather than landmark centres so existing routes remain useful.
export const EXPEDITION_KEY='planet-world-expeditions-v1';
export const SHARD_RADIUS=15,ASSEMBLE_RADIUS=30;
const names=[
 ['Erangel','Green Coast Map','A map of the fields, orchard and green coast.'],
 ['Miramar','Sunlands Map','A map of the solar station and the desert water stop.'],
 ['Sanhok','Jungle Map','A map of the shrine, jungle village and growers.'],
 ['Vikendi','Snowlands Map','A map of the watch station and winter camp.'],
 ['Taego','Harvest Map','A map of the rice garden and threshing yard.']
];
export const EXPEDITIONS=Object.freeze(ISLANDS.map((island,index)=>{
 const [name,reward,note]=names[index],village={x:island.x,z:island.z+105},a=THEMED_SITES.find(s=>s.id===`site:${island.id}:0`),b=THEMED_SITES.find(s=>s.id===`site:${island.id}:1`);
 const pieces=[
  {id:'village',name:'Village shard',x:village.x-18,z:village.z+18,clue:`Search southwest of the ${name} village approach.`,hint:`18 m west and 18 m south of the village approach.`},
  {id:'landmark',name:'Landmark shard',x:a.x-18,z:a.z-18,clue:`Search northwest of the ${a.name.split(' · ')[1]} approach.`,hint:'18 m west and 18 m north of the landmark approach.'},
  {id:'outpost',name:'Outpost shard',x:b.x-18,z:b.z+18,clue:`Search southwest of the ${b.name.split(' · ')[1]} approach.`,hint:'18 m west and 18 m south of the second landmark approach.'}
 ];
 return Object.freeze({id:island.id,name:`${name} expedition`,village:Object.freeze(village),reward,note,shards:Object.freeze(pieces.map(p=>Object.freeze(p)))});
}));
const expedition=id=>EXPEDITIONS.find(e=>e.id===id);
export function defaultExpeditions(){return {version:1,progress:Object.fromEntries(EXPEDITIONS.map(e=>[e.id,{found:[],assembled:false}]))};}
export function validateExpeditions(data){
 if(!data||data.version!==1||!data.progress||typeof data.progress!=='object'||Array.isArray(data.progress)||Object.keys(data.progress).length!==EXPEDITIONS.length)throw Error('Invalid expedition progress.');
 const progress={};for(const e of EXPEDITIONS){const p=data.progress[e.id];if(!p||!Array.isArray(p.found)||p.found.length>e.shards.length||new Set(p.found).size!==p.found.length||p.found.some(id=>!e.shards.some(s=>s.id===id))||typeof p.assembled!=='boolean'||(p.assembled&&p.found.length!==e.shards.length))throw Error('Invalid expedition progress.');progress[e.id]={found:[...p.found],assembled:p.assembled};}
 return {version:1,progress};
}
function onFootNear(point,player,radius){return !!point&&!!player&&[point.x,point.z,player.x,player.z].every(Number.isFinite)&&!player.flying&&!player.aboard&&!player.swimming&&Math.hypot(point.x-player.x,point.z-player.z)<=radius;}
export function canCollect(data,island,id,player,unlocked){const state=validateExpeditions(data),e=expedition(island),piece=e?.shards.find(s=>s.id===id);return !!(unlocked&&piece&&!state.progress[island].found.includes(id)&&onFootNear(piece,player,SHARD_RADIUS));}
export function collectShard(data,island,id,player,unlocked){const state=validateExpeditions(data);if(!canCollect(state,island,id,player,unlocked))throw Error('Unlock the island and reach an uncollected shard on foot.');state.progress[island].found.push(id);return state;}
export function canAssemble(data,island,player,unlocked){const state=validateExpeditions(data),e=expedition(island),p=state.progress[island];return !!(unlocked&&e&&p&&!p.assembled&&p.found.length===e.shards.length&&onFootNear(e.village,player,ASSEMBLE_RADIUS));}
export function assembleMap(data,island,player,unlocked){const state=validateExpeditions(data);if(!canAssemble(state,island,player,unlocked))throw Error('Find all three shards and return to the unlocked island village on foot.');state.progress[island].assembled=true;return state;}
