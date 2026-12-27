const CACHE="printwatt-v0.9.2-beta.3";
const CORE=[
  "./interface.js?v=0.9.2-beta.3","./sculpture.js?v=0.9.2-beta.3",
  "./fonts/manrope-latin-500-normal.woff2","./fonts/manrope-latin-700-normal.woff2","./fonts/manrope-latin-800-normal.woff2","./fonts/manrope-latin-ext-500-normal.woff2","./fonts/manrope-latin-ext-700-normal.woff2","./fonts/manrope-latin-ext-800-normal.woff2",
  "./icons/spiral.webp","./icons/gear.webp","./icons/wave.webp",
  "./","./index.html","./guide.html","./methodology.html","./validation.html","./offline.html","./styles.css?v=0.9.2-beta.3","./i18n.js?v=0.9.2-beta.3","./data.js?v=0.9.2-beta.3","./dryer-data.js?v=0.9.2-beta.3","./material-profiles.js?v=0.9.2-beta.3","./material-paths.js?v=0.9.2-beta.3","./measurement-exchange.js?v=0.9.2-beta.3","./advisor-core.js?v=0.9.2-beta.3","./app.js?v=0.9.2-beta.3",
  "./validation-scenarios.js?v=0.9.2-beta.3","./validation.js?v=0.9.2-beta.3","./bgcode-import.js?v=0.9.2-beta.3","./gcode-import.js?v=0.9.2-beta.3","./3mf-import.js?v=0.9.2-beta.3","./guide-data.js?v=0.9.2-beta.3","./guide-i18n.js?v=0.9.2-beta.3","./guide.js?v=0.9.2-beta.3","./share-codec.js?v=0.9.2-beta.3","./share-export.js?v=0.9.2-beta.3","./pwa.js?v=0.9.2-beta.3",
  "./manifest.webmanifest","./icons/emblem.svg","./icons/mark.svg","./icons/printwatt-192.png","./icons/printwatt-512.png","./icons/printwatt-180.png","./icons/printwatt-social.png"
];
const scope=self.registration.scope;
const cacheName=CACHE+"@"+new URL(scope).pathname;
const shell=new Set(CORE.map(path=>new URL(path,scope).href));
async function installShell(){
  const cache=await caches.open(cacheName);
  await cache.addAll([...shell].map(url=>new Request(url,{cache:"reload"})));
}
async function activateShell(){
  // GitHub project pages on the same origin share CacheStorage.
  const index=new URL("index.html",scope).href;
  for(const name of await caches.keys()){
    if(name===cacheName||!/^printwatt-v\d+\.\d+\.\d+-beta\.\d+(?:@\/.*)?$/.test(name))continue;
    if(name.includes("@")&&!name.endsWith("@"+new URL(scope).pathname))continue;
    const cache=await caches.open(name);
    if(await cache.match(index))await caches.delete(name);
  }
  await self.clients.claim();
}
self.addEventListener("install",event=>event.waitUntil(installShell()));
self.addEventListener("message",event=>{if(event.data&&event.data.type==="SKIP_WAITING")self.skipWaiting();});
self.addEventListener("activate",event=>event.waitUntil(activateShell()));
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET"||!request.url.startsWith(scope))return;
  const url=new URL(request.url),navigation=request.mode==="navigate";
  if(navigation)url.search="";
  url.hash="";
  if(!shell.has(url.href)&&!navigation)return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    // Keep HTML and its exact versioned assets together until Update is accepted.
    const hit=shell.has(url.href)&&await cache.match(url.href);
    if(hit)return hit;
    try{return await fetch(request);}
    catch(error){
      if(navigation)return await cache.match(new URL("offline.html",scope).href)||Response.error();
      throw error;
    }
  })());
});
