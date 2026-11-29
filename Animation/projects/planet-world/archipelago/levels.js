import {ISLANDS,islandAt} from './world.js';
import {dockAt} from './terrain.js';
export const LEVEL_KEY='planet-world-levels-v1';
export const LEVEL_RADIUS=40;
// A check-in, an observation, and a final visit on each island. IDs are durable.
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
  Object.freeze({id:'explore',destination:`site:${island.id}:1`,type:'visit',label:'Explore the second landmark and finish the level'})
 ])})));
export const defaultLevels=()=>({version:1,completed:0,step:0});
export function validateLevels(v){if(!v||v.version!==1||!Number.isInteger(v.completed)||v.completed<0||v.completed>LEVELS.length||!Number.isInteger(v.step)||v.step<0||v.step>=3||(v.completed===LEVELS.length&&v.step!==0))throw Error('Invalid level progress.');return {version:1,completed:v.completed,step:v.step};}
export function islandUnlocked(state,id){const s=validateLevels(state),index=LEVELS.findIndex(l=>l.id===id);return index>=0&&index<=s.completed;}
export function lockedIslandAt(state,x,z){const island=islandAt(x,z),dock=dockAt(x,z),id=island?.id||dock?.id;return id&&!islandUnlocked(state,id)?LEVELS.find(l=>l.id===id):null;}
export function currentLevel(state){return LEVELS[validateLevels(state).completed]??null;}
export function currentObjective(state){const s=validateLevels(state);return LEVELS[s.completed]?.objectives[s.step]??null;}
export function levelReady(state,point,player){return !!(currentObjective(state)&&point&&player&&Number.isFinite(player.x)&&Number.isFinite(player.z)&&!player.flying&&!player.aboard&&!player.swimming&&Math.hypot(player.x-point.x,player.z-point.z)<=LEVEL_RADIUS);}
export function completeObjective(state,point,player,answer){const next=validateLevels(state),obj=currentObjective(next);if(!obj)throw Error('All levels are complete.');if(!levelReady(next,point,player))throw Error(`Reach the objective on foot within ${LEVEL_RADIUS} metres.`);if(obj.type==='question'&&answer!==obj.answer)return {state:next,correct:false,completed:false};next.step++;const completed=next.step===3;if(completed){next.completed++;next.step=0;}return {state:next,correct:true,completed};}
