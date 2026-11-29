// Revision02: authored orthographic 3D solids on layered 2.5D plates.
// All 48 original story modes remain, with depth-aware, physically assembled props.
import {MeshPlate,M,tint,letter,capsule,person,postBuilding,table,gauge,boltRing,unit} from './mesh-art.js';
import {box,polygon,seg,label as rawLabel,arrow,chain} from './drawing.js';
import {clamp,smooth,lerp} from './direction-math.js';
const PI=Math.PI,frac=x=>x-Math.floor(x);
// Readable screen-fixed annotation plates; never dark lettering over metal/floors.
function label(text,x,y,size,color,align='left'){
 if(y>=739&&y<=810){const w=x===270?510:150;box(x-w/2,y-23,w,33,M.paper,0,false,.96,true);rawLabel(text,x,y,size,M.ink,align);}else rawLabel(text,x,y,size,color,align);
}
export const dimensionalKinds=['dispatch','cutaway','receiver','alternatives','tube','evidence','cities','mechanism','compressor','street','blueprint','map','sorting','analogy','jam','repair','decades','replacement','closure','phone','comparison','pipe-build','final'];
export const DEPTH_TREATMENT={revision:2,kind:'layered-2.5d-orthographic-solids',worldAxes:'XYZ, Y up, explicit supporting surfaces',projection:'yaw/pitch orthographic XYZ projection into bounded Canvas paths',lighting:'directional face-normal diffuse + ambient, shaded metallic segments, authored contact shadows',visibility:'back-face culling, depth-sorted polygon faces; annotations in later pass',parallax:'back plates .18–.28 / subjects .65–.85 / foreground 1.10–1.25',notClaimed:['photorealistic rendering','PBR','ray tracing','full WebGL 3D renderer','surveyed historical geometry']};
function backdrop(dark=false){
 for(let i=0;i<25;i++)box(0,200+i*25,540,26,tint(dark?'#264451':'#eadab9',.78+i*.009),0,false,1,true);
 // Soft high window pool, created with broad translucent planes, not a flat label card.
 polygon([[0,230],[210,200],[428,825],[96,825]],dark?'#b1c9b1':'#fff2ce',.12,false,dark?.035:.10);
}
function plate(frame,{cx=270,cy=735,scale=1,yaw=-.38,pitch=.36,plane=.7}={}){return new MeshPlate({cx,cy,scale,yaw,pitch,plane});}
function floor(g,w=480,d=260,tile=true){
 g.background(()=>{g.box(0,-14,0,w,14,d,M.wood);g.box(0,-2,0,w,2,d,M.stone);
 if(tile)for(let i=0;i<4;i++)for(let j=0;j<2;j++)g.face([[-w/2+i*w/4,0,-d/2+j*d/2],[-w/2+(i+1)*w/4,0,-d/2+j*d/2],[-w/2+(i+1)*w/4,0,-d/2+(j+1)*d/2],[-w/2+i*w/4,0,-d/2+(j+1)*d/2]],(i+j)%2?M.stone:M.wall,{normal:[0,1,0]});});
}
function window3(g,x,y,z,w=87,h=121){
 g.box(x,y-4,z,w+12,h+10,7,M.wood);g.box(x,y,z+5,w,h,3,M.glass);g.box(x,y,z+8,w,5,3,M.paper);g.box(x,y+h/2,z+8,w,4,3,M.paper);g.box(x,y,z+9,4,h,3,M.paper);g.box(x,y-7,z+13,w+20,8,23,M.stone);
}
function room(g,{sorting=false,dark=false}={}){
 g.background(()=>{floor(g);g.box(0,0,-138,480,430,12,dark?M.darkSteel:M.plaster);g.box(-245,0,-18,10,430,255,dark?M.ink:M.wall);
 g.box(0,0,-128,480,27,12,M.wood);g.box(0,222,-129,480,7,10,M.wood);g.box(-236,0,-16,10,25,248,M.wood);
 // Plaster panels, skirting, side wall joints and recessed window mullions.
 for(let i=0;i<6;i++)g.box(-216+i*86,30,-130,3,180,3,M.wall);
 if(!sorting){window3(g,-116,251,-127,103,129);window3(g,69,251,-127,103,129);}
 });
 if(sorting){g.background(()=>g.box(0,182,-122,414,200,32,M.wood),-1000);for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  const x=-155+i*103,y=209+j*80;g.box(x,y,-101,94,48,5,M.ink);g.box(x,y,-86,94,4,29,M.woodTop);if((i+j)%2)g.box(x,y+6,-96,63,13,14,M.paper);
 }}
 // Rear ceiling beam / hanging period fixture, located in depth not on the HUD.
 g.box(0,417,-70,468,9,20,M.wood);g.cylinder([150,414,-85],[150,362,-85],2,M.darkSteel,6);g.cylinder([150,348,-85],[150,358,-85],25,M.brass,8);g.sphere(150,345,-85,9,M.paper);
}
function pipe(g,a,b,r=29,{open=false,dark=false}={}){
 g.cylinder(a,b,r,dark?M.darkSteel:M.steel,10,{inner:r-5,...(open?{start:PI*.15,end:PI*1.55}:{})});
}
function wheels(g,x,y,z,w=94){for(const dz of [-23,23])for(const dx of [-w*.32,w*.32]){g.cylinder([x+dx,y+12,z+dz-4],[x+dx,y+12,z+dz+4],14,M.ink,8);g.cylinder([x+dx,y+12,z+dz+4],[x+dx,y+12,z+dz+5],5,M.brass,6);}}
function van(g,x,y,z,motor=false){g.shadow(x,y,z,77,37,.17);wheels(g,x,y,z);g.box(x-8,y+20,z,83,40,47,motor?M.rust:M.wood);g.box(x+43,y+20,z,28,58,47,M.darkSteel);g.box(x+45,y+54,z+25,18,16,2,M.glass);g.box(x-8,y+25,z+25,56,27,2,M.wall);if(!motor){g.cylinder([x-49,y+30,z],[x-96,y+32,z],3,M.wood,6);g.box(x-117,y+26,z,44,27,19,M.wood);g.box(x-99,y+40,z,14,31,16,M.wood);for(const dx of [-130,-104])for(const zz of [-6,6])g.box(x+dx,y,z+zz,4,32,4,M.ink);}}
function rimPipe(g,x,y,z,length=115){pipe(g,[x,y,z],[x+length,y,z],26);boltRing(g,x+length*.12,y,z);}
function postalTerminal(g,x,y,z){
 g.box(x,y,z,74,80,67,M.teal);g.cylinder([x,y+79,z],[x,y+85,z],37,M.brass,12,{inner:29});g.box(x,y+80,z-30,71,6,9,M.darkSteel);pipe(g,[x,y+18,z-12],[x,y+164,z-12],22);pipe(g,[x,y+164,z-12],[x+90,y+164,z-12],22);
 g.box(x,y+22,z+35,32,22,3,M.brass);g.box(x,y+28,z+38,19,9,2,M.paper);
}
function deskProps(g){letter(g,-75,116,45,57);g.box(-121,115,15,38,15,33,M.wood);g.cylinder([-121,130,15],[-121,155,15],11,M.ink,8);g.box(42,115,-16,73,12,55,M.paper);}
function office(mode,u,frame,final=false){
 const g=plate(frame,{scale:1.02,cy:754});room(g,{sorting:['arrive','sort','onward'].includes(mode)});person(g,-162,1,-25,1.15,-10+u*17);table(g,0,100,47,394,121);postalTerminal(g,151,115,18);deskProps(g);
 if(mode==='drop'){capsule(g,-7,144,68,1.03,{open:true});letter(g,32+u*112,247-u*31,41,61);g.cylinder([-85,271,-25],[26,268,12],8,M.teal,6);g.sphere(31,268,14,9,M.wall);}
 else if(mode==='load'){capsule(g,-12,144,68,1.17,{open:u<.72});if(u<.72)letter(g,-22,221-63*smooth(u/.72),72,62);}
 else if(['arrive','sort','onward'].includes(mode)){
  // Real transfer station: cradle, bundle lifting, pigeonholes, separate outgoing pipe.
  rimPipe(g,-240,157,26,92);capsule(g,mode==='onward'?45+u*56:-6,144,73,.95,{open:mode!=='onward'||u<.4});
  if(mode==='arrive')letter(g,-8,161+u*84,80,52);
  if(mode==='sort')for(let j=0;j<3;j++)letter(g,-28+j*61,161+smooth(clamp(u*1.5-j*.16))*117,76-90*smooth(clamp(u*1.5-j*.16)),45);
  if(mode==='onward')letter(g,35,210-u*50,67,50);
 }else if(mode==='pop-out'||final){
  g.box(-9,116,74,148,10,70,M.darkSteel);for(let i=0;i<4;i++)g.cylinder([-67+i*39,123,48],[-67+i*39,123,101],4,M.brass,6);
  capsule(g,-8,167-21*smooth(u),73,1.02,{open:final&&u>.52});if(final&&u>.52)letter(g,-5,178+smooth((u-.52)/.48)*69,79,70);
 }else{capsule(g,0,144,70,.98);letter(g,-46,170,82,58);}
 g.render();
 // Foreground service counter edge has its own stronger parallax plane.
 const fg=plate(frame,{scale:1.02,cy:754,plane:1.12});fg.box(0,80,119,458,28,13,M.wood);fg.box(-210,0,119,15,80,20,M.wood);fg.render();
 label(final?'DELIVERED. IN PERSON.':'LOADING / SORTING / DISPATCH',270,787,15,M.ink,'center');
}
function tunnel(mode,u,frame){
 backdrop(true);const yaw=-.18;const bg=plate(frame,{cy:688,scale:1.15,yaw,plane:.24});
 bg.box(0,-18,-58,590,18,300,M.ink);bg.box(0,0,-173,590,333,16,M.darkSteel);
 for(let j=0;j<5;j++)for(let i=0;i<6;i++){const x=-267+i*105+(j%2)*45;bg.box(x,20+j*61,-163,96,3,2,M.steel);}
 for(let i=0;i<4;i++){const x=-268+i*177;bg.box(x,0,-145,11,322,15,M.steel);bg.box(x,283,-129,32,12,35,M.brass);bg.box(x,280,-124,20,5,22,M.paper);}
 bg.render();
 const g=plate(frame,{cy:696,scale:1.25,yaw,plane:.78});g.shadow(0,0,35,220,31,.18);
 if(mode==='jam'||mode==='imperfect'||mode==='stuck'||mode==='adventure'){
  pipe(g,[-235,126,15],[119,126,15],42,{open:true,dark:true});pipe(g,[119,126,15],[198,83,-70],42,{open:true,dark:true});g.box(129,104,-2,13,58,63,M.rust);capsule(g,67,126,15,.97);boltRing(g,-128,126,15,46);
  if(mode==='adventure'){g.box(-92,13,80,138,10,66,M.wood);g.cylinder([-110,35,89],[-50,35,50],6,M.steel,6);g.box(-48,30,49,29,12,25,M.steel);}
 }else{
  pipe(g,[-258,126,12],[260,126,12],48,{open:true,dark:true});for(const x of [-196,181])boltRing(g,x,126,12,52);
  const x=mode==='launch'?lerp(-131,125,smooth(u)):Math.sin(frame/59)*21;capsule(g,x,126,16,1.55,{cut:mode==='inbox'});
  for(const x of [-170,150]){g.box(x,0,11,37,43,63,M.darkSteel);g.cylinder([x,37,11],[x,75,11],7,M.steel,6);}
 }
 // Air streaks sit in the exposed channel; arrows are explanatory not glowing data.
 for(let i=0;i<4;i++){const x=-215+frac(frame/49+i*.27)*99;g.line([x,125-i*6,48],[x+30,125-i*6,48],M.glass,1,.6);}
 g.render();
 if(mode==='inbox'){label('LETTERS INSIDE THE CUTAWAY',270,352,17,M.paper,'center');}
 else if(mode==='important'){box(158,739,224,43,M.rust,0,true,1,true);label('VERY IMPORTANT.',270,768,21,M.paper,'center');}
 else if(mode==='stuck')label('STALLED / SERVICE REQUIRED',270,766,17,M.brass,'center');
 else label('OPEN-WALL VIEW / PRESSURE-DRIVEN CARRIER',270,774,12,M.glass,'center');
 // Near wall fragments produce actual foreground occlusion and a depth frame.
 const fg=plate(frame,{cy:696,scale:1.25,yaw,plane:1.22});fg.box(-257,0,132,15,291,29,M.ink);fg.box(258,0,132,14,291,29,M.ink);fg.render();
}
function machinery(mode,u,frame){
 const g=plate(frame,{cy:732,scale:1.1,yaw:-.36,pitch:.34});floor(g,444,224);g.box(0,0,-115,444,357,9,M.wall);for(let j=0;j<6;j++)g.box(0,40+j*49,-109,435,2,3,M.stone);
 g.box(0,0,0,385,19,166,M.darkSteel);g.box(-106,19,-6,26,64,112,M.ink);g.box(52,19,-6,116,55,107,M.ink);
 // Crank, flywheel, piston rod, cylinder casing and exposed moving piston.
 g.cylinder([-112,105,-17],[-112,105,1],76,M.darkSteel,14,{inner:61});
 for(let j=0;j<6;j++){const a=frame/12+j*PI/3;g.cylinder([-112,105,2],[-112+Math.cos(a)*64,105+Math.sin(a)*64,2],3,M.brass,6);}
 g.cylinder([-112,105,-18],[-112,105,14],11,M.brass,8);
 g.box(68,70,-7,132,90,94,M.steel);g.box(68,77,43,116,72,3,M.ink);g.box(68,82,46,106,62,2,M.wall);
 const piston=75+Math.cos(frame/12)*26;g.box(piston,83,49,10,58,4,M.rust);g.cylinder([-112+Math.cos(frame/12)*30,105+Math.sin(frame/12)*30,20],[piston,111,50],5,M.brass,8);
 for(const x of [12,129])for(const y of [78,149])g.box(x,y,46,6,6,5,M.brass);
 // A real vertical reservoir, pressure gauge and two separate valves.
 g.cylinder([148,19,-62],[148,259,-62],34,M.teal,12);g.cylinder([148,254,-62],[148,266,-62],36,M.brass,12);
 pipe(g,[92,163,-7],[92,239,-7],10);pipe(g,[92,239,-7],[148,239,-62],10);pipe(g,[148,268,-62],[148,311,-62],11);pipe(g,[148,311,-62],[-49,311,-62],11);
 gauge(g,25,267,-51,.4+u*.25,30);g.cylinder([25,238,-54],[25,228,-54],5,M.brass,6);
 for(const xx of [101,-37]){g.cylinder([xx,303,-62],[xx,332,-62],3,M.brass,6);g.cylinder([xx,332,-66],[xx,332,-58],14,M.rust,8,{inner:9});}
 g.render();label('PISTON → RESERVOIR → CONTROL VALVE',270,789,14,M.ink,'center');
}
function pressure(mode,u,frame){
 const g=plate(frame,{cy:660,scale:1.2,yaw:-.23,pitch:.22});g.box(0,0,0,402,16,178,M.darkSteel);
 for(const x of [-151,153])g.box(x,16,12,29,66,77,M.teal);
 pipe(g,[-204,121,13],[211,121,13],46,{open:true});boltRing(g,-183,121,13,50);boltRing(g,184,121,13,50);capsule(g,0,121,14,1.38,{cut:true});
 if(mode==='simple')for(let i=0;i<12;i++){const x=-156+frac(frame/88+i*.31)*66,y=106+(i%4)*9;g.sphere(x,y,21+(i%3)*8,2,M.brass);}
 else letter(g,-5,224,-17,98);
 g.render();label(mode==='simple'?'HIGHER PRESSURE → CARRIER MOTION':'A SEALED CARRIER, NOT A LOOSE LETTER',270,740,15,M.ink,'center');
}
function cityBlock(g,x,y,z,w=70,h=102){
 g.box(x,y,z,w,h,52,M.wall);g.box(x,y+h,z,w+6,9,60,M.darkSteel);
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)g.box(x-w*.32+i*w*.32,y+26+j*35,z+27,10,18,2,M.glass);
 g.box(x,y,z+28,16,27,2,M.wood);
}
function cutaway(mode,u,frame){
 const g=plate(frame,{cy:596,scale:1.03,yaw:-.42,pitch:.43});
 // Exploded strata form a genuine volume: pavements, road slab, soil, utility gallery.
 g.background(()=>{g.box(0,-91,0,455,85,192,M.soil);g.box(0,-6,0,455,17,192,M.darkSteel);g.box(0,11,-4,455,10,151,M.stone);});
 for(let j=0;j<4;j++)g.box(0,-85+j*23,99,451,2,3,j%2?M.wall:M.wood);
 for(let i=0;i<4;i++)cityBlock(g,-168+i*112,21,-49,83,92+(i%2)*45);
 g.box(0,22,64,452,3,37,M.ink);for(let i=0;i<7;i++)g.box(-191+i*64,26,66,28,1,4,M.brass);
 van(g,-85+Math.sin(frame/190)*8,25,65,false);
 // Open-front gallery below, with carrier and flanged pipe inside it.
 pipe(g,[-192,-59,108],[192,-59,108],18,{open:true});boltRing(g,-130,-59,108,22);boltRing(g,128,-59,108,22);
 const x=mode==='descend'?-169:lerp(-143,143,u);capsule(g,x,-59,109,.43);
 for(const x of [-169,175]){pipe(g,[x,-52,99],[x,54,99],16,{open:true});g.box(x,25,95,50,12,44,M.teal);}
 g.render();label('CITY ABOVE / MAIL GALLERY BELOW',270,785,16,M.ink,'center');
}
function network(mode,u,frame,closure=false){
 const g=plate(frame,{cy:577,scale:1.04,yaw:-.43,pitch:.88});g.background(()=>{g.box(0,-23,0,430,23,310,M.soil);g.box(0,0,0,430,4,310,M.stone);
 // River and street strips embedded in the raised city board.
 for(let i=0;i<5;i++){g.box(-170+i*85,4,0,10,1,303,M.paper);g.box(0,4,-125+i*62,423,1,7,M.paper);}
 for(let j=0;j<3;j++)g.box(-85+j*95,5,-80+j*70,104,1,25,M.steel);});
 const pts=[[-170,-100],[-52,-106],[69,-96],[168,-72],[-170,9],[-48,5],[74,17],[175,38],[-161,113],[-41,109],[75,116],[175,117]];
 const links=[[0,1],[1,2],[2,3],[0,4],[4,5],[5,6],[6,7],[4,8],[8,9],[9,10],[10,11],[1,5],[2,6],[5,9],[6,10]];
 const count=mode==='paris-scale'?Math.max(2,Math.ceil(links.length*u)):links.length;
 for(let j=0;j<count;j++){const [a,b]=links[j],p=pts[a],q=pts[b];g.cylinder([p[0],10,p[1]],[q[0],10,q[1]],4,closure&&u>j/links.length?M.darkSteel:M.teal,6);}
 for(let i=0;i<pts.length;i++){const [x,z]=pts[i],on=!closure||u<i/pts.length;g.box(x,11,z,25,17,22,on?M.teal:M.darkSteel);g.box(x,28,z,28,5,25,on?M.brass:M.steel);if(i%3===0)g.box(x+26,4,z-28,25,33+i,24,M.wall);}
 if(!closure){const j=Math.floor(frac(frame/130)*links.length),[a,b]=links[j],t=frac(frame/36);capsule(g,lerp(pts[a][0],pts[b][0],t),17,lerp(pts[a][1],pts[b][1],t),.23);}
 g.render();label(closure?'CITY NETWORKS CLOSED / DIFFERENT END DATES':'PARIS / RAISED SCHEMATIC NETWORK MODEL',270,777,13,M.ink,'center');
 if(mode==='hundreds'){box(101,259,338,43,M.ink,0,true,1,true);label('HUNDREDS OF KILOMETRES',270,288,19,M.paper,'center');}
}
function cityVignettes(mode,u,frame){
 const g=plate(frame,{cy:680,scale:1.04,yaw:-.35,pitch:.42});
 for(let i=0;i<3;i++){
  const x=-147+i*148,z=i===1?-57:9;g.box(x,-18,z,129,18,115,M.stone);cityBlock(g,x,0,z,72,106+i*25);
  if(i===0){g.box(x,105,z,34,93,35,M.wall);g.box(x,196,z,39,9,42,M.darkSteel);g.cylinder([x,171,z+19],[x,171,z+22],11,M.paper,10);g.box(x,203,z,22,35,24,M.darkSteel);}
  if(i===1){g.box(x,133,z,78,9,60,M.darkSteel);g.box(x,141,z,56,33,39,M.steel);g.box(x,173,z,30,8,38,M.brass);}
  if(i===2){g.box(x,155,z,43,43,42,M.darkSteel);g.box(x,196,z,24,27,26,M.wall);g.cylinder([x,223,z],[x,250,z],2,M.brass,6);}
  rimPipe(g,x-47,17,z+61,95);capsule(g,x-27+u*50,17,z+62,.25);
 }
 g.render();for(let i=0;i<3;i++)label(['LONDON','PARIS','NEW YORK'][i],103+i*167,786,15,(mode==='london'&&i===0||mode==='paris-ny'&&i>0)?M.rust:M.ink,'center');
}
function street(mode,u,frame){
 const g=plate(frame,{cy:660,scale:1.02,yaw:-.42,pitch:.42});floor(g,515,285,false);g.box(0,0,41,510,4,152,M.darkSteel);g.box(0,4,-75,510,11,86,M.stone);
 for(let i=0;i<4;i++)cityBlock(g,-188+i*126,15,-72,104,149+(i%2)*45+(mode==='growth'?u*36:0));
 van(g,-95+Math.sin(frame/150)*9,4,7,false);van(g,125+Math.sin(frame/160)*8,4,96,false);
 person(g,-201,0,111,.62,0);letter(g,-151,68,132,40);
 if(mode==='urgent'){g.box(34,0,115,133,18,54,M.wood);letter(g,38,19,117,100);gauge(g,159,137,-15,.2+frac(frame/90)*.6,32);}
 g.render();label(mode==='urgent'?'URGENT MAIL / SLOW STREETS':'STREET CONGESTION / ILLUSTRATIVE RECONSTRUCTION',270,787,mode==='urgent'?16:12,M.ink,'center');
}
function repair(u,frame){
 const g=plate(frame,{cy:690,scale:1.12,yaw:-.36,pitch:.36});floor(g,430,235);g.box(0,0,-118,430,345,9,M.wall);pipe(g,[-200,110,3],[204,110,3],33,{open:true});boltRing(g,61,110,3,40);g.box(66,135,-34,100,8,72,M.darkSteel);g.box(121,163,-51,77,8,70,M.steel);person(g,-126,0,12,.91,-3+u*18);
 g.box(116,0,71,101,30,54,M.wood);g.box(116,29,71,109,4,59,M.woodTop);g.cylinder([65,143,41],[98,173,44],5,M.steel,6);g.box(99,171,44,20,9,21,M.brass);for(let i=0;i<3;i++)g.box(94+i*17,33,76,7,9,6,M.brass);
 g.render();label('SERVICE HATCH / FLANGE / HAND TOOL',270,790,14,M.ink,'center');
}
function blueprint(u,frame){
 const g=plate(frame,{cy:590,scale:1.13,yaw:-.33,pitch:.66});floor(g,462,235);table(g,0,68,0,416,220);g.box(0,83,0,363,2,181,M.ink);
 for(let i=0;i<8;i++)g.line([-170+i*48,86,-83],[-170+i*48,86,82],M.steel,.7,.4);for(let i=0;i<5;i++)g.line([-170,86,-80+i*40],[170,86,-80+i*40],M.steel,.7,.4);
 const pts=[[-129,88,-51],[-33,88,-51],[-33,88,53],[129,88,53]],n=1+Math.min(3,Math.floor(u*4));for(let i=1;i<n;i++)g.cylinder(pts[i-1],pts[i],3,M.brass,6);
 g.box(-129,87,-51,35,35,31,M.paper);g.box(129,87,53,35,35,31,M.paper);g.box(-160,88,71,99,4,9,M.woodTop);g.cylinder([141,85,-63],[169,109,23],3,M.brass,6);g.render();label('THE ENGINEER’S PLAN / NOT AN ARCHIVE MAP',270,785,13,M.paper,'center');
}
function phone(u,frame,compare=false){
 const g=plate(frame,{cy:696,scale:1.27,yaw:-.43,pitch:.3});floor(g,390,220,false);g.box(0,0,0,312,20,152,M.wood);g.box(-42,20,0,145,264,15,M.ink);g.box(-42,34,9,129,233,3,M.glass);g.box(-42,167,12,95,51,2,M.teal);g.box(-42,25,11,21,3,1,M.brass);
 for(let i=0;i<2;i++)g.box(-49,184+i*13,15,57-i*20,3,1,M.paper);
 if(compare){letter(g,123,38,19,99);capsule(g,60,77,85,.73,{cut:true});}
 else{g.sphere(127,214,-37,67,M.steel);g.box(86,20,82,115,19,36,M.wall);g.cylinder([69,48,94],[18+u*4,108,44],9,M.wall,8);g.sphere(19+u*4,108,44,10,M.wall);}
 g.render();label(compare?'THEN: PHYSICAL TRANSPORT':'TODAY: DIGITAL MESSAGE / UNBRANDED DEVICE',270,784,14,M.ink,'center');
}
function replacements(mode,u,frame){
 const g=plate(frame,{cy:679,scale:1.15,yaw:-.36,pitch:.38});floor(g,430,230);pipe(g,[-193,24,71],[195,24,71],18,{open:true});capsule(g,0,24,72,.45);
 if(mode==='motor'){g.box(0,0,-11,400,5,97,M.darkSteel);van(g,-103+u*175,7,-13,true);cityBlock(g,-104,0,-105,92,123);}
 else if(mode==='services'){table(g,0,89,-12,315,100);for(let i=0;i<4;i++)letter(g,-105+i*68,104,-7,56);g.box(125,104,-35,10,72,75,M.wood);}
 else{g.box(-88,15,-1,124,22,86,M.ink);g.cylinder([-122,68,-14],[-47,68,-14],12,M.ink,10);g.cylinder([-88,38,19],[-88,41,19],23,M.brass,12);g.box(105,17,-16,121,62,89,M.steel);letter(g,105,79,-32,90);}
 g.render();label('MOTOR TRANSPORT / POSTAL CHANGE / COMMUNICATION',270,785,12,M.ink,'center');
}
function pipeBuild(u,frame){
 const g=plate(frame,{cy:623,scale:1.15,yaw:-.4,pitch:.42});floor(g,437,240);for(let j=0;j<3;j++){const x=-135+j*132+(1-u)*(j-1)*17;pipe(g,[x-52,103,0],[x+52,103,0],30,{open:true});boltRing(g,x+47,103,0,35);g.box(x,0,0,32,59,61,M.darkSteel);}
 capsule(g,-4,103,0,.69);for(let i=0;i<3;i++)g.box(-155+i*32,1,87,9,13,9,M.brass);g.render();label('SECTIONAL PIPE / GASKETS / BOLTED JOINTS',270,786,14,M.ink,'center');
}
function alternatives(mode,u,frame){
 const g=plate(frame,{cy:739,scale:1.04,yaw:-.38,pitch:.39});floor(g,455,241);person(g,-145,0,-37,.95);letter(g,-81,98,-6,45);
 // A physically assembled cycle: rims in the vertical plane, triangular frame and bars.
 for(const x of [5,125])g.cylinder([x,39,-41],[x,39,-36],31,M.darkSteel,12,{inner:27});
 for(const [a,b] of [[[5,39,-35],[44,95,-35]],[[44,95,-35],[69,39,-35]],[[69,39,-35],[5,39,-35]],[[44,95,-35],[103,95,-35]],[[103,95,-35],[125,39,-35]]])g.cylinder(a,b,3,M.teal,6);
 g.box(44,96,-34,26,4,14,M.wood);van(g,66,0,92,false);rimPipe(g,-206,18,137,412);capsule(g,19,18,138,.42);g.render();
 const slash=mode==='no-boy'?[90,416,169,624]:[287,467,453,624];seg(slash.slice(0,2),slash.slice(2),M.rust,4,0,.9,true);label('THE TUBE LEG ONLY / LAST-MILE WORK REMAINED',270,785,12,M.ink,'center');
}
function evidence(u,frame,analogy=false){
 const g=plate(frame,{cy:700,scale:1.17,yaw:-.34,pitch:.4});floor(g,429,224);table(g,0,90,0,350,168);g.box(0,108,-44,246,156,12,M.wood);g.box(0,116,-35,229,137,3,M.ink);
 if(analogy){g.box(-52,149,-28,58,77,5,M.steel);g.box(-52,160,-23,46,55,2,M.glass);g.cylinder([42,178,-23],[42,178,-18],25,M.brass,12,{inner:21});}
 else{g.box(0,118,-26,192,126,3,M.paper);letter(g,-18,139,-19,104);g.box(79,132,-13,14,84,4,M.rust);}
 capsule(g,0,141,65,1.15,{cut:analogy});g.render();label(analogy?'PHYSICAL LETTERS. NOT DIGITAL PACKETS.':'PHYSICAL ENGINEERING, NOT SCIENCE FICTION',270,786,13,M.ink,'center');
 if(analogy){seg([187,465],[245,551],M.rust,4,0,.9,true);seg([310,469],[361,545],M.rust,4,0,.9,true);}
}
function decades(u,frame){
 const g=plate(frame,{cy:687,scale:1.17,yaw:-.36,pitch:.37});floor(g,428,235);for(let i=0;i<3;i++)postBuilding(g,-139+i*139,0,-63,82,88+i*12,61);
 rimPipe(g,-210,25,95,420);capsule(g,-128+u*242,25,96,.44);g.box(-8,137,-94,209,112,14,M.wood);g.box(-8,146,-84,194,94,2,M.paper);for(let j=0;j<4;j++)g.box(-8,162+j*16,-81,162,1,1,M.wall);g.render();label('DECADES OF DAILY POSTAL SERVICE',270,787,16,M.ink,'center');
}
export function renderDimensional(s,frame){
 const u=clamp((frame-s.startFrame)/Math.max(1,s.endFrame-s.startFrame-1));backdrop(['tube','jam','blueprint'].includes(s.kind));
 switch(s.kind){
  case 'dispatch':office(s.mode,u,frame);break;case 'sorting':office(s.mode,u,frame);break;case 'receiver':office('pop-out',u,frame);break;case 'final':office('determined',u,frame,true);break;
  case 'tube':tunnel(s.mode,u,frame);break;case 'jam':tunnel(s.mode,u,frame);break;case 'compressor':machinery(s.mode,u,frame);break;case 'mechanism':pressure(s.mode,u,frame);break;
  case 'cutaway':cutaway(s.mode,u,frame);break;case 'map':network(s.mode,u,frame);break;case 'closure':network(s.mode,u,frame,true);break;case 'cities':cityVignettes(s.mode,u,frame);break;
  case 'street':street(s.mode,u,frame);break;case 'repair':repair(u,frame);break;case 'blueprint':blueprint(u,frame);break;case 'phone':phone(u,frame);break;case 'comparison':phone(u,frame,true);break;
  case 'replacement':replacements(s.mode,u,frame);break;case 'pipe-build':pipeBuild(u,frame);break;case 'alternatives':alternatives(s.mode,u,frame);break;case 'evidence':evidence(u,frame);break;case 'analogy':evidence(u,frame,true);break;case 'decades':decades(u,frame);break;
  default:throw Error('Missing dimensional plate '+s.kind);
 }
}
