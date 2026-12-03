// Live source preview remains usable while the explicitly authorized final is
// encoded. Never substitutes a partial MP4 for a ready native-video delivery.
export function showRenderProgress(){
 const banner=document.querySelector('.preview-update');if(!banner)return;
 const progress=document.createElement('p');progress.id='render-progress';progress.setAttribute('role','status');progress.style.color='#9af8ed';banner.append(progress);
 async function update(){
  try{
   const response=await fetch('../../output/carrier-launch/render-status.json',{cache:'no-store'});if(!response.ok)throw Error('Status pending');
   const s=await response.json(),percent=(100*s.frame/s.total).toFixed(1);
   progress.textContent=s.state==='rendering'?`2K rendering: ${s.frame.toLocaleString()} / ${s.total.toLocaleString()} frames · ${percent}% · native ${s.width} × ${s.height}`:s.state==='failed'?'Render needs attention. Live preview remains available.':`2K encode: ${s.state.replaceAll('-',' ')} · ${s.frame.toLocaleString()} / ${s.total.toLocaleString()} frames`;
  }catch{progress.textContent='Final 2K render: waiting for status…';}
 }
 update();const timer=setInterval(update,10000);window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});
}
