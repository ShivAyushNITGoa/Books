import {T,group,box,ball,segment,batch,material} from '../compat/carrington/common.js';
/** Full room shell; cameras live inside it, never a wall-less exhibit. */
export function room(parent,{width=14,depth=12,height=5.8,color=0xd1c5a6}={}){
 const root=group(parent),fixed=group(root);
 box(fixed,0xaca48b,[0,-.12,0],[width,.24,depth]);
 box(fixed,color,[0,height/2,depth/2],[width+.3,height,.25]);
 box(fixed,color,[-width/2,height/2,0],[.25,height,depth]);
 box(fixed,color,[width/2,height/2,0],[.25,height,depth]);
 // Front shell has large real window openings and a full lintel/sill.
 box(fixed,color,[0,.6,-depth/2],[width,1.2,.25]);box(fixed,color,[0,4.9,-depth/2],[width,1.8,.25]);
 for(const x of [-width/2,-2.4,2.4,width/2])box(fixed,color,[x,2.75,-depth/2],[.3,3.1,.25]);
 box(fixed,0xb4ae97,[0,height+.12,0],[width+.3,.24,depth+.3]);
 for(const x of [-4.7,0,4.7]){box(fixed,0x6b827e,[x,1.5,-depth/2+.15],[4.35,.12,.35]);for(const y of [2.3,3.6])box(fixed,0x8e9a88,[x,y,-depth/2+.02],[4.35,.065,.09]);}
 for(const z of [-4,0,4]){box(fixed,0x747e70,[0,5.55,z],[width,.17,.16]);box(fixed,0xe4dfc2,[0,5.37,z],[2.3,.08,.5]);}
 for(let i=0;i<12;i++)box(fixed,0x9c967d,[-6.4+i*1.15,.015,0],[.025,.02,depth]);
 batch(fixed);return root;
}
export function table(parent,x,z,{width=4,depth=1.7,height=1.2}={}){
 const g=group(parent,[x,0,z]);box(g,0x8c7352,[0,height-.06,0],[width,.12,depth]);
 for(const xx of [-width/2+.15,width/2-.15])for(const zz of [-depth/2+.15,depth/2-.15])box(g,0x6f6c53,[xx,(height-.12)/2,zz],[.09,height-.12,.09]);return g;
}
export function shelf(parent,x,z){const g=group(parent,[x,0,z]);for(const xx of [-1,1])box(g,0x8e8b70,[xx,1.7,0],[.08,3.4,.55]);for(let j=0;j<4;j++)box(g,0xa99c78,[0,.3+j*.9,0],[2.1,.09,.65]);return g;}
export function framedMap(parent,texture,position,width=4.2,height=2.5){
 const g=group(parent,position);box(g,0x696d5c,[0,0,0],[width+.18,height+.18,.1]);
 const face=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture}));face.position.z=-.061;face.rotation.y=Math.PI;g.add(face);return g;
}
