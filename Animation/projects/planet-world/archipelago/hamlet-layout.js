// Coordinates are local to each island and shared by terrain and settlement placement.
// Haven's east coast is narrower, so its second neighbourhood sits farther inland.
const COMMON=Object.freeze([{x:-250,z:220},{x:250,z:220}].map(Object.freeze));
const HAVEN=Object.freeze([COMMON[0],Object.freeze({x:220,z:130})]);
export function hamletOffsets(islandId){return islandId==='haven'?HAVEN:COMMON;}
const NAMES={erangel:['Meadow hamlet','Creekside homes'],miramar:['Sunstone village','Mesa homes'],sanhok:['Jungle hamlet','Canopy village'],vikendi:['Snowfield hamlet','Pine village'],taego:['Harvest village','Ricefield homes'],rondo:['Garden village','Hillside homes'],deston:['West residential','South residential'],paramo:['Ridge camp','Research village'],karakin:['Sandstone hamlet','Oasis homes'],haven:['Dockworkers’ homes','Harbour residential'],livik:['Northwood hamlet','Valley cottages'],nusa:['Palm village','Resort homes'],aftermath:['Recovery village','Shelter homes']};
export function hamletPlaces(island){return hamletOffsets(island.id).map((p,index)=>({id:`hamlet:${island.id}:${index}`,name:`${island.name} · ${NAMES[island.id][index]}`,kind:'hamlet',island,x:island.x+p.x,z:island.z+p.z,centerX:island.x+p.x,centerZ:island.z+p.z,index}));}
