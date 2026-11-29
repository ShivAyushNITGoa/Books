// Stable coordinates for original, authored Erangel scenery.
// These are stable destination IDs; the basin centre is separate from its walkable viewpoint.
export const ERANGEL_RIDGE=Object.freeze({x:-3470,z:-3990,radius:170});
export const ERANGEL_POND=Object.freeze({x:-3990,z:-3450,radius:46,bank:88});
export const ERANGEL_GEOGRAPHY=Object.freeze([
 Object.freeze({id:'nature:erangel:ridge',kind:'nature',name:'Erangel · Pinecrest Ridge',x:ERANGEL_RIDGE.x,z:ERANGEL_RIDGE.z,description:'A raised northern ridge with pine trees and a weathered stone overlook.'}),
 Object.freeze({id:'nature:erangel:pond',kind:'nature',name:'Erangel · Birchwater Pond',x:-3890,z:-3450,description:'A sheltered freshwater basin with a shallow bank and a quiet shore. The pond shares the world’s water rendering.'}),
 Object.freeze({id:'nature:erangel:headland',kind:'nature',name:'Erangel · Westwind Headland',x:-4200,z:-3200,description:'A rugged western promontory marked by wind-shaped rock and views over the open sea.'}),
 Object.freeze({id:'nature:erangel:stone-arch',kind:'nature',name:'Erangel · Northstone Arch',x:-3150,z:-3900,description:'A weathered natural stone arch rises above the northern shore, framed by scattered boulders.'}),
 Object.freeze({id:'nature:erangel:chalk-bluff',kind:'nature',name:'Erangel · Chalkstone Bluff',x:-2150,z:-3100,description:'Pale rock shelves overlook the eastern sea from a grassy coastal slope.'}),
 Object.freeze({id:'nature:erangel:flower-meadow',kind:'nature',name:'Erangel · Goldenflower Meadow',x:-2250,z:-2450,description:'A sunlit southeastern meadow dotted with golden and purple wildflowers.'}),
 Object.freeze({id:'nature:erangel:fern-grove',kind:'nature',name:'Erangel · Fernwood Grove',x:-3670,z:-2700,description:'A sheltered southwestern grove of broadleaf trees, ferns and mossy stones.'})
]);
