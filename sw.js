// Fronteira Livre - funciona sem internet depois de abrir uma vez conectado.
const CACHE = 'fronteira-v1';

// Guarda uma cópia "limpa" (sem marca de redirecionamento, que quebra o modo offline).
async function guardar(chave, resposta) {
  const copia = new Response(await resposta.blob(), {
    status: resposta.status,
    headers: resposta.headers
  });
  const cache = await caches.open(CACHE);
  await cache.put(chave, copia);
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const r = await fetch('./', { cache: 'reload' });
    if (!r.ok) throw new Error('Não baixou o jogo: ' + r.status);
    await guardar('./', r);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const nome of await caches.keys()) {
      if (nome.startsWith('fronteira-') && nome !== CACHE) await caches.delete(nome);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const raiz = new URL('./', self.location).pathname;
  const ehJogo = url.origin === self.location.origin &&
    (url.pathname === raiz || url.pathname === raiz + 'index.html');
  // Só cuida da página do jogo. Mapas e satélite o próprio jogo já guarda.
  if (e.request.method !== 'GET' || !ehJogo) return;

  // Abre na hora a cópia guardada e procura atualização por trás.
  const rede = fetch('./', { cache: 'no-cache' }).then(async r => {
    if (r.ok) await guardar('./', r.clone());
    return r;
  });
  e.waitUntil(rede.catch(() => {}));
  e.respondWith(caches.match('./', { cacheName: CACHE }).then(salvo => salvo || rede));
});
