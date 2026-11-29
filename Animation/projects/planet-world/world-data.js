import {canPlace} from './terrain.js';
export const OBJECT_KEY='planet-world-objects-v1';
export const OBJECT_TYPES=['tree','rock','bench'];
export function validateObjects(data){
 if(!data||data.version!==1||!Array.isArray(data.objects)||data.objects.length>150)throw Error('Expected a version 1 object file with at most 150 objects.');
 const ids=new Set();const objects=data.objects.map(o=>{if(!o||typeof o.id!=='string'||!o.id.trim()||o.id.length>100||ids.has(o.id)||!OBJECT_TYPES.includes(o.type)||typeof o.x!=='number'||typeof o.z!=='number'||!canPlace(o.x,o.z))throw Error('Invalid object, type or placement.');ids.add(o.id);return{id:o.id,type:o.type,x:o.x,z:o.z};});return {version:1,objects};
}
