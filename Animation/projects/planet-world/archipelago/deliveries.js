import {THEMED_SITES} from './themed-sites.js';
export const DELIVERY_KEY='planet-world-deliveries-v1';
export const DELIVERY_RADIUS=8;
function point(id,dx,dz){const site=THEMED_SITES.find(p=>p.id===id);return Object.freeze({x:site.x+dx,z:site.z+dz,name:site.name});}
export const DELIVERIES=Object.freeze([
 {id:'harvest',name:'Orchard harvest',cargo:'Produce crate',description:'Carry produce from the Erangel orchard to the Sanhok growers.',from:point('site:erangel:1',-23,-8),to:point('site:sanhok:1',-23,8)},
 {id:'monitor',name:'Monitoring supplies',cargo:'Instrument crate',description:'Carry instruments from Miramar’s solar station to Taego’s rice garden.',from:point('site:miramar:0',-23,-8),to:point('site:taego:0',-23,8)},
 {id:'winter',name:'Winter supplies',cargo:'Timber crate',description:'Carry timber from the Taego threshing yard to the Vikendi winter supply camp.',from:point('site:taego:1',-23,-8),to:point('site:vikendi:1',-23,8)}
]);
const ids=new Set(DELIVERIES.map(d=>d.id));
export function defaultDeliveries(){return {version:1,completed:[],active:null};}
export function validateDeliveries(data){
 if(!data||data.version!==1||!Array.isArray(data.completed)||data.completed.length>DELIVERIES.length||new Set(data.completed).size!==data.completed.length||data.completed.some(id=>!ids.has(id))||!(data.active===null||(data.active&&typeof data.active==='object'&&ids.has(data.active.id)&&typeof data.active.carrying==='boolean')))throw Error('Invalid delivery progress.');
 return {version:1,completed:[...data.completed],active:data.active?{id:data.active.id,carrying:data.active.carrying}:null};
}
export function nearDelivery(point,player){return !!point&&!!player&&[point.x,point.z,player.x,player.z].every(Number.isFinite)&&!player.flying&&!player.aboard&&!player.swimming&&Math.hypot(point.x-player.x,point.z-player.z)<=DELIVERY_RADIUS;}
export function startDelivery(data,id){const state=validateDeliveries(data);if(!ids.has(id))throw Error('Unknown delivery.');if(state.active)throw Error('Finish or abandon your current delivery first.');state.active={id,carrying:false};return state;}
export function pickupDelivery(data,player){const state=validateDeliveries(data),d=DELIVERIES.find(d=>d.id===state.active?.id);if(!d)throw Error('Choose a delivery first.');if(state.active.carrying)throw Error('Cargo already picked up.');if(!nearDelivery(d.from,player))throw Error('Reach the pickup on foot first.');state.active.carrying=true;return state;}
export function completeDelivery(data,player){const state=validateDeliveries(data),d=DELIVERIES.find(d=>d.id===state.active?.id);if(!d||!state.active.carrying)throw Error('Pick up the cargo first.');if(!nearDelivery(d.to,player))throw Error('Reach the destination on foot first.');if(!state.completed.includes(d.id))state.completed.push(d.id);state.active=null;return state;}
export function abandonDelivery(data){const state=validateDeliveries(data);if(!state.active)throw Error('No delivery is active.');state.active=null;return state;}
