import * as T from '../assets/vendor/three.module.js';
import {ISLANDS,heightAt,islandInfluence,noise} from './world.js';
import {DOCKS} from './terrain.js';
import {createBuilding,HOUSE_STYLES} from './buildings.js';
import {rectCollider} from './collision.js';
import {commercialFor} from './commercial.js';
import {CIVIC_DISTRICTS,SERVICES} from './civic.js';
import {THEMED_SITES,createThemedSite} from './themed-sites.js';
import {hamletPlaces} from './hamlet-layout.js';
import {ERANGEL_HOME_DESIGNS,ERANGEL_HOME_PLOTS} from './erangel-homes.js';
import {createPierPath} from './pier-path.js';
import {createErangelRoads,roadDistance} from './erangel-roads.js';
const cube=new T.BoxGeometry(1,1,1),cone=new T.ConeGeometry(1,1,6),cyl=new T.CylinderGeometry(1,1,1,8),ball=new T.IcosahedronGeometry(1,1);
const palette={barklight:'#d6d2bf',oak:'#57804e',pine:'#365e49',birchleaf:'#91a969',autumn:'#b49756',wall:'#d2c2a4',white:'#e6e1d0',dark:'#35443d',roof:'#894f44',timber:'#705b46',glass:'#87aeb3',road:'#a9a79a',stone:'#898c7b',rust:'#a65d44',sand:'#ccaa75',green:'#668b5c',snow:'#e4efed',metal:'#7b8991',blue:'#4f7880',red:'#ca7858',gold:'#d5b677',lava:'#f58439'};
const materials=Object.fromEntries(Object.entries(palette).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:.9,flatShading:true})]));
export function createIslandFeatures(scene){
 const colliders=[],groups=[],buildings=[],stats={},hamlets=[],homes=[],businesses=[];
 for(const island of ISLANDS){const g=new T.Group();scene.add(g);groups.push(g);stats[island.id]={trees:0,details:0,newHomes:0};
  const at=(x,z)=>heightAt(island.x+x,island.z+z);
  function part(geom,mat,x,z,y,w,h,d,rotation=0){const m=new T.Mesh(geom,materials[mat]);m.position.set(island.x+x,at(x,z)+y,island.z+z);m.scale.set(w,h,d);m.rotation.y=rotation;g.add(m);
   // Real ground-level structures, walls, posts, counters and crates need
   // footprints even when their meshes are later batched. Do not block on
   // overhead roofs, road/ground markings or decorative vegetation/crops.
   const bottom=y-h/2,top=y+h/2,structural=['timber','stone','white','dark','sand','metal','blue','red','rust','wall'].includes(mat);
   if(bottom<1.5&&top>.55&&(h>.3||(geom===cube&&bottom>=.4&&Math.min(w,d)>.45))){
    if(geom===cube&&structural){const c=rectCollider(island.x+x,island.z+z,w,d,rotation);c.kind='structure';colliders.push(c);m.userData.solid=true;}
    else if(geom===cyl&&w>=.1){colliders.push({x:island.x+x,z:island.z+z,radius:w,kind:'post'});m.userData.solid=true;}
   }
   return m;}
  const box=(m,x,z,y,w,h,d,r=0)=>part(cube,m,x,z,y,w,h,d,r);
  const column=(m,x,z,y,r,h)=>part(cyl,m,x,z,y,r,h,r);
  const roadMaterial={erangel:'road',miramar:'sand',sanhok:'stone',vikendi:'road',taego:'sand',rondo:'stone',deston:'dark',paramo:'stone',karakin:'sand',haven:'dark',livik:'stone',nusa:'sand',aftermath:'stone'}[island.id];
  function road(x,z,w,d){box(roadMaterial,x,z,.13,w,.22,d);}
  function house(x,z,w=16,d=12,h=8,wall='wall',roof='roof',style=HOUSE_STYLES[island.id],label='Home'){
   const building=createBuilding(g,{x:island.x+x,z:island.z+z,y:at(x,z),w,d,h,wall,roof,style,label});colliders.push(...building.colliders);buildings.push({...building.info,island:island.id});return building;
  }
  function batchNewMeshes(start,hamletId){
   const batches=new Map();for(const mesh of g.children.slice(start)){if(!mesh.isMesh||mesh.isInstancedMesh)continue;mesh.updateMatrix();let byMaterial=batches.get(mesh.geometry);if(!byMaterial){byMaterial=new Map();batches.set(mesh.geometry,byMaterial);}if(!byMaterial.has(mesh.material))byMaterial.set(mesh.material,[]);byMaterial.get(mesh.material).push(mesh.matrix.clone());g.remove(mesh);}
   for(const [geometry,byMaterial] of batches)for(const [material,matrices] of byMaterial){const mesh=new T.InstancedMesh(geometry,material,matrices.length);matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.computeBoundingSphere();mesh.userData.hamlet=hamletId;g.add(mesh);}
  }
  function crate(x,z,m='timber'){box(m,x,z,.7,1.4,1.4,1.4);}
  function wall(x,z,w,h,d,m='stone'){box(m,x,z,h/2,w,h,d);}
  const sites=THEMED_SITES.filter(site=>site.island.id===island.id),localHamlets=hamletPlaces(island);hamlets.push(...localHamlets);
  function nearHamlet(x,z,padding=100){return localHamlets.some(h=>Math.hypot(island.x+x-h.centerX,island.z+z-h.centerZ)<padding);}
  function nearTheme(x,z,padding=30){return sites.some(site=>Math.hypot(island.x+x-site.centerX,island.z+z-site.centerZ)<padding);}
  function nearBuilding(x,z,padding=0){return buildings.some(b=>b.island===island.id&&Math.abs(island.x+x-b.x)<b.w/2+padding&&z+island.z>b.z-b.d/2-padding&&z+island.z<b.z+b.d/2+padding+4);}
  function treeRow(){const kinds=(island.id==='vikendi'||island.id==='livik')?'pine':(island.id==='sanhok'||island.id==='nusa')?'tropical':island.id==='miramar'||island.id==='karakin'?'dry':'forest';const count=kinds==='dry'?520:kinds==='tropical'?1900:1350,positions=[];
   for(let i=0;i<count*3&&positions.length<count;i++){const a=noise(i*.7,island.x*.02)*Math.PI*2,r=170+noise(i*.43,island.z*.02)*Math.min(island.rx,island.rz)*.72,x=Math.cos(a)*r,z=Math.sin(a)*r;if(island.id==='erangel'&&roadDistance(island.x+x,island.z+z)<10||islandInfluence(island,island.x+x,island.z+z)>.85||Math.hypot(x+400,z+120)<90||Math.hypot(x-400,z-120)<90||Math.abs(x)<18&&z>0||(['erangel','deston'].includes(island.id)&&Math.hypot(x-260,z+260)<260)||nearBuilding(x,z,10)||nearTheme(x,z,35)||nearHamlet(x,z,100))continue;const y=at(x,z);if(y<5)continue;const baseHeight=7+noise(i*.3,91)*9,scale=island.id==='erangel'&&noise(i*.47+13,17)>.72?1.8:1;positions.push({x:island.x+x,z:island.z+z,y,h:baseHeight*scale});colliders.push({x:island.x+x,z:island.z+z,radius:.7});}
   // Small street groves frame the neighbourhoods while leaving doorways clear.
   for(const x of [-108,108])for(const z of [-117,-67,-17,33,83])if(!(island.id==='erangel'&&roadDistance(island.x+x,island.z+z)<10)&&!nearBuilding(x,z,9)&&at(x,z)>5){const y=at(x,z),h=7+noise(x*.02+island.x,z*.03+island.z)*5;positions.push({x:island.x+x,z:island.z+z,y,h});colliders.push({x:island.x+x,z:island.z+z,radius:.7});}
   if(island.id==='erangel'){
    // Four regional species, each batched separately. Split canopies and
    // branching trunks give a fuller silhouette without per-tree draw calls.
    const species=[{name:'oak',leaf:'oak',bark:'timber',crown:ball},{name:'pine',leaf:'pine',bark:'timber',crown:cone},{name:'birch',leaf:'birchleaf',bark:'barklight',crown:ball},{name:'autumn',leaf:'autumn',bark:'timber',crown:ball}];
    for(const [si,spec] of species.entries()){const set=positions.filter((p,i)=>i%4===si),trunks=new T.InstancedMesh(cyl,materials[spec.bark],set.length),crowns=new T.InstancedMesh(spec.crown,materials[spec.leaf],set.length),sides=new T.InstancedMesh(spec.crown,materials[spec.leaf],set.length*2),branches=new T.InstancedMesh(cyl,materials[spec.bark],set.length*2),o=new T.Object3D();
     for(const mesh of [trunks,crowns,sides,branches]){mesh.userData.forestIsland=island.id;mesh.userData.treeType=spec.name;}
     set.forEach((p,i)=>{const pine=spec.name==='pine',wide=p.h*(pine?.26:.28);o.rotation.set(0,0,0);o.position.set(p.x,p.y+p.h*.32,p.z);o.scale.set(pine?.5:.65,p.h*.64,pine?.5:.65);o.updateMatrix();trunks.setMatrixAt(i,o.matrix);o.position.set(p.x,p.y+p.h*(pine?.77:.75),p.z);o.scale.set(wide,p.h*(pine?.62:.28),wide);o.updateMatrix();crowns.setMatrixAt(i,o.matrix);
      for(let side=0;side<2;side++){const sign=side?1:-1;o.position.set(p.x+sign*p.h*.14,p.y+p.h*(pine?.57:.68),p.z+(side?-.08:.08)*p.h);o.scale.set(p.h*(pine?.24:.19),p.h*(pine?.42:.19),p.h*(pine?.24:.19));o.rotation.set(0,0,0);o.updateMatrix();sides.setMatrixAt(i*2+side,o.matrix);o.position.set(p.x+sign*p.h*.07,p.y+p.h*.53,p.z);o.scale.set(.22,p.h*.3,.22);o.rotation.z=sign*.7;o.updateMatrix();branches.setMatrixAt(i*2+side,o.matrix);}});
     for(const mesh of [trunks,crowns,sides,branches]){mesh.computeBoundingSphere();g.add(mesh);}}
    stats[island.id].trees=positions.length;stats[island.id].largeTrees=positions.filter(p=>p.h>20).length;return;
   }
   const trunk=new T.InstancedMesh(cyl,materials.timber,positions.length),leaves=new T.InstancedMesh(kinds==='pine'||kinds==='tropical'||kinds==='dry'?cone:ball,materials[kinds==='pine'?'dark':'green'],positions.length),o=new T.Object3D();trunk.userData.forestIsland=island.id;leaves.userData.forestIsland=island.id;
   positions.forEach((p,i)=>{o.position.set(p.x,p.y+p.h*.35,p.z);o.scale.set(kinds==='dry'?.4:.6,p.h*.7,kinds==='dry'?.4:.6);o.rotation.set(0,0,0);o.updateMatrix();trunk.setMatrixAt(i,o.matrix);o.position.y=p.y+p.h*.8;o.scale.set(p.h*(kinds==='tropical'?.48:kinds==='dry'?.16:.3),p.h*(kinds==='pine'?.65:kinds==='tropical'?.18:kinds==='dry'?.5:.3),p.h*(kinds==='tropical'?.48:kinds==='dry'?.16:.3));o.updateMatrix();leaves.setMatrixAt(i,o.matrix);});trunk.computeBoundingSphere();leaves.computeBoundingSphere();g.add(trunk,leaves);stats[island.id].trees=positions.length;
  }
  road(0,65,17,160);road(0,0,190,14);
  if(['erangel','vikendi','deston','haven','aftermath'].includes(island.id))for(let zz=5;zz<140;zz+=20)box('white',0,zz,.27,.3,.06,8);
  for(const zz of [25,80,125])for(const xx of [-11,11]){column('dark',xx,zz,2.2,.12,4.4);box('gold',xx,zz,4.5,.7,.7,.7);}
  for(const xx of [-25,25]){box('timber',xx,95,.6,3,.2,1);for(const dx of [-1,1])box('timber',xx+dx,95,.3,.2,.6,.8);}

  switch(island.id){
   case 'erangel': // village square, church and farm sheds
    house(0,-25,23,17,10,'wall','roof');for(const [x,z] of [[-70,-35],[-42,30],[42,35],[73,-35]])house(x,z,15,12,7,'white','roof');
    column('white',-28,-40,10,5,20);part(cone,'blue',-28,-40,23,7,6,7);box('gold',-28,-40,27,.6,3,.6);for(const x of [-65,-45,45,65]){box('green',x,65,.3,12,.5,25);for(let j=-1;j<=1;j++)box('gold',x+j*3,65,.7,.5,.8,23);}break;
   case 'miramar': // stepped desert mission and courtyard walls
    house(0,-28,29,17,11,'sand','sand');for(const x of [-14,14]){wall(x,-43,6,21,6,'sand');part(cone,'red',x,-43,23,5,4,5);}wall(0,15,80,3,2,'sand');for(const x of [-70,-45,45,70])house(x,35,17,12,7,'sand','red');for(const x of [-22,22])column('gold',x,22,3,1.4,6);break;
   case 'sanhok': // tiered jungle temple and mossy columns
    for(let i=0;i<4;i++)box(i%2?'stone':'dark',0,-20,i*2+1,48-i*8,2,42-i*7);for(const x of [-17,17])for(const z of [-35,-5]){column('stone',x,z,8,2,16);box('green',x,z,16,4,.5,4);}box('stone',0,-20,9,17,9,16);for(const x of [-45,-30,30,45])column('stone',x,34,3,1.4,6);for(const x of [-60,60])house(x,-22,14,10,6,'timber','green');break;
   case 'vikendi': // alpine station, tall watchtower and snow cabins
    house(0,-18,29,14,10,'timber','dark');for(const x of [-60,-35,35,60])house(x,34,15,12,7,'white','dark');for(const x of [-12,12])for(const z of [-53,-39])wall(x,z,2,22,2,'timber');box('timber',0,-46,21,27,1,17);part(cone,'dark',0,-46,25,22,7,15,Math.PI/4);for(const x of [-75,-50,-25,0,25,50,75])box('metal',x,65,.6,8,.25,.3);break;
   case 'taego': // tiled-roof village and patterned fields
    for(const [x,z] of [[0,-25],[-44,-10],[44,-10],[-45,40],[45,40]])house(x,z,20,13,7,'white','dark');for(let x=-85;x<=85;x+=17){box(x%2?'gold':'green',x,75,.22,13,.3,34);for(let z=60;z<90;z+=5)box('sand',x,z,.42,12,.08,.4);}for(const x of [-14,14])wall(x,-59,2,7,2,'timber');box('roof',0,-59,7.3,33,1,4);break;
   case 'rondo': // pavilion, gateway and formal garden
    for(const x of [-20,20])for(const z of [-38,-6])column('red',x,z,7,1.6,14);box('roof',0,-22,14.5,48,1.5,38);part(cone,'dark',0,-22,19,35,8,30,Math.PI/4);for(const x of [-48,48])column('red',x,23,6,1,12);box('dark',0,23,12.5,102,1.5,4);for(const x of [-52,-26,26,52]){column('stone',x,65,1,6,2);part(ball,'green',x,65,4,5,3,5);}break;
   case 'deston': // waterfront skyline and blue glass towers
    for(const [x,z,w,h] of [[0,-34,22,42],[-34,-38,18,30],[35,-34,19,36],[-70,-24,20,23],[70,-24,20,25]]){box('metal',x,z,h/2,w,h,19);for(let y=6;y<h;y+=6)box('glass',x,z+9.6,y,w*.8,3,.2);colliders.push({x:island.x+x,z:island.z+z,radius:w*.42});}for(const x of [-60,-30,0,30,60]){box('road',x,48,.3,27,.4,32);crate(x,45,'blue');}break;
   case 'paramo': // crater visible on the actual displaced volcanic terrain
    for(let j=0;j<16;j++){const a=j*Math.PI/8,x=-260+Math.cos(a)*145,z=-180+Math.sin(a)*145;column('dark',x,z,2,4,4);part(ball,j%2?'lava':'rust',x,z,5,3,2,3);}for(const [x,z] of [[0,0],[-42,25],[42,25]])house(x,z,15,12,6,'stone','metal');for(const x of [-18,18]){column('metal',x,48,5,.5,10);box('red',x,48,10,3,1,1);}break;
   case 'karakin': // fortified ochre citadel with towers
    wall(0,-38,70,9,3,'sand');wall(-35,-10,3,9,56,'sand');wall(35,-10,3,9,56,'sand');for(const x of [-35,35])for(const z of [-38,18]){wall(x,z,9,17,9,'sand');box('gold',x,z,17,11,1,11);}house(0,-8,24,17,7,'sand','red');for(const x of [-14,14])crate(x,35);break;
   case 'livik': // northern cabins and a stone waterfall overlook
    for(const [x,z] of [[0,-25],[-45,-10],[45,-10],[-42,40],[42,40]])house(x,z,17,12,7,'timber','dark');
    wall(-65,-50,24,18,3,'stone');box('blue',-65,-47,8,18,16,.4);box('white',-65,-46.6,2,20,1,1);for(const xx of [-78,-52])column('stone',xx,-45,9,2,18);break;
   case 'nusa': // resort cottages, palm-lined square and observation wheel
    for(const [x,z] of [[-55,-30],[-20,-35],[20,-35],[55,-30]])house(x,z,16,12,7,'white',x<0?'blue':'red');
    part(new T.TorusGeometry(16,.45,8,48),'metal',0,-5,18,1,1,1);for(let j=0;j<12;j++){const a=j*Math.PI/6;box('gold',Math.sin(a)*16,-5,18+Math.cos(a)*16,2.4,2.4,2.4);const spoke=box('metal',0,-5,18,.5,32,.5);spoke.rotation.z=a;}
    for(const xx of [-12,12])wall(xx,-5,2,25,2,'metal');break;
   case 'aftermath': // broken settlement and rescue tower
    house(-50,-25,18,13,7,'stone','rust');house(45,25,18,13,7,'stone','dark');wall(0,-25,30,4,3,'stone');wall(-14,-32,3,10,18,'stone');wall(14,-32,3,7,18,'stone');
    for(const xx of [-9,9])for(const zz of [-55,-42])wall(xx,zz,2,25,2,'metal');box('red',0,-48,25,22,2,17);for(const xx of [-65,-45,45,65])crate(xx,60,'rust');break;
   case 'haven': // industrial loading yard, cranes and smokestacks
    for(const x of [-52,0,52]){box('metal',x,-25,8,30,16,22);box('dark',x,-13.9,5,10,10,.2);for(const z of [25,36,47])box(x===0?'red':'blue',x,z,2,22,4,8);}for(const x of [-65,65]){column('rust',x,-60,16,3,32);box('metal',x,-60,33,7,2,7);}for(const x of [-80,80]){wall(x,65,2,25,2,'metal');box('gold',x+(x<0?17:-17),65,24,36,2,2);box('metal',x+(x<0?34:-34),65,15,.5,18,.5);}break;
  }
  // Secondary destinations sit away from the central landmark, giving each
  // island a reason to explore beyond its village square.
  const huts={erangel:['white','roof'],miramar:['sand','red'],sanhok:['timber','green'],vikendi:['timber','dark'],taego:['white','dark'],rondo:['white','roof'],deston:['metal','blue'],paramo:['stone','metal'],karakin:['sand','sand'],haven:['metal','rust'],livik:['timber','dark'],nusa:['white','blue'],aftermath:['stone','rust']};
  const [walls,roof]=huts[island.id];
  for(const [sx,sz] of [[-400,-120],[400,120]]){house(sx,sz,19,13,8,walls,roof);house(sx+(island.id==='livik'&&sx>0?-30:30),sz+20,12,10,6,walls,roof);for(const xx of [-8,0,8])crate(sx+xx,sz+24,island.id==='haven'?'blue':'timber');}
  if(island.id==='miramar'||island.id==='karakin'){for(const [sx,sz] of [[-400,-150],[400,90]]){column('sand',sx,sz,8,5,16);part(cone,'roof',sx,sz,18,7,4,7);}}
  if(island.id==='vikendi'){for(const [sx,sz] of [[-400,-150],[400,90]]){column('timber',sx,sz,10,2,20);part(cone,'snow',sx,sz,21,5,6,5);}}
  if(island.id==='sanhok'||island.id==='rondo'){for(const [sx,sz] of [[-400,-150],[400,90]]){for(const dx of [-9,9])column('red',sx+dx,sz,5,1,10);box('dark',sx,sz,10,24,1,4);}}
  if(island.id==='deston'||island.id==='haven'){for(const [sx,sz] of [[-400,-150],[400,90]]){column('metal',sx,sz,16,2,32);box('gold',sx+12,sz,32,26,1,2);}}
  if(island.id==='erangel'||island.id==='taego'){for(const [sx,sz] of [[-400,-150],[400,90]])for(let row=0;row<5;row++)box(row%2?'gold':'green',sx,sz+row*6,.2,35,.3,4);}
  if(island.id==='paramo'){for(const [sx,sz] of [[-400,-150],[400,90]]){column('metal',sx,sz,7,1,14);box('red',sx,sz,15,4,2,4);}}
  // Hand-composed secondary structures for each region.
  switch(island.id){
   case 'erangel': column('white',-435,-145,12,4,24);part(cone,'roof',-435,-145,26,6,5,6);box('timber',-435,-151,17,1,18,1);box('timber',-435,-151,17,18,1,1);break;
   case 'miramar': for(const dx of [-5,5])for(const dz of [-5,5])column('timber',-430+dx,-145+dz,8,.6,16);column('blue',-430,-145,17,7,5);break;
   case 'sanhok': for(const dx of [-12,12])for(const dz of [-7,7])column('timber',-430+dx,-145+dz,4,.8,8);box('timber',-430,-145,8,28,1,18);part(cone,'green',-430,-145,14,22,8,15,Math.PI/4);break;
   case 'vikendi': column('stone',-435,-145,6,8,12);part(ball,'snow',-435,-145,14,8,6,8);break;
   case 'taego': column('timber',-430,-150,7,1,14);box('dark',-430,-150,13,14,1,4);box('red',-430,-150,7,1,12,2);break;
   case 'rondo': for(const dx of [-16,16])column('red',-430+dx,-145,7,1.4,14);box('dark',-430,-145,14,40,2,5);box('gold',-430,-145,16,45,1,6);break;
   case 'deston': box('metal',-435,-145,18,16,36,18);for(let y=5;y<34;y+=6)box('glass',-435,-135.9,y,13,3,.2);break;
   case 'paramo': column('dark',-435,-145,3,12,6);part(ball,'lava',-435,-145,6,8,2,8);break;
   case 'karakin': for(const dx of [-16,16])column('sand',-430+dx,-145,8,4,16);wall(-430,-145,32,7,3,'sand');break;
   case 'livik': column('stone',-430,-145,7,5,14);part(cone,'dark',-430,-145,16,7,5,7);break;
   case 'nusa': for(const dx of [-9,9])column('white',-430+dx,-145,6,1,12);box('blue',-430,-145,12,24,1,4);break;
   case 'aftermath': wall(-430,-145,28,8,3,'stone');wall(-442,-137,3,14,16,'rust');break;
   case 'haven': for(const dx of [-12,12])column('rust',-430+dx,-145,12,3,24);box('metal',-430,-145,2,28,4,18);break;
  }
  const city=CIVIC_DISTRICTS.find(c=>c.id===island.id);
  if(city){
   const cx=260,cz=-260;
   // Graded civic avenue, cross streets, a planted square and exterior lighting.
   box('road',cx,cz,.12,20,.24,290);box('road',cx,cz-50,.13,210,.25,14);box('road',cx,cz+40,.13,210,.25,14);
   box('stone',cx,cz+65,.25,36,.35,28);column('blue',cx,cz+65,.6,5,1.2);column('stone',cx,cz+65,2,1.5,4);
   for(const zz of [-110,-50,10,70,110])for(const xx of [-15,15]){column('dark',cx+xx,cz+zz,3,.18,6);box('gold',cx+xx,cz+zz,6.3,.9,.8,.9);}
   for(const service of SERVICES)house(cx+service.dx,cz+service.dz,service.w,service.d,8,service.wall,service.roof,service.style,`${city.name} ${service.name}`);
   for(const [dx,dz] of [[-125,-100],[125,-100],[-125,5],[125,5],[-125,100],[125,100]])house(cx+dx,cz+dz,19,14,7,island.id==='deston'?'metal':'white',island.id==='deston'?'blue':'roof',HOUSE_STYLES[island.id],`${city.name} home`);
  }
  // Compact, walkable neighbourhood blocks around every landmark and outpost.
  // Existing destinations, central lanes and civic buildings remain clear.
  const proposals=[];
  for(const x of [-130,130])for(const z of [-100,-50,0,50,100])proposals.push([x,z]);
  for(const [sx,sz] of [[-400,-120],[400,120]])for(const dx of [-40,40])proposals.push([sx+dx,sz+42]);
  for(const [index,[px,pz]] of proposals.entries()){
   const w=14+(index%3)*2,d=11+(index%2)*2,h=6.5+(index%3)*.5,y=at(px,pz),goalClear=[{x:0,z:105},{x:-400,z:-75},{x:400,z:165}].every(p=>Math.hypot(px-p.x,pz-p.z)>22);
   const grounded=[[-w/2,-d/2],[-w/2,d/2],[w/2,-d/2],[w/2,d/2]].every(([dx,dz])=>Math.abs(at(px+dx,pz+dz)-y)<.25);
   if(y<5||!goalClear||!grounded||nearBuilding(px,pz,17))continue;
   house(px,pz,w,d,h,walls,roof,HOUSE_STYLES[island.id],`${island.name} neighbourhood home`);stats[island.id].newHomes++;
  }
  // Four more individual designs around the village and outposts, on existing
  // level land and away from the original destination points and story displays.
  if(island.id==='erangel')for(const [index,plot] of ERANGEL_HOME_PLOTS.entries())if(plot.hamlet===undefined){
   const design=ERANGEL_HOME_DESIGNS[index],built=house(plot.dx,plot.dz,14,11,7,design.wall,design.roof,`erangel-${design.id}`,`${island.name} · ${design.name}`);
   homes.push({id:`home:erangel:${design.id}`,name:`Erangel · ${design.name}`,kind:'house',description:`An enterable ${design.name.toLowerCase()} near Erangel's village and outposts.`,island,x:built.info.entrance.x,z:built.info.entrance.z,style:built.info.style,centerX:built.info.x,centerZ:built.info.z});
  }
  // A commercial street on the existing level village ground. Interiors are
  // decorative, freely enterable spaces rather than an economy simulation.
  for(const business of commercialFor(island)){
   const built=house(business.dx,business.dz,business.w,business.d,business.h,business.wall,business.roof,business.style,business.sign);
   businesses.push({...business,x:built.info.entrance.x,z:built.info.entrance.z,centerX:built.info.x,centerZ:built.info.z});
  }
  road(0,-135,225,8);
  // Short footpaths connect the new homes without placing a road through them.
  for(const px of [-130,130])for(const pz of [-100,-50,0,50,100])road(px,pz+12,36,3);
  // New residential clusters use the same region-specific enterable houses.
  // Keep the central lane and the selected map point clear of solid props.
  for(const hamlet of localHamlets){
   const batchStart=g.children.length;
   const cx=hamlet.centerX-island.x,cz=hamlet.centerZ-island.z;
   for(const [row,dz] of [-30,30].entries())for(const [col,dx] of [-48,-16,16,48].entries()){
    const w=14+((col+row+hamlet.index)%3)*2,d=11+((col+row)%2)*2,h=6.5+((col+row)%3)*.5;
    house(cx+dx,cz+dz,w,d,h,walls,roof,HOUSE_STYLES[island.id],`${hamlet.name} home`);
   }
   // Individual homes in each Erangel hamlet. The plots sit
   // on the existing graded neighborhood footprint, without moving old homes.
   if(island.id==='erangel')for(const [index,plot] of ERANGEL_HOME_PLOTS.entries())if(plot.hamlet===hamlet.index){
    const design=ERANGEL_HOME_DESIGNS[index],built=house(cx+plot.dx,cz+plot.dz,14,11,7,design.wall,design.roof,`erangel-${design.id}`,`${hamlet.name} · ${design.name}`);
    homes.push({id:`home:erangel:${design.id}`,name:`Erangel · ${design.name}`,kind:'house',description:`An enterable ${design.name.toLowerCase()} in ${hamlet.name}.`,island,x:built.info.entrance.x,z:built.info.entrance.z,style:built.info.style,centerX:built.info.x,centerZ:built.info.z});
   }
   // Lanes are broken into small height-sampled sections for the coastline.
   for(const dz of [-19,43])for(let dx=-60;dx<=60;dx+=10)road(cx+dx,cz+dz,10.2,3.4);
   for(let dz=-19;dz<=41;dz+=10)road(cx,cz+dz,3.4,10.2);
   // Covered market bench, planting beds, water barrel and village notice board.
   for(const dx of [-5,5])for(const dz of [-2,2])column('timber',cx-65+dx,cz+dz,2,.18,4);
   box(roof,cx-65,cz,4.2,12,.45,6);box('timber',cx-65,cz,1,8,.3,2.5);
   for(const dx of [-3,0,3])box(dx?'gold':'red',cx-65+dx,cz,1.35,1,.55,1);
   column(island.id==='miramar'||island.id==='karakin'?'sand':'blue',cx+64,cz+3,1,1.2,2);
   for(const dx of [-1.4,1.4])column('timber',cx+62+dx,cz-6,1.5,.15,3);box('timber',cx+62,cz-6,2.7,4,.9,.3);
   for(const dx of [-42,-10,22,54]){
    box('timber',cx+dx,cz-41,.25,7,.4,3);for(const j of [-2,0,2])part(ball,island.id==='vikendi'?'snow':island.id==='miramar'||island.id==='karakin'?'gold':'green',cx+dx+j,cz-41,.65,.8,.7,.8);
    column('dark',cx+dx,cz+12,2,.12,4);box('gold',cx+dx,cz+12,4.1,.7,.7,.7);
   }
   for(const dx of [-55,55]){box('timber',cx+dx,cz+13,.65,3,.2,.8);for(const leg of [-1,1])box('timber',cx+dx+leg,cz+13,.3,.2,.6,.7);}
   // A small, locally themed edge-of-village vignette varies by island.
   const ax=cx,az=cz+56;
   switch(island.id){
    case 'erangel': case 'taego':
     for(const dx of [-5,0,5]){column('gold',ax+dx,az,1,1.4,2);box('timber',ax+dx,az,2.1,2,.2,2);}break;
    case 'miramar': case 'karakin':
     for(const dx of [-5,0,5]){column('green',ax+dx,az,1.7,.6,3.4);box('sand',ax+dx+1,az,1.1,1,.3,.4);}break;
    case 'sanhok': case 'nusa':
     for(const dx of [-5,5]){column('timber',ax+dx,az,2,.45,4);part(cone,'green',ax+dx,az,4.3,2.6,1.4,2.6);}box('blue',ax,az,.5,3,1,2);break;
    case 'vikendi': case 'livik':
     for(const dx of [-5,5]){part(ball,'snow',ax+dx,az,1,1.5,1.4,1.5);part(ball,'snow',ax+dx,az,2,1,1,1);box('dark',ax+dx,az,2.7,1.3,.25,1.3);}break;
    case 'rondo':
     for(const dx of [-5,5])column('red',ax+dx,az,2.8,.5,5.6);box('dark',ax,az,5.8,12,.7,2);box('gold',ax,az,6.25,12.5,.25,2.5);break;
    case 'deston': case 'haven':
     for(const dx of [-5,0,5]){box(dx?'blue':'rust',ax+dx,az,1.1,3,2.2,3);box('metal',ax+dx,az+1.55,1.1,2.5,1.7,.1);}break;
    case 'paramo':
     for(const dx of [-5,5]){column('metal',ax+dx,az,2,.25,4);box('red',ax+dx,az,4.2,2,.5,1);}box('stone',ax,az,.6,3,1.2,3);break;
    case 'aftermath':
     for(const dx of [-5,0,5]){box('white',ax+dx,az,1,2,2,2);box('red',ax+dx,az+1.05,1,.4,1,.1);box('red',ax+dx,az+1.06,1,1,.4,.1);}break;
   }
   batchNewMeshes(batchStart,hamlet.id);
  }
  // Landscape details are batched; rocks and barrels keep collision footprints.
  // They keep the walking lanes and each home's doorstep free.
  function scenery(){
   const instances=new Map(),dummy=new T.Object3D();
   function add(geom,mat,x,z,y,sx,sy,sz,rotation=0){let byMat=instances.get(geom);if(!byMat){byMat=new Map();instances.set(geom,byMat);}if(!byMat.has(mat))byMat.set(mat,[]);dummy.position.set(island.x+x,at(x,z)+y,island.z+z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(0,rotation,0);dummy.updateMatrix();byMat.get(mat).push(dummy.matrix.clone());stats[island.id].details++;}
   const dry=island.id==='miramar'||island.id==='karakin',cold=island.id==='vikendi'||island.id==='livik',industrial=island.id==='deston'||island.id==='haven'||island.id==='aftermath',tropical=island.id==='nusa'||island.id==='sanhok';
   for(let n=0;n<460;n++){
    const a=noise(n*.71+7,island.z*.013)*Math.PI*2,r=105+noise(n*.34+3,island.x*.017)*Math.min(island.rx,island.rz)*.8,px=Math.cos(a)*r,pz=Math.sin(a)*r;
    if(island.id==='erangel'&&roadDistance(island.x+px,island.z+pz)<9||islandInfluence(island,island.x+px,island.z+pz)>.88||at(px,pz)<5||Math.abs(px)<25&&pz>0||nearBuilding(px,pz,7)||nearTheme(px,pz,35)||nearHamlet(px,pz,100)||Math.hypot(px+400,pz+120)<85||Math.hypot(px-400,pz-120)<85||(['erangel','deston'].includes(island.id)&&Math.hypot(px-260,pz+260)<250))continue;
    const variant=n%5,scale=.65+noise(n*.4,48)*1.1,rot=noise(n*.2,23)*Math.PI*2;
    if(variant<2){add(ball,dry?'sand':cold?'snow':'stone',px,pz,scale*.35,scale*1.2,scale*.7,scale,rot);colliders.push({x:island.x+px,z:island.z+pz,radius:scale,kind:'rock'});}
    else if(variant===2){add(cone,dry?'green':cold?'dark':'green',px,pz,scale*.8,scale*.65,scale*1.6,scale*.65,rot);colliders.push({x:island.x+px,z:island.z+pz,radius:scale*.65,kind:'shrub'});}
    else if(variant===3){add(ball,dry?'gold':cold?'dark':'green',px,pz,scale*.45,scale*1.3,scale*.8,scale*1.1,rot);colliders.push({x:island.x+px,z:island.z+pz,radius:scale,kind:'shrub'});}
    else{add(cyl,industrial?'rust':tropical?'timber':dry?'sand':'timber',px,pz,scale*.45,scale*.55,scale*.9,scale*.55,rot);colliders.push({x:island.x+px,z:island.z+pz,radius:scale*.55,kind:'barrel'});}
   }
   for(const b of buildings.filter(b=>b.island===island.id&&b.label.includes('neighbourhood'))){
    const px=b.x-island.x+b.w/2+2,pz=b.z-island.z-1;
    add(cyl,industrial?'rust':dry?'sand':'timber',px,pz,.65,.6,1.3,.6);colliders.push({x:island.x+px,z:island.z+pz,radius:.6,kind:'barrel'});
    add(ball,tropical?'green':cold?'snow':dry?'gold':'green',px+2,pz-2,.45,1.1,.9,1.1);colliders.push({x:island.x+px+2,z:island.z+pz-2,radius:.8,kind:'shrub'});
    add(cube,industrial?'metal':'timber',px,pz+3,1,.12,2,.12);colliders.push({x:island.x+px,z:island.z+pz+3,radius:.1,kind:'post'});
    add(cube,industrial?'blue':dry?'rust':tropical?'gold':'red',px,pz+3,2.1,.55,.6,.5);
    add(cube,dry?'sand':cold?'stone':'timber',px-2,pz-4,.25,1.8,.5,1.1);colliders.push({...rectCollider(island.x+px-2,island.z+pz-4,1.8,1.1),kind:'planter'});
    add(ball,tropical?'gold':dry?'green':cold?'snow':'green',px-2,pz-4,.65,1.5,.55,.8);
   }
   for(const [geom,byMat] of instances)for(const [mat,matrices] of byMat){const mesh=new T.InstancedMesh(geom,materials[mat],matrices.length);matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.computeBoundingSphere();mesh.userData.forestIsland=island.id;g.add(mesh);}
  }
  for(const site of sites){const result=createThemedSite(g,site);colliders.push(...result.colliders);}
  // Paths follow the heightfield and link the settlement to its one sea pier.
  const dock=DOCKS[island.id],path=createPierPath(island,dock,materials[roadMaterial]);if(path)g.add(path);
  if(island.id==='erangel')g.add(createErangelRoads(materials.road));
  treeRow();scenery();
 }
 return {colliders,groups,buildings,stats,sites:THEMED_SITES,hamlets,homes,businesses};
}
