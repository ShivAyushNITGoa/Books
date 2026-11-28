import {randomInt} from 'node:crypto';
import {LOOT,WEAPONS} from '../battle/maps.js';

// Version 1 keeps each authored west/east region's supply totals intact, then
// shuffles within that region. This avoids placing both copies of a basic
// supply on one side; it is not a claim of human-tested fairness.
export const LOOT_TABLE_VERSION=1;
export function initialLoot(preset='standard',pick=randomInt){
 const pools=new Map([-1,1].map(side=>[side,LOOT.filter(item=>item.type!=='rifle'&&Math.sign(item.x)===side).map(item=>item.type)]));
 for(const supplies of pools.values())for(let i=supplies.length-1;i>0;i--){
  const j=pick(i+1);
  if(!Number.isInteger(j)||j<0||j>i)throw new Error('Invalid loot selection.');
  [supplies[i],supplies[j]]=[supplies[j],supplies[i]];
 }
 // Put each pair of early survival items in opposite north/south halves too.
 // Repair the eastern assignment without moving either other protected item.
 const anchors=side=>LOOT.filter(item=>item.type!=='rifle'&&Math.sign(item.x)===side);
 const west=anchors(-1),east=anchors(1),north=item=>item.z<0;
 for(const type of ['medkit','armor']){
  const wi=pools.get(-1).indexOf(type),ei=pools.get(1).indexOf(type);
  if(north(west[wi])===north(east[ei])){
   const swap=east.findIndex((item,i)=>north(item)!==north(west[wi])&&!['medkit','armor'].includes(pools.get(1)[i]));
   if(swap<0)throw new Error('Invalid loot anchors.');
   [pools.get(1)[ei],pools.get(1)[swap]]=[pools.get(1)[swap],pools.get(1)[ei]];
  }
 }
 const offsets=new Map([[-1,0],[1,0]]),items=[];
 for(const location of LOOT){
  let type=location.type;if(type!=='rifle'){const side=Math.sign(location.x),index=offsets.get(side);type=pools.get(side)[index];offsets.set(side,index+1);}
  const {x,z}=location;
  if(type==='rifle'){
   items.push({type,x,z,loaded:WEAPONS.rifle.clip});
   items.push({type:'rifle-ammo',x,z,amount:72});
  }else items.push({type,x,z,amount:type==='armor'?75:type==='plate'?40:type==='ammo'?24:1});
 }
 // Fixed, legal equipment anchors, separate from the shuffled supply pool.
 for(const [type,x,z] of [['backpack2',-100,-20],['backpack2',100,20],['backpack3',-25,75],['backpack3',25,-75],['magazine',-100,20],['magazine',100,-20]])items.push({type,x,z});
 if(preset==='scarce')for(const item of items)if(item.type==='rifle-ammo'||item.type==='ammo')item.amount=Math.floor(item.amount/2);
 if(preset==='abundant'){
  for(const item of items)if(item.type==='rifle-ammo'||item.type==='ammo')item.amount*=2;
  for(const item of items.filter(item=>item.type==='medkit'))items.push({...item});
 }
 return items.map((item,id)=>({...item,id,available:true}));
}
