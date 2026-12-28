const V='laghetti-v2',T='mappa-v1',MAX=600;
const F=['./','index.html','stile.css','app.js','dati.js','laghi.js','manifest.webmanifest','icona.svg','icona-192.png','icona-512.png','vendor/leaflet.js','vendor/leaflet.css',...['nero','streghe','devero','pianboglio','sangiatto','pojala','agaro'].map(x=>`gpx/${x}.gpx`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('laghetti-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
if(u.hostname.endsWith('tile.opentopomap.org')){const k=u.pathname;e.respondWith(caches.open(T).then(async c=>{const h=await c.match(k);if(h)return h;const r=await fetch(e.request);if(r.ok){await c.put(k,r.clone());const n=await c.keys();if(n.length>MAX)await c.delete(n[0])}return r}));return}
if(u.origin===location.origin)e.respondWith((async()=>{const c=await caches.open(V);const x=new AbortController(),t=setTimeout(()=>x.abort(),4000);try{const r=await fetch(e.request,{signal:x.signal});if(r.ok)await c.put(e.request,r.clone());return r}catch{return(await c.match(e.request,{ignoreSearch:true}))||Response.error()}finally{clearTimeout(t)}})())});
