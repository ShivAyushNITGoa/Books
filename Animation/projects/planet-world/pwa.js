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
