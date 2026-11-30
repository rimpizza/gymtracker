const V="gymtracker-v6";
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

// minuteur de repos : notification meme si l'app est en arriere-plan
let gtT=null;
self.addEventListener("message",e=>{
  const d=e.data||{};
  if(d.gt=="cancel"){clearTimeout(gtT);gtT=null;return}
  if(d.gt!="rest")return;
  clearTimeout(gtT);
  gtT=setTimeout(()=>{
    self.registration.showNotification(d.title||"GymTracker",{body:d.body||"",tag:"gt-rest",renotify:true,requireInteraction:true,vibrate:[300,120,300],icon:"./icon-192.png",badge:"./icon-192.png"});
  },Math.max(0,d.ms||0));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{
    for(const c of l){if("focus" in c)return c.focus()}
    if(clients.openWindow)return clients.openWindow("./index.html");
  }));
});
