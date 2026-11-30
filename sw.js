const V="gymtracker-v4";
const F=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable.png","./apple-touch-icon.png","./splash.jpg"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(F).catch(()=>{})))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("message",e=>{if(e.data=="skip")self.skipWaiting()});
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!="GET")return;
  const doc=r.mode=="navigate"||r.destination=="document";
  if(doc){
    // reseau d'abord : l'app est toujours a jour, le cache sert de secours hors-ligne
    e.respondWith(fetch(r).then(n=>{const cp=n.clone();caches.open(V).then(c=>c.put("./index.html",cp)).catch(()=>{});return n})
      .catch(()=>caches.match("./index.html",{ignoreSearch:true}).then(c=>c||caches.match("./"))));
    return;
  }
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(c=>c||fetch(r).then(n=>{const cp=n.clone();caches.open(V).then(x=>x.put(r,cp)).catch(()=>{});return n}).catch(()=>new Response("",{status:504}))));
});
