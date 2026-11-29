import {ISLANDS} from './world.js';
// Two deliberately laid-out civic districts, each with public interiors.
export const CIVIC_DISTRICTS=Object.freeze(ISLANDS.filter(i=>i.id==='erangel'||i.id==='deston').map(i=>({id:i.id,island:i,x:i.x+260,z:i.z-260,name:i.id==='erangel'?'Harbour City':'Deston Central'})));
export const SERVICES=Object.freeze([
 {id:'school',name:'School',dx:-65,dz:-50,w:44,d:30,style:'school',wall:'white',roof:'blue'},
 {id:'hospital',name:'Hospital',dx:65,dz:-50,w:44,d:30,style:'hospital',wall:'white',roof:'red'},
 {id:'market',name:'Market',dx:-65,dz:40,w:40,d:28,style:'market',wall:'sand',roof:'green'},
 {id:'library',name:'Library',dx:65,dz:40,w:40,d:28,style:'library',wall:'wall',roof:'dark'}
]);
export function civicPlaces(){return CIVIC_DISTRICTS.flatMap(city=>[{id:`city:${city.id}`,name:`${city.name} · civic square`,x:city.x,z:city.z+60,island:city.island,kind:'city'},...SERVICES.map(s=>({id:`${s.id}:${city.id}`,name:`${city.name} · ${s.name}`,x:city.x+s.dx,z:city.z+s.dz+s.d/2+3,island:city.island,kind:s.id}))]);}
