// A failed module import or WebGL setup must not leave an endless loading screen.
import('./main.js').catch(error=>{
 console.error('World failed to start:',error);
 const loading=document.getElementById('loading');loading.hidden=false;loading.setAttribute('role','alert');loading.replaceChildren();
 const text=document.createElement('p');text.textContent='The 3D world could not start. Check WebGL support, try another browser, or return to the atlas.';
 const link=document.createElement('a');link.href='./atlas.html';link.textContent='Return to atlas';loading.append(text,link);
});
