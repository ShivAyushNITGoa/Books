import {heightAt,canWalk,biomeAt,WORLD_LIMIT} from './terrain.js';
// Individually named small landmarks in the same continuous heightfield.
const definitions=[
 ['West River Lookout',-1650,-470,'tower'],['Pine Trail Rest',-2300,650,'shelter'],['South Meadow Cairn',-1000,1800,'cairn'],['Eastern Shore Lookout',1900,1150,'tower'],
 ['Highland Observatory',-3600,-2700,'observatory'],['Wildflower Rest',1700,3200,'shelter'],['Stone Ring',-4400,3400,'cairn'],['East Ridge Station',5200,-1700,'observatory'],
 ['Northwood Lookout',-6500,-6400,'tower'],['Lake Country Rest',5800,6400,'shelter'],['Western Cairn',-11000,800,'cairn'],['Eastern Observatory',11000,2500,'observatory'],
 ['Far North Shelter',-3000,-15500,'shelter'],['Southern Lookout',2500,15500,'tower'],['Distant Stone Ring',-18500,12000,'cairn'],['High Plain Observatory',19000,-13000,'observatory'],
 ['Outer West Lookout',-61000,7000,'tower'],['Outer East Rest',63000,-5000,'shelter'],['Outer North Cairn',4000,-67000,'cairn'],['Outer South Observatory',-7000,69000,'observatory'],
 ['Far West Watch',-135000,14000,'tower'],['Far East Haven',137000,-12000,'shelter'],['Far North Stones',9000,-142000,'cairn'],['Far South Survey',-15000,145000,'observatory']
];
function suitable(x,z){if(!canWalk(x,z)||!canWalk(x+25,z))return false;const y=heightAt(x,z);if(y<5||y>98)return false;for(const [dx,dz] of [[-10,0],[10,0],[0,-10],[0,10],[25,0]])if(heightAt(x+dx,z+dz)<3||Math.abs(heightAt(x+dx,z+dz)-y)>3)return false;return true;}
function choose(ax,az){for(let ring=0;ring<=30;ring++){const n=ring?Math.max(8,ring*8):1;for(let i=0;i<n;i++){const angle=i*Math.PI*2/n,x=Math.round(ax+ring*80*Math.cos(angle)),z=Math.round(az+ring*80*Math.sin(angle));if(Math.abs(x)<WORLD_LIMIT-100&&Math.abs(z)<WORLD_LIMIT-100&&suitable(x,z))return {x,z};}}throw Error(`Cannot place landmark near ${ax}, ${az}`);}
export const WAYSTATIONS=Object.freeze(definitions.map(([name,ax,az,type],i)=>{const {x,z}=choose(ax,az);return Object.freeze({id:`station:${i+1}`,name,type,x,z,y:heightAt(x,z),destination:{x:x+25,z},biome:biomeAt(x,z)});}));
export function nearWaystation(x,z,distance=36){return WAYSTATIONS.some(s=>Math.abs(s.x-x)<distance&&Math.abs(s.z-z)<distance&&Math.hypot(s.x-x,s.z-z)<distance);}
export function waystationColliders(){return WAYSTATIONS.map(s=>({x:s.x,z:s.z,radius:s.type==='cairn'?6:5}));}

export function stationNotes(s){const descriptions={tower:'A timber lookout above a small trail rest.',shelter:'A covered rest with a bench and field supplies.',cairn:'A ring of standing stones and a low central cairn.',observatory:'A small domed field observatory for surveying the landscape.'};return `${s.name}: ${descriptions[s.type]} ${s.biome} terrain, approximately ${Math.round(s.y)} metres above sea level. Coordinates ${s.x}, ${s.z} metres.`;}
