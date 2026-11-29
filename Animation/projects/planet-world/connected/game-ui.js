// Fullscreen must be requested from a user gesture; layout is edge-to-edge regardless.
export function setupGameUI({onMenuChange=()=>{}}={}) {
  const menu=document.getElementById('game-menu'),panel=document.getElementById('game-panel');
  const fullscreen=document.getElementById('game-fullscreen'),status=document.getElementById('game-fullscreen-status');
  const tabs=[...panel.querySelectorAll('[data-menu-tab]')],panes=[...panel.querySelectorAll('[data-menu-pane]')];
  function selectTab(name){for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.menuTab===name));for(const pane of panes)pane.hidden=pane.dataset.menuPane!==name;panel.scrollTop=0;}
  for(const tab of tabs)tab.addEventListener('click',()=>selectTab(tab.dataset.menuTab));
  menu.addEventListener('click',()=>{panel.hidden=!panel.hidden;menu.setAttribute('aria-expanded',String(!panel.hidden));onMenuChange();});
  document.getElementById('game-map').addEventListener('click',()=>document.getElementById('expand-map').click());
  if (!document.fullscreenEnabled || !document.documentElement.requestFullscreen) fullscreen.hidden=true;
  else {
    fullscreen.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();status.textContent='';}catch{status.textContent='Fullscreen is unavailable here. The game still fills the page.';}});
    document.addEventListener('fullscreenchange',()=>{const active=!!document.fullscreenElement;fullscreen.setAttribute('aria-pressed',String(active));fullscreen.setAttribute('aria-label',active?'Exit fullscreen':'Enter fullscreen');fullscreen.querySelector('.hud-text').textContent=active?'EXIT FULLSCREEN':'FULLSCREEN';});
  }
  return {selectTab};
}
