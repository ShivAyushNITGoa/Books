// Coordinates for original, authored scenery on Erangel's expanded north-west coast.
// These are stable destination IDs; the basin centre is separate from its walkable viewpoint.
export const ERANGEL_RIDGE=Object.freeze({x:-3470,z:-3990,radius:170});
export const ERANGEL_POND=Object.freeze({x:-3990,z:-3450,radius:46,bank:88});
export const ERANGEL_GEOGRAPHY=Object.freeze([
 Object.freeze({id:'nature:erangel:ridge',kind:'nature',name:'Erangel · Pinecrest Ridge',x:ERANGEL_RIDGE.x,z:ERANGEL_RIDGE.z,description:'A raised northern ridge with pine trees and a weathered stone overlook.'}),
 Object.freeze({id:'nature:erangel:pond',kind:'nature',name:'Erangel · Birchwater Pond',x:-3890,z:-3450,description:'A sheltered freshwater basin with a shallow bank and a quiet shore. The pond shares the world’s water rendering.'}),
 Object.freeze({id:'nature:erangel:headland',kind:'nature',name:'Erangel · Westwind Headland',x:-4200,z:-3200,description:'A rugged western promontory marked by wind-shaped rock and views over the open sea.'})
]);
