import {mapFrame,unprojectPoint} from '../connected/world-map.js';
export function panMap(limit,center,zoom,dx,dy,size){const f=mapFrame(limit,center.x,center.z,zoom);return {x:f.left+f.span/2-dx/size*f.span,z:f.top+f.span/2-dy/size*f.span};}
export function zoomMapAt(limit,center,zoom,nextZoom,px,py,size){const old=mapFrame(limit,center.x,center.z,zoom),point=unprojectPoint(old,px,py,size),span=2*limit/nextZoom;return {x:point.x-(px/size-.5)*span,z:point.z-(py/size-.5)*span};}
// Pointer capture supports drag and pinch on touch as well as mouse panning.
export function bindMapGestures(canvas,{getView,setView,pick}){
 const pointers=new Map();let moved=false,lastDistance=0;
 const point=e=>{const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*canvas.width,y:(e.clientY-r.top)/r.height*canvas.width};};
 const distance=()=>{const [a,b]=[...pointers.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;};
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();if(!pointers.size)moved=false;pointers.set(e.pointerId,point(e));canvas.setPointerCapture(e.pointerId);lastDistance=distance();});
 canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;e.preventDefault();const before=pointers.get(e.pointerId),next=point(e),view=getView();pointers.set(e.pointerId,next);if(Math.hypot(next.x-before.x,next.y-before.y)>1)moved=true;if(pointers.size===1){const center=panMap(view.limit,view.center,view.zoom,next.x-before.x,next.y-before.y,canvas.width);setView(center,view.zoom);}else if(pointers.size===2){moved=true;const ds=distance(),[a,b]=[...pointers.values()],mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};if(lastDistance>0&&ds>0){const zoom=Math.max(1,Math.min(64,view.zoom*ds/lastDistance));setView(zoomMapAt(view.limit,view.center,view.zoom,zoom,mid.x,mid.y,canvas.width),zoom);}lastDistance=ds;}});
 function end(e){if(!pointers.has(e.pointerId))return;const pt=point(e),wasTap=!moved&&pointers.size===1;pointers.delete(e.pointerId);lastDistance=distance();if(wasTap&&e.type==='pointerup')pick(pt.x,pt.y);}
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,end);
 canvas.addEventListener('wheel',e=>{e.preventDefault();const v=getView(),p=point(e),zoom=Math.max(1,Math.min(64,v.zoom*(e.deltaY<0?1.35:1/1.35)));setView(zoomMapAt(v.limit,v.center,v.zoom,zoom,p.x,p.y,canvas.width),zoom);},{passive:false});
}
