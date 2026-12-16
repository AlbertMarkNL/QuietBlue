const V='bt-v17',AU='bt-audio',A=['./','index.html','logic.js','manifest.webmanifest','icon-192.png','icon-512.png','fonts/fraunces.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V&&x!=AU).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// voice clips: cache first, kept across updates. app files: network first (updates arrive at once), cache when offline
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;
 if(e.request.url.includes('/audio/')){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(x=>{if(x.ok){const c=x.clone();caches.open(AU).then(h=>h.put(e.request,c))}return x})));return}
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(h=>h.put(e.request,c))}return x}).catch(()=>caches.match(e.request)))});
