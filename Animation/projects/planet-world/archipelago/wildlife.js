import {THEMED_SITES} from './themed-sites.js';
export const WILDLIFE_KEY='planet-world-wildlife-v1';
export const WATCH_RADIUS=30;
export const FACING_ANGLE=Math.PI/6;
export const WILDLIFE=Object.freeze([
 {id:'meadow',name:'Meadow bird',destination:'site:erangel:0',description:'A small ochre bird rests near the windmill fields.'},
 {id:'snow',name:'Snow bird',destination:'site:vikendi:0',description:'A pale bird watches from the snowy station.'},
 {id:'jungle',name:'Jungle bird',destination:'site:sanhok:0',description:'A green and gold bird perches near the jungle shrine.'}
].map(bird=>{const site=THEMED_SITES.find(s=>s.id===bird.destination);return Object.freeze({...bird,x:site.x+28,z:site.z-8});}));
const ids=new Set(WILDLIFE.map(b=>b.id));
export function defaultWildlife(){return {version:1,observed:[],active:null};}
export function validateWildlife(data){if(!data||data.version!==1||!Array.isArray(data.observed)||data.observed.length>WILDLIFE.length||new Set(data.observed).size!==data.observed.length||data.observed.some(id=>!ids.has(id))||!(data.active===null||ids.has(data.active)))throw Error('Invalid wildlife journal.');return {version:1,observed:[...data.observed],active:data.active};}
export function trackWildlife(data,id){const state=validateWildlife(data);if(!ids.has(id))throw Error('Unknown animal.');state.active=id;return state;}
export function stopTracking(data){const state=validateWildlife(data);state.active=null;return state;}
export function nearWildlife(bird,player){return !!bird&&!!player&&[bird.x,bird.z,player.x,player.z].every(Number.isFinite)&&!player.flying&&!player.aboard&&!player.swimming&&Math.hypot(bird.x-player.x,bird.z-player.z)<=WATCH_RADIUS;}
// Uses horizontal bearing only, not a camera image or a visibility/occlusion test.
export function facingWildlife(bird,player,yaw){if(!bird||!player||![bird.x,bird.z,player.x,player.z,yaw].every(Number.isFinite))return false;const dx=bird.x-player.x,dz=bird.z-player.z;if(Math.hypot(dx,dz)<1)return true;const angle=Math.atan2(dx,dz)-yaw;return Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))<=FACING_ANGLE;}
export function observeWildlife(data,player,yaw,assisted=false){const state=validateWildlife(data),bird=WILDLIFE.find(b=>b.id===state.active);if(!bird)throw Error('Track an animal first.');if(!nearWildlife(bird,player))throw Error('Approach the animal on foot first.');if(!assisted&&!facingWildlife(bird,player,yaw))throw Error('Turn toward the animal, or use assisted sighting.');if(!state.observed.includes(bird.id))state.observed.push(bird.id);state.active=null;return state;}
