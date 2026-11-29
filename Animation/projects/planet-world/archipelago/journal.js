import {ISLANDS} from './world.js';

// Personal, local-only island discoveries. IDs are authored, never user-supplied names.
export const JOURNAL_KEY='planet-world-island-journal-v1';
const islandIds=new Set(ISLANDS.map(island=>island.id));
// Archived visit IDs remain valid for export and older saves. They are not playable islands.
const historicalIds=new Set([...islandIds,'rondo','deston','paramo','karakin','haven','livik','nusa','aftermath']);
export function validateJournal(data){
 if(!data||data.version!==1||!Array.isArray(data.visited)||data.visited.length>historicalIds.size)throw Error('Invalid island journal.');
 const unique=new Set();for(const id of data.visited){if(typeof id!=='string'||!historicalIds.has(id)||unique.has(id))throw Error('Invalid island journal.');unique.add(id);}
 return {version:1,visited:[...unique]};
}
export function recordVisit(data,id){
 const valid=validateJournal(data);if(!islandIds.has(id))throw Error('Unknown island.');
 return valid.visited.includes(id)?valid:{version:1,visited:[...valid.visited,id]};
}

// Only a grounded explorer can discover an island, never a passing aircraft or boat.
export function discoverableIsland(island,{flying,aboard,swimming}){
 return island&&!flying&&!aboard&&!swimming?island:null;
}
