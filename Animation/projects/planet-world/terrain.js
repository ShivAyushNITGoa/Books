// A single deterministic, illustrative local heightfield in metres.
export const EXTENT=300, RIVER_HALF=19;
export const BRIDGE_HALF_WIDTH=3, BRIDGE_START=-32, BRIDGE_END=36;
export const BUILDINGS=Object.freeze([{x:-21,z:77,w:12,d:10},{x:23,z:78,w:12,d:10},{x:-24,z:104,w:12,d:10},{x:25,z:106,w:12,d:10}]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
export function hash(x,z,seed=0){let n=Math.imul(x|0,374761393)^Math.imul(z|0,668265263)^Math.imul(seed|0,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
export function noise(x,z,seed=0){const a=Math.floor(x),b=Math.floor(z),u=smooth(x-a),v=smooth(z-b);return mix(mix(hash(a,b,seed),hash(a+1,b,seed),u),mix(hash(a,b+1,seed),hash(a+1,b+1,seed),u),v);}
export function riverCenter(x){return 8*Math.sin(x/70)+5*Math.sin(x/33+.4);}
export function riverDistance(x,z){return Math.abs(z-riverCenter(x));}
export function heightAt(x,z){
 const d=riverDistance(x,z),bank=smooth(clamp((d-RIVER_HALF+3)/18,0,1));
 const land=1.1+3.4*noise(x/100,z/100,1)+1.5*noise(x/36,z/36,2)+.35*noise(x/9,z/9,3);
 const natural=mix(-1.8,land,bank);
 // The hamlet occupies a gently graded clearing; banks stay natural.
 const village=smooth(clamp((96-Math.hypot(x,z-85))/32,0,1))*smooth(clamp((z-38)/12,0,1));
 return mix(natural,3.6,village);
}
export function onBridge(x,z){return Math.abs(x)<=BRIDGE_HALF_WIDTH && z>=BRIDGE_START && z<=BRIDGE_END;}
export function bridgeHeight(z){const middle=3.5;if(z<BRIDGE_START+10)return mix(heightAt(0,BRIDGE_START),middle,smooth(clamp((z-BRIDGE_START)/10,0,1)));if(z>BRIDGE_END-10)return mix(middle,heightAt(0,BRIDGE_END),smooth(clamp((z-(BRIDGE_END-10))/10,0,1)));return middle;}
export function walkingHeight(x,z){return onBridge(x,z)?bridgeHeight(z):heightAt(x,z);}
export function inBuilding(x,z,margin=.6){return BUILDINGS.some(b=>Math.abs(x-b.x)<b.w/2+margin&&Math.abs(z-b.z)<b.d/2+margin);}
export function canWalk(x,z,trees=[]){if(Math.abs(x)>EXTENT-3||Math.abs(z)>EXTENT-3||(!onBridge(x,z)&&riverDistance(x,z)<RIVER_HALF+1)||inBuilding(x,z))return false;return !trees.some(t=>(x-t.x)**2+(z-t.z)**2<(t.radius+.5)**2);}
export function canPlace(x,z){return Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<EXTENT-4&&Math.abs(z)<EXTENT-4&&riverDistance(x,z)>RIVER_HALF+5&&!inBuilding(x,z,3)&&!(Math.abs(x)<8&&z>BRIDGE_START-8&&z<BRIDGE_END+15);}
export function treePlan(){
 const trees=[];const cell=13;
 for(let i=-22;i<=22;i++)for(let j=-22;j<=22;j++){
  const x=i*cell+(hash(i,j,1)-.5)*cell*.9,z=j*cell+(hash(i,j,2)-.5)*cell*.9;
  if(Math.abs(x)>EXTENT-8||Math.abs(z)>EXTENT-8||riverDistance(x,z)<RIVER_HALF+7||Math.hypot(x,z+38)<16||Math.hypot(x,z-85)<85||(Math.abs(x)<10&&z>BRIDGE_START-16&&z<BRIDGE_END+25)||hash(i,j,3)<.20)continue;
  const h=10+hash(i,j,4)*13;trees.push({x,z,y:heightAt(x,z),height:h,radius:.34+h*.016,variant:hash(i,j,5),rotation:hash(i,j,6)*Math.PI*2,order:hash(i,j,7)});
 }
 return trees.sort((a,b)=>a.order-b.order);
}
