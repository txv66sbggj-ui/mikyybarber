const C = "mikyy-v9";
const STATIC_ASSETS=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./logo.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(C).then(c=>c.addAll(STATIC_ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin||u.pathname.startsWith("/_vercel/")) return;
  const isStatic=/\.(?:png|jpe?g|webp|gif|svg|css|js|woff2?|webmanifest)$/i.test(u.pathname);
  if(isStatic){
    e.respondWith(caches.match(e.request).then(cached=>{
      const net=fetch(e.request).then(r=>{
        if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}
        return r;
      }).catch(()=>cached);
      return cached||net;
    }));
    return;
  }
  e.respondWith(fetch(e.request).then(r=>{
    if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}
    return r;
  }).catch(()=>caches.match(e.request).then(m=>m||caches.match("./index.html"))));
});
