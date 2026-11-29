// Revision 02: actual visual implementations for every explicitly authored story beat.
// Geometry is illustrative. Absolute camera/atmospheric phase is retained across connected views.
import {clamp,smooth,lerp} from './direction-math.js';
import {C,box,polygon,seg,chain,disk,label,arrow,arc} from './drawing.js';
const P={night:'#141f25',stone:'#64716e',fog:'#a7a68b',soot:'#333c39',warm:'#d7b779',red:'#754c44',paper:'#d2c9aa',cold:'#526c75',dark:'#1c2b30'};
let T,F,S,U,A;
const elapsed=()=>Math.max(0,(F-S.beatStartFrame)/30);
function ellipse(x,y,rx,ry,col,p=.7,o=1,subject=false){polygon(Array.from({length:32},(_,i)=>[x+Math.cos(i*Math.PI/16)*rx,y+Math.sin(i*Math.PI/16)*ry]),col,p,subject,o);}
function note(text,y=593,col=P.warm,size=19){label(text,640,y,size,col,'center');}
function airPath(points,col=P.warm){
 chain(points,col,2,.4,.6);const n=clamp(A)*(points.length-1),i=Math.min(points.length-2,Math.floor(n)),u=n-i,a=points[i],b=points[i+1];disk(lerp(a[0],b[0],u),lerp(a[1],b[1],u),5,col,.4,.9,true);
}
function visibility(mode){
 T.background();polygon([[0,170],[420,264],[420,590],[0,650]],P.dark,.5,true);polygon([[1280,170],[841,264],[841,590],[1280,650]],P.dark,.5,true);
 polygon([[0,650],[420,525],[841,525],[1280,650]],'#34434a',.65,true);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const x=55+i*72,y=264+j*96+i*8;box(x,y,32,52,P.stone,.5,false,.35);
  box(912+i*72,264+j*96-i*8,32,52,P.stone,.5,false,.2);
 }
 T.lamp(224,614,1.04,F,.9);T.person(454,581,.9,.8);
 // The far-side building genuinely loses contrast; not just a heading about visibility.
 const opacity=mode==='see-again'?1-smooth(A):mode==='different'?smooth(A):.88;
 box(825,205,445,420,P.fog,.55,false,.68*opacity);T.haze(F,.55+opacity*.35,245);
 if(mode==='few-metres'||mode==='across-road'){
  arrow(476,556,775,556,P.warm,.4,2);seg([778,538],[778,574],P.warm,2,.4,.8);
  label(mode==='few-metres'?'LOCAL VISIBILITY: A FEW METRES':'OPPOSITE BUILDING OBSCURED',639,600,18,P.paper,'center');
 }
 if(mode==='see-again')note('THE FAR SIDE OF THE ROAD REAPPEARS');
}
function rail(){
 T.background();polygon([[-100,600],[1450,600],[1450,800],[-100,800]],P.dark,.7,true);
 for(let i=0;i<10;i++)seg([100+i*136,595],[172+i*136,655],P.stone,5,.7,.5);
 seg([-100,629],[1400,629],P.stone,4,.7);seg([-100,674],[1400,674],P.stone,4,.7);
 box(-70,535,1500,28,P.stone,.5,true);box(-70,563,1500,33,P.soot,.5);
 for(let coach=0;coach<3;coach++){
  const x=155+coach*365;box(x,345,341,173,P.red,.5,true);polygon([[x-5,345],[x+11,324],[x+321,324],[x+348,345]],P.dark,.5);
  for(let i=0;i<7;i++)box(x+15+i*44,370,33,67,P.cold,.5,false,.7);
  seg([x+10,461],[x+330,461],P.paper,2,.5,.45);
  for(const dx of [52,282]){disk(x+dx,525,20,P.night,.5);disk(x+dx,525,7,P.stone,.5,.5);}
 }
 seg([1080,552],[1080,241],P.stone,7,.8);box(1077,260,100,14,P.red,.8,true);box(1135,260,12,14,P.paper,.8);
 T.lamp(160,554,.72,F,.8);T.person(522,552,.62,.6);T.haze(F,.84,240);note('RAIL SERVICES STRUGGLED · ILLUSTRATIVE PLATFORM');
}
function factory(which){
 T.industry(F);
 if(which==='factory-running'){
  box(310,350,638,239,P.dark,.7,true);
  for(const x of [458,804]){arc(x,471,74,0,Math.PI*2,P.stone,7,.7);disk(x,471,12,P.warm,.7,.8,true);for(let j=0;j<5;j++){const a=F/29+j*Math.PI*2/5;seg([x,471],[x+Math.cos(a)*65,471+Math.sin(a)*65],P.stone,4,.7);}}
  seg([461,399],[800,399],P.soot,11,.7);seg([461,543],[800,543],P.soot,11,.7);
  for(let i=0;i<7;i++){const x=480+((F*1.7+i*46)%300);seg([x,397],[x+12,397],P.paper,2,.7,.5);}
  note('BELT-DRIVEN INDUSTRY · ILLUSTRATIVE');
 }else if(which==='power-coal'){
  box(352,395,483,208,P.dark,.75,true);box(383,428,164,130,P.red,.75);box(404,450,125,88,P.night,.75);
  for(let j=0;j<7;j++){const x=414+j*15,h=20+(Math.sin(F/8+j)+1)*14;polygon([[x-5,529],[x,529-h],[x+8,529]],P.warm,.75,false,.7);}
  polygon([[631,390],[799,390],[752,482],[677,482]],P.stone,.75,true);arrow(712,487,554,519,P.warm,.7,3);
  for(let j=0;j<9;j++){const t=(F/90+j/9)%1;disk(lerp(714,566,t),lerp(484,520,t),4,P.night,.7,1,true);}
  note('COAL FEEDS THE FURNACE');
 }else if(which==='emitting-stacks'){
  T.chimney(664,597,290,.9);T.smoke(664,296,F,.7,1.5,false);note('COMBUSTION EMISSIONS ENTER THE AIR');
 }else{
  box(340,376,605,221,P.dark,.7,true);box(390,415,162,130,P.cold,.7,true);arc(470,473,37,0,Math.PI*2,P.paper,2,.7);arrow(580,482,824,482,P.warm,.7,3);
  box(845,409,65,143,P.stone,.7);T.smoke(878,395,F,.7,.25,false);note('CLEANER FUELS · A GRADUAL INDUSTRIAL SHIFT');
 }
}
function theatre(){
 T.background('#19232b','#40484b');box(158,191,965,389,P.soot,.45,true);box(254,232,772,291,P.night,.5,true);
 polygon([[169,206],[377,206],[339,348],[290,451],[243,535],[169,535]],P.red,.7,true);polygon([[1111,206],[904,206],[941,348],[993,451],[1038,535],[1111,535]],P.red,.7,true);
 for(let j=0;j<6;j++){chain([[183+j*25,214],[190+j*22,365],[181+j*13,522]],P.night,2,.7,.45);chain([[1095-j*25,214],[1090-j*22,365],[1099-j*13,522]],P.night,2,.7,.45);}
 box(264,505,750,17,P.stone,.6,true);
 for(let i=0;i<12;i++)disk(300+i*61,512,3,P.warm,.6,.7);
 for(let r=0;r<3;r++)for(let c=0;c<10;c++){const x=270+c*77+r*7,y=558+r*32;box(x,y,47,23,P.red,.85,true);arc(x+23,y+2,22,Math.PI,Math.PI*2,P.stone,1,.85,.5);}
 T.haze(F,.72,270);note('SMOG INSIDE THE AUDITORIUM',235,P.paper,20);
}
function room(which){
 T.interior(F);
 if(which==='not-outside'||which==='building-entry'){
  airPath([[244,393],[392,393],[490,576],[636,611],[820,581]]);note('THROUGH WINDOW GAPS AND UNDER DOORS',247,P.paper,19);
 }else{
  T.hearth(F);T.haze(F,.69,302);note('POLLUTED AIR SPREAD THROUGH HOMES',593);
 }
}
function cough(){
 T.background();box(200,206,876,418,P.dark,.4,true);box(291,252,211,246,P.cold,.4);box(311,270,172,207,P.fog,.4,false,.3);
 box(611,512,195,24,P.red,.7,true);box(780,414,23,121,P.red,.7);seg([636,534],[624,610],P.night,8,.7);seg([784,533],[797,610],P.night,8,.7);
 disk(684,357,24,P.stone,.7,.9,true);polygon([[658,389],[713,386],[735,482],[651,484]],P.cold,.7,true);
 const lift=smooth(A);chain([[709,409],[748,427],[lerp(760,710,lift),lerp(451,374,lift)]],P.stone,10,.7);
 chain([[657,486],[717,514],[733,590]],P.stone,13,.7);seg([684,481],[668,590],P.stone,12,.7);
 for(let j=0;j<3;j++){const x=737+j*15;arc(x,366,8+j*4,-.65,.65,P.fog,1,.7,.6*smooth(A));}
 T.haze(F,.35,300);note('ILLUSTRATIVE GESTURE · NO DISTRESS RECORDING');
}
function heart(loss=false){
 T.diagramBase();const pts=[[640,512],[532,428],[516,365],[531,312],[574,286],[613,297],[640,324],[668,295],[714,286],[754,314],[766,366],[747,422]];
 polygon(pts,P.red,.6,true,.8);chain([[640,327],[640,465],[674,488]],P.paper,3,.6,.7);chain([[575,318],[583,382],[641,408],[714,353]],P.paper,3,.6,.7);
 chain([[619,310],[619,265],[693,265],[693,309]],P.stone,13,.6);chain([[519,373],[390,373],[390,514],[526,514]],P.warm,2,.4,.7);chain([[765,373],[888,373],[888,514],[748,514]],P.warm,2,.4,.7);
 arrow(389,411,389,468,P.warm,.4,2);arrow(887,466,887,408,P.warm,.4,2);
 label(loss?'CARDIOVASCULAR HARM':'HEART / CIRCULATION',640,228,24,P.paper,'center');note(loss?'NON-GRAPHIC MORTALITY SCHEMATIC':'EXISTING CONDITIONS INCREASED VULNERABILITY');
 if(loss){T.bed(954,543,.4);box(985,558,32,43,P.red,.4,true);}
}
function ward(mode){
 T.hospital(F);
 if(mode==='hospital-smog'){T.haze(F,.6,270);airPath([[250,292],[442,376],[650,419],[859,452]]);}
 if(mode==='hospital-arrivals'){
  for(let j=0;j<3;j++){const x=257+j*375;ellipse(x,482,42,13,P.paper,.57,.65,true);disk(x-37,474,11,P.stone,.57,.75,true);}
  T.person(904,589,.79,.8);box(880,536,64,12,P.red,.8,true);note('PATIENTS IN THE WARD AND WAITING AT THE DOOR');
 }
}
function days(){
 T.diagramBase();for(let j=0;j<5;j++){box(213+j*175,249,145,91,P.paper,.4,true,.8);label(String(j+5),285+j*175,310,37,P.dark,'center');}
 label('DECEMBER 1952',640,217,23,P.paper,'center');
 for(let j=0;j<5;j++){const x=252+j*175;box(x,448,56,11,P.red,.6,true);seg([x+5,458],[x,528],P.stone,5,.6);seg([x+49,458],[x+56,528],P.stone,5,.6);box(x+48,394,10,64,P.red,.6);}
 note('LOSS ACROSS DAYS · NOT A LIVE DEATH COUNTER');
}
function ledger(mode){
 const later=['total-estimate','reflect'].includes(mode);T.ledger({...S,paragraphIndex:later?51:48},F);
 if(mode==='initial-estimate'){
  box(234,304,812,147,P.paper,0,false,1,true);label('INITIAL RESEARCH ESTIMATE',640,380,37,P.dark,'center');
 }else if(mode==='later-research'){
  box(255,290,770,196,P.paper,0,false,1,true);label('LATER RESEARCH',640,362,42,P.dark,'center');arrow(387,418,884,418,P.red,0,3);label('BEYOND THE FIVE SMOG DAYS',640,464,22,P.dark,'center');
 }
}
function cleanAreas(){
 T.diagramBase();for(let r=0;r<2;r++)for(let c=0;c<5;c++){const x=150+c*205,y=330+r*190;T.roof(x,y,147,74,.5);if(c<2)T.smoke(x+103,y-107,F,.4,.38,false);else{box(x-9,y-108,166,132,P.cold,.3,false,.12);chain([[x+48,y-98],[x+60,y-88],[x+82,y-110]],P.warm,3,.4);}}
 note('DESIGNATED AREAS · NOT A BLANKET OVERNIGHT BAN',602,P.paper,19);
}
function generation(){
 T.diagramBase();for(let j=0;j<3;j++){const x=103+j*410;box(x,235,367,343,P.dark,.3,true);T.roof(x+32,518,296,137,.45);T.smoke(x+238,347,F+j*27,.4,.5,false);label(['EARLIER GENERATIONS','SMOKE-FILLED CITY','LONDON, 1952'][j],x+183,277,17,P.paper,'center');}
 note('AN ORDINARY PART OF CITY LIFE FOR GENERATIONS');
}
function sources(noWeapon=false){
 T.diagramBase();
 const centers=[293,640,987];for(let j=0;j<3;j++){
  box(centers[j]-126,314,252,209,P.dark,.5,true);T.roof(centers[j]-104,504,207,107,.5,false);T.smoke(centers[j]+42,363,F+j*37,.4,.6,true);
  label(['DOMESTIC FIRES','FACTORIES','POWER STATIONS'][j],centers[j],564,20,P.paper,'center');
 }
 if(noWeapon){
  // Symbolic exclusion only; never an explosion, chemical formula or construction diagram.
  box(562,222,156,56,P.stone,.3,true);disk(552,250,26,P.stone,.3,1,true);seg([548,284],[728,210],P.red,6,.3);label('NOT A WEAPON',640,202,18,P.paper,'center');
 }else note('ORDINARY COMBUSTION SOURCES, SHARED AIR',234,P.paper,23);
}
function macro(which){
 T.droplets(F,['so2','so2-moisture','acid-formation'].includes(which));
 if(which==='soot'){
  for(let j=0;j<17;j++){const a=j*2.399,x=640+Math.cos(a)*Math.sqrt(j)*21,y=386+Math.sin(a)*Math.sqrt(j)*16;polygon([[x-10,y-6],[x-2,y-14],[x+12,y-3],[x+8,y+10],[x-8,y+8]],P.soot,.7,true);}
  note('ENLARGED SOOT CLUSTER · SCHEMATIC');
 }else if(which==='so2'){
  box(458,272,369,246,P.dark,.3,true,.95);disk(640,381,38,P.warm,.6,.85,true);disk(545,343,31,P.paper,.6,.75,true);disk(736,343,31,P.paper,.6,.75,true);seg([581,357],[603,367],P.stone,6,.6);seg([677,367],[701,357],P.stone,6,.6);label('S',640,392,26,P.dark,'center');label('O',545,353,24,P.dark,'center');label('O',736,353,24,P.dark,'center');
 }else if(which==='so2-moisture'){
  airPath([[200,285],[393,286],[520,338],[640,383]]);note('DISSOLUTION + AQUEOUS OXIDATION · SIMPLIFIED',230,P.paper,19);
 }else if(which==='acid-formation'){
  box(322,258,637,255,P.dark,.2,true,.9);label('SO2 + MOISTURE + OXIDATION',640,318,26,P.paper,'center');arrow(640,344,640,403,P.warm,.3,3);label('ACIDIC DROPLETS',640,461,35,P.warm,'center');
 }else if(which==='ordinary-vs-toxic'){
  box(190,256,392,271,P.dark,.3,true,.96);box(696,256,392,271,P.dark,.3,true,.96);
  ellipse(385,377,66,82,P.cold,.5,.6,true);ellipse(891,377,66,82,P.cold,.5,.6,true);
  for(let j=0;j<9;j++)disk(854+(j%3)*31,338+Math.floor(j/3)*31,4,P.soot,.5,.9,true);
  label('ORDINARY FOG',385,491,22,P.paper,'center');label('POLLUTED MIXTURE',891,491,22,P.warm,'center');
 }else if(which==='mixed')airPath([[222,390],[411,356],[637,391],[866,375]]);
}
function airTrap(mode){
 T.atmosphere(F,{normal:mode==='normal-rise'});
 if(mode==='cold-damp'){
  for(let j=0;j<13;j++){const x=145+j*80,y=405+(j%3)*31;ellipse(x,y,11,16,P.fog,.35,.32,true);disk(x,y,2,P.soot,.35,.8,true);}
 }else if(mode==='trapped-smoke'||mode==='lid'||mode==='winter-trap')airPath([[275,487],[275,423],[275,367],[438,356],[625,356]]);
 if(mode==='normal-rise'){
  for(let j=0;j<16;j++){const t=(F/95+j/16)%1;disk(199+j*58+Math.sin(t*4)*28,lerp(474,211,t),2.7,P.warm,.3,(1-t)*.8,true);}
 }
 if(mode==='not-nature-alone'){note('HUMAN EMISSIONS + STAGNANT WEATHER',235,P.paper,22);}
}
const recipes={
'morning':()=>{T.skyline(F,{fog:.26});label('A DECEMBER MORNING',950,221,20,P.paper,'center');},
'fog':()=>T.skyline(F,{fog:.74}),
'different':()=>visibility('different'),
'vanishing-street':()=>visibility('vanishing-street'),
'stalled-cars':()=>{T.street(F,{fog:.82,traffic:true});note('STATIONARY TRAFFIC IN DENSE FOG');},
 'train':rail,
'across-road':()=>visibility('across-road'),
'first-loss':()=>{T.hospital(F);box(837,536,55,11,P.red,.8,true);box(880,483,12,64,P.red,.8);seg([843,546],[838,606],P.stone,5,.8);seg([887,546],[893,606],P.stone,5,.8);},
'days-loss':days,
'question':()=>{T.street(F,{fog:.8});arc(640,422,83,-2.4+A,1.6+A,P.warm,2,.3,.45);},
'not-hidden':()=>{T.droplets(F);arc(640,388,136,0,Math.PI*2,P.warm,2,.3,.65);note('THE POLLUTION WAS IN THE AIR ITSELF');},
'poison':()=>macro('poison'),
'rewind':()=>{T.timeline(F);note('BACK TO 5 DECEMBER 1952',220,P.warm,32);arrow(916,602,361,602,P.warm,.2,3);},
'cold':()=>{T.hearth(F);T.person(432,590,1.12,.85);note('FROST AT THE WINDOW · A COLD HOME');},
'coal-home':()=>{T.hearth(F);airPath([[826,460],[826,384],[826,299],[826,194]]);},
'factory-running':()=>factory('factory-running'),
'power-coal':()=>factory('power-coal'),
'emitting-stacks':()=>factory('emitting-stacks'),
'normal-life':()=>shop(false),
'generations':generation,
'unnoticed':()=>shop(false),
 'trap-warning':()=>airTrap('trap-warning'),
'weather-system':()=>{T.weather(F);for(let j=0;j<4;j++){const x=759+j*89;arrow(x,532,x+lerp(45,9,A),532,P.warm,.2,2);}note('WINDLESS / STAGNANT CONDITIONS');},
'inversion-name':()=>airTrap('inversion-name'),
'normal-rise':()=>airTrap('normal-rise'),
'warm-over-cold':()=>airTrap('warm-over-cold'),
'lid':()=>airTrap('lid'),
'trapped-smoke':()=>airTrap('trapped-smoke'),
'cold-damp':()=>airTrap('cold-damp'),
'mixed':()=>macro('mixed'),
'monster':()=>{T.skyline(F,{fog:.92});note('A CITY COVERED IN DANGEROUS AIR');},
'thickening':()=>visibility('thickening'),
'few-metres':()=>visibility('few-metres'),
'abandoned':()=>{T.street(F,{fog:.7});polygon([[460,536],[504,496],[526,507],[485,555]],P.stone,.8,true);T.person(lerp(478,576,A),594,.85,.9,F/15);note('A DRIVER LEAVES THE CAR AT THE CURB');},
'bus-stop':()=>{T.street(F,{fog:.7,traffic:true});seg([1024,551],[1024,375],P.stone,4,.7);disk(1024,383,18,P.red,.7,.9,true);box(1000,420,48,37,P.paper,.7);note('BUS SERVICES DISRUPTED');},
'lost-way':()=>{T.street(F,{fog:.78});chain([[490,600],[616,578],[730,593]],P.stone,3,.8);T.person(lerp(565,611,A),592,.9,.85,F/17);note('FOLLOWING THE NEAR CURB FOR DIRECTION');},
'not-outside':()=>room('not-outside'),
'building-entry':()=>room('building-entry'),
'home-smog':()=>room('home-smog'),
 'theatre':theatre,
'hospital-smog':()=>ward('hospital-smog'),
 'cough':cough,
'breath-difficulty':()=>{T.lungs(F,true);airPath([[239,319],[504,327],[774,338],[871,398]]);},
'heart-risk':()=>heart(false),
'lung-risk':()=>{T.lungs(F);note('EXISTING LUNG CONDITIONS · GREATER VULNERABILITY');},
'soot':()=>macro('soot'),
'so2':()=>macro('so2'),
'so2-moisture':()=>macro('so2-moisture'),
'acid-formation':()=>macro('acid-formation'),
'ordinary-vs-toxic':()=>macro('ordinary-vs-toxic'),
'inhaling-mixture':()=>{T.lungs(F,true);airPath([[239,319],[504,327],[774,338],[871,398]]);},
'business-continues':()=>shop(true),
'hospital-arrivals':()=>ward('hospital-arrivals'),
'respiratory-loss':()=>{T.lungs(F);note('RESPIRATORY MORTALITY · NON-GRAPHIC SCHEMATIC');},
'cardiovascular-loss':()=>heart(true),
'animal-impact':()=>{T.cattle(F);for(let j=0;j<5;j++){seg([220+j*197,585],[220+j*197,479],P.stone,5,.8);};seg([180,527],[1140,527],P.stone,4,.8);},
'cattle-reported':()=>{T.cattle(F);label('REPORTED CATTLE EFFECTS',640,229,26,P.paper,'center');T.haze(F,.47,300);},
'weather-turn':()=>{T.skyline(F,{fog:.75});for(let j=0;j<6;j++)arrow(221+j*147,258,305+j*147,258,P.paper,.2,1.5);note('9 DECEMBER 1952 · CHANGING WEATHER');},
'fog-lifts':()=>{T.skyline(F,{fog:lerp(.75,.08,A)});},
'see-again':()=>visibility('see-again'),
'lasting-damage':()=>{days();note('THE HEALTH IMPACT DID NOT END WITH CLEAR SKIES',226,P.warm,20);},
'initial-estimate':()=>ledger('initial-estimate'),
'four-thousand':()=>ledger('four-thousand'),
'later-research':()=>ledger('later-research'),
'effects-continue':()=>{T.timeline(F,true);note('THE SKY CLEARED. THE EFFECTS CONTINUED.',221,P.paper,25);},
 'total-estimate':()=>ledger('total-estimate'),
 'reflect':()=>ledger('reflect'),
'five-days':()=>{T.timeline(F);seg([152,297],[686,297],P.warm,3,.2);note('5–9 DECEMBER · THE SMOG WINDOW',229,P.paper,23);},
'following-months':()=>{T.timeline(F,true);airPath([[740,423],[885,423],[1123,423]]);},
'confront':()=>{T.legislation();note('FROM A TOLERATED PROBLEM TO PUBLIC POLICY',584,P.red,19);},
'act-1956':()=>T.legislation(),
 'smoke-controls':cleanAreas,
'cleaner-homes':()=>{T.hearth(F);box(735,296,195,224,P.cold,.7,true,.98);label('CLEANER',831,376,23,P.paper,'center');label('HEATING',831,416,23,P.paper,'center');for(let j=0;j<4;j++)seg([758+j*42,448],[758+j*42,495],P.stone,3,.7);note('GRADUAL HOUSEHOLD CONVERSION');},
'cleaner-industry':()=>factory('cleaner-industry'),
'not-instant':()=>{T.cleaner(F);note('1956 → FOLLOWING YEARS',236,P.paper,28);},
'not-weapon':()=>sources(true),
'not-nature-alone':()=>airTrap('not-nature-alone'),
'ordinary-sources':()=>sources(false),
'many-fires':()=>{T.rooftops(F);for(let j=0;j<5;j++)box(139+j*247,528,22,29,P.warm,.7,false,.6);note('FIRES ACROSS AN ENTIRE CITY');},
'many-chimneys':()=>{T.rooftops(F);T.chimney(552,593,183,.9);T.smoke(552,402,F,.7,1,true);},
'accustomed':()=>shop(false),
'winter-trap':()=>airTrap('winter-trap'),
'normal-fog-recall':()=>T.skyline(F,{fog:.33}),
'final-disaster':()=>{T.skyline(F,{fog:.42});note('5–9 DECEMBER 1952 · THE GREAT SMOG',230,P.paper,26);}
};
function shop(question){
 T.street(F,{fog:.6,people:false});box(408,293,465,282,P.dark,.7,true);box(430,329,262,184,P.cold,.7);box(441,342,240,159,P.warm,.7,false,.2);
 for(let j=0;j<4;j++)box(465+j*55,449,29,33,P.paper,.7,false,.45);
 box(715,329,129,225,P.soot,.7);box(731,344,96,163,P.cold,.7);box(410,276,465,38,P.red,.7);
 label('SHOP',640,303,19,P.paper,'center');seg([427,519],[693,519],P.stone,5,.7);
 T.person(lerp(899,840,A),592,.95,.9,F/17);T.person(548,569,.8,.8,F/17);T.haze(F,.3,300);
 if(question)note('DAILY LIFE CONTINUED · THE FULL DANGER WAS UNCLEAR');
}
export const implementedModes=Object.freeze(Object.keys(recipes));
export function renderStory(s,frame,tools){
 T=tools;F=frame;S=s;U=clamp((frame-s.beatStartFrame)/Math.max(1,s.beatEndFrame-s.beatStartFrame-1));
 // Most illustrative actions resolve in ~1.1 seconds; short beats finish in 65% of their duration.
 A=smooth(Math.max(U/.65,elapsed()/1.1));
 const draw=recipes[s.mode];if(!draw)throw Error('Unimplemented story beat '+s.mode);draw();
 if(s.insertIndex>0){
  // The detail insert is an actual visible focus bracket, not just an extra numbered shot.
  const cx=640,cy=425,r=146;for(const [x,y,dx,dy] of [[cx-r,cy-r,1,1],[cx+r,cy-r,-1,1],[cx-r,cy+r,1,-1],[cx+r,cy+r,-1,-1]]){seg([x,y],[x+dx*27,y],P.warm,1.5,.2,.4);seg([x,y],[x,y+dy*27],P.warm,1.5,.2,.4);}
 }
}
