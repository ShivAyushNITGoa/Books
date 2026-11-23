import {T,group,box,tube,ball,segment,batch,material,building,fence,lamp} from './common.js';
import {LAND_REGIONS,landAt,elevation,surfaceHeight,terrainColor,terrainStep,developmentMask,corridorDistance,noise,hash,TERRAIN_QUALITY,terrainVertexHeight,FARM_SITES} from './terrain.js';
import {PLACES,groundHeight,PLANET_RADIUS} from './spatial.js';
import {seedRandom,smooth} from '../engine/math.js';

function groundTexture(){
 const c=document.createElement('canvas');c.width=c.height=TERRAIN_QUALITY.textureSize;const ctx=c.getContext('2d'),rng=seedRandom(402859);
 ctx.fillStyle='#b4b5a2';ctx.fillRect(0,0,c.width,c.height);
 for(let i=0;i<220000;i++){
  const v=105+Math.floor(rng()*115);ctx.fillStyle=`rgba(${v},${v+3},${v-8},${.12+rng()*.35})`;
  const x=rng()*4096,y=rng()*4096;ctx.fillRect(x,y,.5+rng()*3,1+rng()*9);
 }
 for(let i=0;i<3500;i++){ctx.strokeStyle='rgba(236,224,192,.14)';ctx.beginPath();const x=rng()*4096,y=rng()*4096;ctx.moveTo(x,y);ctx.lineTo(x+12*rng(),y+35*rng());ctx.stroke();}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;return map;
}
function appendTriangle(positions,colors,uvs,points){
 for(const p of points){const c=landAt(p[0],p[1]);positions.push(p[0],terrainVertexHeight(...p)-.09,p[1]);colors.push(...terrainColor(...p,c));uvs.push(p[0]/48,p[1]/48);}
}
function clipped(a,b,c){
 const polygon=[a,b,c],result=[];
 for(let i=0;i<3;i++){
  const p=polygon[i],q=polygon[(i+1)%3];
  if(p[2]>=0)result.push(p);
  if((p[2]>=0)!==(q[2]>=0)){const t=p[2]/(p[2]-q[2]);result.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,0]);}
 }
 return result;
}
export const TREE_SPECIES=['white pine','red spruce','broadleaf oak','silver birch','coastal acacia','young sapling','tropical palm'];
function coloredGeometry(parts){
 const positions=[],normals=[],colors=[];
 for(const {geo,color,scale=[1,1,1],position=[0,0,0],rotation=[0,0,0]} of parts){
  const g=geo.index?geo.toNonIndexed():geo.clone(),m=new T.Matrix4().compose(new T.Vector3(...position),new T.Quaternion().setFromEuler(new T.Euler(...rotation)),new T.Vector3(...scale));g.applyMatrix4(m);
  positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);const col=new T.Color(color);for(let i=0;i<g.attributes.position.count;i++)colors.push(col.r,col.g,col.b);g.dispose();
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));return g;
}
function treeGeometry(type,far=false){
 const parts=[],trunk=new T.CylinderGeometry(.11,.20,3.8,far?6:8),leaf=new T.IcosahedronGeometry(1,far?0:1),cone=new T.ConeGeometry(1,1,far?6:10);
 const add=(geo,color,position,scale=[1,1,1],rotation=[0,0,0])=>parts.push({geo,color,position,scale,rotation});
 add(trunk,type===3?0xaab4a1:0x65503c,[0,1.9,0]);
 if(type<2){
  for(let j=0;j<4;j++)add(cone,type===0?0x365c48:0x315649,[0,2.5+j*.85,0],[1.65-j*.3,2.9,1.65-j*.3]);
 }else if(type===6){
  for(let j=0;j<10;j++){const a=j*Math.PI/5;add(leaf,0x587c47,[Math.cos(a)*1.2,4.3,Math.sin(a)*1.2],[1.9,.10,.35],[0,-a,.18]);}
 }else{
  for(let j=0;j<6;j++){
   const a=j*2.4;add(leaf,[0x526e3e,0x78924b,0x6f8650,0x82935c][(j+type)%4],[Math.cos(a)*.8,3.7+(j%3)*.55,Math.sin(a)*.8],[1.15,type===3?1.5:1.0,1.1]);
   if(!far)add(trunk,0x655640,[Math.cos(a)*.45,2.7,Math.sin(a)*.45],[.33,.55,.33],[Math.sin(a)*.45,0,Math.cos(a)*.45]);
  }
 }
 const geometry=coloredGeometry(parts);trunk.dispose();leaf.dispose();cone.dispose();return geometry;
}
function makeForests(root){
 const rng=seedRandom(4201859),bins=new Map(),records=[];
 function add(x,z,size,species){
  const land=landAt(x,z);if(land.distance<20||FARM_SITES.some(p=>Math.hypot(x-p[0],z-p[1])<31))return;
  const key=`${Math.floor(x/320)}:${Math.floor(z/320)}:${species}`;
  if(!bins.has(key))bins.set(key,{species,items:[]});bins.get(key).items.push({x,z,size,angle:rng()*Math.PI*2});records.push({x,z,species});
 }
 // Biome-scale woodland, not a small decorative ring around each desk.
 for(let z=-4800;z<3300;z+=37)for(let x=-4800;x<4400;x+=37){
  const px=x+rng()*32,pz=z+rng()*32,land=landAt(px,pz);
  if(land.distance<35||developmentMask(px,pz)<.16||corridorDistance(px,pz)<28)continue;
  if(noise(px/180,pz/180)<.27||rng()>.83)continue;
  const species=land.region===3?(rng()<.45?6:4):Math.floor(rng()*6);
  add(px,pz,1.1+rng()*1.1,species);
 }
 // Denser edge woodland along the actual photographed line journey, with
 // deliberately preserved road/pole clearance and mixed ages/silhouettes.
 for(let i=0;i<2400;i++){
  const x=-280+rng()*410,z=-1050+rng()*1150,land=landAt(x,z);
  if(land.distance<20||developmentMask(x,z)<.05||corridorDistance(x,z)<29)continue;
  add(x,z,.65+rng()*1.15,Math.floor(rng()*6));
 }
 // Connected woodland masses supply near/mid/far depth rather than an even
 // lawn of isolated trees. Clearings preserve buildings, fields and the line.
 for(const [cx,cz,radius] of [[-180,-150,145],[-55,-395,140],[1380,-790,180],[-470,-1000,230],[-710,900,230]]){
  for(let z=cz-radius;z<cz+radius;z+=11)for(let x=cx-radius;x<cx+radius;x+=11){
   const px=x+rng()*7,pz=z+rng()*7;if(Math.hypot(px-cx,pz-cz)>radius||developmentMask(px,pz)<.10||corridorDistance(px,pz)<30)continue;
   add(px,pz,.9+rng()*1.1,cz>500?(rng()<.45?6:4):Math.floor(rng()*6));
  }
 }
 const geometries=TREE_SPECIES.map((_,i)=>treeGeometry(i)),farGeometries=TREE_SPECIES.map((_,i)=>treeGeometry(i,true)),mat=new T.MeshLambertMaterial({vertexColors:true}),matrix=new T.Object3D(),meshes=[];
 for(const bin of bins.values()){
  const mesh=new T.InstancedMesh(geometries[bin.species],mat,bin.items.length);mesh.name='woodland:'+TREE_SPECIES[bin.species];
  bin.items.forEach((p,i)=>{matrix.position.set(p.x,surfaceHeight(p.x,p.z)-.08,p.z);matrix.rotation.set(0,p.angle,0);const s=p.size*(bin.species===5?.55:1);matrix.scale.set(s,s,s);matrix.updateMatrix();mesh.setMatrixAt(i,matrix.matrix);mesh.setColorAt(i,new T.Color().setScalar(.82+hash(p.x,p.z)*.28));});
  mesh.computeBoundingSphere();mesh.userData.sourceMatrices=new Float32Array(mesh.instanceMatrix.array);mesh.userData.sourceColors=new Float32Array(mesh.instanceColor.array);mesh.userData.treeSpheres=bin.items.map(p=>[p.x,surfaceHeight(p.x,p.z)+p.size*3,p.z,p.size*8]);mesh.frustumCulled=false;root.add(mesh);
  // Identical tree positions, height, species and crown clusters. Only distant
  // tessellation/hidden twig detail changes once trees occupy a few pixels.
  const far=new T.InstancedMesh(farGeometries[bin.species],mat,mesh.count);far.instanceMatrix=mesh.instanceMatrix;far.instanceColor=mesh.instanceColor;far.computeBoundingSphere();far.name='distant:'+mesh.name;far.frustumCulled=false;root.add(far);mesh.userData.far=far;meshes.push(mesh);
 }
 return {meshes,count:records.length,species:TREE_SPECIES.length};
}
function detailPatch(root,x,z,build){const r=group(root,[x,surfaceHeight(x,z),z]);build(r);batch(r);return r;}
function makeCountryside(root){
 const patches=[];
 // Visible farms, orchards and field boundaries alongside the rural route.
 for(const [i,p] of [[-69,-85],[-46,-160],[-20,-235],[-95,-330],[-130,-480],[1640,-680],[1430,-780]].entries()){
  const [x,z]=p;patches.push(detailPatch(root,x,z,r=>{
   box(r,0x5f7045,[0,.015,0],[27,.035,22]);
   for(let j=-9;j<11;j+=1.5)box(r,j%3?0x7a8051:0x827b4a,[0,.055,j],[25,.04,.30]);
   building(r,{x:-15,z:-8,w:6,h:3.7,d:5,color:i%2?0x87694e:0x9d6e50});
   const roof=new T.Mesh(new T.ConeGeometry(4.8,2,4),material(0x4d5a58));roof.rotation.y=Math.PI/4;roof.position.set(-15,4.8,-8);r.add(roof);
   fence(r,0,12,30);for(const xx of [-14,14])fence(r,xx,-12,4);
   for(let j=0;j<5;j++)ball(r,0x8d9a66,[10+j*.4,.24,-10],[.35,.25,.30]);
  }));
 }
 // Large stepped agricultural landscape inland from the tropical waterfront.
 for(let k=0;k<9;k++)patches.push(detailPatch(root,-650-k*48,880+k*30,r=>{
  for(let j=0;j<4;j++){box(r,0x576f3e,[0,j*.075,j*7],[42,.12+j*.15,6.6]);for(let x=-19;x<20;x+=2)box(r,0x89965b,[x,j*.15+.12,j*7],[.15,.22,6]);}
 }));
 return patches;
}
function makeSettlementDetail(root){
 const patches=[];
 for(const [name,p] of Object.entries(PLACES))if(name!=='space'){
  patches.push(detailPatch(root,p[0],p[2],r=>{
   const modern=['city','quebec','control','gallery','grid','transformers'].includes(name);
   if(modern&&!['city','quebec'].includes(name))return;
   if(modern){
    for(const z of [5.2,-5.2]){box(r,0x89918b,[0,.04,z],[155,.10,1.6]);for(let x=-75;x<=75;x+=3)box(r,0x555f5b,[x,.105,z],[.04,.015,1.55]);}
    for(let x=-68;x<=68;x+=17){
     box(r,0x4c5d54,[x,.18,-6.7],[3.4,.36,2]);
     tube(r,0x687258,[x,1.25,-6.7],.10,2.2);for(let j=0;j<3;j++)ball(r,0x617b51,[x+Math.sin(j*3)*.5,2.1+j*.33,-6.7],[.8,.65,.7]);
     box(r,0x464c49,[x+4,.12,4.7],[1.3,.07,.45]);for(let j=0;j<5;j++)box(r,0x202f32,[x+3.5+j*.22,.16,4.7],[.10,.04,.43]);
     box(r,0x324a4e,[x+6,.65,5.8],[.5,1.3,.5]);
    }
    for(const crossing of [-5,42])for(let x=-2.8;x<3;x+=.85)box(r,0xd5cbb0,[crossing+x,.11,0],[.40,.02,7]);
    for(const z of [-32,-45])for(let x=-55;x<60;x+=13){
     if(['grid','transformers'].includes(name))continue;
     building(r,{x,z,w:7,h:4+(Math.floor(Math.abs(x))%4),d:8,color:0x627269,modern:true});
     box(r,0x7c8974,[x,1.1,z-1],[1.6,2.2,1.6]);
    }
   }else{
    for(const x of [-31,-20,18,30]){
     box(r,0x778078,[x,.06,6.2],[7,.12,1.5]);fence(r,x,-8,6);
     for(let j=0;j<3;j++){tube(r,0x6d5036,[x+j*.6,.45,-7],.20,.8);tube(r,0x382f29,[x+j*.6,.46,-7],.21,.045);}
     box(r,0x8c7553,[x+2,.45,4.8],[.7,.9,.7]);
    }
    if(name==='harbour'){
     for(let x=-42;x<45;x+=8){tube(r,0x343d3b,[x,.40,-3.1],.17,.8);tube(r,0x8a7555,[x,.34,-3.1],.25,.10);}
     for(let x=-36;x<40;x+=13){box(r,0x956c43,[x,.65,8],[1.2,1.3,1]);box(r,0x7f5c3e,[x+1,.4,8.7],[.9,.8,1]);}
    }
   }
  }));
 }
 return patches;
}
export function makeLandscape(scene){
 const root=group(scene),ground=group(root),vegetation=group(root),details=group(root),tiles=[];
 const texture=groundTexture(),landMat=new T.MeshLambertMaterial({map:texture,vertexColors:true,transparent:true});
 const [xmin,zmin,xmax,zmax]=TERRAIN_QUALITY.worldBounds,S=TERRAIN_QUALITY.tileSize;let triangles=0;
 for(let z=zmin;z<zmax;z+=S)for(let x=xmin;x<xmax;x+=S){
  if(!LAND_REGIONS.some(r=>x+S>=r.bounds[0]&&x<=r.bounds[2]&&z+S>=r.bounds[1]&&z<=r.bounds[3]))continue;
  const step=terrainStep(x+S/2,z+S/2),n=S/step,positions=[],colors=[],uvs=[],rows=[];
  for(let j=0;j<=n;j++){rows[j]=[];for(let i=0;i<=n;i++){const px=x+i*step,pz=z+j*step;rows[j][i]=[px,pz,landAt(px,pz).distance];}}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)for(const tri of [[rows[j][i],rows[j+1][i],rows[j][i+1]],[rows[j][i+1],rows[j+1][i],rows[j+1][i+1]]]){
   const poly=clipped(...tri);for(let k=1;k<poly.length-1;k++)appendTriangle(positions,colors,uvs,[poly[0],poly[k],poly[k+1]].map(p=>[p[0],p[1]]));
  }
  if(!positions.length)continue;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T.Mesh(g,landMat);m.name=`terrain:${x}:${z}:${step}m`;m.userData.projected=true;ground.add(m);tiles.push(m);triangles+=positions.length/9;
 }
 // Ocean is the SAME sphere projection, not a raised rectangular stage.
 const seaGeo=new T.PlaneGeometry(12000,10800,150,135);seaGeo.rotateX(-Math.PI/2);const sa=seaGeo.attributes.position;
 for(let i=0;i<sa.count;i++)sa.setY(i,groundHeight(sa.getX(i),sa.getZ(i))-.32);seaGeo.computeVertexNormals();
 const seaMat=new T.MeshStandardMaterial({color:0x1e4858,roughness:.74,metalness:.05,transparent:true});
 seaMat.onBeforeCompile=shader=>{shader.uniforms.filmTime={value:0};seaMat.userData.shader=shader;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 seaPoint;').replace('#include <begin_vertex>','#include <begin_vertex>\nseaPoint=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float filmTime; varying vec3 seaPoint;').replace('#include <color_fragment>','#include <color_fragment>\nfloat wave=sin(seaPoint.x*3.1+seaPoint.z*1.3+filmTime*.5)*sin(seaPoint.z*2.1-filmTime*.35); wave*=1.-smoothstep(.25,1.5,length(fwidth(seaPoint.xz))*3.1); diffuseColor.rgb*=.88+.12*wave;');
 };
 const sea=new T.Mesh(seaGeo,seaMat);sea.name='regional-ocean';root.add(sea);
 // Curving coast bands follow the actual land contours; no square shore tiles.
 const shoreMat=material(0xb4ab88),foamMat=material(0x809e9b);
 for(const region of LAND_REGIONS){
  const points=region.coast;
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<1)continue;
   const y=groundHeight(...a),r=group(details,[a[0],y-.12,a[1]]);r.rotation.y=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
   box(r,shoreMat,[d/2,0,0],[d,.08,2.6]);box(r,foamMat,[d/2,-.06,2.3],[d,.035,.8]);batch(r);
  }
 }
 const forest=makeForests(vegetation),patches=[...makeCountryside(details),...makeSettlementDetail(details)];
 const rockGeometry=new T.IcosahedronGeometry(1,1),rockMat=material(0x697568),rng=seedRandom(8762),rockBins=new Map();
 for(let i=0;i<1500;i++){
  const x=-1300+rng()*3400,z=-1500+rng()*2700,c=landAt(x,z);
  if(c.distance<4||developmentMask(x,z)<.1)continue;
  const key=`${Math.floor(x/320)}:${Math.floor(z/320)}`;if(!rockBins.has(key))rockBins.set(key,[]);rockBins.get(key).push([x,z,.25+rng()*1.7]);
 }
 const object=new T.Object3D();for(const records of rockBins.values()){
  const mesh=new T.InstancedMesh(rockGeometry,rockMat,records.length);records.forEach(([x,z,s],i)=>{object.position.set(x,surfaceHeight(x,z)+s*.15,z);object.scale.set(s,s*.6,s*.8);object.rotation.set(0,hash(x,z)*6.28,.1);object.updateMatrix();mesh.setMatrixAt(i,object.matrix);});mesh.computeBoundingSphere();details.add(mesh);
 }
 const foliageCamera=new T.PerspectiveCamera(47,16/9,.01,4000),foliageFrustum=new T.Frustum(),testSphere=new T.Sphere();
 const stats={landRegions:LAND_REGIONS.length,terrainTriangles:triangles,terrainTiles:tiles.length,trees:forest.count,treeSpecies:forest.species,textureResolution:4096,nearTerrainCell:5};root.userData.stats=stats;
 return {root,stats,update(t,camera,attention){
  if(seaMat.userData.shader)seaMat.userData.shader.uniforms.filmTime.value=t;
  const altitude=Math.hypot(camera[0],camera[1]+PLANET_RADIUS,camera[2])-PLANET_RADIUS;
  root.visible=altitude<15000;const blend=1-smooth((altitude-2500)/12000);landMat.opacity=seaMat.opacity=blend;landMat.depthWrite=seaMat.depthWrite=blend>.98;
  vegetation.visible=altitude<1800;details.visible=altitude<1600;
  // Opaque regional triangles outside the fully fogged far distance cannot
  // contribute visible detail. Keep their geometry, cull the submissions.
  const eye=new T.Vector3(...camera),reach=Math.max(4000,altitude*3);
  for(const tile of tiles)tile.visible=tile.geometry.boundingSphere.center.distanceTo(eye)<reach+tile.geometry.boundingSphere.radius;
  for(const child of details.children){
   if(child.isInstancedMesh){if(!child.boundingSphere)child.computeBoundingSphere();child.visible=child.boundingSphere.center.distanceTo(eye)<reach+child.boundingSphere.radius;}
   else child.visible=child.position.distanceTo(eye)<reach+500;
  }
  // Distant forests remain part of the landscape but are spatially culled when
  // below a few pixels; near/midground retains the full modeled tree geometry.
  foliageCamera.position.fromArray(camera);foliageCamera.lookAt(...attention);foliageCamera.updateMatrixWorld();foliageFrustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(foliageCamera.projectionMatrix,foliageCamera.matrixWorldInverse));
  for(const m of forest.meshes){
   const d=m.boundingSphere.center.distanceTo(eye),near=d<350+m.boundingSphere.radius,within=vegetation.visible&&d<1800+m.boundingSphere.radius;let visible=0;
   if(within){const src=m.userData.sourceMatrices,col=m.userData.sourceColors;
    m.userData.treeSpheres.forEach(([x,y,z,r],i)=>{
     testSphere.center.set(x,y,z);testSphere.radius=r;if(!foliageFrustum.intersectsSphere(testSphere))return;
     m.instanceMatrix.array.set(src.subarray(i*16,i*16+16),visible*16);m.instanceColor.array.set(col.subarray(i*3,i*3+3),visible*3);visible++;
    });
    m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;
   }
   m.count=m.userData.far.count=visible;m.visible=near&&visible>0;m.userData.far.visible=!near&&visible>0;
  }
  for(const p of patches)p.visible=p.position.distanceTo(new T.Vector3(...camera))<1000;
 }};
}
