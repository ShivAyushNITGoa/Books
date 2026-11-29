// Original 16:9 period reconstruction. All motion derives from absolute source frames.
import {shots} from './shot-plan.js';
import {renderStory} from './story-scenes.js';
import {W,H,clamp,smooth,lerp,cameraForShot} from './direction-math.js';
import {C,begin,finish,box,polygon,seg,chain,disk,label,arrow,arc} from './drawing.js';
const P={night:'#141f25',stone:'#64716e',fog:'#a7a68b',soot:'#333c39',warm:'#d7b779',red:'#754c44',window:'#c5b37e',paper:'#d2c9aa',cold:'#526c75',dark:'#1c2b30'};
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const ellipse=(x,y,rx,ry,col,p=.7,o=1,subject=false)=>polygon(Array.from({length:32},(_,i)=>[x+Math.cos(i*Math.PI/16)*rx,y+Math.sin(i*Math.PI/16)*ry]),col,p,subject,o);
function background(top='#20303a',bottom='#687976'){
 const color=(a,b,u)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),u)).toString(16).padStart(2,'0')).join('');
 for(let i=0;i<24;i++)box(0,i*H/24,W,H/24+.02,color(top,bottom,i/23),0,false,1,true);
}
function haze(frame,density=.4,base=300){
 for(let j=0;j<11;j++){
  const y=base+j*25,dx=Math.sin(frame/290+j*1.9)*35;
  polygon([[-250,y],[80+dx,y-14],[320+dx,y+3],[610+dx,y-17],[990+dx,y-2],[1500,y-19],[1500,y+47],[1000,y+34],[600,y+56],[170,y+36],[-250,y+48]],P.fog,.35+j*.04,false,density*(.12+(j%3)*.035));
 }
}
function grain(y=530){
 for(let i=0;i<18;i++){const x=hash(i+6)*1500-90,yy=y+hash(i+19)*100;seg([x,yy],[x+12+hash(i)*25,yy-2],C.mist,.7,.9,.18);}
}
function roof(x,y,w,h,p=.45,windows=true){
 box(x,y-h,w,h,P.dark,p,true);polygon([[x-5,y-h],[x+w*.5,y-h-19],[x+w+4,y-h]],P.soot,p);
 seg([x,y-h+5],[x+w,y-h+5],P.stone,2,p,.65);
 if(windows)for(let r=0;r<2;r++)for(let c=0;c<3;c++)box(x+12+c*(w-18)/3,y-h+19+r*29,9,14,(r+c)%3?P.stone:P.window,p,false,.38);
 const cx=x+w*.7;box(cx,y-h-34,15,26,P.soot,p);box(cx-3,y-h-36,21,5,P.stone,p);
}
function clockTower(x,y,s=1,p=.3){
 box(x-20*s,y-174*s,40*s,174*s,P.dark,p,true);box(x-28*s,y-189*s,56*s,50*s,P.dark,p);
 polygon([[x-29*s,y-190*s],[x,y-253*s],[x+29*s,y-190*s]],P.dark,p);
 seg([x,y-263*s],[x,y-246*s],P.stone,2,p,.8);
 disk(x,y-164*s,16*s,P.paper,p,.7);seg([x,y-164*s],[x+8*s,y-171*s],P.dark,2,p);seg([x,y-164*s],[x-7*s,y-164*s],P.dark,1.5,p);
 for(let j=0;j<4;j++)seg([x-12*s+j*8*s,y-125*s],[x-12*s+j*8*s,y-10*s],P.stone,1,p,.35);
}
function skyline(frame,{fog=.3,river=true}={}){
 background();
 for(let i=0;i<12;i++)roof(-100+i*124,457,110,67+hash(i)*47,.25,false);
 clockTower(934,448,.74,.3);
 for(let i=0;i<9;i++){const x=-140+i*182;roof(x,498,167,80+hash(i+40)*48,.45);}
 seg([-200,502],[1500,502],P.stone,5,.5);
 if(river){
  polygon([[-200,509],[1500,505],[1500,800],[-200,800]],'#344b52',.5,true);
  for(let j=0;j<18;j++){const x=-100+hash(j)*1470,yy=524+j*7;seg([x+Math.sin(frame/100+j)*9,yy],[x+70+hash(j+2)*95,yy],P.fog,1,.6,.25);}
  polygon([[-250,654],[1460,569],[1500,850],[-250,850]],P.night,.95,true);
  seg([-200,645],[1490,559],P.stone,5,.95,.65);
  for(let i=0;i<12;i++){const x=-100+i*132,y=650-(x+200)*.05;seg([x,y],[x,y-41],P.night,5,1);}
  chain([[-200,601],[1500,515]],P.night,4,1);
  lamp(175,643,.93,frame,1);lamp(1190,592,.66,frame,.8);
 }else{box(-200,500,1700,400,P.dark,.65,true);grain(530);}
 haze(frame,fog,300);
}
function lamp(x,y,s=1,frame=0,p=.85){
 seg([x,y],[x,y-204*s],P.night,6*s,p);box(x-12*s,y-22*s,24*s,22*s,P.night,p);
 polygon([[x-13*s,y-205*s],[x-18*s,y-241*s],[x+18*s,y-241*s],[x+13*s,y-205*s]],P.window,p,true,.75);
 seg([x,y-242*s],[x,y-255*s],P.night,3*s,p);
 seg([x-21*s,y-242*s],[x+21*s,y-242*s],P.night,4*s,p);
 ellipse(x,y-225*s,44*s,33*s,P.warm,p,.025+.008*Math.sin(frame/27));
}
function person(x,y,s=1,p=.8,walk=0){
 disk(x,y-65*s,8*s,P.night,p,1,true);polygon([[x-12*s,y-51*s],[x+10*s,y-52*s],[x+18*s,y-15*s],[x-18*s,y-15*s]],P.night,p,true);
 seg([x-7*s,y-15*s],[x-10*s+Math.sin(walk)*3,y],P.night,6*s,p);seg([x+6*s,y-15*s],[x+11*s-Math.sin(walk)*3,y],P.night,6*s,p);
 seg([x-13*s,y-43*s],[x-24*s,y-20*s],P.night,4*s,p);seg([x+12*s,y-43*s],[x+21*s,y-28*s],P.night,4*s,p);
 box(x-12*s,y-70*s,24*s,3*s,P.night,p);
}
function car(x,y,s=1,p=.8){
 polygon([[x-83*s,y],[x-75*s,y-31*s],[x-39*s,y-43*s],[x-19*s,y-72*s],[x+35*s,y-69*s],[x+57*s,y-41*s],[x+88*s,y-26*s],[x+92*s,y]],P.soot,p,true);
 polygon([[x-29*s,y-44*s],[x-13*s,y-64*s],[x+30*s,y-62*s],[x+43*s,y-43*s]],P.cold,p);
 for(const dx of [-51,53]){disk(x+dx*s,y,17*s,P.night,p);disk(x+dx*s,y,7*s,P.stone,p,.5);}
 seg([x+1*s,y-62*s],[x+4*s,y-10*s],P.stone,1,p,.7);seg([x-77*s,y-26*s],[x+83*s,y-26*s],P.stone,1,p,.6);
 disk(x+82*s,y-25*s,5*s,P.window,p,.9);ellipse(x+106*s,y-24*s,27*s,8*s,P.warm,p,.05);
}
function bus(x,y,p=.75){
 polygon([[x-135,y],[x-141,y-131],[x-132,y-161],[x+104,y-161],[x+129,y-149],[x+136,y]],P.red,p,true);
 box(x-132,y-81,259,10,'#b5a78c',p);box(x-123,y-153,226,9,P.night,p);
 for(let r=0;r<2;r++)for(let c=0;c<7;c++)box(x-123+c*33,y-136+r*70,25,44,P.cold,p,false,.8);
 box(x+104,y-65,18,58,P.night,p);box(x-69,y-152,94,7,P.paper,p,false,.5);
 for(const dx of [-86,80]){disk(x+dx,y,20,P.night,p);disk(x+dx,y,9,P.stone,p,.7);}
 seg([x-127,y-11],[x+128,y-11],P.stone,2,p,.8);
}
function street(frame,{fog=.65,traffic=false,people=true}={}){
 skyline(frame,{fog:0,river:false});polygon([[-200,550],[1500,550],[1500,850],[-200,850]],'#303e42',.75,true);
 for(let j=0;j<5;j++)seg([-150,576+j*24],[1500,576+j*24],P.stone,1,.8,.18);
 seg([-150,650],[1490,555],P.stone,4,.9,.6);car(420,575,.82,.78);
 if(traffic){bus(815,545,.6);car(1080,570,.55,.7);}
 lamp(123,630,1.15,frame,1);lamp(1120,562,.7,frame,.65);
 if(people){person(622,578,.9,.8,frame/55);person(682,584,.75,.8,frame/55+1);}
 haze(frame,fog,245);grain(560);
}
function chimney(x,y,h=150,p=.65){
 box(x-19,y-h,38,h,P.red,p,true);box(x-24,y-h-8,48,10,P.stone,p);seg([x-12,y-h+10],[x-12,y],P.stone,2,p,.5);
 for(let j=0;j<5;j++)seg([x-18,y-h+25+j*24],[x+18,y-h+25+j*24],P.night,1,p,.45);
}
function smoke(x,y,frame,p=.6,strength=1,trapped=false){
 for(let j=0;j<10;j++){
  const phase=(frame/330+j/10)%1,xx=x+Math.sin(phase*5+j)*18+(trapped?phase*230:phase*48),yy=y-Math.min(phase*(trapped?90:260),trapped?66:260);
  ellipse(xx,yy,18+phase*56,13+phase*26,P.soot,p,(1-phase)*.22*strength);
 }
}
function rooftops(frame,ordinary=false){
 background();for(let j=0;j<7;j++)roof(-160+j*253,555,240,110+hash(j)*48,.35,false);
 polygon([[-230,700],[420,470],[830,640],[1500,430],[1500,900],[-230,900]],P.dark,.85,true);
 for(let i=0;i<4;i++){const x=170+i*325,y=640-(i%2)*66;chimney(x,y,104+i%2*22,.85);smoke(x,y-120,frame,.7,1,ordinary);}
 for(let j=0;j<7;j++)seg([-140,650+j*17],[450,448+j*17],P.stone,1,.85,.22);
 haze(frame,.25,280);
}
function hearth(frame){
 background('#19272d','#404a48');box(90,180,1080,490,P.dark,.5,true);box(180,232,220,263,P.cold,.65);
 for(let j=0;j<2;j++)for(let i=0;i<2;i++)box(192+i*103,245+j*119,91,108,'#829594',.65,false,.48);
 for(let j=0;j<7;j++)seg([200+j*25,244],[206+j*25,269+hash(j)*15],P.paper,1,.65,.45);
 box(697,240,270,314,P.stone,.7,true);box(680,230,305,24,P.paper,.7);box(721,289,221,251,P.night,.7,true);box(679,548,319,24,P.soot,.7);
 for(let j=0;j<10;j++){const x=742+j*18,h=24+(Math.sin(frame/9+j*2)+1)*18;polygon([[x-9,521],[x-4,521-h],[x+4,501-h],[x+11,521]],j%2?P.warm:'#a37448',.7,false,.7);}
 for(let j=0;j<8;j++)seg([733+j*27,477],[733+j*27,540],P.soot,5,.7);seg([727,503],[940,503],P.soot,5,.7);
 for(let j=0;j<5;j++)seg([708,270+j*47],[953,270+j*47],P.soot,1,.7,.4);
 polygon([[525,601],[508,540],[576,530],[590,601]],P.soot,.95,true);arc(549,542,30,Math.PI,Math.PI*2,P.stone,3,.95);
 for(let j=0;j<7;j++)polygon([[520+j*8,546],[527+j*8,535-j%2*7],[539+j*8,547]],P.night,.95);
 seg([90,611],[1170,611],P.stone,2,.8,.3);haze(frame,.12,510);
}
function industry(frame){
 background();box(-200,492,1700,400,'#384c50',.3,true);box(241,373,782,187,P.red,.6,true);
 polygon([[229,373],[420,320],[1040,320],[1040,378]],P.soot,.6);chimney(363,382,189,.6);chimney(927,382,189,.6);
 for(let i=0;i<14;i++)box(265+i*51,414,20,85,P.window,.6,false,.23);
 for(let i=0;i<3;i++){seg([248,438+i*34],[1013,438+i*34],P.stone,1,.6,.5);}
 for(let j=0;j<6;j++)seg([273+j*139,379],[273+j*139,557],P.night,3,.6,.65);
 smoke(363,185,frame,.5);smoke(927,185,frame+80,.5);haze(frame,.4,270);grain(587);
}
function diagramBase(){background('#14262f','#314851');for(let j=0;j<15;j++)seg([70,171+j*28],[1210,171+j*28],C.mist,.7,0,.08,true);for(let j=0;j<23;j++)seg([88+j*50,175],[88+j*50,610],C.mist,.7,0,.07,true);}
function atmosphere(frame,{normal=false,initial=false}={}){
 diagramBase();box(80,207,1120,120,normal?'#476770':'#8b7d5e',.1,true,.4);box(80,335,1120,238,P.cold,.1,true,.23);
 seg([85,335],[1195,335],P.warm,2,.1,.8);
 for(let i=0;i<9;i++){const x=105+i*126;roof(x,574,107,63,.5,false);smoke(x+76,475,frame+i*13,.45,.65,!normal);}
 for(let i=0;i<6;i++){
  const x=180+i*174,y=normal?290:363;
  arrow(x,477,x,y,normal?C.mist:P.warm,.25,2);
  if(!normal)arrow(x,358,x+67,358,P.warm,.25,2);
 }
 label(normal?'AIR MIXES AND DISPERSES':'WARMER AIR ABOVE',640,244,22,P.paper,'center');label(normal?'RISING WARM AIR':'COLDER AIR NEAR THE GROUND',640,432,19,C.mist,'center');
 if(!normal)label('SCHEMATIC INVERSION LAYER',640,312,15,P.warm,'center');
}
function droplets(frame,chem=false){
 diagramBase();
 for(let j=0;j<5;j++){
  const x=200+j*226,y=385+Math.sin(frame/155+j)*29;
  ellipse(x,y,69,88,P.cold,.55,.25,true);arc(x,y,70,-2.9,-.5,C.mist,1,.55,.5);
  for(let i=0;i<5;i++){const dx=(hash(i+j*12)-.5)*74,dy=(hash(i+j*9+6)-.5)*74;disk(x+dx,y+dy,3+hash(i)*3,P.soot,.55,.9,true);}
 }
 if(chem){
  label('SOOT',192,541,24,P.paper,'center');label('SO2',418,541,24,P.paper,'center');label('MOISTURE + OXIDATION',830,541,21,P.paper,'center');
  arrow(496,538,568,538,P.warm,0,2);label('ACIDIC AEROSOL · SIMPLIFIED CHEMISTRY',640,592,17,P.warm,'center');
 }else label('WATER DROPLETS + TRAPPED POLLUTANTS',640,561,24,P.paper,'center');
}
function interior(frame){
 background('#21323a','#46514e');box(117,196,1046,429,P.dark,.45,true);box(160,238,233,277,P.cold,.5);
 for(let j=0;j<2;j++)for(let i=0;i<2;i++)box(174+i*109,251+j*126,98,113,P.fog,.5,false,.34);
 box(474,217,33,405,P.stone,.7,true);box(520,235,201,373,P.soot,.7,true);box(537,254,165,340,P.dark,.7);disk(684,426,4,P.warm,.7);
 box(515,606,215,14,P.night,.7);arrow(637,615,800,615,P.warm,.7,2);
 box(868,488,144,19,P.red,.8,true);seg([883,505],[875,590],P.night,7,.8);seg([997,505],[1009,590],P.night,7,.8);box(987,407,18,94,P.red,.8);
 lamp(1098,602,.8,frame,.8);haze(frame,.42,407);label('AIR ENTERS UNDER DOORS AND THROUGH GAPS',640,578,16,P.paper,'center');
}
function lungs(frame,profile=false){
 diagramBase();
 if(profile){polygon([[889,222],[949,235],[964,291],[991,320],[972,339],[975,371],[954,391],[955,476],[1033,533],[1025,583],[808,583],[839,478],[828,381],[810,325],[824,262]],P.stone,.6,true,.7);}
 const cx=profile?872:640;
 seg([cx,237],[cx,352],P.paper,13,.6);chain([[cx,336],[cx-72,385],[cx-109,480]],P.paper,7,.6);chain([[cx,336],[cx+72,385],[cx+109,480]],P.paper,7,.6);
 for(const side of [-1,1]){
  polygon([[cx+side*24,326],[cx+side*78,286],[cx+side*143,328],[cx+side*177,463],[cx+side*140,539],[cx+side*28,510]],P.cold,.6,true,.85);
  chain([[cx,344],[cx+side*79,390],[cx+side*113,471]],P.warm,5,.6);
  for(let j=0;j<4;j++)chain([[cx+side*(45+j*17),367+j*25],[cx+side*(93+j*14),364+j*29],[cx+side*(129+j*6),378+j*32]],P.paper,2,.6,.6);
 }
 for(let i=0;i<14;i++){const phase=(frame/190+i/14)%1,x=profile?lerp(203,846,phase):cx+Math.sin(i)*30,y=profile?335+Math.sin(i)*44:lerp(191,382,phase);disk(x,y,2+hash(i)*3,P.warm,.6,.5,true);}
 if(!profile){label('AIRWAYS',966,326,23,P.paper);arrow(950,340,808,390,P.warm,.3,2);label('SCHEMATIC',966,359,15,C.mist);}
}
function bed(x,y,p=.7){
 box(x,y-34,205,28,P.paper,p,true,.73);box(x+12,y-42,52,14,P.stone,p);box(x+63,y-35,133,27,P.cold,p);
 for(const dx of [0,204]){seg([x+dx,y-68],[x+dx,y+42],P.stone,5,p);disk(x+dx,y-70,4,P.paper,p,.7);}
 seg([x,y+7],[x+204,y+7],P.stone,4,p);for(let i=0;i<4;i++)seg([x+7+i*11,y-64],[x+7+i*11,y-35],P.stone,2,p,.6);
}
function hospital(frame){
 background('#283c43','#526463');box(60,180,1160,440,P.dark,.35,true);
 for(let i=0;i<4;i++){box(140+i*276,222,142,197,P.cold,.4);seg([211+i*276,222],[211+i*276,419],P.stone,3,.4);seg([140+i*276,322],[282+i*276,322],P.stone,3,.4);}
 for(let i=0;i<3;i++)bed(123+i*375,515,.55);bed(335,626,.9);person(1006,561,1.15,.75);box(992,488,29,38,P.paper,.75,false,.7);
 for(let i=0;i<3;i++){seg([279+i*375,198],[279+i*375,279],P.stone,2,.4);polygon([[259+i*375,300],[279+i*375,273],[299+i*375,300]],P.paper,.4);}
 haze(frame,.12,400);
}
function cattle(frame){
 background();for(let i=0;i<5;i++){chain([[50+i*289,560],[50+i*289,290],[190+i*289,206],[330+i*289,290],[330+i*289,560]],P.soot,6,.4,.65);}
 const x=630,y=492;ellipse(x,y,150,62,P.dark,.65,1,true);polygon([[x+90,y-25],[x+139,y-91],[x+201,y-78],[x+214,y-39],[x+166,y-15],[x+142,y+15]],P.dark,.65,true);
 for(const dx of [-108,-62,76,121])seg([x+dx,y+29],[x+dx-5,y+119],P.dark,12,.65);
 chain([[x-144,y-7],[x-167,y+19],[x-173,y+72]],P.dark,5,.65);seg([x+166,y-80],[x+158,y-99],P.stone,3,.65);seg([x+193,y-75],[x+212,y-89],P.stone,3,.65);haze(frame,.4,360);
}
function ledger(s,frame){
 diagramBase();box(160,195,960,407,P.paper,.3,true);box(160,195,17,407,P.red,.3);
 for(let j=0;j<9;j++)seg([198,265+j*34],[1080,265+j*34],P.stone,1,.3,.2);
 const later=s.paragraphIndex>=51;label(later?'AROUND 12,000':'AROUND 4,000',640,398,72,P.dark,'center');
 label(later?'LATER ESTIMATED TOTAL':'INITIAL ESTIMATE',640,274,21,P.red,'center');
 label(later?'INCLUDES DEATHS IN THE FOLLOWING MONTHS':'DURING THE IMMEDIATE DISASTER',640,449,21,P.dark,'center');
 label('ESTIMATES · NOT AN EXACT INDIVIDUAL COUNT',640,551,17,P.red,'center');
}
function timeline(frame,months=false){
 diagramBase();seg([135,422],[1140,422],P.stone,3,.4);
 for(let j=0;j<5;j++){box(148+j*111,311,93,93,j%2?P.cold:P.stone,.4,true,.8);label(String(5+j),195+j*111,370,36,P.paper,'center');}
 label('DECEMBER 1952',418,274,22,P.paper,'center');arrow(740,422,1137,422,P.warm,.4,3);label('FOLLOWING MONTHS',948,367,24,P.warm,'center');
 label('A FIVE-DAY SMOG · A LONGER HEALTH IMPACT',640,528,26,P.paper,'center');
}
function legislation(){
 background();box(241,192,796,428,P.paper,.4,true);box(259,210,760,390,P.paper,.4);
 label('1956',640,319,75,P.red,'center');label('CLEAN AIR ACT',640,392,43,P.dark,'center');seg([390,424],[890,424],P.red,2,0,.7,true);
 label('SMOKE-CONTROL AREAS',640,471,22,P.dark,'center');label('A GRADUAL SHIFT TOWARDS CLEANER FUELS',640,516,18,P.dark,'center');
}
function cleaner(frame){
 diagramBase();for(let i=0;i<6;i++){const x=80+i*198;roof(x,518,170,117,.5);if(i<2)smoke(x+118,360,frame,.5,.6);else{arc(x+83,321,26,0,Math.PI*2,P.warm,2,.45,.65);chain([[x+69,320],[x+79,330],[x+100,309]],P.warm,3,.45);}}
 seg([110,571],[1150,571],P.warm,2,.2,.7);label('IMPLEMENTED OVER YEARS · NOT OVERNIGHT',640,606,21,P.paper,'center');
}
function weather(frame){
 diagramBase();polygon([[350,227],[511,251],[565,322],[650,372],[617,457],[715,491],[648,556],[505,541],[399,471],[438,407],[377,349]],P.cold,.3,true);
 for(let j=0;j<5;j++)ellipse(670,384,186+j*74,95+j*39,P.fog,.2,.035);
 disk(645,474,6,P.warm,.3,1,true);label('LONDON',745,484,24,P.paper);seg([657,473],[727,473],P.warm,2,.3,.7);label('HIGH PRESSURE / STAGNANT AIR',805,262,22,P.paper,'center');
}
function title(s,frame){
 // Fixed safe-area typography never moves/crops with camera zoom.
 box(0,0,W,148,P.night,0,false,.93,true);box(0,640,W,80,P.night,0,false,.92,true);
 label('THE GREAT SMOG / '+s.id.padStart(2,'0'),58,40,13,P.warm);label(s.heading,58,92,s.heading.length>38?29:s.heading.length>28?33:40,P.paper);
 const foot=s.kind==='ledger'?'AROUND 12,000 = LATER ESTIMATED TOTAL, INCLUDING SUBSEQUENT EFFECTS':['so2-moisture','acid-formation'].includes(s.mode)?'SCHEMATIC · AQUEOUS OXIDATION CHEMISTRY IS SIMPLIFIED':s.kind==='final'?'5–9 DECEMBER 1952 · AROUND 12,000 ESTIMATED DEATHS, INCLUDING LATER EFFECTS':'ILLUSTRATIVE RECONSTRUCTION · LONDON, 1952';
 label(foot,58,680,13,C.mist);seg([58,706],[58+(W-116)*(frame/(shots.at(-1).endFrame-1)),706],P.warm,2,0,.9,true);
}
function render(s,frame,camera){
 begin(camera);
 renderStory(s,frame,{background,haze,grain,roof,clockTower,skyline,lamp,person,car,bus,street,chimney,smoke,rooftops,hearth,industry,diagramBase,atmosphere,droplets,interior,lungs,bed,hospital,cattle,ledger,timeline,legislation,cleaner,weather});
 title(s,frame);const result=finish();if(!result.some(s=>s.subject))throw Error('Missing subject '+s.id);return result;
}

export function shotState(s,frame){return {u:clamp((frame-s.startFrame)/Math.max(1,s.endFrame-s.startFrame-1)),camera:cameraForShot(s,frame)};}
export const scene={background:P.night,shots:shots.map(s=>({id:s.id,startFrame:s.startFrame,endFrame:s.endFrame,frame(t,{frame}){return render(s,frame,shotState(s,frame).camera);}})),audio:{events:[],beds:[],music:{on:false}}};
