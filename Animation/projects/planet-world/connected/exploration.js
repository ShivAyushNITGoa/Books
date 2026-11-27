import {heightAt,biomeAt,WORLD_LIMIT} from './terrain.js';
// Stable, geographically spread points for navigation, not teleport shortcuts.
export function explorationPlaces(){const places=[];for(let row=0;row<5;row++)for(let col=0;col<10;col++){const x=-16000+col*3550+(row%2)*500,z=-14000+row*6800+((col%3)-1)*450;const biome=biomeAt(x,z);places.push({id:`explore:${row*10+col+1}`,name:`${biome} survey ${String(row*10+col+1).padStart(2,'0')}`,x,z,height:heightAt(x,z)});}return places.filter(p=>Math.abs(p.x)<WORLD_LIMIT&&Math.abs(p.z)<WORLD_LIMIT);}
