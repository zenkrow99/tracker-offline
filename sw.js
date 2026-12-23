/* GitHub lets browsers keep files for ten minutes; 'reload' and 'no-cache' go past that, or an old page would land in the new cache. Raise C and "Version" in index.html together. */
/* everything comes from the cache first, so the page starts without a connection; a new version is fetched in the background */
const C='tracker-offline-7',F=['./','index.html','manifest.webmanifest','archivo.woff2','inter.woff2','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tracker-offline-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(C).then(async c=>{
    const key=e.request.mode==='navigate'?'./':e.request,hit=await c.match(key,{ignoreSearch:true});
    const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(key,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}));
});
