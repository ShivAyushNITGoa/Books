import {ERANGEL_GEOGRAPHY} from './erangel-geography.js';
// Four independent, untimed restoration projects on Erangel's existing viewpoints.
export const BEACON_KEY='planet-world-erangel-beacons-v1';
export const BEACON_RADIUS=8,BEACON_OFFSET=5;
export const BEACON_STEPS=Object.freeze([
 Object.freeze({id:'clear',label:'Clear the fallen debris',result:'Debris cleared. The beacon base is ready.'}),
 Object.freeze({id:'lens',label:'Fit the signal lens',result:'Lens fitted. Align the direction vane next.'}),
 Object.freeze({id:'align',label:'Align the direction vane',result:'Direction vane aligned. The beacon is ready to light.'}),
 Object.freeze({id:'light',label:'Light the beacon',result:'Beacon restored! Its signal now glows.'})
]);
export const BEACONS=Object.freeze([
 ['river','Tidewater signal','A beacon beside the tidal river recalls the boats that travel the western channel.','west','Point the vane west toward the open sea.'],
 ['pond','Birchwater signal','A quiet shore beacon marks the sheltered pond and its birch grove.','east','Point the vane east toward the pond viewpoint.'],
 ['beach','Shellwind signal','A shoreline beacon welcomes explorers arriving at the sandy beach.','south','Point the vane south toward the shore.'],
 ['flower-meadow','Goldenflower signal','The meadow beacon marks the wildflower fields for visitors.','north','Point the vane north toward the island interior.']
].map(([id,name,note,direction,clue])=>{const p=ERANGEL_GEOGRAPHY.find(place=>place.id===`nature:erangel:${id}`);return Object.freeze({id,name,note,direction,clue,destination:p.id,x:p.x,z:p.z});}));
export function defaultBeacons(){return {version:1,progress:Object.fromEntries(BEACONS.map(b=>[b.id,0]))};}
export function validateBeacons(value){if(!value||value.version!==1||!value.progress||typeof value.progress!=='object'||Array.isArray(value.progress)||Object.keys(value.progress).length!==BEACONS.length||BEACONS.some(b=>!Number.isInteger(value.progress[b.id])||value.progress[b.id]<0||value.progress[b.id]>BEACON_STEPS.length))throw Error('Invalid beacon progress.');return {version:1,progress:Object.fromEntries(BEACONS.map(b=>[b.id,value.progress[b.id]]))};}
export function nearBeacon(beacon,player){return !!beacon&&!!player&&[beacon.x,beacon.z,player.x,player.z].every(Number.isFinite)&&!player.flying&&!player.aboard&&!player.swimming&&Math.hypot(beacon.x-player.x,beacon.z-player.z)<=BEACON_RADIUS;}
export function workBeacon(data,id,action,player,direction){const state=validateBeacons(data),beacon=BEACONS.find(b=>b.id===id);if(!beacon)throw Error('Unknown beacon.');if(!nearBeacon(beacon,player))throw Error('Reach the beacon on foot first.');const stage=state.progress[id];if(stage===BEACON_STEPS.length)throw Error('This beacon is already restored.');if(!BEACON_STEPS.some(s=>s.id===action))throw Error('Unknown beacon action.');if(BEACON_STEPS[stage].id!==action)throw Error(`First: ${BEACON_STEPS[stage].label.toLowerCase()}.`);if(action==='align'&&direction!==beacon.direction)throw Error('That direction does not match the clue. Try again.');state.progress[id]++;return {state,message:BEACON_STEPS[stage].result};}
