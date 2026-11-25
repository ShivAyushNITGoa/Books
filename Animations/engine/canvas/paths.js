// Original bounded straight-segment paths. No SVG evaluation, history or randomness.
export const MAX_PATH_POINTS=2048;
export const MAX_FRAME_PATH_POINTS=16384;
export function validatePath(s){
 if(!Array.isArray(s.points)||s.points.length<2||s.points.length>MAX_PATH_POINTS)throw Error('Canvas path needs 2–2048 points');
 for(const p of s.points)if(!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v)||Math.abs(v)>10))throw Error('Invalid Canvas path point');
 if(s.closed!==undefined&&typeof s.closed!=='boolean')throw Error('Invalid Canvas path closed flag');
 if(s.closed&&s.points.length<3)throw Error('Closed Canvas path needs at least three points');
 if(s.reveal!==undefined&&(!Number.isFinite(s.reveal)||s.reveal<0||s.reveal>1))throw Error('Canvas path reveal must be between zero and one');
 if(!s.points.some(p=>p[0]!==s.points[0][0]||p[1]!==s.points[0][1]))throw Error('Canvas path has no length');
 if(!s.stroke&&!(s.closed&&s.fill))throw Error('Canvas path needs stroke or closed fill');
 if(s.fill&&!s.closed)throw Error('Canvas path fill requires a closed path');
 if(s.fill&&s.reveal!==undefined&&s.reveal!==1)throw Error('Filled paths cannot be partially revealed; use a separate stroke');
 return s;
}
function viewport({width,height}={}){if(![width,height].every(v=>Number.isFinite(v)&&v>0&&v<=3840))throw Error('Invalid path viewport');return {width,height};}
export function pathGeometry(s,size){
 validatePath(s);const {width:W,height:H}=viewport(size),all=s.points.map(([x,y])=>[x*W,y*H]);
 if(s.closed)all.push([...all[0]]);
 const lengths=all.slice(1).map((p,i)=>Math.hypot(p[0]-all[i][0],p[1]-all[i][1])),totalLength=lengths.reduce((a,b)=>a+b,0),visibleLength=totalLength*(s.reveal??1);
 if(visibleLength===0)return {points:[],bounds:null,totalLength,visibleLength,closed:false};
 const points=[[...all[0]]];let remaining=visibleLength;
 for(let i=0;i<lengths.length;i++){
  const n=lengths[i];if(n===0)continue;
  if(remaining>=n){points.push([...all[i+1]]);remaining-=n;}
  else{const k=remaining/n;points.push([all[i][0]+(all[i+1][0]-all[i][0])*k,all[i][1]+(all[i+1][1]-all[i][1])*k]);break;}
  if(remaining<=0)break;
 }
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 return {points,bounds:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],totalLength,visibleLength,closed:Boolean(s.closed&&(s.reveal??1)===1)};
}
export function revealBetween(time,start,end){
 if(![time,start,end].every(Number.isFinite)||end<=start)throw Error('Reveal interval must be finite and ordered');
 return Math.max(0,Math.min(1,(time-start)/(end-start)));
}
export function arrowShapes({id,from,to,stroke='#f4c95d',lineWidth=.006,head=.035,reveal=1,subject=true},size){
 const {width:W,height:H}=viewport(size);
 if(typeof id!=='string'||!id.trim()||!Number.isFinite(head)||head<=0||head>1)throw Error('Invalid arrow ID/head size');
 const shaft={id:id+'-shaft',type:'path',points:[from,to],stroke,lineWidth,reveal,subject};
 const g=pathGeometry(shaft,size);if(!g.points.length)return [shaft];
 const [x,y]=g.points.at(-1),[x0,y0]=g.points[0],dx=x-x0,dy=y-y0,n=Math.hypot(dx,dy),length=Math.min(head*Math.min(W,H),n*.45),ux=dx/n,uy=dy/n;
 const bx=x-ux*length,by=y-uy*length,half=length*.55;
 return [shaft,{id:id+'-head',type:'path',closed:true,fill:stroke,points:[[x/W,y/H],[(bx-uy*half)/W,(by+ux*half)/H],[(bx+uy*half)/W,(by-ux*half)/H]]}];
}
