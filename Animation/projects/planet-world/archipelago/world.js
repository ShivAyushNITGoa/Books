import {hamletOffsets} from './hamlet-layout.js';
import {ERANGEL_RIDGE,ERANGEL_POND,ERANGEL_MOUNTAIN,ERANGEL_RIVER,ERANGEL_BEACH} from './erangel-geography.js';
// Original, compact island interpretations, not PUBG map data or a replica.
// World coordinates, terrain and map rendering all use this shared definition.
export const LIMIT=6500;
export const ISLANDS=Object.freeze([
 {id:'erangel',name:'Erangel',theme:'Temperate coast',x:-3000,z:-3000,rx:1050,rz:920,color:'#718b60',shore:'#c8b887',feature:'Hilltop village',description:'Green fields, wooded ridges and a coastal village.'},
 {id:'miramar',name:'Miramar',theme:'Desert highlands',x:0,z:-3000,rx:1080,rz:900,color:'#b49162',shore:'#d2b789',feature:'Desert mission',description:'Dry mesas, a sun-baked settlement and a hilltop mission.'},
 {id:'sanhok',name:'Sanhok',theme:'Tropical jungle',x:3000,z:-3000,rx:1000,rz:950,color:'#4f8656',shore:'#c8b686',feature:'Jungle ruins',description:'Dense tropical forest around a weathered stone sanctuary.'},
 {id:'vikendi',name:'Vikendi',theme:'Snow country',x:-3000,z:0,rx:1030,rz:970,color:'#d1ddd9',shore:'#d5d9c9',feature:'Mountain station',description:'Snowy ridges, conifers and a remote mountain station.'},
 {id:'taego',name:'Taego',theme:'Farmland',x:0,z:0,rx:1050,rz:950,color:'#9aa973',shore:'#c8b787',feature:'Heritage village',description:'Fields and low hills surrounding a tiled-roof village.'}
]);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const smooth=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
const hash=(x,z)=>{let n=Math.sin(x*127.1+z*311.7)*43758.5453123;return n-Math.floor(n)};
export function noise(x,z){const ix=Math.floor(x),iz=Math.floor(z),fx=smooth(x-ix),fz=smooth(z-iz);return mix(mix(hash(ix,iz),hash(ix+1,iz),fx),mix(hash(ix,iz+1),hash(ix+1,iz+1),fx),fz);}
const COASTS={erangel:[.17,.08,1.2,.16],miramar:[.12,.13,2.6,.13],sanhok:[.21,.07,-1.1,.18],vikendi:[.12,.12,.4,.2],taego:[.17,.08,-2.1,.13],rondo:[.10,.17,2.2,.17],deston:[.18,.09,-.4,.18],paramo:[.08,.14,1.5,.1],karakin:[.15,.08,-2.8,.2],haven:[.13,.09,.7,.2],livik:[.17,.08,1.1,.13],nusa:[.15,.06,-.6,.18],aftermath:[.12,.1,2.3,.16]};
function originalInfluence(island,x,z){const nx=(x-island.x)/island.rx,nz=(z-island.z)/island.rz,a=Math.atan2(nz,nx),dist=Math.hypot(nx,nz),[a1,a2,notch,depth]=COASTS[island.id],difference=Math.atan2(Math.sin(a-notch),Math.cos(a-notch)),edge=1+a1*Math.sin(2*a+island.x*.002)+a2*Math.cos(5*a+island.z*.003)-depth*Math.exp(-difference*difference/.16);return dist/edge;}
export function islandInfluence(island,x,z){const original=originalInfluence(island,x,z);if(island.id!=='erangel'||!Number.isFinite(original))return original;
 // Expand the northwest shore while leaving the village, existing sites and south pier intact.
 const nx=(x-island.x)/island.rx,nz=(z-island.z)/island.rz,a=Math.atan2(nz,nx),west=Math.max(0,-Math.cos(a)),north=Math.max(0,-Math.sin(a)),northSide=smooth(clamp((-nz+.2)/.5,0,1));
 const scale=1+.32*west*west*northSide+.22*north*north,weight=smooth(clamp((original-.80)/.25,0,1));return mix(original,original/scale,weight);
}
// Legacy coast footprints are retained only to validate/restore old saved data.
const RETIRED_ISLANDS=Object.freeze([
 {id:'rondo',x:3000,z:0,rx:1050,rz:900},{id:'deston',x:-3000,z:3000,rx:1050,rz:950},
 {id:'paramo',x:0,z:3000,rx:980,rz:900},{id:'karakin',x:3000,z:3000,rx:900,rz:800},
 {id:'haven',x:-4800,z:4100,rx:650,rz:600},{id:'livik',x:-4800,z:-1500,rx:650,rz:600},
 {id:'nusa',x:4800,z:1500,rx:650,rz:600},{id:'aftermath',x:-4800,z:1700,rx:650,rz:600}
]);
export function isRetiredIslandArea(x,z){return Number.isFinite(x)&&Number.isFinite(z)&&RETIRED_ISLANDS.some(i=>islandInfluence(i,x,z)<1.08);}
export function islandAt(x,z){let nearest=null,distance=Infinity;for(const island of ISLANDS){if(Math.abs(x-island.x)>island.rx*(island.id==='erangel'?1.8:1.4)||Math.abs(z-island.z)>island.rz*(island.id==='erangel'?1.8:1.4))continue;const d=islandInfluence(island,x,z);if(d<distance){distance=d;nearest=island;}}return distance<1.08?nearest:null;}
function distanceToSegment(x,z,a,b){const vx=b.x-a.x,vz=b.z-a.z,t=clamp(((x-a.x)*vx+(z-a.z)*vz)/(vx*vx+vz*vz),0,1);return Math.hypot(x-a.x-t*vx,z-a.z-t*vz);}
export function heightAt(x,z){const island=islandAt(x,z);if(!island)return -18;const d=islandInfluence(island,x,z),edge=smooth(clamp((1.05-d)/.22,0,1));if(edge===0)return -18;
 const dx=x-island.x,dz=z-island.z,[hamletA,hamletB]=hamletOffsets(island.id),clearance=Math.min(Math.hypot(dx-hamletA.x,dz-hamletA.z)-85,Math.hypot(dx-hamletB.x,dz-hamletB.z)-85,Math.hypot(dx,dz)-200,Math.hypot(dx+400,dz+120)-65,Math.hypot(dx-400,dz-120)-65,(['erangel','deston'].includes(island.id)?Math.hypot(dx-260,dz+260)-255:Infinity)),flat=smooth(clamp(clearance/180,0,1));const hills=noise(x/260,z/260)*30+noise(x/85,z/85)*7;
 let elev=8+hills*flat;
 if(island.id==='vikendi'||island.id==='livik')elev+=flat*noise(x/450,z/450)*35;
 if(island.id==='miramar'||island.id==='karakin')elev+=flat*noise(x/340,z/340)*22;
 if(island.id==='erangel'){
  // These features are faded in at the former outer shore, never at old settlements.
  const rim=smooth(clamp((originalInfluence(island,x,z)-.82)/.23,0,1));
  const ridge=Math.hypot((x-ERANGEL_RIDGE.x)/ERANGEL_RIDGE.radius,(z-ERANGEL_RIDGE.z)/(ERANGEL_RIDGE.radius*.8));
  elev+=rim*48*smooth(clamp(1-ridge,0,1));
  const pond=Math.hypot(x-ERANGEL_POND.x,z-ERANGEL_POND.z),basin=1-smooth(clamp((pond-ERANGEL_POND.radius)/(ERANGEL_POND.bank-ERANGEL_POND.radius),0,1));
  elev=mix(elev,-10,rim*basin);
 }
 if(island.id==='paramo'){const r=Math.hypot(dx+260,dz+180);elev+=flat*Math.max(0,1-Math.abs(r-190)/190)*115;}
 let height=mix(-18,elev,edge);
 if(island.id==='erangel'){
  const mountain=Math.hypot(x-ERANGEL_MOUNTAIN.x,z-ERANGEL_MOUNTAIN.z);
  if(mountain<ERANGEL_MOUNTAIN.radius)height+=80*smooth(1-mountain/ERANGEL_MOUNTAIN.radius);
  // The channel is a sea-level tidal river; elsewhere terrain remains unchanged.
  if(x>-4400&&x< -3900&&z> -3850&&z< -3550){let d=Infinity;for(let i=1;i<ERANGEL_RIVER.length;i++)d=Math.min(d,distanceToSegment(x,z,ERANGEL_RIVER[i-1],ERANGEL_RIVER[i]));const cut=1-smooth(clamp((d-24)/45,0,1));height=mix(height,Math.min(height,-4),cut);}
 }
 return height;
}
// Height on the same 5 m triangle grid used by streamed terrain. This keeps
// feet and ground vehicles on the rendered surface between mesh vertices.
export function surfaceHeight(x,z){const a=Math.floor(x/5)*5,b=Math.floor(z/5)*5,u=(x-a)/5,v=(z-b)/5,A=heightAt(a,b),B=heightAt(a,b+5),C=heightAt(a+5,b),D=heightAt(a+5,b+5);return u+v<=1?A*(1-u-v)+B*v+C*u:B*(1-u)+C*(1-v)+D*(u+v-1);}
const SHADES={erangel:['#627f57','#7d9663','#8b9a68'],miramar:['#a78156','#bc9969','#c9a876'],sanhok:['#386d49','#4f8656','#65935b'],vikendi:['#c4d2cf','#d5e2df','#aabfbb'],taego:['#8e9e67','#a1af78','#b3b680'],rondo:['#68875c','#78996a','#8ea77b'],deston:['#708b7b','#849e8d','#98a798'],paramo:['#6e645d','#82766a','#958679'],karakin:['#a9875d','#c1a375','#cdb083'],haven:['#6b7d78','#778782','#89928b'],livik:['#668864','#7b9c75','#96ad83'],nusa:['#568d6c','#6ba47b','#8bb58a'],aftermath:['#786d61','#998675','#ac9a86']};
export function colorAt(x,z,height=heightAt(x,z)){const i=islandAt(x,z);if(!i||height<0)return '#285b6a';if(height<5)return i.shore;if(i.id==='erangel'&&Math.hypot(x-ERANGEL_BEACH.x,z-ERANGEL_BEACH.z)<ERANGEL_BEACH.radius&&height<25)return i.shore;if(i.id==='erangel'&&Math.hypot(x-ERANGEL_MOUNTAIN.x,z-ERANGEL_MOUNTAIN.z)<ERANGEL_MOUNTAIN.radius&&height>52)return '#808982';if(height>85&&i.id==='vikendi')return '#eef5f2';if(height>75&&i.id==='paramo')return '#514b48';const n=noise(x/145,z/145);return SHADES[i.id][n<.34?0:n<.67?1:2];}
export function isWater(x,z){return heightAt(x,z)<.5;}
export function isInside(x,z){return Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<=LIMIT&&Math.abs(z)<=LIMIT;}
export const START={x:ISLANDS[0].x,z:ISLANDS[0].z+105,yaw:Math.PI};
