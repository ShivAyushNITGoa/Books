import {ISLANDS,islandAt} from './world.js';
import {dockAt} from './terrain.js';
export const LEVEL_KEY='planet-world-levels-v1';
export const LEVEL_RADIUS=40;
// Three exploration objectives followed by a choice of island challenge. IDs are durable.
const observations=[
 ['What marks the Windmill fields?',['A windmill and harvest stacks','A solar panel array','A snowy watchtower'],0,'Look for the windmill and the harvested crop.'],
 ['What collects energy at the solar station?',['A waterwheel','Solar panels','A grain mill'],1,'Look for the flat blue panels.'],
 ['What frames the Jungle shrine?',['A stone gate and lanterns','A freight crane','A snow cabin'],0,'The shrine has a stone gateway and lanterns.'],
 ['What overlooks the Snow watch station?',['A market awning','A timber watchtower','A desert water tank'],1,'Look for the tall timber watchtower.'],
 ['What feature marks the Rice garden?',['A small waterwheel','A solar array','A snow marker'],0,'Look for the waterwheel beside the paddies.']
];
const rewards=[
 ['Erangel Explorer','You explored the village, windmill fields and orchard of Erangel.'],
 ['Miramar Explorer','You crossed the desert mission, solar station and water stop.'],
 ['Sanhok Explorer','You discovered the jungle village, shrine and growers.'],
 ['Vikendi Explorer','You reached the snow village, watch station and winter camp.'],
 ['Taego Explorer','You explored the heritage village, rice garden and threshing yard.']
];
export const LEVELS=Object.freeze(ISLANDS.map((island,i)=>Object.freeze({id:island.id,name:`Level ${i+1} · ${island.name}`,island,reward:rewards[i][0],note:rewards[i][1],
 objectives:Object.freeze([
  Object.freeze({id:'arrival',destination:`island:${island.id}`,type:'visit',label:`Check in at ${island.name} village`}),
  Object.freeze({id:'observation',destination:`site:${island.id}:0`,type:'question',label:'Investigate the local landmark',question:observations[i][0],choices:Object.freeze(observations[i][1]),answer:observations[i][2],hint:observations[i][3]}),
  Object.freeze({id:'explore',destination:`site:${island.id}:1`,type:'visit',label:'Explore the second landmark'}),
  Object.freeze({id:'challenge',type:'challenge',label:'Complete an island mission or map expedition'})
 ])})));
// V1 islands already completed remain unlocked. A V1 player finishes their
// current island under the rules they started with; subsequent islands use V2.
export const defaultLevels=()=>({version:2,completed:0,step:0,legacyCurrent:false});
export function validateLevels(v){
 if(!v||![1,2].includes(v.version)||!Number.isInteger(v.completed)||v.completed<0||v.completed>LEVELS.length||!Number.isInteger(v.step)||v.step<0||v.step>=(v.version===1?3:4)||(v.completed===LEVELS.length&&v.step!==0))throw Error('Invalid level progress.');
 if(v.version===1)return {version:2,completed:v.completed,step:v.step,legacyCurrent:v.completed<LEVELS.length};
 if(typeof v.legacyCurrent!=='boolean'||(v.legacyCurrent&&(v.completed===LEVELS.length||v.step===3)))throw Error('Invalid level progress.');
 return {version:2,completed:v.completed,step:v.step,legacyCurrent:v.legacyCurrent};
}
export function islandUnlocked(state,id){const s=validateLevels(state),index=LEVELS.findIndex(l=>l.id===id);return index>=0&&index<=s.completed;}
export function lockedIslandAt(state,x,z){const island=islandAt(x,z),dock=dockAt(x,z),id=island?.id||dock?.id;return id&&!islandUnlocked(state,id)?LEVELS.find(l=>l.id===id):null;}
export function currentLevel(state){return LEVELS[validateLevels(state).completed]??null;}
export function currentObjective(state){const s=validateLevels(state);return LEVELS[s.completed]?.objectives[s.step]??null;}
export function levelReady(state,point,player){return !!(currentObjective(state)?.type!=='challenge'&&currentObjective(state)&&point&&player&&Number.isFinite(player.x)&&Number.isFinite(player.z)&&!player.flying&&!player.aboard&&!player.swimming&&Math.hypot(player.x-point.x,player.z-point.z)<=LEVEL_RADIUS);}
function finishLevel(next){next.completed++;next.step=0;next.legacyCurrent=false;return next;}
export function completeObjective(state,point,player,answer){const next=validateLevels(state),obj=currentObjective(next);if(!obj)throw Error('All levels are complete.');if(obj.type==='challenge')throw Error('Complete an island mission or map expedition before finishing the level.');if(!levelReady(next,point,player))throw Error(`Reach the objective on foot within ${LEVEL_RADIUS} metres.`);if(obj.type==='question'&&answer!==obj.answer)return {state:next,correct:false,completed:false};next.step++;const completed=next.legacyCurrent&&next.step===3;if(completed)finishLevel(next);return {state:next,correct:true,completed};}
// The caller supplies completion flags for the CURRENT island, from the
// independently guarded mission and expedition saves, not a UI checkbox.
export function completeLevelChallenge(state,{missionDone=false,expeditionDone=false}={}){const next=validateLevels(state),obj=currentObjective(next);if(!obj||obj.type!=='challenge')throw Error('The level challenge is not active.');if(missionDone!==true&&expeditionDone!==true)throw Error('Complete this island’s mission or map expedition first.');finishLevel(next);return {state:next,completed:true};}
