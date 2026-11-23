import {T,group,box,ball,segment,batch,material} from '../../engine/geometry.js';
import {water,fish,terrain,flowParticles} from '../common.js';
import {boat} from '../boat.js';
import {Actor} from '../../cast/actor.js';
export function buildFishing(parent){
 const root=group(parent);terrain(root);const sea=water(root,170,150,0,-30);sea.position.y=.46;
 const vessel=boat(root,{rust:false});vessel.position.set(0,-.3,0);vessel.rotation.y=-.15;
 const fisher=new Actor(vessel,{id:'northern-fisher',color:0x497d84,hat:'sailor',hair:0x4f4433,route:[[0,-.15,-1.3,1.5],[311,-.15,-1.3,1.5]],actions:[{start:0,end:311,kind:'pull'}]});
 // Suspended fishing net closes against its float line and lead weights.
 const net=group(root,[2.4,.3,-1]),fixed=group(net);
 for(let j=0;j<18;j++)segment(fixed,0x526f63,[-1+j*.13,1.45,0],[-1+j*.13,.05,.6],.009);
 for(let j=0;j<13;j++)segment(fixed,0x526f63,[-1,1.45-j*.11,j*.047],[1.21,1.45-j*.11,j*.047],.009);
 for(let j=0;j<9;j++){ball(fixed,0xd9c181,[-1+j*.27,1.45,0],.07);ball(fixed,0x777d63,[-1+j*.27,.05,.6],.035);}
 segment(root,0x71785d,[0,4.4,-1],[2.4,1.75,-1],.016);batch(fixed);
 const catches=[];for(let i=0;i<12;i++)catches.push(fish(root,0,.48,-4,.27));
 // Extra floating buoys and a second small net for fishing-scene depth.
 for(let i=0;i<5;i++){const buoy=ball(root,0xe0b860,[-6+i*3,.9,-2+Math.sin(i)*1],.18);}
 const net2=group(root,[-3.5,.3,-1.5]);for(let j=0;j<14;j++)segment(net2,0x526f63,[-.9+j*.13,1.2,0],[-.9+j*.13,.05,.5],.008);for(let j=0;j<10;j++)segment(net2,0x526f63,[-.9,1.2-j*.11,j*.047],[.9,1.2-j*.11,j*.047],.008);batch(net2);
 // A second smaller skiff and trailing foam to widen the fishing ground.
 const skiff=boat(root,{rust:false,scale:.6});skiff.position.set(-12,-.22,3);skiff.rotation.y=.3;
 const net3=group(root,[-12,.25,2.4]);for(let j=0;j<12;j++)segment(net3,0x526f63,[-.8+j*.12,1.1,0],[-.8+j*.12,.05,.45],.007);for(let j=0;j<9;j++)segment(net3,0x526f63,[-.8,1.1-j*.1,j*.04],[.8,1.1-j*.1,j*.04],.007);batch(net3);
 for(let i=0;i<8;i++)ball(root,0xe0b860,[-16+i*2.4,.7,-3+Math.sin(i)*.8],.14);
 return {root,actors:[fisher],update(t){vessel.position.y=-.3+Math.sin(t*1.4)*.03;fisher.update(t);net.rotation.z=Math.sin(t*.8)*.035;net2.rotation.z=Math.sin(t*.7)*.04;
  catches.forEach((f,i)=>{f.position.set(Math.sin(t*.7+i)*3.5,.47,-5+Math.cos(t*.7+i)*2);f.rotation.y=t*.7+i;});skiff.position.y=-.22+Math.sin(t*1.1)*.03;return {northernRecovery:true,netThreads:31,fish:12};}};
}
