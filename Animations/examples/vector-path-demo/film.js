// Original technical example. No narration, final approval or imported path asset.
import {pathGeometry} from '/engine/canvas/paths.js';
const points=[[.25,.38],[.25,.5],[.75,.5],[.75,.63]];
export const scene={background:'#173f5f',shots:[{id:'signal-flow',startFrame:0,endFrame:150,
 frame(t,size){
  const reveal=(t%2.5)/2.5,path={id:'signal-trace',type:'path',points,stroke:'#f4c95d',lineWidth:.012,reveal},geometry=pathGeometry(path,size);
  const tip=geometry.points.at(-1)||[points[0][0]*size.width,points[0][1]*size.height];
  return [
   {id:'heading',type:'text',x:.5,y:.13,text:'SIGNAL FLOW',size:.075,fill:'#f4c95d',align:'center'},
   {id:'base-route',type:'path',points,stroke:'#91b8c9',lineWidth:.008},path,
   {id:'input-node',type:'rect',subject:true,x:.1,y:.25,w:.3,h:.13,fill:'#214f70',stroke:'#91b8c9',lineWidth:.006},
   {id:'output-node',type:'rect',subject:true,x:.6,y:.63,w:.3,h:.13,fill:'#214f70',stroke:'#91b8c9',lineWidth:.006},
   {id:'input-label',type:'text',x:.25,y:.33,text:'IN',size:.065,fill:'#ffffff',align:'center'},
   {id:'output-label',type:'text',x:.75,y:.71,text:'OUT',size:.065,fill:'#ffffff',align:'center'},
   {id:'signal-pulse',type:'circle',subject:true,x:tip[0]/size.width,y:tip[1]/size.height,r:.035,fill:'#f4c95d'},
   {id:'footer',type:'text',x:.5,y:.88,text:'UNAPPROVED TECHNICAL DEMO',size:.03,fill:'#ffffff',align:'center'}
  ];
 }
}],audio:{events:[],beds:[],music:{on:false}}};
