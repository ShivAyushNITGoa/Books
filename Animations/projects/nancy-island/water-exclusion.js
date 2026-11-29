// Dry interiors follow actual hull transforms, including yaw, roll, bobbing and boat scale.
// Unlike hiding the water plane, fragment rejection preserves exterior/underwater water.
import {THREE} from './geometry.js';
export const HULL_WATER_UNIFORMS=`uniform mat4 waterToHull[9];uniform float dryHullActive[9];varying vec3 surfaceWorld;`;
export const HULL_WATER_CLIP=`
 for(int i=0;i<9;i++){
  if(dryHullActive[i]>.5){
   vec3 h=(waterToHull[i]*vec4(surfaceWorld,1.)).xyz;
   if(h.z>=-5.8&&h.z<=6.2&&h.y> -1.4&&h.y<.7){
    float longitudinal=max(0.,1.-pow((h.z+.25)/6.5,2.));
    float section=(.7-h.y)/2.1;
    float beam=1.65*pow(longitudinal,.55)*sqrt(max(0.,1.-section*section));
    if(abs(h.x)<beam)discard;
   }
  }
 }
`;
export function hullContainsLocal(p){if(p.z< -5.8||p.z>6.2||p.y<=-1.4||p.y>=.7)return false;const longitudinal=Math.max(0,1-((p.z+.25)/6.5)**2),section=(.7-p.y)/2.1,beam=1.65*longitudinal**.55*Math.sqrt(Math.max(0,1-section*section));return Math.abs(p.x)<beam;}
export function createWaterExclusion(vessels,material){
 if(vessels.length!==9)throw Error('Register Nancy, three enemy ships, four escape boats and discovery boat');
 const matrices=vessels.map(()=>new THREE.Matrix4()),active=new Float32Array(9),tmp=new THREE.Vector3();material.uniforms.waterToHull={value:matrices};material.uniforms.dryHullActive={value:active};
 const visible=o=>{for(let a=o;a;a=a.parent)if(!a.visible)return false;return true;};
 return{vessels,matrices,active,update(){vessels.forEach((v,i)=>{matrices[i].copy(v.matrixWorld).invert();active[i]=visible(v)?1:0;});},contains(i,world){return active[i]===1&&hullContainsLocal(tmp.copy(world).applyMatrix4(matrices[i]));},stats(){return{registeredHulls:9,activeHulls:Array.from(active).reduce((a,b)=>a+b,0),worldTransformAware:true,fullWaterPlaneHidden:false,submergedInteriorsMayFlood:true};}};
}
