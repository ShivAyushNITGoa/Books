import * as THREE from '../../engine/vendor/three.module.js';
export const SERVICE_BUILDING_STYLES=Object.freeze(['school','hospital','market','library','shop','cafe','factory','workshop','warehouse']);
const mat=(color,roughness=.88)=>new THREE.MeshStandardMaterial({color,roughness,flatShading:true});
/** Modular public/commercial interiors, adapted from the Planet World building family. */
export function createServiceBuilding(parent,{style='school',width=18,depth=14,height=7,doorWidth=3.2,wallColor=0xe6e1d0,roofColor=0x895d50,trimColor=0x705b46,glassColor=0x8ab9bc,interior=true}={}){
 if(!SERVICE_BUILDING_STYLES.includes(style))throw new Error('Unsupported service-building style');
 if(![width,depth,height,doorWidth].every(Number.isFinite)||width<6||depth<6||height<3||doorWidth<=0||doorWidth>=width*.55)throw new Error('Invalid service-building dimensions');
 const root=new THREE.Group();root.name='Reusable '+style+' building';parent.add(root);
 const wall=mat(wallColor),roof=mat(roofColor),trim=mat(trimColor),glass=mat(glassColor,.28),wood=mat(0x96734f),dark=mat(0x34443f),paper=mat(0xe9e0c8),accent=mat(style==='hospital'?0xb84f42:0x668b75);
 const box=(m,x,y,z,w,h,d)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);root.add(o);return o;};
 const t=.28,front=depth/2,side=width/2,piece=(width-doorWidth)/2;
 box(wall,-side+t/2,height/2,0,t,height,depth);box(wall,side-t/2,height/2,0,t,height,depth);box(wall,0,height/2,-depth/2+t/2,width,height,t);
 box(wall,-(doorWidth+piece)/2,height/2,front,piece,height,t);box(wall,(doorWidth+piece)/2,height/2,front,piece,height,t);
 box(wall,0,height-.5,front,doorWidth,1,t);box(wood,0,.08,0,width-.4,.16,depth-.4);
 if(['cafe','shop','factory','workshop','warehouse'].includes(style))box(roof,0,height+.28,0,width+.6,.5,depth+.6);
 else {const shape=new THREE.Shape();shape.moveTo(-side,0);shape.lineTo(0,height*.42);shape.lineTo(side,0);shape.closePath();const g=new THREE.ExtrudeGeometry(shape,{depth:depth+.5,bevelEnabled:false});g.translate(0,height,-(depth+.5)/2);root.add(new THREE.Mesh(g,roof));}
 box(trim,0,height,0,width+.25,.18,depth+.25);
 for(const x of[-width*.3,width*.3]){box(trim,x,height*.58,front+.08,width*.18,height*.25,.16);box(glass,x,height*.58,front+.17,width*.14,height*.2,.06);}
 if(interior){
  const table=(x,z,w=2.8,d=1.6)=>{box(wood,x,.85,z,w,.18,d);for(const dx of[-w*.38,w*.38])for(const dz of[-d*.34,d*.34])box(trim,x+dx,.43,z+dz,.12,.84,.12);};
  const shelf=(x,z)=>{box(wood,x,1.65,z,1.8,3.3,.55);for(let y=.75;y<3;y+=.8)box(trim,x,y,z+.3,1.65,.07,.08);};
  if(style==='school'){box(dark,0,2.4,-depth*.43,width*.42,1.8,.12);for(const z of[-depth*.18,0,depth*.18]){table(-width*.25,z,2.4,1.4);table(width*.25,z,2.4,1.4);}}
  else if(style==='hospital'){for(const x of[-width*.28,width*.28])for(const z of[-depth*.18,depth*.18]){box(wood,x,.45,z,2.3,.5,3);box(paper,x,.8,z,2.2,.2,2.9);box(accent,x,.94,z+.45,2.1,.08,2);}}
  else if(style==='market'||style==='shop'){for(const x of[-width*.3,width*.3]){box(wood,x,1.25,0,2.1,2.5,depth*.58);for(let y=.65;y<2.5;y+=.8)box(accent,x,y,0,1.9,.12,depth*.55);}shelf(0,-depth*.35);}
  else if(style==='library'){for(const x of[-width*.3,width*.3])for(const z of[-depth*.22,depth*.2])shelf(x,z);table(0,0,4,2);}
  else if(style==='cafe'){table(-width*.25,0,3,2);table(width*.25,0,3,2);}
  else {for(const x of[-width*.3,width*.3]){box(dark,x,1.3,0,3,2.6,depth*.52);for(let z=-depth*.2;z<depth*.3;z+=1.5)box(trim,x,2.7,z,2.8,.16,.16);}}
 }
 if(style==='factory'){box(trim,-width*.34,height+1.5,-depth*.15,1.2,2.5,1.2);box(dark,-width*.34,height+2.85,-depth*.15,1.5,.2,1.5);}
 return {root,style,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[wall,roof,trim,glass,wood,dark,paper,accent])m.dispose();}};
}
