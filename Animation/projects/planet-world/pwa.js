// Registration is scoped to this project, whether hosted at / or under Animation/.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register(new URL('./service-worker.js', import.meta.url), {updateViaCache:'none'})
    .catch(error => console.warn('Offline support could not start:', error));
}
const installButton = document.getElementById('install-app');
const installDialog = document.getElementById('install-dialog');
let installPrompt;
window.addEventListener('beforeinstallprompt', event => {event.preventDefault(); installPrompt=event;});
if (installButton && installDialog) {
  const install = async () => {
    if (installPrompt) {
      const prompt=installPrompt;installPrompt=null;
      try {await prompt.prompt(); await prompt.userChoice;} catch {installDialog.showModal();}
    } else installDialog.showModal();
  };
  installButton.addEventListener('click', install);
  document.getElementById('install-app-mobile')?.addEventListener('click', install);
  document.getElementById('close-install').addEventListener('click',()=>installDialog.close());
  window.addEventListener('appinstalled',()=>{installPrompt=null;installDialog.close();});
}

// The cache is installed as a unit. Ask the active worker which version it has,
// so an older worker waiting to update is not mistaken for an offline-ready app.
const connectionStatus=document.getElementById('connection-status');
const offlineStatus=document.getElementById('offline-status');
let offlineReady=false;
function updateConnection(){
 if(connectionStatus)connectionStatus.textContent=`${navigator.onLine?'Online':'Offline'} · solo progress stays on this device. ${offlineReady?'Offline assets ready.':'Offline assets not confirmed; first load requires a connection.'}`;
 if(offlineStatus)offlineStatus.textContent=offlineReady?'Offline assets ready on this device.':'Offline assets not yet confirmed. Stay online until the download finishes.';
}
async function checkOfflineCache(){
 if(!('serviceWorker' in navigator)||!window.MessageChannel)return;
 try{
  const registration=await navigator.serviceWorker.ready;if(!registration.active)return;
  const channel=new MessageChannel();
  const version=await new Promise(resolve=>{const timer=setTimeout(()=>resolve(null),3000);channel.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data);};registration.active.postMessage('planet-world-cache-version',[channel.port2]);});
  channel.port1.close();offlineReady=version==='planet-world-shell-v31';updateConnection();
 }catch{offlineReady=false;updateConnection();}
}
window.addEventListener('online',updateConnection);window.addEventListener('offline',updateConnection);navigator.serviceWorker?.addEventListener('controllerchange',checkOfflineCache);updateConnection();checkOfflineCache();
