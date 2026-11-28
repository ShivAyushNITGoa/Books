import {randomInt} from 'node:crypto';

// Each route crosses the arena, starting and ending safely inside its edges.
// Direction is server-selected once per match, and is shared with all clients.
export const FLIGHT_ROUTES=Object.freeze([
 Object.freeze({startX:-100,startZ:-100,endX:100,endZ:100}),
 Object.freeze({startX:100,startZ:-100,endX:-100,endZ:100}),
 Object.freeze({startX:100,startZ:100,endX:-100,endZ:-100}),
 Object.freeze({startX:-100,startZ:100,endX:100,endZ:-100}),
 Object.freeze({startX:-100,startZ:0,endX:100,endZ:0}),
 Object.freeze({startX:100,startZ:0,endX:-100,endZ:0}),
 Object.freeze({startX:0,startZ:-100,endX:0,endZ:100}),
 Object.freeze({startX:0,startZ:100,endX:0,endZ:-100})
]);
export function chooseFlightRoute(pick=()=>randomInt(FLIGHT_ROUTES.length)){
 const index=pick();
 if(!Number.isInteger(index)||index<0||index>=FLIGHT_ROUTES.length)throw new Error('Invalid flight route selection.');
 return {...FLIGHT_ROUTES[index]};
}
export function sampleFlight(route,progress){
 const t=Math.max(0,Math.min(1,progress));
 return {...route,x:route.startX+(route.endX-route.startX)*t,z:route.startZ+(route.endZ-route.startZ)*t,progress:t};
}

// Wind is a constant per-match drift vector, pointing toward the named compass direction.
// x increases east and z increases south, matching the minimap. Speeds are m/s.
export const WINDS=Object.freeze(['N','NE','E','SE','S','SW','W','NW'].map((direction,index)=>{
 const angle=index*Math.PI/4;
 return Object.freeze({direction,x:2*Math.sin(angle),z:-2*Math.cos(angle),speed:2});
}));
export function chooseWind(pick=()=>randomInt(WINDS.length)){
 const index=pick();
 if(!Number.isInteger(index)||index<0||index>=WINDS.length)throw new Error('Invalid wind selection.');
 return {...WINDS[index]};
}
