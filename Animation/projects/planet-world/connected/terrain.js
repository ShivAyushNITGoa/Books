import * as coast from '../coast/terrain.js';
import * as river from '../terrain.js';
export const RIVER_X=-1000,RIVER_Z=-280,RIVER_WEST=-1300,RIVER_EAST=-700,COAST_WEST=-500,WORLD_EAST=495,WORLD_SOUTH=-580,WORLD_NORTH=495;
export const WORLD_LIMIT=200000;
export const CHANNEL_Z=RIVER_Z+river.riverCenter(300);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const smooth=t=>t*t*(3-2*t);
export function channelCenter(x){return x<=RIVER_EAST?RIVER_Z+river.riverCenter(x-RIVER_X):CHANNEL_Z;}
// The existing river joins a graded channel through the coastal hills into the ocean.
export function coastHeight(x,z){const base=coast.heightAt(x,z),d=Math.abs(z-CHANNEL_Z),land=coast.shoreX(z)-x;const bank=smooth(clamp((d-river.RIVER_HALF+3)/18,0,1));const mouth=smooth(clamp((land+6)/24,0,1));return base*(1-mouth*(1-bank))+(-1.8)*mouth*(1-bank);}
// Preserve the authored area and blend the surrounding geography into a wider heightfield.
export function expansionBlend(x,z){const dx=Math.max(-1300-x,0,x-500),dz=Math.max(-580-z,0,z-500);return smooth(clamp((Math.hypot(dx,dz)-450)/1600,0,1));}
export function climateAt(x,z){return {moisture:river.noise(x/4200,z/4200,1701),warmth:river.noise(x/6200,z/6200,1702)};}
export function wildHeight(x,z){const continental=river.noise(x/3200,z/3200,1703),detail=river.noise(x/650,z/650,1704),rugged=river.noise(x/1100,z/1100,1705),ridge=1-Math.abs(2*river.noise(x/900,z/900,1706)-1);return -36+continental*82+detail*13+Math.max(0,rugged-.48)*ridge*180;}
export function heightAt(x,z){let base;if(x<=RIVER_EAST)base=river.heightAt(x-RIVER_X,z-RIVER_Z);else if(x<COAST_WEST){const t=smooth((x-RIVER_EAST)/(COAST_WEST-RIVER_EAST));base=river.heightAt(300,z-RIVER_Z)*(1-t)+coastHeight(COAST_WEST,z)*t;}else base=coastHeight(x,z);const t=expansionBlend(x,z);return t?base*(1-t)+wildHeight(x,z)*t:base;}
export function biomeAt(x,z){const h=heightAt(x,z),{moisture,warmth}=climateAt(x,z);if(h<1.1)return 'Water';if(h<5)return 'Shore';if(h>78)return 'Highlands';if(moisture<.36)return warmth>.5?'Drylands':'Grassland';if(moisture>.62)return 'Woodland';return 'Meadow';}
export function terrainColor(x,z,h=heightAt(x,z)){if(h<2.2)return '#b9a982';if(h>95)return '#aeb5a5';if(h>65)return '#7c8977';const {moisture,warmth}=climateAt(x,z);if(moisture<.36)return warmth>.5?'#a59669':'#9a9c70';if(moisture>.62)return '#597b55';return '#718c5b';}
export function isRiverWater(x,z){return expansionBlend(x,z)<1&&x<coast.shoreX(z)&&Math.abs(z-channelCenter(x))<river.RIVER_HALF+1&&(expansionBlend(x,z)===0||heightAt(x,z)<1.1);}
export const DOCKS=Object.freeze({harbour:{name:'harbour',x:185,z:-80},island:{name:'island',x:215,z:220}});
export function gangwayAt(x,z){if(x>=160&&x<=185&&Math.abs(z+80)<=2.5)return 'harbour';if(x>=215&&x<=230&&Math.abs(z-220)<=2.5)return 'island';return null;}
export function gangwayHeight(x,z){const dock=gangwayAt(x,z);if(dock==='harbour')return x<=170?5.2:5.2-(x-170)/15*3.55;if(dock==='island')return x>=225?coast.islandPierHeight(x,z):1.65+(x-215)/10*(coast.islandPierHeight(225,z)-1.65);return null;}
export function walkingHeight(x,z){if(gangwayAt(x,z))return gangwayHeight(x,z);if(x<=RIVER_EAST&&river.onBridge(x-RIVER_X,z-RIVER_Z))return river.bridgeHeight(z-RIVER_Z);if(x>=COAST_WEST&&coast.inPier(x,z))return coast.pierHeight(x);if(x>=COAST_WEST&&coast.inIslandPier(x,z))return coast.islandPierHeight(x,z);if(isSwimming(x,z))return .1;return heightAt(x,z);}
export function isSwimming(x,z){const bridge=x<=RIVER_EAST&&river.onBridge(x-RIVER_X,z-RIVER_Z);if(bridge||coast.inPier(x,z)||coast.inIslandPier(x,z)||gangwayAt(x,z))return false;return isRiverWater(x,z)||heightAt(x,z)<1.1;}
export function canWalk(x,z,colliders=[]){if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>WORLD_LIMIT||Math.abs(z)>WORLD_LIMIT)return false;const bridge=x<=RIVER_EAST&&river.onBridge(x-RIVER_X,z-RIVER_Z);if(!bridge&&isRiverWater(x,z))return false;if(x<=RIVER_EAST&&river.inBuilding(x-RIVER_X,z-RIVER_Z))return false;if(x>=COAST_WEST&&(coast.inBuilding(x,z)||(!coast.inPier(x,z)&&!coast.inIslandPier(x,z)&&!gangwayAt(x,z)&&heightAt(x,z)<1.1)))return false;if(isSwimming(x,z))return false;return !colliders.some(o=>Math.hypot(x-o.x,z-o.z)<o.radius+.6);}
export function canTravel(x,z,colliders=[]){if(canWalk(x,z,colliders))return true;if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>WORLD_LIMIT||Math.abs(z)>WORLD_LIMIT||!isSwimming(x,z))return false;return !colliders.some(o=>Math.hypot(x-o.x,z-o.z)<o.radius+.6);}
// The water remains navigable outside the authored coast too.
export function canSail(x,z){if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>WORLD_LIMIT-8||Math.abs(z)>WORLD_LIMIT-8)return false;for(const [dx,dz] of [[0,0],[4,0],[-4,0],[0,4],[0,-4]])if(heightAt(x+dx,z+dz)>-.8||coast.inPier(x+dx,z+dz)||coast.inIslandPier(x+dx,z+dz))return false;return true;}
export function onTrail(x,z){return x>=-1000&&x<=-70&&Math.abs(z-(RIVER_Z+40))<7 || Math.abs(x+70)<7&&z>=RIVER_Z+40&&z<=-195;}
export function connectedCoastTrees(){return coast.treePlan().filter(t=>!onTrail(t.x,t.z)&&!isRiverWater(t.x,t.z)&&heightAt(t.x,t.z)>4).map(t=>({...t,y:heightAt(t.x,t.z)}));}
export function transitionTrees(){const out=[];for(let x=-690;x<-510;x+=20)for(let z=RIVER_Z-280;z<RIVER_Z+280;z+=20){const xx=x+(river.hash(x,z,901)-.5)*8,zz=z+(river.hash(x,z,902)-.5)*8;if(onTrail(xx,zz)||isRiverWater(xx,zz)||river.hash(x,z,903)<.38)continue;out.push({x:xx,z:zz,y:heightAt(xx,zz),height:9+river.hash(x,z,904)*8,radius:.7});}return out;}
