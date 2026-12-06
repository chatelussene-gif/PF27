// PF27 — service worker: jogo offline + fontes guardadas na 1.ª vez com internet.
const V='pf27-v32',F='pf27-fonts',CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==F).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
  e.respondWith(caches.open(F).then(c=>c.match(r).then(h=>h||fetch(r).then(n=>{if(n&&(n.ok||n.type==='opaque'))c.put(r,n.clone());return n}).catch(()=>h))));
  return;
 }
 if(u.origin!==location.origin)return;
 if(r.mode==='navigate'){   // abre sempre a versão mais recente quando há internet
  e.respondWith(fetch(r).then(n=>{const cp=n.clone();caches.open(V).then(c=>c.put('index.html',cp));return n}).catch(()=>caches.match('index.html')));
  return;
 }
 e.respondWith(caches.match(r).then(h=>h||fetch(r).then(n=>{if(n.ok){const cp=n.clone();caches.open(V).then(c=>c.put(r,cp))}return n})));
});
