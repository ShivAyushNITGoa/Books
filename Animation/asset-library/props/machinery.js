import {T,group,box,ball,tube,segment,material,batch} from '../compat/carrington/common.js';
export function handwheel(parent,position,radius=.45){
 const g=group(parent,position);g.add(new T.Mesh(new T.TorusGeometry(radius,.045,8,32),material(0xa5633e)));
 for(let i=0;i<6;i++){const a=i*Math.PI/3;segment(g,0x8c6945,[0,0,0],[Math.cos(a)*radius,Math.sin(a)*radius,0],.021);}ball(g,0xb4a47f,[0,0,.045],.09);return g;
}
export function pump(parent,x,z){
 const g=group(parent,[x,0,z]);box(g,0x9d9a7c,[0,.2,0],[2.7,.4,1.5]);
 const motor=tube(g,0x5d8076,[0,.9,0],.48,1.5);motor.rotation.z=Math.PI/2;
 for(let j=0;j<8;j++){const ring=new T.Mesh(new T.TorusGeometry(.49,.025,6,24),material(0x46675f));ring.rotation.y=Math.PI/2;ring.position.set(-.6+j*.16,.9,0);g.add(ring);}
 const casing=ball(g,0x6e8c7c,[1,.8,0],[.65,.65,.38]);segment(g,0x798f7e,[1,1,0],[1,2.1,0],.16);segment(g,0x798f7e,[1,2.1,0],[2.1,2.1,0],.16);
 box(g,0x506d66,[-.3,1.5,0],[.5,.27,.4]);batch(g);return g;
}
export function gear(parent,position,r=.55){const g=group(parent,position);g.add(new T.Mesh(new T.TorusGeometry(r,.09,8,30),material(0x7b8473)));for(let i=0;i<12;i++){const a=i*Math.PI/6,b=box(g,0x7b8473,[Math.cos(a)*(r+.06),Math.sin(a)*(r+.06),0],[.19,.2,.18]);b.rotation.z=a;}for(let i=0;i<4;i++)segment(g,0x7b8473,[0,0,0],[Math.cos(i*Math.PI/2)*r,Math.sin(i*Math.PI/2)*r,0],.045);return g;}
export function basket(parent,position,r=.6){const g=group(parent,position);const body=new T.Mesh(new T.CylinderGeometry(r,r*.75,.8,20,1,true),material(0x9f885b));body.position.y=.4;g.add(body);for(let i=0;i<7;i++){const ring=new T.Mesh(new T.TorusGeometry(r*(.75+i*.25/6),.018,5,28),material(0x6e6948));ring.rotation.x=Math.PI/2;ring.position.y=i*.13;g.add(ring);}for(let i=0;i<14;i++){const a=i/14*Math.PI*2;segment(g,0x8c7a4f,[Math.sin(a)*r*.75,0,Math.cos(a)*r*.75],[Math.sin(a)*r,.8,Math.cos(a)*r],.014);}return g;}
