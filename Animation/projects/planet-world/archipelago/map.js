import {ISLANDS,LIMIT,heightAt,colorAt,noise} from './world.js';

// Terrain-derived relief, not satellite imagery. The frame uses the same X/Z
// coordinates as the terrain so that picking and rendered terrain agree.
export function drawReliefMap(canvas,{left=-LIMIT,top=-LIMIT,span=LIMIT*2,labels=true}={}){
 if(!canvas || !Number.isFinite(span) || span<=0 || !Number.isFinite(left) || !Number.isFinite(top))throw Error('Invalid map frame');
 const width=canvas.width,height=canvas.height;if(!width||!height)throw Error('Map canvas has no size');
 const context=canvas.getContext('2d'),image=context.createImageData(width,height),heights=new Float32Array(width*height),colors=new Array(width*height),stepX=span/width,stepZ=span/height;
 const rgb=hex=>[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];const cache=new Map();
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=y*width+x,wx=left+(x+.5)*stepX,wz=top+(y+.5)*stepZ,h=heightAt(wx,wz),c=colorAt(wx,wz,h);heights[i]=h;if(!cache.has(c))cache.set(c,rgb(c));colors[i]=cache.get(c);}
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=y*width+x,h=heights[i],color=colors[i],off=i*4;
  // The sun comes from the north-west. Ocean detail is deliberately subtle.
  const dx=(heights[y*width+Math.max(0,x-1)]-heights[y*width+Math.min(width-1,x+1)])/(2*stepX),dz=(heights[Math.max(0,y-1)*width+x]-heights[Math.min(height-1,y+1)*width+x])/(2*stepZ);
  const grain=noise((left+x*stepX)/38,(top+y*stepZ)/38)-.5;
  const shade=h<0?.93+grain*.06:Math.max(.65,Math.min(1.25,1+dx*.8+dz*.8+grain*.1));
  image.data[off]=color[0]*shade;image.data[off+1]=color[1]*shade;image.data[off+2]=color[2]*shade;image.data[off+3]=255;
 }
 context.putImageData(image,0,0);
 if(labels){context.textAlign='center';context.textBaseline='middle';context.font=`600 ${Math.max(10,Math.round(width/85))}px sans-serif`;for(const island of ISLANDS){const x=(island.x-left)/span*width,y=(island.z-top)/span*height;if(x<0||y<0||x>width||y>height)continue;context.lineWidth=4;context.strokeStyle='#263e3bcc';context.strokeText(island.name,x,y);context.fillStyle='#ffffff';context.fillText(island.name,x,y);}}
}
