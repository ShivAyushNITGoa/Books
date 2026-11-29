import * as T from '../assets/vendor/three.module.js';
import {rectCollider} from './collision.js';
import {ERANGEL_HOME_DESIGNS} from './erangel-homes.js';
const cube=new T.BoxGeometry(1,1,1),roofGeo=new T.ConeGeometry(1,1,4);
const gableShape=new T.Shape();gableShape.moveTo(-.5,0);gableShape.lineTo(0,1);gableShape.lineTo(.5,0);gableShape.closePath();const gableGeo=new T.ExtrudeGeometry(gableShape,{depth:1,bevelEnabled:false});gableGeo.translate(0,0,-.5);
const colors={wall:'#d9ceba',white:'#eae5d7',sand:'#c6a678',timber:'#8b7152',stone:'#99968c',metal:'#9ca9a5',roof:'#985d50',dark:'#394c44',green:'#477853',blue:'#508c9a',red:'#b35746',rust:'#8d5546',gold:'#dcb975',glass:'#8ab9bc',paper:'#ede4ce',wood:'#ad8a61',fabric:'#719081',ink:'#334742',lamp:'#f3dc9e',pink:'#c3a3a0'};
const mats=Object.fromEntries(Object.entries(colors).map(([name,color])=>[name,new T.MeshStandardMaterial({color,roughness:.9,flatShading:true,...(name==='lamp'?{emissive:'#b78a3b',emissiveIntensity:.45}:{})})]));
export const HOUSE_STYLES=Object.freeze({erangel:'cottage',miramar:'desert',sanhok:'tropical',vikendi:'cabin',taego:'heritage',rondo:'heritage',deston:'industrial',paramo:'rescue',karakin:'desert',haven:'industrial',livik:'cabin',nusa:'tropical',aftermath:'rescue'});
/** Open doorway, furnished single-storey interior, and exact wall/furniture footprints. */
export function createBuilding(scene,{x,z,y,w=16,d=12,h=7,wall='white',roof='roof',style='cottage',label=''}){
 const root=new T.Group();root.position.set(x,y,z);scene.add(root);const colliders=[],design=ERANGEL_HOME_DESIGNS.find(d=>style===`erangel-${d.id}`);
 const box=(mat,px,py,pz,sx,sy,sz,solid=false)=>{const mesh=new T.Mesh(cube,mats[mat]||mats.wall);mesh.position.set(px,py,pz);mesh.scale.set(sx,sy,sz);root.add(mesh);if(solid)colliders.push(rectCollider(x+px,z+pz,sx,sz));return mesh;};
 const front=d/2,back=-d/2,side=w/2,t=.45,door=Math.min(4,w*.3),piece=(w-door)/2;
 // Three walls and a split front wall. The opening remains physically clear.
 box(wall,-side,h/2,0,t,h,d,true);box(wall,side,h/2,0,t,h,d,true);box(wall,0,h/2,back,w,h,t,true);
 box(wall,-(door+piece)/2,h/2,front,piece,h,t,true);box(wall,(door+piece)/2,h/2,front,piece,h,t,true);
 box(wall,0,(h+4.6)/2,front,door,h-4.6,t);box('wood',0,.07,0,w-.4,.14,d-.4);
 if(design?.roofShape==='gable'){const r=new T.Mesh(gableGeo,mats[roof]||mats.roof);r.position.set(0,h,0);r.scale.set(w+1,4,d+1);root.add(r);}
 else if(design?.roofShape==='shed'){const r=box(roof,0,h+1.4,0,w+1,.6,d+1);r.rotation.z=.13;}
 else{const r=new T.Mesh(roofGeo,mats[roof]||mats.roof);r.position.set(0,h+2,0);r.scale.set(w*.77,4,d*.77);r.rotation.y=Math.PI/4;root.add(r);}
 box('timber',0,h,0,w+.6,.25,d+.6);box('wood',-door/2+.12,2.2,front+.15,.25,4.4,.3);box('wood',door/2-.12,2.2,front+.15,.25,4.4,.3);box('wood',0,4.45,front+.15,door,.25,.3);
 // Open door leaf is against the outside wall, never across the doorway.
 box('timber',-door/2-1.1,2,front+.4,2.1,4,.12);box('stone',0,.12,front+1,door+1,.24,2);
 for(const sign of [-1,1]){const px=sign*(door/2+piece/2);box('timber',px,h*.61,front+.25,Math.min(2.9,piece*.7),2.3,.16);box('glass',px,h*.61,front+.35,Math.min(2.5,piece*.62),1.9,.08);box('paper',px,h*.61,front+.42,.08,1.9,.08);}
 const ix=side-1.8,iz=back+1.6;
 const furnishing=(mat,px,py,pz,sx,sy,sz)=>box(mat,px,py,pz,sx,sy,sz,true);
 const bookcase=(px,pz)=>{furnishing('wood',px,1.7,pz,2.2,3.4,.7);for(let k=0;k<3;k++){box('paper',px,1+k*.8,pz+.38,1.9,.07,.08);for(let j=-3;j<=3;j++)box(['red','green','blue','gold'][Math.abs(j+k)%4],px+j*.25,1.3+k*.8,pz+.4,.18,.5,.2);}};
 const table=(px,pz,sx=2.8,sz=1.7)=>{furnishing('wood',px,.8,pz,sx,.2,sz);for(const dx of [-sx*.38,sx*.38])for(const dz of [-sz*.35,sz*.35])box('timber',px+dx,.4,pz+dz,.15,.8,.15);};
 const bed=(px,pz)=>{furnishing('wood',px,.35,pz,2.2,.6,3.3);box('paper',px,.75,pz,2.05,.25,3.1);box(style==='hospital'?'blue':'fabric',px,.91,pz+.45,2.04,.1,2.1);box('paper',px,.96,pz-1.1,1.4,.18,.5);};
 const chair=(px,pz)=>{box('wood',px,.5,pz,.85,.15,.8);box('timber',px,.8,pz-.35,.85,.75,.1);for(const dx of [-.32,.32])for(const dz of [-.3,.3])box('timber',px+dx,.25,pz+dz,.1,.5,.1);};
 box('lamp',0,h-.35,0,1,.2,1);box('paper',0,h*.65,back+.27,Math.min(3,w*.25),1.3,.12);box('green',0,h*.65,back+.35,Math.min(2.7,w*.22),1,.08);
 if(style==='school'){
  box('dark',0,2.4,back+.28,w*.42,2,.15);box('gold',0,1.3,back+.4,w*.42,.18,.22);
  for(const row of [-d*.16,d*.08])for(const col of [-w*.27,0,w*.27]){table(col,row,2.4,1.4);chair(col,row+1.3);box('paper',col,.94,row,.8,.08,.6);}
  bookcase(-ix,iz);box('red',ix,1.2,iz,1.2,2.3,.8,true);
 }else if(style==='hospital'){
  for(const px of [-w*.32,w*.32])for(const pz of [back+3,0]){bed(px,pz);box('paper',px+2.1,1.5,pz,.1,3,3.5);}
  furnishing('white',0,1,back+1.1,5,2,1.4);box('red',0,1.5,back+1.86,.4,1,.1);box('red',0,1.5,back+1.88,1,.4,.1);bookcase(-ix,front-2);
 }else if(style==='market'){
  for(const px of [-w*.3,w*.3]){furnishing('wood',px,1,0,2.2,2,d*.55);for(let j=-2;j<=2;j++)box(['red','green','gold'][Math.abs(j)%3],px,2.15,j*2,.8,.35,.8);}
  table(0,back+2.2,5,1.8);box('gold',0,1.1,back+2.2,1,.35,.7);bookcase(-ix,iz);
 }else if(style==='library'){
  for(const px of [-w*.3,w*.3])for(const pz of [back+2,0])bookcase(px,pz);
  table(0,0,4,2);chair(-2.8,0);chair(2.8,0);box('paper',0,.95,0,1.2,.1,.8);
 }else{
  // Common kitchen, bed and dining area with region-specific accents.
  bed(-ix+1,iz+1);furnishing(style==='industrial'?'metal':'wood',ix-.3,1,iz,2.4,2,1.4);box('metal',ix-.3,2.05,iz,2.5,.1,1.4);box('paper',ix-.3,2.15,iz,.8,.12,.6);
  table(ix-.6,front-2.3,2.4,1.5);chair(ix-.6,front-3.6);bookcase(-ix,front-2);
  box(style==='desert'?'gold':style==='heritage'?'red':style==='tropical'?'green':'fabric',0,.17,0,3,.06,2);
  if(style==='cabin'){box('stone',0,1.5,back+.7,2.8,3,1.1,true);box('rust',0,.9,back+1.3,1.4,1.3,.1);box('lamp',0,.75,back+1.4,.8,.5,.1);}
  if(style==='tropical'){box('green',0,2.2,back+.42,2.3,1.3,.1);box('gold',0,1.4,back+.45,2.5,.16,.4);}
  if(style==='heritage'){box('red',0,1.6,back+.4,2.6,2,.12);box('gold',0,1.6,back+.5,1.8,.1,.1);}
  if(style==='industrial'||style==='rescue'){box('metal',0,1.5,back+.55,3,3,1,true);box('gold',0,1.7,back+1.1,2,.12,.1);}
 }
 // Individual Erangel house designs retain the same accessible floor plan.
 if(design){
  const accent=design.accent;
  for(const sideSign of [-1,1]){const px=sideSign*(door/2+piece/2);box(accent,px,h*.61,front+.48,Math.min(3.1,piece*.75),.18,.16);}
  if(design.detail==='shutters')for(const sign of [-1,1])box('blue',sign*(side-1),h*.62,front+.3,.45,2.5,.2);
  if(design.detail==='frame'){for(const xx of [-side+.4,0,side-.4])box('timber',xx,h/2,back+.28,.3,h,.25);for(const yy of [1.4,h*.55])box('timber',0,yy,front+.28,w,.24,.2);}
  if(design.detail==='chimney')box('stone',-side+1.7,h+3,back+1.7,1.7,6,1.7);
  if(design.detail==='porch'){for(const xx of [-side+1,side-1])box('wood',xx,2,front+1.5,.28,4,.28);box('gold',0,4.1,front+1,w+.2,.35,2.5);}
  if(design.detail==='planters')for(const sign of [-1,1]){const xx=sign*(door/2+piece/2);box('wood',xx,2.5,front+.7,2.5,.45,.7);box('green',xx,2.85,front+.7,2.2,.4,.5);}
  if(design.detail==='glass'){box('glass',side+.25,3,0,.16,3,d*.6);for(const zz of [-d*.25,0,d*.25])box('white',side+.36,3,zz,.15,3,.14);}
  if(design.detail==='stripes')for(const yy of [1,2.5,4,5.5])box('white',0,yy,back+.24,w,.12,.12);
  if(design.detail==='awning'){box('red',0,5.2,front+.9,w*.8,.25,1.6);for(const xx of [-3,-1,1,3])box('paper',xx,5.35,front+.9,.8,.1,1.5);}
  if(design.detail==='tower'){box('stone',side-1.5,h+2,back+1.5,2.3,6,2.3);box('dark',side-1.5,h+5.2,back+1.5,3,.4,3);}
  if(design.detail==='moss')for(const xx of [-w*.3,0,w*.3])box('green',xx,h+2.1,0,2.4,.3,2);
  box(design.interior,0,2.5,back+.48,2.2,1.25,.18);box('gold',0,2.5,back+.6,1.5,.12,.1);
 }
 // A recognisable civic symbol above the entrance; no external text assets.
 if(['school','hospital','market','library'].includes(style)){box('paper',0,5.4,front+.35,Math.min(7,w*.4),1.5,.25);if(style==='hospital'){box('red',0,5.4,front+.5,1.8,.4,.1);box('red',0,5.4,front+.5,.4,1.2,.1);}else{box(style==='school'?'blue':style==='market'?'green':'gold',0,5.4,front+.52,Math.min(5,w*.3),.6,.1);}}
 // Merge each building's repeated boxes/roof into a small number of GPU batches.
 // Collisions stay as separate exact descriptors; mesh transforms remain local to the building.
 const batches=new Map();for(const mesh of [...root.children]){mesh.updateMatrix();let group=batches.get(mesh.geometry);if(!group){group=new Map();batches.set(mesh.geometry,group);}if(!group.has(mesh.material))group.set(mesh.material,[]);group.get(mesh.material).push(mesh.matrix.clone());root.remove(mesh);}
 for(const [geometry,materials] of batches)for(const [material,matrices] of materials){const mesh=new T.InstancedMesh(geometry,material,matrices.length);matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.computeBoundingSphere();root.add(mesh);}
 root.userData.building={style,label,x,z,w,d,entrance:{x,z:z+front+3}};
 return {root,colliders,info:root.userData.building};
}
