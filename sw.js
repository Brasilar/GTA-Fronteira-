/* Service worker do Fronteira Livre: pega da internet primeiro (atualizações chegam na hora) e usa a cópia guardada se falhar */
const CACHE='fronteira-livre-v1';
const ARQUIVOS=['./','index.html','manifest.json','favicon.ico','favicon-16.png','favicon-32.png','favicon-48.png','apple-touch-icon.png',
 ...[72,128,144,152,192,384,512].map(n=>`icone-${n}.png`),'icone-maskable-192.png','icone-maskable-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ARQUIVOS.map(a=>c.add(a).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('fronteira-livre-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;
 if(r.method!=='GET'||r.headers.has('range')||new URL(r.url).origin!==location.origin)return; /* mapas e outros sites passam direto */
 e.respondWith(fetch(r).then(resp=>{if(resp.status===200){const copia=resp.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copia)).catch(()=>{}))}return resp})
  .catch(()=>caches.match(r,{ignoreSearch:true}).then(g=>g||(r.mode==='navigate'?caches.match('index.html'):Response.error()))))});
