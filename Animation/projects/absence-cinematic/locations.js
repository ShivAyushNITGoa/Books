/* Additional story locations. Each is a separately drawn set, not a recolor of
 * the living room. The furniture anchors match the existing performer blocking.
 * All coordinates are in the same 540 × 960 logical stage as the original sets.
 */
const INK='#30292b';
function rect(c,x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function oval(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function line(c,x,y,X,Y,color=INK,width=3){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function poly(c,pts,color){c.fillStyle=color;c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();c.fill()}
function star(c,x,y,color='#e5c998'){oval(c,x,y,2,2,color);line(c,x-4,y,x+4,y,color,1);line(c,x,y-4,x,y+4,color,1)}
function ground(c,top,color){
 rect(c,0,top,540,960-top,color);line(c,0,top,540,top,'#332b2b',6);
 for(let x=-4;x<=4;x++)line(c,270,top,270+x*210,960,'#493b3488',1.5);
 for(let i=1;i<=6;i++){let t=i/6;line(c,0,top+t*t*(960-top),540,top+t*t*(960-top),'#56473d77',1.5)}
}
function skyline(c,base,colors){
 for(let i=0;i<9;i++){
  let x=i*67-20,h=105+(i%4)*28,w=59;
  rect(c,x,base-h,w,h,colors[i%colors.length]);
  rect(c,x+3,base-h-4,w-6,4,'#3d3436');
  for(let r=0;r<4;r++)for(let k=0;k<3;k++)rect(c,x+8+k*15,base-h+16+r*21,6,9,'#e8c38a55',1);
 }
}
function rail(c,y,color='#403739'){
 line(c,0,y,540,y,color,6);line(c,0,y+70,540,y+70,color,5);
 for(let x=8;x<540;x+=31){line(c,x,y,x,y+70,color,3);oval(c,x,y,2,2,'#c9ac7d')}
}
function chair(c,x){
 oval(c,x,777,51,7,'#211c1f55');
 rect(c,x-46,565,92,117,'#3b3030',9);rect(c,x-40,571,80,99,'#927263',6);
 for(let k=-1;k<=1;k++)line(c,x+k*20,578,x+k*20,660,'#d1b09533',1);
 rect(c,x-52,678,104,18,'#604a40',5);
 line(c,x-40,696,x-40,777,'#302a2a',7);line(c,x+40,696,x+40,777,'#302a2a',7);
}
function table(c){
 oval(c,270,690,105,20,'#4c3630');oval(c,270,685,101,15,'#b38a65');
 line(c,270,690,270,785,'#3c302e',11);oval(c,270,786,48,8,'#3c302e');
 for(const x of [235,305]){rect(c,x-9,666,18,20,'#e5d4b9',3);oval(c,x,666,9,2,'#9e7a62');}
}
function pairSeats(c){chair(c,132);chair(c,410);table(c)}
function plant(c,x,y,scale=1){
 rect(c,x-16*scale,y-28*scale,32*scale,28*scale,'#a37055',3);
 for(let i=-2;i<=2;i++){c.save();c.translate(x,y-27*scale);c.rotate(i*.29);oval(c,0,-22*scale,6*scale,25*scale,i%2?'#62765b':'#8e9a77');c.restore()}
}
function desk(c){
 oval(c,270,800,185,10,'#1d1c2055');
 for(const x of [100,440])line(c,x,687,x,800,'#3b3030',8);
 rect(c,85,679,370,15,'#49352f',5);rect(c,90,678,360,6,'#bd9972',3);
 rect(c,213,596,114,77,'#272b2d',4);rect(c,219,602,102,61,'#829993',2);
 for(let i=0;i<4;i++)line(c,230,614+i*9,300-(i%2)*14,614+i*9,'#cfdbbd77',2);
 rect(c,251,673,38,6,'#393535',1);
 rect(c,123,659,18,21,'#e5d4b9',3);plant(c,450,678,.5);
}
function rooftop(c){
 rect(c,0,0,540,960,'#8d7775');
 // Dusk skyline, stars and strings of lights create a distinct outdoor meal.
 oval(c,410,120,34,34,'#e8c99c');for(const [x,y] of [[70,110],[195,135],[300,80],[477,200]])star(c,x,y);
 skyline(c,460,['#685a5b','#786568','#66595c']);rail(c,486);
 for(const x of [25,515])line(c,x,70,x,525,'#433739',6);
 c.strokeStyle='#433739';c.lineWidth=3;c.beginPath();c.moveTo(25,80);c.quadraticCurveTo(270,180,515,80);c.stroke();
 for(let i=0;i<9;i++){let x=52+i*54,y=84+80*(1-Math.pow((x-270)/245,2));line(c,x,y,x,y+11,'#4d3b37',2);oval(c,x,y+15,4,5,'#e8c899');}
 ground(c,695,'#957760');pairSeats(c);plant(c,510,695,.9);
}
function garden(c){
 rect(c,0,0,540,960,'#b6a58d');oval(c,430,105,34,34,'#e3c695');
 // Pergola, foliage and flower boxes frame a daytime courtyard.
 for(const x of [24,515]){rect(c,x-6,90,12,515,'#705743',2);line(c,x-3,100,x-3,600,'#d3ae7a77',2)}
 for(let y=100;y<=180;y+=38)line(c,12,y,528,y,'#5b4538',8);
 for(let i=0;i<15;i++){let x=15+i*38;oval(c,x,190+(i%3)*8,25,35,i%2?'#718365':'#879375');oval(c,x+4,180,3,3,'#d7b18d');}
 rect(c,0,440,540,255,'#a19b7f');
 for(let i=0;i<7;i++){let x=i*95-15;oval(c,x,450,60,70,i%2?'#687a63':'#7d8d6e');rect(c,x-7,470,14,185,'#695347',3)}
 rect(c,0,598,540,26,'#5c5141');for(let i=0;i<20;i++){let x=i*29;oval(c,x,595,16,17,'#758465');oval(c,x+4,587,3,3,'#d3a381')}
 ground(c,695,'#aa9274');pairSeats(c);plant(c,510,695,.85);
}
function waterside(c){
 rect(c,0,0,540,960,'#a6aaa0');oval(c,410,120,34,34,'#e7d2ad');
 skyline(c,405,['#818585','#8b8d88','#797c7b']);
 rect(c,0,405,540,192,'#829998');
 for(let i=0;i<8;i++)line(c,20+(i%3)*40,425+i*19,220+(i%2)*140,425+i*19,'#c2c5ae66',2);
 // A low bridge and waterside lamps replace the indoor café walls.
 c.strokeStyle='#514e4b';c.lineWidth=8;c.beginPath();c.moveTo(-10,435);c.quadraticCurveTo(260,350,550,435);c.stroke();
 for(let x=10;x<540;x+=70)line(c,x,430,x,469,'#514e4b',3);rail(c,530,'#514b46');
 for(let x of [40,500]){line(c,x,350,x,650,'#393637',6);rect(c,x-13,334,26,24,'#413b39',3);rect(c,x-8,338,16,16,'#d8c092',2)}
 ground(c,695,'#9c8b77');pairSeats(c);plant(c,510,695,.75);
}
function sunroom(c){
 rect(c,0,0,540,960,'#a6917e');
 // Arched windows, greenery and a terracotta wall read as an indoor conservatory.
 rect(c,0,65,540,510,'#a37f6c');
 for(let x of [30,305]){
  rect(c,x,128,205,310,'#443632',8);rect(c,x+8,136,189,294,'#a8b2a1',4);
  oval(c,x+102,140,94,60,'#a8b2a1');line(c,x+102,140,x+102,431,'#54443b',6);
  line(c,x+8,300,x+197,300,'#54443b',5);
  for(let k=0;k<4;k++)oval(c,x+20+k*45,365,33,50,k%2?'#7b9275':'#91a184');
 }
 for(let x=12;x<540;x+=50)line(c,x,465,x+25,575,'#6b514144',2);
 ground(c,695,'#b08d72');pairSeats(c);plant(c,500,695,1.1);
}
function library(c){
 rect(c,0,0,540,960,'#51464a');
 rect(c,16,90,508,470,'#30292e',5);rect(c,24,98,492,454,'#69564e',3);
 for(let row=0;row<5;row++){
  const y=174+row*80;line(c,25,y,515,y,'#32292a',8);
  for(let col=0;col<22;col++){
   let x=31+col*22,h=35+((col+row)%4)*6;
   rect(c,x,y-h,17,h,['#9b785e','#7d8771','#aa9471','#6a7878'][col%4],1);
   line(c,x+3,y-h+5,x+14,y-h+5,'#d8c29a77',1);
  }
 }
 rect(c,206,180,128,189,'#332e2d',6);rect(c,213,187,114,175,'#d8c6a4',3);
 for(let i=0;i<5;i++)line(c,226,210+i*24,309-(i%2)*17,210+i*24,'#987e69',2);
 ground(c,695,'#866c57');desk(c);
}
function studio(c){
 rect(c,0,0,540,960,'#66696a');
 // Large drafting windows, work lights and pinned plans distinguish this office.
 for(let x of [22,292]){
  rect(c,x,105,226,288,'#303437',4);rect(c,x+7,112,212,274,'#a6b6aa',2);
  line(c,x+113,112,x+113,386,'#435153',5);line(c,x+7,260,x+219,260,'#435153',5);
  for(let k=0;k<5;k++)rect(c,x+10+k*44,333-(k%3)*22,36,52+(k%3)*22,'#8a9890');
 }
 for(let x of [100,435]){line(c,x,0,x,62,'#302c2d',4);oval(c,x,68,29,12,'#3a3331');oval(c,x,71,24,7,'#c09c70');}
 rect(c,162,420,220,120,'#444040',3);rect(c,169,427,206,106,'#ddd0b3',2);
 for(let i=0;i<5;i++)line(c,180,442+i*15,340-(i%2)*30,442+i*15,'#aa9681',2);
 ground(c,695,'#887665');desk(c);
}
function promenade(c){
 rect(c,0,0,540,960,'#b8a090');oval(c,405,140,35,35,'#e6c49b');
 skyline(c,390,['#8c7775','#9a827c','#817477']);rect(c,0,390,540,212,'#849b97');
 for(let i=0;i<7;i++)line(c,15+(i%3)*50,410+i*23,280+(i%2)*150,410+i*23,'#d5cdb399',2);
 rail(c,500,'#544c48');
 for(let x of [45,495]){line(c,x,300,x,670,'#514741',7);rect(c,x-13,285,26,21,'#554a41',3);rect(c,x-8,288,16,14,'#e4c99a',2)}
 rect(c,38,620,125,13,'#5a4438',3);rect(c,43,592,115,29,'#92725a',3);line(c,50,633,50,690,'#51433b',6);line(c,149,633,149,690,'#51433b',6);
 ground(c,695,'#b2a08b');plant(c,505,695,.65);
}

const SETS={rooftop,garden,waterside,sunroom,library,studio,promenade};
export function drawLocation(c,name){
 const painter=SETS[name];
 if(!painter)throw new Error(`Unknown location: ${name}`);
 painter(c);
}
export const LOCATION_NAMES=Object.freeze(Object.keys(SETS));
