/** Acoustic word-timed captions. Absolute audio time is the only clock. */
export function wordAt(data,t){
 let low=0,high=data.words.length;
 while(low<high){const mid=(low+high)>>>1;if(data.words[mid].start<=t)low=mid+1;else high=mid;}
 const word=data.words[low-1];return word&&t<word.end?word:null;
}
export function captionAt(data,t){
 let low=0,high=data.captions.length;
 while(low<high){const mid=(low+high)>>>1;if(data.captions[mid].start<=t)low=mid+1;else high=mid;}
 const cue=data.captions[low-1];return cue&&t<cue.displayEnd?cue:null;
}
export function layoutWords(words,measure,maxWidth=1055){
 const lines=[];let current=[];
 const flush=()=>{if(!current.length)return;const text=current.map(w=>w.text).join(' ');let prefix='';
  const placed=current.map(word=>{const x=measure(prefix);prefix+=word.text+' ';return {...word,x,width:measure(word.text)};});
  lines.push({text,width:measure(text),words:placed});current=[];};
 for(const word of words){const next=[...current,word].map(w=>w.text).join(' ');if(current.length&&measure(next)>maxWidth)flush();current.push(word);}flush();return lines;
}
const layouts=new WeakMap();
/**
 * Draw a SHORT caption: only a few words around the currently-active word.
 * A sliding window (2 words before, active word, 2 words after) keeps the
 * caption brief and readable instead of dumping the whole segment at once.
 */
export function drawWordCaptions(ctx,data,t){
 const cue=captionAt(data,t);if(!cue)return {captionBox:null,captionWord:null};
 const active=wordAt(data,t);
 if(!active)return {captionBox:null,captionWord:null};
 // Sliding window: a few words around the active word, clamped to the cue.
 const BEFORE=2, AFTER=2;
 const winStart=Math.max(cue.wordStart,active.index-BEFORE);
 const winEnd=Math.min(cue.wordEnd,active.index+AFTER+1);
 const words=data.words.slice(winStart,winEnd);
 ctx.font='550 27px Film';ctx.textAlign='left';ctx.textBaseline='alphabetic';
 let lines=layouts.get(cue);if(!lines){lines=layoutWords(words,s=>ctx.measureText(s).width);layouts.set(cue,lines);}
 const width=Math.min(760,Math.max(...lines.map(l=>l.width))+48),height=lines.length*34+21,x=(1280-width)/2,y=692-height;
 ctx.fillStyle='rgba(10,24,29,.88)';ctx.beginPath();ctx.roundRect(x,y,width,height,9);ctx.fill();
 let captionWord=null;
 for(let row=0;row<lines.length;row++){
  const line=lines[row],left=(1280-line.width)/2,baseline=y+34+row*34;
  ctx.fillStyle='#fff9e9';ctx.fillText(line.text,left,baseline);
  const word=active&&line.words.find(w=>w.index===active.index);
  if(word){
   const bx=left+word.x-4,by=baseline-27,bw=word.width+8,bh=34;
   ctx.fillStyle='#f5c86c';ctx.beginPath();ctx.roundRect(bx,by,bw,bh,5);ctx.fill();
   ctx.fillStyle='#15292e';ctx.fillText(word.text,left+word.x,baseline);
   captionWord={index:word.index,text:word.text,start:word.start,end:word.end,x:bx,y:by,w:bw,h:bh};
  }
 }
 return {captionBox:{x,y,w:width,h:height,rows:lines.length},captionWord};
}
