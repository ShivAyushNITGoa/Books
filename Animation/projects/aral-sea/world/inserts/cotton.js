import {T,group,box,ball,segment,batch,material} from '../../engine/geometry.js';
import {terrain,dust,flowParticles} from '../common.js';
import {basket} from '../details/machinery.js';
import {Actor} from '../../cast/actor.js';
export function buildCotton(parent){
 const root=group(parent);terrain(root);const fixed=group(root);
 for(let row=0;row<10;row++)for(let j=0;j<14;j++){
  const x=-12+row*2.5,z=-16+j*2.4,h=1.1+Math.sin(row*15+j)*.13;
  segment(fixed,0x78764c,[x,0,z],[x,h,z],.032);
  for(let k=0;k<5;k++){
   const a=k*2.4,xx=x+Math.sin(a)*.35,zz=z+Math.cos(a)*.35,yy=.45+k*.15;
   segment(fixed,0x7b7950,[x,yy-.2,z],[xx,yy+.1,zz],.018);
   const leaf=ball(fixed,0x6a7e4f,[xx,yy,zz],[.28,.065,.14]);leaf.rotation.y=a;
   for(let l=0;l<4;l++)ball(fixed,0xf0ead5,[xx+Math.sin(l*2.2)*.08,yy+.13+(l%2)*.05,zz+Math.cos(l*2.2)*.07],[.115,.1,.095]);
  }
 }
 // Narrow irrigation furrows between every other row, path reserved at z=3.
 const paths=[];for(const x of [-10.8,-5.8,-.8,4.2,9.2]){
  box(fixed,0x9a8e68,[x,-.005,0],[.65,.12,39]);box(fixed,0x629997,[x,.065,0],[.4,.035,39]);paths.push([[x,.13,-19],[x,.13,19]]);
 }
 box(fixed,0xbca379,[0,.08,3],[31,.18,1.3]);
 basket(fixed,[2,.12,3],.6);basket(fixed,[3.5,.12,3],.55);
 for(let i=0;i<24;i++)ball(fixed,0xe9e4ca,[2+Math.sin(i*4)*.35,.7+(i%3)*.08,3+Math.cos(i*4)*.35],.12);
 batch(fixed);const current=flowParticles(root,paths,110),grit=dust(root,250,60);
 const picker=new Actor(root,{id:'cotton-picker',color:0x8d7856,hair:0x53452e,route:[[0,0,3,.18],[311,0,3,.18]],facing:-Math.PI/2,actions:[{start:0,end:311,kind:'work'}]});
 return {root,actors:[picker],update(t){picker.update(t);current.update(t);grit.update(t,.06);return {cottonPlants:140,bollsPerPlant:20,furrows:5};}};
}
