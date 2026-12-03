const live=new URLSearchParams(location.search).get('mode')!=='video';
const canvas=document.querySelector('#film'),video=document.querySelector('#film-video');canvas.hidden=!live;video.hidden=live;
export function fail(e){document.querySelectorAll('audio,video').forEach(a=>a.pause());document.querySelector('#error').textContent='Picture unavailable: '+(e?.message||e)+'. Reload to retry.';document.querySelector('#play').disabled=true;document.querySelector('#connection').textContent='Picture needs attention';console.error(e);}
window.addEventListener('error',e=>fail(e.error||e.message));window.addEventListener('unhandledrejection',e=>fail(e.reason));import(live?'./film.js':'./review-player.js').catch(fail);
