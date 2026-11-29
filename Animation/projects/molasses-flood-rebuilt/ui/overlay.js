function wrap(ctx,text,width,font) {
  ctx.font=font;
  const lines=[];
  let line='';
  for(const word of text.split(' ')) {
    const next=line?line+' '+word:word;
    if(line&&ctx.measureText(next).width>width){lines.push(line);line=word;}
    else line=next;
  }
  if(line)lines.push(line);
  return lines;
}

function drawCaptions(ctx,W,H,cue) {
  if(!cue)return;
  let size=W*.041;
  let lines=wrap(ctx,cue.text,W*.84,`750 ${size}px Film`);
  while(lines.length>3){size*=.95;lines=wrap(ctx,cue.text,W*.84,`750 ${size}px Film`);}
  const lineHeight=size*1.3;
  const height=lines.length*lineHeight+size*.7;
  const y=H*.90-height/2;
  ctx.fillStyle='rgba(22,32,29,.9)';
  ctx.beginPath();ctx.roundRect(W*.045,y,W*.91,height,8);ctx.fill();
  ctx.fillStyle='#fff2d7';ctx.textAlign='center';ctx.textBaseline='top';
  ctx.font=`750 ${size}px Film`;
  lines.forEach((line,i)=>ctx.fillText(line,W/2,y+size*.3+i*lineHeight));
}

/**
 * Captions only. The navigation HUD (geography minimap, title/phase banner,
 * progress bar, disclaimer strip and the before/after title card) was
 * removed from the main display by review request — subtitles are the
 * single persistent overlay. The vignette stays because it is lens
 * grading, not an interface element.
 */
export function drawOverlay(ctx,W,H,state,narration,cc) {
  if(cc)drawCaptions(ctx,W,H,narration.captions.find(c=>state.t>=c.start&&state.t<c.end));
  const vignette=ctx.createRadialGradient(W*.5,H*.45,W*.35,W*.5,H*.45,H*.78);
  vignette.addColorStop(0,'rgba(22,18,14,0)');
  vignette.addColorStop(1,'rgba(22,18,14,.15)');
  ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);
}
