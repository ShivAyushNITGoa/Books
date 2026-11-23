/* 3D coverage plan. Every story beat receives two deliberately distinct
 * camera setups: action/reaction and story-object inserts. Camera
 * positions and targets are world coordinates, not transformations of a 2D image.
 */
import {compileShots} from './storyboard.js';
import {STORY} from './story-sequence.js';
import {walkAt} from './walking3d.js';
export const LOCATIONS={office:[-15,0],meeting:[0,0],studio:[15,0],corridor:[0,11],atrium:[-15,21],courtyard:[0,24],home:[20,24]};
export function compileCoverage(manifest){
 const beats=compileShots(manifest),out=[];
 beats.forEach((beat,index)=>{
  // Give the character's decision space to play; environment inserts should
  // punctuate the beat rather than hold for most of it.
  const story=STORY[index],fraction={clock:.72,board:.70,homeDetail:.66,homePhone:.63,sky:.70,steps:.65}[story.insert]??({clutter:.48,plan:.58,observe:.60,question:.52,messages:.43,pause:.62}[story.visual]??.50);
  const split=beat.start+(beat.endTime-beat.start)*fraction;
  for(let angle=0;angle<2;angle++){
   const start=angle?split:beat.start,endTime=angle?beat.endTime:split;
   out.push({...beat,beatStart:beat.start,beatEnd:beat.endTime,start,endTime,beatIndex:index,angle,
     story:STORY[index],insert:angle?STORY[index].insert:null,
     title:`${beat.title} · ${angle?STORY[index].insert+' detail':'story / action'}`,note:STORY[index].dramatic});
  }
 });
 return out;
}
export function findCoverage(shots,t){return shots.find(s=>t>=s.start&&t<s.endTime)||shots.at(-1)}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function cameraPose(shot,time,controls={}){
 const [cx,cz]=LOCATIONS[shot.place],p=smooth((time-shot.start)/(shot.endTime-shot.start));
 const beatP=Math.max(0,Math.min(1,(time-shot.beatStart)/(shot.beatEnd-shot.beatStart)));
 const seated=shot.story.sit,group=shot.story.cast!=='hero'&&!shot.angle;
 const gait=walkAt(shot,beatP),heroX=seated?1.75:(gait?.distance??0);
 const heroZ=seated?(shot.place==='home'?-2.1:-1.95):.15;
 const sign=shot.beatIndex%2?1:-1, insert=shot.insert;
 let tx=heroX,ty=seated?1.65:1.8,tz=heroZ;
 let angle=(group?(shot.beatIndex%2?-.28:.28):([-.55,.58,-.70,.42,.63,-.40][shot.beatIndex%6]));
 let distance=group?17.6:(seated?10.2:11.0),elevation=group?3.4:2.65;
 if(group)tx=.15;
 if(gait&&!insert){angle=.64;distance=10.8}
 // Keep the studio camera inside the shared-set boundary throughout the move.
 if(!insert&&shot.beatIndex===8){angle=.42;distance=10.6}
 if(insert==='reaction'){distance=8.2;angle=sign*.67;elevation=2.65;ty=seated?1.75:2.0}
 if(insert==='papers'){
  const desk={office:[0,1.24,-.73],meeting:[0,1.24,-.38],studio:[1.45,1.24,-.55]}[shot.place];
  if(desk){[tx,ty,tz]=desk;distance=shot.story.visual==='clutter'?3.8:4.4;angle=sign*(shot.story.visual==='question'?.30:.12);elevation=shot.story.visual==='plan'?3.65:4.0}
 }
 if(insert==='phone'){
  const down=shot.action==='pause'?smooth((beatP-.3)/.34):shot.action==='reply'?(beatP<.22?.35*(1-smooth(beatP/.22)):beatP>.85?.3*smooth((beatP-.85)/.15):0):0;
  tx=heroX+.40+.12*down;ty=1.72-(seated?.38:0)-.46*down;tz=heroZ+.36;ty-=.27;distance=2.1;angle=.60;elevation=ty+.22;
 }
 if(insert==='steps'){tx=heroX;ty=.3;tz=heroZ;distance=4.2;angle=sign*.38;elevation=1.45}
 if(insert==='board'){
  [tx,ty,tz]=shot.place==='meeting'?[1.8,2.7,-4.65]:[2.35,2.65,-4.65];distance=10.8;angle=sign*.05;elevation=3.25;
 }
 if(insert==='clock'){
  const point={atrium:[4.85,4.8,-4.65],meeting:[-.65,4.8,-4.65],office:[-4.75,4.8,-4.66],home:[4.4,4.8,-4.65]}[shot.place];
  [tx,ty,tz]=point;distance=4.4;angle=sign*.09;elevation=ty+.12;
 }
 if(insert==='homePhone'){[tx,ty,tz]=[-.25,.80,-2.35];distance=3.2;angle=-.24;elevation=3.45}
 if(insert==='homeDetail'){[tx,ty,tz]=[2.4,2.85,-4.55];distance=5.2;angle=-.13;elevation=ty+.15}
 if(insert==='sky'){[tx,ty,tz]=[0,5.4,-5.34];distance=5.6;angle=.12;elevation=ty-.45}
 if(insert==='environment'){
  const point={atrium:[-3.2,2.7,-4.65],home:[-3.5,2.7,-4.65],courtyard:[3,2.8,-5],corridor:[0,1.8,-3.65]}[shot.place]||[0,2.8,-4.65];
  [tx,ty,tz]=point;distance=5.5;angle=sign*.14;elevation=ty+.25;
 }
 const detail=insert&&insert!=='reaction',arc=detail?.025:group?.025:.10;
 angle+=sign*arc*p+(controls.yaw||0)*Math.PI/180;
 distance*= (1-(detail?.025:.045)*p)*(controls.distance??1);elevation+=(controls.height||0);
 return {position:[cx+tx+Math.sin(angle)*distance,elevation,cz+tz+Math.cos(angle)*distance],target:[cx+tx,ty,cz+tz],angle,distance,progress:p,detail:insert};
}
