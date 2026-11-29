export const STORAGE_KEY='planet-world-atlas-v1';
export const defaults=[
 {id:'amazon',name:'Amazon Basin',kind:'Forest',lat:-3,lon:-60},
 {id:'himalayas',name:'The Himalayas',kind:'Mountains',lat:28,lon:86},
 {id:'indian-ocean',name:'Indian Ocean',kind:'Ocean',lat:-15,lon:75}
];
export const kinds=['Forest','Mountains','Ocean','City','Village','River','Other'];
export function validateAtlas(data){
 if(!data||data.version!==1||!Array.isArray(data.locations)||data.locations.length>500)throw Error('Invalid atlas: expected version 1 and up to 500 locations.');
 const ids=new Set();
 const locations=data.locations.map(p=>{
  if(!p||typeof p.id!=='string'||!p.id.trim()||p.id.length>100||ids.has(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>60||!kinds.includes(p.kind)||typeof p.lat!=='number'||!Number.isFinite(p.lat)||p.lat < -90||p.lat > 90||typeof p.lon!=='number'||!Number.isFinite(p.lon)||p.lon < -180||p.lon > 180)throw Error('Invalid location data. Check names, types and coordinates.');
  ids.add(p.id);return {id:p.id,name:p.name.trim(),kind:p.kind,lat:p.lat,lon:p.lon};
 });
 return {version:1,locations};
}
// Three.js sphere UV convention: longitude 0 points along +X, east toward -Z.
export function latLonToXYZ(lat,lon,r=1){const a=lat*Math.PI/180,b=lon*Math.PI/180;return [r*Math.cos(a)*Math.cos(b),r*Math.sin(a),-r*Math.cos(a)*Math.sin(b)];}
export function xyzToLatLon(x,y,z){const r=Math.hypot(x,y,z);return {lat:Math.asin(Math.max(-1,Math.min(1,y/r)))*180/Math.PI,lon:Math.atan2(-z,x)*180/Math.PI};}
