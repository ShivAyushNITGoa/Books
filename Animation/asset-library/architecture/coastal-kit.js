import * as THREE from '../../engine/vendor/three.module.js';
const mat=(color,roughness=.9)=>new THREE.MeshStandardMaterial({color,roughness,flatShading:true});
function box(parent,material,x,y,z,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);parent.add(m);return m;}
/** Modular low-poly coastal house with optional gable roof, doorway, windows and porch. */
export function createCoastalHouse(parent,{width=10,depth=8,height=4,wallColor=0xc8b99f,roofColor=0x895e4c,trimColor=0x806348,glassColor=0x6b929b,doorWidth=1.5,porch=true}={}){
 if(!(width>2&&depth>2&&height>2&&doorWidth>0&&doorWidth<width*.7))throw new Error('Invalid coastal house dimensions');
 const root=new THREE.Group();root.name='Low-poly coastal house';parent.add(root);
 const wall=mat(wallColor),roof=mat(roofColor),trim=mat(trimColor),glass=mat(glassColor,.4),floor=mat(0x8b755a);
 const t=.24,front=depth/2,side=width/2,piece=(width-doorWidth)/2;
 box(root,floor,0,.06,0,width-.25,.12,depth-.25);
 box(root,wall,-side+t/2,height/2,0,t,height,depth);box(root,wall,side-t/2,height/2,0,t,height,depth);box(root,wall,0,height/2,-depth/2+t/2,width,height,t);
 box(root,wall,-(doorWidth+piece)/2,height/2,front,piece,height,t);box(root,wall,(doorWidth+piece)/2,height/2,front,piece,height,t);
 box(root,wall,0,(height+height*.55)/2,front,doorWidth,height*.45,t);
 // Gable roof: two broad sloped panels, ridge parallel to the house depth.
 const panel=(sideSign)=>{const geo=new THREE.BoxGeometry(width*.58,.22,depth+1);const m=new THREE.Mesh(geo,roof);m.position.set(sideSign*width*.25,height+height*.28,0);m.rotation.z=sideSign*-.48;root.add(m);};panel(-1);panel(1);
 box(root,trim,0,height,0,width+.25,.18,depth+.25);
 for(const x of [-width*.28,width*.28]){box(root,trim,x,height*.62,front+.02,width*.2,height*.25,.12);box(root,glass,x,height*.62,front+.1,width*.16,height*.2,.06);}
 box(root,trim,-doorWidth/2-.09,height*.48,front+.08,.12,height*.96,.14);box(root,trim,doorWidth/2+.09,height*.48,front+.08,.12,height*.96,.14);
 if(porch){box(root,trim,0,.18,front+1.1,doorWidth+1.2,.2,2.2);for(const x of [-doorWidth*.55,doorWidth*.55])box(root,trim,x,1.2,front+2,.14,2.4,.14);}
 return{root,dispose(){root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();});for(const m of[wall,roof,trim,glass,floor])m.dispose();}};
}
/** Straight timber pier with deck boards, piles and optional simple rails. */
export function createTimberPier(parent,{length=40,width=5,deckHeight=2,pileSpacing=4,railHeight=1,rails=true,woodColor=0x94704d}={}){
 if(!(length>0&&width>0&&pileSpacing>0))throw new Error('Pier dimensions must be positive');
 const root=new THREE.Group();root.name='Timber pier';parent.add(root);const wood=mat(woodColor),dark=mat(0x584735);
 box(root,wood,0,deckHeight,0,length,.28,width);
 const count=Math.ceil(length/pileSpacing);
 for(let i=0;i<=count;i++){const x=-length/2+length*i/count;for(const z of[-width*.43,width*.43]){box(root,dark,x,deckHeight-1.6,z,.22,3.2,.22);if(rails){box(root,wood,x,deckHeight+railHeight/2,z,.12,railHeight,.12);}}}
 if(rails)for(const z of[-width*.43,width*.43])box(root,wood,0,deckHeight+railHeight,z,length,.12,.12);
 return{root,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());wood.dispose();dark.dispose();}};
}
/** Compact low-poly utility vehicle. Local forward axis is +Z. */
export function createLowPolyCar(parent,{bodyColor=0xb35b45,glassColor=0x83aeb5,wheelColor=0x293332,scale=1}={}){
 const root=new THREE.Group();root.name='Low-poly car';root.scale.setScalar(scale);parent.add(root);
 const body=mat(bodyColor,.65),glass=mat(glassColor,.35),rubber=mat(wheelColor,1);
 box(root,body,0,.75,0,2, .8,4);box(root,glass,0,1.35,-.1,1.7,.65,2.1);
 for(const x of[-1,1])for(const z of[-1.25,1.25]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.22,10),rubber);w.rotation.z=Math.PI/2;w.position.set(x,.42,z);root.add(w);}
 return{root,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());body.dispose();glass.dispose();rubber.dispose();}};
}
