// Trail and stop IDs are durable save identifiers; never repurpose an ID.
export const TRAIL_KEY='planet-world-trails-v1'; // Keep the original key to migrate existing saves.
const V1=Object.freeze({homestead:['island:erangel','site:erangel:0','hamlet:erangel:0'],garden:['site:sanhok:0','site:taego:0','site:rondo:0'],frontiers:['site:miramar:0','site:paramo:0','site:nusa:0']});
export const TRAILS=Object.freeze([
 {id:'homestead',name:'Homestead Trail',description:'Start at the village, then explore a windmill and a neighbourhood.',stops:V1.homestead},
 {id:'garden',name:'Garden Trail',description:'Discover a jungle shrine, rice garden and orchard.',stops:['site:sanhok:0','site:taego:0','site:erangel:1']},
 {id:'frontiers',name:'Frontier Trail',description:'Visit a desert station, a farm yard and tropical growers.',stops:['site:miramar:0','site:taego:1','site:sanhok:1']},
 {id:'north',name:'Northern Shores',description:'Explore the snow station, winter camp and pine village.',stops:['site:vikendi:0','site:vikendi:1','hamlet:vikendi:1']},
 {id:'recovery',name:'Community Trail',description:'Discover the civic square, desert water stop and school.',stops:['city:erangel','site:miramar:1','school:erangel']}
].map(t=>Object.freeze({...t,stops:Object.freeze(t.stops)})));
export const STAMP_RADIUS=40;
const trailById=id=>TRAILS.find(t=>t.id===id);
const emptyProgress=()=>({completed:[],earned:false});
export function defaultTrails(){return {version:2,active:TRAILS[0].id,progress:Object.fromEntries(TRAILS.map(t=>[t.id,emptyProgress()]))};}
export function validateTrails(data){
 if(!data||!data.progress||typeof data.progress!=='object'||Array.isArray(data.progress)||typeof data.active!=='string'||!/^[a-z0-9-]{1,60}$/.test(data.active))throw Error('Invalid trail progress.');
 if(data.version===1){
  if(Object.keys(data.progress).length!==Object.keys(V1).length||!Object.hasOwn(V1,data.active))throw Error('Invalid v1 trail progress.');
  const migrated=defaultTrails();migrated.active=trailById(data.active)?data.active:TRAILS[0].id;
  for(const [id,stops] of Object.entries(V1)){const p=data.progress[id];if(!p||!Number.isInteger(p.next)||p.next<0||p.next>stops.length||typeof p.earned!=='boolean'||(p.next===stops.length&&!p.earned))throw Error('Invalid v1 trail progress.');migrated.progress[id]={completed:stops.slice(0,p.next),earned:p.earned};}
  return migrated;
 }
 if(data.version!==2)throw Error('Unsupported trail progress version.');
 const entries=Object.entries(data.progress);if(entries.length>100)throw Error('Invalid trail progress.');
 const progress=Object.fromEntries(TRAILS.map(t=>[t.id,emptyProgress()]));
 for(const [id,p] of entries){
  if(!/^[a-z0-9-]{1,60}$/.test(id)||!p||!Array.isArray(p.completed)||p.completed.length>100||typeof p.earned!=='boolean'||p.completed.some(s=>typeof s!=='string'||!s.length||s.length>100)||new Set(p.completed).size!==p.completed.length)throw Error('Invalid trail progress.');
  // Preserve IDs of retired trails and stops instead of silently deleting them.
  progress[id]={completed:[...p.completed],earned:p.earned};
 }
 return {version:2,active:trailById(data.active)?data.active:TRAILS[0].id,progress};
}
export function currentStop(data){const state=validateTrails(data),trail=trailById(state.active),done=state.progress[trail.id].completed;return trail.stops.find(id=>!done.includes(id))??null;}
export function canStamp(data,point,player){const stop=currentStop(data);return !!(stop&&point&&player&&!player.flying&&!player.aboard&&!player.swimming&&Number.isFinite(player.x)&&Number.isFinite(player.z)&&Number.isFinite(point.x)&&Number.isFinite(point.z)&&Math.hypot(point.x-player.x,point.z-player.z)<=STAMP_RADIUS);}
export function stampTrail(data,point,player){const state=validateTrails(data);if(!canStamp(state,point,player))throw Error('Reach the next stop on foot before stamping.');const id=currentStop(state),p=state.progress[state.active];p.completed.push(id);if(!currentStop(state))p.earned=true;return state;}
export function selectTrail(data,id){const state=validateTrails(data);if(!trailById(id))throw Error('Unknown trail.');state.active=id;return state;}
export function restartTrail(data){const state=validateTrails(data);state.progress[state.active].completed=[];return state;}
