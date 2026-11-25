import {T,group,box,ball,tube,segment,batch,material} from '../engine/geometry.js';
export function boat(parent,{scale=1}={}){
 const root=group(parent);root.scale.setScalar(scale);
 // Hull: a rounded trapezoid
 const hull=new T.Mesh(new T.CylinderGeometry(.5,.9,4,16,1,false,0,Math.PI),material(0x8a6a42));
 hull.rotation.x=Math.PI/2;hull.rotation.z=Math.PI/2;hull.position.y=.5;root.add(hull);
 // Deck
 box(root,0x6a5238,[0,.5,0],[4,.12,1.6]);
 // Mast and sail
 tube(root,0x5a4230,[0,1.0,0],.05,3.2);
 const sail=new T.Mesh(new T.PlaneGeometry(2.4,1.8),new T.MeshStandardMaterial({color:0xe8dcc0,side:T.DoubleSide,roughness:.9}));
 sail.position.set(0.2,2.0,0);sail.rotation.y=Math.PI/2;root.add(sail);
 // Oars
 for(const sx of [-1,1])for(const sz of [-1,1])segment(root,0x5a4230,[sx,.5,sz*.8],[sx*.7,.1,sz*1.2],.04);
 batch(root);
 return root;
}
