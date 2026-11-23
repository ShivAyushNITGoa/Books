import {T,group,box,ball,segment,material} from '../engine/geometry.js';
import {groundTexture,flowParticles} from './common.js';
import {mapState} from '../direction/timeline.js';
import {roundedRoute} from '../../../engine/production/rounded-route.js';
import {seedRandom} from '../engine/math.js';
// Authored, generalized north-up coastlines: NOT survey polygons or satellite data.
export const COAST_1960=[[-3,-10],[-1.6,-9.7],[-.8,-8.7],[.1,-9.4],[1,-8.8],[2.2,-9.4],[3.1,-8.8],[4.8,-9.2],[5.5,-8],[5.2,-6.8],[6.5,-6.1],[6.6,-4],[7,-2],[6.9,1],[6.2,3.6],[5.7,5.4],[4.4,7.5],[2.8,9.3],[.8,10],[-1.4,9.6],[-3.4,8.7],[-4.8,7],[-5.6,4.6],[-5.5,1.8],[-5.9,-.7],[-5.6,-3.2],[-4.8,-5],[-5.4,-6.2],[-4.7,-7.2],[-4.6,-9],[-3,-10]];
const NORTH=[[-3.5,-8.9],[-2.2,-9],[-1.2,-8.2],[0,-8.8],[1.4,-8.1],[2.4,-8.6],[4.2,-8.4],[4.5,-7.1],[3.5,-6.6],[2.8,-5.5],[1.3,-5.2],[.3,-6.2],[-1.6,-6.6],[-3.2,-7.3]];
const SOUTH89=[[-4.7,-4.8],[-3.1,-5.6],[-1.2,-4.8],[1.4,-5.3],[4.9,-5.5],[5.8,-3.8],[6,-1],[5.5,2],[4.5,5.1],[2.9,7.4],[1,8.7],[-1,8.9],[-3,7.9],[-4.1,6],[-4.7,3.4],[-4.6,.5],[-5,-2.3]];
const WEST=[[-4.5,-4.2],[-3.7,-4.5],[-3.1,-3],[-3.2,-1],[-3.4,1.5],[-3.6,4],[-3.3,6.5],[-2.8,7.8],[-3.8,7.4],[-4.4,5.5],[-4.6,2.8],[-4.5,0],[-4.8,-2]];
const EAST2000=[[-1.8,-4.5],[.2,-4.7],[3.8,-4.3],[4.7,-2.7],[4.6,.2],[3.6,3.4],[2.1,5.8],[.8,7.1],[-.9,6.7],[-1.5,4.4],[-1.3,1.5],[-1.8,-1.5]];
export const BASINS={
 1960:[COAST_1960],
 1975:[COAST_1960.map(([x,z])=>[x*.9+.15,z*.91])],
 1989:[NORTH,SOUTH89],
 2000:[NORTH.map(([x,z])=>[x*.88,z*.95-.2]),WEST,EAST2000],
 2014:[NORTH.map(([x,z])=>[x*.94+.1,z*.98]),WEST.map(([x,z])=>[x*.94-.2,z*.91])],
};
function polygon(parent,pts,color,y=.07){
 const shape=new T.Shape();pts.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
 const mesh=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color,roughness:.4,metalness:.2}));mesh.rotation.x=-Math.PI/2;mesh.position.y=y;parent.add(mesh);return mesh;
}
function line(parent,pts,color,dashed=false){
 const geo=new T.BufferGeometry().setFromPoints([...pts,pts[0]].map(([x,z])=>new T.Vector3(x,.13,z)));
 const mat=dashed?new T.LineDashedMaterial({color,dashSize:.25,gapSize:.18,transparent:true,opacity:.85}):new T.LineBasicMaterial({color,transparent:true,opacity:.7});
 const l=new T.Line(geo,mat);if(dashed)l.computeLineDistances();parent.add(l);return l;
}
export function buildBasin(parent,n){
 const root=group(parent),ground=new T.Mesh(new T.PlaneGeometry(90,70),new T.MeshStandardMaterial({color:0xd0b78a,map:groundTexture('sand'),roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.06;root.add(ground);
 polygon(root,COAST_1960,0xe5d4ab,0);line(root,COAST_1960,0xebc274,true);
 // Static micro-relief, salt ridges and farm patches remain registered at every date.
 const rng=seedRandom(1960),ridges=group(root);
 for(let i=0;i<70;i++){
  const x=-17+rng()*6,z=(rng()-.5)*33;const pts=[];for(let j=0;j<14;j++)pts.push([x+Math.sin(j*.7+i)*.25,z+j*.4]);line(ridges,pts,0x9f8b67);
 }
 for(let i=0;i<55;i++){const b=box(root,i%3?0xa29f65:0xb2aa72,[10+rng()*9,.015,-13+rng()*27],[.3+rng()*.6,.02,.5+rng()*1.2]);b.rotation.y=-.16;}
 const states={};
 for(const [year,polys] of Object.entries(BASINS)){
  const g=group(root);g.name='basin-'+year;
  for(const pts of polys){polygon(g,pts,year==='1960'?0x286780:0x327d8b);line(g,pts,0x82bebc);}
  // Kok-Aral island / former peninsula: same land marker, not a random blob.
  if(+year<=1975){polygon(g,[[-4.5,-6],[-3,-6.5],[-1.6,-5.9],[-1.8,-5],[-3,-4.7]],0xc6b790,.18);polygon(g,[[0,1.2],[.7,1],[1.1,2.7],[.4,3.5],[-.1,2.8]],0xc7b68e,.18);}
  states[year]=g;
 }
 const rivers=[[[16,.2,17],[11,.2,14],[8,.2,12],[4,.2,11],[1,.2,9.4]],[[19,.2,-14],[14,.2,-13],[10,.2,-10],[7,.2,-9],[4,.2,-7.4]]];
 for(const p of rivers){const curve=roundedRoute(T,p,{bend:.6});root.add(new T.Mesh(new T.TubeGeometry(curve,60,.11,7,false),material(0x4c929a)));}
 const flow=flowParticles(root,rivers,100);
 const branches=[[[8,.2,12],[11,.2,7],[15,.2,7],[15,.2,2]],[[10,.2,-10],[13,.2,-6],[17,.2,-6],[17,.2,-1]]];
 const branchMesh=group(root);for(const p of branches){const curve=roundedRoute(T,p,{bend:.45});branchMesh.add(new T.Mesh(new T.TubeGeometry(curve,48,.065,6,false),material(0x699da1)));}
 const diversion=flowParticles(root,branches,95),reduced=flowParticles(root,rivers,20);
 const evpArray=new Float32Array(160*3),evpGeo=new T.BufferGeometry();evpGeo.setAttribute('position',new T.BufferAttribute(evpArray,3));
 const evp=new T.Points(evpGeo,new T.PointsMaterial({color:0xe8f4e0,size:.07,transparent:true,opacity:.6,depthWrite:false}));root.add(evp);
 // An unobtrusive scan sweeps only the reconstructed model, not claimed sensor data.
 const scan=new T.Mesh(new T.PlaneGeometry(17,.2),new T.MeshBasicMaterial({color:0xb9d8ba,transparent:true,opacity:.08,depthWrite:false}));scan.rotation.x=-Math.PI/2;scan.position.y=.24;root.add(scan);
 return {root,states,update(t,shot){const state=mapState(shot,t,n);for(const [y,g] of Object.entries(states))g.visible=+y===state.year;
  flow.update(t);diversion.update(t);reduced.update(t);
  const diverted=state.year!==1960;flow.points.visible=!diverted;diversion.points.visible=diverted;reduced.points.visible=diverted;branchMesh.visible=diverted;
  evp.visible=!!state.evaporation;
  for(let i=0;i<160;i++){evpArray[i*3]=Math.sin(i*73.1)*4;evpArray[i*3+1]=((t*.5+i*.17)%4)+.2;evpArray[i*3+2]=Math.cos(i*41.3)*7;}evpGeo.attributes.position.needsUpdate=true;
  scan.position.z=(t*.65%24)-12;return {year:state.year,reconstruction:true,basins:BASINS[state.year].length};
 }};
}
