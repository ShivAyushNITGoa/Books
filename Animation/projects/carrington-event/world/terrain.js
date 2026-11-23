/** Deterministic regional height field. Surface support and landscape share
 * these functions; no downloaded height maps or tiny chapter-sized floor tiles.
 * Distances are cinematic scene units, not GIS kilometres. */
import {PLACES,TELEGRAPH_ROUTE,groundHeight} from './spatial.js';
import {clamp,smooth} from '../engine/math.js';
const outlines=[
 ['new-england',[[-5100,-4800],[-1400,-5100],[160,-3100],[300,-1700],[170,-700],[143,-430],[132,-285],[92,-170],[45,-60],[38,20],[4,115],[-140,160],[-1100,-220],[-3600,-500]]],
 ['modern-coast',[[290,-160],[800,-410],[2100,-300],[3500,200],[3200,1600],[2100,2900],[600,2300],[330,950],[260,300],[255,70]]],
 ['england',[[1100,-1350],[1450,-2500],[2900,-3800],[4400,-3200],[4600,-1700],[3000,-500],[1900,-140],[1190,-260]]],
 ['tropical',[[-2900,740],[-1550,530],[-790,565],[-560,573],[-420,575],[-260,560],[-65,700],[130,1350],[-380,2800],[-1800,3300],[-3200,1900]]],
];
function catmull(a,b,c,d,t){return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);}
export const LAND_REGIONS=outlines.map(([name,points])=>{
 const coast=[];for(let i=0;i<points.length;i++)for(let j=0;j<10;j++)coast.push([0,1].map(k=>catmull(points[(i+points.length-1)%points.length][k],points[i][k],points[(i+1)%points.length][k],points[(i+2)%points.length][k],j/10)));
 return {name,coast,bounds:[Math.min(...coast.map(p=>p[0])),Math.min(...coast.map(p=>p[1])),Math.max(...coast.map(p=>p[0])),Math.max(...coast.map(p=>p[1]))]};
});
export function segmentDistance(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);}
export function coastDistance(x,z,region){
 let inside=false,d=Infinity;const p=region.coast;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
  d=Math.min(d,segmentDistance(x,z,a,b));
 }
 return inside?d:-d;
}
export function landAt(x,z){
 let best=-Infinity,id=-1;
 LAND_REGIONS.forEach((r,i)=>{if(x<r.bounds[0]-200||x>r.bounds[2]+200||z<r.bounds[1]-200||z>r.bounds[3]+200)return;const d=coastDistance(x,z,r);if(d>best){best=d;id=i;}});
 return {distance:best,region:id};
}
export function hash(x,z){const q=Math.sin(x*127.1+z*311.7)*43758.5453;return q-Math.floor(q);}
export function noise(x,z){const a=Math.floor(x),b=Math.floor(z),u=smooth(x-a),v=smooth(z-b);return (1-v)*((1-u)*hash(a,b)+u*hash(a+1,b))+v*((1-u)*hash(a,b+1)+u*hash(a+1,b+1));}
export function corridorDistance(x,z){
 let d=Infinity;
 for(let i=1;i<TELEGRAPH_ROUTE.length;i++)d=Math.min(d,segmentDistance(x,z,[TELEGRAPH_ROUTE[i-1][0],TELEGRAPH_ROUTE[i-1][2]],[TELEGRAPH_ROUTE[i][0],TELEGRAPH_ROUTE[i][2]]));
 return d;
}
export const FARM_SITES=[[-69,-85],[-46,-160],[-20,-235],[-95,-330],[-130,-480],[1640,-680],[1430,-780],...Array.from({length:9},(_,k)=>[-650-k*48,890+k*30])];
export function developmentMask(x,z){
 let m=1;
 for(const [name,p] of Object.entries(PLACES))if(name!=='space'){
  const radius=['city','quebec'].includes(name)?115:['gallery','grid','transformers','control'].includes(name)?55:name==='harbour'?83:58;
  m=Math.min(m,smooth((Math.hypot(x-p[0],z-p[2])-radius)/65));
 }
 m=Math.min(m,smooth((corridorDistance(x,z)-25)/40));
 // Existing coast road / bridge stays graded to its original support surface.
 const bridge=[[10,80],[90,120],[190,170],[300,220],[435,225]];
 for(let i=1;i<bridge.length;i++)m=Math.min(m,smooth((segmentDistance(x,z,bridge[i-1],bridge[i])-18)/30));
 return m;
}
function rawElevation(x,z,coast=landAt(x,z)){
 if(coast.distance<=0)return 0;
 const hills=(noise(x/230,z/230)*42+noise(x/79,z/79)*13+noise(x/27,z/27)*3);
 const peaks=180*Math.exp(-(((x+1900)/1150)**2)-(((z+650)/1150)**2))+150*Math.exp(-(((x+1100)/850)**2)-(((z-1540)/850)**2))+100*Math.exp(-(((x-2350)/950)**2)-(((z+1100)/1250)**2));
 return (hills+peaks)*smooth(coast.distance/100);
}
const FARM_GRADES=FARM_SITES.map(([x,z])=>[x,z,rawElevation(x,z)*developmentMask(x,z)]);
export function elevation(x,z,coast=landAt(x,z)){
 let height=rawElevation(x,z,coast)*developmentMask(x,z);
 for(const [fx,fz,grade] of FARM_GRADES){const d=Math.hypot(x-fx,z-fz);if(d<63){const w=smooth((d-28)/35);height=grade*(1-w)+height*w;}}
 return height;
}
export function surfaceHeight(x,z){return groundHeight(x,z)+elevation(x,z);}
export const TERRAIN_QUALITY={nearCell:5,regionalCell:20,farCell:40,tileSize:320,textureSize:4096,worldBounds:[-5440,-5440,5120,3840]};
export function terrainStep(x,z){let d=Infinity;for(const [name,p] of Object.entries(PLACES))if(name!=='space')d=Math.min(d,Math.hypot(x-p[0],z-p[2]));return d<650?5:d<1600?20:40;}
export function terrainColor(x,z,coast=landAt(x,z)){
 const h=elevation(x,z,coast),n=noise(x/35,z/35),beach=1-smooth((coast.distance-2)/14),stone=smooth((h-125)/80);
 const grass=coast.region===3?[.35+n*.10,.43+n*.09,.25+n*.055]:[.25+n*.09,.35+n*.10,.24+n*.06];
 return grass.map((v,i)=>v*(1-beach)*(1-stone)+[.61,.55,.39][i]*beach+[.36,.39,.38][i]*stone*(1-beach));
}

/** Shared 40-unit edge samples join 5/20/40-unit meshes without open cracks. */
export function terrainVertexHeight(x,z){
 const onX=Math.abs(x/320-Math.round(x/320))<1e-7,onZ=Math.abs(z/320-Math.round(z/320))<1e-7;
 if(onX){const a=Math.floor(z/40)*40,u=(z-a)/40;return surfaceHeight(x,a)*(1-u)+surfaceHeight(x,a+40)*u;}
 if(onZ){const a=Math.floor(x/40)*40,u=(x-a)/40;return surfaceHeight(a,z)*(1-u)+surfaceHeight(a+40,z)*u;}
 return surfaceHeight(x,z);
}
