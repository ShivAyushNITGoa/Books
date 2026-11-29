import {START} from './world.js';
import {THEMED_SITES} from './themed-sites.js';
// Stable IDs and a standalone versioned save. Positions are near (not at) existing site approaches.
export const LANTERN_KEY='planet-world-lost-lantern-v1';
export const FIND_RADIUS=7;
export const CAMP=Object.freeze({x:START.x+10,z:START.z+10});
export const PARTS=Object.freeze([
 {id:'lens',name:'Glass lens',destination:'site:erangel:0',dx:15,dz:0,clue:'At Erangel’s windmill fields, look east of the site approach.',hint:'The lens is 15 metres east of the windmill site approach.'},
 {id:'wick',name:'Spare wick',destination:'site:vikendi:1',dx:-15,dz:0,clue:'At Vikendi’s winter supply camp, search west of the site approach.',hint:'The wick is 15 metres west of the winter supply camp approach.'},
 {id:'frame',name:'Lantern frame',destination:'site:sanhok:1',dx:15,dz:-5,clue:'At Sanhok’s jungle growers, search east and slightly north of the site approach.',hint:'The frame is 15 metres east and 5 metres north of the growers approach.'}
].map(part=>{const site=THEMED_SITES.find(s=>s.id===part.destination);return Object.freeze({...part,x:site.x+part.dx,z:site.z+part.dz});}));
const ids=new Set(PARTS.map(p=>p.id));
export function defaultLantern(){return {version:1,started:false,found:[],assembled:false};}
export function validateLantern(data){
 if(!data||data.version!==1||typeof data.started!=='boolean'||typeof data.assembled!=='boolean'||!Array.isArray(data.found)||data.found.length>PARTS.length||new Set(data.found).size!==data.found.length||data.found.some(id=>!ids.has(id))||(!data.started&&(data.found.length||data.assembled))||(data.assembled&&data.found.length!==PARTS.length))throw Error('Invalid lost lantern progress.');
 return {version:1,started:data.started,found:[...data.found],assembled:data.assembled};
}
export function beginLantern(data){const state=validateLantern(data);state.started=true;return state;}
export function nearby(point,player){return !!point&&!!player&&[point.x,point.z,player.x,player.z].every(Number.isFinite)&&!player.flying&&!player.aboard&&!player.swimming&&Math.hypot(point.x-player.x,point.z-player.z)<=FIND_RADIUS;}
export function collectPart(data,id,player){const state=validateLantern(data),part=PARTS.find(p=>p.id===id);if(!state.started)throw Error('Start the search first.');if(!part)throw Error('Unknown part.');if(state.found.includes(id))throw Error('Part already collected.');if(!nearby(part,player))throw Error('Reach the part on foot first.');state.found.push(id);return state;}
export function assembleLantern(data,player){const state=validateLantern(data);if(!state.started||state.found.length!==PARTS.length)throw Error('Find all three parts first.');if(state.assembled)throw Error('Lantern already assembled.');if(!nearby(CAMP,player))throw Error('Return to the camp on foot to assemble it.');state.assembled=true;return state;}
