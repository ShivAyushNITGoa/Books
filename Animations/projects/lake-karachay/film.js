// Original authored Lake Karachay artwork. Planar 2D, deterministic absolute-frame animation.
// Radiation markers, subsurface strata and regional transport are explanatory, not measurements.
import {shots} from './shot-plan.js';
import {clamp,smooth,lerp,cameraForShot} from './direction-math.js';
import {C,begin,finish,polygon,seg,chain,box,disk,label,arrow,arc,sky} from './drawing.js';
const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
function ellipse(x,y,rx,ry,col=C.mist,lw=1,p=1,o=.5){chain(Array.from({length:41},(_,i)=>{const a=i/40*Math.PI*2;return [x+Math.cos(a)*rx,y+Math.sin(a)*ry];}),col,lw,p,o,true);}
function heading(a,b='',col=C.white){label(a,42,147,29,col);if(b)label(b,42,184,22,C.mist);}
function footer(a,b=''){label(a,270,808,21,C.mist,'center');if(b)label(b,270,841,18,C.mist,'center');}
function texture(y,col=C.mist,p=.65,n=19){for(let i=0;i<n;i++){const x=-100+hash(i+3)*750,yy=y+hash(i+37)*140;seg([x,yy],[x+7+hash(i+19)*24,yy-2],col,1,p,.22);}}
// Material details are authored strokes, never archival evidence or physical simulation.
function pebble(x,y,r=9,p=1){
 polygon([[x-r,y],[x-r*.5,y-r*.6],[x+r*.38,y-r*.76],[x+r,y-r*.12],[x+r*.55,y+r*.3],[x-r*.4,y+r*.35]],'#53635b',p);
 seg([x-r*.5,y-r*.4],[x+r*.3,y-r*.5],C.mist,.8,p,.35);
}
function grass(x,y,h=20,p=1){
 chain([[x-10,y-h*.7],[x-3,y-h*.5],[x,y]],C.teal,1,p,.65);
 chain([[x,y],[x+3,y-h],[x+9,y-h*1.15]],C.teal,1,p,.65);
}
function flange(x,y,r=12,p=.65){
 ellipse(x,y,r,r,C.concrete,2,p,.75);ellipse(x,y,r*.58,r*.58,C.ink,1,p,.8);
 for(let j=0;j<4;j++){const a=j*Math.PI/2+.7;disk(x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8,1.2,C.mist,p,.75);}
}
function ladder(x,y,h,p=.3){
 seg([x,y],[x,y-h],C.teal,1.5,p,.8);seg([x+10,y],[x+10,y-h],C.teal,1.5,p,.8);
 for(let j=1;j<8;j++)seg([x,y-h*j/8],[x+10,y-h*j/8],C.mist,1,p,.45);
}
function sedimentDetail(){
 for(let j=0;j<5;j++)chain([[133,583+j*16],[184,579+j*16],[255,588+j*16],[330,580+j*16],[440,588+j*16]],j%2?'#756349':'#302f2b',1,.65,.58);
 for(let j=0;j<3;j++)polygon([[154+j*92,613+j%2*13],[177+j*92,608+j%2*13],[214+j*92,614+j%2*13],[191+j*92,619+j%2*13]],'#7a684e',.65,false,.35);
 for(let i=0;i<22;i++){const x=128+hash(i+72)*309,y=583+hash(i+99)*76;seg([x,y],[x+2+hash(i)*3,y-1],i%2?C.ink:C.concrete,.8,.65,.35);}
 for(let i=0;i<9;i++){const x=110+hash(i+201)*355,y=699+hash(i+182)*68;chain([[x,y],[x+9,y-4],[x+19,y+3]],C.mist,.8,.65,.21);}
}
function surveyPoint(x,y,p=.65){
 ellipse(x,y,6,3,C.mist,1,p,.7);seg([x,y-12],[x,y+5],C.concrete,1,p,.8);seg([x-3,y-8],[x+3,y-8],C.amber,1,p,.7);
}
function pine(x,y,h,p=.25,col=C.deep){
 seg([x,y],[x,y-h],col,Math.max(1,h*.025),p);
 for(let j=0;j<3;j++){const f=j*.22;polygon([[x,y-h*(1-f)],[x-h*(.19+f*.15),y-h*(.22+f)],[x+h*(.16+f*.15),y-h*(.22+f)]],col,p);}
}
function reed(x,y,h,p=1,u=0){
 const lean=7*Math.sin(x*.2+u*1.5);chain([[x,y],[x+2,y-h*.45],[x+lean,y-h]],C.ink,2,p,.9);
 seg([x+lean,y-h],[x+lean+2,y-h-14],C.soil,5,p);
 chain([[x+1,y-h*.25],[x-17,y-h*.47],[x-23,y-h*.49]],C.deep,1,p);
 if(h>185){
  polygon([[x+1,y-h*.4],[x+20+lean*.5,y-h*.61],[x+12,y-h*.43]],C.teal,p,false,.55);
  seg([x+lean-2,y-h-12],[x+lean+1,y-h-2],C.mist,.7,p,.3);
 }
}
function shorePost(x=414,y=738,p=.65){
 seg([x,y],[x,y-145],C.ink,7,p);polygon([[x-32,y-142],[x+30,y-142],[x+30,y-90],[x-32,y-90]],C.concrete,p,true);
 polygon([[x,y-132],[x-20,y-101],[x+20,y-101]],C.amber,p);trefoil(x,y-113,10,p,C.ink);
 seg([x-28,y-137],[x+27,y-137],C.mist,1,p,.55);
 for(const dx of [-26,24])disk(x+dx,y-135,1.3,C.ink,p,.85);
 polygon([[x-30,y-94],[x-13,y-94],[x-25,y-105]],'#795d46',p,false,.7);
 seg([x-1,y-77],[x-1,y-18],C.teal,1,p,.6);ellipse(x,y+3,15,3,C.ink,1,p,.4);
}
function trefoil(x,y,r,p=.65,col=C.amber){
 disk(x,y,r*.13,col,p,1,true);
 for(let j=0;j<3;j++){const a=-Math.PI/2+j*Math.PI*2/3;polygon([[x+Math.cos(a-.56)*r*.28,y+Math.sin(a-.56)*r*.28],...Array.from({length:9},(_,i)=>{const t=a-.56+i/8*1.12;return [x+Math.cos(t)*r,y+Math.sin(t)*r];}),[x+Math.cos(a+.56)*r*.28,y+Math.sin(a+.56)*r*.28]],col,p,true);}
}
function haze(y,p=.3,o=.12){polygon([[-130,y],[90,y-11],[290,y+4],[700,y-8],[700,y+20],[280,y+29],[90,y+13],[-130,y+21]],C.mist,p,false,o);}
function lake(u,{dry=0,dark=false,post=true}={}){
 sky();polygon([[-180,476],[80,439],[270,467],[470,434],[760,469],[760,680],[-180,680]],C.deep,.18);
 for(let i=-2;i<17;i++)pine(i*45,532+(i%3)*5,28+hash(i+2)*36,.25);
 haze(504,.25,.15);haze(557,.3,.08);
 chain([[-100,549],[42,533],[169,552],[295,535],[490,552],[700,532]],C.mist,1,.3,.12);
 polygon([[-180,567],[40,548],[150,568],[295,546],[530,568],[740,544],[740,845],[-180,845]],C.soil,.65,true);
 polygon([[-150,586],[40,566],[180,586],[300,563],[530,589],[690,565],[690,732-dry*95],[500,713-dry*83],[360,741-dry*90],[170,716-dry*80],[-150,743-dry*85]],dark?'#1c343d':C.water,.65,true);
 for(let i=0;i<12;i++){
  const yy=600+i*9-dry*i*2,x=-120+hash(i+5)*350+Math.sin(u*2+i)*4;
  seg([x,yy],[x+58+hash(i)*120,yy],i%3?C.teal:C.mist,1,.65,.22);
 }
 // Broken bank reflection and shallow ripples remain ordinary water, not radioactive glow.
 for(let i=0;i<8;i++){
  const x=74+i*54,yy=615+i%3*27;
  seg([x+Math.sin(u*1.6+i)*4,yy],[x+20+hash(i+19)*22,yy],C.mist,.7,.65,.16);
 }
 polygon([[-180,759],[40,727],[194,764],[340,741],[540,766],[760,730],[760,1200],[-180,1200]],C.deep,1,true);
 polygon([[-130,774],[33,746],[110,762],[195,778],[328,757],[510,780],[730,754],[730,796],[510,798],[335,781],[190,793],[30,765],[-130,791]],'#284047',1,false,.7);
 texture(770,C.mist,1,24);haze(677,.65,.07);
 for(let i=0;i<6;i++){grass(195+i*46,831+(i%2)*25,17+hash(i)*14,1);pebble(220+i*44,875+(i%3)*13,5+hash(i+2)*7,1);}
 for(let i=0;i<10;i++)reed(-28+i*19,916+hash(i)*110,130+hash(i+20)*110,1,u);
 for(let i=0;i<7;i++)reed(445+i*24,1035+hash(i+30)*50,190+hash(i+40)*160,1,u);
 if(post)shorePost();
 for(let i=0;i<8;i++){const x=180+hash(i+30)*290,y=792+hash(i+40)*100;polygon([[x-10,y],[x-5,y-6],[x+7,y-4],[x+11,y+2],[x,y+4]],C.ink,1);}
}
function boot(x,y,s=1,p=1){
 polygon([[x-12*s,y-45*s],[x+13*s,y-45*s],[x+17*s,y-14*s],[x+38*s,y-4*s],[x+40*s,y+7*s],[x-17*s,y+8*s]],C.ink,p,true);
 seg([x-13*s,y+9*s],[x+39*s,y+9*s],C.mist,1,p,.5);
 for(let j=0;j<3;j++)seg([x+4*s,y-(12+j*7)*s],[x+14*s,y-(12+j*7)*s],C.teal,1,p,.6);
 chain([[x-9*s,y-37*s],[x-6*s,y-8*s],[x+8*s,y-3*s],[x+31*s,y+1*s]],C.teal,1,p,.65);
 for(let j=0;j<4;j++)seg([x+(-7+j*12)*s,y+8*s],[x+(-4+j*12)*s,y+11*s],C.ink,2,p);
 ellipse(x+8*s,y+14*s,35*s,5*s,C.ink,1,p,.45);
}
function clock(x,y,r,u){
 box(x-34,y-r-29,68,17,C.teal,.65,true);box(x-15,y-r-36,30,10,C.concrete,.65);
 disk(x,y,r+8,C.deep,.65,1,true);ellipse(x,y,r,r,C.concrete,2,.65,.8);ellipse(x,y,r-13,r-13,C.teal,1,.65,.7);
 for(let j=0;j<60;j++){const a=-Math.PI/2+j*Math.PI/30;seg([x+Math.cos(a)*(r-6),y+Math.sin(a)*(r-6)],[x+Math.cos(a)*(r-(j%5?10:18)),y+Math.sin(a)*(r-(j%5?10:18))],C.mist,j%5?1:2,.65,.7);}
 for(const [text,xx,yy] of [['0',x,y-r+43],['15',x+r-37,y+8],['30',x,y+r-29],['45',x-r+37,y+8]])label(text,xx,yy,18,C.mist,'center');
 const end=-Math.PI/2+Math.PI*1.65*smooth(u);arc(x,y,r*.69,-Math.PI/2,end,C.red,5,.65,.9);
 seg([x,y],[x+Math.cos(end)*(r-27),y+Math.sin(end)*(r-27)],C.white,3,.65);disk(x,y,5,C.amber,.65);
}
function grid(){sky();for(let x=-120;x<750;x+=57)seg([x,285],[x,742],C.teal,1,.22,.28);for(let y=285;y<750;y+=57)seg([-120,y],[750,y],C.teal,1,.22,.28);}
function lakeOutline(cx=270,cy=510,scale=1,fill=C.water,p=.65,o=1){
 const pts=Array.from({length:41},(_,i)=>{const a=i/40*Math.PI*2,r=1+.1*Math.sin(a*3)+.05*Math.cos(a*7);return [cx+Math.cos(a)*153*r*scale,cy+Math.sin(a)*100*r*scale];});
 polygon(pts,fill,p,true,o);chain(pts,C.mist,1.5,p,.7*o,true);return pts;
}
function house(x,y,p=.3,s=1){polygon([[x-15*s,y],[x-15*s,y-20*s],[x,y-32*s],[x+17*s,y-20*s],[x+17*s,y]],C.deep,p);chain([[x-18*s,y-19*s],[x,y-34*s],[x+20*s,y-19*s]],C.mist,1,p,.4);box(x+2*s,y-14*s,6*s,14*s,C.ink,p);
 seg([x-13*s,y-20*s],[x+13*s,y-20*s],C.teal,.8,p,.6);box(x-10*s,y-13*s,5*s,6*s,C.mist,p,false,.3);
 seg([x+8*s,y-26*s],[x+8*s,y-34*s],C.deep,3,p);
}
// Stable target locations persist after transport, beyond the lake and after covering.
// These positions are illustrative marks, not measured geographical deposition data.
export function regionalTracerState(progress=1){
 return Array.from({length:38},(_,i)=>{
  const f=hash(i+12),tx=lerp(205,483,f),ty=503+(hash(i+30)-.5)*(40+f*185),arrive=smooth((progress-.06-f*.38)/.44);
  return {id:i,x:lerp(203,tx,arrive),y:lerp(503,ty,arrive)-Math.sin(arrive*Math.PI)*(17+f*23),arrive,r:1.8+hash(i)*1.2};
 });
}
function terrainMap(u,{spread=false,covered=false,transport=false,trailProgress=u}={}){
 grid();
 for(let j=0;j<6;j++)chain(Array.from({length:28},(_,i)=>[-120+i*31,340+j*61+14*Math.sin(i*.48+j)+9*Math.cos(i*.9)]),j%2?C.mist:C.teal,1,.25,.35);
 chain([[70,270],[130,358],[95,452],[162,525],[180,623],[250,728]],C.teal,7,.3,.75);
 // Field parcels and a minor road are deliberately schematic, not a surveyed local map.
 for(const [x,y,w,h] of [[280,342,82,46],[379,353,70,62],[303,610,97,52],[414,574,72,50]]){
  chain([[x,y],[x+w,y+5],[x+w-8,y+h],[x-6,y+h-8]],C.teal,1,.3,.4,true);
  seg([x+8,y+12],[x+w-13,y+17],C.mist,.8,.3,.19);
 }
 chain([[85,385],[225,407],[321,450],[453,466]],C.mist,1,.3,.32);
 surveyPoint(296,420,.3);surveyPoint(371,609,.3);surveyPoint(446,541,.3);
 for(let i=0;i<8;i++){const x=130+hash(i+12)*330,y=340+hash(i+22)*350;house(x,y,.3,.7);}
 const pts=lakeOutline(200,510,.53,C.water,.65,covered?.25:1);
 if(covered){polygon([[120,476],[241,465],[278,519],[201,560],[129,541]],C.concrete,.65,true);for(let j=0;j<4;j++)seg([130+j*30,478],[145+j*30,542],C.deep,1,.65,.5);
  chain([[115,470],[241,459],[286,519],[204,568],[122,548]],C.teal,2,.65,.8,true);surveyPoint(256,557);surveyPoint(126,469);
 }
 if(spread){
  for(const {id,x,y,arrive,r} of regionalTracerState(transport?u:1)){
   disk(x,y,r,C.amber,.65,.7,true);
   if(transport&&arrive>.02&&arrive<.98&&id%5===0)seg([x-11,y+2],[x-3,y],C.amber,1,.65,.25);
  }
  for(let j=0;j<4;j++)chain([[235,477+j*21],[300,460+j*26],[372,456+j*32],[450,450+j*40]],C.amber,1,.65,.16*(1-trailProgress));
 }
 // A graphic scale break, not geographic boundaries or a surveyed fallout plume.
 for(let i=0;i<10;i++)seg([84+i*10,648],[89+i*10,648],C.mist,1,.65,.7);
 label('N',451,300,20,C.mist);seg([456,328],[456,304],C.amber,1,0,1,true);
}
function building(x,y,w,h,p=.35){
 box(x,y-h,w,h,C.deep,p,true);polygon([[x,y-h],[x+12,y-h-12],[x+w+12,y-h-12],[x+w,y-h]],C.teal,p);
 box(x+w,y-h,12,h,C.ink,p);
 for(let row=0;row<3;row++)for(let j=0;j<Math.floor(w/23);j++)box(x+9+j*23,y-h+20+row*25,8,12,C.mist,p,false,.25);
 seg([x+4,y-h+7],[x+w-4,y-h+7],C.mist,1,p,.3);
 box(x+14,y-h-20,28,8,C.ink,p);seg([x+9,y-5],[x+w-5,y-5],C.ink,3,p,.8);
 for(let j=0;j<3;j++)seg([x+w-32,y-31-j*6],[x+w-13,y-31-j*6],C.teal,1,p,.7);
 chain([[x+12,y-48],[x+25,y-53],[x+45,y-49],[x+62,y-55]],C.ink,.8,p,.38);
 ladder(x+w-8,y-13,h-24,p);
}
function plant(u){
 sky();haze(450,.18,.12);polygon([[-180,675],[720,675],[720,1250],[-180,1250]],C.soil,.65,true);
 building(-60,672,160,125,.3);building(140,675,190,165,.3);building(385,675,120,98,.3);
 for(const x of [125,363,535]){box(x,343+(x%3)*20,18,318-(x%3)*20,C.deep,.3);box(x-3,360,24,12,C.teal,.3);for(let j=0;j<3;j++)haze(309-j*26,.18,.03);}
 for(const x of [126,365]){seg([x-2,390],[x+21,390],C.mist,1,.3,.45);seg([x-2,396],[x+21,396],C.teal,1,.3,.7);}
 // Small catwalk rail and pipe anchors establish material contact without a facility blueprint.
 chain([[151,494],[151,482],[325,482],[325,494]],C.mist,1,.3,.55);
 for(let j=0;j<3;j++)seg([176+j*62,483],[176+j*62,496],C.teal,1,.3,.7);
 for(let j=0;j<3;j++){
  const y=710+j*27;seg([-160,y],[610,y],C.ink,17,.65);seg([-160,y-3],[610,y-3],C.teal,3,.65);
  for(let i=0;i<6;i++)box(i*112-40,y-12,5,24,C.mist,.65,false,.5);
  for(let i=0;i<3;i++){const x=78+i*166;seg([x,y+10],[x,y+28],C.ink,4,.65);seg([x-6,y+28],[x+6,y+28],C.teal,2,.65,.7);}
  if(j===1){flange(162,y,12,.65);flange(427,y,12,.65);}
 }
 // Foreground security fence, separated from plant and midground pipe rack.
 for(let i=-1;i<9;i++){const x=i*84;seg([x,1080],[x,786],C.ink,5,1);seg([x,786],[x-13,768],C.ink,3,1);}
 for(let j=0;j<3;j++)seg([-120,813+j*55],[680,813+j*55],C.ink,2,1,.8);
 texture(874,C.mist,1,20);
 for(let j=0;j<4;j++)seg([15+j*120,816],[72+j*120,918],C.ink,1,1,.3);
}
function vessel(x=270,y=555,u=.5){
 box(x-110,y-190,220,310,C.deep,.65,true);ellipse(x,y-190,110,22,C.concrete,2,.65,.8);ellipse(x,y+120,110,22,C.teal,2,.65,.8);
 const level=lerp(y+72,y-115,smooth(u));box(x-97,level,194,y+110-level,C.water,.65,true);ellipse(x,level,97,13,C.mist,1,.65,.6);
 for(let i=0;i<6;i++)seg([x-101+i*41,y-183],[x-101+i*41,y+110],C.teal,2,.65,.65);
 box(x-121,y-40,18,53,C.concrete,.65);box(x+104,y-40,19,53,C.concrete,.65);
 trefoil(x,y-52,35,.65,C.amber);
 ellipse(x,y-188,84,12,C.mist,1,.65,.3);seg([x-86,y+116],[x-86,y+147],C.ink,8,.65);seg([x+85,y+116],[x+85,y+147],C.ink,8,.65);
 for(const yy of [y-151,y+81]){seg([x-103,yy],[x+103,yy],C.concrete,1,.65,.45);}
 ladder(x-135,y+105,229,.65);
 disk(x+75,y-116,15,C.concrete,.65);disk(x+75,y-116,12,C.ink,.65);seg([x+75,y-116],[x+83,y-120],C.amber,1,.65);
 chain([[x+76,y-131],[x+76,y-163],[x+107,y-163]],C.teal,3,.65,.8);
 flange(x+158,y+150,12,.65);
 chain([[x+111,y+70],[x+158,y+70],[x+158,y+180],[x+230,y+180]],C.ink,18,.65);chain([[x+111,y+66],[x+162,y+66],[x+162,y+176],[x+230,y+176]],C.teal,3,.65,.8);
}
function section(u,{filled=0,cap=false,water=true,macro=false}={}){
 sky();
 polygon([[-180,465],[50,456],[97,502],[139,561],[429,561],[469,491],[520,466],[740,470],[740,1250],[-180,1250]],C.soil,.65,true);
 polygon([[98,519],[140,576],[423,576],[466,513],[450,672],[104,672]],C.mud,.65,true);
 sedimentDetail();
 for(let j=0;j<4;j++)chain([[-140,688+j*48],[110,679+j*48],[290,695+j*48],[740,678+j*48]],j%2?C.ink:C.teal,1,.65,.45);
 if(water&&!cap)polygon([[105,518+filled*29],[144,558],[424,558],[459,518+filled*29]],C.water,.65,true,.9);
 for(let i=0;i<22;i++){const x=145+hash(i+3)*274,y=580+hash(i+15)*72;disk(x,y,1.5+hash(i)*1.7,C.amber,.65,.6,true);}
 if(filled>0){
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
   const arrival=(j*8+i)/37;if(filled<arrival)continue;
   const f=smooth((filled-arrival)*9),x=140+i*37+(j%2)*8,y=lerp(350,560-j*19,f);
   polygon([[x-15,y],[x-10,y-12],[x+6,y-15],[x+17,y-5],[x+12,y+6],[x-9,y+7]],j%2?C.concrete:'#67756e',.65,true);
   polygon([[x-10,y-12],[x+6,y-15],[x+2,y-3],[x-13,y+1]],'#a3aa96',.65,false,.55);
   if(i%2===0)seg([x-5,y-8],[x+1,y-2],C.ink,.7,.65,.5);
  }
 }
 if(cap){
  polygon([[84,469],[458,469],[458,503],[84,503]],C.concrete,.65,true);
  for(let i=0;i<10;i++)seg([91+i*40,471],[102+i*40,501],C.deep,1,.65,.6);
  polygon([[72,452],[470,452],[458,469],[84,469]],'#697661',.65,true);
  seg([72,451],[470,451],C.mist,2,.65,.6);
  // Illustrated rock/soil skin, block joints and an exterior run-off shoulder; not an as-built section.
  chain([[65,449],[51,464],[18,465]],C.teal,2,.65,.7);
  for(let i=0;i<12;i++){const x=88+i*30;seg([x,455+hash(i)*6],[x+7,454+hash(i)*6],C.ink,.8,.65,.4);}
  for(let j=0;j<7;j++){const x=110+j*49;box(x,478,24,12,C.deep,.65,false,.6);seg([x+2,479],[x+20,479],C.mist,.8,.65,.4);}
  for(let i=0;i<4;i++)grass(107+i*98,450,8,.65);
 }
 texture(720,C.mist,.65,20);
}
function particles(u,y0=488,y1=616,n=30){
 for(let i=0;i<n;i++){
  const f=(hash(i+8)+u*.7)%1,x=150+hash(i+19)*270,y=lerp(y0,y1,f);
  disk(x,y,1.3+hash(i+4)*1.2,C.amber,.65,.28+f*.5,true);
 }
}
function boulder(x,y,s=1,p=.65){polygon([[x-28*s,y],[x-15*s,y-25*s],[x+11*s,y-29*s],[x+30*s,y-5*s],[x+20*s,y+12*s],[x-17*s,y+11*s]],C.concrete,p,true);polygon([[x-15*s,y-25*s],[x+11*s,y-29*s],[x+3*s,y-2*s],[x-21*s,y+5*s]],'#acb5a1',p);chain([[x-12*s,y-15*s],[x,y-4*s],[x+10*s,y-8*s]],C.deep,1,p,.5);}
function hollowBlock(x,y,w=80,h=49,p=.65){
 polygon([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],C.concrete,p,true);polygon([[x,y],[x+10,y-10],[x+w+10,y-10],[x+w,y]],'#b8beb0',p);polygon([[x+w,y],[x+w+10,y-10],[x+w+10,y+h-10],[x+w,y+h]],'#606f6a',p);
 for(let j=0;j<2;j++){box(x+9+j*w*.45,y+9,w*.31,h*.57,C.ink,p);seg([x+11+j*w*.45,y+11],[x+11+j*w*.45,y+h*.65],C.teal,1,p,.8);}
 seg([x+4,y+h-4],[x+w-4,y+h-4],C.mist,1,p,.5);
 for(let j=0;j<3;j++)seg([x+7+j*w*.28,y+3],[x+10+j*w*.28,y+5],C.deep,.7,p,.6);
 chain([[x+w*.65,y+h-8],[x+w*.74,y+h-11],[x+w*.83,y+h-7]],C.deep,.7,p,.35);
}
function cracks(y=604,p=.65){
 for(let i=0;i<14;i++){const x=-90+i*58,yy=y+hash(i+17)*80;chain([[x-25,yy-12],[x,yy],[x+8,yy+25],[x+33,yy+34]],C.ink,1.4,p,.9);seg([x,yy],[x+19,yy-19],C.ink,1,p,.8);}
}
function dryLake(u){
 sky();polygon([[-180,539],[740,539],[740,1220],[-180,1220]],C.soil,.65,true);lakeOutline(270,572,1.4,'#756c53',.65);cracks(538,.65);
 lakeOutline(260,566,lerp(.85,.40,smooth(u)),C.water,.65);for(let j=0;j<5;j++)seg([213,548+j*8],[286+j*5,548+j*8],C.mist,1,.65,.4);
 chain(Array.from({length:41},(_,i)=>{const t=i/40*Math.PI*2;return [270+Math.cos(t)*225,572+Math.sin(t)*144];}),C.mist,1,.65,.35,true);
 for(let i=0;i<12;i++){const x=100+hash(i+311)*340,y=616+hash(i+99)*60;seg([x,y],[x+11+hash(i)*10,y-2],C.mist,.8,.65,.25);}
 for(const [x,y] of [[158,637],[357,651],[428,591]])pebble(x,y,5,.65);
 shorePost(456,822,.65);
}
function dust(u){
 sky();polygon([[-180,655],[80,628],[370,647],[740,610],[740,1220],[-180,1220]],'#625b49',.65,true);cracks(691,.65);texture(814,C.mist,1,24);
 for(let j=0;j<5;j++)chain([[-140+u*90,552+j*24],[100+u*90,545+j*24],[300+u*90,520+j*24],[670+u*90,516+j*24]],C.mist,1,.3,.22);
 for(let i=0;i<54;i++){
  const t=(u*.8+hash(i+4))%1,x=lerp(90,650,t)+hash(i+15)*50,y=690-240*t+(hash(i+22)-.5)*90*t;
  disk(x,y,1+hash(i+9)*2.1,i%4?C.amber:C.mist,.65,.25+.45*Math.sin(t*Math.PI),true);
  if(i%6===0)seg([x-12-t*8,y+3],[x-3,y],C.mist,.8,.65,.15);
 }
 for(let i=0;i<9;i++){const x=70+i*48,y=744+(i%3)*19;polygon([[x,y],[x+18,y-8],[x+23,y-4],[x+8,y+5]],'#82775b',.65,false,.5);}
 haze(628,.3,.06);
 for(let i=0;i<6;i++)reed(-20+i*19,982,180+hash(i)*120,1,u);
}
function meter(u){
 grid();box(76,322,388,335,C.deep,.65,true);box(88,333,364,157,'#b9bda0',.65);box(99,344,342,133,'#aaaF92',.65);
 for(let i=0;i<31;i++){const a=Math.PI*1.13+i/30*Math.PI*.74;seg([270+Math.cos(a)*150,480+Math.sin(a)*150],[270+Math.cos(a)*(i%5?141:132),480+Math.sin(a)*(i%5?141:132)],C.ink,i%5?1:2,.65);}
 const angle=lerp(Math.PI*1.18,Math.PI*1.84,smooth(u/.48));seg([270,477],[270+Math.cos(angle)*134,477+Math.sin(angle)*134],C.red,3,.65);disk(270,477,8,C.ink,.65);
 for(const [x,y] of [[97,345],[442,345],[97,633],[442,633]]){disk(x,y,4,C.ink,.65);seg([x-2,y],[x+2,y],C.mist,1,.65,.7);}
 chain([[124,657],[124,685],[155,697],[157,724],[190,729]],C.ink,7,.65);
 for(let j=0;j<3;j++)seg([358,679+j*5],[415,679+j*5],C.teal,1,.65,.5);
 disk(421,602,15,C.ink,.65);ellipse(421,602,12,12,C.concrete,1,.65,.7);seg([421,602],[426,594],C.mist,2,.65,.7);
 seg([102,502],[438,502],C.teal,1,.65,.7);
 label('5.6 Sv/h',270,582,60,C.amber,'center');label('REPORTED',270,625,24,C.mist,'center');
}
function well(){
 seg([402,431],[402,680],C.ink,9,.65);seg([403,437],[403,677],C.mist,2,.65,.6);box(385,415,34,20,C.teal,.65,true);box(389,409,27,8,C.concrete,.65);seg([400,450],[414,450],C.amber,2,.65);
 ellipse(402,436,19,4,C.ink,1,.65,.6);seg([397,433],[397,664],C.teal,1,.65,.7);
 for(let j=0;j<4;j++)seg([400,610+j*14],[406,610+j*14],C.mist,1,.65,.6);
 chain([[416,422],[438,422],[438,402]],C.teal,2,.65,.7);box(430,389,17,14,C.deep,.65);disk(438,395,2,C.amber,.65,.8);
}
function bombIcon(){
 polygon([[245,401],[286,401],[306,435],[307,521],[290,548],[247,548],[228,521],[228,435]],C.concrete,.65,true);polygon([[245,401],[230,378],[258,388],[273,369],[285,400]],C.teal,.65);trefoil(268,472,25,.65,C.ink);
 seg([245,428],[245,521],C.mist,2,.65,.35);seg([232,524],[302,524],C.deep,2,.65,.6);
 seg([173,580],[366,361],C.red,8,.65);arc(270,471,137,0,Math.PI*2,C.red,2,.65,.7);
}
function render(s,u,camera,plateU=u){
 begin(camera);const k=s.kind;
 if(['lake','shore','lake-dark','danger'].includes(k)){
  lake(plateU,{dark:k==='lake-dark'});
  if(k==='lake') {heading('A LAKE IN RUSSIA','Historical reconstruction');}
  if(k==='shore'){boot(280,826,1.3,1);ellipse(303,842,65,11,C.red,1,1,.35);heading('NEAR THE SHORE','An extreme historical exposure risk');}
  if(k==='lake-dark')heading('THE TERRIFYING PART?');
  if(k==='danger'){boot(252,829,1.1,1);boot(329,842,.9,1);seg([110,706],[460,706],C.amber,4,.65,.7);heading('EXTREMELY DANGEROUS','Historical localized exposure');footer('NOT A PRESENT-DAY DOSE MAP');}
 }else if(k==='exposure'){
  sky();clock(270,482,141,u);heading('LESS THAN ONE HOUR','Potentially fatal exposure');footer('HISTORICAL EXTREME','Not an instant-death countdown');
 }else if(k==='no-bomb'){
  grid();bombIcon();heading('NO NUCLEAR BOMB','Waste disposal was the source');footer('NOT A NUCLEAR DETONATION');
 }else if(k==='locator'){
  terrainMap(u);disk(200,510,6,C.amber,.65,1,true);arc(200,510,20+u*15,0,Math.PI*2,C.amber,1,.65,.8);heading('LAKE KARACHAY','Southern Urals · Russia');footer('SCHEMATIC LOCATOR');
 }else if(k==='coldwar'){
  plant(u);box(52,306,221,85,C.concrete,.65,true);label('COLD WAR',270,236,43,C.white,'center');for(let i=0;i<6;i++)seg([68,328+i*8],[214+(i%3)*13,328+i*8],C.ink,1,.65,.35);heading('A WEAPONS PROGRAM','Illustrative industrial reconstruction');footer('PRODUCTION BEFORE PROTECTION');
 }else if(k==='plant'){
  plant(u);heading('MAYAK','Nuclear production complex');footer('ILLUSTRATIVE RECONSTRUCTION');
 }else if(k==='waste'){
  sky();vessel(248,548,u);heading('RADIOACTIVE WASTE','A growing disposal problem');footer('ENGINEERING SCHEMATIC');
 }else if(k==='storage'){
  grid();vessel(180,485,.4);box(359,395,101,106,C.concrete,.65,true);for(let j=0;j<4;j++)seg([369,410+j*20],[448,410+j*20],C.deep,1,.65,.5);arrow(290,665,431,665,C.amber,.65,3);heading('INSTEAD OF STORAGE…');footer('CONCEPTUAL DISPOSAL ROUTE');
 }else if(k==='discharge'){
  section(u);flange(55,422,19,.65);chain([[-140,394],[55,394],[55,477],[153,477]],C.ink,30,.65);chain([[-140,387],[62,387],[62,470],[153,470]],C.teal,5,.65);ellipse(153,477,7,15,C.concrete,2,.65,.7);
  polygon([[155,471],[170,473],[184,518],[169,519]],C.water,.65,true);ellipse(178,520,19+u*9,3,C.mist,1,.65,.6);particles(u,518,627,20);heading('DIRECTLY INTO THE LAKE');footer('TRACERS = CONTAMINATION');
 }else if(k==='water'||k==='mud'){
  section(u);particles(u,k==='water'?483:540,650,k==='water'?34:45);
  if(k==='water'){heading('DECADES OF ACCUMULATION','Water above. Sediment below.');footer('CROSS-SECTION / NOT TO SCALE');}
  else {heading('IN THE MUD BENEATH','Contaminated sediment');footer('TRACERS = CONTAMINATION');}
 }else if(k==='dose'){
  meter(u);heading('HISTORICAL SHORE READING','1990s · reported, localized');footer('REPORTED EXTREME, NOT LAKE-WIDE','5.6 Sv/h is not a current site survey');
 }else if(k==='rewind'){
  grid();box(91,382,358,147,C.deep,.65,true);
  box(99,389,342,3,C.teal,.65,false,.7);box(99,519,342,3,C.ink,.65,false,.7);
  for(const x of [108,432]){disk(x,403,2,C.concrete,.65,.6);disk(x,507,2,C.concrete,.65,.6);}
  seg([121,605],[420,605],C.teal,1,.65,.7);heading('BUT NOT OVER…','The timeline moves back');label(u<.42?'1990s':'1967',270,495,92,u<.42?C.mist:C.white,'center');
  for(let j=0;j<11;j++){const x=71+j*40;seg([x,570],[x,j%5?581:592],C.mist,1,.65,.6);}arrow(427,626,121,626,C.amber,.65,3);footer('BACK TO 1967');
 }else if(k==='dry'){
  dryLake(u);heading('1967','Part of the lake dries out');footer('EXPOSED LAKEBED / SCHEMATIC');
 }else if(k==='dust'){
  dust(u);heading('WIND LIFTS THE DUST','From contaminated exposed sediment');footer('TRACERS = CONTAMINATION');
 }else if(k==='transport'||k==='beyond'){
  terrainMap(u,{spread:true,transport:k==='transport',trailProgress:plateU});heading(k==='transport'?'CARRIED ACROSS THE REGION':'BEYOND THE LAKE',k==='transport'?'Wind-borne contaminated dust':'The original boundary could not contain it');footer('ILLUSTRATIVE TRANSPORT','Not a surveyed fallout or dose map');
 }else if(k==='question'){
  section(u,{water:false});heading('SO WHAT DID THEY DO?');footer('CONTAINMENT, NOT ERASURE');
 }else if(k==='rocks'){
  section(u,{water:false,filled:smooth(u)});for(let i=0;i<3;i++)boulder(154+i*97,560-i%2*13,.65,.65);heading('ROCKS + GRAVEL');footer('FILLING THE BASIN / SCHEMATIC');
 }else if(k==='blocks'){
  section(u,{water:false,filled:1});
  for(let row=0;row<2;row++)for(let j=0;j<4;j++){const start=(row*4+j)/10;if(u<start)continue;const f=smooth((u-start)*8);hollowBlock(118+j*78,lerp(345,521-row*47,f),68,39,.65);}
  heading('HOLLOW CONCRETE BLOCKS');footer('CONTACT, FILL AND STABILIZE','Schematic construction, not an as-built section');
 }else if(['sealed','completion','memory','buried','truth'].includes(k)){
  section(u,{water:false,filled:1,cap:true});well();
  if(k==='sealed'){heading('A LAYERED COVER','Concrete blocks, rock and soil');footer('ENGINEERING SCHEMATIC / NOT TO SCALE');}
  if(k==='completion'){heading('2015','Backfilling declared complete');label('2015',270,355,85,C.white,'center');footer('COVERING + MONITORING CONTINUED');}
  if(k==='memory'){polygon([[105,514],[144,552],[424,552],[459,514]],C.water,.65,false,(1-smooth(u))*.45);chain([[100,512],[146,552],[423,552],[463,512]],C.mist,2,.65,1-u*.8);heading('ONCE A WASTE LAKE','The water disappears. The waste remains.');footer('HISTORICAL COMPARISON');}
  if(k==='buried'){heading('ESSENTIALLY BURIED');arrow(464,563,424,609,C.amber,.65);footer('CONTAMINATED SEDIMENT REMAINS');}
  if(k==='truth'){heading('THE CHILLING TRUTH');footer('COVERED DOES NOT MEAN ERASED');}
 }else if(k==='can-bury'||k==='cannot-erase'){
  terrainMap(u,{spread:true,covered:true,trailProgress:plateU});
  if(k==='can-bury'){heading('YOU CAN BURY A LAKE','Containment can reduce further spread.');footer('THE SOURCE IS COVERED');}
  else {heading('YOU CANNOT ERASE', 'WHAT HAS ALREADY SPREAD',C.amber);footer('PAST CONTAMINATION REMAINS','SCHEMATIC / LONG-TERM STEWARDSHIP');}
 }else throw Error('Unknown shot '+k);
 const a=finish();if(!a.some(v=>v.subject))throw Error('Missing subject '+s.id);return a;
}
export function shotState(s,frame){const u=clamp((frame-s.startFrame)/Math.max(1,s.endFrame-s.startFrame-1));const track=s.camera.sharedTrack;const cameraProgress=track?clamp((frame-track.startFrame)/(track.endFrame-1-track.startFrame)):u;return {u,camera:cameraForShot(s,frame),cameraProgress};}
export const scene={background:C.bg,shots:shots.map(s=>({id:s.id,startFrame:s.startFrame,endFrame:s.endFrame,frame(t,{frame}){const state=shotState(s,frame);return render(s,state.u,state.camera,state.cameraProgress);}})),audio:{events:[],beds:[],music:{on:false}}};
