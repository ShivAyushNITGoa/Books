// Original, compact island interpretations, not PUBG map data or a replica.
// World coordinates, terrain and map rendering all use this shared definition.
export const LIMIT=6500;
export const ISLANDS=Object.freeze([
 {id:'erangel',name:'Erangel',theme:'Temperate coast',x:-3000,z:-3000,rx:1050,rz:920,color:'#718b60',shore:'#c8b887',feature:'Hilltop village',description:'Green fields, wooded ridges and a coastal village.'},
 {id:'miramar',name:'Miramar',theme:'Desert highlands',x:0,z:-3000,rx:1080,rz:900,color:'#b49162',shore:'#d2b789',feature:'Desert mission',description:'Dry mesas, a sun-baked settlement and a hilltop mission.'},
 {id:'sanhok',name:'Sanhok',theme:'Tropical jungle',x:3000,z:-3000,rx:1000,rz:950,color:'#4f8656',shore:'#c8b686',feature:'Jungle ruins',description:'Dense tropical forest around a weathered stone sanctuary.'},
 {id:'vikendi',name:'Vikendi',theme:'Snow country',x:-3000,z:0,rx:1030,rz:970,color:'#d1ddd9',shore:'#d5d9c9',feature:'Mountain station',description:'Snowy ridges, conifers and a remote mountain station.'},
 {id:'taego',name:'Taego',theme:'Farmland',x:0,z:0,rx:1050,rz:950,color:'#9aa973',shore:'#c8b787',feature:'Heritage village',description:'Fields and low hills surrounding a tiled-roof village.'},
 {id:'rondo',name:'Rondo',theme:'Mountain gardens',x:3000,z:0,rx:1050,rz:900,color:'#78996a',shore:'#c5b486',feature:'Garden pavilion',description:'Wooded hills and a pavilion overlooking a formal garden.'},
 {id:'deston',name:'Deston',theme:'Coastal city',x:-3000,z:3000,rx:1050,rz:950,color:'#7f9b8b',shore:'#b8b28d',feature:'Waterfront district',description:'A compact waterfront skyline, docks and reclaimed ground.'},
 {id:'paramo',name:'Paramo',theme:'Volcanic island',x:0,z:3000,rx:980,rz:900,color:'#82766a',shore:'#aa9c82',feature:'Volcanic caldera',description:'Black rock slopes, a glowing crater and a research camp.'},
 {id:'karakin',name:'Karakin',theme:'Arid island',x:3000,z:3000,rx:900,rz:800,color:'#c1a375',shore:'#d6c296',feature:'Cliff fort',description:'A rocky, compact island with an ochre hilltop fort.'},
 {id:'haven',name:'Haven',theme:'Industrial harbour',x:-4800,z:4100,rx:650,rz:600,color:'#778782',shore:'#acae98',feature:'Harbour works',description:'A small industrial port of warehouses, stacks and cranes.'}
]);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const smooth=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
const hash=(x,z)=>{let n=Math.sin(x*127.1+z*311.7)*43758.5453123;return n-Math.floor(n)};
export function noise(x,z){const ix=Math.floor(x),iz=Math.floor(z),fx=smooth(x-ix),fz=smooth(z-iz);return mix(mix(hash(ix,iz),hash(ix+1,iz),fx),mix(hash(ix,iz+1),hash(ix+1,iz+1),fx),fz);}
export function islandInfluence(island,x,z){const nx=(x-island.x)/island.rx,nz=(z-island.z)/island.rz,a=Math.atan2(nz,nx),dist=Math.hypot(nx,nz),edge=1+.075*Math.sin(3*a+island.x*.003)+.045*Math.cos(7*a+island.z*.002);return dist/edge;}
export function islandAt(x,z){let nearest=null,distance=Infinity;for(const island of ISLANDS){if(Math.abs(x-island.x)>island.rx*1.2||Math.abs(z-island.z)>island.rz*1.2)continue;const d=islandInfluence(island,x,z);if(d<distance){distance=d;nearest=island;}}return distance<1.08?nearest:null;}
export function heightAt(x,z){const island=islandAt(x,z);if(!island)return -18;const d=islandInfluence(island,x,z),edge=smooth(clamp((1.05-d)/.22,0,1));if(edge===0)return -18;
 const dx=x-island.x,dz=z-island.z,flat=smooth(clamp((Math.hypot(dx,dz)-200)/220,0,1));const hills=noise(x/260,z/260)*30+noise(x/85,z/85)*7;
 let elev=8+hills*flat;
 if(island.id==='vikendi')elev+=flat*noise(x/450,z/450)*35;
 if(island.id==='miramar'||island.id==='karakin')elev+=flat*noise(x/340,z/340)*22;
 if(island.id==='paramo'){const r=Math.hypot(dx+260,dz+180);elev+=Math.max(0,1-Math.abs(r-190)/190)*115;}
 return mix(-18,elev,edge);
}
export function colorAt(x,z,height=heightAt(x,z)){const i=islandAt(x,z);if(!i||height<0)return '#285b6a';if(height<5)return i.shore;return i.color;}
export function isWater(x,z){return heightAt(x,z)<.5;}
export function isInside(x,z){return Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<=LIMIT&&Math.abs(z)<=LIMIT;}
export const START={x:ISLANDS[0].x+90,z:ISLANDS[0].z+200,yaw:Math.atan2(-90,-200)};
