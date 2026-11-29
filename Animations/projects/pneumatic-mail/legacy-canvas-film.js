// Revision02: dimensional 2.5D scenes. XYZ mesh lighting, depth sorting and layered parallax.
import {shots} from './shot-plan.js';
import {clamp,cameraForShot} from './direction-math.js';
import {begin,finish,box,label,seg} from './drawing.js';
import {renderDimensional} from './dimensional-scenes.js';
export const implementedModes=['drop','descend','cross-city','pop-out','no-boy','no-bike','important','not-fiction','three-cities','name','simple','london','paris-ny','load','compress','launch','counter','dark-race','why','growth','urgent','engineer','below','paris-scale','hundreds','stations','arrive','sort','onward','network','no-wifi','inbox','imperfect','stuck','repair','air-plant','adventure','decades','motor','services','communications','close','tap','century','across-city','pipes','air-finale','determined'];
function render(s,frame,camera){
 begin(camera);renderDimensional(s,frame);
 // Screen-fixed safe-area typography. No titles are spoken by the narration.
 box(0,0,540,200,'#102733',0,false,1,true);box(0,825,540,135,'#102733',0,false,1,true);
 label('ODDLY BRILLIANT / PNEUMATIC POST',36,49,13,'#d5ad69');label(s.headingLines[0],36,105,s.headingLines[0].length>19?26:31,'#f5e9cc');label(s.headingLines[1],36,148,s.headingLines[1].length>21?25:31,'#f5e9cc');
 seg([36,177],[504,177],'#467c7c',1,0,.8,true);label('AIR. PIPES. ACTUAL LETTERS.',36,863,17,'#d5ad69');
 const footer=s.kind==='closure'?'BUILDING SYSTEMS STILL EXIST TODAY':s.kind==='alternatives'?'STATION-TO-STATION, NOT THE LAST MILE':s.kind==='map'?'SCHEMATIC ROUTES / NOT A SURVEYED MAP':s.kind==='comparison'||s.mode==='across-city'?'FAST TRANSIT, NOT INSTANT DOOR-TO-DOOR':'ILLUSTRATIVE HISTORICAL RECONSTRUCTION';
 label(footer,36,894,11,'#a9c2b2');label(s.id+' / '+shots.length,36,929,12,'#a9c2b2');seg([122,925],[122+382*frame/(shots.at(-1).endFrame-1),925],'#d5ad69',2,0,.9,true);
 const result=finish();if(!result.some(s=>s.subject))throw Error('No subject '+s.id);return result;
}
export function shotState(s,frame){return {u:clamp((frame-s.startFrame)/Math.max(1,s.endFrame-s.startFrame-1)),camera:cameraForShot(s,frame)};}
export const scene={background:'#102733',shots:shots.map(s=>({id:s.id,startFrame:s.startFrame,endFrame:s.endFrame,frame(t,{frame}){return render(s,frame,shotState(s,frame).camera);}})),audio:{events:[],beds:[],music:{on:false}}};
