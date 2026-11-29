import * as T from '../assets/vendor/three.module.js';
import {locationsWithin} from './locations.js';
import {heightAt} from './terrain.js';
import {addLocationDetails} from './location-details.js';

// The original twenty sites and five regions of ten shared design families sit on the same heightfield.
export function createLocations(scene){
 const colors={wood:'#765945',woodLight:'#a8845c',darkWood:'#493c34',stone:'#a5a69a',darkStone:'#686e68',roof:'#526c60',terracotta:'#a76450',metal:'#aab6b0',glass:'#91c4c0',soil:'#7e5b42',leaf:'#688c5c',leafLight:'#9aaf6a',flower:'#e0b86b',red:'#bb6858',cream:'#d6c6a2',water:'#6c9c9e',blueRoof:'#527781',oliveRoof:'#73835e',sandRoof:'#b49367',redRoof:'#9d5d55',purpleRoof:'#766783'};
 const mats=Object.fromEntries(Object.entries(colors).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:.85,flatShading:true})]));
 const cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,10),cone=new T.ConeGeometry(1,1,8),orb=new T.IcosahedronGeometry(1,1),sphere=new T.SphereGeometry(1,16,10),signGeometry=new T.PlaneGeometry(1,1);
 function make(site){const animations=[],group=new T.Group();group.position.set(site.x,site.y,site.z);let objects=0;const ground=(x,z)=>heightAt(site.x+x,site.z+z)-site.y;
  function mesh(geo,mat,x,y,z,sx,sy,sz,rot=0,parent=group,relative=true){const m=new T.Mesh(geo,mats[mat]||mat);m.position.set(x,(relative?ground(x,z):0)+y,z);m.scale.set(sx,sy,sz);m.rotation.y=rot;parent.add(m);objects++;return m;}
  const box=(mat,x,y,z,sx,sy,sz,r=0)=>mesh(cube,mat,x,y,z,sx,sy,sz,r);
  const cyl=(mat,x,y,z,r,h,rz=r)=>mesh(cylinder,mat,x,y,z,r,h,rz);
  const ball=(mat,x,y,z,r,sy=r,sz=r)=>mesh(orb,mat,x,y,z,r,sy,sz);
  function post(x,z,h=3){box('wood',x,h/2,z,.35,h,.35);}
  function bench(x,z){box('woodLight',x,.8,z,3,.2,1);for(const dx of [-1.1,1.1])box('wood',x+dx,.4,z,.18,.8,.8);box('wood',x,1.4,z-.45,3,.9,.12);}
  function crate(x,z){box('woodLight',x,.6,z,1.2,1.2,1.2);box('darkWood',x,.65,z-.61,1.2,.12,.06);}
  function path(){for(let x=14;x<=60;x+=4)box('stone',x,.09,0,3.5,.2,2.7);}
  function fence(x,z,length,alongX=true){const n=Math.round(length/4);for(let i=0;i<=n;i++){const a=-length/2+i*length/n,xx=x+(alongX?a:0),zz=z+(alongX?0:a);box('wood',xx,.75,zz,.22,1.5,.22);if(i<n)box('woodLight',xx+(alongX?length/n/2:0),.95,zz+(alongX?0:length/n/2),alongX?length/n:.12,.12,alongX?.12:length/n);}}
  function building(x,z,w=11,d=9,h=5,wall='woodLight',roof='roof'){const design=site.design;w*=.82+design.silhouette*.08;d*=.86+design.court*.06;h*=.86+design.landmark*.07;wall=['woodLight','cream','stone','woodLight','cream'][design.palette];roof=['blueRoof','sandRoof','oliveRoof','purpleRoof','redRoof'][design.palette];box('stone',x,.18,z,w+.8,.36,d+.8);box(wall,x,h/2,z,w,h,d);if(design.landmark===0)mesh(cone,roof,x,h+2,z,Math.max(w,d)*.82,4,Math.max(w,d)*.82,Math.PI/4);else if(design.landmark===1){box(roof,x,h+.35,z,w+1,.7,d+1);box('cream',x,h+1,z,w*.7,.5,d*.7);}else if(design.landmark===2){mesh(cone,roof,x,h+2.5,z,Math.max(w,d)*.75,5,Math.max(w,d)*.75,0);cyl('cream',x,h+5,z,.45,1);}else if(design.landmark===3){box(roof,x,h+.5,z,w+1,1,d+1);box(roof,x,h+1.5,z,w*.65,1,d*.7);}else{mesh(cone,roof,x,h+1.4,z,Math.max(w,d)*.9,2.8,Math.max(w,d)*.9,Math.PI/8);box('cream',x,h+3.1,z,1,.7,1);}box('darkWood',x+w/2+.04,1.5,z,.13,3,2);for(const dz of [-1.1,1.1])box('cream',x+w/2+.12,1.6,z+dz,.15,3.2,.12);box('woodLight',x+w/2+1,.25,z,2,.5,3);for(const dz of [-d*.3,d*.3]){box('glass',x+w/2+.08,3,z+dz,.12,1.5,1.5);box('darkWood',x+w/2+.14,3,z+dz,.12,.12,1.6);box('darkWood',x+w/2+.14,3,z+dz,.12,1.6,.12);}box('darkStone',x-3,h+2,z+2,1,3,1);box('metal',x+w/2+.14,1.5,z+.65,.12,.22,.22);for(const dz of [-d*.3,d*.3]){box('cream',x+w/2+.2,2.2,z+dz,.3,.18,1.9);box('wood',x+w/2+.16,3.8,z+dz,.22,.18,1.9);}box('darkWood',x,h-.12,z,w+.5,.25,d+.5);}
  function tree(x,z,fruit=false){cyl('wood',x,2,z,.38,4);ball('leaf',x,5.4,z,2.8,2.2,2.5);ball('leafLight',x-1.1,6,z,1.6);if(fruit)for(const [dx,dy,dz] of [[1.4,5,1],[-1,5.5,1.4],[.5,6,-1.2],[-1.6,5,-.4]])ball('red',x+dx,dy,z+dz,.3);}
  function bed(x,z,plants='leaf'){box('soil',x,.15,z,8,.3,4);for(let a=-3;a<=3;a+=2)for(let b=-1;b<=1;b+=2){cyl(plants,x+a,.5,z+b,.35,.7);ball(plants==='leaf'?'flower':'leafLight',x+a,.9,z+b,.22);}}
  function lantern(x,z){post(x,z,2.5);box('metal',x,2.7,z,.7,.55,.7);box('cream',x,2.72,z,.48,.35,.72);box('roof',x,3.05,z,.85,.15,.85);}
  function turbine(x,z,height=24){cyl('cream',x,height/2,z,.65,height);cyl('metal',x,height,z,1.2,2,1.2);const mastTop=new T.Group();mastTop.position.set(x,ground(x,z)+height,z);mastTop.rotation.y=Math.PI/2;group.add(mastTop);const hub=new T.Group();hub.position.z=.9;mastTop.add(hub);for(let i=0;i<3;i++){const a=i*Math.PI*2/3,blade=new T.Mesh(cube,mats.cream);blade.position.set(Math.sin(a)*5,Math.cos(a)*5,0);blade.rotation.z=-a;blade.scale.set(.55,10,.18);hub.add(blade);objects++;}const cap=new T.Mesh(orb,mats.metal);cap.scale.set(.8,.8,.8);hub.add(cap);animations.push({hub,phase:site.x*.0001+x*.07});}
  function sign(){const x=48,z=-10;box('wood',x,1.5,z,.3,3,.3);box('darkWood',x,2.6,z,.28,1.7,6.4);const c=document.createElement('canvas');c.width=768;c.height=200;const ctx=c.getContext('2d');ctx.fillStyle='#243a31';ctx.fillRect(0,0,768,200);ctx.strokeStyle='#b9caa7';ctx.lineWidth=8;ctx.strokeRect(5,5,758,190);ctx.textAlign='center';ctx.fillStyle='#f1ead8';ctx.font='bold 45px sans-serif';ctx.fillText(site.name,384,88,700);ctx.fillStyle='#b6d5bd';ctx.font='27px sans-serif';ctx.fillText('CONNECTED LANDSCAPE',384,145,700);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});mat.userData.siteOwned=true;mesh(signGeometry,mat,x+.16,2.6,z,6.1,1.5,1,Math.PI/2);}
  const regionalRoof=['blueRoof','sandRoof','oliveRoof','purpleRoof','redRoof'][site.variant||0];
  path();sign();bench(35,10);lantern(29,-10);
  if(site.type==='farm'){
   building(0,0,13,11,6,'woodLight','terracotta');for(const z of [-30,-23,-16,16,23,30])bed(-20,z);for(const x of [-35,-27,-19]){crate(x,10);}fence(-20,-36,36);fence(-20,36,36);cyl('wood',-34,3,4,.9,6);const wheel=new T.Group();wheel.position.set(-34,ground(-34,4)+6.5,5);group.add(wheel);for(let i=0;i<4;i++){const b=new T.Mesh(cube,mats.cream);b.position.set(0,3,0);b.scale.set(.65,6,.12);const pivot=new T.Group();pivot.rotation.z=i*Math.PI/2;pivot.add(b);wheel.add(pivot);objects++;}animations.push({hub:wheel,phase:0});box('water',12,.5,-16,4,.6,2);fence(0,-34,48);
  }else if(site.type==='garden'){
   cyl('stone',0,.4,0,6,.8);cyl('water',0,.85,0,4.7,.18);cyl('stone',0,1.4,0,.75,2);ball('cream',0,2.8,0,.5);for(const x of [-26,-14,14,26])for(const z of [-20,20])bed(x,z,'flower');for(const z of [-30,30]){bench(-8,z);lantern(8,z);}for(const x of [-28,28])for(const z of [-30,30])tree(x,z);for(const x of [-17,-7])for(const z of [-5,5])post(x,z,4);for(const z of [-5,5])box('woodLight',-12,4,z,11,.3,.4);for(const x of [-16,-12,-8])box('woodLight',x,4.2,0,.25,.2,11);
  }else if(site.type==='ruins'){
   for(const x of [-9,0,9])for(const z of [-8,8]){cyl('stone',x,3,z,.9,6);cyl('cream',x,6.2,z,1.2,.4);}box('stone',0,6.6,-8,20,.8,1.5);box('stone',-4.5,6.6,8,11,.8,1.5);for(const [x,z] of [[-25,-18],[-22,-15],[-20,17],[18,16],[21,18],[-6,22]])box('darkStone',x,.5,z,3,1,2,.2);for(const x of [-26,-22,-18])box('stone',x,.3,0,3,.6,13);tree(-32,23);tree(-32,-23);
  }else if(site.type==='camp'){
   cyl('darkStone',0,.15,0,4,.3);for(let i=0;i<12;i++){const a=i*Math.PI/6;ball('stone',Math.cos(a)*3,.5,Math.sin(a)*3,.6,.4,.6);}for(const a of [-.6,.6])box('wood',0,.5,0,3.5,.45,.45,a);ball('terracotta',0,1.1,0,.7,1.2,.7);for(const [x,z] of [[-17,-14],[-17,14],[5,-20]]){mesh(cone,'cream',x,2,z,6,4,5,Math.PI/4);box('darkWood',x+4.2,1,z,.15,2,1.5);}bench(12,14);bench(12,-14);for(const [x,z] of [[-28,-26],[-30,25],[-13,30],[5,30],[8,-31]])tree(x,z);crate(-26,3);crate(-24,4);
  }else if(site.type==='observatory'){
   cyl('stone',0,3,0,7,6);mesh(sphere,'roof',0,6,0,7,3.5,7);box('darkWood',7.05,2,0,.15,4,2.4);for(const z of [-4,4])box('glass',7.07,4,z,.12,1.5,1.5);cyl('metal',-19,2,9,.4,4);const telescope=box('darkStone',-19,4.2,9,1.8,1.8,8,.4);telescope.rotation.x=-.35;box('metal',-19,4.2,13,2.2,2.2,.6,.4);for(const z of [-16,16])lantern(15,z);crate(-16,-14);
  }else if(site.type==='windfarm'){
   turbine(0,0);turbine(-28,-25,28);turbine(-26,26,27);building(16,-27,9,7,4,'stone','roof');for(const x of [-32,-24,-16,-8,0,8,16])box('metal',x,.25,38,5,.5,2);fence(-8,-39,60);
  }else if(site.type==='orchard'){
   building(0,0,10,8,4,'woodLight','roof');for(const x of [-33,-21,-9,9,21])for(const z of [-27,27])tree(x,z,true);for(const x of [-26,-22,-18])crate(x,3);for(const z of [-8,-4,0,4,8]){box('wood',20,1,z,4,.18,3);ball('red',20,1.5,z,.45);}fence(-5,-36,60);fence(-5,36,60);
  }else if(site.type==='quarry'){
   for(const x of [-8,0,8])for(const z of [-7,0,7])box('stone',x,1,z,6,2,6);for(const x of [-26,-17,-8,1,10])box('darkStone',x,.65,-24,6,1.3,4);post(-20,16,8);post(-8,16,8);box('wood',-14,8,16,13,.45,.45);cyl('metal',-14,6.5,16,1.3,.4);box('metal',-14,4,16,.1,5,.1);box('stone',-14,1.2,16,4,2.4,3);crate(14,-18);crate(17,-18);
  }else if(site.type==='research'){
   building(0,0,14,10,5,'cream','roof');for(const x of [-22,-18,-14])box('wood',x,.5,15,4,1,12);for(const x of [-24,-16])for(const z of [10,20])post(x,z,1);for(const x of [-25,-20,-15]){cyl('metal',x,.7,-15,.8,1.4);box('glass',x,1.6,-15,.5,.4,.5);}box('woodLight',-18,1.2,0,6,.2,3);for(const x of [-20,-16])box('metal',x,1.5,0,.5,.4,.6);lantern(12,14);
  }else if(site.type==='monastery'){
   for(const x of [-5,5])for(const z of [-5,5])post(x,z,5);mesh(cone,'terracotta',0,6.5,0,10,3,10,Math.PI/4);cyl('stone',0,.4,0,7,.8);for(const z of [-8,8]){post(23,z,5);box('terracotta',23,5.2,z,1.2,.4,2);}box('wood',23,4.8,0,.5,.4,17);for(const x of [-24,-12,12,24])for(const z of [-25,25])bed(x,z,'flower');for(const z of [-17,17]){lantern(10,z);bench(-20,z);}for(const z of [-34,34])tree(-30,z);
  }else if(site.type==='market'){
   // Central fountain, produce stalls, cloth awnings and a market storehouse.
   cyl('stone',0,.35,0,5,.7);cyl('water',0,.75,0,4.1,.15);cyl('stone',0,1.5,0,.7,2);ball('cream',0,2.9,0,.55);
   building(-24,0,12,10,5,'cream','terracotta');for(const z of [-26,-17,17,26]){for(const x of [4,12])post(x,z,3);box('woodLight',8,1.1,z,8,.3,4);box('roof',8,3.2,z,9,.3,5);for(const x of [5,7,9,11]){crate(x,z);ball((x+z)%3?'red':'flower',x,1.8,z,.35);}}for(const z of [-33,33]){bench(-8,z);lantern(16,z);}fence(-9,-36,30);
  }else if(site.type==='mill'){
   // Water is nearby; the raised channel and wheel are decorative rather than fluid simulation.
   building(0,0,13,11,6,'woodLight','roof');const wheelRoot=new T.Group();wheelRoot.position.set(-2,ground(-2,8)+4,8);group.add(wheelRoot);for(let i=0;i<8;i++){const a=i*Math.PI/4,pivot=new T.Group();pivot.rotation.z=a;const spoke=new T.Mesh(cube,mats.darkWood);spoke.position.y=2;spoke.scale.set(.3,4,.3);pivot.add(spoke);const paddle=new T.Mesh(cube,mats.woodLight);paddle.position.y=4;paddle.scale.set(2,.55,.8);pivot.add(paddle);wheelRoot.add(pivot);objects+=2;}animations.push({hub:wheelRoot,phase:0});box('water',-10,.3,11,25,.3,4);box('wood',-10,.55,8.8,25,.65,.25);box('wood',-10,.55,13.2,25,.65,.25);for(const x of [-20,-16,-12]){cyl('cream',x,.65,-14,.8,1.3);crate(x,-17);}fence(-10,-25,45);tree(-32,25);
  }else if(site.type==='vineyard'){
   building(0,0,14,10,5,'terracotta','roof');for(const z of [-30,-22,-14,14,22,30]){for(const x of [-36,-28,-20,-12]){post(x,z,2.4);box('woodLight',x+4,1.8,z,8,.15,.15);ball('leaf',x+3,1.5,z,2,.7,.65);ball('red',x+3,1.2,z,.3);} }for(const z of [-5,-1,3,7]){cyl('wood',-21,1,z,1,2);box('metal',-21,1,z,2.1,.1,.1);}fence(-23,-35,36);fence(-23,35,36);
  }else if(site.type==='railway'){
   // A static historic train, with platform, wheels, lamps and parallel rails.
   for(const z of [-4,4])box('metal',0,.35,z,74,.3,.25);for(const x of Array.from({length:19},(_,i)=>-36+i*4))box('wood',x,.15,0,1,.3,10);
   box('darkStone',0,2.5,0,13,4,7);cyl('darkStone',-5,3,0,3,8,3);box('roof',3,5,0,8,.5,7);box('glass',6.55,3.7,0,.12,2,3);cyl('metal',-5,5.5,0,.65,3);for(const x of [-5,0,5])for(const z of [-3.7,3.7]){const w=cyl('darkWood',x,1,z,1.2,.4);w.rotation.x=Math.PI/2;}for(const x of [-24,20]){box('woodLight',x,2.2,0,12,3.7,6);box('roof',x,4.3,0,13,.5,7);for(const dz of [-3.05,3.05])for(const dx of [-3,3])box('glass',x+dx,2.8,dz,2,1.2,.12);for(const dx of [-4,4])for(const dz of [-3.5,3.5]){const w=cyl('darkWood',x+dx,1,dz,.9,.4);w.rotation.x=Math.PI/2;}}
   box('stone',-4,.7,-15,75,1.4,12);for(const x of [-30,-10,10,30]){bench(x,-16);lantern(x,-19);}building(-30,25,10,8,4,'cream','roof');
  }else if(site.type==='amphitheatre'){
   cyl('stone',0,.3,0,9,.6);box('wood',-13,.6,0,10,1.2,17);for(const z of [-8,8]){cyl('stone',-17,3,z,.65,6);ball('cream',-17,6.3,z,.5);}for(let ring=0;ring<4;ring++){const radius=15+ring*5;for(let i=-4;i<=4;i++){const a=i*Math.PI/12,x=Math.cos(a)*radius,z=Math.sin(a)*radius;box('stone',x,ring*.38+.35,z,4.2,.7,3.4,-a);}}for(const z of [-28,28]){lantern(10,z);tree(-25,z);}
  }else if(site.type==='pottery'){
   building(0,0,12,10,5,'terracotta','roof');for(const z of [-18,18]){cyl('terracotta',-20,2,z,4,4);mesh(cone,'darkStone',-20,5,z,4,2,4);box('darkWood',-15.95,1.2,z,.12,2,2);for(const dx of [-5,0,5])for(const dz of [-4,0,4]){cyl('terracotta',dx,0.55,z+dz,.45,1.1);cyl('darkStone',dx,1.12,z+dz,.36,.06);}}
   for(const z of [-30,30]){post(14,z,3);post(24,z,3);box('woodLight',19,2,z,10,.3,2);for(const x of [15,17,19,21,23])cyl('terracotta',x,2.55,z,.4,1);}crate(-30,0);bench(16,-12);
  }else if(site.type==='glasshouse'){
   const glassMat=new T.MeshStandardMaterial({color:'#a7d9d0',transparent:true,opacity:.42,roughness:.28,side:T.DoubleSide,depthWrite:false});glassMat.userData.siteOwned=true;
   for(const z of [-9,9])for(const x of [-14,-7,0,7,14])post(x,z,6);for(const z of [-9,9])box('metal',0,6,z,29,.25,.25);for(const x of [-14,14])box('metal',x,6,0,.25,.25,18);for(const z of [-9,9])mesh(cube,glassMat,0,3,z,28,5.8,.12);for(const x of [-14,14])mesh(cube,glassMat,x,3,0,.12,5.8,18);mesh(cube,glassMat,0,6.2,0,28,.2,18);for(const z of [-5,0,5])for(const x of [-9,0,9])bed(x,z,'leaf');for(const z of [-24,24]){bed(-10,z,'flower');bed(2,z,'flower');}box('water',-27,.55,0,5,.7,3);crate(19,-17);
  }else if(site.type==='birdhide'){
   // A dry-ground viewing platform close to water, no claim of climbing or wildlife AI.
   for(const x of [-7,7])for(const z of [-6,6])post(x,z,5);box('woodLight',0,2.8,0,16,.5,14);box('roof',0,6,0,18,.5,16);for(const z of [-6,6])box('wood',0,4,z,15,.3,.3);bench(-1,-3);box('metal',4,4,3,2,.5,.8);cyl('metal',4,3,3,.2,2);for(const x of [-29,-23,-17]){box('woodLight',x,.3,12,5,.6,4);post(x,10,1);post(x,14,1);}for(const z of [-25,25]){tree(-27,z);lantern(14,z);}
  }else if(site.type==='weather'){
   building(0,0,10,8,4,'cream','roof');for(const x of [-24,-20])for(const z of [-5,5])post(x,z,12);for(const z of [-5,5])for(const h of [3,6,9,12])box('metal',-22,h,z,5,.2,.2);box('metal',-22,12,0,5,.3,12);
   const vane=new T.Group();vane.position.set(-22,ground(-22,0)+13,0);group.add(vane);for(let i=0;i<3;i++){const a=i*Math.PI*2/3,pivot=new T.Group();pivot.rotation.z=a;const b=new T.Mesh(cube,mats.cream);b.position.y=2;b.scale.set(.4,4,.15);pivot.add(b);vane.add(pivot);objects++;}animations.push({hub:vane,phase:1});for(const z of [-23,-17,-11,11,17,23]){cyl('metal',10,1,z,.22,2);ball('cream',10,2.2,z,.6);}
  }else if(site.type==='plaza'){
   for(let x=-24;x<=24;x+=6)for(let z=-24;z<=24;z+=6)box('stone',x,.08,z,5.8,.16,5.8);cyl('cream',0,.45,0,7,.9);cyl('water',0,.94,0,5.7,.12);cyl('stone',0,2,0,.9,3);ball('cream',0,3.8,0,.8);for(const z of [-31,31])for(const x of [-25,-15,-5,5,15,25]){cyl('stone',x,2.8,z,.6,5.6);cyl('cream',x,5.8,z,1,.35);}for(const z of [-20,20]){bench(10,z);lantern(20,z);bed(-15,z,'flower');}for(const z of [-36,36])tree(-33,z);
  }else if(site.type==='hamlet'){
   building(0,0,12,9,5,'cream',regionalRoof);building(-24,-18,9,8,4,'woodLight',regionalRoof);building(-24,19,10,8,4,'cream',regionalRoof);cyl('stone',-15,.6,0,2,1.2);cyl('water',-15,1.3,0,1.5,.15);post(-18,-3,4);post(-12,-3,4);box('wood',-15,4,-3,7,.3,.3);for(const z of [-32,32]){bed(-4,z,'flower');fence(-5,z+Math.sign(z)*5,30);}for(const z of [-28,28])tree(-36,z);
  }else if(site.type==='arcade'){
   building(-20,0,11,9,5,'woodLight',regionalRoof);for(const z of [-27,-17,17,27]){for(const x of [-2,7])post(x,z,3.5);box(regionalRoof,2.5,3.7,z,10,.45,5);box('woodLight',2.5,1.1,z,8,.3,3.5);for(const x of [0,2,4]){crate(x,z);ball(x===2?'flower':'red',x,1.7,z,.35);}}cyl('stone',0,.25,0,5,.5);for(const z of [-33,33]){bench(20,z);lantern(-6,z);}
  }else if(site.type==='depot'){
   for(const z of [-4,4])box('metal',0,.3,z,64,.25,.22);for(let x=-30;x<=30;x+=4)box('wood',x,.15,0,.8,.3,10);box('darkStone',0,2,0,12,3.5,7);box(regionalRoof,0,4,0,13,.5,8);for(const x of [-4,4])for(const z of [-3.7,3.7]){const wheel=cyl('darkWood',x,1,z,1,.4);wheel.rotation.x=Math.PI/2;}box('stone',-3,.6,-13,60,1.2,9);for(const x of [-25,-5,15]){bench(x,-13);lantern(x,-17);}building(-26,18,9,7,4,'cream',regionalRoof);crate(18,16);
  }else if(site.type==='solarfield'){
   building(0,0,10,8,4,'cream',regionalRoof);for(const z of [-26,-17,17,26])for(const x of [-32,-22,-12]){post(x,z,1.7);const panel=box('blueRoof',x,2.3,z,7,.2,5);panel.rotation.z=.3;box('metal',x,2.32,z,7,.08,.08);}fence(-20,-34,36);fence(-20,34,36);for(const z of [-6,0,6]){cyl('metal',16,1,z,.7,2);box('darkStone',16,2.3,z,1,.6,1);}
  }else if(site.type==='theatre'){
   cyl('stone',0,.3,0,8,.6);box('woodLight',-12,.6,0,9,1.2,16);for(const z of [-7,7]){cyl('cream',-16,2.5,z,.7,5);ball(regionalRoof,-16,5.4,z,.8);}for(let row=0;row<4;row++)for(let i=-4;i<=4;i++){const a=i*Math.PI/12,r=15+row*4;box('stone',Math.cos(a)*r,row*.35+.4,Math.sin(a)*r,4,.7,3,-a);}for(const z of [-26,26]){lantern(12,z);tree(-27,z);}
  }else if(site.type==='fieldlab'){
   building(0,0,13,9,5,'cream',regionalRoof);for(const z of [-21,21]){box('woodLight',-16,1,z,7,.25,3);for(const x of [-18,-16,-14]){box('glass',x,1.4,z,.5,.7,.5);cyl('metal',x+1,1.45,z,.3,.8);}}post(-29,0,9);box('metal',-29,9.2,0,5,.25,.25);ball('cream',-29,10,0,.5);for(const z of [-10,-4,4,10])crate(-24,z);fence(-12,-31,44);
  }else if(site.type==='sculpture'){
   cyl('stone',0,.35,0,5,.7);ball('metal',0,3,0,2,3,1.3);for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.cos(a)*21,z=Math.sin(a)*21;cyl('stone',x,.5,z,1.8,1);if(i%2)ball(regionalRoof,x,2.4,z,1.2,1.8,1.2);else box('cream',x,2.3,z,1.8,2.6,1.8,a);if(i%2===0)tree(x*1.5,z*1.5);}for(const z of [-30,30]){bench(8,z);lantern(-9,z);}
  }else if(site.type==='communityfarm'){
   building(0,0,12,10,5,'woodLight',regionalRoof);for(const z of [-30,-22,-14,14,22,30])bed(-21,z,'leaf');for(const z of [-6,0,6])crate(-29,z);fence(-20,-36,40);fence(-20,36,40);cyl('wood',-31,3,0,.75,6);const rotor=new T.Group();rotor.position.set(-31,ground(-31,0)+6,1);group.add(rotor);for(let i=0;i<4;i++){const p=new T.Group();p.rotation.z=i*Math.PI/2;const b=new T.Mesh(cube,mats.cream);b.position.y=2;b.scale.set(.5,4,.15);p.add(b);rotor.add(p);objects++;}animations.push({hub:rotor,phase:site.variant});box('water',12,.5,-17,4,.6,2);
  }else if(site.type==='clockplaza'){
   box('stone',0,5,0,7,10,7);mesh(cone,regionalRoof,0,11.5,0,6,3,6,Math.PI/4);box('cream',3.6,7,0,.2,3,3);box('darkStone',3.73,7.2,0,.12,1.6,.13);box('darkStone',3.73,7,.5,.12,.13,1);for(let x=-24;x<=24;x+=6)for(const z of [-24,-18,18,24])box('stone',x,.08,z,5.8,.16,5.8);for(const z of [-25,25]){bench(-10,z);lantern(10,z);bed(-23,z,'flower');}
  }else if(site.type==='nursery'){
   const transparent=new T.MeshStandardMaterial({color:'#a7d9d0',transparent:true,opacity:.42,roughness:.28,side:T.DoubleSide,depthWrite:false});transparent.userData.siteOwned=true;for(const z of [-8,8])for(const x of [-12,0,12])post(x,z,5);for(const z of [-8,8]){box('metal',0,5,z,25,.25,.25);mesh(cube,transparent,0,2.5,z,24,4.8,.1);}for(const x of [-12,12])mesh(cube,transparent,x,2.5,0,.1,4.8,16);mesh(cube,transparent,0,5.2,0,24,.2,16);for(const z of [-4,0,4])for(const x of [-8,0,8])bed(x,z,'leaf');for(const z of [-25,25]){bed(-15,z,'flower');bed(-4,z,'flower');}box('water',-23,.5,0,4,.6,2);crate(16,18);
  }
  // A layered forecourt and thematic work/display area extend every design,
  // including the earlier 70. Layout, materials and vegetation vary by site.
  const seed=Number(site.id.split(':')[1]),side=seed%2?1:-1,edge=side*42;
  for(let i=0;i<6;i++){const px=22+i*5;box(i%2?'cream':'stone',px,.12,side*4,2,.18,.3);}
  for(const x of [18,32]){cyl('terracotta',x,.45,edge,.65,.9);ball(seed%3?'flower':'leafLight',x,1.2,edge,.8,1,.8);}
  // A covered information table anchors a distinct side court.
  for(const x of [10,18])for(const z of [edge-3,edge+3])post(x,z,3.4);
  box(regionalRoof,14,3.6,edge,10,.35,8);box('woodLight',14,1,edge,6,.2,2.5);
  for(const x of [12,14,16]){box('cream',x,1.15,edge,.9,.1,1.3);box('darkWood',x,1.22,edge,.6,.05,.08);}
  lantern(24,edge);bench(2,edge);tree(-36,-edge,seed%3===0);
  const cultivation=['farm','garden','orchard','vineyard','glasshouse','nursery','communityfarm','monastery'];
  const industry=['windfarm','solarfield','quarry','railway','depot','pottery','weather','research','fieldlab','observatory'];
  if(cultivation.includes(site.type)){
   for(const x of [4,14,24]){box('soil',x,.25,-edge,7,.5,3);for(const dx of [-2,0,2]){cyl('leaf',x+dx,.75,-edge,.3,1);ball('flower',x+dx,1.3,-edge,.28);}}
   box('water',-4,.6,-edge,4,.7,2);crate(-10,-edge);crate(-12,-edge+2);
  }else if(industry.includes(site.type)){
   for(const x of [5,10,15]){crate(x,-edge);cyl('metal',x+1,1,-edge+2,.55,2);}
   for(const x of [22,28])post(x,-edge,4);box('woodLight',25,3.7,-edge,7,.3,1);box('metal',25,2.1,-edge,5,2.5,.16);for(const x of [23,25,27])ball('cream',x,2.3,-edge+.15,.3);
  }else{
   for(const x of [4,14,24]){cyl('stone',x,.4,-edge,2,.8);ball(x===14?regionalRoof:'flower',x,1.7,-edge,.9,1.5,.9);}
   bench(-5,-edge);lantern(31,-edge);for(const x of [0,8,16,24])box('stone',x,.09,-edge+side*4,6,.18,1.4);
  }
  // Regional accents create recognisable variations without allocating assets globally.
  if(seed%3===0){for(const z of [edge-5,edge+5]){cyl('stone',-24,.7,z,.8,1.4);ball('leafLight',-24,2,z,1.4);}}
  else if(seed%3===1){for(const x of [-22,-19,-16]){cyl('wood',x,.7,edge,.65,1.4);box('metal',x,.9,edge,1.35,.1,.12);}}
  else{for(const x of [-23,-19,-15]){cyl('terracotta',x,.5,edge,.55,1);ball('flower',x,1.2,edge,.6);}}
  // Each stable site ID selects a unique five-part design: prominent landmark,
  // paving, colour, vegetation and silhouette. These are real geometry, not just a name.
  const design=site.design,accent=['blueRoof','sandRoof','oliveRoof','purpleRoof','redRoof'][design.palette];
  const lx=34,lz=side*18,h=6+design.silhouette*2;
  if(design.landmark===0){cyl('stone',lx,1,lz,2.6,2);cyl(accent,lx,1+h/2,lz,1.1,h);ball('cream',lx,h+2,lz,1.1);}
  else if(design.landmark===1){for(const dz of [-3,3]){cyl('stone',lx,h/2,lz+dz,.8,h);cyl('cream',lx,h+.2,lz+dz,1.1,.4);}box(accent,lx,h+.6,lz,1.6,.8,8);}
  else if(design.landmark===2){for(const dx of [-2.5,2.5])for(const dz of [-2.5,2.5])post(lx+dx,lz+dz,h);box(accent,lx,h+.3,lz,7,.6,7);bench(lx,lz);}
  else if(design.landmark===3){for(let i=0;i<4;i++)box(i%2?'stone':accent,lx,i*.8+.4,lz,8-i*1.3,.8,8-i*1.3);cyl('cream',lx,3.2+h/2,lz,.8,h);}
  else{cyl('stone',lx,.6,lz,2,1.2);for(let i=0;i<3;i++){const o=box(i===1?'metal':accent,lx,2+i*h/3,lz,1.7,h/3,1.7,i*.55);o.rotation.z=(i-1)*.18;}ball('cream',lx,h+2,lz,.7);}
  const cx=-37,cz=side*34;
  if(design.court===0){for(let i=0;i<10;i++){const a=i*Math.PI/5;box('stone',cx+Math.cos(a)*7,.1,cz+Math.sin(a)*7,3,.2,1.4,-a);}}
  else if(design.court===1){for(let i=0;i<4;i++)box(i%2?'stone':'cream',cx-i*2,.12+i*.18,cz,2.5,.25+i*.36,13-i*2);}
  else if(design.court===2){box('stone',cx,.12,cz,15,.2,3);box('cream',cx,.14,cz,3,.24,15);}
  else if(design.court===3){for(const z of [-5,0,5]){post(cx-4,cz+z,4);post(cx+4,cz+z,4);}box(accent,cx,4.2,cz,10,.35,12);}
  else{for(const z of [-4,0,4]){box('soil',cx,.18,cz+z,12,.36,2);for(const x of [-4,0,4])ball('flower',cx+x,.8,cz+z,.35);}}
  for(let i=0;i<3;i++){const px=cx-8+i*8,pz=cz+side*9;
   if(design.planting===0){cyl('terracotta',px,.5,pz,.7,1);ball('flower',px,1.3,pz,.8);}
   else if(design.planting===1)tree(px,pz,true);
   else if(design.planting===2)ball('leafLight',px,.8,pz,1.5,.9,1.2);
   else if(design.planting===3){cyl('stone',px,.7,pz,.8,1.4);ball(accent,px,1.7,pz,.5);}
   else lantern(px,pz);
  }
  const detail=addLocationDetails(site,{box,cyl,ball,post,bench,lantern});
  // An actual local interpretation board, not just another generic sign.
  const boardX=43,boardZ=side*32;post(boardX,boardZ,2.8);box('darkWood',boardX,2.6,boardZ,.28,1.7,6.5);
  const board=document.createElement('canvas');board.width=1024;board.height=256;const ctx=board.getContext('2d');ctx.fillStyle='#e1d7b8';ctx.fillRect(0,0,1024,256);ctx.strokeStyle='#496656';ctx.lineWidth=9;ctx.strokeRect(5,5,1014,246);ctx.fillStyle='#254337';ctx.font='bold 39px sans-serif';ctx.textAlign='left';ctx.fillText(site.name,40,64,940);ctx.font='28px sans-serif';const words=site.description.split(' ');let line='',yy=117;for(const word of words){const next=line?`${line} ${word}`:word;if(next.length>52){ctx.fillText(line,40,yy,940);line=word;yy+=38;}else line=next;}if(line)ctx.fillText(line,40,yy,940);ctx.fillStyle='#637d6d';ctx.font='24px sans-serif';ctx.fillText(`${site.biome.toUpperCase()}  •  ${Math.round(site.y)} M`,40,225,940);const boardTexture=new T.CanvasTexture(board);boardTexture.colorSpace=T.SRGBColorSpace;const boardMaterial=new T.MeshBasicMaterial({map:boardTexture,side:T.DoubleSide});boardMaterial.userData.siteOwned=true;mesh(signGeometry,boardMaterial,boardX+.24,2.6,boardZ,6.2,1.55,1,Math.PI/2);
  scene.add(group);return {site,group,objects,animations,detail,signature:design.signature};
 }
 const loaded=new Map();return {update(x,z){for(const site of locationsWithin(x,z,1500))if(!loaded.has(site.id))loaded.set(site.id,make(site));for(const [id,item] of loaded){const {site}=item;if(Math.abs(site.x-x)>1500||Math.abs(site.z-z)>1500){scene.remove(item.group);const owned=new Set();item.group.traverse(o=>{if(o.material?.userData?.siteOwned)owned.add(o.material);});for(const material of owned){material.map?.dispose();material.dispose();}loaded.delete(id);}}},tick(time){for(const item of loaded.values())for(const {hub,phase} of item.animations)hub.rotation.z=time*.45+phase;},counts(){return [...loaded.values()].map(i=>({id:i.site.id,objects:i.objects,detail:i.detail,signature:i.signature}));}};
}
