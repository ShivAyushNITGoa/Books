import {heightAt,canWalk,biomeAt,WORLD_LIMIT} from './terrain.js';
import {WAYSTATIONS} from './waystations.js';
import {districtDefinitions} from './districts.js';
import {expansionDefinitions} from './expansion-sites.js';
import {locationDesign} from './unique-sites.js';
// Each entry has a different, intentionally composed environment, rather than a survey coordinate.
const definitions=[
 ['Terrace Farm','farm',-2800,-1500,'A small hillside farm with rows of crops, a barn, water trough and windmill.'],
 ['Meadow Botanical Garden','garden',-2500,2600,'A garden of planted beds, flower borders, a pergola and a circular gathering place.'],
 ['Riverstone Ruins','ruins',-5000,-1400,'Weathered arches, broken columns and fallen masonry outline an old stone courtyard.'],
 ['Woodland Camp','camp',-3700,1500,'A sheltered woodland campsite with tents, a stone fire ring, stacked firewood and provisions.'],
 ['Skywatch Observatory','observatory',-6500,-3700,'A domed field station with a separate telescope, instruments and an observation terrace.'],
 ['Windward Energy Field','windfarm',3900,1500,'A group of turning wind turbines stands beside a small maintenance building and equipment.'],
 ['Orchard Commons','orchard',4400,4600,'An orchard of fruit-bearing trees, a timber shelter, baskets and a small farm stand.'],
 ['Stonecutters Quarry','quarry',-7600,2600,'Cut stone blocks, a timber lifting frame and tools mark a working quarry yard.'],
 ['Wetland Research Station','research',7600,-4300,'A field station with a raised platform, sample tables, barrels and observation equipment.'],
 ['Lantern Garden','monastery',7800,2800,'A quiet garden with an entrance gate, a pavilion, lanterns, planted beds and seating.'],
 ['Mosswood Market','market',-10500,-5600,'A village market square with covered stalls, produce, a fountain and a small storehouse.'],
 ['Willow Watermill','mill',-9800,6500,'A timber watermill with a turning wheel, flour sacks and a narrow channel beside nearby water.'],
 ['Golden Vineyards','vineyard',11000,6500,'Rows of vines on timber trellises surround a pressing shed and barrel store.'],
 ['Heritage Railway Yard','railway',-12500,2000,'An old locomotive, carriages, tracks and platform form a quiet railway heritage yard.'],
 ['Stargazer Amphitheatre','amphitheatre',12000,-3800,'Curved stone seating faces a small stage, backed by columns and lanterns.'],
 ['Potters Courtyard','pottery',-14500,-8500,'A pottery workshop with kilns, clay vessels, drying shelves and a sheltered workbench.'],
 ['Glasshouse Conservatory','glasshouse',14500,8500,'A glass-walled conservatory with planting beds, water troughs and a seedling area.'],
 ['Marsh Birdwatch Hide','birdhide',-16000,9000,'A raised birdwatch shelter with benches, viewing equipment and nearby wet ground.'],
 ['Ridge Weather Station','weather',16500,-7000,'A field weather station with instrument masts, a turning wind vane and a control hut.'],
 ['Sunstone Plaza','plaza',18000,3000,'An open stone plaza with a fountain, colonnades, benches and planted borders.']
];
definitions.push(...districtDefinitions(),...expansionDefinitions());
function suitable(x,z){const y=heightAt(x,z);if(y<6||y>90||!canWalk(x+65,z))return false;for(const [dx,dz] of [[0,0],[-40,-40],[-40,40],[40,-40],[40,40],[65,0],[-55,0],[0,55],[0,-55]]){const h=heightAt(x+dx,z+dz);if(h<3||Math.abs(h-y)>7)return false;}return true;}
export function waterNear(x,z){for(const r of [90,150,220,300])for(let i=0;i<16;i++){const a=i*Math.PI/8;if(heightAt(x+Math.cos(a)*r,z+Math.sin(a)*r)<.5)return true;}return false;}
function choose(ax,az,index,type){for(let ring=0;ring<=60;ring++){const n=ring?Math.max(8,ring*8):1;for(let i=0;i<n;i++){const a=i*Math.PI*2/n,x=Math.round(ax+ring*75*Math.cos(a)),z=Math.round(az+ring*75*Math.sin(a));if(Math.abs(x)>WORLD_LIMIT-150||Math.abs(z)>WORLD_LIMIT-150||Math.hypot(x,z)<1800||WAYSTATIONS.some(s=>Math.hypot(x-s.x,z-s.z)<250)||index.within(x,z,400).some(s=>Math.hypot(x-s.x,z-s.z)<400))continue;if(suitable(x,z)&&(!['mill','birdhide'].includes(type)||waterNear(x,z)))return{x,z};}}throw Error(`Cannot place location near ${ax}, ${az}`);}
// Bounded spatial buckets keep vegetation, proximity and streamed scene queries
// local even as the catalogue grows. Exact distance checks remain with callers.
function makeIndex(size=1000){const buckets=new Map(),key=(x,z)=>`${x},${z}`;return {add(site){const k=key(Math.floor(site.x/size),Math.floor(site.z/size));if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(site);},within(x,z,r){const out=[];for(let ix=Math.floor((x-r)/size);ix<=Math.floor((x+r)/size);ix++)for(let iz=Math.floor((z-r)/size);iz<=Math.floor((z+r)/size);iz++){const b=buckets.get(key(ix,iz));if(b)for(const s of b)if(Math.abs(s.x-x)<=r&&Math.abs(s.z-z)<=r)out.push(s);}return out;}};}
const index=makeIndex();
export const LOCATIONS=Object.freeze(definitions.map(([name,type,ax,az,description,variant=0,region=''],i)=>{const {x,z}=choose(ax,az,index,type);const site=Object.freeze({id:`location:${i+1}`,name,type,x,z,y:heightAt(x,z),destination:Object.freeze({x:x+65,z}),biome:biomeAt(x,z),description,variant,region,design:locationDesign(`location:${i+1}`)});index.add(site);return site;}));
export function locationsWithin(x,z,distance){return index.within(x,z,distance);}
export function nearLocation(x,z,distance=80){return locationsWithin(x,z,distance).some(s=>Math.hypot(s.x-x,s.z-z)<distance);}
// The central structures are solid; smaller furnishings are decorative.
export function locationColliders(){return LOCATIONS.map(s=>({x:s.x,z:s.z,radius:s.type==='windfarm'?4:s.type==='camp'?4:7}));}
export function locationNotes(s){return `${s.name}: ${s.description} Its local landmarks include a ${s.design.description}. ${s.biome} terrain, approximately ${Math.round(s.y)} metres above sea level. Coordinates ${s.x}, ${s.z} metres.`;}
