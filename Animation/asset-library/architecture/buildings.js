import * as THREE from '../../engine/vendor/three.module.js';
const COLORS={wall:0xd9ceba,white:0xeae5d7,sand:0xc6a678,timber:0x8b7152,stone:0x99968c,metal:0x9ca9a5,roof:0x985d50,dark:0x394c44,green:0x477853,blue:0x508c9a,red:0xb35746,glass:0x8ab9bc,wood:0xad8a61,gold:0xdcb975};
const material=(color)=>new THREE.MeshStandardMaterial({color:COLORS[color]??color,roughness:.9,flatShading:true});
const box=(root,mat,x,y,z,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);root.add(m);return m;};
const HOME_DESIGNS=Object.freeze([
{id:'blue-gable',wall:'white',roof:'blue',accent:'blue',roofShape:'gable'},
{id:'timber-frame',wall:'wall',roof:'roof',accent:'timber',roofShape:'gable'},
{id:'brick-chimney',wall:'red',roof:'dark',accent:'stone',roofShape:'gable'},
{id:'sun-porch',wall:'sand',roof:'roof',accent:'gold',roofShape:'hip'},
{id:'garden-farmhouse',wall:'white',roof:'green',accent:'green',roofShape:'gable'},
{id:'glasshouse',wall:'green',roof:'metal',accent:'glass',roofShape:'shed'},
{id:'harbour-house',wall:'blue',roof:'dark',accent:'white',roofShape:'gable'},
{id:'artisan-home',wall:'red',roof:'red',accent:'gold',roofShape:'hip'},
{id:'stone-tower',wall:'stone',roof:'dark',accent:'white',roofShape:'gable'},
{id:'moss-roof',wall:'timber',roof:'green',accent:'gold',roofShape:'shed'}
]);
/** Parametric low-poly building shell. Styles: cottage, industrial, civic, warehouse. */
export function createBuilding(parent,{style='cottage',design=null,width=12,depth=10,height=5,wallColor=null,roofColor=null,trimColor=null,doorWidth=1.5,windows=true,porch=false,interior=false}={}){
 if(!['cottage','industrial','civic','warehouse'].includes(style))throw new Error('Unsupported building style');
 if(!(width>2&&depth>2&&height>2&&doorWidth>0&&doorWidth<width*.7))throw new Error('Invalid building dimensions');
 const preset=design?HOME_DESIGNS.find(x=>x.id===design):null;if(design&&!preset)throw new Error('Unknown house design');
 const root=new THREE.Group();root.name='Reusable '+style+' building';parent.add(root);
 const mats={wall:material(wallColor??preset?.wall??(style==='industrial'?'stone':'white')),roof:material(roofColor??preset?.roof??'roof'),trim:material(trimColor??preset?.accent??'timber'),glass:material('glass'),wood:material('wood'),dark:material('dark')};
 const t=.24,front=depth/2,side=width/2,piece=(width-doorWidth)/2;
 box(root,mats.wall,-side+t/2,height/2,0,t,height,depth);box(root,mats.wall,side-t/2,height/2,0,t,height,depth);box(root,mats.wall,0,height/2,-depth/2+t/2,width,height,t);
 box(root,mats.wall,-(doorWidth+piece)/2,height/2,front,piece,height,t);box(root,mats.wall,(doorWidth+piece)/2,height/2,front,piece,height,t);
 box(root,mats.wall,0,height-.55,front,doorWidth,1.1,t);
 if(preset?.roofShape==='gable'||(!preset&&style==='cottage')){const shape=new THREE.Shape();shape.moveTo(-side,0);shape.lineTo(0,height*.48);shape.lineTo(side,0);shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:depth+.6,bevelEnabled:false});geo.translate(0,height,(-depth-.6)/2);const roof=new THREE.Mesh(geo,mats.roof);root.add(roof);}
 else{box(root,mats.roof,0,height+.25,0,width+.5,.45,depth+.5);if(preset?.roofShape==='shed'){const roof=root.children[root.children.length-1];roof.rotation.z=.12;}}
 box(root,mats.trim,0,height,0,width+.2,.18,depth+.2);
 box(root,mats.wood,0,.08,0,width-.3,.16,depth-.3);
 if(windows){for(const x of[-width*.28,width*.28]){box(root,mats.trim,x,height*.58,front+.08,width*.18,height*.24,.16);box(root,mats.glass,x,height*.58,front+.17,width*.14,height*.19,.06);}}
 box(root,mats.wood,-doorWidth/2-.1,2,front+.12,.16,4,.18);box(root,mats.wood,doorWidth/2+.1,2,front+.12,.16,4,.18);
 if(style==='industrial'||style==='warehouse'){for(const x of[-width*.3,width*.3]){box(root,mats.dark,x,1.5,0,width*.18,2.8,depth*.5);box(root,mats.trim,x,3,0,width*.2,.2,depth*.52);}if(style==='industrial'){const chimney= new THREE.Mesh(new THREE.CylinderGeometry(.35,.5,Math.max(2,height*.8),8),mats.dark);chimney.position.set(-width*.36,height+height*.4,-depth*.2);root.add(chimney);}}
 if(style==='civic'){box(root,mats.trim,0,height+.8,front+.12,width*.4,.7,.2);}
 if(porch){box(root,mats.wood,0,.18,front+1.1,doorWidth+1.2,.2,2.2);for(const x of[-doorWidth*.55,doorWidth*.55])box(root,mats.trim,x,1.2,front+2,.14,2.4,.14);}
 if(interior){const table=box(root,mats.wood,0,.9,0,Math.min(3,width*.35),.18,Math.min(2,depth*.3));for(const x of[-1,1])for(const z of[-.6,.6])box(root,mats.trim,x,.45,z,.12,.9,.12);}
 return{root,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());Object.values(mats).forEach(m=>m.dispose());}};
}
export const BUILDING_DESIGNS=HOME_DESIGNS;
