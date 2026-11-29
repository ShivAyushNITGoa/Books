// Square map coordinates use the same X/Z axes and boundary as the surface.
export function mapFrame(limit,centerX=0,centerZ=0,zoom=1){
 const span=2*limit/Math.max(1,zoom),clamp=v=>Math.max(-limit,Math.min(limit-span,v));
 return {left:clamp(centerX-span/2),top:clamp(centerZ-span/2),span};
}
export function projectPoint(frame,x,z,size){return {x:(x-frame.left)/frame.span*size,y:(z-frame.top)/frame.span*size};}
export function unprojectPoint(frame,x,y,size){return {x:frame.left+x/size*frame.span,z:frame.top+y/size*frame.span};}
export function nearestDestination(frame,points,x,y,size,radius){let best=null,distance=radius;for(const [id,p] of Object.entries(points)){const q=projectPoint(frame,p[0],p[1],size);if(q.x<0||q.x>size||q.y<0||q.y>size)continue;const d=Math.hypot(q.x-x,q.y-y);if(d<distance){distance=d;best=id;}}return best;}
