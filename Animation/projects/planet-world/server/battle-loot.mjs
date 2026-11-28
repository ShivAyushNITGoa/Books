import {randomInt} from 'node:crypto';
import {LOOT,WEAPONS} from '../battle/maps.js';

// Shuffle supply types over authored, collision-tested locations. Rifle locations remain
// fixed so the prototype's eight starting areas retain their weapon coverage.
export function initialLoot(preset='standard',pick=randomInt){
 const supplies=LOOT.filter(item=>item.type!=='rifle').map(item=>item.type);
 for(let i=supplies.length-1;i>0;i--){
  const j=pick(i+1);
  if(!Number.isInteger(j)||j<0||j>i)throw new Error('Invalid loot selection.');
  [supplies[i],supplies[j]]=[supplies[j],supplies[i]];
 }
 let supplyIndex=0;const items=[];
 for(const location of LOOT){
  const type=location.type==='rifle'?'rifle':supplies[supplyIndex++];
  const {x,z}=location;
  if(type==='rifle'){
   items.push({type,x,z,loaded:WEAPONS.rifle.clip});
   items.push({type:'rifle-ammo',x,z,amount:72});
  }else items.push({type,x,z,amount:type==='armor'?75:type==='plate'?40:type==='ammo'?24:1});
 }
 if(preset==='scarce')for(const item of items)if(item.type==='rifle-ammo'||item.type==='ammo')item.amount=Math.floor(item.amount/2);
 if(preset==='abundant'){
  for(const item of items)if(item.type==='rifle-ammo'||item.type==='ammo')item.amount*=2;
  for(const item of items.filter(item=>item.type==='medkit'))items.push({...item});
 }
 return items.map((item,id)=>({...item,id,available:true}));
}
