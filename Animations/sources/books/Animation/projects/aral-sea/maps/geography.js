import {T} from '../engine/geometry.js';
export const ORIGIN=[60,45.2],SCALE=6.4;
export function projectGeo([lon,lat],height=0){return [(lon-ORIGIN[0])*Math.cos(ORIGIN[1]*Math.PI/180)*SCALE,height,(ORIGIN[1]-lat)*SCALE];}
export function unprojectGeo([x,,z]){return [x/(Math.cos(ORIGIN[1]*Math.PI/180)*SCALE)+ORIGIN[0],ORIGIN[1]-z/SCALE];}
let geography,atlas;
export async function loadGeography(){
 const response=await fetch(new URL('../assets/maps/geography.json',import.meta.url));if(!response.ok)throw Error('Geographic data missing');
 geography=await response.json();atlas=await new T.TextureLoader().loadAsync(new URL('../assets/maps/central-asia-atlas-3k.jpg',import.meta.url).href);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=8;
}
export function getGeography(){if(!geography)throw Error('Call loadGeography first');return geography;}
export function getAtlas(){if(!atlas)throw Error('Call loadGeography first');return atlas;}
export function geographicShape(poly){
 const ring=points=>points.map(p=>{const [x,,z]=projectGeo(p);return new T.Vector2(x,-z);});
 const shape=new T.Shape(ring(poly.outer));for(const hole of poly.holes||[])shape.holes.push(new T.Path(ring(hole)));return shape;
}
