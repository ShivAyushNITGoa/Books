// Educational cutaways are editorial illustrations, not an interior camera or
// a numerical relativity simulation. The horizon model is absolute-time based
// so editing the camera does not restart the crossing.
export function horizonModel(t){
 const lerp=(a,b,x)=>a+(b-a)*Math.max(0,Math.min(1,x));
 if(t>=530)return {x:490,phase:'outside'};
 if(t>=242)return {x:lerp(475,800,(t-242.34)/5.96),phase:'recap'};
 if(t<154.04)return {x:lerp(360,475,(t-143.39)/10.65),phase:'approach'};
 if(t<164.73)return {x:lerp(475,650,(t-154.04)/10.69),phase:'approach'};
 return {x:lerp(650,800,(t-164.73)/7.23),phase:'inside'};
}
export function makeClarityScenes({ctx,palette:P,PI,TAU,mix,clamp,path,ellipse,round,label,glow,arrow,traveller,ship,hole,clock,panel,observer,infoBits}){
 const sat=x=>clamp(x,0,1);
 function cockpit(t,scene){
  // A layered interior frame, view window and foreground controls.
  ctx.fillStyle='#142b38';ctx.fillRect(0,0,1280,128);ctx.fillRect(0,455,1280,265);ctx.fillRect(0,0,140,720);ctx.fillRect(1140,0,140,720);
  hole(750,290,1.0,t);ctx.fillStyle='rgba(124,187,204,.04)';ctx.fillRect(155,130,970,320);
  path([[145,128],[1135,128],[1135,455],[145,455],[145,128]],'#8baeb4',5);
  path([[145,128],[105,85],[105,485],[145,455]],'#446b79',10);path([[1135,128],[1175,85],[1175,485],[1135,455]],'#446b79',10);
  // Back-facing astronaut in the foreground, partially occluded by controls.
  round(270,372,105,120,20,'#2d4a56','#85a3a6');ellipse(322,366,39,43,'#d5e1da','#7e9a9c',3);ellipse(322,358,23,15,'#9db7b5');path([[301,349],[315,343],[334,346]],'rgba(255,255,255,.5)',2);round(288,406,69,64,12,'#a6beb9','#587681');
  round(165,480,960,98,12,'#203e4d','#78979e');round(205,495,300,55,6,'#112938','#628a94');
  label('NAVIGATION',225,515,11,P.blue);path([[225,541],[270,529],[310,537],[358,514],[403,525],[470,515]],P.blue,2);
  for(let i=0;i<10;i++){let x=560+i*47;round(x,505,26,8,2,(Math.floor(t*2)+i)%5===0?P.gold:'#527887');round(x,524,26,17,3,'#315260','#819ca0');}
  label('VIEW FROM THE SHIP',990,476,11,P.muted,'right');
 }
 function horizonMap(t){
  panel(130,155,1020,385);const cx=720,cy=335,r=152;
  ellipse(cx,cy,r,r,'rgba(212,131,84,.08)');ctx.save();ctx.setLineDash([8,8]);ellipse(cx,cy,r,r,null,P.gold,3);ctx.restore();
  ellipse(cx,cy,7,7,P.cream);label('CENTRE',cx,367,13,P.cream,'center');
  label('INSIDE',720,265,13,P.gold,'center');label('OUTSIDE',383,275,13,P.blue,'center');
  ship(405,335,.72,t);arrow(492,335,555,335,P.blue,2);path([[829,227],[910,183]],P.gold,2);label('EVENT HORIZON',915,183,15,P.gold);
  label('DASHED CIRCLE: A BOUNDARY, NOT A SURFACE',640,500,13,P.cream,'center');label('NON-ROTATING CROSS-SECTION · NOT A CAMERA VIEW',640,523,11,P.muted,'center');
 }
 function horizon(t,scene){
  const m=horizonModel(t),x=m.x;
  panel(130,155,1020,385);
  // Tinted areas and dotted rule are diagram symbols, not visible surfaces.
  round(157,205,493,265,3,'rgba(58,120,145,.10)');round(650,205,470,265,3,'rgba(202,114,72,.08)');
  ctx.save();ctx.setLineDash([8,8]);path([[650,198],[650,475]],P.gold,2,.9);ctx.restore();
  label('OUTSIDE',355,235,15,P.blue,'center');label('INSIDE',928,235,15,P.gold,'center');
  label('EVENT HORIZON',650,185,16,P.cream,'center');
  arrow(300,303,205,303,P.blue,3);label('LIGHT CAN ESCAPE',350,281,13,P.blue,'center');
  arrow(825,303,940,303,P.gold,3);label('NO PATH BACK OUT',900,281,13,P.gold,'center');
  ship(x,375,.68,t,0);arrow(250,435,1000,435,'#779ba5',2);label('TOWARD THE CENTRE',1000,457,12,P.muted,'right');
  if(scene==='crossing'){clock(1025,365,36,t,1);label('YOUR CLOCK',1025,422,11,P.blue,'center');}
  label('DOTTED LINE = A BOUNDARY, NOT A WALL',640,508,13,P.cream,'center');
  label('RADIAL DIAGRAM · NOT A VIEW OR TO SCALE',640,528,11,P.muted,'center');
 }
 function causal(t,engine){
  panel(115,158,1050,374);round(145,198,470,262,4,'rgba(60,126,149,.10)');round(665,198,470,262,4,'rgba(202,114,72,.08)');
  label('OUTSIDE THE HORIZON',380,230,15,P.blue,'center');label('INSIDE THE HORIZON',900,230,15,P.gold,'center');
  label('TOWARD CENTRE →',638,484,12,P.muted,'center');
  ship(382,377,.52,t);ship(850,377,.52,t,engine?PI:0);
  arrow(330,285,230,285,P.blue,3);arrow(435,325,525,325,P.gold,3);
  arrow(805,285,905,285,P.blue,3);arrow(900,325,1010,325,P.gold,3);
  label('OUTWARD',240,270,12,P.blue,'center');label('INWARD',526,310,12,P.gold,'center');
  label('AIM OUTWARD',840,270,12,P.blue,'center');label('AIM INWARD',1010,310,12,P.gold,'center');
  label('AN OUTWARD SIGNAL CAN ESCAPE',380,419,13,P.cream,'center');
  label('EVEN OUTWARD LIGHT GOES DEEPER',900,419,13,P.cream,'center');
  const q=((t*.3)%1+1)%1;ellipse(330-q*100,285,5,5,P.blue);ellipse(805+q*100,285,5,5,P.blue);
  if(engine){for(let i=0;i<3;i++)path([[912,372+i*5],[950+10*Math.sin(t*5+i),372+i*5]],P.orange,2);label('THRUST CANNOT CREATE AN OUTWARD FUTURE PATH',900,445,11,P.muted,'center');}
  label('RADIAL CAUSAL SCHEMATIC · NOT CALCULATED TRAJECTORIES',640,515,11,P.muted,'center');
 }
 function observerView(t){
  panel(100,165,490,345);panel(690,165,490,345);
  hole(443,320,.72,t,{disk:false});ship(268,325,.65,t);arrow(350,407,445,407,P.gold,2);
  traveller(890,342,.85,t,0);observer(1030,300,.60,t);path([[950,310],[965,310]],P.blue,2);
  label('YOU · FALLING SHIP',345,220,15,P.gold,'center');label('FRIEND · FAR AWAY',930,220,15,P.blue,'center');
  label('SEND LIGHT SIGNALS',345,473,13,P.muted,'center');label('RECEIVES THE SIGNALS',930,473,13,P.muted,'center');
  arrow(577,345,703,345,P.blue,2);let q=((t*.18)%1+1)%1;ellipse(577+q*126,345,6,6,P.gold);
  label('TWO VIEWS OF THE SAME JOURNEY · SCHEMATIC',640,528,11,P.muted,'center');
 }
 function onboard(t){
  panel(155,160,970,365);round(187,195,390,294,8,'#172f3d','#658b96');
  traveller(375,367,1.05,t,0);round(210,410,330,47,6,'#284957','#648c95');
  for(let i=0;i<8;i++)round(225+i*35,423,22,7,2,(Math.floor(t*2)+i)%4===0?P.gold:P.blue);
  clock(824,324,112,t,1,P.blue);label('YOUR CLOCK TICKS NORMALLY',824,480,14,P.cream,'center');
  label('ON BOARD',382,228,14,P.blue,'center');label('LOCAL TIME · ILLUSTRATIVE',640,510,11,P.muted,'center');
 }
 function twoClocks(t){
  panel(125,165,1030,352);traveller(335,327,.74,t);clock(492,327,75,t,1,P.blue);observer(860,320,.7,t);
  arrow(606,325,748,325,P.gold,2);let q=((t*.15)%1+1)%1;ellipse(606+q*142,325,6,6,P.gold);
  label('YOUR CLOCK',422,450,15,P.blue,'center');label('TICKS LOCALLY',422,473,12,P.muted,'center');
  label('DISTANT FRIEND',900,450,15,P.gold,'center');label('RECEIVES SPACED-OUT SIGNALS',900,473,12,P.muted,'center');
  label('SIGNAL DELAYS AND CLOCKS ARE ILLUSTRATIVE',640,505,11,P.muted,'center');
 }
 function tidal(t,scene,u){
  panel(120,165,1040,360);label('BEFORE',320,225,15,P.blue,'center');label('IF TIDES BECOME STRONG',1005,225,13,P.gold,'center');
  traveller(310,330,1.02,t);arrow(465,328,625,328,P.muted,2);
  let amount=scene==='stretch'?mix(1.4,2.0,u):mix(1.0,1.4,u);traveller(850,330,1.06/Math.sqrt(amount),t,0,amount);
  arrow(1005,300,1005,250,P.gold,3);arrow(1005,355,1005,405,P.gold,3);arrow(740,330,785,330,P.blue,3);arrow(960,330,915,330,P.blue,3);
  label('STRETCHED LENGTHWISE',850,490,13,P.gold,'center');label('SQUEEZED SIDEWAYS',850,510,12,P.blue,'center');
  label('EXAGGERATED SCHEMATIC · NOT BIOMECHANICS',390,499,11,P.muted,'center');
 }
 function state(t,scene){
  if(scene==='information'&&t>=480&&t<484.38){panel(125,160,1030,368);ellipse(405,330,105,105,'#050a12',P.gold,2);arrow(550,330,670,330,P.blue,3);ellipse(820,330,85,85,'rgba(12,22,30,.4)','rgba(246,191,132,.3)',2);label('?',820,348,60,P.cream,'center');label('BLACK HOLE',405,480,13,P.gold,'center');label('IF IT DISAPPEARS?',820,480,15,P.cream,'center');label('THE ENDPOINT IS UNKNOWN · SYMBOLIC',640,513,11,P.muted,'center');return;}
  if(scene==='information'&&t>=499){panel(125,160,1030,368);ellipse(405,330,90,90,'#050a12',P.gold,2);for(let i=0;i<24;i++){let a=i*2.4,q=((t*.11+i*.071)%1+1)%1,r=105+q*110;ellipse(405+Math.cos(a)*r,330+Math.sin(a)*r*.8,3,3,i%2?P.blue:P.gold);}arrow(570,330,700,330,P.blue,2);label('?',825,357,80,P.cream,'center');label('RADIATION',405,480,13,P.gold,'center');label('INFORMATION?',825,480,15,P.blue,'center');label('THE PARADOX · SYMBOLIC',640,513,11,P.muted,'center');return;}
  panel(125,160,1030,368);
  // A toy object and its properties stand for a physical state; they are not
  // a claim that quantum information is simply a classical record.
  ctx.save();ctx.translate(330,330);ctx.rotate(Math.sin(t*.4)*.12);round(-57,-57,114,114,14,'#d79567','#ffd0a1');round(-29,-29,58,58,6,'#345b6b','#cee4da');ellipse(0,0,11,11,P.blue);ctx.restore();
  label('AN OBJECT',330,443,15,P.cream,'center');
  arrow(430,330,540,330,P.blue,2);round(580,218,450,215,8,'#162e3d','#6a94a0');
  label('PHYSICAL STATE',605,254,16,P.blue);label('WHAT DESCRIBES IT?',605,281,13,P.muted);
  for(let i=0;i<3;i++){let y=315+i*34;ellipse(616,y-4,4,4,i?P.blue:P.gold);label(['PROPERTIES','MOTION','QUANTUM STATE'][i],635,y,13,P.cream);}
  label(scene==='information'?'WHAT HAPPENS TO THAT INFORMATION?':'SYMBOLIC EXAMPLE · NOT A QUANTUM MODEL',805,467,12,P.muted,'center');
 }
 function radiation(t,u,evap){
  panel(120,160,1040,370);let radius=evap?mix(115,62,u):108;
  glow(466,330,220,'rgba(226,148,102,.13)');ellipse(466,330,radius,radius,'#050a12',P.gold,2);
  for(let i=0;i<36;i++){let a=i*2.399963,q=((t*.11+i*.071)%1+1)%1,r=radius+15+q*165;ellipse(466+Math.cos(a)*r,330+Math.sin(a)*r*.78,2.5,2.5,i%2?P.blue:P.gold);}
  label('BLACK HOLE',465,495,13,P.cream,'center');round(775,207,280,230,6,'#162e3d','#6a94a0');
  label('HAWKING RADIATION',915,248,15,P.gold,'center');label('ENERGY LEAVES',915,279,13,P.cream,'center');
  label('OVER IMMENSE TIME',915,329,13,P.muted,'center');round(810,355,210,13,6,'#2c4550');round(810,355,210*(evap?mix(.88,.28,u):.88),13,6,P.gold);
  label('ISOLATED HOLE · TIMESCALE EXAGGERATED',640,513,11,P.muted,'center');
 }
 return {draw(scene,t,u){switch(scene){
  case 'cockpit':case 'window':cockpit(t,scene);return true;
  case 'horizonMap':horizonMap(t);return true;
  case 'boundary':case 'crossing':horizon(t,scene);return true;
  case 'causal':case 'oneway':causal(t,false);return true;
  case 'engines':causal(t,true);return true;
  case 'observer':observerView(t);return true;
  case 'localclock':onboard(t);return true;
  case 'clocks':twoClocks(t);return true;
  case 'tides':case 'stretch':tidal(t,scene,u);return true;
  case 'state':case 'information':state(t,scene);return true;
  case 'hawking':case 'evaporation':radiation(t,u,scene==='evaporation');return true;
  default:return false;
 }}};
}
