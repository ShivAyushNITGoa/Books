// R07: a connected city in depth, not another stretched strip. Permanent
// cutaway corridor remains clear; no camera-dependent geometry hiding or LOD.
import {THREE,C,mat,group,box,ball,tube,segment,ring,label,batch} from './three-kit.js';
export const CITY_EXTENT={minX:-96,maxX:128,minZ:-78,maxZ:44,width:224,depth:122,canal:[14,22],inspectionCorridor:[2.4,12]};
function section(root,name){const g=group(root);g.name=name;return g;}
function obstacle(list,name,min,max){list.push({name,box:new THREE.Box3(new THREE.Vector3(...min),new THREE.Vector3(...max))});}
function tree(g,x,z,size=1){tube(g,C.wood,[x,.85*size,z],.09*size,1.7*size);ball(g,0x64816a,[x,2*size,z],[.72*size,.88*size,.70*size]);ball(g,0x7a936e,[x+.35*size,1.9*size,z+.13*size],[.46*size,.56*size,.5*size]);}
function house(g,x,z,h,color){
 box(g,color,[x,h/2,z],[4,h,4]);box(g,C.stone,[x,.12,z],[4.2,.24,4.2]);box(g,C.iron,[x,h+.1,z],[4.3,.2,4.3]);box(g,C.brick,[x+1,h+.55,z-.8],[.35,.9,.45]);
 for(let y=1.3;y<h-.3;y+=1.35)for(const dx of[-1.2,0,1.2]){box(g,C.ink,[x+dx,y,z+2.025],[.65,.88,.04]);box(g,C.glass,[x+dx,y,z+2.055],[.48,.70,.02]);box(g,C.cream,[x+dx,y-.46,z+2.12],[.81,.08,.22]);}
 box(g,C.wood,[x,.9,z+2.06],[.9,1.8,.08]);box(g,C.cream,[x,1.9,z+2.2],[1.2,.10,.55]);
}
export function expandCity(root,obstacles){
 const extension=section(root,'r07-expanded-city'),regions=[],bridges=[];
 // Non-overlapping slabs: do not put coplanar ground over the old 160-unit strip.
 for(let x=-96;x<128;x+=16){const g=section(extension,'outer-ground-'+x),end=Math.min(128,x+16),cx=(x+end)/2;
  for(const [a,b]of[[-78,-16],[12,14],[22,44]])box(g,C.stone,[cx,-.28,(a+b)/2],[end-x,.56,b-a]);
  // Fill only the lateral extensions of the original road slab.
  for(const [a,b]of [[x,Math.min(end,-65)],[Math.max(x,95),end]])if(b>a)box(g,C.stone,[(a+b)/2,-.28,-6.8],[b-a,.56,18.4]);
  box(g,0x628d91,[cx,-.32,18],[end-x,.035,8]);
  for(const z of[13.8,22.2]){box(g,C.stone,[cx,-.16,z],[end-x,.82,.35]);box(g,C.wood,[cx,.34,z],[end-x,.10,.50]);}
  for(const z of[-19,-42,-65]){box(g,C.iron,[cx,.04,z],[end-x,.08,3.6]);for(const side of[-1,1])box(g,C.cream,[cx,.10,z+side*2.0],[end-x,.20,.4]);}
  batch(g);regions.push(g);
 }
 // Cross streets connect the three new rear streets to the existing main road.
 for(const x of[-76,-56,-12,12,36,60,90,112]){const g=section(extension,'cross-street-'+x);box(g,C.iron,[x,.06,-32],[3.3,.12,61]);for(let z=-60;z<0;z+=2.2)box(g,C.cream,[x,.125,z],[.04,.008,.7]);batch(g);}
 for(let row=0;row<3;row++)for(let col=0;col<12;col++){
  const x=-87+col*18,z=-29-row*23,g=section(extension,'rear-block-'+row+'-'+col),h=5.2+(col+row)%4*1.2;
  house(g,x,z,h,[C.brick,C.wall,0x8fa79d,0xb6997b][(row+col)%4]);house(g,x+5.3,z,h-.7,[0xab8066,0xbcb69b,0x9cafb1][col%3]);
  if(col%3===0)label(g,['RELIURE','MARCHÉ','ATELIER','POSTES'][col%4],[x,2.0,z+2.1],3,.32);
  for(const xx of[x-3.8,x+9])tree(g,xx,z+3.3,.8);
  obstacle(obstacles,'rear block '+row+'/'+col,[x-2.2,0,z-2.2],[x+7.5,h+1.2,z+2.3]);batch(g);regions.push(g);
 }
 // Main street extensions at both ends are physical road, not just background.
 for(const [a,b]of[[-96,-65],[95,128]]){const g=section(extension,'extended-main-road-'+a);box(g,C.iron,[(a+b)/2,.075,.45],[b-a,.15,2.7]);for(let x=a+1;x<b;x+=1.4)box(g,C.cream,[x,.154,.45],[.5,.008,.035]);batch(g);}
 // Pedestrian/service bridges span both the fixed inspection trench and canal.
 // Their real decks/rails remain opaque; camera collision bounds stay active.
 for(const x of[-52,32,88]){
  const g=section(extension,'bridge-'+x);box(g,C.stone,[x,.20,13.2],[3.6,.40,21.6]);
  for(const dx of[-1.65,1.65]){segment(g,C.iron,[x+dx,1.12,2.5],[x+dx,1.12,24],.035);for(let z=2.8;z<24;z+=1.0)segment(g,C.iron,[x+dx,.4,z],[x+dx,1.12,z],.022);}
  for(const z of[4,10,13,23])for(const dx of[-1.2,1.2])box(g,C.brick,[x+dx,-1.6,z],[.50,3.2,.70]);
  label(g,'CANAL CROSSING',[x,.52,24.04],3.1,.22);obstacle(obstacles,'bridge deck '+x,[x-1.8,0,2.4],[x+1.8,.4,24]);batch(g);bridges.push(g);
 }
 const park=section(extension,'r07-riverfront-park');
 for(let x=-89;x<125;x+=9){tree(park,x,29,1.1);tree(park,x+3.5,39,.85);for(const zz of[25,34]){box(park,C.woodTop,[x,.52,zz],[1.6,.10,.55]);for(const dx of[-.6,.6])box(park,C.iron,[x+dx,.26,zz],[.08,.52,.43]);box(park,C.woodTop,[x,.88,zz-.25],[1.6,.6,.06]);}}
 box(park,0x81966e,[16,.015,36],[224,.03,15]);label(park,'CANAL PROMENADE / ILLUSTRATIVE CITY',[12,.55,24.2],7,.3);batch(park);
 const freight=section(extension,'r07-freight-yard');
 for(let x=98;x<122;x+=4){box(freight,C.wood,[x,.75,-11],[2,1.5,1.7]);for(const dx of[-.7,.7])box(freight,C.iron,[x+dx,.75,-10.13],[.07,1.5,.025]);}
 for(const z of[-14.1,-13.3])segment(freight,C.iron,[96,.11,z],[126,.11,z],.035);for(let x=96;x<127;x+=.7)box(freight,C.wood,[x,.055,-13.7],[.14,.09,1.4]);
 label(freight,'LOCAL FREIGHT / NO INTERCITY TUBE LINK',[110,2.5,-11],12,.45);batch(freight);
 // Inspection corridor below the cut front is a deliberately modeled service
 // viewing trench, not a camera-dependent hole in a complete city slab.
 const trench=section(extension,'r07-section-trench');box(trench,C.stone,[16,-3.9,7.85],[224,.20,8.3]);for(let x=-92;x<128;x+=8){box(trench,C.iron,[x,-3.75,9.6],[.45,.10,.45]);}batch(trench);
 return {root:extension,regions,bridges,park,freight,trench,extent:CITY_EXTENT};
}
