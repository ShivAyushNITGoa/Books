import {T,group,box,ball,tube,segment,batch,material} from '../engine/geometry.js';
import {mapState} from '../direction/timeline.js';
// Stylized map of the Americas for the "spread across the continents" beats.
// Two continent shapes (North + South America) drawn as extruded silhouettes,
// with migration paths flowing southward over time. The camera NEVER rotates
// over this map (fixed aim, zoom only — enforced in lenses.js).
const NORTH=[
 [-130,68],[-128,70],[-118,71],[-95,73],[-80,73],[-62,67],[-58,52],[-66,44],[-70,42],[-78,35],[-80,25],[-84,22],[-90,29],[-95,29],[-105,26],[-110,24],[-117,30],[-124,38],[-125,44],[-130,55],[-130,68]
];
const SOUTH=[
 [-80,12],[-72,11],[-60,8],[-50,0],[-35,-6],[-38,-15],[-48,-25],[-58,-35],[-65,-45],[-70,-55],[-75,-52],[-72,-42],[-70,-25],[-78,-15],[-80,-5],[-80,12]
];
function shape(points,y){
 const shape=new T.Shape();
 points.forEach((p,i)=>{const x=p[0]*1.4,z=-p[1]*1.4;if(i)shape.lineTo(x,-z);else shape.moveTo(x,-z);});
 return shape;
}
export function buildAmericasSpread(parent,n){
 const root=group(parent);
 // Ocean plane
 const ocean=new T.Mesh(new T.PlaneGeometry(240,160),new T.MeshStandardMaterial({color:0x2d5a6a,roughness:.7}));
 ocean.rotation.x=-Math.PI/2;ocean.position.y=-.2;root.add(ocean);
 // Continent silhouettes
 const northMesh=new T.Mesh(new T.ShapeGeometry(shape(NORTH,0)),new T.MeshStandardMaterial({color:0x8a7a52,roughness:1,side:T.DoubleSide}));
 northMesh.rotation.x=-Math.PI/2;northMesh.position.set(0,.05,-10);root.add(northMesh);
 const southMesh=new T.Mesh(new T.ShapeGeometry(shape(SOUTH,0)),new T.MeshStandardMaterial({color:0x7a6a42,roughness:1,side:T.DoubleSide}));
 southMesh.rotation.x=-Math.PI/2;southMesh.position.set(10,.05,20);root.add(southMesh);
 // Migration path: a glowing line flowing from Beringia (top) down through both continents
 const pathPts=NORTH.concat(SOUTH).map(p=>new T.Vector3(p[0]*1.4,0.3,-p[1]*1.4+10));
 const pathGeo=new T.BufferGeometry().setFromPoints(pathPts);
 const path=new T.Line(pathGeo,new T.LineBasicMaterial({color:0xf5c86c,transparent:true,opacity:.8,depthWrite:false}));
 root.add(path);
 // Migration flow particles travelling south
 const flowArr=new Float32Array(120*3),flowGeo=new T.BufferGeometry();flowGeo.setAttribute('position',new T.BufferAttribute(flowArr,3));
 const flow=new T.Points(flowGeo,new T.PointsMaterial({color:0xffe0a0,size:.3,transparent:true,opacity:.9,depthWrite:false}));root.add(flow);
 // Spread markers (settlement dots) that appear over time
 const markers=group(root);
 const markerGeo=new T.BufferGeometry();const markerPos=new Float32Array(40*3);markerGeo.setAttribute('position',new T.BufferAttribute(markerPos,3));
 const markerPts=new T.Points(markerGeo,new T.PointsMaterial({color:0xf5c86c,size:.25,transparent:true,opacity:.95,depthWrite:false}));root.add(markerPts);
 const markerLocs=[[-90,40],[-75,35],[-100,30],[-85,25],[-70,20],[-95,15],[-80,10],[-60,5],[-50,-10],[-45,-25],[-55,-35],[-70,-45]];
 markerLocs.forEach((p,i)=>{markerPos[i*3]=p[0]*1.4;markerPos[i*3+1]=.4;markerPos[i*3+2]=-p[1]*1.4+10;});
 // Beringia start marker
 const startMarker=ball(root,0xf5c86c,[0,.5,-60],.6);
 return {root,actors:[],update(t,shot){
  const st=mapState(shot,t,n);
  const u=Math.max(0,Math.min(1,st.spread));
  // Fade the migration path and markers in as the spread progresses
  path.material.opacity=.2+u*.6;
  flow.material.opacity=.3+u*.6;
  // Animate flow particles down the path
  for(let i=0;i<120;i++){const f=(t*.04+i*.618033)%1;const idx=Math.floor(f*(pathPts.length-1));const a=pathPts[idx],b=pathPts[Math.min(idx+1,pathPts.length-1)];flowArr[i*3]=a.x+(b.x-a.x)*(f*pathPts.length-idx);flowArr[i*3+1]=.35;flowArr[i*3+2]=a.z+(b.z-a.z)*(f*pathPts.length-idx);}
  flowGeo.attributes.position.needsUpdate=true;
  // Reveal markers progressively
  markerPts.material.opacity=u*.95;
  startMarker.scale.setScalar(.6+Math.sin(t*2)*.1);
  return {spread:u,reveal:st.reveal,continents:2,markers:markerLocs.length};
 }};
}
