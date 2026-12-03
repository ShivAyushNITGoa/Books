const build='r05-final-polish-1';
// A video link must never select a nonexistent/older film while a new revision
// is still being encoded and verified, even when rendering is authorized.
const policy=await(await fetch('./render-policy.json',{cache:'no-store'})).json();
const live=!policy.deliveryReady||policy.approvedRevision!==policy.pictureRevision||new URLSearchParams(location.search).get('mode')!=='video';
const canvas=document.querySelector('#film'),video=document.querySelector('#film-video');canvas.hidden=!live;video.hidden=live;
window.carrierPreviewBuild=build;
export function fail(e){document.querySelectorAll('audio,video').forEach(a=>a.pause());document.querySelector('#error').textContent='Picture unavailable: '+(e?.message||e)+'. Reload to retry.';document.querySelector('#play').disabled=true;document.querySelector('#connection').textContent='Picture needs attention';console.error(e);}
window.addEventListener('error',e=>fail(e.error||e.message));window.addEventListener('unhandledrejection',e=>fail(e.reason));
import(live?'./film.js?build='+build:'./review-player.js?build='+build).then(()=>{if(live&&(window.carrierFilm?.revision!==policy.pictureRevision||typeof window.carrierFilm.inspectCatapult!=='function'||window.carrierFilm.cycleStages.length!==8))throw Error('Stale preview detected: the latest mechanism did not load.');window.carrierPreviewVerified={build,revision:policy.pictureRevision,live};}).catch(fail);

if(live&&policy.mode==='render-authorized'&&!policy.deliveryReady)import('./ui/render-progress.js').then(m=>m.showRenderProgress());
