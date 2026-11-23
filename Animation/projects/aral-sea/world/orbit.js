import {T,group,box,ball,segment,tube,batch,material} from '../engine/geometry.js';
import {seedRandom} from '../engine/math.js';
let earthSurface,earthClouds;
export async function loadOrbitAssets(){
 const loader=new T.TextureLoader();[earthSurface,earthClouds]=await Promise.all(['surface-8k.jpg','clouds-4k.png'].map(n=>loader.loadAsync(new URL('../assets/earth/'+n,import.meta.url).href)));
 for(const t of [earthSurface,earthClouds]){t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;}
}
export function buildOrbit(parent){
 const root=group(parent),sat=group(root),fixed=group(sat);
 box(fixed,0xc7c9b9,[0,0,0],[1.7,1.6,1.8]);box(fixed,0x9c926d,[0,0,-.94],[1.5,1.45,.08]);
 for(const side of [-1,1]){
  segment(fixed,0x89969a,[side*.8,0,0],[side*5.5,0,0],.065);
  for(let i=0;i<3;i++){
   const x=side*(2.1+i*1.45);box(fixed,0x9daea4,[x,0,0],[1.38,.1,3.5]);box(fixed,0x244e77,[x,.065,0],[1.28,.04,3.34]);
   for(let j=0;j<9;j++)segment(fixed,0x7498a4,[x-.63,.09,-1.5+j*.37],[x+.63,.09,-1.5+j*.37],.012);
   for(const q of [-.21,.21])segment(fixed,0x7498a4,[x+q,.09,-1.65],[x+q,.09,1.65],.012);
  }
 }
 tube(fixed,0x5b696a,[0,-1.2,0],.34,.9);tube(fixed,0x314e5d,[0,-1.7,0],.42,.25);
 const dish=new T.Mesh(new T.SphereGeometry(.7,24,12,0,Math.PI*2,0,Math.PI*.4),new T.MeshStandardMaterial({color:0xd9dbca,side:T.DoubleSide}));dish.position.set(0,1.1,0);fixed.add(dish);
 segment(fixed,0xa0aaa1,[0,1,0],[0,2,0],.03);ball(fixed,0xd5c79c,[0,2,0],.1);
 for(const x of [-.85,.85])for(const z of [-.85,.85])segment(fixed,0x777a6c,[x,-.8,z],[x,.8,z],.025);
 batch(fixed);sat.rotation.set(.22,.24,.16);
 // Actual cartographic coastline atlas, not the old blob-continent globe.
 const earth=new T.Mesh(new T.SphereGeometry(13,80,48),new T.MeshStandardMaterial({map:earthSurface,roughness:1}));earth.position.set(0,-17,-13);root.add(earth);
 const clouds=new T.Mesh(new T.SphereGeometry(13.06,64,40),new T.MeshStandardMaterial({map:earthClouds,transparent:true,opacity:.36,depthWrite:false}));clouds.position.copy(earth.position);root.add(clouds);
 const rng=seedRandom(44);
 const glow=new T.Mesh(new T.SphereGeometry(13.15,64,40),new T.MeshBasicMaterial({color:0x63b4db,transparent:true,opacity:.1,side:T.BackSide,depthWrite:false}));glow.position.copy(earth.position);root.add(glow);
 const stars=[];for(let i=0;i<700;i++)stars.push((rng()-.5)*250,(rng()-.2)*120,-90-rng()*80);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(stars,3));root.add(new T.Points(geo,new T.PointsMaterial({color:0xc4dfdc,size:.15,transparent:true,opacity:.7})));
 return {root,actors:[],update(t){sat.rotation.y=.24+(t-211)*.008;earth.rotation.y=.4+t*.001;clouds.rotation.y=earth.rotation.y+t*.0005;return {cartographicGlobe:true};}};
}
