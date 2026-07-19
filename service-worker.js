const CACHE="printwatt-v0.9.1-beta.3";
const CORE=[
  "./","./index.html","./guide.html","./methodology.html","./validation.html","./offline.html","./styles.css?v=0.9.1-beta.3","./i18n.js?v=0.9.1-beta.3","./data.js?v=0.9.1-beta.3","./dryer-data.js?v=0.9.1-beta.3","./measurement-exchange.js?v=0.9.1-beta.3","./advisor-core.js?v=0.9.1-beta.3","./app.js?v=0.9.1-beta.3",
  "./validation-scenarios.js?v=0.9.1-beta.3","./validation.js?v=0.9.1-beta.3","./gcode-import.js?v=0.9.1-beta.3","./3mf-import.js?v=0.9.1-beta.3","./guide-data.js?v=0.9.1-beta.3","./guide-i18n.js?v=0.9.1-beta.3","./guide.js?v=0.9.1-beta.3","./share-codec.js?v=0.9.1-beta.3","./share-export.js?v=0.9.1-beta.3","./pwa.js?v=0.9.1-beta.3",
  "./manifest.webmanifest","./icons/printwatt.svg","./icons/printwatt-192.png","./icons/printwatt-512.png","./icons/printwatt-180.png","./icons/printwatt-social.png"
];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE))));
self.addEventListener("message",event=>{if(event.data&&event.data.type==="SKIP_WAITING")self.skipWaiting();});
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);if(url.origin!==self.location.origin)return;
  if(event.request.mode==="navigate"){
    event.respondWith(fetch(event.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(event.request,copy));return r;})
      .catch(async()=>await caches.match(event.request,{ignoreSearch:true})||await caches.match(url.pathname.endsWith("guide.html")?"./guide.html":url.pathname.endsWith("methodology.html")?"./methodology.html":"./offline.html")));
    return;
  }
  event.respondWith(fetch(event.request).then(r=>{if(r&&r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(event.request,copy));}return r;}).catch(()=>caches.match(event.request,{ignoreSearch:true})));
});
