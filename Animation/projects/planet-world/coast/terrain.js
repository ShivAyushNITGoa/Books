import {noise,hash} from '../terrain.js';
export {hash};
export const EXTENT=500, PIER_Z=-80, PIER_START=-30, PIER_END=170, PIER_HALF=5;
export const ISLAND={x:340,z:220,radius:95};
export const HUT={x:350,z:220,w:12,d:12};
export const HARBOUR_LANDING={boatX:185,boatZ:-80,walkX:160,walkZ:-80};
export const ISLAND_LANDING={boatX:215,boatZ:220,walkX:235,walkZ:220};
export const BUILDINGS=Object.freeze([-150,-115].flatMap((x,row)=>[-150,-110,-30,12,54,96,138].map((z,i)=>({x,z,w:19,d:22,h:8+((i+row)%3)*3}))));
export const COMMUNITY=BUILDINGS.find(b=>b.x===-115&&b.z===-30);
export const GUIDE={x:-96,z:-25};
export const COMMUNITY_FURNITURE=Object.freeze([{x:-118,z:-29,w:3,d:2},{x:-122,z:-36,w:1.5,d:6}]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const smooth=t=>t*t*(3-2*t);const mix=(a,b,t)=>a+(b-a)*t;
export function shoreX(z){return 45+17*Math.sin(z/100)+7*Math.sin(z/43+.6);}
export function heightAt(x,z){
 const land=shoreX(z)-x,shore=smooth(clamp((land+12)/36,0,1));
 const hills=92*Math.exp(-(((x+365)/130)**2))*(0.6+.4*noise(x/180,z/140,302))+13*noise(x/110,z/100,303)+3*noise(x/30,z/30,304);
 let natural=mix(-4,3+Math.max(0,land-30)*.012+hills*smooth(clamp((land-10)/100,0,1)),shore);
 // Grade a narrow harbour approach below the pier; keep the surrounding coast natural.
 const harbour=smooth(clamp((20-Math.abs(z-PIER_Z))/8,0,1))*smooth(clamp((x+55)/10,0,1));
 const approach=mix(-4,5,smooth(clamp((land+4)/30,0,1)));
 natural=mix(natural,approach,harbour);
 const town=smooth(clamp((x+240)/50,0,1))*smooth(clamp((-x-15)/30,0,1))*smooth(clamp((225-Math.abs(z))/40,0,1));
 const mainland=mix(natural,5,town);
 // A small offshore island shares this same terrain mesh and water level.
 const d=Math.hypot((x-ISLAND.x)*1.05,(z-ISLAND.z)*.95);
 const rise=smooth(clamp((ISLAND.radius+24-d)/65,0,1));
 const island=-4+rise*(13+2*noise(x/45,z/45,410));
 return Math.max(mainland,island);
}
export function inPier(x,z){return x>=PIER_START&&x<=PIER_END&&Math.abs(z-PIER_Z)<=PIER_HALF;}
export function pierHeight(x){return 5.2;}
export function inIslandPier(x,z){return x>=225&&x<=265&&Math.abs(z-ISLAND.z)<=4;}
export function islandPierHeight(x,z){return Math.max(2.8,heightAt(x,z))+.2;}
export function walkingHeight(x,z){return inPier(x,z)?pierHeight(x):inIslandPier(x,z)?islandPierHeight(x,z):heightAt(x,z);}
export function inFootprint(x,z,margin=1){return [...BUILDINGS,HUT].some(b=>Math.abs(x-b.x)<b.w/2+margin&&Math.abs(z-b.z)<b.d/2+margin);}
// Exterior walls form a real doorway; furniture uses the same footprint data as its meshes.
export function inBuilding(x,z,margin=.45){for(const b of [...BUILDINGS,HUT]){const dx=x-b.x,dz=z-b.z;if(Math.abs(dx)>=b.w/2+margin||Math.abs(dz)>=b.d/2+margin)continue;if(b!==COMMUNITY)return true;const back=dx<=-b.w/2+.5+margin,side=Math.abs(dz)>=b.d/2-.5-margin,front=dx>=b.w/2-.5-margin&&Math.abs(dz)>=2.2-margin;if(back||side||front)return true;for(const f of COMMUNITY_FURNITURE)if(Math.abs(x-f.x)<f.w/2+margin&&Math.abs(z-f.z)<f.d/2+margin)return true;}return false;}
export function canWalk(x,z,objects=[]){if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>EXTENT-5||Math.abs(z)>EXTENT-5||(!inPier(x,z)&&!inIslandPier(x,z)&&heightAt(x,z)<1.1)||inBuilding(x,z))return false;return !objects.some(o=>Math.hypot(x-o.x,z-o.z)<o.radius+.6);}
export function canPlace(x,z){return Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<EXTENT-8&&Math.abs(z)<EXTENT-8&&heightAt(x,z)>2&&!inFootprint(x,z,4)&&!(Math.abs(x+70)<9&&Math.abs(z)<215)&&!(x>PIER_START-10&&x<PIER_END+10&&Math.abs(z-PIER_Z)<PIER_HALF+8)&&!(x>215&&x<275&&Math.abs(z-ISLAND.z)<12);}
export function treePlan(){const out=[];for(let i=-29;i<=29;i++)for(let j=-29;j<=29;j++){const x=i*16+(hash(i,j,111)-.5)*13,z=j*16+(hash(i,j,112)-.5)*13;if(Math.abs(x)>EXTENT-10||Math.abs(z)>EXTENT-10||heightAt(x,z)<4||Math.hypot(x+110,z)<215||Math.hypot(x-ISLAND_LANDING.walkX,z-ISLAND_LANDING.walkZ)<16||Math.hypot(x-HUT.x,z-HUT.z)<18||(x>225&&x<345&&Math.abs(z-ISLAND.z)<7)||Math.abs(z-PIER_Z)<18&&x>-50||hash(i,j,113)<.32)continue;out.push({x,z,y:heightAt(x,z),height:9+hash(i,j,114)*10,radius:.7,yaw:hash(i,j,115)*Math.PI*2,variant:hash(i,j,116)});}return out;}

// Boat uses a conservative footprint and stays on open water away from the pier.
export function canSail(x,z){if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>EXTENT-8||Math.abs(z)>EXTENT-8)return false;for(const [dx,dz] of [[0,0],[4,0],[-4,0],[0,4],[0,-4]])if(heightAt(x+dx,z+dz)>-.8||inPier(x+dx,z+dz)||inIslandPier(x+dx,z+dz))return false;return true;}
export function landingNear(x,z){for(const [name,spot] of [['harbour',HARBOUR_LANDING],['island',ISLAND_LANDING]])if(Math.hypot(x-spot.boatX,z-spot.boatZ)<=24)return {name,...spot};return null;}

export function forestCells(trees,size=128){if(!Number.isFinite(size)||size<=0)throw Error('Invalid cell size.');const cells=new Map();for(const tree of trees){const ix=Math.floor(tree.x/size),iz=Math.floor(tree.z/size),key=`${ix}:${iz}`;if(!cells.has(key))cells.set(key,{ix,iz,x:(ix+.5)*size,z:(iz+.5)*size,size,trees:[]});cells.get(key).trees.push(tree);}return [...cells.values()];}
export function forestCellVisible(cell,x,z,distance){return Math.hypot(cell.x-x,cell.z-z)<=distance+cell.size*Math.SQRT2/2;}
