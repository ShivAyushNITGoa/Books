// Curated single-player adventures use the world's existing, reachable destinations.
export const TRAIL_KEY='planet-world-trails-v1';
export const TRAILS=Object.freeze([
 {id:'homestead',name:'Homestead Trail',description:'Start at the village, then explore a windmill and a neighbourhood.',stops:['island:erangel','site:erangel:0','hamlet:erangel:0']},
 {id:'garden',name:'Garden Trail',description:'Discover a jungle shrine, rice garden and tea garden.',stops:['site:sanhok:0','site:taego:0','site:rondo:0']},
 {id:'frontiers',name:'Frontier Trail',description:'Visit a desert station, a volcano observatory and a tropical market.',stops:['site:miramar:0','site:paramo:0','site:nusa:0']}
].map(t=>Object.freeze({...t,stops:Object.freeze(t.stops)})));
export const STAMP_RADIUS=40;
export function defaultTrails(){return {version:1,active:TRAILS[0].id,progress:Object.fromEntries(TRAILS.map(t=>[t.id,{next:0,earned:false}]))};}
export function validateTrails(data){
 if(!data||data.version!==1||!TRAILS.some(t=>t.id===data.active)||!data.progress||typeof data.progress!=='object'||Array.isArray(data.progress))throw Error('Invalid trail progress.');
 const progress={};for(const trail of TRAILS){const p=data.progress[trail.id];if(!p||!Number.isInteger(p.next)||p.next<0||p.next>trail.stops.length||typeof p.earned!=='boolean'||(p.next===trail.stops.length&&!p.earned))throw Error('Invalid trail progress.');progress[trail.id]={next:p.next,earned:p.earned};}
 if(Object.keys(data.progress).length!==TRAILS.length)throw Error('Invalid trail progress.');
 return {version:1,active:data.active,progress};
}
export function currentStop(data){const state=validateTrails(data),trail=TRAILS.find(t=>t.id===state.active);return trail.stops[state.progress[trail.id].next]??null;}
export function canStamp(data,point,player){
 const stop=currentStop(data);return !!(stop&&point&&player&&!player.flying&&!player.aboard&&!player.swimming&&Number.isFinite(player.x)&&Number.isFinite(player.z)&&Number.isFinite(point.x)&&Number.isFinite(point.z)&&Math.hypot(point.x-player.x,point.z-player.z)<=STAMP_RADIUS);
}
export function stampTrail(data,point,player){
 const state=validateTrails(data);if(!canStamp(state,point,player))throw Error('Reach the next stop on foot before stamping.');const trail=TRAILS.find(t=>t.id===state.active),p=state.progress[trail.id];p.next++;if(p.next===trail.stops.length)p.earned=true;return state;
}
export function selectTrail(data,id){const state=validateTrails(data);if(!TRAILS.some(t=>t.id===id))throw Error('Unknown trail.');state.active=id;return state;}
export function restartTrail(data){const state=validateTrails(data);state.progress[state.active].next=0;return state;}
