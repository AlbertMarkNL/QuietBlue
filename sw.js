const V='bt-v18',AU='bt-audio',CORE=['./','index.html','logic.js','manifest.webmanifest'],OPT=['icon-192.png','icon-512.png','fonts/fraunces.woff2'],WAIT=4000;
// core files must be stored for the install to succeed; icons and the font are optional (the app then uses a standard font and icon)
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(async c=>{await c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));await Promise.all(OPT.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V&&x!=AU).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// voice clips: cache first, kept across updates. app files: network first (updates arrive at once), but after WAIT ms the stored copy is used;
// a font that is neither stored nor back within WAIT ms is skipped, so the page shows the standard font instead of waiting
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;
 if(e.request.url.includes('/audio/')){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(x=>{if(x.ok){const c=x.clone();caches.open(AU).then(h=>h.put(e.request,c))}return x})));return}
 const net=fetch(e.request,{cache:'no-cache'}).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(h=>h.put(e.request,c))}return x}),font=/\.woff2?$/.test(new URL(e.request.url).pathname);
 e.waitUntil(net.catch(()=>{}));
 e.respondWith((async()=>{const hit=await caches.match(e.request);
  try{return await Promise.race([net,new Promise((_,no)=>setTimeout(no,WAIT))])}
  catch(err){if(hit)return hit;if(font)return Response.error();return net}})())});
