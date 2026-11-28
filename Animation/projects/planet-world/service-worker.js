// Cache the public solo exploration shell.
const CACHE='planet-world-shell-v34';
const FILES=[
  "archipelago/preview.html",
  "archipelago/preview.js",
  "archipelago/world.js",
  "archipelago/hamlet-layout.js",
  "archipelago/journal.js",
  "archipelago/checkpoint.js",
  "archipelago/guarded-storage.js",
  "archipelago/field-quest.js",
  "archipelago/projects.js",
  "archipelago/project-markers.js",
  "archipelago/boot.js",
  "archipelago/trails.js",
  "archipelago/travel-advice.js",
  "archipelago/themed-sites.js",
  "archipelago/buildings.js",
  "archipelago/civic.js",
  "archipelago/collision.js",
  "archipelago/map-gestures.js",
  "archipelago/chunks.js",
  "archipelago/docks.js",
  "archipelago/editor.js",
  "archipelago/features.js",
  "archipelago/main.js",
  "archipelago/navigation.js",
  "archipelago/terrain.js",
  "archipelago/storage.js",
  "archipelago/map.js",
  "assets/earth/clouds-4k.png",
  "assets/earth/relief-8k.jpg",
  "assets/earth/surface-8k.jpg",
  "assets/fonts/Inter.ttf",
  "assets/icons/apple-touch-icon.png",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/icon.svg",
  "assets/preview/archipelago-editorial.jpg",
  "assets/preview/archipelago-nusa.jpg",
  "assets/preview/archipelago-village.jpg",
  "assets/preview/atlas.jpg",
  "assets/preview/coast.jpg",
  "assets/preview/river.jpg",
  "assets/vendor/three.module.js",
  "atlas.html",
  "backup.js",
  "coast.html",
  "coast/data.js",
  "coast/editor.js",
  "coast/interaction.js",
  "coast/island.js",
  "coast/main.js",
  "coast/style.css",
  "coast/terrain.js",
  "coast/town.js",
  "coast/weather.js",
  "connected/analog.js",
  "connected/control-config.js",
  "connected/avatar-config.js",
  "connected/avatar.js",
  "connected/bookmarks.js",
  "connected/chunks.js",
  "connected/detail.js",
  "connected/districts.js",
  "connected/expansion-sites.js",
  "connected/exploration.js",
  "connected/flight.js",
  "connected/game-ui.js",
  "connected/gangways.js",
  "connected/location-details.js",
  "connected/location-render.js",
  "connected/locations.js",
  "connected/navigation.js",
  "connected/river.js",
  "connected/speeds.js",
  "connected/terrain.js",
  "connected/unique-sites.js",
  "connected/waystation-render.js",
  "connected/waystations.js",
  "connected/world-map.js",
  "data.js",
  "editor.js",
  "index.html",
  "landing.css",
  "legacy-coast.html",
  "main.js",
  "manifest.webmanifest",
  "pwa.js",
  "settlement.js",
  "solar-data.js",
  "solar.css",
  "solar.html",
  "solar.js",
  "style.css",
  "surface.css",
  "surface.html",
  "surface.js",
  "terrain.js",
  "world-data.js"
];
const base=new URL('./',self.location.href);
const urls=FILES.map(file=>new URL(file,base).href);
const allowed=new Set(urls);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(urls))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('planet-world-shell-')&&name!==CACHE)await caches.delete(name);await self.clients.claim();})()));
self.addEventListener('message',event=>{
 if(event.data!=='planet-world-cache-version'||!event.ports[0])return;
 event.waitUntil((async()=>{const present=await caches.has(CACHE);if(!present){event.ports[0].postMessage(null);return;}const cache=await caches.open(CACHE);for(const url of urls)if(!await cache.match(url)){event.ports[0].postMessage(null);return;}event.ports[0].postMessage(CACHE);})().catch(()=>event.ports[0].postMessage(null)));
});
// Cache-first keeps a controlled page on one installed release rather than mixing
// assets from a newer deployment. An absent entry may still be fetched online.
self.addEventListener('fetch',event=>{
 const request=event.request;if(request.method!=='GET')return;
 const url=new URL(request.url);if(url.origin!==base.origin)return;
 let key=new URL(url.pathname,url.origin).href;
 if(url.pathname===base.pathname)key=new URL('index.html',base).href;
 if(!allowed.has(key))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE),cached=await cache.match(key);if(cached)return cached;try{return await fetch(request);}catch{return Response.error();}})());
});
