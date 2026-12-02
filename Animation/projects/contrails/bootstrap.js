// The completed final movie is the default; live source remains explicitly available.
const live=new URLSearchParams(location.search).get('mode')==='live';
const canvas=document.querySelector('#film'),video=document.querySelector('#film-video');
canvas.hidden=!live;video.hidden=live;
export function fail(error){
 document.querySelectorAll('audio,video').forEach(media=>media.pause());
 document.querySelector('#connection').textContent='Preview needs attention';
 const detail=error?.message||String(error);
 document.querySelector('#error').textContent=live?'Live graphics failed: '+detail+'. Open the standard video preview instead.':'Review video could not load: '+detail+'. Please reload the preview.';
 document.querySelector('#play').disabled=true;
 console.error(error);
}
window.addEventListener('error',event=>fail(event.error||event.message));
window.addEventListener('unhandledrejection',event=>fail(event.reason));
import(live?'./film.js':'./review-player.js').catch(fail);
