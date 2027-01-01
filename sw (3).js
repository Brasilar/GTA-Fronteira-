/* Guarda o jogo para abrir sem internet; com internet pega sempre a versão nova */
const CACHE = 'fronteira-v3';
const ARQUIVOS = ['./', 'index.html', 'tela.js', 'manifest.json', 'icone-192.png', 'icone-512.png', 'icone-maskable-192.png', 'icone-maskable-512.png', 'apple-touch-icon.png', 'favicon.ico', 'favicon-32.png', 'icone-maskable-192.png', 'icone-maskable-512.png', 'apple-touch-icon.png', 'favicon.ico', 'favicon-32.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ARQUIVOS.map(a => c.add(a).catch(() => {})))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.headers.has('range')) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.status === 200) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(r, copia)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(c => c || (r.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
