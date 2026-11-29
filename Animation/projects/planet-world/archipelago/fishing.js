import {DOCKS} from './terrain.js';
// A small, untimed catch-and-release game, not a real fishing simulation.
export const FISH_KEY='planet-world-fishing-v1';
export const FISH_RADIUS=8;
export const FISH_SPOTS=Object.freeze([
 {id:'erangel',name:'Erangel pier',fish:'Silver shoal fish',description:'A silvery fish from the temperate coast.'},
 {id:'miramar',name:'Miramar pier',fish:'Desert coast fish',description:'A golden fish from the warm desert coast.'},
 {id:'nusa',name:'Sanhok pier',fish:'Tropical reef fish',description:'A bright fish from the tropical coast.',dock:'sanhok'}
].map(spot=>Object.freeze({...spot,x:DOCKS[spot.dock||spot.id].x,z:DOCKS[spot.dock||spot.id].z-6})));
const byId=new Map(FISH_SPOTS.map(s=>[s.id,s]));
export function defaultFishing(){return {version:1,caught:[]};}
export function validateFishing(data){if(!data||data.version!==1||!Array.isArray(data.caught)||data.caught.length>FISH_SPOTS.length||new Set(data.caught).size!==data.caught.length||data.caught.some(id=>!byId.has(id)))throw Error('Invalid fishing journal.');return {version:1,caught:[...data.caught]};}
export function canFish(spot,player){return !!spot&&!!player&&[spot.x,spot.z,player.x,player.z].every(Number.isFinite)&&!player.flying&&!player.aboard&&!player.swimming&&Math.hypot(spot.x-player.x,spot.z-player.z)<=FISH_RADIUS;}
export function castLine(id,player){const spot=byId.get(id);if(!spot)throw Error('Unknown fishing pier.');if(!canFish(spot,player))throw Error('Reach the fishing spot on foot first.');return {spot:id,remaining:4,tension:0};}
export function fishingMove(session,action,player){
 const spot=byId.get(session?.spot);if(!spot||!Number.isInteger(session.remaining)||session.remaining<1||session.remaining>4||!Number.isInteger(session.tension)||session.tension<0||session.tension>3)throw Error('Invalid fishing session.');
 if(!canFish(spot,player))throw Error('Return to the fishing spot on foot.');
 if(action==='ease'){const tension=Math.max(0,session.tension-1);return {session:{...session,tension},caught:null,message:session.tension?'You ease the line.':'The line is already slack.'};}
 if(action!=='reel')throw Error('Unknown fishing action.');
 const tension=session.tension+2;if(tension>3)return {session:null,caught:null,message:'The line slipped! Cast again and ease the tension between reels.'};
 const remaining=session.remaining-1;if(!remaining)return {session:null,caught:spot.id,message:`${spot.fish} caught and released!`};
 return {session:{...session,remaining,tension},caught:null,message:'You reel the fish closer.'};
}
export function recordCatch(data,id){const state=validateFishing(data);if(!byId.has(id))throw Error('Unknown fishing pier.');if(!state.caught.includes(id))state.caught.push(id);return state;}
