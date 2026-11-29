import {DISPLAY_OFFSET} from './activity-solids.js';
import * as T from '../assets/vendor/three.module.js';
import {heightAt} from './terrain.js';
// Low, solid display stands; the filled panels are a lasting completion cue.
export function createErangelStoryMarkers(scene,stories){
 const markers=new Map(),wood=new T.MeshStandardMaterial({color:'#78583e'}),stone=new T.MeshStandardMaterial({color:'#a6a28f'}),paper=new T.MeshStandardMaterial({color:'#e7dcb6'}),green=new T.MeshStandardMaterial({color:'#668d58'}),gold=new T.MeshStandardMaterial({color:'#d9b75f'}),blue=new T.MeshStandardMaterial({color:'#5a8f9a'}),box=new T.BoxGeometry(1,1,1),ball=new T.IcosahedronGeometry(1,0);
 function part(g,geo,mat,x,y,z,w,h,d){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;}
 for(const s of stories){const group=new T.Group();group.position.set(s.x+DISPLAY_OFFSET,heightAt(s.x+DISPLAY_OFFSET,s.z),s.z);group.userData.erangelStory=s.id;scene.add(group);const complete=new T.Group();group.add(complete);
  if(s.id==='exchange'){
   part(group,box,stone,0,.3,0,5,.6,2);part(group,box,wood,0,1.05,0,4.3,.95,1.4);part(group,box,wood,0,2.4,-.65,4.6,2.3,.18);for(let i=-1;i<=1;i++){part(group,box,paper,i*1.25,2.4,-.53,1,1.55,.12);part(complete,ball,[green,gold,blue][i+1],i*1.25,2.4,-.42,.32,.32,.16);}part(group,ball,gold,-2.25,.95,.3,.55,.3,.55);part(group,ball,green,2.25,.95,.3,.55,.3,.55);
  }else if(s.id==='seeds'){
   part(group,box,wood,0,.7,0,4,1.4,1.6);part(group,box,wood,0,2.3,-.7,4.3,2,.2);for(let i=-1;i<=1;i++){part(group,box,paper,i*1.1,2.3,-.56,.85,1.4,.12);part(complete,ball,[green,gold,blue][i+1],i*1.1,2.3,-.45,.28,.28,.12);}part(group,box,stone,-2,.45,.3,.7,.9,.7);part(group,box,stone,2,.45,.3,.7,.9,.7);
  }else if(s.id==='waterwheel'){
   // A dry model, not a water simulation. The completed channel glows and the wheel can turn.
   part(group,box,stone,0,.25,0,5,.5,3);part(group,box,wood,-.8,.9,0,2.5,.55,1.1);part(group,box,stone,1.1,1.1,0,.35,2.2,.35);
   const wheel=new T.Group();wheel.position.set(1.1,1.5,.3);group.add(wheel);part(wheel,new T.TorusGeometry(.9,.12,6,16),wood,0,0,0,1,1,1);for(let i=0;i<4;i++){const spoke=part(wheel,box,wood,0,0,0,.12,1.7,.12);spoke.rotation.z=i*Math.PI/4;}group.userData.wheel=wheel;
   part(complete,box,blue,-.8,1.22,0,2.2,.08,.75);part(complete,ball,gold,-1.8,1.6,0,.3,.3,.3);
  }else if(s.id==='garden-plan'){
   // Planter display and neighbourhood noticeboard, separate from the playable gardens.
   part(group,box,wood,0,.65,0,4,1.3,1.8);part(group,box,wood,0,2.25,-.7,4.2,1.8,.2);part(group,box,paper,0,2.25,-.56,3.7,1.35,.08);
   for(let i=-1;i<=1;i++){part(group,box,stone,i*1.3,.25,1.5,1,.45,.8);part(complete,ball,[gold,green,blue][i+1],i*1.3,.75,1.5,.38,.45,.38);}
  }else if(s.id==='meadow'){
   // Three labelled seed trays and flowers create a small communal sorting table.
   part(group,box,wood,0,.7,0,4.6,1.3,2);for(let i=-1;i<=1;i++){part(group,box,stone,i*1.3,1.4,0,1.1,.25,.9);part(complete,ball,[green,gold,blue][i+1],i*1.3,1.67,0,.3,.22,.3);}for(const x of [-2.4,2.4]){part(group,box,green,x,.8,.4,.1,1.6,.1);part(group,ball,gold,x,1.65,.4,.3,.25,.3);}
  }else if(s.id==='mill'){
   // A tabletop mechanism, distinct from the nearby lens and bird.
   part(group,box,stone,0,.3,0,5,.6,2.4);part(group,box,wood,0,1,0,4.4,.85,1.6);part(group,box,wood,0,2.3,-.65,4.4,1.9,.2);
   const dials=[];for(let i=-1;i<=1;i++){const dial=new T.Group();dial.position.set(i*1.2,2.3,-.48);group.add(dial);part(dial,new T.TorusGeometry(.4,.09,6,12),gold,0,0,0,1,1,1);part(dial,box,wood,0,.14,.03,.08,.5,.08);dials.push(dial);part(complete,ball,green,i*1.2,1.65,-.45,.2,.2,.2);}group.userData.dials=dials;
   const vane=new T.Group();vane.position.set(0,4,-.6);group.add(vane);for(let i=0;i<4;i++){const blade=part(vane,box,wood,0,.65,0,.2,1.3,.1);blade.rotation.z=i*Math.PI/2;blade.position.set(-Math.sin(i*Math.PI/2)*.65,Math.cos(i*Math.PI/2)*.65,0);}group.userData.vane=vane;
  }else{
   part(group,box,wood,0,1.15,0,3.2,2.2,.3);part(group,box,paper,0,1.35,.2,2.75,1.55,.1);part(group,box,green,-.7,1.5,.27,.5,.35,.08);part(group,box,blue,.7,1,.27,.7,.2,.08);part(complete,ball,gold,0,1.5,.34,.22,.22,.12);
  }markers.set(s.id,{group,complete});
 }
 return {markers,setMill(values){const dials=markers.get('mill')?.group.userData.dials;if(dials&&Array.isArray(values))dials.forEach((dial,i)=>{dial.rotation.z=(values[i]??0)*Math.PI*2/3;});},update(state){for(const s of stories)markers.get(s.id).complete.visible=state.completed.includes(s.id);},animate(time,reduced=false){const marker=markers.get('waterwheel');if(marker?.group.userData.wheel)marker.group.userData.wheel.rotation.z=marker.complete.visible&&!reduced?time*.5:0;const mill=markers.get('mill');if(mill?.group.userData.vane)mill.group.userData.vane.rotation.z=mill.complete.visible&&!reduced?time*.3:0;}};
}
