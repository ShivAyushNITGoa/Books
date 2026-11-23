/* Hand-drawn, connected locations for the quiet-power story. The office,
 * meeting room and studio open onto the same corridor; its glass exit leads
 * to the courtyard. The home is a separate relationship setting. */
const P={ink:'#29272b',cream:'#e9d8bc',gold:'#c7a36e',wine:'#64434a',teal:'#53696a'};
function rect(c,x,y,w,h,col,r=0){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function oval(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function line(c,x,y,X,Y,col=P.ink,w=3){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function poly(c,pts,col){c.fillStyle=col;c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();c.fill()}
function panel(c,x,y,w,h,inside){rect(c,x,y,w,h,P.ink,5);rect(c,x+5,y+5,w-10,h-10,inside,2)}
function floor(c,color='#8c7461',top=695){
 rect(c,0,top,540,960-top,color);line(c,0,top,540,top,P.ink,6);line(c,0,top+5,540,top+5,'#d1ae8055',2);
 for(let i=-4;i<=4;i++)line(c,270,top,270+i*210,960,'#56473e88',1.5);
 for(let i=1;i<=7;i++){const p=i/7;line(c,0,top+p*p*(960-top),540,top+p*p*(960-top),'#59483d88',1.5)}
}
function ceiling(c,color){
 poly(c,[[0,0],[540,0],[492,90],[48,90]],'#29262a');poly(c,[[18,5],[522,5],[486,82],[54,82]],color);
 for(const x of [80,190,350,460])line(c,x,5,270+(x-270)*.76,82,'#30292b',5);
 line(c,47,90,493,90,'#c39c72',4);
}
function skyline(c,x,y,w,h){
 rect(c,x,y,w,h,'#aab1a3');oval(c,x+w*.72,y+h*.25,14,14,'#e2c59d');
 for(let i=0;i<6;i++){let xx=x+i*w/6,hh=32+(i%3)*18;rect(c,xx,y+h*.73-hh,w/6-2,hh,['#8f9992','#7d8c86','#9ba59a'][i%3]);for(let k=0;k<2;k++)rect(c,xx+5+k*10,y+h*.73-hh+10,4,7,'#e6d4ae77')}
 rect(c,x,y+h*.73,w,h*.27,'#77857b');
}
function window(c,x,y,w,h){panel(c,x,y,w,h,'#8ea49d');c.save();c.beginPath();c.rect(x+6,y+6,w-12,h-12);c.clip();skyline(c,x+6,y+6,w-12,h-12);c.restore();line(c,x+w/2,y+4,x+w/2,y+h-4,'#3d3836',6);line(c,x+4,y+h*.67,x+w-4,y+h*.67,'#3d3836',5)}
function plant(c,x,y,scale=1){rect(c,x-18*scale,y-34*scale,36*scale,34*scale,'#a87357',4);rect(c,x-20*scale,y-35*scale,40*scale,7*scale,'#c08e69',2);for(let i=-3;i<=3;i++){c.save();c.translate(x,y-34*scale);c.rotate(i*.23);oval(c,0,-25*scale,6*scale,28*scale,i%2?'#687e62':'#89997b');c.restore()}}
function clock(c,x,y){oval(c,x,y,24,24,P.ink);oval(c,x,y,20,20,'#d7c29b');line(c,x,y,x+8,y-5,'#51443d',2);line(c,x,y,x-4,y-12,'#51443d',2)}
function poster(c,x,y,w,h){panel(c,x,y,w,h,'#ddc9a5');for(let i=0;i<4;i++)line(c,x+12,y+18+i*13,x+w-12-(i%2)*15,y+18+i*13,'#a99077',2)}
function mug(c,x,y){rect(c,x-9,y-18,18,18,'#e9d9bb',3);oval(c,x,y-18,8,2,'#a78568');c.strokeStyle='#e9d9bb';c.lineWidth=3;c.beginPath();c.arc(x+10,y-9,5,-1.5,1.5);c.stroke()}
function chair(c,x,y=710){
 rect(c,x-40,y-130,80,110,'#443638',8);rect(c,x-34,y-124,68,96,'#927668',5);rect(c,x-47,y-20,94,20,'#614b43',5);
 line(c,x-37,y,x-37,y+65,'#3d3030',7);line(c,x+37,y,x+37,y+65,'#3d3030',7);
}
function table(c,x=270,y=685,w=260){
 oval(c,x,y+110,w*.48,8,'#1b181a55');line(c,x-w*.4,y+8,x-w*.4,y+109,'#3c3030',8);line(c,x+w*.4,y+8,x+w*.4,y+109,'#3c3030',8);
 rect(c,x-w/2,y,w,14,'#443430',5);rect(c,x-w/2+4,y-3,w-8,7,'#b18e6c',3);
}
function office(c){
 rect(c,0,0,540,960,'#526264');ceiling(c,'#6e7671');window(c,30,135,185,225);window(c,320,135,185,225);
 poster(c,225,160,90,120);clock(c,270,330);
 // A single architectural stripe reappears in all connected work locations.
 line(c,0,470,540,470,'#c8a36d',5);line(c,0,478,540,478,'#303333',4);
 panel(c,35,500,145,115,'#89998d');for(let i=0;i<4;i++)line(c,48,518+i*22,165,518+i*22,'#c9d3b855',2);
 panel(c,361,500,142,115,'#856e5c');for(let i=0;i<5;i++)rect(c,372+i*23,543-(i%2)*10,18,61+(i%2)*10,['#b68e69','#7f937e','#c4a576'][i%3],2);
 floor(c);chair(c,150);chair(c,390);table(c,270,685,210);mug(c,230,685);mug(c,310,685);plant(c,510,695,.7);
}
function meeting(c){
 rect(c,0,0,540,960,'#63545a');ceiling(c,'#81716e');window(c,40,150,150,210);panel(c,238,140,262,270,'#d9d3bb');
 // Visible project problem and a pathway toward a solution, with no invented words.
 rect(c,258,165,64,54,'#b57766',3);line(c,270,178,310,204,'#ead2b4',3);line(c,310,178,270,204,'#ead2b4',3);
 line(c,334,193,363,193,'#ac8968',4);poly(c,[[363,185],[378,193],[363,201]],'#ac8968');
 rect(c,391,164,78,54,'#819787',3);line(c,405,194,419,206,'#e7d9ba',4);line(c,419,206,457,177,'#e7d9ba',4);
 for(let i=0;i<3;i++)line(c,257,245+i*25,461-(i%2)*30,245+i*25,'#a49d8a',2);
 line(c,0,460,540,460,'#c8a36d',5);poster(c,35,460,150,155);floor(c,'#8a7465');
 chair(c,155);chair(c,385);table(c,270,685,270);mug(c,215,685);mug(c,315,685);plant(c,508,695,.75);
}
function corridor(c){
 rect(c,0,0,540,960,'#697579');
 poly(c,[[0,50],[125,126],[125,660],[0,710]],'#45575a');poly(c,[[540,50],[415,126],[415,660],[540,710]],'#3c4d51');
 poly(c,[[0,0],[540,0],[415,126],[125,126]],'#3a4548');line(c,0,50,125,126,'#c5a475',4);line(c,540,50,415,126,'#c5a475',4);
 for(let i=0;i<4;i++){let y=170+i*105;line(c,0,y,125,y+16,'#bd9e7055',2);line(c,415,y+16,540,y,'#bd9e7055',2)}
 panel(c,160,160,220,370,'#9bb2aa');window(c,173,174,194,322);
 panel(c,13,260,87,260,'#856d5b');panel(c,440,260,87,260,'#786b60');
 line(c,0,490,125,510,'#c8a36d',5);line(c,415,510,540,490,'#c8a36d',5);
 floor(c,'#93806a',660);poly(c,[[249,660],[291,660],[348,960],[192,960]],'#d3ae7777');plant(c,503,655,.55);
}
function studio(c){
 rect(c,0,0,540,960,'#6a6665');ceiling(c,'#8b8177');window(c,28,125,210,240);panel(c,300,140,200,215,'#ded2b7');
 for(let i=0;i<4;i++)line(c,315,165+i*35,472-(i%2)*30,165+i*35,'#a49682',2);
 rect(c,36,425,180,110,'#3b3535',3);rect(c,44,433,164,94,'#a99880',2);for(let i=0;i<4;i++)line(c,56,449+i*18,196,449+i*18,'#dfc7a288',2);
 line(c,0,470,540,470,'#c8a36d',5);floor(c,'#8c7562');table(c,270,685,340);mug(c,140,685);plant(c,475,685,.6);
 panel(c,212,592,116,79,'#97aaa0');for(let i=0;i<3;i++)line(c,225,608+i*13,312-(i%2)*20,608+i*13,'#dbe3c288',2);
}
function atrium(c){
 rect(c,0,0,540,960,'#697b77');ceiling(c,'#99a49a');window(c,25,110,210,310);window(c,305,110,210,310);
 line(c,0,470,540,470,'#c8a36d',5);rect(c,35,492,470,100,'#52655d',5);
 for(let i=0;i<15;i++){let x=40+i*33;oval(c,x,500,26,40,i%2?'#758c6e':'#91a17d');oval(c,x+5,494,3,3,'#d2ad83')}
 floor(c,'#a49076');plant(c,40,695,.75);plant(c,500,695,.75);
}
function home(c){
 rect(c,0,0,540,960,'#694b50');ceiling(c,'#84645e');window(c,35,135,180,210);poster(c,330,145,150,100);clock(c,268,195);
 line(c,0,460,540,460,'#b99070',5);panel(c,340,295,150,90,'#927966');
 floor(c,'#94745e');oval(c,270,785,202,42,'#6b4d45');oval(c,270,785,185,31,'#ae8d70');
 rect(c,78,545,384,120,'#3b3030',17);rect(c,85,552,370,99,'#9d7b68',13);rect(c,70,638,400,35,'#634c43',9);
 table(c,270,770,175);mug(c,240,770);plant(c,505,695,.7);
}
function courtyard(c){
 rect(c,0,0,540,960,'#b3a18f');oval(c,410,120,36,36,'#ead0a4');
 // The same gold stripe across the glass building identifies the office exit.
 panel(c,30,205,245,356,'#849b96');for(let x=58;x<255;x+=54)line(c,x,220,x,550,'#c5d2bc77',3);line(c,35,420,270,420,'#c8a36d',5);
 for(let i=0;i<5;i++){let x=290+i*60;rect(c,x,370-(i%3)*35,48,185+(i%3)*35,['#918781','#a0988b','#7f8983'][i%3]);for(let j=0;j<3;j++)rect(c,x+10+j*11,400-(i%3)*35,5,9,'#e2d1b088')}
 for(let x of [30,470]){rect(c,x-6,395,12,200,'#69584c',3);for(let k=-1;k<=1;k++)oval(c,x+k*22,405-(k%2)*20,35,55,k%2?'#74896d':'#899a7a')}
 rect(c,310,594,154,24,'#664f3f',3);rect(c,315,565,144,30,'#97745b',3);line(c,323,618,323,680,'#55473d',6);line(c,450,618,450,680,'#55473d',6);
 floor(c,'#ae9a80');plant(c,510,695,.55);
}
const SETS={office,meeting,corridor,studio,atrium,home,courtyard};
export const LOCATION_NAMES=Object.freeze(Object.keys(SETS));
export function drawSet(c,name){const fn=SETS[name];if(!fn)throw Error('Unknown location: '+name);fn(c)}
