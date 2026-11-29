// Bounded native 2D drawing vocabulary; camera transforms are plane weighted.
import {W,H,clamp,smooth,lerp,projectPoint,clipPolygon,clipLine} from './direction-math.js';
export const C={bg:'#101c24',ink:'#09151c',deep:'#19323d',teal:'#37666d',mist:'#95b4ad',amber:'#dab56b',white:'#ece9d8',soil:'#403b35',red:'#ce705d',water:'#27434b',mud:'#574b3c',concrete:'#8e9b91'};
let out=[],serial=0,cam,alpha=1;
export function begin(c){out=[];serial=0;cam=c;alpha=1;}
export function finish(){return out;}
const shade=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
export function emit(type,data){if((data.opacity??1)<.002)return;out.push({id:'s'+serial++,type,...data,opacity:(data.opacity??1)*alpha});}
export function polygon(pts,fill,p=1,subject=false,opacity=1,screen=false){
 const a=clipPolygon(pts.map(v=>screen?v:projectPoint(v,cam,p)));
 if(a.length<3||Math.abs(a.reduce((s,v,i)=>{const b=a[(i+1)%a.length];return s+v[0]*b[1]-b[0]*v[1];},0))<.01)return;
 emit('path',{points:a.map(([x,y])=>[x/W,y/H]),closed:true,fill,subject,opacity});
}
export function seg(a,b,col=C.mist,lw=2,p=1,opacity=1,screen=false,subject=false){
 const n=screen?lw:lw*cam.zoom;const v=clipLine(screen?a:projectPoint(a,cam,p),screen?b:projectPoint(b,cam,p),n/2+.001);
 if(v)emit('line',{x:v[0][0]/W,y:v[0][1]/H,x2:v[1][0]/W,y2:v[1][1]/H,stroke:col,lineWidth:n/Math.min(W,H),opacity,subject});
}
export function chain(pts,col=C.mist,lw=2,p=1,opacity=1,closed=false,screen=false){
 if(pts.length<2||!pts.some(v=>Math.hypot(v[0]-pts[0][0],v[1]-pts[0][1])>1e-6))return;
 const a=pts.map(v=>screen?v:projectPoint(v,cam,p));const n=screen?lw:lw*cam.zoom;
 // A single bounded path when possible; clip each segment at viewport crossings.
 if(a.every(([x,y])=>x>=n/2&&x<=W-n/2&&y>=n/2&&y<=H-n/2))emit('path',{points:a.map(([x,y])=>[x/W,y/H]),closed,stroke:col,lineWidth:n/Math.min(W,H),opacity});
 else for(let i=0;i<a.length-(closed?0:1);i++)seg(a[i],a[(i+1)%a.length],col,n,0,opacity,true);
}
export function box(x,y,w,h,col,p=1,subject=false,opacity=1,screen=false){polygon([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],col,p,subject,opacity,screen);}
export function disk(x,y,r,col,p=1,opacity=1,subject=false){
 const [sx,sy]=projectPoint([x,y],cam,p),sr=r*cam.zoom;
 if(sx-sr>=0&&sy-sr>=0&&sx+sr<=W&&sy+sr<=H)emit('circle',{x:sx/W,y:sy/H,r:sr/Math.min(W,H),fill:col,opacity,subject});
 else polygon(Array.from({length:40},(_,i)=>[x+r*Math.cos(i*Math.PI/20),y+r*Math.sin(i*Math.PI/20)]),col,p,subject,opacity);
}
export function label(s,x,y,size=24,col=C.white,align='left',opacity=1){emit('text',{text:s,x:x/W,y:y/H,size:size/Math.min(W,H),fill:col,align,opacity});}
export function arrow(x,y,x2,y2,col=C.amber,p=1,lw=2){
 seg([x,y],[x2,y2],col,lw,p);const a=Math.atan2(y2-y,x2-x),r=11;
 polygon([[x2,y2],[x2-r*Math.cos(a-.48),y2-r*Math.sin(a-.48)],[x2-r*Math.cos(a+.48),y2-r*Math.sin(a+.48)]],col,p);
}
export function arc(x,y,r,start,end,col=C.amber,lw=2,p=1,opacity=1){chain(Array.from({length:45},(_,i)=>{const a=lerp(start,end,i/44);return [x+Math.cos(a)*r,y+Math.sin(a)*r];}),col,lw,p,opacity);}
export function glow(x,y,r,strength=1,p=.08){
 let prior=0;
 for(let i=32;i>0;i--){const target=Math.min(.94,clamp(strength*.65*Math.exp(-4*(i/32)**2)));disk(x,y,r*i/32,C.amber,p,(target-prior)/(1-prior));prior=target;}
}
export function sky(warm=0){
 for(let i=0;i<48;i++)box(0,i*H/48,W,H/48+.01,shade('#112737',warm?'#5e5c4b':'#3d5860',i/47),0,false,1,true);
}
