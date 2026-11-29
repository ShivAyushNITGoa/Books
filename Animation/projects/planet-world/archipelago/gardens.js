import {THEMED_SITES} from './themed-sites.js';
export const GARDEN_KEY='planet-world-gardens-v1';
export const GARDEN_RADIUS=12;
export const BED_COUNT=6;
export const CROPS=Object.freeze([{id:'flower',name:'Wildflower'},{id:'herb',name:'Herb'},{id:'vegetable',name:'Vegetable'}]);
export const GARDENS=Object.freeze([
 {id:'orchard',name:'Erangel orchard',destination:'site:erangel:1'},
 {id:'jungle',name:'Sanhok growers',destination:'site:sanhok:1'},
 {id:'nursery',name:'Taego nursery',destination:'site:taego:1'}
].map(g=>{const site=THEMED_SITES.find(s=>s.id===g.destination);return Object.freeze({...g,x:site.x+25,z:site.z});}));
export const PANTRY_LIMIT=99;
export const KITCHEN_RADIUS=10;
export const KITCHENS=Object.freeze([GARDENS[0],GARDENS[2]].map(g=>Object.freeze({id:g.id,name:`${g.name} camp kitchen`,x:g.x+20,z:g.z+15})));
export const RECIPES=Object.freeze([
 {id:'tea',name:'Herb tea',ingredients:Object.freeze({herb:1}),description:'One herb.'},
 {id:'soup',name:'Garden soup',ingredients:Object.freeze({herb:1,vegetable:1}),description:'One herb and one vegetable.'},
 {id:'bouquet',name:'Wildflower bouquet',ingredients:Object.freeze({flower:1}),description:'One wildflower; a decoration, not food.'}
]);
const cropIds=new Set(CROPS.map(c=>c.id)),gardenIds=new Set(GARDENS.map(g=>g.id)),kitchenIds=new Set(KITCHENS.map(k=>k.id)),recipeIds=new Set(RECIPES.map(r=>r.id));
export function defaultGardens(){return {version:2,beds:Object.fromEntries(GARDENS.map(g=>[g.id,Array(BED_COUNT).fill(null)])),harvested:[],inventory:Object.fromEntries(CROPS.map(c=>[c.id,0])),recipes:[],display:Object.fromEntries(KITCHENS.map(k=>[k.id,null]))};}
export function validateGardens(value){
 if(!value||![1,2].includes(value.version)||!value.beds||typeof value.beds!=='object'||Array.isArray(value.beds)||!Array.isArray(value.harvested)||value.harvested.length>CROPS.length||new Set(value.harvested).size!==value.harvested.length||value.harvested.some(crop=>!cropIds.has(crop)))throw Error('Invalid garden progress.');
 const keys=Object.keys(value.beds);if(keys.length!==GARDENS.length||keys.some(id=>!gardenIds.has(id)))throw Error('Invalid garden progress.');
 const beds={};for(const g of GARDENS){const plots=value.beds[g.id];if(!Array.isArray(plots)||plots.length!==BED_COUNT)throw Error('Invalid garden beds.');beds[g.id]=plots.map(plot=>{if(plot===null)return null;if(!plot||!cropIds.has(plot.crop)||!['planted','grown'].includes(plot.stage))throw Error('Invalid garden bed.');return {crop:plot.crop,stage:plot.stage};});}
 // Version 1 had no pantry: preserve beds and badges, without inventing past items.
 if(value.version===1){const next=defaultGardens();next.beds=beds;next.harvested=[...value.harvested];return next;}
 if(!value.inventory||typeof value.inventory!=='object'||Array.isArray(value.inventory)||Object.keys(value.inventory).length!==CROPS.length||Object.keys(value.inventory).some(id=>!cropIds.has(id))||CROPS.some(c=>!Number.isInteger(value.inventory[c.id])||value.inventory[c.id]<0||value.inventory[c.id]>PANTRY_LIMIT)||!Array.isArray(value.recipes)||value.recipes.length>RECIPES.length||new Set(value.recipes).size!==value.recipes.length||value.recipes.some(id=>!recipeIds.has(id))||!value.display||typeof value.display!=='object'||Array.isArray(value.display)||Object.keys(value.display).length!==KITCHENS.length||Object.keys(value.display).some(id=>!kitchenIds.has(id))||KITCHENS.some(k=>value.display[k.id]!==null&&(!recipeIds.has(value.display[k.id])||!value.recipes.includes(value.display[k.id]))))throw Error('Invalid pantry or kitchen progress.');
 return {version:2,beds,harvested:[...value.harvested],inventory:Object.fromEntries(CROPS.map(c=>[c.id,value.inventory[c.id]])),recipes:[...value.recipes],display:Object.fromEntries(KITCHENS.map(k=>[k.id,value.display[k.id]]))};
}
export function canCook(kitchen,player){return !!kitchen&&!!player&&[kitchen.x,kitchen.z,player.x,player.z].every(Number.isFinite)&&!player.flying&&!player.aboard&&!player.swimming&&Math.hypot(kitchen.x-player.x,kitchen.z-player.z)<=KITCHEN_RADIUS;}
export function prepareRecipe(data,kitchenId,recipeId,player){
 const state=validateGardens(data),kitchen=KITCHENS.find(k=>k.id===kitchenId),recipe=RECIPES.find(r=>r.id===recipeId);if(!kitchen)throw Error('Unknown kitchen.');if(!recipe)throw Error('Unknown recipe.');if(!canCook(kitchen,player))throw Error('Reach the kitchen on foot first.');if(Object.entries(recipe.ingredients).some(([crop,count])=>state.inventory[crop]<count))throw Error('Harvest the required ingredients first.');for(const [crop,count] of Object.entries(recipe.ingredients))state.inventory[crop]-=count;if(!state.recipes.includes(recipe.id))state.recipes.push(recipe.id);state.display[kitchen.id]=recipe.id;return {state,message:`${recipe.name} prepared and displayed at ${kitchen.name}.`};
}
export function canGarden(garden,player){return !!garden&&!!player&&[garden.x,garden.z,player.x,player.z].every(Number.isFinite)&&!player.flying&&!player.aboard&&!player.swimming&&Math.hypot(garden.x-player.x,garden.z-player.z)<=GARDEN_RADIUS;}
export function gardenAction(data,id,index,action,crop,player){
 const state=validateGardens(data),garden=GARDENS.find(g=>g.id===id);if(!garden)throw Error('Unknown garden.');if(!canGarden(garden,player))throw Error('Reach the garden on foot first.');if(!Number.isInteger(index)||index<0||index>=BED_COUNT)throw Error('Choose a garden bed.');const plot=state.beds[id][index];let message;
 if(action==='plant'){if(plot)throw Error('This bed is occupied.');if(!cropIds.has(crop))throw Error('Choose a seed.');state.beds[id][index]={crop,stage:'planted'};message=`${CROPS.find(c=>c.id===crop).name} planted. Water it to grow.`;}
 else if(action==='water'){if(!plot||plot.stage!=='planted')throw Error('Plant a seed before watering.');plot.stage='grown';message=`${CROPS.find(c=>c.id===plot.crop).name} is fully grown.`;}
 else if(action==='harvest'){if(!plot||plot.stage!=='grown')throw Error('Water the plant before harvesting.');if(state.inventory[plot.crop]>=PANTRY_LIMIT)throw Error('Pantry is full for this crop.');state.inventory[plot.crop]++;if(!state.harvested.includes(plot.crop))state.harvested.push(plot.crop);state.beds[id][index]=null;message=`${CROPS.find(c=>c.id===plot.crop).name} harvested for the pantry. The bed is ready again.`;}
 else if(action==='clear'){if(!plot)throw Error('This bed is already empty.');state.beds[id][index]=null;message='Bed cleared.';}
 else throw Error('Unknown garden action.');return {state,message};
}
