import * as T from '../assets/vendor/three.module.js';
import {ISLANDS,heightAt} from './world.js';
import {rectCollider} from './collision.js';

// Original place names and interpretations, not official game-map locations.
const THEMES={
 erangel:[['Windmill fields','A windmill and stacked harvest mark the edge of the farming settlement.'],['Orchard garden','Fruit trees, planters and a produce stand surround a quiet garden.']],
 miramar:[['Desert solar station','Solar panels and a small equipment shed catch the desert sun.'],['Desert water stop','A raised water tank, trough and shade shelter make a practical stop.']],
 sanhok:[['Jungle shrine','Mossy stone, lanterns and an open gate form a woodland shrine.'],['Jungle growers','Raised beds and a palm-thatched produce shelter fill a tropical garden.']],
 vikendi:[['Snow watch station','A timber watchtower and marked trail overlook the snow country.'],['Winter supply camp','A covered supply cache, fire circle and snow markers dot the clearing.']],
 taego:[['Rice garden','Patterned paddies, a small waterwheel and tools celebrate the farmland.'],['Farm threshing yard','An open threshing shelter and neatly stacked grain sit beside the fields.']],
 rondo:[['Tea garden','Green tea rows and a small pavilion sit among stone lanterns.'],['Moon gate garden','A red garden gateway, planting beds and lanterns frame a peaceful court.']],
 deston:[['Power substation','Transformers and a utility gantry provide a glimpse of city infrastructure.'],['Container yard','Stacked shipping containers, a loading frame and pallets fill the industrial yard.']],
 paramo:[['Volcano monitoring','Instruments, a radio mast and a research shelter watch the volcanic slopes.'],['Geology camp','Rock samples, a survey marker and equipment surround a field workstation.']],
 karakin:[['Cliff watch post','An ochre lookout and supply crates stand over the arid island.'],['Oasis well','A shaded well, water jars and palms mark a small desert rest stop.']],
 haven:[['Freight loading yard','A cargo gantry, stacked containers and pallets evoke the industrial harbour.'],['Fuel depot','Storage tanks, pipes and hazard markings form a working port backdrop.']],
 livik:[['Fishing camp','A boat, nets, a covered workbench and crates suggest a northern fishing camp.'],['Woodland sawmill','A simple timber mill, log stacks and lumber shelter fill a clearing.']],
 nusa:[['Island market','Colourful awnings, produce counters and palms make a lively resort market.'],['Palm nursery','Young palms, planters and a shaded worktable fill a tropical garden.']],
 aftermath:[['Relief station','A marked aid shelter, supply crates and field equipment support the recovery camp.'],['Salvage yard','A recovery crane, sorted scrap and repair bench show rebuilding in progress.']]
};
export const THEMED_SITES=Object.freeze(ISLANDS.flatMap(island=>THEMES[island.id].map(([name,description],index)=>{
 const dx=index===0?(island.id==='nusa'?-365:-400):400,dz=index===0?(island.id==='nusa'?-180:-190):50;
 return Object.freeze({id:`site:${island.id}:${index}`,kind:'theme',name:`${island.name} · ${name}`,description,island,x:island.x+dx,z:island.z+dz-23,centerX:island.x+dx,centerZ:island.z+dz,index});
})));
const cube=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,8),cone=new T.ConeGeometry(1,1,6),ball=new T.IcosahedronGeometry(1,1),torus=new T.TorusGeometry(1,.12,8,24);
const colors={white:'#e5e1cf',timber:'#826746',wood:'#b39160',sand:'#c8a675',stone:'#98998a',dark:'#394e46',metal:'#829292',green:'#57845b',leaf:'#6f985f',blue:'#57909c',red:'#b65d4e',rust:'#a36648',gold:'#e1bd70',snow:'#e1eeee',water:'#639aab',black:'#3f4b45'};
const mats=Object.fromEntries(Object.entries(colors).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:.9,flatShading:true})]));
/** Build one distinct site. Furniture/solid props use footprints, small decoration is non-solid. */
export function createThemedSite(scene,site){
 const batches=new Map(),colliders=[],dummy=new T.Object3D(),wx=site.centerX,wz=site.centerZ;
 function part(geom,mat,x,z,y,sx,sy,sz,rotation=0,solid=false,tilt=0){
  const ground=heightAt(wx+x,wz+z);dummy.position.set(wx+x,ground+y,wz+z);dummy.rotation.set(0,rotation,tilt);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();let byMat=batches.get(geom);if(!byMat){byMat=new Map();batches.set(geom,byMat);}if(!byMat.has(mat))byMat.set(mat,[]);byMat.get(mat).push(dummy.matrix.clone());
  if(solid&&y-sy/2<1.6&&y+sy/2>.25)colliders.push(geom===cyl||geom===ball?{x:wx+x,z:wz+z,radius:Math.max(sx,sz)}:rectCollider(wx+x,wz+z,sx,sz));
 }
 const box=(mat,x,z,y,w,h,d,solid=false)=>part(cube,mat,x,z,y,w,h,d,0,solid),pole=(mat,x,z,h,r=.35)=>part(cyl,mat,x,z,h/2,r,h,r,0,true);
 function pile(mat,x,z){for(const [dx,dz,y] of [[0,0,.65],[1.4,0,.65],[.7,0,1.9]])box(mat,x+dx,z+dz,y,1.2,1.2,1.2,true);}
 function tree(x,z,style='leaf',h=7){pole('timber',x,z,h*.7,.6);part(style==='palm'?cone:ball,style==='palm'?'green':style,x,z,h*.85,h*.36,h*.36,h*.36);}
 function shelter(x,z,roof='red'){for(const dx of [-4,4])for(const dz of [-2.5,2.5])pole('timber',x+dx,z+dz,4,.35);box(roof,x,z,4.25,10,.5,7);box('wood',x,z,1.1,6,.4,2,true);}
 function tank(x,z,mat='metal'){pole('dark',x-2,z,4,.35);pole('dark',x+2,z,4,.35);part(cyl,mat,x,z,5,4,3,4,0,true);}
 function tower(x,z,mat='timber'){for(const dx of [-3,3])for(const dz of [-3,3])pole(mat,x+dx,z+dz,9,.6);box('wood',x,z,8,8,.6,8);part(cone,'dark',x,z,10,7,3,7);}
 function lantern(x,z){pole('dark',x,z,2.4,.35);box('gold',x,z,2.7,1,.7,1);}
 function beds(color='green'){for(const x of [-10,-5,0,5,10]){box('timber',x,2,.25,3.2,.45,15);for(let z=-4;z<=8;z+=3)part(ball,color,x,z,.55,1.4,.7,1.4);}}
 function arch(mat='red'){pole(mat,-6,0,7,.8);pole(mat,6,0,7,.8);box('dark',0,0,7.2,15,.8,1.7);}
 function mast(x,z){pole('metal',x,z,13,.5);box('red',x,z,13.3,3,.8,1);for(const d of [-1,1])box('metal',x+d*2,z,9,4,.2,.2);}
 function container(x,z,mat='blue',level=0){box(mat,x,z,2+level*4,8,4,4,level===0);for(const d of [-2,0,2])box('metal',x+d,z+2.05,2+level*4,.12,3.6,.12);}
 function bench(x,z){box('wood',x,z,.8,5,.3,1.2,true);for(const dx of [-2,2])box('timber',x+dx,z,.4,.25,.8,1);}
 function market(x,z,roof){shelter(x,z,roof);for(const dx of [-2,0,2])part(ball,dx?'gold':'red',x+dx,z,1.45,.9,.6,.9);}
 // Each island has two specifically composed scenes, built from shared lightweight parts.
 const west=site.index===0;
 switch(site.island.id){
 case 'erangel': if(west){tower(-5,3,'white');box('timber',-5,6.6,11,.55,8,.5);box('timber',-5,6.65,11,8,.55,.5);pile('gold',8,4);box('gold',8,-5,.25,8,.4,5);}else{for(const x of [-10,-5,5,10])for(const z of [-5,4,11]){tree(x,z,'leaf',5);part(ball,'red',x+.7,z,3.6,.6,.6,.6);}market(0,5,'red');}break;
 case 'miramar': if(west){for(const x of [-10,-4,2,8])for(const z of [-4,5]){box('dark',x,z,1,4,.25,4,true);box('blue',x,z,1.2,3.8,.2,3.8);pole('metal',x,z,1,.3);}pile('metal',11,10);mast(-12,9);}else{tank(-7,3,'blue');shelter(6,5,'sand');box('stone',-7,10,.45,6,.8,2,true);pile('sand',8,-6);}break;
 case 'sanhok': if(west){arch('stone');for(const x of [-9,9]){lantern(x,-6);lantern(x,8);}box('stone',0,8,.5,9,1,6,true);part(ball,'green',-10,5,1.2,3,2,3);tree(12,9,'palm');}else{beds('green');shelter(0,13,'green');for(const x of [-13,13])tree(x,-7,'palm');}break;
 case 'vikendi': if(west){tower(0,3,'timber');for(const x of [-10,10]){pole('red',x,-7,3,.3);box('white',x,-7,3,2,.6,.4);}pile('wood',11,7);}else{shelter(-5,5,'snow');pile('wood',8,5);for(let j=0;j<6;j++)part(ball,j%2?'stone':'snow',7+Math.cos(j*Math.PI/3)*2,-5+Math.sin(j*Math.PI/3)*2,.3,.8,.5,.8);box('rust',7,-5,.25,2,.3,2);}break;
 case 'taego': if(west){beds('gold');part(torus,'timber',11,3,3,2.5,2.5,2.5);box('wood',11,3,3,.25,4.6,.25,true);box('wood',11,3,3,4.6,.25,.25);box('water',10,5,.2,4,.25,14);pile('wood',-13,10);}else{shelter(0,3,'dark');for(const x of [-11,-8,8,11])for(const z of [-5,5])part(cyl,'gold',x,z,.8,2,1.6,2,0,true);pile('wood',10,10);}break;
 case 'rondo': if(west){beds('green');shelter(0,13,'dark');for(const x of [-13,13])lantern(x,-6);}else{arch('red');for(const x of [-10,10]){lantern(x,-6);lantern(x,9);box('stone',x,2,.4,3,.8,9);part(ball,'green',x,2,1.2,2.5,1.5,5);}bench(0,10);}break;
 case 'deston': if(west){for(const x of [-8,0,8]){box('metal',x,2,2.2,4,4.4,5,true);box('dark',x,2,4.8,3,.6,3);for(const z of [-1,1,3])pole('white',x,z,5,.3);}arch('metal');}else{container(-8,2,'blue');container(7,4,'rust');container(7,4,'red',1);for(const x of [-13,13])pole('gold',x,9,9,.7);box('gold',0,9,9,28,.7,1);pile('wood',-7,10);}break;
 case 'paramo': if(west){mast(-9,3);shelter(4,5,'red');for(const x of [-12,10]){pole('metal',x,-6,3,.4);box('white',x,-6,3.3,2,.7,1);}}else{shelter(-5,6,'white');for(const [x,z] of [[5,-4],[9,2],[5,9],[12,8]]){part(ball,'stone',x,z,.8,2.3,1.5,2,0,true);box('gold',x,z,1.7,.8,.2,.8);}mast(-11,-4);}break;
 case 'karakin': if(west){tower(0,3,'sand');pile('sand',10,7);for(const x of [-12,12])lantern(x,-5);}else{part(cyl,'stone',0,2,1.2,5,2.4,5,0,true);shelter(0,2,'sand');for(const x of [-10,10])tree(x,7,'palm');pile('sand',9,-5);}break;
 case 'haven': if(west){for(const x of [-12,12])pole('metal',x,2,10,.8);box('gold',0,2,10,26,1,2);container(-7,8,'blue');pile('wood',7,8);}else{for(const x of [-8,0,8]){part(cyl,x===0?'white':'metal',x,2,3,5,6,5,0,true);box('red',x,2,3.5,5.1,.7,.2);}box('rust',0,9,1.1,24,.5,.5);pile('rust',9,-7);}break;
 case 'livik': if(west){shelter(-7,5,'dark');box('blue',7,3,.6,3,1.2,9,true);box('white',7,3,1.2,1.6,.15,7);pile('wood',8,10);for(const x of [-12,12])pole('timber',x,-5,4,.3);}else{shelter(0,7,'dark');for(const x of [-10,-7,7,10]){part(cyl,'timber',x,-3,.7,.7,8,.7,0,false,Math.PI/2);part(cyl,'timber',x,1,.7,.7,8,.7,0,false,Math.PI/2);}pile('wood',-10,9);}break;
 case 'nusa': if(west){market(-7,3,'red');market(7,3,'blue');for(const x of [-13,13])tree(x,10,'palm');}else{beds('green');shelter(0,13,'blue');for(const x of [-13,13])for(const z of [-5,5])tree(x,z,'palm',5);}break;
 case 'aftermath': if(west){shelter(0,3,'white');box('red',0,3,4.6,3,.2,1);box('red',0,3,4.6,1,.2,3);for(const x of [-10,10]){pile('white',x,5);pole('red',x,-6,3,.3);}}else{for(const x of [-10,10])pole('metal',x,3,9,.7);box('gold',0,3,9,22,.8,1);container(-6,9,'rust');pile('metal',8,9);bench(0,-4);}break;
 }
 // A trail marker and locally coloured ground detail make each place legible
 // from its approach without obstructing the selected walking destination.
 pole('timber',4,-16,2.3,.25);box('wood',4,-16,2.5,2.5,.9,.25);
 const dry=['miramar','karakin'].includes(site.island.id),snow=['vikendi','livik'].includes(site.island.id),urban=['deston','haven','aftermath'].includes(site.island.id);
 for(const [x,z] of [[-17,-9],[17,-9],[-17,10],[17,10]]){part(ball,dry?'sand':snow?'snow':urban?'stone':'green',x,z,.4,1.2,.8,1);box(dry?'rust':urban?'metal':'timber',x+2,z,.28,1,.55,1,true);}
 const group=new T.Group();group.userData.themedSite=site.id;scene.add(group);let count=0;
 for(const [geom,byMat] of batches)for(const [mat,matrices] of byMat){const mesh=new T.InstancedMesh(geom,mats[mat],matrices.length);matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.computeBoundingSphere();group.add(mesh);count+=matrices.length;}
 return {group,colliders,count};
}
